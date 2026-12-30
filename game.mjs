import { randomInt, randomUUID } from 'node:crypto';
import { bank } from './bank.mjs';

export const normalize = value => value.normalize('NFKD').toLowerCase()
  .replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/ß/g, 'ss')
  .replace(/[^\p{L}\p{N}]/gu, '');

function compile([id, question, hint, rows]) {
  const aliases = new Map(), answers = [];
  const tiers = rows.split('\n');
  if (tiers.length !== 3) throw new Error('Expected three tiers in '+id);
  tiers.forEach((row, i) => {
    for (const entry of row.trim().split('|')) {
      const names = entry.split('/').map(name => name.trim());
      const item = { name: names[0], points: [10, 15, 25][i] };
      answers.push(item);
      for (const name of names) {
        const key = normalize(name);
        if (!key || (aliases.has(key) && aliases.get(key) !== item)) {
          throw new Error('Ambiguous answer: '+id+' / '+name);
        }
        aliases.set(key, item);
      }
    }
  });
  return {id, question, hint, answers, aliases};
}
export const catalog = bank.map(compile);

// A single edit or a swapped pair yields a suggestion only, never automatic credit.
function near(a, b) {
  if (Math.abs(a.length - b.length) > 1 || Math.min(a.length,b.length) < 5) return false;
  if (a.length < b.length) return near(b, a);
  let i = 0;
  while (i < b.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.slice(i+1) === b.slice(i);
  return a.slice(i+1) === b.slice(i+1) ||
    (a[i] === b[i+1] && a[i+1] === b[i] && a.slice(i+2) === b.slice(i+2));
}

// Optional extension: an async reviewer can suggest a canonical, existing entry.
// It gets no session identifier. Never trust a reviewer with scoring or writes.
export async function resolveAnswer(topic, raw, reviewer = null) {
  const key = normalize(raw);
  if (!key) return {status:'unknown'};
  const answer = topic.aliases.get(key);
  if (answer) return {status:'accepted', answer};
  const matches = new Set();
  for (const [alias, item] of topic.aliases) if (near(key, alias)) matches.add(item.name);
  if (matches.size === 1) return {status:'suggest', suggestion:[...matches][0]};
  if (reviewer) {
    const controller = new AbortController();
    let timeout;
    try {
      const guess = await Promise.race([
        Promise.resolve().then(() => reviewer({category:topic.id, text:raw, signal:controller.signal})),
        new Promise(resolve => {timeout=setTimeout(()=>{controller.abort(); resolve(null)},1500)})
      ]);
      if (typeof guess === 'string') {
        const suggestion = topic.aliases.get(normalize(guess));
        if (suggestion) return {status:'suggest', suggestion:suggestion.name};
      }
    } catch { /* Offline play must keep working. */ }
    finally {clearTimeout(timeout)}
  }
  return {status:'unknown'};
}

export class GameError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}
function requireValue(test, code, message) {
  if (!test) throw new GameError(code, message);
}
function pickTopics(first) {
  const pool = catalog.filter(x => x.id !== first);
  for (let i=pool.length-1;i>0;i--) {
    const j=randomInt(i+1);
    [pool[i],pool[j]]=[pool[j],pool[i]];
  }
  if (first) pool.unshift(catalog.find(x=>x.id===first));
  return pool.slice(0,5);
}
// Questions stay hidden until the camera arrives. Only the game clock sets deadlines.
function timeLeft(s,now) {
  if(!s.seconds || !s.rounds[s.index])return null;
  if(s.deadline===null)return s.seconds*1000;
  return s.frozenMs ?? Math.max(0,s.deadline-now);
}
function snapshot(s,now) {
  const current=s.rounds[s.index];
  const waiting=!!current && s.seconds>0 && s.deadline===null;
  const remainingMs=timeLeft(s,now);
  return {id:s.id, revision:s.revision, score:s.score, round:s.index+1, total:s.rounds.length,
    seconds:s.seconds,waiting,remainingMs,question:waiting?undefined:current?.question, answers:s.answers, hint:s.hint?current?.hint:null,
    finished:!current, history:s.history, streak:s.streak};
}
export const lifetime = 30*60*1000;
export function createGameStore({reviewer=null, clock=Date.now, limit=2000}={}) {
  const games = new Map();
  function sweep() {
    const now=clock();
    for(const [id,g] of games) if(g.expires<=now) games.delete(id);
  }
  function start(first,seconds=0) {
    requireValue([0,15,30,60].includes(seconds),400,'Unknown time limit.');
    requireValue(!first || catalog.some(t=>t.id===first),400,'Unknown topic.');
    if (games.size>=limit) sweep();
    requireValue(games.size<limit,503,'All dive slots are occupied. Try again shortly.');
    const game={id:randomUUID(),revision:0,rounds:pickTopics(first),index:0,answers:[],
      seconds,deadline:null,frozenMs:null,
      history:[],score:0,streak:0,hint:false,expires:clock()+lifetime};
    games.set(game.id,game);
    return snapshot(game,clock());
  }
  async function play({id,revision,action,text}) {
    const s=games.get(id);
    const received=clock();
    requireValue(s && s.expires>received,410,'This dive expired. Start a new one.');
    if (s.revision!==revision) return {...snapshot(s,clock()),status:'sync'};
    const topic=s.rounds[s.index];
    requireValue(topic,409,'This dive already ended.');
    let result={status:action};
    const remaining=timeLeft(s,received);
    if(action==='ready'){
      requireValue(s.seconds>0 && s.deadline===null,409,'This zone is already open.');
      s.deadline=received+s.seconds*1000;
    } else if(s.seconds && s.deadline===null){
      throw new GameError(409,'Wait for the dive to finish.');
    } else if(remaining===0 && (action==='answer'||action==='hint')){
      return {...snapshot(s,clock()),status:'timeout'};
    } else if (action==='answer') {
      requireValue(typeof text==='string' && text.length<=90 && normalize(text),400,'Enter a name or word.');
      requireValue(s.answers.length<2,409,'This pair is complete.');
      const check=await resolveAnswer(topic,text,reviewer);
      if (s.revision!==revision) return {...snapshot(s,clock()),status:'sync'};
      if (check.status!=='accepted') return {...snapshot(s,clock()),...check};
      const {name,points}=check.answer;
      if(s.answers.some(entry=>entry.name===name)) return {...snapshot(s,clock()),status:'duplicate'};
      const bonus=s.answers.length && !s.hint?10:0;
      const earned=points+bonus;
      s.score+=earned;
      s.answers.push({name,points:earned});
      // A guess received before zero counts even if adjudication finishes later.
      if(s.answers.length===2)s.frozenMs=remaining;
      result={status:'accepted',earned,bonus};
    } else if (action==='hint') {
      requireValue(s.answers.length<2,409,'This pair is complete.');
      s.hint=true;
    } else if (action==='next') {
      const example=topic.answers.find(a=>!s.answers.some(b=>a.name===b.name)).name;
      s.history.push({question:topic.question,answers:s.answers,example,hint:s.hint,timedOut:remaining===0});
      s.streak=s.answers.length===2?s.streak+1:0;
      s.index++;s.hint=false;s.answers=[];
      s.deadline=null;s.frozenMs=null;
    } else throw new GameError(400,'Unknown action.');
    s.expires=clock()+lifetime;
    s.revision++;
    return {...snapshot(s,clock()),...result};
  }
  return {start,play,sweep};
}
