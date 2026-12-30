import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createGameStore, GameError } from './game.mjs';

const publicFiles = new Map([
  ['/','text/html; charset=utf-8'],['/style.css','text/css; charset=utf-8'],
  ['/app.js','text/javascript; charset=utf-8'],['/fish.svg','image/svg+xml']
].map(([path,type])=>[path,{type,body:readFileSync(new URL('./public'+(path==='/'?'/index.html':path),import.meta.url))}]));

export function makeServer({reviewer=null}={}) {
  const games=createGameStore({reviewer});
  const buckets=new Map();
  const sweep=setInterval(()=>{games.sweep();buckets.clear()},60000);
  sweep.unref();
  const server=createServer({requestTimeout:12000,headersTimeout:8000,maxHeaderSize:8192},async (req,res)=>{
    const send=(code,body,type='application/json; charset=utf-8')=>{
      res.writeHead(code,{'Content-Type':type, 'Cache-Control':'no-store',
        'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'",
        'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});
      res.end(req.method==='HEAD'?undefined:Buffer.isBuffer(body)?body:JSON.stringify(body));
    };
    try {
      const path=(req.url||'').split('?')[0];
      if(req.method==='GET'||req.method==='HEAD'){
        if(path==='/healthz')return send(200,{ok:true,service:'tideline',mode:'local'});
        const file=publicFiles.get(path);
        if(file)return send(200,file.body,file.type);
      }
      if(!['/api/start','/api/play'].includes(path))return send(404,{error:'Not found.'});
      if(req.method!=='POST')return send(405,{error:'POST required.'});
      if(req.headers['sec-fetch-site']==='cross-site')return send(403,{error:'Cross-site request.'});
      if(req.headers['content-type']?.split(';')[0].trim()!=='application/json')return send(415,{error:'Expected JSON.'});
      const who=req.socket.remoteAddress, cost=path==='/api/start'?10:1;
      const used=(buckets.get(who)||0)+cost;
      if(used>600) return send(429,{error:'Please slow down and try again in a minute.'});
      buckets.set(who,used);
      let bytes=0, parts=[];
      for await(const chunk of req){
        bytes+=chunk.length;
        if(bytes>2048)return send(413,{error:'Request too large.'});
        parts.push(chunk);
      }
      let input;
      try{input=JSON.parse(Buffer.concat(parts).toString('utf8'))}catch{}
      if(!input||typeof input!=='object'||Array.isArray(input))return send(400,{error:'Invalid JSON.'});
      const result=path==='/api/start'?games.start(input.first,input.seconds):await games.play(input);
      send(200,result);
    }catch(error){
      if(!res.headersSent)send(error instanceof GameError?error.code:500,{error:error instanceof GameError?error.message:'Could not process this request.'});
    }
  });
  server.on('close',()=>clearInterval(sweep));
  return server;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const port=Number(process.env.PORT||3187);
  const host=process.env.HOST||'127.0.0.1';
  const server=makeServer();
  server.listen(port,host,()=>console.log('Tideline listening on http://'+host+':'+port));
  for (const sig of ['SIGINT','SIGTERM']) process.once(sig,()=>server.close());
}
