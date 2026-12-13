// 产品预约登记（写入 D1 表 waitlist）：用来测「地图视频生成器」等新产品有多少人感兴趣
import { json, now, ipHash } from './lb/_lib.js';
const PRODUCTS = ['mapvideo'];
const ROLES = ['自媒体博主', '老师/培训', '企业/品牌', '学生', '其他'];
const PRICES = ['只用免费版', '¥29/月', '¥59/月', '¥99/月', '按条付费'];
const clean = (v, n) => [...String(v || '').replace(/[\u0000-\u001f]/g, ' ').trim()].slice(0, n).join('');
export async function onRequestPost({ request, env }) {
  let b = {}; try { b = await request.json(); } catch (e) {}
  const product = PRODUCTS.includes(b.product) ? b.product : 'mapvideo';
  const contact = clean(b.contact, 60);
  if (contact.length < 3) return json({ error: '请留一个微信号或邮箱' }, 400);
  const role = ROLES.includes(b.role) ? b.role : '其他';
  const price = PRICES.includes(b.price) ? b.price : null;
  const use_case = clean(b.use_case, 300), src = clean(b.src, 40);
  const iph = await ipHash(request);
  const c = await env.DB.prepare('SELECT COUNT(*) AS n FROM waitlist WHERE iph=?1 AND created>?2').bind(iph, now() - 3600).first();
  if (c && c.n >= 5) return json({ error: '提交太频繁，稍后再试' }, 429);
  await env.DB.prepare('INSERT INTO waitlist (product, contact, role, use_case, price, src, iph, created) VALUES (?1,?2,?3,?4,?5,?6,?7,?8)')
    .bind(product, contact, role, use_case || null, price, src || null, iph, now()).run();
  const t = await env.DB.prepare('SELECT COUNT(*) AS n FROM waitlist WHERE product=?1').bind(product).first();
  return json({ ok: true, n: t ? t.n : null });
}
