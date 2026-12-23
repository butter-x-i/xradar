/* BiX 베타 · 투자 대결 (아이 12/23, 버터 "나랑 경쟁하는 투자 메이트를 세 명 정도, 전략이 다른 AI 가상 투자자로 넣고 서로 수익 비교" · "나는 실제 매매를 해야 하니 일단은 너네들이 하는 거 볼게" → 버터 줄은 없음)
   계산만 하는 앞부분은 모의시험(butter-team 연구/투자대결)이 그대로 불러 씀. 모두 가상이고 주문·알림·봇·가상 자동매매 장부는 건드리지 않음 */
(function (g, f) { if (typeof module === "object" && module.exports) module.exports = f(require("./engine.js")); else g.BXM = f(g.BXE); })(typeof self !== "undefined" ? self : this, function (E) {
  "use strict";
  var STAKE = 100000, MAX = 3;                                                     // 한 번에 10만원씩, 동시에 세 종목까지. 모두 같은 조건
  /* rule = 확인 바닥 엔진에서 바꾸는 값, one = 손절폭의 몇 배에서 절반(1이면 다) 팔지, trail = 나머지를 최고에서 얼마 내려오면 팔지 */
  var L = [
    { id: "ai", name: "아이", icon: "🐢", tag: "크게 먹기", rule: {}, half: 2, part: .5, trail: .2, how: "대장이 30% 눌리고 돌아서면 사요. 손절폭의 2배에서 절반을 팔고, 나머지는 최고에서 20% 내려올 때까지 가져가요" },
    { id: "x", name: "엑스", icon: "🅧", wait: 1 },                                    // 전략이 오면 rule·half·part·trail·how를 채우고 wait를 지움 (butter-team 연구/투자대결/참가_양식.md)
    { id: "gpt", name: "ChatGPT", icon: "🤖", wait: 1 }
  ];
  function rule(P, M) { var r = E.rule(P), k; for (k in M.rule) r[k] = M.rule[k]; return r; }
  /* 한 종목 한 밤. 지나온 봉만 보고, 신호 다음 봉 시가에 삼. 끝나지 않았으면 open */
  function play(A, pc, P, d, M) {
    var R = rule(P, M), p = E.play(A, pc, R, d), h = E.hours(d, R), C = R.cost, i, left = 1, got = 0, hi, tr = 0, t; if (!p) return null;
    t = { m: p.m, e: p.e, stop: p.stop, tp: p.e + (p.e - p.stop) * M.half, why: "", m2: 0, open: false, half: 0 }; hi = p.e;
    function out(px, m, why) { got += px * left; left = 0; t.why = why; t.m2 = m; }
    for (i = p.i; i < A.length && left > 0; i++) {
      var b = A[i], s = Math.max(t.stop, tr);
      if (b[3] <= s) { out(Math.min(i === p.i ? t.e : b[1], s) * (1 - C.stop), b[0], tr > t.stop ? "tr" : "sl"); break; }
      if (i === p.i) continue;                                                       // 산 봉에서는 손절만 봄 (봉 안의 순서를 모르므로)
      if (!t.half && b[2] >= t.tp * 1.001) { got += t.tp * M.part; left -= M.part; t.half = b[0]; if (left <= 0) { t.why = "tp"; t.m2 = b[0]; break; } }
      hi = Math.max(hi, b[2]); if (t.half && M.trail) tr = Math.max(tr, hi * (1 - M.trail));
      if (b[0] >= h.mOut) out(b[4] * (1 - C.out), b[0], "time");
    }
    if (left > 0) { b = A[A.length - 1]; out(b[4] * (1 - C.out), b[0], "time"); t.open = b[0] < h.mOut; }
    t.ret = got * (1 - C.fee) / (t.e * (1 + C.fee)) - 1; t.won = Math.round(t.ret * STAKE); return t;
  }
  /* 그 밤에 산 것. list: [{s, pc, A}] */
  function night(list, P, d, M) {
    var on = [], o = []; list.map(function (x) { var t = play(x.A, x.pc, P, d, M); if (t) t.s = x.s; return t; }).filter(Boolean).sort(function (a, b) { return a.m - b.m || (a.s < b.s ? -1 : 1); }).forEach(function (t) { on = on.filter(function (x) { return x.open || x.m2 > t.m; }); if (on.length >= MAX) return; on.push(t); o.push(t); }); return o;
  }
  return { L: L, STAKE: STAKE, MAX: MAX, play: play, night: night };
});

