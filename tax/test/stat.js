/* 51.LA 访问统计，和 /assets/la.js 是同一个应用。
   这一页不用 la.js：它打开了 autoTrack（事件分析），会加载点击采集。
   这里关掉 autoTrack，只统计访问，不采集点击，也不调用 LA.track。 */
(function () {
  var ID = "3RpVutj4LBZ4Hr1V";
  if (document.getElementById("LA_COLLECT")) return;
  var s = document.createElement("script");
  s.id = "LA_COLLECT";
  s.charset = "UTF-8";
  s.async = true;
  s.src = "https://sdk.51.la/js-sdk-pro.min.js";
  s.onload = function () {
    try { if (window.LA && LA.init) LA.init({ id: ID, ck: ID, autoTrack: false, hashMode: false, screenRecord: false }); } catch (e) { /* 统计失败不影响页面 */ }
  };
  document.head.appendChild(s);
})();
