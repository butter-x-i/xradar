/* BiX 베타 · 튜터 (엑스 12/22, 버터 "옆에서 빠르게 읽어 주고 매도와 매수 제안… 타점이 다 찍혀야")
   AI가 아니라 조건표예요. 조건이 맞는 순간 정해 둔 말을 해요. 그래서 기다림이 없고, 같은 장면이면 늘 같은 말을 해요.
   앱, 27밤 시험, 봇 조각 시험이 이 파일 하나를 같이 써요. */
(function (g, f) { if (typeof module === "object" && module.exports) module.exports = f(require("./engine.js")); else g.BXT = f(g.BXE); })(typeof self !== "undefined" ? self : this, function (E) {
  "use strict";
  var SOON = 10;                                                  // 사는 시간 몇 분 전부터 '준비'를 말할지
  function hard(k) { return k.block.filter(function (b) { return b !== "early" && b !== "late"; }); }

  /* 봉을 하나씩 따라가며 '준비'(30% 눌림, 막힌 까닭 없음)를 처음 만난 때를 적음. 고점이 새로 생기면 다시 셈
     walk(A, pc, P, d) → {st, sig, ready: [{m, H, Hm, L, px}]} */
  function walk(A, pc, P, d) {
    var h = E.hours(d, P), st = E.start(pc, P), sig = null, R = [], seen = -1, i, g;
    for (i = 0; i < A.length; i++) {
      g = E.push(st, A[i], h); if (g) sig = g;
      if (st.k.step >= 2 && st.Hm !== seen && A[i][0] >= h.mFrom - SOON && A[i][0] < h.mTo && !hard(st.k).length) { seen = st.Hm; R.push({ m: A[i][0], H: st.H, Hm: st.Hm, L: st.L, px: A[i][4] }); }
    }
    return { st: st, sig: sig, ready: R };
  }

  /* 한 종목의 하룻밤에 튜터가 하는 말을 시간 순서로. t = 가상 장부의 매매(없으면 null)
     k: ready 준비 · buy 사기 · half 절반 팔기 · all 나머지 팔기 · stop 손절 · time 정리 · skip 건너뜀 */
  function calls(R, t) {
    var o = [], half = false;
    R.forEach(function (r) { if (!t || r.m <= t.sig) o.push({ k: "ready", m: r.m, px: r.px, H: r.H, off: 1 - r.L / r.H }); });
    if (!t) return o;
    if (t.skip) { o.push({ k: "skip", m: t.sig, px: t.e, why: t.skip }); return o; }
    o.push({ k: "buy", m: t.sig, px: t.e, stop: t.stop, tp1: t.tp1, tp2: t.tp2, lim: t.lim, q: t.q });
    t.legs.forEach(function (l, i) {
      if (t.open && i === t.legs.length - 1) return;                                                      // 들고 있는 중이면 마지막 줄은 '지금 값'이라 말이 아님
      if (l[2] === "tp1") { half = true; o.push({ k: t.q === 1 ? "all" : "half", m: l[1], px: l[0], g: l[0] / t.e - 1 }); }
      else if (!(t.q === 1 && half)) o.push({ k: l[2] === "sl" ? "stop" : l[2] === "tp" ? "all" : l[2] === "me" ? "me" : "time", m: l[1], px: l[0], g: l[0] / t.e - 1, half: half });
    });
    return o;
  }
  return { SOON: SOON, hard: hard, walk: walk, calls: calls };
});
