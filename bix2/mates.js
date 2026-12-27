/* BiX 베타 · 투자 대결 (아이 12/23, 버터 "나랑 경쟁하는 투자 메이트를 세 명 정도, 전략이 다른 AI 가상 투자자로 넣고 서로 수익 비교" · "나는 실제 매매를 해야 하니 일단은 너네들이 하는 거 볼게" → 버터 줄은 없음)
   계산만 하는 앞부분은 모의시험(butter-team 연구/투자대결)이 그대로 불러 씀. 모두 가상이고 주문·알림·봇·가상 자동매매 장부는 건드리지 않음 */
(function (g, f) { if (typeof module === "object" && module.exports) module.exports = f(require("./engine.js")); else g.BXM = f(g.BXE); })(typeof self !== "undefined" ? self : this, function (E) {
  "use strict";
  var STAKE = 100000, MAX = 3;                                                     // 한 번에 10만원씩, 동시에 세 종목까지. 모두 같은 조건
  /* rule = 확인 바닥 엔진에서 바꾸는 값, one = 손절폭의 몇 배에서 절반(1이면 다) 팔지, trail = 나머지를 최고에서 얼마 내려오면 팔지 */
  var L = [
    { id: "ai", name: "아이", icon: "🐢", tag: "크게 먹기", rule: {}, half: 2, part: .5, trail: .2, how: "대장이 30% 눌리고 돌아서면 사요. 손절폭의 2배에서 절반을 팔고, 나머지는 최고에서 20% 내려올 때까지 가져가요" },
    /* 12/28부터 엑스 자리에 와이 (버터 12/26 "X자리에는 이제 y가 들어가야 되는데"), ChatGPT는 새 전략 v1.0 (버터 12/26 "이거 다음 주 앱에 반영해") */
/* 와이 전략을 "음전 버티기"에서 마쯔가 따라하기로 (버터 12/27 "그 전략들 짜서 월요일부터 … 테스트 진행할 수 있도록"). 앞 전략은 OLD에 남김 */
    { id: "y", name: "와이", icon: "🌱", tag: "마쯔가 따라하기", run: mzz, half: 1, how: "10시부터 크게 쏘고 전날 값 아래로 꺼진 종목이 10분 넘게 안 흐르면 데이장에서 사요. 크게 쏜 것부터 봐요. +20%에 다 팔고, 버틴 저점이 깨지면 버려요. 안 튀고 안 흐르면 본장까지 보고, 01:30에는 정리해요" },
    { id: "gpt", name: "ChatGPT", icon: "🤖", tag: "과매도 바닥 전환", run: gpt2, half: 1, how: "1년 안에 하루 30% 넘게 뛴 적 있는 종목이 고점에서 25~40% 빠진 뒤, 저점이 안 낮아지고 거래가 2배로 붙으며 돌아서면 사요. −7%에 손절, +10%에 절반, +20%와 +30%에 4분의 1씩 팔아요. 사는 시간은 00:00~04:30이에요" }
  ];
  /* 12/24 밤까지의 전략. 화면에는 안 나오고 되돌려 보기 시험만 씀 */
  var OLD = [
    { id: "y0", name: "와이", icon: "🌱", tag: "음전 버티기", run: wai, half: 1, how: "10시부터 30% 넘게 쏜 종목이 18:00~20:30에 전날 종가 아래로 내려와 10% 안에서 조용하면 골라 두고, 본장이 시작할 때도 전날 종가 아래면 첫 봉에 사요. 손절 없이 05:50에 다 팔아요" },
    { id: "x", name: "엑스", icon: "🅧", tag: "늦은 바닥 줍기", run: late, half: 1, how: "고점에서 2시간이 지나고 30~70% 빠진 종목이 바닥에서 고개를 들 때 사요. +15%에 다 팔고, 바닥보다 5% 아래면 손절해요. 사는 시간은 00:00~04:30이에요" },
    { id: "gpt", name: "ChatGPT", icon: "🤖", tag: "고점 재돌파", run: gpt, half: 1, how: "고점 근처에서 3~12분 쉬다가 거래가 2배로 붙으며 다시 뚫으면 사요. −7%에 손절, +15%에 절반, +30%에 4분의 1을 팔고 나머지는 흐름이 꺾일 때 팔아요" }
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
  /* 엑스 전략 "늦은 바닥 줍기" (엑스 12/24, butter-team 연구/투자대결/엑스_전략.md와 엑스_후보시험.mjs 그대로). 거래대금만 로빈 기준(P.amt)으로 읽음 */
  function late(list, P, d) {
    var C = P.cost, h = E.hours(d, P), to = 870 - (P.out - h.mOut), o = [];
    list.forEach(function (x) {
      var A = x.A, H = 0, Hm = 0, L = Infinity, Lm = 0, amt = 0, i, j, b, a, y, c, m, dep, e, t, z, left, got;
      for (i = 0; i < A.length - 1; i++) {
        b = A[i]; a = A[i - 1]; m = b[0]; c = b[4]; if (b[6]) amt += c * b[5];
        if (!(b[6] && b[5] < P.minv)) { if (b[2] > H) { H = b[2]; Hm = m; L = Infinity; } if (b[3] < L) { L = b[3]; Lm = m; } }
        if (!a || !b[6] || m < 600 || m >= to || amt < P.amt || c < .2 || c > 5) continue;
        dep = 1 - L / H; if (H < x.pc * 1.3 || dep < .3 || dep >= .7 || m - Hm < 120 || m - Lm < 3 || c > L * 1.1 || !(c > b[1] && c > a[2])) continue;
        y = A[i + 1]; if (y[0] - m > 5 || y[1] > c * 1.03) continue;
        e = y[1] * (1 + C.in); t = { s: x.s, m: y[0], e: e, stop: Math.min(L * .95, e * .96), tp: e * 1.15, why: "", m2: 0, open: false, half: 0 }; left = 1; got = 0;
        for (j = i + 1; j < A.length && left; j++) {
          z = A[j]; if (z[3] <= t.stop) { got = Math.min(j === i + 1 ? e : z[1], t.stop) * (1 - C.stop); t.why = "sl"; }
          else if (j > i + 1 && z[2] >= t.tp * 1.001) { got = t.tp; t.why = "tp"; } else if (z[0] >= h.mOut) { got = z[4] * (1 - C.out); t.why = "time"; } else continue;
          left = 0; t.m2 = z[0];
        }
        if (left) { z = A[A.length - 1]; got = z[4] * (1 - C.out); t.why = "time"; t.m2 = z[0]; t.open = z[0] < h.mOut; }
        t.ret = got * (1 - C.fee) / (e * (1 + C.fee)) - 1; t.won = Math.round(t.ret * STAKE); o.push(t); break;
      }
    });
    return o;
  }
  /* ChatGPT 전략 (버터가 12/23에 받아 온 참가 신청서 그대로, butter-team 연구/투자대결/GPT_전략.md). x.V = {분: 거래량}은 장 밖 거래량 (엔진 봉은 장 밖 거래량을 0으로 지움)
     신청서에 없는 것 (아이 결정): 순위는 앱이 지켜보는 종목 안에서 셈 · 거래대금은 로빈 거래량이 전체의 절반쯤이라 P.amt와 같은 비율로 낮춤 · +15%·+30%는 그 값에 닿으면 팔린 것으로 셈 (모두 같은 조건) */
  function gpt(list, P, d) {
    var C = P.cost, half = E.close(d) !== 960, END = half ? 1020 : 1200, LAST = half ? 990 : 1170, k = P.amt / E.RULE.amt, g = {}, o = [];
    list.forEach(function (x) { var i = 0, c = 0; for (var m = 240; m < END; m++) { while (i < x.A.length && x.A[i][0] <= m) c = x.A[i++][4]; if (c > 0) (g[m] = g[m] || []).push(c / x.pc - 1); } }); Object.keys(g).forEach(function (m) { g[m].sort(function (a, b) { return b - a; }); });
    list.forEach(function (x) {
      var A = x.A, H = 0, hi = -1, i, j, vol = function (b) { return b[5] || (x.V && x.V[b[0]]) || 0; };
      for (i = 0; i < A.length; i++) {
        var b = A[i], c = b[4], up = c / x.pc - 1, n = i - hi - 1, ok = hi >= 0 && n >= 3 && n <= 12 && i >= 5 && b[0] < LAST && c >= .5 && c <= 10 && up >= .15 && up <= 1.5 && b[2] > b[3] && c >= b[3] + (b[2] - b[3]) * .75, lo = Infinity, top = 0, v5 = 0, m5 = 0;
        if (ok) { for (j = hi + 1; j < i; j++) lo = Math.min(lo, A[j][3]); for (j = i - 5; j < i; j++) { top = Math.max(top, A[j][2]); v5 += vol(A[j]); } for (j = i - 4; j <= i; j++) m5 += A[j][4] * vol(A[j]); ok = lo > H * .88 && c >= Math.max(H, b[2]) * .88 && c > top && v5 > 0 && vol(b) >= v5 / 5 * 2 && c * vol(b) >= 1e5 * k && m5 >= 5e5 * k && g[b[0]].filter(function (q) { return q > up; }).length < 20; }
        if (b[2] > H) { H = b[2]; hi = i; }
        var y = A[i + 1]; if (!ok || !y || y[0] - b[0] > 3 || y[1] > c * 1.05 || y[0] >= LAST) continue; var e = y[1] * (1 + C.in); if (b[3] < e * .93) continue;
        o.push(follow(x.s, A, i + 1, e));
      }
    });
    function follow(s, A, i, e) {
      var t = { s: s, m: A[i][0], e: e, stop: e * .93, tp: e * 1.15, why: "", m2: 0, open: false, half: 0 }, left = 1, got = 0, out = 0, i0 = i; function sell(px, part, m, why) { got += px * part; left -= part; if (left < 1e-9) { left = 0; t.why = why; t.m2 = m; } }
      for (; i < A.length && left > 0; i++) {
        var b = A[i]; if (out) { sell(b[1] * (1 - C.out), left, b[0], "tr"); break; } if (b[3] <= t.stop) { sell(Math.min(i === i0 ? e : b[1], t.stop) * (1 - C.stop), left, b[0], "sl"); break; }
        if (i > i0) { if (!t.half && b[2] >= t.tp * 1.001) { sell(t.tp, .5, b[0]); t.half = b[0]; } if (t.half && left > .3 && b[2] >= e * 1.3 * 1.001) sell(e * 1.3, .25, b[0]); }
        if (left > 0 && left < .3 && b[4] < Math.min(A[i - 1][3], A[i - 2][3], A[i - 3][3])) out = 1; if (b[0] >= END - 1) sell(b[4] * (1 - C.out), left, b[0], "time");
      }
      if (left > 0) { b = A[A.length - 1]; sell(b[4] * (1 - C.out), left, b[0], "time"); t.open = b[0] < END - 1; } t.ret = got * (1 - C.fee) / (e * (1 + C.fee)) - 1; t.won = Math.round(t.ret * STAKE); return t;
    }
    return o;
  }
  /* ChatGPT 새 전략 "급등주 30% 과매도 후 1분봉 바닥 전환 매수" v1.0 (butter-team 연구/투자대결/GPT_전략_1228.md). x.J = 1년 안에 하루 +30%가 있었나 (null이면 아직 모름)
     문서에 없는 것 (와이 결정): 당일 거래량 100만 주는 로빈 거래량이 절반쯤이라 P.amt와 같은 비율로 낮춤 · "최근 3개 봉 중 종가가 돌파"는 신호봉 종가가 바로 앞 3개 봉의 종가를 모두 넘는 것으로 봄 · 하루 +30%는 고가 기준(앱의 급등 이력과 같음) · 밤 종료는 05:50 · 이력을 모르면 안 삼 */
  function gpt2(list, P, d) {
    var C = P.cost, h = E.hours(d, P), to = 870 - (P.out - h.mOut), need = 1e6 * P.amt / E.RULE.amt, TP = [[.1, .5], [.2, .25], [.3, .25]], o = [];
    list.forEach(function (x) {
      var A = x.A, H = 0, sum = 0, i, j, vol = function (b) { return b[5] || (x.V && x.V[b[0]]) || 0; };
      for (i = 0; i < A.length - 1; i++) {
        var b = A[i], c = b[4], y = A[i + 1], l5 = Infinity, p5 = Infinity, top = 0, v5 = 0; if (b[2] > H) H = b[2]; sum += vol(b);
        if (i < 9 || !b[6] || y[0] < 600 || y[0] >= to || sum < need || c < .2 || c > 10 || H < x.pc * 1.3 || c > H * .75 || c < H * .6) continue;
        for (j = i - 9; j <= i; j++) { if (j > i - 5) l5 = Math.min(l5, A[j][3]); else p5 = Math.min(p5, A[j][3]); } for (j = i - 5; j < i; j++) v5 += vol(A[j]); for (j = i - 3; j < i; j++) top = Math.max(top, A[j][4]);
        if (l5 < p5 || !(c > top) || !(v5 > 0) || vol(b) < v5 / 5 * 2 || y[0] - b[0] > 3 || y[1] >= c * 1.03) continue;
        if (x.J == null) { list.wait = 1; break; } if (!x.J) break;
        o.push(hold(x.s, A, i + 1, y[1] * (1 + C.in), .07, TP, h.mOut, C)); break;
      }
    });
    return o;
  }
  /* 와이 전략 "음전 버티기" (butter-team 연구/투자대결/와이_전략_1228.md). x.W = 데이장부터의 봉 [분(데이장은 음수), 시, 고, 저, 종, 거래량], 꼬리와 거래량이 있는 그대로 */
  function wai(list, P, d) {
    var C = P.cost, h = E.hours(d, P), o = [];
    list.forEach(function (x) {
      var B = [], pick = 0, top = 0, best = null, i, b, z, y; (x.W || []).forEach(function (b) { if (b[0] < -240 || b[0] >= 390) return; var k = Math.floor(b[0] / 30) * 30, z = B[B.length - 1]; if (!z || z[0] !== k) B.push(z = [k, b[1], b[2], b[3], b[4], 0]); z[2] = Math.max(z[2], b[2]); z[3] = Math.min(z[3], b[3]); z[4] = b[4]; z[5] += b[5]; });
      for (i = 0; i < B.length && !pick; i++) { z = B[i]; if (!best || z[2] > best[2]) best = z; top = Math.max(top, z[4]); if (z[0] >= 240 && z[4] * z[5] >= 500 && z[4] < x.pc && z[2] / z[3] - 1 < .1 && best[2] >= x.pc * 1.3 && best[4] * best[5] >= 1e4 && top >= x.pc * 1.2) pick = best[4] * best[5]; }
      if (!pick) return; for (i = 0; i < x.A.length && !x.A[i][6]; i++); y = x.A[i]; if (!y || y[0] > 575 || y[1] >= x.pc || y[1] < .2 || y[1] > 5) return;
      b = hold(x.s, x.A, i, y[1] * (1 + C.in), 0, [], h.mOut, C); b.pr = pick; o.push(b);
    });
    return o;
  }
  /* 와이 전략 "마쯔가 따라하기" (butter-team 연구/투자대결/와이_전략_1228.md). x.W = 데이장부터의 1분봉
     그의 글: 10~11시 근처에 크게 쏘고 음전, 안 흐르고 10분 이상, 20~30%에서 전량, 저점 깨지면 버림, 본장까지, 들고 자지 않음
     와이가 채운 숫자: 크게 = 그가 산 넷 중 가장 작은 +88% · 쏜 고점은 12:00 전 · 사는 시간 18:00 전 · 정리 01:30(그의 기록이 끊기는 때) · 0.2달러 아래는 밀리는 값을 3%로 */
  function mzz(list, P) {
    var C = P.cost, END = 690, o = [];
    list.forEach(function (x) {
      var W = (x.W || []).filter(function (b) { return b[0] >= -240 && b[0] < 960; }), H = 0, Hm = 0, L = 0, Lm = 0, i, j, b, y, e, t, tp, got, s; if (!(x.pc > 0)) return;
      for (i = 0; i < W.length - 1; i++) {
        b = W[i]; if (b[0] >= 240) return; if (b[2] > H) { H = b[2]; Hm = b[0]; L = 0; } if (!L || b[3] < L) { L = b[3]; Lm = b[0]; }
        y = W[i + 1]; if (Hm > -120 || H < x.pc * 1.88 || b[4] >= x.pc || b[0] - Lm < 10 || y[0] >= 240 || y[1] >= x.pc || y[1] <= L) continue;
        s = y[1] < .2 ? .03 : C.in; e = y[1] * (1 + s); tp = e * 1.2; t = { s: x.s, m: y[0], e: e, stop: L, tp: tp, why: "", m2: y[0], open: false, half: 0, pr: H / x.pc };
        for (j = i + 1; j < W.length && !t.why; j++) { b = W[j]; t.m2 = b[0]; if (b[3] < L) { got = Math.min(b[1], L) * (1 - Math.max(s, C.stop)); t.why = "sl"; } else if (j > i + 1 && b[2] >= tp * 1.001) { got = tp; t.why = "tp"; } else if (b[0] >= END) { got = b[4] * (1 - Math.max(s, C.out)); t.why = "time"; } }
        if (!t.why) { got = W[W.length - 1][4] * (1 - Math.max(s, C.out)); t.why = "time"; t.open = true; } t.ret = got * (1 - C.fee) / (e * (1 + C.fee)) - 1; t.won = Math.round(t.ret * STAKE); o.push(t); return;
      }
    });
    return o;
  }
  /* 산 뒤: 손절(sl = 0이면 없음) → 나눠 팔기 TP [[오른 폭, 몫]] → 정리 시간. 산 봉에서는 손절만 봄 */
  function hold(s, A, i, e, sl, TP, end, C) {
    var t = { s: s, m: A[i][0], e: e, stop: sl ? e * (1 - sl) : 0, tp: e * (1 + (TP[0] || [0])[0]), why: "", m2: 0, open: false, half: 0 }, left = 1, got = 0, n = 0, i0 = i, b;
    for (; i < A.length && left; i++) {
      b = A[i]; t.m2 = b[0]; if (sl && b[3] <= t.stop) { got += Math.min(i === i0 ? e : b[1], t.stop) * (1 - C.stop) * left; left = 0; t.why = "sl"; break; }
      while (i > i0 && n < TP.length && b[2] >= e * (1 + TP[n][0]) * 1.001) { got += e * (1 + TP[n][0]) * TP[n][1]; left -= TP[n][1]; t.half = t.half || b[0]; if (++n === TP.length) { left = 0; t.why = "tp"; } }
      if (left && b[0] >= end) { got += b[4] * (1 - C.out) * left; left = 0; t.why = "time"; }
    }
    if (left) { b = A[A.length - 1]; got += b[4] * (1 - C.out) * left; t.why = "time"; t.open = b[0] < end; }
    t.ret = got * (1 - C.fee) / (e * (1 + C.fee)) - 1; t.won = Math.round(t.ret * STAKE); return t;
  }
  /* 그 밤에 산 것. list: [{s, pc, A}] · 같은 분에 셋이 넘으면 pr이 큰 것부터 */
  function night(list, P, d, M) {
    var on = [], o = [], had = {}; (M.run ? M.run(list, P, d) : list.map(function (x) { var t = play(x.A, x.pc, P, d, M); if (t) t.s = x.s; return t; }).filter(Boolean)).sort(function (a, b) { return a.m - b.m || (b.pr || 0) - (a.pr || 0) || (a.s < b.s ? -1 : 1); }).forEach(function (t) { on = on.filter(function (x) { return x.open || x.m2 > t.m; }); if (on.length >= MAX || had[t.s]) return; had[t.s] = 1; on.push(t); o.push(t); }); return o;
  }
  return { L: L, OLD: OLD, STAKE: STAKE, MAX: MAX, play: play, night: night };
});

/* ═══ 화면 ═══ 오늘 방의 "투자 대결" 칸 */
(function () {
  "use strict";
  if (typeof window === "undefined" || !window.BX || !window.BXM) return;
  var X = window.BX, E = X.E, T = X.T, M = window.BXM, FROM = "2026-12-28", open = "", memo = { k: "" }, WHY = { sl: "손절", tp: "다 팖", tr: "최고에서 내려와 팖", time: "시간 끝" };   // FROM = 대결을 시작한 날, 와이는 그날 10:00 데이장부터, 나머지는 18:00 프리장 뒤. 엑스가 들어와 셋 다 0원부터 다시 (버터 12/24 "공정하지 못하잖아"). 언제 사는지는 저마다의 전략대로. 12/28부터는 와이가 들어오고 ChatGPT 전략이 바뀌어 다시 0원부터 (와이 결정). 12/24 밤 기록은 폰에 그대로 둠
  var GO = M.L.filter(function (m) { return !m.wait; });
  function slim(t) { return { s: t.s, m: t.m, m2: t.m2, e: +t.e.toFixed(4), why: t.why, won: t.won }; }
  function calc(R, d) { var L = R.map(function (r) { var V = {}, W = [], z = E.at(d, 0), m = (X.S.raw[r.s] || {}).m || {}, k, e, n; for (k in m) { e = E.et(+k); if (e.d === d) V[e.m] = m[k].v; n = Math.floor((+k - z) / 6e4); if (n >= -240 && n < 960) W.push([n, m[k].o, m[k].h, m[k].l, m[k].c, m[k].v]); } W.sort(function (a, b) { return a[0] - b[0]; }); return { s: r.s, pc: r.pc, A: r.A, V: V, W: W, J: X.histUp ? X.histUp(r.s, d) : null }; }), o = {}; GO.forEach(function (m) { o[m.id] = M.night(L, X.P, d, m); }); o.wait = L.wait || 0; return o; }
  /* 본장이 끝나면(05:55부터) 적음 (core.js의 채점이 부름). 더 많은 종목이나 더 늦은 봉이 잡혔을 때만 다시. ChatGPT는 애프터에도 들고 있을 수 있음 */
  X.mateSave = function (d, R, full, now) {
    if (d < FROM || full < 3) return; var N = X.get("mates", {}), z = R.reduce(function (a, r) { return Math.max(a, r.lastM || 0); }, 0); if (N[d] && !(full > N[d].cov || full === N[d].cov && (z > N[d].to || N[d].wait))) return; var c = calc(R, d), o = { at: now, cov: full, to: z, by: {} }; if (c.wait) o.wait = 1; if (c.wait && N[d] && N[d].wait && full === N[d].cov && z === N[d].to) return; GO.forEach(function (m) { o.by[m.id] = c[m.id].map(slim); }); N[d] = o; X.set("mates", N);
  };
  function all() {
    var N = X.demo.on ? {} : X.get("mates", {}), use = X.demo.on || T.d >= FROM, k = T.d + "|" + T.m + "|" + X.S.ver, now;
    if (memo.k !== k) memo = { k: k, v: use ? calc(Object.keys(T.by).map(function (s) { return T.by[s]; }).filter(function (r) { return r.A; }), T.d) : {} }; now = memo.v;
    var P = GO.map(function (m) { var L = []; Object.keys(N).sort().forEach(function (d) { if (d >= FROM && (d !== T.d || !T.live)) (N[d].by[m.id] || []).forEach(function (t) { var c = slim(t); c.d = d; L.push(c); }); }); if (T.live || !N[T.d]) (now[m.id] || []).forEach(function (t) { var c = slim(t); c.d = T.d; c.open = t.open && T.live; L.push(c); }); return { m: m, L: L }; });
    P.forEach(function (p) { p.sum = p.L.reduce(function (a, t) { return a + t.won; }, 0); p.tn = p.L.filter(function (t) { return t.d === T.d; }).reduce(function (a, t) { return a + t.won; }, 0); p.on = p.L.filter(function (t) { return t.open; }).length; p.end = p.L.length - p.on; p.win = p.L.filter(function (t) { return !t.open && t.won > 0; }).length; });
    return P.sort(function (a, b) { return b.sum - a.sum; });
  }
  X.mates = all; X.act.mate = function (a) { open = open === a.dataset.id ? "" : a.dataset.id; X.draw(); };
  function trades(p) { return p.L.length ? p.L.slice(-12).reverse().map(function (t) { return '<div class="mt-t"><span><b>' + X.esc(t.s) + "</b> " + X.nite(t.d) + " " + X.mt(t.m, t.d) + " " + X.px(t.e) + " · " + (t.open ? "들고 있음" : WHY[t.why] || "끝") + '</span><b class="' + X.cls(t.won) + '">' + X.won(t.won) + "</b></div>"; }).join("") : '<p class="sub">아직 산 것이 없어요</p>'; }
  X.mateHTML = function () {
    var P = all(), any = P.some(function (p) { return p.L.length; }), h = '<section id="mates"><h2>투자 대결 <small>모두 가상 · 한 번에 10만원씩</small></h2><div class="card">';
    h += P.map(function (p, i) { var on = open === p.m.id, rank = !any ? "–" : 1 + P.filter(function (q) { return q.sum > p.sum; }).length; return '<button class="mt" data-a="mate" data-id="' + p.m.id + '" aria-expanded="' + on + '"><i>' + rank + "</i><span><b>" + p.m.icon + " " + p.m.name + "</b> <small>" + p.m.tag + "</small><em>" + (p.L.length ? "끝난 것 " + p.end + "건 중 " + p.win + "번 이김" + (p.on ? " · 들고 있는 것 " + p.on : "") : "아직 안 샀어요") + '</em></span><span class="mt-w"><b class="' + X.cls(p.sum) + '">' + X.won(p.sum) + "</b><em>" + (T.live ? "오늘 " : "지난밤 ") + X.won(p.tn) + "</em></span></button>" + (on ? '<div class="mt-d"><p class="sub">' + p.m.how + "</p>" + trades(p) + "</div>" : ""); }).join("");
    h += M.L.filter(function (m) { return m.wait; }).map(function (m) { return '<div class="mt w"><i>·</i><span><b>' + m.icon + " " + m.name + "</b><em>전략을 기다리는 중이에요</em></span></div>"; }).join("");
    return h + '<p class="sub m" style="margin-top:10px">셋 다 0원에서 12/28(월)부터 새로 세요. 지난 대결(12/24 밤)은 아이 +37,318원, 엑스 +15,335원, ChatGPT −16,778원이었어요. 사는 시간은 저마다 달라요. 수수료와 밀리는 값을 뺀 돈이에요. 아침 6시 뒤, 그날 밤이 되기 전에 베타를 한 번 열어야 그 밤이 기록돼요.</p></div></section>';
  };
})();
