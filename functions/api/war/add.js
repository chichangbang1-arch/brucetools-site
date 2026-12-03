import { GAMES, json, now, ipHash, cleanUid, cnMidnight } from '../lb/_lib.js';
import { mapOf, baseOf, validCity, points, season, DAY_CAP } from './_war.js';
// POST /api/war/add {game, token, score, city, uid}：一局结束后把战力记到效力的城市。用开局令牌校验用时，一个令牌只能记一次
export async function onRequestPost({ request, env }) {
  let b = {}; try { b = await request.json(); } catch (e) {}
  const game = String(b.game || ''), G = GAMES[game], uid = cleanUid(b.uid), score = Math.floor(Number(b.score)), city = String(b.city || '');
  if (!G || /^w_/.test(game) || !uid || !Number.isFinite(score) || score < 0 || score > G.max) return json({ error: 'bad score' }, 400);
  const map = mapOf(game), base = baseOf(game);
  if (!validCity(map, city)) return json({ error: 'bad city' }, 400);
  const s = await env.DB.prepare('SELECT game, created FROM sessions WHERE token=?1').bind(String(b.token || '')).first();
  if (!s || s.game !== game) return json({ error: 'no session' }, 400);
  const el = now() - s.created;
  if (el > 6 * 3600 || el < G.minSec(score)) return json({ error: 'bad timing' }, 400);
  let pts = points(base, score);
  if (pts <= 0) return json({ ok: true, pts: 0 });
  const iph = await ipHash(request), day = cnMidnight();
  if (base === 'daily') {
    const d = await env.DB.prepare('SELECT COUNT(*) AS n FROM war_log WHERE game=?1 AND uid=?2 AND created>=?3').bind(game, uid, day).first();
    if (d && d.n) return json({ ok: true, pts: 0, capped: true });
  }
  const used = await env.DB.prepare('SELECT COALESCE(SUM(CASE WHEN uid=?1 THEN pts END),0) AS u, COALESCE(SUM(pts),0) AS i FROM war_log WHERE map=?2 AND created>=?3 AND (uid=?1 OR iph=?4)').bind(uid, map, day, iph).first();
  const room = Math.min(DAY_CAP - (used ? used.u : 0), DAY_CAP * 3 - (used ? used.i : 0));
  if (room <= 0) return json({ ok: true, pts: 0, capped: true });
  pts = Math.min(pts, room);
  const se = season();
  try {
    await env.DB.prepare('INSERT INTO war_log (season, map, city, game, pts, uid, iph, token, created) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9)').bind(se, map, city, game, pts, uid, iph, String(b.token), now()).run();
  } catch (e) { return json({ ok: true, pts: 0, dup: true }); }
  const t = await env.DB.prepare('SELECT SUM(pts) AS p FROM war_log WHERE season=?1 AND map=?2 AND city=?3').bind(se, map, city).first();
  const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM (SELECT SUM(pts) AS p FROM war_log WHERE season=?1 AND map=?2 GROUP BY city) WHERE p>?3').bind(se, map, t.p).first();
  return json({ ok: true, pts, city, total: t.p, rank: (r ? r.n : 0) + 1 });
}
