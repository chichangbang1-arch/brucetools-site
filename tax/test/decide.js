/* 报税小测试的判断规则。和「西班牙报税助手」tax_engine/filing.py 用同一套门槛。
 * 只判断「要不要报」，不算金额。拿不准一律返回 check，不许返回 no。
 * 门槛来源：AEAT Manual Renta 2025「contribuyentes no obligados a declarar - cuadro resumen」（LIRPF art. 96）。 */
(function (root) {
  var LIMITS = { one: 22000, multi: 15876, second: 1500, withheld: 1600, small: 1000 };
  /* a = {
   *   resident: 'yes'|'no'|'unsure',
   *   reta: 'yes'|'no'|'unsure',            2026 年任何一天登记过自雇
   *   imv: 'yes'|'no'|'unsure',             领过最低生活保障金（本人或同住家人）
   *   payers: '0'|'1'|'2'|'unsure',         发工资、失业金、养老金的单位有几家
   *   second: 'le1500'|'gt1500'|'unsure',   payers='2' 时才问
   *   wage: 'le1000'|'le15876'|'le22000'|'gt22000'|'unsure',   payers 不是 '0' 时才问
   *   wageTax: 'yes'|'no'|'unsure',         工资单上有没有扣 IRPF；wage='le22000' 且没有触发多雇主线时才问
   *   extra: [],                            rent, foreign, business, es, sold, home, other；空数组 = 都没有
   *   esOk: 'yes'|'over'|'untaxed'|'unsure', 选了 es 才问：yes 都扣过税且一年合计不超过 1.600；over 扣过税的合计超过 1.600；untaxed 没超过但有的没扣税
   *   total: 'le1000'|'gt1000'|'unsure',    选了 rent / foreign / business，而且工资不超过 1.000 时才问
   *   abroad: 'yes'|'no'|'unsure'           境外三类资产有没有哪一类超过 5 万欧
   * } */
  function decide(a) {
    var yes = [], check = [], x = a.extra || [];
    var has = function (k) { return x.indexOf(k) >= 0; };
    if (a.resident === 'no') return out('nonresident', ['resident_no'], a);
    if (a.resident !== 'yes') check.push('resident_unsure');
    if (a.reta === 'yes') yes.push('reta'); else if (a.reta !== 'no') check.push('reta_unsure');
    if (a.imv === 'yes') yes.push('imv'); else if (a.imv !== 'no') check.push('imv_unsure');
    var w = a.payers === '0' ? 'le1000' : a.wage;
    if (a.payers === 'unsure' && w !== 'gt22000' && w !== 'le1000' && w !== 'le15876') check.push('payers_unsure');
    if (a.payers !== '0') {
      /* 第二家起就超过 1.500，全年合计不可能不到 1.000：回答对不上，不能返回 no */
      if (a.payers === '2' && a.second === 'gt1500' && w === 'le1000') check.push('wage_conflict');
      if (w === 'gt22000') yes.push('wage_over_22000');
      else if (w === 'le22000') {
        if (a.payers === '2' && a.second === 'gt1500') yes.push('wage_two_payers');
        else if (a.payers === '2' && a.second !== 'le1500') check.push('second_unsure');
        else if (a.wageTax !== 'yes') check.push('wage_no_withholding');
      } else if (w !== 'le1000' && w !== 'le15876') check.push('wage_unsure');
    }
    if (has('rent') || has('foreign') || has('business')) {
      var over = (w === 'le15876' || w === 'le22000' || w === 'gt22000') ? 'gt1000' : a.total;
      if (over === 'gt1000') {
        if (has('rent')) yes.push('rent');
        if (has('business')) yes.push('business');
        if (has('foreign')) yes.push('foreign');
      } else if (over !== 'le1000') check.push('total_unsure');
    }
    if (has('es')) {
      if (a.esOk === 'over') yes.push('es_over');
      else if (a.esOk === 'untaxed') check.push('es_untaxed');
      else if (a.esOk !== 'yes') check.push('es_unsure');
    }
    if (has('sold')) check.push('sold');
    if (has('home')) check.push('home');
    if (has('other')) check.push('other');
    if (yes.length) return out('yes', yes, a);
    if (check.length) return out('check', check, a);
    return out('no', ['under_limits'], a);
  }
  function out(result, reasons, a) {
    /* 720 只要求税务居民报，非居民不提示 */
    return { result: result, reasons: reasons, m720: result === 'nonresident' ? 'no' : a.abroad === 'yes' ? 'maybe' : a.abroad === 'no' ? 'no' : 'check' };
  }
  root.TaxQuiz = { decide: decide, LIMITS: LIMITS };
  if (typeof module !== 'undefined') module.exports = root.TaxQuiz;
})(typeof window !== 'undefined' ? window : globalThis);
