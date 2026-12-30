import { randomInt, randomUUID } from 'node:crypto';
import { bank } from './bank.mjs';

export const normalize = value => value.normalize('NFKD').toLowerCase()
  .replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/ß/g, 'ss')
  .replace(/[^\p{L}\p{N}]/gu, '');

export const questionMs = 15000;
export const levels = [
  {name:'Common', metres:200}, {name:'Uncommon', metres:400},
  {name:'Rare', metres:700}, {name:'Epic', metres:1100},
  {name:'Legendary', metres:1600}, {name:'Mythic', metres:2200}
];

function compile([id, question, hint, rows]) {
  const aliases = new Map(), answers = [];
  const tiers = rows.split('\n');
  if (tiers.length !== levels.length) throw new Error('Expected six tiers in '+id);
  tiers.forEach((row, i) => {
    for (const entry of row.trim().split('|')) {
      const names = entry.split('/').map(name => name.trim());
      const item = { name: names[0], tier: i };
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
// It gets no session identifier. Never trust a reviewer with depth or writes.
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
// The question and its deadline exist together, after the cast or descent.
function timeLeft(s,now) {
  if(!s.rounds[s.index])return null;
  if(s.deadline===null)return questionMs;
  return s.answer?.remainingMs ?? Math.max(0,s.deadline-now);
}
function snapshot(s,now) {
  const current=s.rounds[s.index];
  const waiting=!!current && s.deadline===null;
  return {id:s.id, revision:s.revision, depth:s.depth, round:s.index+1, total:s.rounds.length,
    waiting,remainingMs:timeLeft(s,now),question:waiting?undefined:current?.question,
    answer:s.answer, hint:s.hint?current?.hint:null,levels,
    finished:!current, history:s.history.slice()};
}
export const lifetime = 30*60*1000;
export function createGameStore({reviewer=null, clock=Date.now, limit=2000}={}) {
  const games = new Map();
  function sweep() {
    const now=clock();
    for(const [id,g] of games) if(g.expires<=now) games.delete(id);
  }
  function start(first) {
    requireValue(!first || catalog.some(t=>t.id===first),400,'Unknown topic.');
    if (games.size>=limit) sweep();
    requireValue(games.size<limit,503,'All dive slots are occupied. Try again shortly.');
    const game={id:randomUUID(),revision:0,rounds:pickTopics(first),index:0,answer:null,
      deadline:null,history:[],depth:0,hint:false,expires:clock()+lifetime};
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
    let status=action;
    const remaining=timeLeft(s,received);
    if(action==='ready'){
      requireValue(s.deadline===null,409,'This question is already open.');
      s.deadline=received+questionMs;
    } else if(s.deadline===null){
      throw new GameError(409,'Wait for the dive to finish.');
    } else if (action==='next') {
      s.history.push({question:topic.question,answer:s.answer,hint:s.hint,timedOut:remaining===0});
      s.index++;s.hint=false;s.answer=null;s.deadline=null;
    } else {
      requireValue(action==='answer'||action==='hint',400,'Unknown action.');
      requireValue(!s.answer,409,'Already answered.');
      if(remaining===0)return {...snapshot(s,clock()),status:'timeout'};
      if(action==='hint')s.hint=true;
      else {
        requireValue(typeof text==='string' && text.length<=90 && normalize(text),400,'Enter a name or word.');
        const check=await resolveAnswer(topic,text,reviewer);
        if (s.revision!==revision) return {...snapshot(s,clock()),status:'sync'};
        if (check.status!=='accepted') return {...snapshot(s,clock()),...check};
        const {name,tier}=check.answer;
        const metres=levels[tier].metres;
        s.answer={name,tier,metres,remainingMs:remaining};
        s.depth+=metres;
        status='accepted';
      }
    }
    s.expires=clock()+lifetime;
    s.revision++;
    return {...snapshot(s,clock()),status};
  }
  return {start,play,sweep};
}
