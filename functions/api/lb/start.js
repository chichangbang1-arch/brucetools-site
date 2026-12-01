import { GAMES, json, now } from './_lib.js';
// 开局时领一个一次性令牌，提交成绩时用它校验用时，防止直接伪造请求刷分
export async function onRequestPost({ request, env }) {
  let b = {}; try { b = await request.json(); } catch (e) {}
  if (!GAMES[b.game]) return json({ error: 'bad game' }, 400);
  const token = crypto.randomUUID().replace(/-/g, '');
  await env.DB.prepare('INSERT INTO sessions (token, game, created) VALUES (?1, ?2, ?3)').bind(token, b.game, now()).run();
  if (Math.random() < 0.02) await env.DB.prepare('DELETE FROM sessions WHERE created < ?1').bind(now() - 2 * 86400).run();
  return json({ token });
}
