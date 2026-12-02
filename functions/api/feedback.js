// 中国文明地图 · 数据纠错反馈（写入 D1 表 feedback）
import { json, now, ipHash } from './lb/_lib.js';
const FIELDS = ['GDP', '人口', '面积', '别称/古称', '特产/名片', '城市名片/奇观', '下辖区县', '气候', '高铁/机场', '其他'];
const clean = (v, n) => [...String(v || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim()].slice(0, n).join('');
export async function onRequestPost({ request, env }) {
  let b = {}; try { b = await request.json(); } catch (e) {}
  const target = clean(b.target, 30), field = FIELDS.includes(b.field) ? b.field : '其他';
  const content = clean(b.content, 500), contact = clean(b.contact, 60), page = clean(b.page, 200);
  if (!target || content.length < 2) return json({ error: '请写一下哪里不对' }, 400);
  const iph = await ipHash(request);
  const c = await env.DB.prepare('SELECT COUNT(*) AS n FROM feedback WHERE iph=?1 AND created>?2').bind(iph, now() - 3600).first();
  if (c && c.n >= 10) return json({ error: '提交太频繁，稍后再试' }, 429);
  await env.DB.prepare('INSERT INTO feedback (target, field, content, contact, page, iph, created) VALUES (?1,?2,?3,?4,?5,?6,?7)')
    .bind(target, field, content, contact || null, page || null, iph, now()).run();
  return json({ ok: true });
}
