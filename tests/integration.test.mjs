import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { makeServer } from '../server.mjs';
import { catalog, createGameStore, normalize } from '../game.mjs';
import { locales } from '../public/locales.mjs';
import { checkSnapshot } from '../public/backend.mjs';
import { answerNames } from '../answers.mjs';

async function listen(t,server) {
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  return 'http://127.0.0.1:'+server.address().port;
}
const post=(base,route,input)=>fetch(base+'/api/'+route,{
  method:'POST',headers:{'Content-Type':'application/json','Cookie':'local=only'},
  body:JSON.stringify(input)
});

test('each language covers the full UI and all ten topics, with playable localized guesses', async()=>{
  const db=createGameStore();
  for (const [locale,ui] of Object.entries(locales)){
    assert.deepEqual(Object.keys(ui),Object.keys(locales.en));
    assert.deepEqual([ui.animals.length,ui.biomes.length,ui.levels.length],[10,5,6]);
    assert.deepEqual(Object.keys(ui.recap),Object.keys(locales.en.recap));
    assert.deepEqual([ui.recap.ranks.length,ui.recap.stats.length],[6,4]);
    for(const topic of catalog){
      let s=db.start(topic.id,locale);
      checkSnapshot(s);
      s=await db.play({...s,action:'ready'});
      assert.equal(s.question,ui.questions[topic.id]);
      assert.ok(s.question);
      assert.deepEqual(s.levels.map(l=>l.name),ui.levels);
      const entry=topic.answers[0];
      const text=entry.translations[locale]?.split('/')[0]||entry.name;
      s=await db.play({...s,action:'answer',text});
      checkSnapshot(s);
      assert.equal(s.answer.name,text);
      assert.equal(s.depth,200);
      const next=await db.play({...s,action:'next'});
      checkSnapshot(next);
      assert.equal(next.history[0].question,ui.questions[topic.id]);
      assert.equal(next.history[0].answer.name,text);
    }
  }
  assert.equal(db.start('music','__proto__').locale,'en');
});

test('localized aliases keep their original tiers, regardless of input language',()=>{
  for (const [id,rows] of Object.entries(answerNames)) {
    const topic=catalog.find(t=>t.id===id);
    for(const [name,names] of Object.entries(rows)) {
      const expected=topic.answers.find(a=>a.name===name);
      assert.ok(expected,id+' '+name);
      for(const variants of Object.values(names))for(const alias of variants.split('/'))
        assert.equal(topic.aliases.get(normalize(alias)),expected);
    }
  }
});

test('a complete HTTP game works through the configurable backend prefix',async t=>{
  const remote=await listen(t,makeServer());
  const base=await listen(t,makeServer({backendUrl:remote+'/api'}));
  const health=await (await fetch(base+'/healthz')).json();
  assert.equal(health.mode,'proxy');
  for(const path of ['/locales.mjs','/backend.mjs']){
    const res=await fetch(base+path);
    assert.match(res.headers.get('content-type'),/javascript/);
  }
  assert.equal((await fetch(base+'/answers.mjs')).status,404);
  let s=await (await post(base,'start',{first:'capitals',locale:'de'})).json();
  const move=async (action,text)=>{
    const res=await post(base,'play',{id:s.id,revision:s.revision,action,text});
    assert.equal(res.status,200);
    s=await res.json();
    checkSnapshot(s);
  };
  checkSnapshot(s);
  for(let i=0;i<5;i++){
    await move('ready');
    const topic=catalog.find(q=>locales.de.questions[q.id]===s.question);
    assert.ok(topic);
    if(i===0) {
      await move('answer','Atlantis');
      assert.equal(s.status,'unknown');
    }
    await move('answer',i===0?'Praga':topic.answers[0].name);
    assert.equal(s.status,'accepted');
    if(i===0)assert.equal(s.answer.name,'Prag');
    await move('next');
  }
  assert.ok(s.finished);
  assert.equal(s.depth,1000);
  assert.equal((await post(base,'play',{id:'gone',action:'ready'})).status,410);
});

test('only game JSON goes upstream, bad responses and redirects never fall back to local play',async t=>{
  assert.throws(()=>makeServer({backendUrl:'file:///tmp'}));
  const seen=[];
  const baseURL=await listen(t,createServer(async(req,res)=>{
    seen.push([req.url,req.headers.cookie]);
    if(req.url==='/quiz/start'){
      res.writeHead(302,{Location:'/elsewhere'});res.end();
    }else res.end('invalid json');
  }));
  const base=await listen(t,makeServer({backendUrl:baseURL+'/quiz/'}));
  assert.equal((await post(base,'start',{})).status,502);
  assert.equal((await post(base,'play',{})).status,502);
  assert.deepEqual(seen,[['/quiz/start',undefined],['/quiz/play',undefined]]);
  const s=createGameStore().start();
  for(const patch of [{levels:[]},{total:8},{remainingMs:16000},{depth:5000},{answer:{tier:6}},{history:[{}]}])
    assert.throws(()=>checkSnapshot({...s,...patch}));
});

test('the optional recap is checked field by field',()=>{
  const levels=locales.en.levels.map((name,i)=>({name,metres:[200,400,700,1100,1600,2200][i]}));
  const miss={question:'?',answer:null,timedOut:true};
  const end={id:'a',revision:15,round:6,total:5,waiting:false,finished:true,remainingMs:null,depth:0,answer:null,levels,history:Array(5).fill(miss)};
  const sheet=Array(6).fill({count:1,names:['Mars']});
  const recap={deeper:79,depths:Array(23).fill(1),same:[1,0,null,2,3],answers:Array(5).fill(sheet)};
  for(const good of [undefined,{},recap])checkSnapshot({...end,recap:good});
  for(const bad of [null,'x',{deeper:101},{depths:[1]},{same:[1,0,null,2,'<b>']},{answers:Array(5).fill(null)},
    {answers:Array(5).fill([...sheet.slice(1),{count:1,names:[{}]}])},
    {answers:Array(5).fill([...sheet.slice(1),{count:1,names:['Mars','Venus']}])}])assert.throws(()=>checkSnapshot({...end,recap:bad}));
  checkSnapshot({...end,nextMs:0});
  for(const nextMs of [-1,1.5,null,'1'])assert.throws(()=>checkSnapshot({...end,nextMs}));
});
