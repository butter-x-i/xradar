/* 👩‍🏫 차트 튜터 (아이 12/23, 버터 "그래프를 눌렀을 때 … 모든 타점들이 이 종목을 들고 있을 경우를 대비해서 가이드를 줘야 된다" · "아주 빠삭한 가정 교사가 옆에 붙어 있으면서" · "만두보다 빨랐으면")
   목록에 뜬 어떤 종목이든 차트를 열면 그 아래에서 말함. 안 들고 있으면 사요·기다려요·관망해요 중 하나와 살 값(verdict), 들고 있으면 손절·절반 팔 값과 지금 할 일
   지지·저항은 marks.js의 셈을 끝난 5분봉에. 손절 = 처음 잡은 지지 아래 1%에서 1분봉이 끝나면, 절반 = 저항. 시험: butter-team 연구/차트_튜터
   현재가는 열어 둔 차트만 2초마다. 산 값은 한투 보유 또는 직접 넣은 값(이 폰에만 저장). 보기만: 주문·소리·텔레그램·봇은 안 건드림 */
(function (root) {
  "use strict";
  function fm(p) { return !(p > 0) ? "-" : p >= 1 ? "$" + p.toFixed(2) : "$" + p.toFixed(4); }
  function pc(v) { return (v >= 0 ? "+" : "−") + Math.abs(v * 100).toFixed(1) + "%"; }
  /* 지지·저항에서 손절 값 */
  function stopOf(M, px) { return px > 0 ? Math.max(M && M.sup ? M.sup.l * .99 : 0, px * .9) : 0; }
  /* 절반 팔 값: 저항. 너무 멀면 튜터를 켠 때 값의 +20% */
  function halfOf(M, p0) { return Math.min(M && M.res ? M.res.l : 1 / 0, p0 > 0 ? p0 * 1.2 : 1 / 0); }
  /* 들고 있을 때 할 말. o = {px 지금 값, avg 산 값, stop 정해 둔 손절, out 깨진 시각 글자, M 지지·저항, left 이 1분봉이 끝날 때까지 초} */
  function hold(o) {
    var M = o.M, p = o.px, g = p / o.avg - 1, r = halfOf(M, o.p0), wall = !!(M && M.res && M.res.l <= r), up = r / p - 1, dn = o.stop ? o.stop / p - 1 : 0, ns = M && M.sup ? M.sup.l * .99 : 0, k, a, b, nx = "";
    if (o.out) { k = "out"; a = "나와요. 이 판은 끝났어요"; b = o.out + "에 " + fm(o.stop) + "이 깨진 채로 봉이 끝났어요"; nx = p < o.stop ? "미련 두지 말고 현금 들고 다음 바닥을 봐요. 20분 넘게 버티고 돌아서면 바로 말할게요" : "지금은 다시 위예요. 안 팔았으면 손절을 새로 잡고 다시 붙어요"; }
    else if (p <= o.stop) { k = "warn"; a = "깨졌어요. 팔 준비해요"; b = "이 봉이 " + fm(o.stop) + " 아래로 끝나면 다 던져요"; nx = "봉 끝까지 " + o.left + "초"; }
    else if (p >= r) { k = "half"; a = g > 0 ? "여기서 절반 챙겨요" : "줄일 기회예요"; b = g > 0 ? (wall ? fm(r) + "부터 파는 사람이 몰리는 자리예요. " : "20% 올랐어요. ") + "나머지는 " + fm(o.stop) + "까지 태워요" : "본전 기다리다 다시 밀리는 자리예요. 매도벽이 두꺼우면 팔고 나와요"; }
    else if (dn > -.02) { k = "low"; a = "손가락 올려 둬요"; b = fm(o.stop) + "까지 " + pc(dn) + "예요. 깨지면 미련 없이 나와요"; nx = "여기서 더 사는 건 안 해요. 지키는지부터 봐요"; }
    else if (up < .02) { k = "near"; a = "남들보다 먼저 준비해요"; b = fm(r) + "까지 " + pc(up) + "예요. 절반 주문을 미리 걸어 둬요"; }
    else { k = "keep"; a = g > 0 ? "잘 들고 있어요. 더 태워요" : "아직 안 틀렸어요. 버텨요"; b = fm(o.stop) + " 안 깨지면 흔들기로 봐요"; nx = fm(r) + "에 오면 절반 챙겨요"; }
    return { k: k, a: a, b: b, nx: nx, g: g, stop: o.stop, dn: dn, res: r, up: up, raise: !o.out && ns > o.stop * 1.03 && ns < p ? ns : 0 };
  }
  /* 판세 한 줄: 흐름과 가장 최근에 바뀐 것 */
  function scene(M, H, hm) {
    if (!M) return "봉이 더 쌓이면 판세를 말할게요"; var L = [];
    M.T.forEach(function (t) { L.push([t.i, fm(t.p) + (t.up ? "을 넘으며 위로 꺾였어요" : " 아래로 꺾였어요")]); });
    M.P.forEach(function (p) { if (p.up) L.push([p.ci, (p.k === "h" ? "고점이 " : "저점이 ") + (p.up > 0 ? "높아졌어요 " : "낮아졌어요 ") + fm(p.p)]); });
    L.sort(function (a, b) { return b[0] - a[0]; });
    return (M.fl > 0 ? "높아지는 흐름이에요" : M.fl < 0 ? "낮아지는 흐름이에요" : "흐름이 뚜렷하지 않아요") + (L.length && H[L[0][0]] ? ". " + hm(H[L[0][0]].t + 3e5) + " " + L[0][1] : "");
  }
  /* 다시 들어갈 자리 (버터 12/23 "한번 들어갔던 종목은 다시 들어가지 않는다는 거는 말이 안 되는 거야 … 하루에 몇 번이나 바닥에 꽂힐 수도")
     전날보다 30% 넘게 오른 뒤 고점에서 30% 넘게 빠지고, 바닥을 20~90분 지키고, 돌아서는 봉. 한 번이 끝나면(+20% 또는 −10%) 그 뒤에서 다시 찾음. 몇 번이든
     A = 끝난 1분봉 [분, 시, 고, 저, 종]. 돌려줌: R = 오늘 나온 자리들, 그리고 지금 어디까지 왔는지 */
  var RR = { age: 120, cap: 1.03, run: .3, drop: .3, off: .25, near: .15, h0: 20, h1: 90, tp: .2, sl: .1, late: 5 };
  function rounds(A, pc0, from, to) {
    var H = 0, Hm = 0, L = 1 / 0, Lm = 0, R = [], cur = null, i, b, z, c;
    for (i = 0; i < A.length; i++) {
      b = A[i]; z = A[i - 1];
      if (cur) {
        if (cur.e === 0) { if (b[0] - cur.m > 15) { R.pop(); cur = null; } else { cur.e = b[1]; cur.m1 = b[0]; cur.i = i; } }
        if (cur && b[3] <= cur.e * (1 - RR.sl)) { cur.ret = i === cur.i ? -RR.sl : Math.min(-RR.sl, b[1] / cur.e - 1); cur.m2 = b[0]; cur = null; }
        else if (cur && i > cur.i && b[2] >= cur.e * (1 + RR.tp)) { cur.ret = RR.tp; cur.m2 = b[0]; cur = null; }
        c = 1;
      } else c = 0;
      if (b[2] > H) { H = b[2]; Hm = b[0]; L = 1 / 0; } if (b[3] < L) { L = b[3]; Lm = b[0]; }
      if (cur || c || !z || b[0] < from || b[0] >= to || !(pc0 > 0) || H < pc0 * (1 + RR.run) || L > H * (1 - RR.drop)) continue;
      if (b[0] - Lm < RR.h0 || b[0] - Lm >= RR.h1 || !(b[4] > b[1] && b[4] > z[2]) || b[4] > H * (1 - RR.off) || b[4] > L * (1 + RR.near) || b[4] < .05) continue;
      cur = { m: b[0], c: b[4], L: L, H: H, e: 0, i: -1, n: R.length + 1, age: b[0] - Hm }; R.push(cur);
    }
    b = A[A.length - 1]; return { R: R, open: cur, H: H, Hm: Hm, L: L, Lm: Lm, hi: b ? b[2] : 0, pc: pc0, last: b ? b[4] : 0, m: b ? b[0] : 0, run: pc0 > 0 ? H / pc0 - 1 : 0, dep: H > 0 && L < 1 / 0 ? 1 - L / H : 0 };
  }
  /* ── 한마디 ── 사요(buy) · 기다려요(wait) · 관망해요(watch) 셋 중 하나만 (버터 12/24 "정확하게 진입해야 될 타점이 뭔지 … 기다리라는 건지 관망하라는 건지 명확하지 않아")
     기다려요 = 곧 살 수 있는 자리라 살 값을 미리 말함. 관망해요 = 지금은 손대지 않고, 다시 볼 값만 말함. 끝난 1분봉으로만 정해서 그 1분 안에는 말이 안 바뀜
     고점 뒤 2시간이 넘은 첫 자리는 관망: 27밤에서 남는 것이 없었음. 장은 안 가림 (버터 12/24) (butter-team 연구/차트_튜터/진입_한마디)
     v = rounds가 준 것 + {k 장, now 지금 분, to 사는 시간 끝, reg 본장 시작 글자}, t = 분을 시각 글자로, g = 대장판 규칙이 지금 사는 자리 {lim, stop, tp1, tp2, to} */
  function verdict(v, t, g) {
    function o(k, a, b, nx, box) { return { v: k, n: NAME[k], a: a, b: b, nx: nx || "", box: box }; }
    if (v.k === "aft") return OFF(); var w = WARN[v.k] || "";                                        // 버터 12/24 "시간 제한 없이 모든 장이 운영되는 방향으로": 어느 장이든 같은 규칙으로 말하고, 시험이 나빴거나 모르는 장은 그 말을 붙임
    if (g) return o("buy", fm(g.lim) + "에서 연습 중이에요", "손절 " + fm(g.stop) + " · " + fm(g.tp1) + "에 절반, " + fm(g.tp2) + "에 나머지", (g.sc ? g.sc + ". " : w) + t(g.to) + " 지나면 보내요. 쫓아가지 않아요", [["연습 값", fm(g.lim) + "까지", t(g.to) + "까지만"], ["손절", fm(g.stop), pc(g.stop / g.lim - 1)], ["절반 팔기", fm(g.tp1), pc(g.tp1 / g.lim - 1)]]);
    var r = v.R[v.R.length - 1], n = v.R.length, L = v.L, H = v.H, cap = Math.min(L * (1 + RR.near), H * (1 - RR.off)), h = v.now - v.Lm, T = v.hi, see = function (x, l, s) { return [["지금", fm(v.last), ""], [l, x, s || ""], ["고점", fm(H), pc(v.last / H - 1)]]; };
    if (r && r.ret == null) {
      if (v.now - r.m <= RR.late + 1 && v.last > r.L && (r.age <= RR.age || r.n > 1)) { var c = r.c * RR.cap, z = r.m + 1 + RR.late; return o("buy", fm(c) + "에서 연습 중이에요" + (r.n > 1 ? " (오늘 " + r.n + "번째 자리)" : ""), "손절 " + fm(r.c * (1 - RR.sl)) + " · 팔 값 " + fm(r.c * (1 + RR.tp)), w + "바닥 " + fm(r.L) + "를 지키고 돌아섰어요. " + t(z) + " 지나면 보내요. 쫓아가지 않아요", [["연습 값", fm(c) + "까지", t(z) + "까지만"], ["손절", fm(r.c * (1 - RR.sl)), "깨지면 나와요"], ["팔 값", fm(r.c * (1 + RR.tp)), "다 팔아요"]]); }
      if (r.age <= RR.age || r.n > 1) return o("watch", "이번 자리는 지나갔어요. 따라 사지 않아요", t(r.m + 1) + "에 " + fm(r.c) + "에서 나왔던 자리예요", fm((r.e || r.c) * (1 - RR.sl)) + "가 깨지거나 " + fm((r.e || r.c) * (1 + RR.tp)) + "에 닿으면 다음 바닥부터 다시 봐요", see(fm((r.e || r.c) * (1 - RR.sl)), "다시 볼 값", "아래"));
    }
    if (!(v.run >= RR.run)) return o("watch", "아직 덜 올랐어요", "오늘 가장 높이 " + pc(v.run) + "예요. +30%를 넘긴 종목만 노려요", fm(v.pc * (1 + RR.run)) + "를 넘긴 뒤 크게 눌릴 때 봐요", see(fm(v.pc * (1 + RR.run)), "다시 볼 값", "넘으면"));
    if (v.dep < RR.drop) return o("watch", "아직 비싸요. 떨어질 때 받아요", "고점 " + fm(H) + "에서 " + Math.round(v.dep * 100) + "%만 빠졌어요", fm(H * (1 - RR.drop)) + "까지 내려오면 그때부터 바닥을 봐요", see(fm(H * (1 - RR.drop)), "다시 볼 값", "아래"));
    if ((!n && v.now - v.Hm > RR.age || n === 1 && r.ret == null)) return o("watch", "늦은 자리예요. 규칙에서 빼요", "고점이 2시간 넘게 지났어요. 이런 첫 자리는 124번 중 43%만 이겼어요", "고점 " + fm(H) + "을 새로 넘으면 처음부터 다시 봐요", see(fm(H), "다시 볼 값", "넘으면"));
    if (h >= RR.h1) return o("watch", "힘이 빠졌어요. 규칙에서 빼요", "바닥 " + fm(L) + "에서 90분 넘게 못 올라왔어요", fm(L) + "가 깨지고 새 바닥이 생기면 다시 봐요", see(fm(L), "다시 볼 값", "깨지면"));
    if (h < RR.h0) return o("wait", t(v.Lm + RR.h0) + "까지 바닥을 지키는지 봐요", "바닥 " + fm(L) + "를 " + Math.max(0, h) + "분 지켰어요. 20분은 지켜야 연습 신호가 떠요", fm(L) + "가 깨지면 처음부터 다시 세요", [["바닥", fm(L), "안 깨져야 해요"], ["볼 때", t(v.Lm + RR.h0), "부터 봐요"], ["연습 값", fm(cap), "아래에서만"]]);
    if (v.last > cap || T >= cap) return o("wait", fm(cap) + " 아래로 내려오는지 봐요", "바닥 " + fm(L) + "에서 멀어졌어요. 여기서는 신호가 안 떠요", "내려와서 다시 돌아서는 봉이 나와야 해요", [["바닥", fm(L), h + "분 지킴"], ["연습 값", fm(cap), "아래에서만"], ["지금", fm(v.last), pc(cap / v.last - 1) + " 남음"]]);
    return o("wait", "1분봉이 " + fm(T) + " 위로 끝나면 연습 신호", "바닥 " + fm(L) + "를 " + h + "분 지켰어요. 돌아서는 봉 하나만 남았어요", fm(L) + "가 깨지면 신호가 안 떠요", [["연습 값", fm(T) + " 위", "봉이 끝나면"], ["손절", fm(T * (1 - RR.sl)), "깨지면 나와요"], ["팔 값", fm(T * (1 + RR.tp)), "다 팔아요"]]);
  }
  /* 성적 나란히 (버터 12/24 "타점 전면 재검토" 1단계: 사요 → 모의 신호, 애프터는 끔). 만든 밤 = 규칙을 만들 때 쓴 27밤, 새 밤 = 12/21·12/22·12/23. 비용 뺀 숫자: butter-team 자료/아이/보고/타점_매매로그_1224.csv */
  var WARN = { day: "만든 자료 17번 중 35% 이김, 평균 +1.0% · 새 자료 없음. ", pre: "만든 27밤 156번 중 39% 이김, 평균 +0.7% · 새 사흘 밤 9번 중 44%, 평균 +2.3%. ", reg: "만든 27밤 274번 중 55% 이김, 평균 +3.7% · 새 사흘 밤 21번 중 24%, 평균 −3.6%. ", aft: "만든 27밤 125번 중 30% 이김, 평균 −1.6% · 새 사흘 밤 21번 중 14%, 평균 −5.0%" };
  function OFF() { return { v: "watch", n: NAME.watch, a: "애프터는 신호를 껐어요", b: WARN.aft, nx: "여기서 돈이 남는다는 근거가 없어요. 데이장부터 다시 봐요", box: null }; }
  var NAME = { buy: "사지 말고 보기", wait: "볼 값 있음", watch: "관망해요" };
  var ENG = "만든 27밤 102번 중 58% 이김, 평균 +6.4% · 새 사흘 밤 10번 중 30%, 평균 −4.4%";                 // 대장판(확인 바닥) 규칙
  /* 지금 할 일 한 줄 (버터 12/24 "행동가이드를 같이 띄워"). 안 들고 있을 때는 v로, 들고 있을 때는 k로. 신호는 다시 켜는 조건을 채울 때까지 사지 않는 쪽으로만 말함 */
  function todo(c, held) {
    if (held) { if (c.t) return c.t; var s = c.stop > 0 ? fm(c.stop) : "", cut = s ? s + " 아래로 1분봉이 끝나면 전부 팔아요" : "손절 값부터 정해요";
      return c.k === "out" ? (c.px >= c.stop ? "더 사지 않아요. 아직 안 팔았으면 '손절 새로 잡기'를 눌러요" : "남은 주식을 전부 팔아요. 더 사지 않아요") : c.k === "warn" ? "팔 준비를 해요. 이 1분봉이 " + s + " 아래로 끝나면 전부 팔아요" : c.k === "half" ? "매도벽을 보고 정해요. 두꺼우면 팔고 나와요. " + cut : c.k === "low" ? "더 사지 않아요. " + cut : c.k === "near" ? fm(c.res) + "에 팔 주문을 걸어 둬요. " + cut : "그대로 들고 있어요. " + fm(c.res) + "에 오면 매도벽을 보고, " + cut; }
    var B = c.box || [], f = function (r) { var x = B.filter(function (z) { return r.test(z[0]); })[0]; return x ? x[1] : ""; }, t = f(/팔 값|팔기/), l = f(/^손절/);
    return c.v === "buy" ? "사지 마세요. " + (t ? t + "에 " + (l ? "먼저 닿는지, " + l + "가 먼저 깨지는지" : "닿는지") + " 지켜보기만 해요" : "지켜보기만 해요") : c.v === "wait" ? "사지 마세요. " + ((l = f(/^(연습 값|전날 종가|첫 반등|바닥)/)) ? l + "에 닿으면 다시 열어 봐요. 그 전에는 따라 사지 않아요" : "따라 사지 않아요") : "사지 말고 넘겨요. 이미 샀다면 아래 '들고 있어요'를 눌러요";
  }
  var X = { todo: todo, WARN: WARN, ENG: ENG, verdict: verdict, NAME: NAME, rounds: rounds, RR: RR, hold: hold, scene: scene, stopOf: stopOf, halfOf: halfOf, fm: fm, pc: pc }; root.BXGD = X; if (typeof module !== "undefined" && module.exports) module.exports = X;
})(typeof window !== "undefined" ? window : globalThis);

