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
});

test('a small typo still counts, but only for one clear answer in the current language', async()=>{
  const guess=async(id,text,locale)=>{
    const {answer}=await resolveAnswer(catalog.find(t=>t.id===id),text,null,locale);
    return answer?.name;
  };
  for(const text of ['leonardo da vinic','Leonadro da Vinci','Leonrado da Vinic'])assert.equal(await guess('architects',text),'Leonardo da Vinci');
  for(const text of ['Koolhas','Koolhaass','Koolhaas','Koolhaes','Koohlaas'])assert.equal(await guess('architects',text),'Rem Koolhaas');
  assert.equal(await guess('capitals','Varšva','cs'),'Warsaw');
  assert.equal(await guess('capitals','Warszwa','pl'),'Warsaw');
  // Too short, too far off, a different first letter, or a tie between Otava and Opava.
  for(const text of ['Fosterix','Goster','Koolhs'])assert.equal(await guess('architects',text),undefined);
  assert.equal(await guess('planets','Marz'),undefined);
  assert.equal(await guess('rivers','Orava','cs'),undefined);
  const planes={answers:[{name:'Boeing 737',names:['Boeing 737'],translations:{}}],aliases:new Map()};
  assert.equal((await resolveAnswer(planes,'Boing 737')).status,'accepted');
  assert.equal((await resolveAnswer(planes,'Boeing 757')).status,'unknown');
  // Manet stays Manet and a valid answer from another topic is never read as a typo.
  assert.equal(await guess('painters','Manet'),'Édouard Manet');
  for(const topic of catalog)for(const other of catalog)for(const alias of other.aliases.keys()){
    if(!topic.aliases.has(alias))assert.equal((await resolveAnswer(topic,alias)).status,'unknown',topic.id+' '+alias);
  }
});

async function open(db,first='architects') {
  return play(db,db.start(first),'ready');
}
test('all topics offer six distinct levels, aliases share one level',async()=>{
  for(const topic of catalog) {
    assert.equal(new Set(topic.answers.map(a=>a.tier)).size,6);
    for(const [alias,item] of topic.aliases)assert.equal((await resolveAnswer(topic,alias)).answer.tier,item.tier);
  }
  for(const [tier,word] of ['Da Vinci','Foster','Pei','Kahn','Scarpa','Letzel'].entries()){
    const db=createGameStore();
    const first=await open(db);
    const a=await db.play({...first,action:'answer',text:word,depth:9000,tier:5});
    assert.equal(a.depth,[200,400,700,1100,1600,2200][tier]);
    assert.equal(a.answer.tier,tier);
    assert.equal(a.answer.metres,a.depth);
    assert.equal((await play(db,first,'answer',word)).status,'sync');
    await assert.rejects(play(db,a,'answer','Foster'),{code:409});
    const second=await play(db,a,'next');
    assert.equal(second.history[0].answer.name,a.answer.name);
    assert.equal(second.depth,a.depth);
    assert.equal(second.answer,null);
    assert.ok(second.waiting);
  }
});

test('no hints, answer suggestions or early next, even after a wrong guess',async()=>{
  let now=0;
  const db=createGameStore({clock:()=>now});
  const first=await open(db);
  assert.ok(!('hint' in first));
  for(const action of ['hint','skip'])await assert.rejects(play(db,first,action),{code:400});
  await assert.rejects(play(db,first,'next'),{code:409});
  for(const text of ['NotInBank','leonardo da vigo']){
    const wrong=await play(db,first,'answer',text);
    assert.equal(wrong.status,'unknown');
    assert.equal(wrong.depth,0);
    assert.ok(!('suggestion' in wrong));
    assert.equal(wrong.revision,first.revision);
  }
  now=29999;
  await assert.rejects(db.play({...first,action:'next',answer:true,remainingMs:0}),{code:409});
  const accepted=await play(db,first,'answer','Wright');
  assert.equal(accepted.depth,200);
  assert.equal(accepted.remainingMs,1);
});

test('five submissions add up, including the last descent',async()=>{
  for(let tier=0;tier<6;tier++){
    const db=createGameStore();
    let s=db.start();
    for(let i=0;i<5;i++){
      s=await play(db,s,'ready');
      const topic=catalog.find(t=>t.question===s.question);
      s=await play(db,s,'answer',topic.answers.find(a=>a.tier===tier).name);
      assert.equal(s.depth,(i+1)*s.levels[tier].metres);
      s=await play(db,s,'next');
    }
    assert.equal(s.finished,true);
    assert.equal(s.depth,[1000,2000,3500,5500,8000,11000][tier]);
    assert.equal(new Set(s.history.map(x=>x.question)).size,5);
    await assert.rejects(play(db,s,'next'),{code:409});
  }
});

