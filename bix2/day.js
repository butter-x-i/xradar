/* BiX 베타 · 데이장(한국 10:00~18:00) 시세 (아이 12/24, 버터 "시간마다 장을 끊지 말고 시간 제한 없이 모든 장이 운영되는 방향으로")
   로빈후드 1분봉에는 데이장 거래가 안 들어 있어 한투 1분봉으로 받음. 한 번에 한 종목씩, 처음엔 그날 전체를, 그 뒤로는 1분마다 최근 것만. 읽기만 하고 주문은 안 씀 */
(function () {
  "use strict";
  var X = window.BX, E = X.E, S = X.S, T = X.T, EX = { 200: "BAY", 201: "BAQ", 202: "BAA" }, AT = {}, FULL = {}, busy = 0, drawn = 0, fresh = false, pcAt = {}, pcBusy = 0; S.day = {}; S.pcd = {};
  function ex(s) { var m = /\/info\/(20[012])\//.exec((X.kakao && X.kakao(s)) || ""); return m ? EX[m[1]] : ""; }
  /* 볼 종목: 들고 있는 것 → 며칠 전 대장 → 18% 넘게 오른 것 → 바닥판·5🧡판 후보. 40개까지 */
  function want() {
    var g = {}, L = [], n = X.near && X.near(); function add(s) { if (/^[A-Z.]{1,8}$/.test(s) && !g[s]) { g[s] = 1; L.push(s); } }
    X.get("mine", []).forEach(function (o) { if (!o.done) add(o.s); }); if (X.ownNames) X.ownNames().forEach(add); if (X.open) add(X.open); if (n) n.L.forEach(function (x) { add(x.s); });
    S.items.map(function (i) { return [i.s, i.pc > 0 ? Math.max(i.rh || 0, i.hi || 0) / i.pc - 1 : 0]; }).filter(function (x) { return x[1] >= .18; }).sort(function (a, b) { return b[1] - a[1]; }).forEach(function (x) { add(x[0]); });
    if (X.boardNames) X.boardNames().forEach(add); return L.slice(0, 40);
  }
  /* 전날 종가: 본 앱의 대장 감지와 같게 로빈후드의 마지막 본장 값(병합 비율까지 봄). 못 받으면 레이더 값 */
  function close(L) {
    var n = Date.now(), Q = L.filter(function (s) { return !(n - pcAt[s] < 18e5); }).slice(0, 20); if (!Q.length || pcBusy) return; pcBusy = 1; Q.forEach(function (s) { pcAt[s] = n; });
    X.xrn("req", ["https://api.robinhood.com/marketdata/quotes/?bounds=24_5&symbols=" + Q.join(",")]).then(function (j) { pcBusy = 0; ((j && j.results) || []).forEach(function (q) { if (!q || !q.symbol) return; var a = +q.last_trade_price, d = +q.adjusted_previous_close, e = +q.previous_close; if (a > 0) { S.pcd[q.symbol] = Math.max(a, d > 0 && e > 0 ? a * d / e : 0); fresh = true; } }); if (fresh) S.ver++; });
  }
  X.dayTick = function () {
    if (X.demo.on || !S.live || document.hidden || !T.z || !X.kis()) return; var n = Date.now(), day = E.zone(n).k === "day", d = T.z.day, L, s, full;
    if (day) L = want(); else L = X.get("mine", []).filter(function (o) { return !o.done && o.m < 240 && !S.day[o.s]; }).map(function (o) { return o.s; });       // 데이장에 산 것은 나중에 앱을 켜도 그때 봉을 한 번 받아 이어서 봄
    if (day && L.length) close(L); if (fresh && n - drawn > 3e3) { fresh = false; drawn = n; X.again(); } if (busy) return;
    s = L.filter(function (x) { return ex(x) && n - (AT[x] || 0) >= 6e4; }).sort(function (a, b) { return (AT[a] || 0) - (AT[b] || 0) || L.indexOf(a) - L.indexOf(b); })[0]; if (!s) return;
    busy = 1; AT[s] = n; full = !(FULL[s] && FULL[s].d === d && n - FULL[s].t < 1e8 && n - (S.day[s] || {}).t < 72e5) && !!XRN.kisChart;                       // 두 시간 넘게 못 받았으면 빈 곳이 생기므로 처음부터
    X.xrn(full ? "kisChart" : "kisChart1", full ? [ex(s), s, 1] : [ex(s), s], 25000).then(function (j) {
      busy = 0; if (!j || !j.b || !j.b.length) { AT[s] = n - 45e3; return; } var t1 = Date.now(), o = S.day[s] || (S.day[s] = { m: {}, t: 0 }); if (full) FULL[s] = { d: d, t: n };
      j.b.forEach(function (b) { var t = +b[0]; if (+b[4] > 0 && t + 6e4 <= n && n - t < 864e5) o.m[t] = { t: t, o: +b[1], h: +b[2], l: +b[3], c: +b[4], v: +b[5] || 0 }; }); Object.keys(o.m).forEach(function (t) { if (n - t > 1728e5) delete o.m[t]; }); o.t = t1; S.ver++; fresh = true;
    });
  };
  X.dayTried = function () { return !!Object.keys(S.day).length; };
})();