(function () {
  "use strict";
  if (typeof document === "undefined" || !window.BXMK || !window.__bxPick || window.__bxGuide) return;
  var G = BXGD, fm = G.fm, pc = G.pc, KEY = "bx:guide", Q = {}, LV = {}, MN = {}, TAB = {}, OPEN = {}, AG = {}, BACK = {}, at = 0, busy = 0, ST = {};
  try { ST = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  function save() { try { var c = Date.now() - 7 * 864e5; Object.keys(ST).forEach(function (s) { if (!(ST[s].t > c)) delete ST[s]; }); localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
  function hm(t) { var d = new Date(t + 324e5); return String(d.getUTCHours()).padStart(2, "0") + ":" + String(d.getUTCMinutes()).padStart(2, "0"); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function sym(n) { var s = ((n.querySelector(".fsn") || {}).textContent || "").trim(), r = n.closest("[data-s]"); return s || (r ? r.dataset.s : ""); }
  function bars(s) { return ((window.__lcBars && window.__lcBars(s)) || []).filter(function (b) { return b.v || b.o !== b.h || b.h !== b.l || b.l !== b.c; }); }
  /* 끝난 5분봉으로만. 5분에 한 번 다시 셈 */
  function lev(s) {
    var B = bars(s), now = Date.now(); if (!B.length) return null; var k = Math.floor(now / 3e5) + "|" + Math.floor(B.length / 5) + "|" + B[0].t; if (LV[s] && LV[s].k === k) return LV[s];
    var H = [], c = null; B.forEach(function (b) { var t = Math.floor(b.t / 3e5) * 3e5; if (t + 3e5 > now) return; if (!c || c.t !== t) { c = { t: t, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v || 0 }; H.push(c); } else { c.h = Math.max(c.h, b.h); c.l = Math.min(c.l, b.l); c.c = b.c; c.v += b.v || 0; } });
    H = H.slice(-160); return LV[s] = { k: k, H: H, M: BXMK.calc(H) };
  }
  /* 데이장의 전날 종가: 대장 감지(메인)나 대장판(베타)이 쓰는 값과 같은 것 */
  function dayPc(s) { var r = window.BX && BX.T && BX.T.by[s], L = window.BXLD && BXLD.state && BXLD.state().S || [], x = L.filter(function (q) { return q.s === s; })[0]; return r && r.pc > 0 ? r.pc : x && x.pc > 0 ? x.pc : 0; }
  function dress(v, z, n) { var E = window.BXE; v.k = z.k; v.day = z.day; v.now = E.mOf(n, z); v.to = E.close(z.day) - 30; v.reg = E.hm(E.at(z.day, 570)); return v; }
  /* 오늘 나온 자리. 거래일 = 데이장 끝(동부 04:00)부터. 전날 종가는 레이더, 없으면 차트 자료 */
  function again(s) {
    var E = window.BXE, B = window.__lcBars && window.__lcBars(s), n = Date.now(), z = E && E.zone(n); if (!z || !E.span(z)) return null; B = B || []; var k = Math.floor(n / 6e4) + "|" + B.length + "|" + (B.length ? "" : price(s)); if (AG[s] && AG[s].k === k) return AG[s].v;
    var it = ((window.__xD && window.__xD.items) || []).filter(function (x) { return x.s === s; })[0], day = z.k === "day", pc0 = day && dayPc(s) || (it && it.pc > 0 ? +it.pc : +B.pc || 0), W = E.span(z), A = E[day ? "dayBars" : "bars"](bars(s).filter(function (b) { return b.t + 6e4 <= n; }), z.day), v, lp = B.length ? B[B.length - 1].c : price(s); if (!A.length && lp > 0) A = [[E.mOf(n, z) - 1, lp, lp, lp, lp, 0, 0, 0, lp]]; if (!(pc0 > 0)) pc0 = lp; v = A.length && pc0 > 0 ? G.rounds(A, pc0, W[0], W[1]) : null; if (v) { dress(v, z, n); v.A = A; }
    AG[s] = { k: k, v: v }; return v;
  }
  /* 지금 할 한마디. 베타의 투매판·바닥판·5🧡판은 그 판의 규칙이 말함(__bxCall). "모의 신호"는 한 번 나오면 그 시간이 끝나거나 바닥이 깨질 때까지 그대로 (봉이 다시 받아지며 조금 달라져도 말이 안 흔들리게) */
  var SG = {};
  function call(s) { var c = call0(s); if (c) c.todo = G.todo(c); return c; }
  function call0(s) {
    var c = window.__bxCall && window.__bxCall(s), E = window.BXE, v, z, pt, g = null, q, m; if (c) return c; if (!E) return null; v = again(s); z = E.zone(Date.now());
    if (!v) { var lb = bars(s), lp = lb.length ? lb[lb.length - 1].c : price(s); return window.BXMZ && lp > 0 ? BXMZ.next(lp, z.k === "off" ? "이 값을 " + (window.BXLD ? BXLD.et(z.end).d.slice(5).replace("-", "/") + " " : "") + E.hm(z.end) + " 데이장부터 바로 볼 수 있어요" : "") : null; }
    m = E.mOf(Date.now(), z); pt = window.__bxPick.points(s); if (pt && pt.sig) g = { m: pt.sig.m, lim: pt.sig.lim, stop: pt.sig.p.stop, tp1: pt.sig.p.tp1, tp2: pt.sig.p.tp2, to: pt.sig.m + 6, sc: G.ENG };
    var sp = !g && window.BXSP && BXSP.now && BXSP.now(s); if (sp && m <= sp.sig + 6 && v.last > sp.stop) g = { m: sp.sig, lim: sp.lim, stop: sp.stop, tp1: sp.tp1, tp2: sp.e + (sp.tp1 - sp.e) * 1.5, to: sp.sig + 6, sc: BXSP.REC[sp.z] };   // 🎯 대장 살 자리(모든 장)와 같은 말을 하게
    var pp = pt && pt.live && pt.t && pt.t.open ? pt.t : null, hm_ = function (x) { return E.hm(E.at(v.day, x)); }; if (!g && pp && m <= pp.sig + 6 && v.last > pp.stop) g = { m: pp.sig, lim: pp.lim, stop: pp.stop, tp1: pp.tp1, tp2: pp.tp2, to: pp.sig + 6, sc: G.ENG };
    /* 마쯔가 방식으로 말함 (버터 12/24). 베타에서 그 판의 규칙이 신호를 냈을 때(g)만 그 판의 말. 🎯 대장 살 자리는 다른 규칙이라 한 줄로만 알림 */
    if (window.BXMZ && !(g && window.__bxCall)) { c = BXMZ.say({ A: v.A, pc: v.pc, k: v.k, now: m, c: E.close(v.day), t: hm_ }); if (g && c.v !== "buy") c.past = (c.past ? c.past + " · " : "") + "🎯 대장 규칙은 " + fm(g.lim) + "까지 연습 신호 중"; return c; }
    c = G.verdict(v, hm_, g);
    /* 대장판 규칙이 산 자리가 아직 진행 중이면 따라 사지 않음. 그 사이 새 자리가 나오면 그 말이 먼저 */
    if (pp && !g && c.v !== "buy" && v.k !== "aft") c = { v: "watch", n: G.NAME.watch, a: "이번 자리는 지나갔어요. 따라 사지 않아요", b: hm_(pp.sig + 1) + "에 " + fm(pp.e) + "에서 나왔던 자리예요", nx: fm(pp.stop) + "가 깨지면 다음 바닥부터 다시 봐요", box: [["지금", fm(v.last), ""], ["다시 볼 값", fm(pp.stop), "아래"], ["고점", fm(v.H), pc(v.last / v.H - 1)]] }; c.past = past(v); q = SG[s];
    if (q && q.day === v.day && m <= q.to && v.last > q.L) { q.c.past = c.past; return q.c; } if (c.v === "buy") { var r = v.R[v.R.length - 1]; SG[s] = { day: v.day, to: g ? g.to : r.m + 1 + G.RR.late, L: g ? g.stop : r.L, c: c }; } return c;
  }
  function past(v) { var E = window.BXE; return v.R.length ? "오늘 나온 자리: " + v.R.slice(-3).map(function (q) { return E.hm(E.at(v.day, q.m + 1)) + " " + fm(q.e || q.c) + (q.ret == null ? " 진행 중" : q.ret > 0 ? " +20%" : " 손절"); }).join(", ") : ""; }
  function price(s) { var B = bars(s), b = B[B.length - 1], q = Q[s]; return q && Date.now() - q.t < 2e4 ? q.p : b ? b.c : 0; }
  function held(s) { var i = ((window.__xD && window.__xD.items) || []).filter(function (x) { return x.s === s; })[0]; return i && i.hold && i.hold.avg > 0 ? +i.hold.avg : 0; }
  /* 내가 적은 보유(own.js)와 같은 기록을 씀. 거기서 팔았다고 적으면 여기서도 끝 */
  function mine(s) { return window.BXOW ? BXOW.avg(s) : 0; }
  function avgOf(s) { return held(s) || mine(s) || (ST[s] && !ST[s].own && ST[s].avg) || 0; }
  function state(s, avg, px) {
    var o = ST[s], L = lev(s), n = Date.now(), v; if (!o || o.avg !== avg) { o = ST[s] = { avg: avg, t: n, stop: 0, out: 0, p0: px, log: [], own: mine(s) > 0 ? 1 : 0 }; save(); }
    if (!o.stop && L && (v = G.stopOf(L.M, px)) > 0 && v < px) { o.stop = v; o.p0 = px; o.t0 = n; save(); }
    /* 1분봉이 손절 값 아래에서 끝났나: 차트의 봉, 봉이 없는 때는 여기서 본 마지막 값 */
    if (o.stop && !o.out) { bars(s).some(function (b) { if (b.t >= o.t0 && b.t + 6e4 <= n && b.c <= o.stop) { o.out = b.t + 6e4; return true; } return false; }); var m = MN[s]; if (!o.out && m && m.end && m.end.t >= o.t0 && m.end.p <= o.stop) o.out = m.end.t + 6e4; if (o.out) save(); }
    return o;
  }
  function say(s) {
    var avg = avgOf(s), px = price(s), L = lev(s), n = Date.now(); if (!(avg > 0) || !(px > 0)) return null;
    var o = state(s, avg, px), c = G.hold({ px: px, avg: avg, stop: o.stop, p0: o.p0, out: o.out ? hm(o.out) : "", M: L && L.M, left: 60 - Math.floor(n / 1e3) % 60 }), z = o.log[o.log.length - 1];
    if (window.BXMZ) { var h9 = window.BXE && BXE.zone(n), u; if (!(o.hi >= c.g)) { o.hi = c.g; save(); } u = c.k === "out" || c.k === "warn" ? null : BXMZ.own({ g: c.g, hi: o.hi, pre: !!h9 && h9.k === "pre", ds: !!h9 && h9.k === "day", day: (n - o.t) / 864e5, red: !!(h9 && h9.k === "day" && avg < dayPc(s)) }); if (u) { c.k = u.k; c.t = u.t; c.a = u.a; c.b = u.b; c.nx = "오르는 중에는 더 사지 않아요"; } else if (c.k === "half" && c.g > 0) { c.a = "파는 사람이 몰리는 자리예요"; c.b = fm(c.res) + "부터예요. 매도벽이 두꺼우면 마쯔가는 조금 먹고도 나왔어요"; c.t = "매도벽을 보고 정해요. 두꺼우면 팔고 나오고, 뚫으면 20~30%까지 봐요"; } else { c.b = c.b.replace("절반 주문을", "팔 주문을"); c.nx = c.k !== "keep" ? c.nx : c.g > 0 ? "20~30%에서 전부 팔아요. 오르는 중에는 더 사지 않아요" : c.nx.replace("절반 챙겨요", "매도벽을 봐요"); } }
    if (!z || z[1] !== c.a) { o.log = o.log.concat([[n, c.a]]).slice(-6); save(); } c.o = o; c.px = px; c.todo = G.todo(c, 1); return c;
  }
  var css = document.createElement("style");
  css.textContent = ".bx-gd{margin:8px 0 4px;background:#13233D;border:1px solid #2B3D5C;border-radius:12px;padding:10px 12px;font:14px/1.45 -apple-system,'Noto Sans KR',Roboto,sans-serif;color:#E8EEF8}.bx-gd .tb{display:flex;gap:6px;margin-bottom:8px}.bx-gd button{min-height:44px;border:1px solid #3B4C69;background:#0B1628;color:#C9D3E3;border-radius:10px;padding:0 10px;font:700 13px/1.2 inherit;font-family:inherit}.bx-gd .tb button{flex:1}.bx-gd .tb button.on{border-color:#F5C451;color:#F5C451}" +
    ".bx-gd .a{display:block;font-size:17px}.bx-gd .a.out,.bx-gd .a.warn,.bx-gd .a.low{color:#6CA6FF}.bxv{display:inline-block;border-radius:9px;padding:3px 12px;font-size:17px;font-weight:800;line-height:1.5}.bxv.buy{background:#F5C451;color:#0B1628}.bxv.wait{background:#0B1628;color:#F5C451;box-shadow:inset 0 0 0 1.5px #F5C451}.bxv.watch{background:#2B3D5C;color:#E8EEF8}.bx-gd .bxv{margin-bottom:5px}.bx-gd .a{min-height:1.45em}.xlc:not(.xlc-fs) .bx-gd .tp p,.bx-gd .nx{min-height:2.9em}.xlc-fs .bx-gd .bxv{float:left;margin:0 8px 0 0;font-size:14px;padding:1px 9px}.bx-gd .a.half,.bx-gd .a.near{color:#FF6B6B}.bx-gd p{margin:2px 0 0;color:#C9D3E3}.bx-gd .kv{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin:8px 0}.bx-gd .kv div{background:#0B1628;border-radius:9px;padding:6px 8px;min-width:0}.bx-gd small{display:block;font-size:12px;color:#A9B5C9}.bx-gd .kv b{font-size:14px;font-variant-numeric:tabular-nums;white-space:nowrap}" +
    ".bx-gd .bk{margin:0 0 8px;padding:8px 10px;border-radius:10px;background:#0B1628;color:#8FE3BF;font-size:14px}.bx-gd .bk button{margin-left:4px}.bx-gd p.do{margin:6px 0;padding:7px 10px;border-left:4px solid #F5C451;background:#0B1628;border-radius:0 8px 8px 0;font-size:15px;color:#fff}.bx-gd p.do b{color:#F5C451}.xlc-fs .bx-gd:not(.op) p.do{white-space:normal;margin:3px 0;padding:4px 8px}.bx-gd .pk small b{display:inline;font-size:14px;color:#F5C451}" +
    ".bx-gd .in{display:flex;gap:6px;margin-top:8px}.bx-gd input{flex:1;min-width:0;height:44px;border-radius:10px;border:1px solid #3B4C69;background:#0B1628;color:#fff;font-size:16px;padding:0 10px}.bx-gd .bt{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}.bx-gd .pk b,.bx-gd .pk small{display:block}.bx-gd .pk small{color:#C9D3E3;font-size:14px}.bx-gd .pk b{font-size:17px}.bx-gd .sc{margin-top:6px;font-size:13px;color:#A9B5C9}" +
    ".xlc-fs .bx-gd{margin:3px 0;padding:6px 10px;max-height:46vh;overflow-y:auto;flex:none}.xlc-fs .bx-gd:not(.op) .more{display:none}.xlc-fs .bx-gd .tp{display:flex;align-items:center;gap:8px}.xlc-fs .bx-gd .tp>div{flex:1;min-width:0}.xlc-fs .bx-gd .a,.xlc-fs .bx-gd .pk b{font-size:15px}.xlc-fs .bx-gd:not(.op) p,.xlc-fs .bx-gd:not(.op) .pk small{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.xlc-fs .bx-gd:not(.op) .pk small~small{display:none}.bx-gd .mo{display:none}.xlc-fs .bx-gd .mo{display:block;flex:none}";
  document.head.appendChild(css);
  function doLine(t) { return t ? '<p class="do"><b>지금 할 일</b> ' + t + "</p>" : ""; }
  function box(t, v, sub) { return "<div><small>" + t + "</small><b>" + v + "</b><small>" + sub + "</small></div>"; }
  function html(s) {
    var avg = avgOf(s), my = held(s), tab = TAB[s] || (avg ? "h" : "n"), L = lev(s), M = L && L.M, px = price(s), top, more = "", c = null;
    if (tab === "h" && avg) {
      c = say(s); if (!c) return "";
      top = '<b class="a ' + c.k + '">' + c.a + "</b>" + doLine(c.todo) + "<p>" + c.b + "</p>";
      var rh = c.o.out ? call(s) : null; more = (c.nx ? "<p>" + c.nx + "</p>" : "") + (rh ? '<p><b>다시 들어간다면</b> ' + rh.n + " · " + rh.a + "</p>" : "") + '<div class="kv">' + box("산 값", fm(avg), pc(c.g)) + box("손절", fm(c.stop), c.stop ? pc(c.dn) : "아직 없음") + box("팔 값", fm(c.res), c.up > 0 ? pc(c.up) : "지금") + "</div>" +
        (c.o.log.length > 1 ? '<p class="sc">' + c.o.log.slice(-3).map(function (z) { return hm(z[0]) + " " + z[1]; }).join(" → ") + "</p>" : "") +
        '<div class="bt">' + (c.raise ? '<button type="button" data-g="raise">손절을 ' + fm(c.raise) + "로 올리기</button>" : "") + (c.o.out ? '<button type="button" data-g="new">손절 새로 잡기</button>' : "") + (my ? "" : '<button type="button" data-g="sold">다 팔았어요</button>') + "</div>";
    } else if (tab === "h") {
      top = '<b class="a">얼마에 샀어요?</b><p>산 값을 넣으면 손절과 팔 값을 이어서 말할게요</p>'; more = '<div class="in"><input inputmode="decimal" aria-label="산 값" placeholder="' + (px ? px.toFixed(px < 1 ? 4 : 2) : "산 값") + '"><button type="button" data-g="buy">시작</button></div>';
    } else {
      var re = call(s), sp = M && M.sup, rs = M && M.res, side = function (n, q, v) { return n + " " + (q ? fm(v) + (px > 0 ? " (" + pc(v / px - 1) + ")" : "") : "안 보임"); };
      top = re ? '<span class="bxv ' + re.v + '">' + re.n + '</span><b class="a">' + re.a + "</b>" + doLine(re.todo) + "<p>" + re.b + "</p>" : '<span class="bxv watch">관망해요</span><b class="a">시세를 못 받았어요. 사지 않아요</b><p>로빈후드에 이 종목 값이 없어요. 종목을 다시 눌러 보세요</p>';
      more = (re && re.box ? '<div class="kv">' + re.box.map(function (z) { return box(z[0], z[1], z[2]); }).join("") + "</div>" : "") + (re && re.nx ? '<p class="nx">' + re.nx + "</p>" : "") + (re && re.past ? '<p class="sc">' + re.past + "</p>" : "") + '<p class="sc">' + side("큰 지지", sp, sp && sp.h) + " · " + side("큰 저항", rs, rs && rs.l) + "</p>";
    }
    more += '<p class="sc">판세 · ' + G.scene(M, L ? L.H : [], hm) + "</p>" + (tab === "h" && avg ? '<p class="sc">손절은 더 벌려는 게 아니라 크게 안 다치려는 값이에요. 27밤에서 나쁜 열에 하나가 본장 −12%에서 −11%, 프리 −28%에서 −12%로 줄었어요</p>' : "");
    if (BACK[s] && Date.now() - BACK[s].t < 15e3) top = '<div class="bk">안 들고 있는 것으로 적었어요. 보유와 알림에서 뺐어요 <button type="button" data-g="undo">되돌리기</button></div>' + top;
    return '<div class="tp"><div>' + top + '</div><button type="button" class="mo" data-g="mo">' + (OPEN[s] ? "접기" : "더 보기") + '</button></div><div class="more">' + more + '<div class="tb" style="margin:10px 0 0"><button type="button" data-g="n" class="' + (tab === "n" ? "on" : "") + '">안 들고 있어요</button><button type="button" data-g="h" class="' + (tab === "h" ? "on" : "") + '">들고 있어요</button></div></div>';
  }
  function act(n, s, k) {
    if (k === "n" && avgOf(s) > 0 && window.BXOW && BXOW.no) { BACK[s] = { t: Date.now(), g: ST[s], u: BXOW.no(s) }; delete ST[s]; save(); }                       // 12/29 버터: 표시만 바뀌고 보유에 계속 뜨던 것
    if (k === "undo" && BACK[s]) { BXOW.yes(BACK[s].u); if (BACK[s].g) ST[s] = BACK[s].g; delete BACK[s]; TAB[s] = "h"; save(); }
    if (k === "n" || k === "h") TAB[s] = k; if (k === "mo") OPEN[s] = !OPEN[s];
    if (k === "buy") { var v = parseFloat(((n.querySelector("input") || {}).value || "").replace(/[^0-9.]/g, "")), p = price(s); if (!(v > 0) || p > 0 && (v > p * 20 || v < p / 20)) { var w = n.querySelector("p"); if (w) w.textContent = "산 값을 숫자로 다시 넣어 주세요"; return; } ST[s] = null; delete ST[s]; if (window.BXOW && BXOW.buy(s, v)) v = mine(s) || v; ST[s] = { avg: v, t: Date.now(), stop: 0, out: 0, log: [], own: window.BXOW ? 1 : 0 }; save(); if (document.activeElement) document.activeElement.blur(); }
    if (k === "sold") { if (mine(s)) BXOW.sell(s, price(s)); delete ST[s]; TAB[s] = "n"; save(); }
    if (k === "new" && ST[s]) { ST[s].stop = 0; ST[s].out = 0; save(); }
    if (k === "raise" && ST[s]) { var c = say(s); if (c && c.raise) { ST[s].stop = c.raise; ST[s].t0 = Date.now(); save(); } }
    n.__h = ""; tick(); dispatchEvent(new Event("resize"));
  }
  function charts() { return [].filter.call(document.querySelectorAll(".xlc"), function (n) { return n.offsetWidth && n.querySelector(".bx-in") && sym(n); }); }
  function tick() {
    if (document.hidden) return; var L = charts(); poll(L.map(sym));
    L.forEach(function (n) {
      var s = sym(n), g = n.querySelector(".bx-gd"); if (!bars(s).length) return;
      if (!g) { g = document.createElement("div"); g.className = "bx-gd"; g.setAttribute("role", "region"); g.setAttribute("aria-label", s + " 튜터"); g.addEventListener("click", function (e) { e.stopPropagation(); var b = e.target.closest("[data-g]"); if (b) { e.preventDefault(); act(g, sym(n), b.dataset.g); } }); ["touchstart", "touchmove", "pointerdown", "wheel"].forEach(function (k) { g.addEventListener(k, function (e) { e.stopPropagation(); }, { passive: true }); }); n.insertBefore(g, n.querySelector(".bx-mks") || n.querySelector(".lg")); }
      if (g.contains(document.activeElement) && document.activeElement.tagName === "INPUT") return; g.classList.toggle("op", !!OPEN[s]); var h = html(s); if (h && g.__h !== h) { g.innerHTML = h; g.__h = h; if (window.__bxSaid) window.__bxSaid(s); }
    });
  }
  /* 열어 둔 차트의 현재가만 2초마다 */
  function poll(L) {
    var n = Date.now(), A = window.BXAC; if (!L.length || !A || !A.ask || n - at < 2e3 || busy && n - at < 1e4) return; at = n; busy = 1;
    var reg = !!window.BXLD && BXLD.night(n).k === "reg";
    A.ask("req", ["https://api.robinhood.com/marketdata/quotes/?bounds=24_5&symbols=" + L.filter(function (s, i) { return L.indexOf(s) === i; }).slice(0, 10).join(",")], function (d) {
      busy = 0; ((d && d.results) || []).forEach(function (q) { var p = q && q.symbol ? (reg ? +q.last_trade_price : +q.last_non_reg_trade_price || +q.last_extended_hours_trade_price || +q.last_trade_price) : 0, t = Date.now(), k = Math.floor(t / 6e4) * 6e4, m; if (!(p > 0)) return; m = MN[q.symbol]; if (!m || m.t !== k) m = MN[q.symbol] = { t: k, p: p, end: m ? { t: m.t, p: m.p } : null }; m.p = p; Q[q.symbol] = { p: p, t: t }; });
    });
  }
  /* 📐 상자의 "지금"도 같은 한마디로 */
  window.__bxPick.status = function (s) { var c = call(s); return c ? "<b>" + c.n + " · " + c.a + "</b>" + (c.todo ? "<small><b>지금 할 일</b> " + c.todo + "</small>" : "") + "<small>" + c.b + "</small>" + (c.nx ? "<small>" + c.nx + "</small>" : "") : "<b>시세를 못 받았어요. 사지 않아요</b>"; };
  /* 차트에도 산 값, 손절, 절반 팔기를 그음 */
  var P0 = window.__bxPick.draw; window.__bxPick.draw = function (g, s, q) {
    var r = P0.apply(this, arguments); try {
      var avg = avgOf(s), o = ST[s]; if (avg > 0 && TAB[s] !== "n" && o) { var L = lev(s), M = L && L.M; g.save(); [[avg, "산 값", "#F5C451"], [o.stop, "손절", "#6CA6FF"], [G.halfOf(M, o.p0), "팔 값", "#FF6B6B"]].forEach(function (z) { if (!(z[0] > q.lo && z[0] < q.hi)) return; var y = q.Y(z[0]); g.strokeStyle = z[2]; g.lineWidth = 1.6; g.setLineDash([6, 3]); g.beginPath(); g.moveTo(0, y); g.lineTo(q.W - q.R, y); g.stroke(); q.tag(y, z[1] + " " + fm(z[0]), z[2]); }); g.restore(); }
    } catch (e) { window.__bxGuideErr = e.message; } return r;
  };
  window.__bxGuide = { say: say, call: call, dress: dress, tick: tick, st: function () { return ST; }, lev: lev, again: again }; setInterval(tick, 500); tick();
})();
