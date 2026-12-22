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
  assert.equal((await fetch(base+'/bank.mjs')).status,404);
  assert.equal((await fetch(base+'/.env')).status,404);
  assert.equal((await post('/api/start',{first:'missing'})).status,400);
  const first=await (await post('/api/start',{first:'architects'})).json();
  assert.equal(first.round,1);
  assert.equal((await post('/api/play',{...first,action:'answer',text:42})).status,400);
  const res=await post('/api/play',{...first,action:'answer',text:'DAVINCI',score:9000});
  assert.equal(res.status,200);
  assert.equal((await res.json()).score,10);
  assert.equal((await post('/api/start',{data:'X'.repeat(3000)})).status,413);
});
