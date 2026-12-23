/* 카드 현재가를 실시간 로빈후드 값으로 (아이 12/23, 버터 "카드 현재가 실시간 로빈 값으로 바꿔줘")
   전에는 봇이 적어 둔 값(최대 1~2분 전). 이제 화면에 보이는 카드만 4초마다 직접 받아 현재가, 오늘 %, 첫 알림가 대비 %, 최고 %, 보유 %를 같은 값으로 다시 씀
   못 받아서 봇 값이 더 새로우면 봇 값을 보여 줌. 글자만 고치고 알림 자료·정렬·매매·봇은 안 건드림. 참고용: 주문은 한투·카카오 값으로 */
(function () {
  "use strict";
  var AC = window.BXAC, M = document.getElementById("main"), Q = {}, busy = 0, at = 0, T = 0, O = null; if (!window.XRN || !XRN.req || !AC || !AC.ask || !M || window.BXLV) return;
  function px(v) { return v < 1 ? "$" + v.toFixed(4) : "$" + v.toFixed(2); }
  function pct(v) { return (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1) + "%"; }
  function set(e, x) { if (e && e.textContent !== x) e.textContent = x; }
  function rows() { return [].slice.call(M.querySelectorAll(".row[data-s]")); }
  function near(r) { var b = r.getBoundingClientRect(); return b.height > 0 && b.bottom > -300 && b.top < innerHeight + 300; }
  function paint() {
    var D = window.__xD || {}, I = {}; (D.items || []).forEach(function (i) { I[i.s] = i; });
    rows().forEach(function (r) {
      var s = r.dataset.s, i = I[s], q = Q[s], p = q && !(i && i.rh > 0 && (D.upd || 0) * 1e3 > q.t) ? q.p : i && i.rh > 0 ? i.rh : 0, l = r.querySelector(".xpl"), t = l && l.firstChild, x, b, g, v; if (!p || !t || t.nodeType !== 3) return;
      x = t.data.replace(/현재가 \S+/, "현재가 " + px(p)); if (x !== t.data) t.data = x; if (!i) return;
      v = i.pc > 0 ? (p / i.pc - 1) * 100 : i.rh0 > 0 ? (p / i.rh0 - 1) * 100 : null; b = r.querySelector(".xtv"); b = b && b.parentNode.querySelector("b"); if (b && v != null) { set(b, pct(v)); b.className = v >= 0 ? "u" : "d"; }
      if (i.rh0 > 0) { v = (p / i.rh0 - 1) * 100; g = r.querySelector(".r .badge"); if (g) { set(g, pct(v)); g.classList.toggle("bu", v >= 0); g.classList.toggle("bd", v < 0); b = g.parentNode.querySelector(".sub"); if (b && i.hi > 0) set(b, "최고 " + pct((Math.max(i.hi, p) / i.rh0 - 1) * 100)); } }
      if (i.hold && i.hold.avg > 0) { v = (p / i.hold.avg - 1) * 100; b = r.querySelector(".hold b"); if (b) { set(b, pct(v)); b.className = v >= 0 ? "u" : "d"; } }
    });
  }
  function tick() {
    var n = Date.now(), L, y, i; if (document.hidden || busy && n - at < 15e3 || n - at < 4e3) return; L = rows().filter(near).map(function (r) { return r.dataset.s; }).filter(function (s) { return /^[A-Z.]{1,8}$/.test(s); }).slice(0, 40); if (!L.length) return;
    y = !!window.BXLD && BXLD.night(n).k === "reg"; at = n; busy = 0;
    for (i = 0; i < L.length; i += 20) { busy++; AC.ask("req", ["https://api.robinhood.com/marketdata/quotes/?bounds=24_5&symbols=" + L.slice(i, i + 20).join(",")], function (d) {
      busy = Math.max(0, busy - 1); ((d && d.results) || []).forEach(function (q) { var p = q && q.symbol ? (y ? +q.last_trade_price : +q.last_non_reg_trade_price || +q.last_extended_hours_trade_price || +q.last_trade_price) : 0; if (p > 0) Q[q.symbol] = { p: p, t: Date.now() }; }); paint(); }); }
  }
  O = new MutationObserver(paint); O.observe(M, { childList: true }); T = setInterval(tick, 1000); tick();
  window.BXLV = { stop: function () { clearInterval(T); O.disconnect(); Q = {}; busy = 9; }, get: function (s) { return Q[s]; } };           // stop은 시험에서만
})();
