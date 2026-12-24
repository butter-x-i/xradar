/* BiX 베타 · 튜터 (엑스 12/22, 버터 "옆에서 빠르게 읽어 주고 매도와 매수 제안… 타점이 다 찍혀야")
   AI가 아니라 조건표예요. 조건이 맞는 순간 정해 둔 말을 해요. 그래서 기다림이 없고, 같은 장면이면 늘 같은 말을 해요.
   앱, 지난 밤 시험, 봇 조각 시험이 이 파일 하나를 같이 써요. 화면은 여기서 그리지 않아요.
   읽는 순서: 까닭 글 → walk(준비를 찾기) → calls(그 밤에 한 말 모두) → say(지금 할 말) → top(가장 급한 것부터) → voice(소리로 할 말) */
(function (g, f) { if (typeof module === "object" && module.exports) module.exports = f(require("./engine.js")); else g.BXT = f(g.BXE); })(typeof self !== "undefined" ? self : this, function (E) {
  "use strict";
  var SOON = 10, JUST = 3, SHOW = 26;                             // 사는 시간 몇 분 전부터 말할지 · 막 일어난 일을 몇 분 동안 크게 말할지 · 이만큼 급해야 첫 화면에 나옴
  var WHY = { pre: "본장 전에 이미 무너졌어요", old: "고점이 2시간 넘게 지났어요", amt: "거래가 아직 적어요", still: "본장에서 크게 안 움직였어요", cheap: "값이 $0.2보다 싸요", dear: "값이 $5를 넘어요", early: "아직 사는 시간이 아니에요", late: "사는 시간이 끝났어요" };
  var SKIP = { night: "오늘 밤 손실 한도에 걸려서", open: "이미 두 종목을 들고 있어서", qty: "한 건 한도로 1주도 못 사서" };
  var NAME = { ready: "준비", buy: "모의 사기", half: "절반 팔기", all: "다 팔기", stop: "손절", time: "정리", me: "직접 팔기", skip: "건너뜀" };
  function px(v) { return !(v > 0) ? "-" : "$" + (v < 1 ? v.toFixed(4) : v.toFixed(2)); }
  function pc(v) { return Math.round(Math.abs(v) * 100) + "%"; }
  function pct(v) { return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v * 100).toFixed(Math.abs(v) < .0995 ? 1 : 0) + "%"; }
  function num(v) { return Math.round(v || 0).toLocaleString("ko-KR"); }
  function hard(k) { return k.block.filter(function (b) { return b !== "early" && b !== "late"; }); }

  /* 봉을 하나씩 따라가며 '준비'(30% 눌림, 막힌 까닭 없음)를 처음 만난 때를 적음. 고점이 새로 생기면 다시 셈
     walk(A, pc, P, d) → {st, sig, ready: [{m, H, Hm, L, px}]} */
  function walk(A, pc0, P, d) {
    var h = E.hours(d, P), st = E.start(pc0, P), sig = null, R = [], seen = -1, i, g;
    for (i = 0; i < A.length; i++) {
      g = E.push(st, A[i], h); if (g) sig = g;
      if (st.k.step >= 2 && st.Hm !== seen && A[i][0] >= h.mFrom - SOON && A[i][0] < h.mTo && !hard(st.k).length) { seen = st.Hm; R.push({ m: A[i][0], H: st.H, Hm: st.Hm, L: st.L, px: A[i][4] }); }
    }
    return { st: st, sig: sig, ready: R };
  }

  /* 한 종목의 하룻밤에 튜터가 하는 말을 시간 순서로. t = 가상 장부의 매매(없으면 null), own = 내가 누른 매매
     k: ready 준비 · buy 사기 · half 절반 팔기 · all 다 팔기 · stop 손절 · time 정리 · me 직접 팔기 · skip 건너뜀 */
  function calls(R, t, own) {
    var o = [], half = false, one = t && t.q === 1;
    function add(c) { c.at = c.k === "buy" ? t.m : c.k === "ready" || c.k === "skip" ? c.m + 1 : c.m;          // at = 화면에 적을 시각. 준비와 건너뜀은 봉이 끝나야 알 수 있어 1분 뒤
      c.name = c.k === "all" && c.half ? "나머지 팔기" : NAME[c.k]; if (own) c.own = 1; o.push(c); }
    R.forEach(function (r) { if (!t || r.m <= t.sig) add({ k: "ready", m: r.m, px: r.px, H: r.H, off: 1 - r.L / r.H }); });
    if (!t) return o;
    if (t.skip) { add({ k: "skip", m: t.sig, px: t.e, why: t.skip }); return o; }
    add({ k: "buy", m: own ? t.m : t.sig, px: t.e, stop: t.stop, tp1: t.tp1, tp2: t.tp2, lim: t.lim, q: t.q });
    legs(t, own).forEach(function (l) {
      if (one && half) return;                                                                            // 1주만 샀으면 1차에서 다 팔아 더 할 일이 없음
      if (l[2] === "tp1") { half = true; add({ k: one ? "all" : "half", m: l[1], px: l[0], g: l[0] / t.e - 1 }); }
      else add({ k: l[2] === "sl" ? "stop" : l[2] === "tp" ? "all" : l[2] === "me" ? "me" : "time", m: l[1], px: l[0], g: l[0] / t.e - 1, half: half });
    });
    return o;
  }
  /* 정말로 판 것만. 가상 장부는 들고 있는 동안 맨 끝에 '지금 값'을 한 줄 더 적어 두므로 뺌 */
  function legs(t, own) { var L = t.legs || []; if (t.re) L = L.filter(function (l) { return l[2] !== "tp1"; }); return !own && t.open ? L.slice(0, -1) : L; }

  /* ── 지금 할 말 ── x = {s, r(BX.run), g(살 자리), t(가상 장부), own(내가 누른 매매), v(지금 값), m(지금 분), h(시간표), d(날짜), P}
     → {k, u(급한 정도), s, a(할 일), b(얼마에 몇 주), nx(그다음), why[까닭], own, id} */
  function say(x) {
    var own = x.own && !gone(x.own, 1) ? x.own : null;
    if (own) return held(x, own, 1);
    if (x.own && fresh(x, x.own, 1)) return held(x, x.own, 1);
    if (x.g && !x.g.why) return buy(x);
    if (x.t && !x.t.skip) return held(x, x.t, 0);
    if (x.g) return mk(x, SHOW, "no", "이번엔 빼요", x.g.why, "없는 자리는 만들지 않아요. 다음 자리를 기다려요", ["연습 신호의 모양은 나왔지만 이 까닭 때문에 넘겨요"], x.g.r ? x.g.r.now.m : 0);
    if (x.off) return mk(x, 1, "out", "신호를 껐어요", x.off);                                              // 애프터 (버터 12/24 1단계)
    return stage(x);
  }
  function mk(x, u, k, a, b, nx, why, id) { return { k: k, u: u, s: x.s, a: a, b: b, nx: nx || "", why: why || [], own: false, id: id || 0 }; }
  function gone(t, own) { return (own ? !!t.done : !t.open) || t.q === 1 && legs(t, own).some(function (l) { return l[2] === "tp1"; }); }
  function fresh(x, t, own) { var L = legs(t, own), l = L[L.length - 1]; return !!l && x.m - l[1] <= JUST; }
  function mult(t, p) { return Math.round((p - t.e) / (t.e - t.stop) * 2) / 2; }                         // 판마다 1차·2차가 달라서 셈 (대장판은 늘 2배·3배)
  function hm(x, m) { return E.hm(E.at(x.d, m)); }

  /* ── 이어 보기 ── 산 뒤 지금 어느 구간인지, 거기서 무엇을 볼지 (버터 12/23 "연속된 릴레이 … 판단을 계속해서 팔로우업"). 파는 값과 때는 바꾸지 않아요
     횟수는 대장판 규칙 27밤 67번 (butter-team 연구/대장판_이어보기). 그래서 대장이고 1차·2차가 2배·3배인 매매에만 적어요 */
  var RELEG = ["손절 쪽", "산 값 아래", "산 값 위", "팔 값 가까이"], LEG = ["손절 쪽", "산 값 아래", "산 값 위", "1차 가까이", "절반 판 뒤"], REC = [[33, 13], [64, 36], [59, 38], [31, 29], [20, 12]];
  function leg(t, v, half) { return half ? 4 : v < t.e - (t.e - t.stop) / 2 ? 0 : v < t.e ? 1 : v < t.e + (t.tp1 - t.e) / 2 ? 2 : 3; }
  function relay(x, t, v, half, own) {
    var z = leg(t, v, half), h1 = 1e9, path = [{ m: t.m, n: "샀어요" }], last = -1, dip = false, rec = !t.bd && !!(x.r.led || t.led) && mult(t, t.tp1) === 2 && mult(t, t.tp2) === 3, C = REC[z];
    legs(t, own).forEach(function (l) { if (l[2] === "tp1") h1 = l[1]; });
    x.r.A.forEach(function (b) { if (b[0] <= t.m || b[0] >= x.m) return; var k = leg(t, b[4], b[0] >= h1); if (k === 0) dip = true; if (k !== last) { path.push({ m: b[0] + 1, n: LEG[k] }); last = k; } });
    if (z !== last) path.push({ m: x.m, n: LEG[z] });
    var see = [
      "더 사지 않아요. " + px(t.e) + " 위로 돌아오는지 봐요",
      "아직 흔한 흔들림이에요. " + px(t.e - (t.e - t.stop) / 2) + " 아래로 가면 약해진 거예요",
      dip ? "손절 쪽까지 갔다가 돌아왔어요. " + px(t.e) + "을 지키는지 봐요" : px(t.e + (t.tp1 - t.e) / 2) + "을 넘으면 1차가 가까워요",
      px(t.tp1) + "까지 " + pct(t.tp1 / v - 1) + " 남았어요. 1차에서 팔 준비를 해요",
      px(t.tp2) + "까지 " + pct(t.tp2 / v - 1) + " 남았어요"][z];
    if (t.re) { if (z === 2 && !dip) see = px(t.e + (t.tp1 - t.e) / 2) + "을 넘으면 팔 값이 가까워요"; if (z === 3) see = px(t.tp2) + "까지 " + pct(t.tp2 / v - 1) + " 남았어요. 거기서 다 팔 준비를 해요"; path.forEach(function (q) { if (q.n === LEG[3]) q.n = RELEG[3]; }); }
    return { z: z, re: t.re || 0, n: (t.re ? RELEG : LEG)[z], see: see, rec: rec ? "이 구간을 지난 " + C[0] + "번 중 " + C[1] + "번 " + (z === 4 ? "2차까지 갔어요" : "이겼어요") : "", path: path.slice(-4).map(function (q) { return hm(x, q.m) + " " + q.n; }) };
  }

  /* 매매가 끝난 뒤 할 말: 대장이면 다음 자리를 봄 */
  function NEXT(x) { return x.r.led && x.m < x.h.mOut - 20 ? "여기서 끝이 아니에요. 바닥을 다시 20분 넘게 지키고 돌아서면 또 들어가요" : "이 종목은 오늘 밤 끝이에요"; }

  function buy(x) {
    var g = x.g, r = x.r, H = g.r && g.r.play ? g.r.play.H : r.sig ? r.sig.H : r.st.H, L = g.r.now.L, m0 = g.r.now.m, lm = m0, i, lim = g.r.now.lim;
    /* 1.01: core.js의 ready()가 실제로 막는 값과 같게 */ for (i = 0; i < r.A.length && r.A[i][0] <= m0; i++) if (r.A[i][3] === L) lm = r.A[i][0];
    return mk(x, 85, "buy", "사지 말고 보기", px(g.px) + "에 " + g.z.q + "주 · 손절 " + px(g.p.stop), "진짜 돈으로는 사지 말고 지켜보기만 해요. " + px(lim * 1.01) + "보다 비싸지면 넘겨요. " + g.left + "분 남았어요" + (g.warn || g.sc ? ". " + (g.warn || g.sc) : ""), [
      "오늘 " + pct(H / r.pc - 1) + "까지 올랐던 종목이에요", "고점 " + px(H) + "에서 " + pc(1 - L / H) + " 내려왔어요", "바닥 " + px(L) + "를 " + Math.max(1, m0 - lm) + "분 지켰어요", "방금 오르는 1분봉이 앞 봉의 꼭대기를 넘었어요",
      (g.p.re ? g.p.re + "번째로 들어가는 자리예요. 사면 " + px(g.p.tp2) + "에서 다 팔아요" : "사면 " + px(g.p.tp1) + "에서 절반, " + px(g.p.tp2) + "에서 나머지를 팔아요") + ". 틀리면 약 " + num(g.z.risk) + "원 잃어요"], m0);
  }

  function held(x, t, own) {
    var q = t.q || 1, one = q > 1 ? Math.floor(q / 2) : 1, L = legs(t, own), half = L.some(function (l) { return l[2] === "tp1"; }), rest = half && q > 1 ? q - one : q, end = gone(t, own), z = L[L.length - 1], just = z && x.m - z[1] <= JUST ? z[2] : "", v = x.v > 0 ? x.v : x.r.last, base = own ? 0 : -20, o, out = hm(x, x.h.mOut), zone = x.m < x.h.mOut;
    function put(u, k, a, b, nx, why) { o = mk(x, u, k, a, b, nx, why, t.m); o.own = !!own; return o; }
    if (just === "sl" || !end && v <= t.stop) return put(100 + base, "stop", "다 팔아요", "손절 값 " + px(t.stop) + "에 닿았어요. " + rest + "주 모두요", NEXT(x), ["사기 전에 정해 둔 값이에요. 여기서 끊으면 약 " + num(t.risk) + "원만 잃어요", "조금만 더 기다리다가 훨씬 크게 잃은 밤이 있었어요"]);
    if (t.re && (just === "tp" || !end && v >= t.tp2)) return put(92 + base, "all", "다 팔아요", px(t.tp2) + "에 왔어요. +20%예요. " + rest + "주 모두요", NEXT(x), ["다시 들어간 매매는 +20%에서 다 팔아요"]);
    if (just === "tp" || !end && half && v >= t.tp2) return put(92 + base, "all", "나머지도 다 팔아요", "2차 값 " + px(t.tp2) + "에 왔어요. 남은 " + rest + "주예요", NEXT(x), ["손절까지 거리의 " + mult(t, t.tp2) + "배를 벌었어요. 더 욕심내지 않아요"]);
    if (just === "tp1" || !end && !half && v >= t.tp1) return q === 1 ? put(92 + base, "all", "다 팔아요", "1차 값 " + px(t.tp1) + "에 왔어요. 1주라서 다 팔아요", NEXT(x), ["한 주는 나눌 수 없어서 1차에서 모두 팔아요"]) :
      put(90 + base, "half", "절반 팔아요", "1차 값 " + px(t.tp1) + "에 왔어요. " + q + "주 가운데 " + one + "주예요", "나머지는 " + px(t.tp2) + "에서 팔아요. " + px(t.stop) + "까지 내려오면 바로 팔아요", ["손절까지 거리의 " + mult(t, t.tp1) + "배를 벌었어요. 절반을 챙기면 나머지가 틀려도 마음이 편해요"]);
    if (just === "time" || !end && !zone) return put(96 + base, "time", "지금 정리해요", out + "이에요. 남은 " + rest + "주를 다 팔아요", x.h.mOut < 960 ? "애프터로 넘기지 않아요" : "다음 장으로 넘기지 않아요", ["장이 끝나면 거래가 말라서 원하는 값에 팔기 어려워요"]);
    if (just === "me") return put(20, "done", "직접 팔았어요", px(z[0]) + "에 팔았어요. " + pct(z[0] / t.e - 1), "", []);
    if (end) return put(3, "done", x.r.led && zone ? "이번 자리는 끝났어요" : "오늘 밤 끝났어요", (t.won > 0 ? "+" : t.won < 0 ? "−" : "") + num(Math.abs(t.won)) + "원이에요", x.r.led && zone ? NEXT(x) : "", []);
    if (x.h.mOut - x.m <= 10) return put(60 + base, "soon", "곧 정리해요", x.h.mOut - x.m + "분 뒤 " + out + "에 남은 " + rest + "주를 다 팔아요", "지금 " + px(v) + ", " + pct(v / t.e - 1), ["장이 끝나면 거래가 말라서 원하는 값에 팔기 어려워요"]);
    if (t.re) put(50 + base, "hold", t.re + "번째로 들고 있어요", px(t.tp2) + "에 오면 다 팔고, " + px(t.stop) + "까지 내려오면 다 팔아요", "지금 " + px(v) + ", " + pct(v / t.e - 1), ["다시 들어간 매매는 +20%에 다 팔고 −10%에 손절해요", out + "이 되면 얼마든 정리해요"]);
    else put(50 + base, "hold", half ? "나머지를 들고 있어요" : "들고 있어요", half ? px(t.tp2) + "에 오면 다 팔고, " + px(t.stop) + "까지 내려와도 다 팔아요" : px(t.tp1) + "에 오면 절반 팔고, " + px(t.stop) + "까지 내려오면 다 팔아요", "지금 " + px(v) + ", " + pct(v / t.e - 1), ["조금 올랐다고 바로 팔면 자주 이겨도 남는 돈이 없었어요", "손절 값은 내리지 않아요. " + out + "이 되면 얼마든 정리해요"]);
    o.relay = relay(x, t, v, half, own); return o;
  }

  /* 아직 안 산 종목: 어디까지 왔고 무엇을 기다리는지 */
  function stage(x) {
    var r = x.r, k = r.k, st = r.st, P = x.P, H = hard(k), early = x.m < x.h.mFrom - SOON, wait = x.m < x.h.mFrom, top = st.L * (1 + P.near), b = st.b, dep = 1 - st.L / st.H, from = hm(x, x.h.mFrom) + "부터 봐요. ";
    if (k.step < 1) return mk(x, 0, "none", "아직 작아요", "전날보다 " + pc(P.run) + "를 못 넘겼어요");
    if (H.length) return mk(x, 1, "out", "지금은 빼요", WHY[H[0]], "", H.slice(1).map(function (z) { return WHY[z]; }));
    if (x.m >= x.h.mTo) return mk(x, 1, "late", "이제 안 봐요", WHY.late, "남은 시간이 짧으면 좋은 값에 팔 틈이 없어요");
    if (k.step === 1) return mk(x, 5, "wait", "아직 기다려요", "고점 " + px(st.H) + "에서 " + pc(Math.max(0, dep)) + " 내려왔어요", px(st.H * (1 - P.drop)) + "까지 내려와야 봐요", ["크게 오른 뒤 " + pc(P.drop) + " 넘게 눌린 것만 봐요. 얕게 눌린 데서 사면 손해가 많았어요"]);
    if (k.step === 2) return mk(x, early ? 8 : 28, "watch", "지켜봐요", "고점 " + px(st.H) + "에서 " + pc(dep) + " 내려왔어요. 바닥은 아직 몰라요", (wait ? from : "") + "새 바닥이 안 나오면 준비하라고 말할게요", [pc(P.drop) + " 빠졌다고 바로 사면 더 빠지는 일이 많았어요", "먼저 바닥을 지키는지 봐요"], st.Hm);
    if (k.far) return mk(x, early ? 8 : 27, "far", "쫓지 않아요", "바닥 " + px(st.L) + "에서 " + pc(b[4] / st.L - 1) + " 올라왔어요", px(top) + " 아래로 다시 와야 봐요", ["바닥에서 멀어지면 손절 값도 멀어져서 틀렸을 때 많이 잃어요"], st.Hm);
    return mk(x, early ? 9 : 55, "ready", "준비해요", "바닥 " + px(st.L) + "를 지키고 있어요. 아직 사지 않아요", (wait ? from : "") + (b[2] < top ? "1분봉이 " + px(b[2]) + " 위에서 끝나면 연습 신호를 띄울게요" : px(top) + " 아래에서 돌아서면 연습 신호를 띄울게요"), ["바닥을 지켜도 돌아서기 전에는 몰라요", "오르는 1분봉이 앞 봉의 꼭대기를 넘는 순간을 기다려요"], st.Hm);
  }
  /* 급한 것부터 */
  function top(L) { return L.slice().sort(function (a, b) { return b.u - a.u || b.id - a.id || (a.s < b.s ? -1 : 1); }); }

  /* 소리로 할 말. en은 앱(영어 목소리만 됨), ko는 브라우저. n = 삑 소리 횟수 */
  var EN = { ready: "Ready. ", buy: "Test signal. ", half: "Sell half. ", all: "Sell all. ", stop: "Stop. Sell all. ", time: "Time. Sell all. " }, NB = { ready: 1, buy: 3, half: 2, all: 2, stop: 2, time: 2 };
  function voice(c) { return EN[c.k] ? { en: EN[c.k] + c.s.split("").join(" "), ko: c.s.split("").join(" ") + ", " + c.a, n: NB[c.k] } : null; }
  return { SOON: SOON, JUST: JUST, SHOW: SHOW, WHY: WHY, SKIP: SKIP, NAME: NAME, hard: hard, walk: walk, calls: calls, legs: legs, gone: gone, say: say, top: top, voice: voice, leg: leg };
});
