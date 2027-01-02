import { randomInt, randomUUID } from 'node:crypto';
import { locales } from './public/locales.mjs';
import { answerNames } from './answers.mjs';
import { bank } from './bank.mjs';

export const normalize = value => value.normalize('NFKD').toLowerCase()
  .replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/ß/g, 'ss')
  .replace(/[^\p{L}\p{N}]/gu, '');

export const questionMs = 30000; // Roughly five seconds to read the question and 25 to answer.
export const levels = [
  {name:'Common', metres:200}, {name:'Uncommon', metres:400},
  {name:'Rare', metres:700}, {name:'Epic', metres:1100},
  {name:'Legendary', metres:1600}, {name:'Mythic', metres:2200}
];

function compile([id, question, rows]) {
  const aliases = new Map(), answers = [];
  const tiers = rows.split('\n');
  if (tiers.length !== levels.length) throw new Error('Expected six tiers in '+id);
  tiers.forEach((row, i) => {
    for (const entry of row.trim().split('|')) {
      const names = entry.split('/').map(name => name.trim());
      const translations = answerNames[id]?.[names[0]] ?? {};
      const item = { name: names[0], names: [...names], tier: i, translations };
      for (const variants of Object.values(translations)) names.push(...variants.split('/'));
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
  return {id, question, answers, aliases};
}
export const catalog = bank.map(compile);

// An answer that fits another topic is a real word, not a typo.
const validAnswers = new Set(catalog.flatMap(topic => [...topic.aliases.keys()]));

// Counts letters added, dropped, changed or swapped with a neighbour.
function countTypos(a, b) {
  let previous, last = Array.from({length:b.length+1}, (_, j) => j);
  for (let i=1;i<=a.length;i++) {
    const row = [i];
    for (let j=1;j<=b.length;j++) {
      row[j] = Math.min(last[j]+1, row[j-1]+1, last[j-1]+(a[i-1]===b[j-1] ? 0 : 1));
      if (i>1 && j>1 && a[i-1]===b[j-2] && a[i-2]===b[j-1]) row[j] = Math.min(row[j], previous[j-2]+1);
    }
    previous = last;
    last = row;
  }
  return last[b.length];
}

// shortcut: a real word missing from every topic can pass as a typo, until the bank lists it.
function correctTypo(topic, key, locale) {
  let fewest = key.length>=12 ? 2 : 1, match = null;
  if (key.length<5 || validAnswers.has(key)) return null;
  const digits = key.replace(/\D/g, '');
  for (const answer of topic.answers) {
    for (const name of answer.translations[locale]?.split('/') ?? answer.names) {
      const spelling = normalize(name);
      if (spelling[0]!==key[0] || Math.abs(spelling.length-key.length)>fewest
        || spelling.replace(/\D/g, '')!==digits) continue;
      const typos = countTypos(key, spelling);
      if (typos<fewest || (typos===fewest && !match)) [fewest, match] = [typos, answer];
      else if (typos===fewest && match!==answer) match = 'ambiguous';
    }
  }
  return match==='ambiguous' ? null : match;
}

// Optional reviewers may map an input to an existing entry in this category.
// It gets no session identifier. Never trust a reviewer with depth or writes.
export async function resolveAnswer(topic, raw, reviewer = null, locale = 'en') {
  const key = normalize(raw);
  if (!key) return {status:'unknown'};
  const answer = topic.aliases.get(key) ?? correctTypo(topic, key, locale);
  if (answer) return {status:'accepted', answer};
  if (reviewer) {
    const controller = new AbortController();
    let timeout;
    try {
      const guess = await Promise.race([
        Promise.resolve().then(() => reviewer({category:topic.id, text:raw, signal:controller.signal})),
        new Promise(resolve => {timeout=setTimeout(()=>{controller.abort(); resolve(null)},1500)})
      ]);
      if (typeof guess === 'string') {
        const matched = topic.aliases.get(normalize(guess));
        if (matched) return {status:'accepted', answer:matched};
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
    answer:s.answer,levels:s.levels,locale:s.locale,
    finished:!current, history:s.history.slice()};
}
export const lifetime = 30*60*1000;
export function createGameStore({reviewer=null, clock=Date.now, limit=2000}={}) {
  const games = new Map();
  function sweep() {
    const now=clock();
    for(const [id,g] of games) if(g.expires<=now) games.delete(id);
  }
  function start(first, locale='en') {
    const lang=typeof locale==='string' && Object.hasOwn(locales,locale) ? locale : 'en';
    const words=locales[lang];
    requireValue(!first || catalog.some(t=>t.id===first),400,'Unknown topic.');
    if (games.size>=limit) sweep();
    requireValue(games.size<limit,503,'All dive slots are occupied. Try again shortly.');
    const rounds=pickTopics(first).map(topic=>({
      ...topic, question: lang==='en' ? topic.question : words.questions[topic.id] || topic.question
    }));
    const game={id:randomUUID(),revision:0,rounds,index:0,answer:null,locale:lang,
      levels:levels.map((level,i)=>({...level,name:words.levels[i]})),
      deadline:null,history:[],depth:0,expires:clock()+lifetime};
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
    requireValue(['ready','answer','next'].includes(action),400,'Unknown action.');
    let status=action;
    const remaining=timeLeft(s,received);
    if(action==='ready'){
      requireValue(s.deadline===null,409,'This question is already open.');
      s.deadline=received+questionMs;
    } else if(s.deadline===null){
      throw new GameError(409,'Wait for the dive to finish.');
    } else if (action==='next') {
      requireValue(s.answer || remaining===0,409,'This question is still open.');
      s.history.push({question:topic.question,answer:s.answer,timedOut:remaining===0});
      s.index++;s.answer=null;s.deadline=null;
    } else {
      requireValue(!s.answer,409,'Already answered.');
      if(remaining===0)return {...snapshot(s,clock()),status:'timeout'};
      requireValue(typeof text==='string' && text.length<=90 && normalize(text),400,'Enter a name or word.');
      const check=await resolveAnswer(topic,text,reviewer,s.locale);
      if (s.revision!==revision) return {...snapshot(s,clock()),status:'sync'};
      if (check.status!=='accepted') return {...snapshot(s,clock()),status:'unknown'};
      const {tier,translations}=check.answer;
      const name=translations[s.locale]?.split('/')[0] || check.answer.name;
      const metres=levels[tier].metres;
      s.answer={name,tier,metres,remainingMs:remaining};
      s.depth+=metres;
      status='accepted';
    }
    s.expires=clock()+lifetime;
    s.revision++;
    return {...snapshot(s,clock()),status};
  }
  return {start,play,sweep};
}