test('bounded sessions expire',async()=>{
  let now=0;
  const db=createGameStore({limit:1,clock:()=>now});
  const first=db.start();
  assert.throws(()=>db.start(),{code:503});
  now=lifetime+1;
  await assert.rejects(play(db,first,'ready'),{code:410});
  assert.ok(db.start().id);
});

test('optional reviewer only resolves unknown input to a catalog entry',async()=>{
  let calls=0;
  const reviewer=async({text})=>{calls++;return text==='other'?'Wright':'not in this list'};
  const db=createGameStore({reviewer});
  const first=await open(db);
  const known=await play(db,first,'answer','Gaudi');
  assert.equal(calls,0);
  const other=await open(db);
  assert.equal((await play(db,other,'answer','bogus')).status,'unknown');
  const result=await play(db,other,'answer','other');
  assert.equal(result.status,'accepted');
  assert.equal(result.answer.name,'Frank Lloyd Wright');
  assert.equal(result.depth,known.depth);
  assert.equal((await resolveAnswer(arch,'other',()=>{throw Error('offline')})).status,'unknown');
});

test('the 30 second deadline starts at arrival, cannot restart or be overridden',async()=>{
  let now=0;
  const db=createGameStore({clock:()=>now});
  const pending=db.start('architects');
  assert.equal(pending.question,undefined);
  await assert.rejects(play(db,pending,'answer','davinci'),{code:409});
  await assert.rejects(play(db,pending,'next'),{code:409});
  now=47000;
  const first=await play(db,pending,'ready');
  assert.match(first.question,/architect/);
  assert.equal(first.remainingMs,30000);
  now+=4200;
  const stale=await play(db,pending,'ready');
  assert.equal(stale.status,'sync');
  assert.equal(stale.remainingMs,25800);
  await assert.rejects(play(db,first,'ready'),{code:409});
  await assert.rejects(play(db,first,'next'),{code:409});
  now+=25800;
  const late=await db.play({...first,action:'answer',text:'davinci',remainingMs:123456,seconds:0,deadline:999999});
  assert.equal(late.remainingMs,0);
  assert.equal(late.status,'timeout');
  assert.equal(late.depth,0);
  assert.equal((await play(db,late,'next')).history[0].timedOut,true);
});

test('a last-millisecond answer freezes the clock, subsequent timeouts keep depth',async()=>{
  let now=0;
  const db=createGameStore({clock:()=>now});
  const first=await open(db);
  now=29999;
  let s=await play(db,first,'answer','Gaudí');
  assert.equal(s.remainingMs,1);
  now=31000;
  s=await play(db,s,'next');
  assert.equal(s.history[0].timedOut,false);
  for(let i=1;i<5;i++){
    s=await play(db,s,'ready');
    assert.equal(s.remainingMs,30000);
    now+=30001;
    s=await play(db,s,'next');
    assert.equal(s.depth,200);
    assert.ok(s.history[i].timedOut);
  }
  assert.equal(s.finished,true);
  assert.equal(s.remainingMs,null);
});

test('a blank first question still allows a catch on the next one',async()=>{
  let now=0;
  const db=createGameStore({clock:()=>now});
  const first=await open(db);
  now=30000;
  const waiting=await play(db,first,'next');
  assert.equal(waiting.depth,0);
  assert.equal(waiting.history[0].timedOut,true);
  assert.equal(waiting.history[0].answer,null);
  now+=20000;
  const second=await play(db,waiting,'ready');
  assert.equal(second.round,2);
  assert.equal(second.remainingMs,30000);
  const topic=catalog.find(t=>t.question===second.question);
  const caught=await play(db,second,'answer',topic.answers[0].name);
  assert.equal(caught.depth,200);
});

test('five unanswered questions finish a dive at zero metres',async()=>{
  let now=0;
  const db=createGameStore({clock:()=>now});
  let s=db.start();
  for(let i=1;i<=5;i++){
    s=await play(db,s,'ready');
    assert.equal(s.round,i);
    assert.equal(s.remainingMs,30000);
    now+=30000;
    s=await play(db,s,'next');
    assert.equal(s.history.length,i);
    assert.equal(s.finished,i===5);
  }
  assert.equal(s.depth,0);
  assert.ok(s.history.every(entry=>entry.timedOut&&entry.answer===null));
});

test('concurrent submissions award a single descent',async()=>{
  const db=createGameStore();
  const first=await open(db);
  const batch=await Promise.all(['Wright','Pei','Letzel'].map(text=>play(db,first,'answer',text)));
  assert.equal(batch.filter(s=>s.status==='accepted').length,1);
  assert.equal(new Set(batch.map(s=>s.depth)).size,1);
  assert.equal(batch[0].depth,batch[0].answer.metres);
});
