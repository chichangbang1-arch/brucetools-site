/* 「要不要报税」小测试：页面流程。判断规则在 decide.js，这里不做判断。
 * 答案只放在内存变量 answers 里：不写网址、不发请求、不写本地存储、不进统计，刷新就没了。 */
(function () {
  "use strict";
  var TAX_URL = "/tax/?utm_source=taxtest";
  var COPY_URL = "https://brucetools.com/tax/?utm_source=taxtest";

  function has(a, k) { return !!a.extra && a.extra.indexOf(k) >= 0; }

  /* 顺序就是提问顺序；when 只看前面题目的答案。 */
  var QUESTIONS = [
    { id: "resident", title: "2026 年你在西班牙住满 183 天了吗？",
      opts: [["yes", "住满了"], ["no", "没住满，生活和工作也主要不在西班牙"], ["unsure", "说不准"]] },
    { id: "reta", title: "2026 年有没有登记过自雇（autónomo）？", hint: "哪怕只有一天",
      opts: [["yes", "有"], ["no", "没有"], ["unsure", "不确定"]] },
    { id: "imv", title: "你或同住的家人领过最低生活保障金（IMV）吗？",
      opts: [["yes", "有"], ["no", "没有"], ["unsure", "不确定"]] },
    { id: "payers", title: "有几家单位给你发过工资、失业金或养老金？", hint: "SEPE 发的失业金、中国发的养老金，各算一家",
      opts: [["0", "没有"], ["1", "1 家"], ["2", "2 家或更多"], ["unsure", "记不清"]] },
    { id: "second", title: "除了给钱最多的那家，其他几家加起来超过 1.500 欧吗？",
      opts: [["le1500", "没超过"], ["gt1500", "超过了"], ["unsure", "记不清"]],
      when: function (a) { return a.payers === "2"; } },
    { id: "wage", title: "这些钱全年税前一共多少？",
      opts: [["le1000", "不到 1.000 欧"], ["le15876", "1.000–15.876 欧"], ["le22000", "15.876–22.000 欧"], ["gt22000", "超过 22.000 欧"], ["unsure", "记不清"]],
      when: function (a) { return a.payers !== "0"; } },
    { id: "wageTax", title: "工资单上有没有扣 IRPF？",
      opts: [["yes", "有扣"], ["no", "没扣"], ["unsure", "不确定"]],
      when: function (a) { return a.wage === "le22000" && !(a.payers === "2" && a.second === "gt1500"); } },
    { id: "extra", multi: true, title: "2026 年还有这些情况吗？", hint: "可以多选",
      opts: [["rent", "出租过房子（西班牙或中国）"], ["foreign", "中国或其他国家的存款利息、理财、股息、保险收益"], ["business", "做生意、代购、跑单，但没登记自雇"], ["es", "西班牙银行的利息或股息"], ["sold", "卖过股票、基金、加密货币或房子"], ["home", "除了自己住的房子，还有别的房子没出租（西班牙或中国）"], ["other", "收到过补贴、奖金或别的钱"]] },
    { id: "esOk", title: "西班牙的利息、股息，是哪种情况？", hint: "金额按扣税前算，一年合计",
      opts: [["yes", "都扣过税，合计不超过 1.600 欧"], ["over", "扣过税的合计超过 1.600 欧"], ["untaxed", "没超过 1.600 欧，但有的没扣税"], ["unsure", "不确定"]],
      when: function (a) { return has(a, "es"); } },
    { id: "total", title: "你全年所有收入加起来超过 1.000 欧吗？",
      opts: [["le1000", "没超过"], ["gt1000", "超过了"], ["unsure", "不确定"]],
      when: function (a) { return (has(a, "rent") || has(a, "foreign") || has(a, "business")) && (a.payers === "0" || a.wage === "le1000" || a.wage === "unsure"); } },
    { id: "abroad", title: "你在西班牙以外的资产，有没有哪一类超过 5 万欧？", hint: "① 存款　② 股票基金保险　③ 房产，三类分开算，和别人共有的按整项算",
      opts: [["yes", "有"], ["no", "没有"], ["unsure", "不确定"]] }
  ];

  var RESULTS = {
    yes: { title: "你需要报税", sub: "因为：", list: true, tone: "#ff9440", card: "2026 年度个税，2027 年春天申报" },
    check: { title: "需要核对一下", sub: "光凭这几题还定不了，请再核对：", list: true, tone: "#f5cd3d", card: "有些情况先弄清楚，再决定报不报" },
    no: { title: "按你的回答，不用报", sub: "工资被扣过税的，自愿申报有时能退钱，可以用报税助手算算再决定。", tone: "#35d48f", card: "工资被扣过税的，自愿申报有时能退钱" },
    nonresident: { title: "你可能不用报这份税", sub: "不是税务居民一般不报 IRPF；在西班牙有收入或房产的，可能要报 Modelo 210，请找代账核对。", tone: "#b4c1ce", card: "每个人情况不同，拿不准请找代账核对" }
  };

  var CERT = "看各家单位的扣税证明（certificado de retenciones），或税务局网站上的「datos fiscales」";
  var REASONS = {
    reta: "登记过自雇，不管赚没赚钱都要报",
    imv: "领 IMV 的家庭，每个人每年都要报",
    wage_over_22000: "工资等收入超过 22.000 欧",
    wage_two_payers: "两家以上发钱，第二家起合计超过 1.500 欧，免报线降到 15.876 欧",
    rent: "有房租收入，全年收入超过 1.000 欧",
    business: "没登记自雇但有经营收入，全年收入超过 1.000 欧",
    foreign: "有国外的利息、理财等收入，没在西班牙扣过税，全年收入超过 1.000 欧",
    resident_unsure: "先确认是不是西班牙税务居民：数一数全年在西班牙的天数，家人和主要收入在哪里",
    reta_unsure: "查一下有没有登记过 autónomo（社保局 Import@ss 可以查）",
    imv_unsure: "问一下家人有没有领 IMV",
    payers_unsure: CERT, second_unsure: CERT, wage_unsure: CERT,
    wage_conflict: "有两题对不上：「其他几家加起来超过 1.500 欧」和「全年一共不到 1.000 欧」不会同时成立，请返回改一下",
    wage_no_withholding: "没扣 IRPF 的工资（比如国外公司发的），免报线可能是 15.876 欧，要看原因",
    total_unsure: "把全年收入加一加，看有没有超过 1.000 欧",
    es_over: "西班牙扣过税的利息、股息，一年合计超过 1.600 欧",
    es_untaxed: "没扣过税的利息、股息：短期国债（Letras）一年不超过 1.000 欧可以免报，其他的一般要报",
    es_unsure: "看银行年初给的 información fiscal，确认利息、股息的金额和有没有扣税",
    sold: "卖过资产的，盈亏都可能要报，要看具体买卖",
    home: "没出租的第二套房也会算一笔「视同收入」，要看房子的地籍价",
    other: "补贴、奖金有的要报有的免税，要看是哪一种"
  };

  var app = document.getElementById("app");
  var answers = {}, step = 0, readyAt = 0;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function button(cls, text, fn) {
    var b = el("button", cls, text);
    b.type = "button";
    b.onclick = function () { if (Date.now() >= readyAt) fn(b); };   /* 防连点误答下一题 */
    return b;
  }
  function asked() {
    return QUESTIONS.filter(function (q) { return !q.when || q.when(answers); });
  }
  /* 不该再问的题，旧答案一并清掉。按顺序过，前面清掉会影响后面。 */
  function prune() {
    QUESTIONS.forEach(function (q) { if (q.when && !q.when(answers)) delete answers[q.id]; });
  }
  function show(node) {
    app.textContent = "";
    app.appendChild(node);
    readyAt = Date.now() + 250;
    window.scrollTo(0, 0);
    var h = node.querySelector("h1,h2");
    h.tabIndex = -1;
    try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); }
  }
  function next() {
    prune();
    step++;
    if (step >= asked().length) showResult(); else showQuestion();
  }
  function restart() {
    answers = {};
    step = 0;
    showQuestion();
  }

  function showQuestion() {
    var list = asked(), q = list[step];
    var box = el("section", "q");
    var bar = el("div", "bar");
    if (step > 0) bar.appendChild(button("quiet", "‹ 上一题", function () { step--; showQuestion(); }));
    else bar.appendChild(el("span"));
    var left = list.length - step - 1;
    bar.appendChild(el("span", "", "第 " + (step + 1) + " 题 · " + (left ? "还剩约 " + left + " 题" : "最后一题")));
    box.appendChild(bar);
    var track = el("div", "track"), fill = el("i");
    fill.style.width = Math.round((step + 1) / list.length * 100) + "%";
    track.appendChild(fill);
    track.setAttribute("aria-hidden", "true");
    box.appendChild(track);
    box.appendChild(el("h2", "", q.title));
    if (q.hint) box.appendChild(el("p", "hint", q.hint));
    if (q.multi) multi(box, q); else single(box, q);
    show(box);
  }

  function single(box, q) {
    var opts = el("div", "opts");
    q.opts.forEach(function (o) {
      var b = button("opt", o[1], function () { answers[q.id] = o[0]; next(); });
      b.setAttribute("aria-pressed", String(answers[q.id] === o[0]));
      opts.appendChild(b);
    });
    box.appendChild(opts);
  }

  function multi(box, q) {
    /* undefined = 还没答；[] = 都没有 */
    var opts = el("div", "opts"), rows = [];
    var go = button("btn", "下一题", function () { next(); });
    function paint() {
      var v = answers[q.id];
      rows.forEach(function (r) {
        r.node.setAttribute("aria-checked", String(!!v && (r.key ? v.indexOf(r.key) >= 0 : v.length === 0)));
      });
      go.disabled = !v;
    }
    q.opts.concat([["", "都没有"]]).forEach(function (o) {
      var b = button("opt", "", function () {
        var v = answers[q.id] || [], i = v.indexOf(o[0]);
        if (!o[0]) answers[q.id] = [];
        else {
          v = i >= 0 ? v.filter(function (k) { return k !== o[0]; }) : v.concat(o[0]);
          answers[q.id] = v.length ? v : undefined;
        }
        paint();
      });
      b.setAttribute("role", "checkbox");
      b.appendChild(el("span", "box"));
      b.appendChild(el("span", "", o[1]));
      rows.push({ key: o[0], node: b });
      opts.appendChild(b);
    });
    box.appendChild(opts);
    box.appendChild(go);
    paint();
  }

  function showResult() {
    var r = window.TaxQuiz.decide(answers), info = RESULTS[r.result];
    var box = el("section", r.result);
    var bar = el("div", "bar");
    bar.appendChild(button("quiet", "‹ 上一题", function () { step = asked().length - 1; showQuestion(); }));
    bar.appendChild(el("span", "", "测试结果"));
    box.appendChild(bar);

    var v = el("div", "verdict");
    v.appendChild(el("h2", "", info.title));
    v.appendChild(el("p", "sub", info.sub));
    if (info.list) {
      var ul = el("ul"), seen = {};
      r.reasons.forEach(function (k) {
        var t = REASONS[k];
        if (!t || seen[t]) return;      /* 三条「看扣税证明」文字相同，只列一次 */
        seen[t] = 1;
        ul.appendChild(el("li", "", t));
      });
      v.appendChild(ul);
    }
    box.appendChild(v);

    if (r.m720 !== "no") {
      var m = el("div", "m720");
      if (r.m720 === "maybe") {
        m.appendChild(el("b", "", "你可能还要另外报 Modelo 720（境外资产）"));
        m.appendChild(el("p", "", "时间是 2027 年 1 月 1 日到 3 月 31 日，和个税是两回事。以前报过的，看有没有明显增加。"));
      } else {
        m.appendChild(el("b", "", "境外资产还没弄清，建议先核对"));
        m.appendChild(el("p", "", "境外资产超过 5 万欧的，可能要另外报 Modelo 720，时间是 2027 年 1 月 1 日到 3 月 31 日，和个税是两回事。"));
      }
      box.appendChild(m);
    }

    var acts = el("div", "acts");
    downloadButton(acts);
    cardButton(acts, info);
    box.appendChild(acts);
    var again = el("div", "again");
    again.appendChild(button("quiet", "重新测一次", restart));
    box.appendChild(again);
    show(box);
  }

  function isPhone() {
    return /Android|iPhone|iPad|iPod|Mobile|HarmonyOS|MicroMessenger.*Mobile/i.test(navigator.userAgent) ||
      (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  }

  function downloadButton(acts) {
    var label = "下载报税助手（免费试用）";
    if (!isPhone()) {
      var a = el("a", "btn", label);
      a.href = TAX_URL;
      acts.appendChild(a);
      return;
    }
    var tip = el("p", "tip"), opened = false;
    tip.hidden = true;
    tip.setAttribute("role", "status");
    var b = button("btn", label, function () {
      if (!opened) {
        opened = true;
        b.textContent = "复制下载地址，回电脑打开";
        tip.textContent = "软件要在 Windows 电脑上用。复制下面的地址，发到电脑上打开：";
        tip.appendChild(el("code", "", COPY_URL));
        tip.hidden = false;
        return;
      }
      copy(COPY_URL, function (ok) {
        b.textContent = ok ? "已复制，回电脑打开" : "没复制成功，请长按下面的地址复制";
        setTimeout(function () { b.textContent = "复制下载地址，回电脑打开"; }, 2500);
      });
    });
    acts.appendChild(b);
    acts.appendChild(tip);
  }

  function copy(text, done) {
    function old() {
      var t = document.createElement("textarea"), ok = false;
      t.value = text;
      t.readOnly = true;
      t.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
      document.body.appendChild(t);
      t.focus();
      t.select();
      t.setSelectionRange(0, text.length);
      try { ok = document.execCommand("copy"); } catch (e) { /* 走失败提示 */ }
      document.body.removeChild(t);
      done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, old);
    } else old();
  }

  function cardButton(acts, info) {
    var holder = el("div", "card");
    holder.hidden = true;
    acts.appendChild(button("btn2", "保存结果图，发给朋友", function () {
      if (!holder.firstChild) {
        holder.appendChild(el("p", "", isPhone() ? "长按图片保存，再发给朋友" : "右键点图片，选「图片另存为」"));
        var img = el("img");
        img.alt = "你今年要不要报税？" + info.title;
        img.width = 1080;
        img.height = 1440;
        img.src = drawCard(info);
        holder.appendChild(img);
        holder.hidden = false;
      }
      holder.scrollIntoView({ behavior: "smooth", block: "start" });
    }));
    acts.appendChild(holder);
  }

  /* 分享图：只放标题、结果、一句话、二维码、网址。只接收 RESULTS 里的固定文字，拿不到答案和原因。 */
  function drawCard(info) {
    var W = 1080, H = 1440, c = document.createElement("canvas"), g = c.getContext("2d");
    var font = 'px -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
    c.width = W;
    c.height = H;
    g.fillStyle = "#061625";
    g.fillRect(0, 0, W, H);
    var glow = g.createRadialGradient(960, 0, 0, 960, 0, 900);
    glow.addColorStop(0, "rgba(0,180,254,.38)");
    glow.addColorStop(1, "rgba(0,180,254,0)");
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);
    g.textAlign = "center";
    g.textBaseline = "middle";
    function text(s, y, size, color, weight) {
      g.fillStyle = color;
      do { g.font = weight + " " + size + font; size -= 2; } while (g.measureText(s).width > 920);
      g.fillText(s, W / 2, y);
    }
    text("你今年要不要报税？", 170, 92, "#e8f3fd", "700");
    g.fillStyle = "#0d2740";
    g.fillRect(70, 300, 940, 370);
    g.fillStyle = info.tone;
    g.fillRect(70, 300, 940, 12);
    text(info.title, 450, 96, info.tone, "700");
    text(info.card, 580, 46, "#e8f3fd", "400");
    var n = QR.length, cell = 13, size = n * cell, pad = cell * 4;
    var x0 = (W - size) / 2, y0 = 790;
    g.fillStyle = "#fff";
    g.fillRect(x0 - pad, y0 - pad, size + pad * 2, size + pad * 2);
    g.fillStyle = "#000";
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      if (QR[y].charAt(x) === "1") g.fillRect(x0 + x * cell, y0 + y * cell, cell, cell);
    }
    text("brucetools.com", 1350, 54, "#00b4fe", "600");
    return c.toDataURL("image/png");
  }

  /* 固定二维码：https://brucetools.com/tax/test/?utm_source=card （事先生成，不含任何答案） */
  var QR = [
    "111111101100000111100011001111111",
    "100000100101000011010100001000001",
    "101110100010010100011101101011101",
    "101110101011101101111001001011101",
    "101110101100111001111001001011101",
    "100000101110001010010010001000001",
    "111111101010101010101010101111111",
    "000000001110001111100111100000000",
    "100010111101000001111111111111001",
    "101011010000010110100001010001100",
    "000010100110100111001111111001010",
    "110101001010001101110100011000011",
    "101000101100111000111110001011000",
    "010101010100010011010111100101100",
    "000101111100101010110001111000010",
    "100101011001101001111101111110000",
    "011000101101001111001110101011010",
    "001111000110010111000001010001100",
    "011011101101100100100011110101000",
    "111111010001010000011111110100011",
    "000110111010010110000110101111000",
    "101000001111100000111101000101110",
    "000110101001100101101001100001010",
    "001010000000101111000100001000000",
    "110000110111110001011110111110011",
    "000000001110110100101001100010110",
    "111111101011011111001100101011000",
    "100000100010010111110110100010000",
    "101110101000010100111000111111001",
    "101110100111000010010100001111000",
    "101110100011011011010101011110000",
    "100000100000101001111111100000000",
    "111111101100100111000111110001101"
  ];

  document.getElementById("start").onclick = restart;
})();