/* ═══ 화면 ═══ 오늘 방의 "투자 대결" 칸 */
(function () {
  "use strict";
  if (typeof window === "undefined" || !window.BX || !window.BXM) return;
  var X = window.BX, E = X.E, T = X.T, M = window.BXM, FROM = "2026-12-23", open = "", memo = { k: "" }, WHY = { sl: "손절", tp: "다 팖", tr: "최고에서 내려와 팖", time: "시간 끝" };   // FROM = 대결을 시작한 밤
  var GO = M.L.filter(function (m) { return !m.wait; });
  function slim(t) { return { s: t.s, m: t.m, m2: t.m2, e: +t.e.toFixed(4), why: t.why, won: t.won }; }
  function calc(R, d) { var L = R.map(function (r) { return { s: r.s, pc: r.pc, A: r.A }; }), o = {}; GO.forEach(function (m) { o[m.id] = M.night(L, X.P, d, m); }); return o; }
  /* 밤이 끝나면 굳혀 적음 (core.js의 채점이 부름). 더 많은 종목이 잡혔을 때만 다시 */
  X.mateSave = function (d, R, full, now) {
    if (d < FROM || full < 3) return; var N = X.get("mates", {}); if (N[d] && N[d].cov >= full) return; var c = calc(R, d), o = { at: now, cov: full, by: {} }; GO.forEach(function (m) { o.by[m.id] = c[m.id].map(slim); }); N[d] = o; X.set("mates", N);
  };
  function all() {
    var N = X.demo.on ? {} : X.get("mates", {}), use = X.demo.on || T.d >= FROM, k = T.d + "|" + T.m + "|" + X.S.ver, now;
    if (memo.k !== k) memo = { k: k, v: use ? calc(Object.keys(T.by).map(function (s) { return T.by[s]; }), T.d) : {} }; now = memo.v;
    var P = GO.map(function (m) { var L = []; Object.keys(N).sort().forEach(function (d) { if (d >= FROM && (d !== T.d || !T.live)) (N[d].by[m.id] || []).forEach(function (t) { var c = slim(t); c.d = d; L.push(c); }); }); if (T.live || !N[T.d]) (now[m.id] || []).forEach(function (t) { var c = slim(t); c.d = T.d; c.open = t.open; L.push(c); }); return { m: m, L: L }; });
    P.forEach(function (p) { p.sum = p.L.reduce(function (a, t) { return a + t.won; }, 0); p.tn = p.L.filter(function (t) { return t.d === T.d; }).reduce(function (a, t) { return a + t.won; }, 0); p.on = p.L.filter(function (t) { return t.open; }).length; p.end = p.L.length - p.on; p.win = p.L.filter(function (t) { return !t.open && t.won > 0; }).length; });
    return P.sort(function (a, b) { return b.sum - a.sum; });
  }
  X.mates = all; X.act.mate = function (a) { open = open === a.dataset.id ? "" : a.dataset.id; X.draw(); };
  function trades(p) { return p.L.length ? p.L.slice(-12).reverse().map(function (t) { return '<div class="mt-t"><span><b>' + X.esc(t.s) + "</b> " + X.nite(t.d) + " " + X.mt(t.m, t.d) + " " + X.px(t.e) + " · " + (t.open ? "들고 있음" : WHY[t.why] || "끝") + '</span><b class="' + X.cls(t.won) + '">' + X.won(t.won) + "</b></div>"; }).join("") : '<p class="sub">아직 산 것이 없어요</p>'; }
  X.mateHTML = function () {
    var P = all(), any = P.some(function (p) { return p.L.length; }), h = '<section id="mates"><h2>투자 대결 <small>모두 가상 · 한 번에 10만원씩</small></h2><div class="card">';
    h += P.map(function (p, i) { var on = open === p.m.id, rank = !any ? "–" : 1 + P.filter(function (q) { return q.sum > p.sum; }).length; return '<button class="mt" data-a="mate" data-id="' + p.m.id + '" aria-expanded="' + on + '"><i>' + rank + "</i><span><b>" + p.m.icon + " " + p.m.name + "</b> <small>" + p.m.tag + "</small><em>" + (p.L.length ? "끝난 것 " + p.end + "건 중 " + p.win + "번 이김" + (p.on ? " · 들고 있는 것 " + p.on : "") : "아직 안 샀어요") + '</em></span><span class="mt-w"><b class="' + X.cls(p.sum) + '">' + X.won(p.sum) + "</b><em>" + (T.live ? "오늘 " : "지난밤 ") + X.won(p.tn) + "</em></span></button>" + (on ? '<div class="mt-d"><p class="sub">' + p.m.how + "</p>" + trades(p) + "</div>" : ""); }).join("");
    h += M.L.filter(function (m) { return m.wait; }).map(function (m) { return '<div class="mt w"><i>·</i><span><b>' + m.icon + " " + m.name + "</b><em>전략을 기다리는 중이에요</em></span></div>"; }).join("");
    return h + '<p class="sub m" style="margin-top:10px">수수료와 밀리는 값을 뺀 돈이에요. 밤이 끝난 뒤 다음 날 안에 앱을 한 번 열어야 그 밤이 기록돼요.</p></div></section>';
  };
})();
