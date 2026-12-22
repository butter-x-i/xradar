/* BiX 베타 · 며칠 전 대장: 지난 3거래일의 상승 1~3등을 미리 지켜볼 목록 (아이 12/23, 버터 00:0x "알림왔을 때는 늦어", "며칠 전 대장 목록 모의시험하고 베타에 만들어")
   - 살 목록이 아니에요. 사는 말은 튜터가 같은 규칙으로만 해요. 규칙과 숫자는 하나도 안 바꿨어요.
   - 폰에는 '모든 종목의 순위'가 없어서, 폰이 그날 본 종목(지금 앱의 thm: 기록은 읽기만, 이 앱의 bx2:seen)을 후보로 모으고, 일봉을 받아 종가로 다시 줄을 세워요.
   - 처음 쓰는 날을 위해 SEED에 12/17~12/22 후보를 넣어 둠 (공개 시세) */
(function () {
  "use strict";
  var X = window.BX, E = X.E, S = X.S, T = X.T, busy = false, last = 0, key = "";
  var MIN = .3, AMT = 2.5e6, TOP = 3, BACK = 3;                    // 종가 +30%↑ · 거래대금(로빈후드는 전체의 절반쯤이라 시험의 5백만 달러를 절반으로) · 하루에 셋 · 3거래일
  var SEED = { "2026-12-17": "WIMI SMJF LVWR VBIO BNKK MLGO", "2026-12-18": "JUNS BDRX BGLC NWCL TKLF CABO", "2026-12-21": "DOGZ CSBR DGNX MYND VRAX CSAI EUDA", "2026-12-22": "PMAX SIF VBIO JUNS JDZG CPHI RUBI" };
  function good(s) { return /^[A-Z]{1,5}$/.test(s); }
  function seen(d) {
    var o = {}; (SEED[d] || "").split(" ").concat((X.get("seen", {})[d]) || []).forEach(function (s) { if (good(s)) o[s] = 999; });
    try { var t = JSON.parse(localStorage.getItem("thm:" + d) || "{}").S || {}; Object.keys(t).forEach(function (s) { if (good(s) && t[s] && t[s].r >= 25) o[s] = t[s].r; }); } catch (e) {}
    return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }).slice(0, 30);
  }
  /* 오늘 크게 오른 종목을 적어 둠 → 내일부터 후보 */
  function note() {
    if (!T.z || T.z.k !== "reg" && T.z.k !== "aft") return; var d = T.z.day, A = X.get("seen", {}), o = A[d] || [], n = o.length;
    function add(s) { if (good(s) && o.indexOf(s) < 0 && o.length < 60) o.push(s); }
    Object.keys(T.by).forEach(function (s) { if (T.d === d && T.by[s].k.up >= MIN) add(s); }); if (T.z.k === "reg" && Date.now() - S.rankAt < 3e5) S.rank.slice(0, 20).forEach(function (x) { if (x.rate >= 25) add(x.s); });
    if (o.length === n) return; A[d] = o; Object.keys(A).sort().slice(0, -8).forEach(function (k) { delete A[k]; }); X.set("seen", A);
  }
  function target() { var z = T.z || E.zone(X.now()); return z.k === "aft" ? E.nextOpen(z.day) : z.day; }
  function past(d) { var o = []; for (var i = 0; i < BACK; i++) o.push(d = E.prevOpen(d)); return o; }
  /* B = {종목: [[날짜, 종가, 거래량]]} → 그날그날 1~3등. 하루에 9배 넘게 뛴 것은 주식 병합으로 보고 뺌 */
  function pick(days, C, B) {
    var got = {}, L = [], miss = [];
    days.forEach(function (d) {
      var R = [], n = 0; C[d].forEach(function (s) { var b = B[s] || [], i = -1, k; for (k = 0; k < b.length; k++) if (b[k][0] === d) i = k; if (i < 1) return; n++; var g = b[i][1] / b[i - 1][1] - 1; if (g >= MIN && g < 8 && b[i][1] >= .1 && b[i][1] * b[i][2] >= AMT) R.push([s, g]); });
      if (!n) miss.push(d); R.sort(function (a, b) { return b[1] - a[1]; }).slice(0, TOP).forEach(function (r, i) { if (!got[r[0]]) { got[r[0]] = 1; L.push({ s: r[0], d: d, rk: i + 1, g: r[1] }); } });
    }); return { L: L, miss: miss };
  }
  function load() {
    if (X.demo.on || !S.live || busy || !window.XRN) return; var d = target(), days = past(d), C = {}, all = {}, k, o = X.get("near", null);
    days.forEach(function (x) { C[x] = seen(x); C[x].forEach(function (s) { all[s] = 1; }); }); all = Object.keys(all); k = d + "|" + all.slice().sort().join(" ");
    if (!all.length || o && o.key === k && !o.miss.length || Date.now() - last < (key === k ? 6e5 : 6e4)) return; busy = true; last = Date.now(); key = k;
    var B = {}, J = []; for (var i = 0; i < all.length; i += 20) J.push(X.xrn("req", ["https://api.robinhood.com/marketdata/historicals/?symbols=" + all.slice(i, i + 20).join(",") + "&interval=day&span=3month&bounds=regular"]).then(function (j) {
      ((j && j.results) || []).forEach(function (r) { if (r && r.symbol) B[r.symbol] = (r.historicals || []).filter(function (b) { return +b.close_price > 0 && !b.interpolated; }).map(function (b) { return [String(b.begins_at).slice(0, 10), +b.close_price, +b.volume || 0]; }); }); return !!(j && j.results);
    }));
    return Promise.all(J).then(function (r) { busy = false; if (!r.every(Boolean)) return; var p = pick(days, C, B); X.set("near", { d: d, key: k, L: p.L, miss: p.miss }); S.lastPull = 0; X.draw(true); }, function () { busy = false; });
  }
  X.near = function () { var o = X.demo.on ? null : X.get("near", null); return o && o.d === target() && Array.isArray(o.L) ? o : null; };
  X.nearTick = function () { if (X.demo.on) return; note(); load(); };
  X.nearPick = pick;                                              // 시험에서 씀
  X.nearHTML = function () {
    var o = X.near(); if (!o) return ""; var L = o.L.map(function (n) { var r = T.d === o.d ? T.by[n.s] : null; return { n: n, r: r, g: r && r.pc > 0 ? r.last / r.pc - 1 : -9 }; }).sort(function (a, b) { return b.g - a.g; });
    function md(d) { return +d.slice(5, 7) + "/" + +d.slice(8); }
    return '<section id="near"><h2>며칠 전 대장 <small>지켜볼 목록 · ' + X.nite(o.d) + '</small></h2><p class="sub" style="margin-bottom:10px">지난 3거래일에 1~3등이던 종목이에요. <b class="w">미리 사 두는 목록이 아니에요.</b> 튜터가 처음부터 지켜보다가 바닥이 확인되면 말해요.</p>' +
      (L.length ? L.map(function (x) { return X.nearRow(x.r, x.n, md(x.n.d) + "에 " + x.n.rk + "등, " + X.pct(x.n.g)); }).join("") : '<div class="card s">조건에 맞는 종목이 없어요.</div>') +
      (o.miss.length ? '<p class="sub w" style="margin-top:8px">' + o.miss.map(md).join(", ") + "은 이 폰에 기록이 없어서 빠졌어요.</p>" : "") +
      '<details id="nearwhy"><summary>시험해 보니 어땠나요?</summary><ul><li>11/11~12/18 27밤: 목록 종목이 그날 +30%를 찍은 것은 다섯에 하나예요</li><li>본장이 열릴 때 그냥 사서 05:50에 팔면 이긴 것은 셋에 하나, 가운데 값은 −5%였어요</li><li>튜터 규칙대로 산 것은 여섯 번뿐이라 더 좋은지는 아직 몰라요</li><li>이 폰이 그날 본 종목 안에서 골라요. 처음 뜨는 새 대장은 여기에 없어요</li></ul></details></section>';
  };
})();
