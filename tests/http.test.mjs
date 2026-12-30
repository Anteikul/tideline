import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {makeServer} from '../server.mjs';

test('HTTP smoke test, private source files and malformed input',async t=>{
  const server=makeServer();
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  const base='http://127.0.0.1:'+server.address().port;
  const post=(path,input)=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)});
  for(const path of ['/','/app.js','/style.css','/fish.svg','/healthz'])assert.equal((await fetch(base+path)).status,200);
  const html=await (await fetch(base+'/')).text();
  assert.doesNotMatch(html,/id="(?:hint|suggest|skip)"|aria-label="(?:Skip|Hint)"/i);
  assert.match(html,/id="advance" hidden/);
  assert.equal((await fetch(base+'/bank.mjs')).status,404);
  assert.equal((await fetch(base+'/.env')).status,404);
  assert.equal((await post('/api/start',{first:'missing'})).status,400);
  const pending=await (await post('/api/start',{first:'architects',seconds:0})).json();
  assert.ok(pending.waiting);
  assert.equal(pending.question,undefined);
  const ready=await (await post('/api/play',{...pending,action:'ready'})).json();
  assert.ok(ready.remainingMs>0 && ready.remainingMs<=15000 && ready.remainingMs>14000);
  assert.match(ready.question,/architect/);
  assert.ok(!('hint' in ready));
  for(const [action,code] of [['hint',400],['skip',400],['next',409]]){
    assert.equal((await post('/api/play',{...ready,action})).status,code);
  }
  const wrong=await (await post('/api/play',{...ready,action:'answer',text:'Leonardo da Vinic'})).json();
  assert.equal(wrong.status,'unknown');
  assert.ok(!('suggestion' in wrong));
  const first=ready;
  assert.equal(first.round,1);
  assert.equal((await post('/api/play',{...first,action:'answer',text:42})).status,400);
  const res=await post('/api/play',{...first,action:'answer',text:'DAVINCI',depth:9000});
  assert.equal(res.status,200);
  const result=await res.json();
  assert.equal(result.depth,200);
  assert.equal(result.answer.name,'Leonardo da Vinci');
  assert.equal((await post('/api/play',{id:result.id,revision:result.revision,action:'answer',text:'Gaudi'})).status,409);
  assert.equal((await post('/api/start',{data:'X'.repeat(3000)})).status,413);
});
