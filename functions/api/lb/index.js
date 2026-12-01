import { GAMES, json, since, cleanUid, rankOf } from './_lib.js';
// GET /api/lb?game=guess&period=all|week|day&uid=xxx
export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), game = u.searchParams.get('game'), period = u.searchParams.get('period') || 'all';
  if (!GAMES[game]) return json({ error: 'bad game' }, 400);
  const from = since(period), uid = cleanUid(u.searchParams.get('uid'));
  const { results } = await env.DB.prepare(
    'SELECT uid, name, MAX(score) AS score, detail, created FROM scores WHERE game=?1 AND created>=?2 GROUP BY uid ORDER BY score DESC, created ASC LIMIT 20'
  ).bind(game, from).all();
  let me = null, total = 0;
  if (uid) {
    const m = await env.DB.prepare('SELECT MAX(score) AS m FROM scores WHERE game=?1 AND uid=?2 AND created>=?3').bind(game, uid, from).first();
    if (m && m.m != null) { const r = await rankOf(env.DB, game, from, m.m); me = { score: m.m, rank: r.rank }; total = r.total; }
  }
  if (!total) { const t = await env.DB.prepare('SELECT COUNT(DISTINCT uid) AS n FROM scores WHERE game=?1 AND created>=?2').bind(game, from).first(); total = t ? t.n : 0; }
  return json({ top: results.map(r => ({ name: r.name, score: r.score, detail: r.detail, me: !!uid && r.uid === uid })), me, total });
}
