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


test('only arrival reveals the question, retries cannot restart a clock',async()=>{
  let now=0;
  const db=createGameStore({clock:()=>now});
  for(const limit of [-1,1,'30',null,Infinity])assert.throws(()=>db.start('architects',limit),{code:400});
  const pending=db.start('architects',30);
  assert.equal(pending.question,undefined);
  await assert.rejects(play(db,pending,'answer','davinci'),{code:409});
  await assert.rejects(play(db,pending,'hint'),{code:409});
  now=32000;
  const open=await play(db,pending,'ready');
  assert.match(open.question,/architect/);
  assert.equal(open.remainingMs,30000);
  now+=4200;
  const stale=await play(db,pending,'ready');
  assert.equal(stale.status,'sync');
  assert.equal(stale.remainingMs,25800);
  await assert.rejects(play(db,open,'ready'),{code:409});
  const hint=await play(db,open,'hint');
  assert.equal(hint.remainingMs,25800);
  now+=25800;
  const late=await db.play({...hint,action:'answer',text:'davinci',remainingMs:123456,seconds:0,deadline:999999});
  assert.equal(late.remainingMs,0);
  assert.equal(late.status,'timeout');
  assert.equal(late.score,0);
  assert.equal((await play(db,hint,'hint')).status,'timeout');
});

test('expired zones bank one answer and completed pairs stop the clock',async()=>{
  let now=0;
  const db=createGameStore({clock:()=>now});
  const first=await play(db,db.start('architects',15),'ready');
  const second=await play(db,db.start('architects',15),'ready');
  now=8900;
  const one=await play(db,first,'answer','Gaudí');
  const half=await play(db,second,'answer','Wright');
  assert.equal(one.remainingMs,6100);
  now=14999;
  const pair=await play(db,half,'answer','Gaudí');
  assert.equal(pair.remainingMs,1);
  assert.equal(pair.score,30);
  now=16000;
  assert.equal((await play(db,one,'answer','Wright')).status,'timeout');
  const result=await play(db,one,'next');
  assert.equal(result.score,10);
  assert.equal(result.history[0].timedOut,true);
  assert.equal(result.history[0].answers.length,1);
  assert.equal(result.waiting,true);
  assert.equal((await play(db,result,'ready')).remainingMs,15000);
  const completed=await play(db,pair,'next');
  assert.equal(completed.history[0].timedOut,false);
  assert.equal(completed.score,30);
});

test('all five zones can time out and untimed dives are independent',async()=>{
  let now=0;
  const db=createGameStore({clock:()=>now});
  const practice=db.start('architects',0);
  let s=db.start('architects',60);
  for(let i=0;i<5;i++){
    s=await play(db,s,'ready');
    assert.equal(s.remainingMs,60000);
    now+=60001;
    s=await play(db,s,'next');
  }
  assert.equal(s.finished,true);
  assert.equal(s.remainingMs,null);
  assert.ok(s.history.every(item=>item.timedOut));
  assert.equal((await play(db,practice,'answer','davinci')).score,10);
});