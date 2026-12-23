/* 바닥 반등순 (아이 12/23, 버터 "바닥에서 잡으면서 상승 여력이 있는 애" · "바닥 반등순 만들어줘")
   세 가지 등수를 더해 작은 종목부터: 고점(최근 3거래일과 오늘)에서 많이 빠짐 × 전날 종가보다 오름 × 오늘 본장 저점을 안 깬 시간
   목록 조건은 모의시험과 같음(연구/교차_조합.py): 최근 3거래일 안 고가가 전날 종가보다 30%↑, 오늘 본장 거래대금
   버터 12/23 "그냥 모든 장에서 다 해": 본장 00:10~06:00은 시험한 셈 그대로, 그 밖(데이·프리·개장 40분·애프터)은 봉의 몸통만 보고 거래대금 기준은 $60K(봇의 장 밖 기준과 같음). 데이장 봉은 한투(kbar.js)
   보기와 정렬만. 매매 규칙·봇은 안 씀. 위쪽(계산)은 시험 코드가 그대로 불러 씀 */
(function (g, f) { var c = f(); if (typeof module === "object" && module.exports) module.exports = c; else { g.BXFL = c; c.start(); } })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var FROM = 610, TO = 960, AMT = 1.5e5, EXT = 6e4;                                                                                // 동부 분 · 로빈후드 거래량은 전체의 절반쯤이라 $300K의 반
  /* B: 오늘 본장의 끝난 봉 [[분, 시, 고, 저, 종, 거래량]…], D: 오늘 앞 거래일들 [[고, 종]…] 오래된 것부터(4개↑) → {drop, day, hold} 또는 null */
  function main(m) { return m >= FROM && m < TO; }
  /* 그 시각에 쓸 봉: 본장 40분 뒤는 본장 봉, 애프터는 본장부터, 나머지는 그 장 처음부터. 본장 밖 봉은 꼬리를 믿지 않고 몸통만 */
  function cut(A, m) { var a = m < 240 ? -240 : m < FROM ? 240 : 570; return A.filter(function (b) { return b[0] >= a && b[0] < m; }).map(function (b) { return b[0] >= 570 && b[0] < 960 ? b : [b[0], b[1], Math.max(b[1], b[4]), Math.min(b[1], b[4]), b[4], b[5]]; }); }
  function one(B, D, m, amt) {
    if (!B || B.length < 2 || !D || D.length < 4) return null; var L = B[B.length - 1], p = L[4], pc = D[D.length - 1][1], n = D.length, hi = 0, lo = 1e9, at = 0, a = 0, up, i, h3;
    if (main(m) && B[0][0] > 600 || m - L[0] > 30) return null; B.forEach(function (b) { if (b[2] > hi) hi = b[2]; if (b[3] < lo) { lo = b[3]; at = b[0]; } a += b[4] * b[5]; });
    if (!(p >= .05) || a < (amt || (main(m) ? AMT : EXT)) || !(pc / B[0][1] > .4 && pc / B[0][1] < 2.5)) return null; up = hi / pc - 1; h3 = hi; for (i = n - 3; i < n; i++) { up = Math.max(up, D[i][0] / D[i - 1][1] - 1); h3 = Math.max(h3, D[i][0]); }
    return up < .3 || up > 8 ? null : { drop: 1 - p / h3, day: p / pc - 1, hold: L[0] - at, px: p };
  }
  /* V: {종목: one의 답} → 등수 합이 작은 순 [{s, v, sum}] */
  function order(V) {
    var L = Object.keys(V).filter(function (s) { return V[s]; }).map(function (s) { return { s: s, v: V[s], sum: 0 }; });
    ["drop", "day", "hold"].forEach(function (k) { L.forEach(function (x) { x.sum += L.filter(function (y) { return y.v[k] > x.v[k]; }).length; }); });
    return L.sort(function (a, b) { return a.sum - b.sum || b.v.drop - a.v.drop; });
  }
  function start() {
    var AC = window.BXAC; if (!window.XRN || !XRN.req || !AC || !AC.ask || !window.BXLD) return; var U = "https://api.robinhood.com/marketdata/historicals/?symbols=", DAY = {}, dayAt = {}, MIN = {}, minAt = {}, busy = 0, SC = {}, TOP = [], drawn = 0;
    function items() { return ((window.__xD && window.__xD.items) || []).map(function (x) { return x.s; }).filter(function (s) { return /^[A-Z.]{1,8}$/.test(s); }); }
    function on() { var a = document.getElementById("xsortSel"), b = document.querySelector(".bx-x2 select"); return !!(a && a.value === "o:flr" || b && b.value === "flr"); }
    function open(n) { return !!n.k; }
    function get(L, q, f) { busy++; AC.ask("req", [U + L.join(",") + q], function (d) { busy--; ((d && d.results) || []).forEach(function (r) { if (r && r.symbol) f(r.symbol, (r.historicals || []).filter(function (x) { return !x.interpolated; })); }); calc(); }); }
    function calc() {
      var n = BXLD.night(Date.now()), V = {}, t = Date.now(); SC = {}; TOP = []; if (open(n)) { items().forEach(function (s) { var d = DAY[s], b = MIN[s]; V[s] = d && b && d.d === n.d && b.d === n.d + (n.k === "day") && t - b.t < (n.k === "day" ? 6e5 : 3e5) ? one(cut(b.B, n.m), d.D, n.m) : null; }); TOP = order(V); TOP.forEach(function (x) { SC[x.s] = x; }); } paint();
    }
    function tick() {
      if (document.hidden || !on()) return paint(); var n = BXLD.night(Date.now()), t = Date.now(), I = items(), L; if (!open(n)) return calc();
      if (busy < 2) { L = I.filter(function (s) { return !(DAY[s] && DAY[s].d === n.d) && t - (dayAt[s] || 0) >= 12e4; }).slice(0, 20); if (L.length) { L.forEach(function (s) { dayAt[s] = t; });
        get(L, "&interval=day&span=month&bounds=regular", function (s, h) { DAY[s] = { d: n.d, D: h.filter(function (x) { return x.begins_at.slice(0, 10) < n.d; }).map(function (x) { return [+x.high_price, +x.close_price]; }).filter(function (x) { return x[0] > 0 && x[1] > 0; }).slice(-5) }; }); } }
      if (n.k === "day") { if (window.BXKB && BXKB.on()) { BXKB.want("flr", I); I.forEach(function (s) { var at = BXKB.at(s); if (at) MIN[s] = { d: n.d + true, t: at, B: BXKB.bars(s).map(function (b) { var x = BXLD.night(b[0]); return x.d === n.d && x.k === "day" && x.m < n.m ? [x.m, b[1], b[2], b[3], b[4], b[5]] : null; }).filter(Boolean) }; }); } }
      else if (busy < 2) { L = I.filter(function (s) { return t - (minAt[s] || 0) >= 6e4; }).slice(0, 20); if (L.length) { L.forEach(function (s) { minAt[s] = t; });
        get(L, "&interval=minute&span=day&bounds=24_7", function (s, h) { var B = []; h.forEach(function (x) { var e = BXLD.et(Date.parse(x.begins_at)); if (e.d === n.d && e.m >= 240 && e.m < n.m && +x.close_price > 0) B.push([e.m, +x.open_price, +x.high_price, +x.low_price, +x.close_price, +x.volume || 0]); }); MIN[s] = { d: n.d + false, t: Date.now(), B: B }; }); } }
      calc(); if (t - drawn > 15e3 && window.__xRender) { drawn = t; try { window.__xRender(); } catch (e) {} }
    }
    function pc(v) { return (v < 0 ? "−" : "+") + Math.abs(Math.round(v * 100)) + "%"; }
    function hold(m) { return m >= 60 ? Math.floor(m / 60) + "시간" + (m % 60 ? " " + m % 60 + "분" : "") : m + "분"; }
    function set(e, x) { if (e.textContent !== x) e.textContent = x; }
    function paint() {
      var y = on(), h = document.getElementById("sorts"), e = document.getElementById("bxfl"), n = BXLD.night(Date.now()), x = "";
      if (y && h) x = !open(n) ? "쉬는 날이에요. 지금은 원래 순서예요" : n.k === "day" && !(window.BXKB && BXKB.on()) ? "데이장은 한투 키가 있어야 재요. 지금은 원래 순서예요" : TOP.length ? "맨 위 3종목까지만 봐요 · 사는 신호가 아니라 후보예요" + (n.k === "day" ? " · 데이장은 6일 시험에서 앞 3종목이 평균 −12%로 가장 나빴어요" : "") : busy || n.k === "day" && items().some(function (s) { return !BXKB.tried(s); }) ? "바닥 반등 자료를 받는 중이에요" : "지금은 맞는 종목이 없어요";
      if (x && !e) { e = document.createElement("div"); e.id = "bxfl"; h.after(e); } if (e) { set(e, x); e.style.display = x ? "" : "none"; }
      document.querySelectorAll("#main .row[data-s] .nm").forEach(function (t) {
        var s = t.closest(".row").dataset.s, v = y && SC[s], k = v ? TOP.indexOf(v) : -1, q = t.closest(".row").querySelector(".bx-fl"), w = v ? (k < 3 ? "바닥 반등 " + (k + 1) + "등 · " : "") + (main(n.m) ? "본장 " : "") + "고점 −" + Math.round(v.v.drop * 100) + "% · 전날보다 " + pc(v.v.day) + " · 저점 " + hold(v.v.hold) + "째 안 깸" : "";
        if (!q) { if (!w) return; q = document.createElement("div"); q.className = "bx-fl"; var c = t.closest(".row").querySelector(".xtv"); c = c && c.closest(".sub"); if (c) c.after(q); else t.parentNode.appendChild(q); } set(q, w); q.classList.toggle("top", !!v && k < 3); q.style.display = w ? "" : "none";
      });
    }
    var css = document.createElement("style"); css.textContent = ".bx-fl{font-size:11px;color:#8A9AB3}.bx-fl.top{color:#3DDC97;font-weight:700}#bxfl{flex:0 0 100%;font-size:11.5px;color:#8A9AB3;padding:2px 0 0}"; document.head.appendChild(css);
    var M = document.getElementById("main"); if (M) new MutationObserver(paint).observe(M, { childList: true });
    window.__flrNow = function (s) { return SC[s] ? -SC[s].sum - TOP.indexOf(SC[s]) / 1e3 : null; };                       // 클수록 앞. 조건에 안 맞으면 null
    document.addEventListener("change", function (e) { if (e.target.closest && e.target.closest("#sorts")) setTimeout(tick, 0); }); setInterval(tick, 2000); tick();
  }
  return { cut: cut, one: one, order: order, start: start };
});
