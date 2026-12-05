// 中国文明地图 · 小游戏排行榜（Cloudflare Pages Functions + D1，绑定名 DB）
export const GAMES = {
  jp_daily: { max: 6, minSec: s => 5 }, jp_guess: { max: 25, minSec: s => 10 }, jp_endless: { max: 47, minSec: s => s * 2.5 }, jp_duel: { max: 1000, minSec: s => s * 0.8 },   // 日本版
  es_daily: { max: 6, minSec: s => 5 }, es_guess: { max: 25, minSec: s => 10 }, es_endless: { max: 52, minSec: s => s * 2.5 }, es_duel: { max: 1000, minSec: s => s * 0.8 },   // 西班牙版
  fr_daily: { max: 6, minSec: s => 5 }, fr_guess: { max: 25, minSec: s => 10 }, fr_endless: { max: 101, minSec: s => s * 2.5 }, fr_duel: { max: 1000, minSec: s => s * 0.8 },   // 法国版
  kr_daily: { max: 6, minSec: s => 5 }, kr_guess: { max: 25, minSec: s => 10 }, kr_endless: { max: 16, minSec: s => s * 2.5 }, kr_duel: { max: 1000, minSec: s => s * 0.8 },   // 韩国版
  de_daily: { max: 6, minSec: s => 5 }, de_guess: { max: 25, minSec: s => 10 }, de_endless: { max: 400, minSec: s => s * 2.5 }, de_duel: { max: 1000, minSec: s => s * 0.8 },   // 德国版
  uk_daily: { max: 6, minSec: s => 5 }, uk_guess: { max: 25, minSec: s => 10 }, uk_endless: { max: 182, minSec: s => s * 2.5 }, uk_duel: { max: 1000, minSec: s => s * 0.8 },   // 英国版
  eu_daily: { max: 6, minSec: s => 5 }, eu_guess: { max: 25, minSec: s => 10 }, eu_endless: { max: 244, minSec: s => s * 2.5 }, eu_duel: { max: 1000, minSec: s => s * 0.8 },   // 欧盟总图
  ws_daily: { max: 6, minSec: s => 5 }, ws_guess: { max: 25, minSec: s => 10 }, ws_endless: { max: 11, minSec: s => s * 2.5 }, ws_duel: { max: 1000, minSec: s => s * 0.8 },   // 萨摩亚版
  vu_daily: { max: 6, minSec: s => 5 }, vu_guess: { max: 25, minSec: s => 10 }, vu_endless: { max: 6, minSec: s => s * 2.5 }, vu_duel: { max: 1000, minSec: s => s * 0.8 },   // 瓦努阿图版
  sb_daily: { max: 6, minSec: s => 5 }, sb_guess: { max: 25, minSec: s => 10 }, sb_endless: { max: 10, minSec: s => s * 2.5 }, sb_duel: { max: 1000, minSec: s => s * 0.8 },   // 所罗门群岛版
  fj_daily: { max: 6, minSec: s => 5 }, fj_guess: { max: 25, minSec: s => 10 }, fj_endless: { max: 14, minSec: s => s * 2.5 }, fj_duel: { max: 1000, minSec: s => s * 0.8 },   // 斐济版
  pg_daily: { max: 6, minSec: s => 5 }, pg_guess: { max: 25, minSec: s => 10 }, pg_endless: { max: 22, minSec: s => s * 2.5 }, pg_duel: { max: 1000, minSec: s => s * 0.8 },   // 巴布亚新几内亚版
  nz_daily: { max: 6, minSec: s => 5 }, nz_guess: { max: 25, minSec: s => 10 }, nz_endless: { max: 15, minSec: s => s * 2.5 }, nz_duel: { max: 1000, minSec: s => s * 0.8 },   // 新西兰版
  au_daily: { max: 6, minSec: s => 5 }, au_guess: { max: 25, minSec: s => 10 }, au_endless: { max: 8, minSec: s => s * 2.5 }, au_duel: { max: 1000, minSec: s => s * 0.8 },   // 澳大利亚版
  sr_daily: { max: 6, minSec: s => 5 }, sr_guess: { max: 25, minSec: s => 10 }, sr_endless: { max: 10, minSec: s => s * 2.5 }, sr_duel: { max: 1000, minSec: s => s * 0.8 },   // 苏里南版
  gy_daily: { max: 6, minSec: s => 5 }, gy_guess: { max: 25, minSec: s => 10 }, gy_endless: { max: 10, minSec: s => s * 2.5 }, gy_duel: { max: 1000, minSec: s => s * 0.8 },   // 圭亚那版
  uy_daily: { max: 6, minSec: s => 5 }, uy_guess: { max: 25, minSec: s => 10 }, uy_endless: { max: 19, minSec: s => s * 2.5 }, uy_duel: { max: 1000, minSec: s => s * 0.8 },   // 乌拉圭版
  py_daily: { max: 6, minSec: s => 5 }, py_guess: { max: 25, minSec: s => 10 }, py_endless: { max: 18, minSec: s => s * 2.5 }, py_duel: { max: 1000, minSec: s => s * 0.8 },   // 巴拉圭版
  bo_daily: { max: 6, minSec: s => 5 }, bo_guess: { max: 25, minSec: s => 10 }, bo_endless: { max: 9, minSec: s => s * 2.5 }, bo_duel: { max: 1000, minSec: s => s * 0.8 },   // 玻利维亚版
  ec_daily: { max: 6, minSec: s => 5 }, ec_guess: { max: 25, minSec: s => 10 }, ec_endless: { max: 23, minSec: s => s * 2.5 }, ec_duel: { max: 1000, minSec: s => s * 0.8 },   // 厄瓜多尔版
  cl_daily: { max: 6, minSec: s => 5 }, cl_guess: { max: 25, minSec: s => 10 }, cl_endless: { max: 15, minSec: s => s * 2.5 }, cl_duel: { max: 1000, minSec: s => s * 0.8 },   // 智利版
  ve_daily: { max: 6, minSec: s => 5 }, ve_guess: { max: 25, minSec: s => 10 }, ve_endless: { max: 25, minSec: s => s * 2.5 }, ve_duel: { max: 1000, minSec: s => s * 0.8 },   // 委内瑞拉版
  pe_daily: { max: 6, minSec: s => 5 }, pe_guess: { max: 25, minSec: s => 10 }, pe_endless: { max: 26, minSec: s => s * 2.5 }, pe_duel: { max: 1000, minSec: s => s * 0.8 },   // 秘鲁版
  co_daily: { max: 6, minSec: s => 5 }, co_guess: { max: 25, minSec: s => 10 }, co_endless: { max: 32, minSec: s => s * 2.5 }, co_duel: { max: 1000, minSec: s => s * 0.8 },   // 哥伦比亚版
  ar_daily: { max: 6, minSec: s => 5 }, ar_guess: { max: 25, minSec: s => 10 }, ar_endless: { max: 24, minSec: s => s * 2.5 }, ar_duel: { max: 1000, minSec: s => s * 0.8 },   // 阿根廷版
  br_daily: { max: 6, minSec: s => 5 }, br_guess: { max: 25, minSec: s => 10 }, br_endless: { max: 27, minSec: s => s * 2.5 }, br_duel: { max: 1000, minSec: s => s * 0.8 },   // 巴西版
  dm_daily: { max: 6, minSec: s => 5 }, dm_guess: { max: 25, minSec: s => 10 }, dm_endless: { max: 10, minSec: s => s * 2.5 }, dm_duel: { max: 1000, minSec: s => s * 0.8 },   // 多米尼克版
  kn_daily: { max: 6, minSec: s => 5 }, kn_guess: { max: 25, minSec: s => 10 }, kn_endless: { max: 14, minSec: s => s * 2.5 }, kn_duel: { max: 1000, minSec: s => s * 0.8 },   // 圣基茨和尼维斯版
  ag_daily: { max: 6, minSec: s => 5 }, ag_guess: { max: 25, minSec: s => 10 }, ag_endless: { max: 7, minSec: s => s * 2.5 }, ag_duel: { max: 1000, minSec: s => s * 0.8 },   // 安提瓜和巴布达版
  gd_daily: { max: 6, minSec: s => 5 }, gd_guess: { max: 25, minSec: s => 10 }, gd_endless: { max: 7, minSec: s => s * 2.5 }, gd_duel: { max: 1000, minSec: s => s * 0.8 },   // 格林纳达版
  vc_daily: { max: 6, minSec: s => 5 }, vc_guess: { max: 25, minSec: s => 10 }, vc_endless: { max: 6, minSec: s => s * 2.5 }, vc_duel: { max: 1000, minSec: s => s * 0.8 },   // 圣文森特和格林纳丁斯版
  lc_daily: { max: 6, minSec: s => 5 }, lc_guess: { max: 25, minSec: s => 10 }, lc_endless: { max: 10, minSec: s => s * 2.5 }, lc_duel: { max: 1000, minSec: s => s * 0.8 },   // 圣卢西亚版
  bb_daily: { max: 6, minSec: s => 5 }, bb_guess: { max: 25, minSec: s => 10 }, bb_endless: { max: 11, minSec: s => s * 2.5 }, bb_duel: { max: 1000, minSec: s => s * 0.8 },   // 巴巴多斯版
  tt_daily: { max: 6, minSec: s => 5 }, tt_guess: { max: 25, minSec: s => 10 }, tt_endless: { max: 15, minSec: s => s * 2.5 }, tt_duel: { max: 1000, minSec: s => s * 0.8 },   // 特立尼达和多巴哥版
  jm_daily: { max: 6, minSec: s => 5 }, jm_guess: { max: 25, minSec: s => 10 }, jm_endless: { max: 14, minSec: s => s * 2.5 }, jm_duel: { max: 1000, minSec: s => s * 0.8 },   // 牙买加版
  ht_daily: { max: 6, minSec: s => 5 }, ht_guess: { max: 25, minSec: s => 10 }, ht_endless: { max: 10, minSec: s => s * 2.5 }, ht_duel: { max: 1000, minSec: s => s * 0.8 },   // 海地版
  do_daily: { max: 6, minSec: s => 5 }, do_guess: { max: 25, minSec: s => 10 }, do_endless: { max: 32, minSec: s => s * 2.5 }, do_duel: { max: 1000, minSec: s => s * 0.8 },   // 多米尼加版
  bz_daily: { max: 6, minSec: s => 5 }, bz_guess: { max: 25, minSec: s => 10 }, bz_endless: { max: 6, minSec: s => s * 2.5 }, bz_duel: { max: 1000, minSec: s => s * 0.8 },   // 伯利兹版
  pa_daily: { max: 6, minSec: s => 5 }, pa_guess: { max: 25, minSec: s => 10 }, pa_endless: { max: 10, minSec: s => s * 2.5 }, pa_duel: { max: 1000, minSec: s => s * 0.8 },   // 巴拿马版
  cr_daily: { max: 6, minSec: s => 5 }, cr_guess: { max: 25, minSec: s => 10 }, cr_endless: { max: 7, minSec: s => s * 2.5 }, cr_duel: { max: 1000, minSec: s => s * 0.8 },   // 哥斯达黎加版
  ni_daily: { max: 6, minSec: s => 5 }, ni_guess: { max: 25, minSec: s => 10 }, ni_endless: { max: 17, minSec: s => s * 2.5 }, ni_duel: { max: 1000, minSec: s => s * 0.8 },   // 尼加拉瓜版
  sv_daily: { max: 6, minSec: s => 5 }, sv_guess: { max: 25, minSec: s => 10 }, sv_endless: { max: 14, minSec: s => s * 2.5 }, sv_duel: { max: 1000, minSec: s => s * 0.8 },   // 萨尔瓦多版
  hn_daily: { max: 6, minSec: s => 5 }, hn_guess: { max: 25, minSec: s => 10 }, hn_endless: { max: 18, minSec: s => s * 2.5 }, hn_duel: { max: 1000, minSec: s => s * 0.8 },   // 洪都拉斯版
  gt_daily: { max: 6, minSec: s => 5 }, gt_guess: { max: 25, minSec: s => 10 }, gt_endless: { max: 22, minSec: s => s * 2.5 }, gt_duel: { max: 1000, minSec: s => s * 0.8 },   // 危地马拉版
  ca_daily: { max: 6, minSec: s => 5 }, ca_guess: { max: 25, minSec: s => 10 }, ca_endless: { max: 13, minSec: s => s * 2.5 }, ca_duel: { max: 1000, minSec: s => s * 0.8 },   // 加拿大版
  mx_daily: { max: 6, minSec: s => 5 }, mx_guess: { max: 25, minSec: s => 10 }, mx_endless: { max: 32, minSec: s => s * 2.5 }, mx_duel: { max: 1000, minSec: s => s * 0.8 },   // 墨西哥版
  is_daily: { max: 6, minSec: s => 5 }, is_guess: { max: 25, minSec: s => 10 }, is_endless: { max: 8, minSec: s => s * 2.5 }, is_duel: { max: 1000, minSec: s => s * 0.8 },   // 冰岛版
  ba_daily: { max: 6, minSec: s => 5 }, ba_guess: { max: 25, minSec: s => 10 }, ba_endless: { max: 18, minSec: s => s * 2.5 }, ba_duel: { max: 1000, minSec: s => s * 0.8 },   // 波黑版
  md_daily: { max: 6, minSec: s => 5 }, md_guess: { max: 25, minSec: s => 10 }, md_endless: { max: 35, minSec: s => s * 2.5 }, md_duel: { max: 1000, minSec: s => s * 0.8 },   // 摩尔多瓦版
  me_daily: { max: 6, minSec: s => 5 }, me_guess: { max: 25, minSec: s => 10 }, me_endless: { max: 21, minSec: s => s * 2.5 }, me_duel: { max: 1000, minSec: s => s * 0.8 },   // 黑山版
  ru_daily: { max: 6, minSec: s => 5 }, ru_guess: { max: 25, minSec: s => 10 }, ru_endless: { max: 83, minSec: s => s * 2.5 }, ru_duel: { max: 1000, minSec: s => s * 0.8 },   // 俄罗斯版
  ua_daily: { max: 6, minSec: s => 5 }, ua_guess: { max: 25, minSec: s => 10 }, ua_endless: { max: 25, minSec: s => s * 2.5 }, ua_duel: { max: 1000, minSec: s => s * 0.8 },   // 乌克兰版
  by_daily: { max: 6, minSec: s => 5 }, by_guess: { max: 25, minSec: s => 10 }, by_endless: { max: 7, minSec: s => s * 2.5 }, by_duel: { max: 1000, minSec: s => s * 0.8 },   // 白俄罗斯版
  no_daily: { max: 6, minSec: s => 5 }, no_guess: { max: 25, minSec: s => 10 }, no_endless: { max: 11, minSec: s => s * 2.5 }, no_duel: { max: 1000, minSec: s => s * 0.8 },   // 挪威版
  al_daily: { max: 6, minSec: s => 5 }, al_guess: { max: 25, minSec: s => 10 }, al_endless: { max: 12, minSec: s => s * 2.5 }, al_duel: { max: 1000, minSec: s => s * 0.8 },   // 阿尔巴尼亚版
  mk_daily: { max: 6, minSec: s => 5 }, mk_guess: { max: 25, minSec: s => 10 }, mk_endless: { max: 8, minSec: s => s * 2.5 }, mk_duel: { max: 1000, minSec: s => s * 0.8 },   // 北马其顿版
  rs_daily: { max: 6, minSec: s => 5 }, rs_guess: { max: 25, minSec: s => 10 }, rs_endless: { max: 25, minSec: s => s * 2.5 }, rs_duel: { max: 1000, minSec: s => s * 0.8 },   // 塞尔维亚版
  tr_daily: { max: 6, minSec: s => 5 }, tr_guess: { max: 25, minSec: s => 10 }, tr_endless: { max: 81, minSec: s => s * 2.5 }, tr_duel: { max: 1000, minSec: s => s * 0.8 },   // 土耳其版
  ch_daily: { max: 6, minSec: s => 5 }, ch_guess: { max: 25, minSec: s => 10 }, ch_endless: { max: 26, minSec: s => s * 2.5 }, ch_duel: { max: 1000, minSec: s => s * 0.8 },   // 瑞士版
  pt_daily: { max: 6, minSec: s => 5 }, pt_guess: { max: 25, minSec: s => 10 }, pt_endless: { max: 26, minSec: s => s * 2.5 }, pt_duel: { max: 1000, minSec: s => s * 0.8 },   // 葡萄牙版
  si_daily: { max: 6, minSec: s => 5 }, si_guess: { max: 25, minSec: s => 10 }, si_endless: { max: 12, minSec: s => s * 2.5 }, si_duel: { max: 1000, minSec: s => s * 0.8 },   // 斯洛文尼亚版
  ee_daily: { max: 6, minSec: s => 5 }, ee_guess: { max: 25, minSec: s => 10 }, ee_endless: { max: 5, minSec: s => s * 2.5 }, ee_duel: { max: 1000, minSec: s => s * 0.8 },   // 爱沙尼亚版
  lv_daily: { max: 6, minSec: s => 5 }, lv_guess: { max: 25, minSec: s => 10 }, lv_endless: { max: 5, minSec: s => s * 2.5 }, lv_duel: { max: 1000, minSec: s => s * 0.8 },   // 拉脱维亚版
  lt_daily: { max: 6, minSec: s => 5 }, lt_guess: { max: 25, minSec: s => 10 }, lt_endless: { max: 10, minSec: s => s * 2.5 }, lt_duel: { max: 1000, minSec: s => s * 0.8 },   // 立陶宛版
  el_daily: { max: 6, minSec: s => 5 }, el_guess: { max: 25, minSec: s => 10 }, el_endless: { max: 52, minSec: s => s * 2.5 }, el_duel: { max: 1000, minSec: s => s * 0.8 },   // 希腊版
  hr_daily: { max: 6, minSec: s => 5 }, hr_guess: { max: 25, minSec: s => 10 }, hr_endless: { max: 21, minSec: s => s * 2.5 }, hr_duel: { max: 1000, minSec: s => s * 0.8 },   // 克罗地亚版
  bg_daily: { max: 6, minSec: s => 5 }, bg_guess: { max: 25, minSec: s => 10 }, bg_endless: { max: 28, minSec: s => s * 2.5 }, bg_duel: { max: 1000, minSec: s => s * 0.8 },   // 保加利亚版
  sk_daily: { max: 6, minSec: s => 5 }, sk_guess: { max: 25, minSec: s => 10 }, sk_endless: { max: 8, minSec: s => s * 2.5 }, sk_duel: { max: 1000, minSec: s => s * 0.8 },   // 斯洛伐克版
  hu_daily: { max: 6, minSec: s => 5 }, hu_guess: { max: 25, minSec: s => 10 }, hu_endless: { max: 20, minSec: s => s * 2.5 }, hu_duel: { max: 1000, minSec: s => s * 0.8 },   // 匈牙利版
  fi_daily: { max: 6, minSec: s => 5 }, fi_guess: { max: 25, minSec: s => 10 }, fi_endless: { max: 19, minSec: s => s * 2.5 }, fi_duel: { max: 1000, minSec: s => s * 0.8 },   // 芬兰版
  ro_daily: { max: 6, minSec: s => 5 }, ro_guess: { max: 25, minSec: s => 10 }, ro_endless: { max: 42, minSec: s => s * 2.5 }, ro_duel: { max: 1000, minSec: s => s * 0.8 },   // 罗马尼亚版
  cz_daily: { max: 6, minSec: s => 5 }, cz_guess: { max: 25, minSec: s => 10 }, cz_endless: { max: 14, minSec: s => s * 2.5 }, cz_duel: { max: 1000, minSec: s => s * 0.8 },   // 捷克版
  dk_daily: { max: 6, minSec: s => 5 }, dk_guess: { max: 25, minSec: s => 10 }, dk_endless: { max: 11, minSec: s => s * 2.5 }, dk_duel: { max: 1000, minSec: s => s * 0.8 },   // 丹麦版
  at_daily: { max: 6, minSec: s => 5 }, at_guess: { max: 25, minSec: s => 10 }, at_endless: { max: 35, minSec: s => s * 2.5 }, at_duel: { max: 1000, minSec: s => s * 0.8 },   // 奥地利版
  ie_daily: { max: 6, minSec: s => 5 }, ie_guess: { max: 25, minSec: s => 10 }, ie_endless: { max: 8, minSec: s => s * 2.5 }, ie_duel: { max: 1000, minSec: s => s * 0.8 },   // 爱尔兰版
  se_daily: { max: 6, minSec: s => 5 }, se_guess: { max: 25, minSec: s => 10 }, se_endless: { max: 21, minSec: s => s * 2.5 }, se_duel: { max: 1000, minSec: s => s * 0.8 },   // 瑞典版
  be_daily: { max: 6, minSec: s => 5 }, be_guess: { max: 25, minSec: s => 10 }, be_endless: { max: 44, minSec: s => s * 2.5 }, be_duel: { max: 1000, minSec: s => s * 0.8 },   // 比利时版
  pl_daily: { max: 6, minSec: s => 5 }, pl_guess: { max: 25, minSec: s => 10 }, pl_endless: { max: 73, minSec: s => s * 2.5 }, pl_duel: { max: 1000, minSec: s => s * 0.8 },   // 波兰版
  nl_daily: { max: 6, minSec: s => 5 }, nl_guess: { max: 25, minSec: s => 10 }, nl_endless: { max: 40, minSec: s => s * 2.5 }, nl_duel: { max: 1000, minSec: s => s * 0.8 },   // 荷兰版
  it_daily: { max: 6, minSec: s => 5 }, it_guess: { max: 25, minSec: s => 10 }, it_endless: { max: 107, minSec: s => s * 2.5 }, it_duel: { max: 1000, minSec: s => s * 0.8 },   // 意大利版
  w_daily: { max: 6, minSec: s => 5 },   // 世界地球仪：每日一国
  w_quiz: { max: 10, minSec: s => s * 1.5 }, w_find: { max: 100, minSec: s => Math.min(40, s * 0.3) },   // 世界地球仪：认国家 / 找国家
  us_daily: { max: 6, minSec: s => 5 }, us_guess: { max: 25, minSec: s => 10 }, us_endless: { max: 386, minSec: s => s * 2.5 }, us_duel: { max: 1000, minSec: s => s * 0.8 },
  blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, us_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, es_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, jp_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, fr_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, kr_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, de_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, uk_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, eu_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, ws_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, vu_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, sb_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, fj_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, pg_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, nz_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, au_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, sr_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, gy_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, uy_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, py_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, bo_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, ec_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, cl_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, ve_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, pe_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, co_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, ar_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, br_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, dm_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, kn_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, ag_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, gd_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, vc_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, lc_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, bb_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, tt_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, jm_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, ht_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, do_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, bz_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, pa_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, cr_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, ni_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, sv_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, hn_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, gt_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, ca_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, mx_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, is_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, ba_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, md_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, me_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, ru_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, ua_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, by_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, no_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, al_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, mk_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, rs_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, tr_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, ch_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, pt_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, si_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, ee_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, lv_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, lt_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, el_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, hr_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, bg_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, sk_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, hu_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, fi_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, ro_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, cz_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, dk_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, at_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, ie_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, se_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, be_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, pl_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, nl_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) }, it_blitz: { max: 150, minSec: s => Math.min(50, s * 0.4) },   // 60 秒挑战：score = 60 秒内答对题数
  daily:   { max: 6,    minSec: s => 5 },            // 每日一城：score = 7 - 猜的次数，每人每天一次
  guess:   { max: 25,   minSec: s => 10 },           // 标准赛：5 题，满分 25
  endless: { max: 160,  minSec: s => s * 2.5 },      // 无尽模式：score = 猜对城市数
  duel:    { max: 1000, minSec: s => s * 0.8 },      // 城市对决：score = 连胜数
};
export const json = (o, status = 200) => new Response(JSON.stringify(o), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
export const now = () => Math.floor(Date.now() / 1000);
export async function ipHash(request) {
  const ip = request.headers.get('cf-connecting-ip') || '0';
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('civ-map|' + ip));
  return [...new Uint8Array(d)].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
}
export function cleanName(n) {
  n = String(n || '').replace(/[\u0000-\u001f<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim();
  n = [...n].slice(0, 12).join('');
  return n || '匿名玩家';
}
export const cleanUid = u => /^[a-z0-9]{8,32}$/i.test(String(u || '')) ? String(u) : null;
export const cnMidnight = () => { const t = Date.now() + 8 * 3600e3; return Math.floor((t - t % 86400e3 - 8 * 3600e3) / 1000); };
export function since(period) { if (period === 'today') return cnMidnight(); return period === 'week' ? now() - 7 * 86400 : period === 'day' ? now() - 86400 : 0; }
export async function rankOf(DB, game, from, score) {
  const r = await DB.prepare('SELECT COUNT(*) AS n FROM (SELECT MAX(score) AS m FROM scores WHERE game=?1 AND created>=?2 GROUP BY uid) WHERE m>?3')
    .bind(game, from, score).first();
  const t = await DB.prepare('SELECT COUNT(DISTINCT uid) AS n FROM scores WHERE game=?1 AND created>=?2').bind(game, from).first();
  return { rank: (r ? r.n : 0) + 1, total: t ? t.n : 0 };
}
