import { json, cleanUid } from '../lb/_lib.js';
import { CITIES } from './_cities.js';
import { season, prevSeason, board } from './_war.js';
// GET /api/war?map=cn&uid=xxx → 本赛季城市战力榜 + 我的贡献 + 上赛季前三
export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), map = u.searchParams.get('map') || 'cn', uid = cleanUid(u.searchParams.get('uid'));
  if (!CITIES[map]) return json({ error: 'bad map' }, 400);
  const se = season(), top = await board(env.DB, map, se);
  const tot = await env.DB.prepare('SELECT COUNT(DISTINCT uid) AS n, COALESCE(SUM(pts),0) AS p FROM war_log WHERE season=?1 AND map=?2').bind(se, map).first();
  let me = [];
  if (uid) me = (await env.DB.prepare('SELECT city, SUM(pts) AS pts FROM war_log WHERE season=?1 AND map=?2 AND uid=?3 GROUP BY city ORDER BY pts DESC').bind(se, map, uid).all()).results || [];
  const prev = await board(env.DB, map, prevSeason(), 3);
  return json({ season: se, top, players: tot ? tot.n : 0, total: tot ? tot.p : 0, me, prev });
}
