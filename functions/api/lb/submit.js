import { GAMES, json, now, ipHash, cleanName, cleanUid, rankOf, cnMidnight } from './_lib.js';
import { badName } from './_badwords.js';
export async function onRequestPost({ request, env }) {
  let b = {}; try { b = await request.json(); } catch (e) {}
  const G = GAMES[b.game], uid = cleanUid(b.uid), score = Math.floor(Number(b.score));
  if (!G || !uid || !Number.isFinite(score) || score < 0 || score > G.max) return json({ error: '成绩无效' }, 400);
  if (badName(b.name)) return json({ error: '昵称里有不合适的内容，换一个再提交吧' }, 400);
  const s = await env.DB.prepare('SELECT game, created, used FROM sessions WHERE token=?1').bind(String(b.token || '')).first();
  if (!s || s.game !== b.game) return json({ error: '这局游戏没有登记，刷新后再玩一局试试' }, 400);
  if (s.used) return json({ error: '这局成绩已经提交过了' }, 400);
  const el = now() - s.created;
  if (el > 6 * 3600) return json({ error: '这局游戏已过期' }, 400);
  if (el < G.minSec(score)) return json({ error: '用时太短，成绩未通过校验' }, 400);
  const iph = await ipHash(request);
  const c = await env.DB.prepare('SELECT COUNT(*) AS n FROM scores WHERE iph=?1 AND created>?2').bind(iph, now() - 3600).first();
  if (c && c.n >= 30) return json({ error: '提交太频繁，稍后再试' }, 429);
  if (b.game === 'daily' || b.game === 'us_daily') {
    const d = await env.DB.prepare('SELECT COUNT(*) AS n FROM scores WHERE game=?1 AND uid=?2 AND created>=?3').bind(b.game, uid, cnMidnight()).first();
    if (d && d.n) return json({ error: '今天的成绩已经提交过了，明天再来' }, 400);
  }
  const name = cleanName(b.name), detail = Math.max(0, Math.min(100000, Math.floor(Number(b.detail) || 0)));
  await env.DB.batch([
    env.DB.prepare('UPDATE sessions SET used=1 WHERE token=?1').bind(String(b.token)),
    env.DB.prepare('INSERT INTO scores (game, name, score, detail, uid, iph, created) VALUES (?1,?2,?3,?4,?5,?6,?7)')
      .bind(b.game, name, score, detail, uid, iph, now()),
    env.DB.prepare('UPDATE scores SET name=?1 WHERE uid=?2').bind(name, uid),
  ]);
  const best = await env.DB.prepare('SELECT MAX(score) AS m FROM scores WHERE game=?1 AND uid=?2').bind(b.game, uid).first();
  const isD = /daily$/.test(b.game);
  const from = isD ? cnMidnight() : 0;
  const r = isD ? await rankOf(env.DB, b.game, from, score) : await rankOf(env.DB, b.game, 0, best.m);
  return json({ ok: true, best: isD ? score : best.m, ...r });
}
