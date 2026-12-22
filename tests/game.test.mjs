import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,createGameStore,resolveAnswer,lifetime} from '../game.mjs';

const arch=catalog.find(t=>t.id==='architects');
const play=(db,s,action,text)=>db.play({id:s.id,revision:s.revision,action,text});

test('all canonical names and aliases resolve within the correct category', async()=>{
  for(const topic of catalog) {
    assert.ok(topic.answers.length>=3);
    for(const [alias,item] of topic.aliases) {
      assert.equal((await resolveAnswer(topic,alias)).answer.name,item.name);
    }
  }
  for(const text of ['Leonardo da Vinci','Leonardo daVinci','DA VINCI','davinci',' Leonardo-da-Vinci ']){
    assert.equal((await resolveAnswer(arch,text)).answer.name,'Leonardo da Vinci');
  }
  assert.equal((await resolveAnswer(arch,'Jiricna')).answer.name,'Eva Jiřičná');
  assert.equal((await resolveAnswer(arch,'Jupiter')).status,'unknown');
  assert.equal((await resolveAnswer(arch,'leonardo da vinic')).suggestion,'Leonardo da Vinci');
});

test('aliases cannot score twice, pair bonuses require two answers, and scores are server-owned', async()=>{
  const db=createGameStore();
  const start=db.start('architects');
  const first=await play(db,start,'answer','davinci');
  assert.equal(first.score,10);
  assert.equal((await play(db,start,'answer','foster')).status,'sync');
  assert.equal((await play(db,first,'answer','da vinci')).status,'duplicate');
  const pair=await play(db,first,'answer','Zaha Hadid');
  assert.equal(pair.score,30);
  assert.equal(pair.bonus,10);
  await assert.rejects(play(db,pair,'answer','Foster'),{code:409});
  assert.equal((await play(db,pair,'next')).round,2);
});

test('hints, invalid guesses, session isolation and end-of-game behavior',async()=>{
  const db=createGameStore();
  let s=db.start('architects');
  const other=db.start('architects');
  s=await play(db,s,'hint');
  assert.ok(s.hint);
  assert.equal((await play(db,s,'answer','NotInBank')).score,0);
  s=await play(db,s,'answer','Wright');
  s=await play(db,s,'answer','Gaudi');
  assert.equal(s.score,20);
  assert.equal((await play(db,other,'next')).score,0);
  for(let i=0;i<5;i++)s=await play(db,s,'next');
  assert.equal(s.finished,true);
  assert.equal(new Set(s.history.map(x=>x.question)).size,5);
  await assert.rejects(play(db,s,'next'),{code:409});
});

test('bounded sessions expire',async()=>{
  let now=0;
  const db=createGameStore({limit:1,clock:()=>now});
  const first=db.start();
  assert.throws(()=>db.start(),{code:503});
  now=lifetime+1;
  await assert.rejects(play(db,first,'hint'),{code:410});
  assert.ok(db.start().id);
});

test('optional reviewer gets no known answer and can only suggest known entries',async()=>{
  let calls=0;
  const reviewer=async({text})=>{calls++;return text==='other'?'Wright':'not in this list'};
  const db=createGameStore({reviewer});
  const first=db.start('architects');
  const known=await play(db,first,'answer','Gaudi');
  assert.equal(calls,0);
  const result=await play(db,known,'answer','other');
  assert.equal(result.status,'suggest');
  assert.equal(result.suggestion,'Frank Lloyd Wright');
  assert.equal(result.score,10);
  assert.equal((await play(db,known,'answer','bogus')).status,'unknown');
  assert.equal((await resolveAnswer(arch,'other',()=>{throw Error('offline')})).status,'unknown');
});
