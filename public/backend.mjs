// For static hosting, set tideline-api in index.html to your API base URL.
// The bundled Node server can proxy /api to a different host without CORS.
export async function requestMove(action, payload, signal) {
  const base = document.querySelector('meta[name="tideline-api"]').content.replace(/\/+$/, '');
  const route = action === 'start' ? 'start' : 'play';
  const response = await fetch(base + '/' + route, {
    method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify(payload), signal, redirect: 'error'
  });
  if (!response.ok) throw Object.assign(new Error('Request failed'), {status: response.status});
  const data = await response.json();
  checkSnapshot(data);
  return data;
}

// Everything in the recap is optional. See docs/backend.md.
function validRecap(recap) {
  if (recap === undefined) return true;
  const count = n => Number.isInteger(n) && n >= 0;
  const list = (items, length, valid) => items === undefined ||
    Array.isArray(items) && items.length === length && items.every(valid);
  return recap !== null && typeof recap === 'object' &&
    (recap.deeper === undefined || count(recap.deeper) && recap.deeper <= 100) &&
    list(recap.depths, 23, count) &&
    list(recap.same, 5, n => n === null || count(n)) &&
    list(recap.answers, 5, tiers => list(tiers ?? null, 6, tier => count(tier?.count) &&
      Array.isArray(tier.names) && tier.names.length <= tier.count &&
      tier.names.every(name => typeof name === 'string' && name.length <= 90)));
}

// Keep malformed responses out of the animation loop and the local record.
export function checkSnapshot(s) {
  const validAnswer = a => a === null || (
    typeof a?.name === 'string' && a.name.length > 0 && a.name.length <= 90 &&
    Number.isInteger(a.tier) && a.tier >= 0 && a.tier < 6 &&
    a.metres === s.levels[a.tier].metres
  );
  if (!s || typeof s.id !== 'string' || !s.id || !Number.isInteger(s.revision) || s.revision < 0 ||
      !Number.isInteger(s.depth) || s.depth < 0 || s.depth > 11000 ||
      !Array.isArray(s.levels) || s.levels.length !== 6 ||
      !s.levels.every((level,i) => typeof level?.name === 'string' &&
        Number.isInteger(level.metres) && level.metres > (s.levels[i-1]?.metres ?? 0) && level.metres <= 2200) ||
      s.total !== 5 || !Array.isArray(s.history) || s.history.length > 5 ||
      s.round !== s.history.length + 1 || s.finished !== (s.history.length === 5) ||
      typeof s.waiting !== 'boolean' || !validAnswer(s.answer) ||
      !s.history.every(item => item && validAnswer(item.answer)) ||
      (s.finished || s.waiting ? s.answer !== null : typeof s.question !== 'string' || !s.question.trim()) ||
      !validRecap(s.recap) || (s.nextMs !== undefined && !(Number.isInteger(s.nextMs) && s.nextMs >= 0)) ||
      (!s.finished && (!Number.isFinite(s.remainingMs) || s.remainingMs < 0 || s.remainingMs > 30000)) ||
      s.depth !== s.history.reduce((m,item) => m + (item.answer?.metres ?? 0), s.answer?.metres ?? 0)) {
    throw new Error('Invalid game state');
  }
}
