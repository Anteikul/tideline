// Produce a single file that works on file://, with no build-time dependencies.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { Script } from 'node:vm';
const at = name => new URL('./'+name, import.meta.url);
const read = name => readFileSync(at(name),'utf8').replace(/\r\n/g,'\n');
const inline = file=>read(file).replace(/^import .*$/gm,'').replace(/^export /gm,'');
const source = inline('public/app.js');
const localeSource = inline('public/locales.mjs');
// Reuse the same depth and lookup code. Here IDs stay entirely in this tab.
const engine = ['bank.mjs','answers.mjs','game.mjs'].map(inline).join('\n');
const adapter = [
  'const offline=true;',
  'const requestMove=(()=>{',
  '  let game, serial=0;',
  '  const randomInt=n=>Math.floor(Math.random()*n),randomUUID=()=>String(++serial);',
  engine,
  '  return async (action,payload)=>{',
  "    if(action==='start'){game=createGameStore();return game.start(payload.first,payload.locale)}",
  '    try{return await game.play(payload)}',
  '    catch(err){err.status=err.code;throw err}',
  '  };',
  '})();'
].join('\n');
const script=(localeSource+'\n'+source.replace('const offline=false;',()=>adapter)).replace(/<\/script/gi,'<\\/script');
new Script(script);
const css=read('public/style.css');
const icon='data:image/svg+xml;base64,'+Buffer.from(read('public/fish.svg')).toString('base64');
const html=read('public/index.html')
  .replace('<meta charset="utf-8">','<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'">')
  .replace('href="/fish.svg"','href="'+icon+'"')
  .replace('<link rel="stylesheet" href="/style.css">',()=>'<style>\n'+css+'\n</style>')
  .replace('<meta name="tideline-api" content="/api">','')
  .replace('<script type="module" src="/app.js"></script>',()=>'<!--\n'+read('LICENSE.md')+'\n-->')
  .replace('</body>',()=>'<script>\n'+script+'\n</script>\n</body>');
if (/\bfetch\s*\(|\b(?:src|href)="(?:\/|https?:)|\/api\/|node:crypto/.test(html)) throw Error('Unexpected online dependency');
if(process.argv.includes('--check')){
  if(read('Tideline.html')!==html)throw Error('Refresh Tideline.html with node build-offline.mjs');
  // Exercise the embedded adapter in a fresh context without fetch or Node imports.
  const request = new Script(localeSource+'\n'+adapter+'\nrequestMove').runInNewContext();
  let state = await request('start',{first:'architects'});
  const move = async (action,text) => {
    const {id,revision} = state;
    state = await request(action,{id,revision,action,text});
  };
  assert.ok(state.waiting);
  assert.equal(state.question,undefined);
  await move('ready');
  assert.ok(state.remainingMs>29000 && state.remainingMs<=30000);
  await assert.rejects(move('hint'),{code:400});
  await assert.rejects(move('skip'),{code:400});
  await assert.rejects(move('next'),{code:409});
  await move('answer','davinci');
  assert.equal(state.depth,200);
  assert.equal(state.answer.tier,0);
  await assert.rejects(move('answer','Gaudi'),{code:409});
  await move('next');
  assert.equal(state.round,2);
  assert.ok(state.waiting);
  assert.equal(state.depth,200);
  assert.equal(state.remainingMs,30000);
  assert.equal(state.history[0].answer.name,'Leonardo da Vinci');
  state = await request('start',{first:'capitals',locale:'pl'});
  await move('ready');
  assert.equal(state.question,'Podaj nazwę europejskiej stolicy.');
  await move('answer','Praga');
  assert.equal(state.answer.name,'Praga');
  console.log('Offline copy matches the source and passes the first round.');
}else{
  writeFileSync(at('Tideline.html'),html);
  console.log('Built Tideline.html');
}
