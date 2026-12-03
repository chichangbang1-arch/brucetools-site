// 城市荣誉战：玩小游戏的得分自动算进玩家效力的城市，每月一个赛季（按北京时间）
import { CITIES } from './_cities.js';
export const mapOf = game => { const i = game.indexOf('_'); return i < 0 ? 'cn' : game.slice(0, i); };
export const baseOf = game => { const i = game.indexOf('_'); return i < 0 ? game : game.slice(i + 1); };
export const validCity = (map, city) => !!(CITIES[map] && CITIES[map].includes(city));
// 战力换算（服务器说了算）：每局封顶 100 左右
export function points(base, score) {
  if (base === 'daily') return 5 + score * 10;                 // 每日一猜：参与 5 分，越早猜中越高，最多 65
  if (base === 'guess') return score * 2;                      // 标准赛 25 分 → 50
  if (base === 'endless') return Math.min(score, 50) * 2;      // 无尽模式
  if (base === 'duel') return Math.min(score, 30) * 3;         // 对决连胜
  if (base === 'blitz') return Math.min(score, 50) * 2;        // 60 秒挑战
  return 0;
}
export const season = (t = Date.now()) => new Date(t + 8 * 3600e3).toISOString().slice(0, 7);
export const prevSeason = () => { const d = new Date(Date.now() + 8 * 3600e3); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - 1); return d.toISOString().slice(0, 7); };
export const DAY_CAP = 400;   // 每人每天每张地图最多贡献的战力
export async function board(DB, map, se, limit = 50) {
  const r = await DB.prepare('SELECT city, SUM(pts) AS pts, COUNT(DISTINCT uid) AS n FROM war_log WHERE season=?1 AND map=?2 GROUP BY city ORDER BY pts DESC, MIN(created) ASC LIMIT ?3').bind(se, map, limit).all();
  return r.results || [];
}
