/* BiX 베타 · 연습 자료: 앱 밖에서 열었거나 '연습으로 보기'를 눌렀을 때만 씀. 종목도 값도 모두 지어낸 것이고 폰에는 아무것도 저장하지 않아요.
   종목 이름이 여섯 글자인 까닭: 미국 종목 코드는 다섯 글자까지라 실제 종목과 겹치지 않음 */
(function () {
  "use strict";
  var X = window.BX, E = X.E, S = X.S, DAY = "2026-12-21", T0 = 656, T1 = 958, timer = 0;                            // 12/22 00:56에 시작해 05:58에 끝
  /* way: [동부 분, 값] 사이를 이어 1분봉을 만듦. w = 흔들림, v = 1분 거래량 */
  var L = [
    { s: "KIMCHI", pc: .80, w: .006, v: 260, seed: 11, way: [[240, .83], [420, .90], [560, 1.12], [571, 1.20], [600, 1.58], [628, 2.08], [640, 1.76], [651, 1.41], [653, 1.43], [656, 1.475], [672, 1.62], [700, 1.86], [730, 1.72], [765, 2.06], [800, 1.88], [960, 1.70]] },
    { s: "HOTTOK", pc: 2.40, w: .006, v: 150, seed: 5, way: [[300, 2.45], [569, 2.55], [600, 2.72], [660, 2.95], [705, 3.92], [728, 2.66], [731, 2.72], [736, 2.82], [780, 3.20], [840, 2.98], [950, 3.24], [960, 3.20]] },
    { s: "GIMBAP", pc: 1.90, w: .007, v: 170, seed: 7, way: [[240, 1.95], [569, 2.35], [585, 2.60], [612, 3.60], [646, 2.44], [649, 2.48], [652, 2.55], [664, 2.66], [690, 2.30], [720, 2.05], [960, 1.92]] },
    { s: "MANDOO", pc: 1.10, w: .004, v: 120, seed: 23, way: [[240, 1.12], [569, 1.32], [600, 1.42], [660, 1.60], [720, 1.72], [800, 1.63], [960, 1.76]] },
    { s: "SUJEBI", pc: .42, w: .008, v: 400, seed: 31, way: [[240, .50], [380, 1.34], [450, .86], [569, .68], [610, .63], [700, .60], [960, .55]] },
    { s: "NAMULS", pc: 5.10, w: .005, v: 60, seed: 41, way: [[240, 5.2], [569, 6.4], [610, 7.9], [650, 7.1], [760, 6.6], [960, 6.9]] },
    { s: "BINDAE", pc: .66, w: .007, v: 210, seed: 53, way: [[240, .67], [569, .74], [640, .82], [690, 1.02], [742, .69], [760, .66], [840, .61], [960, .58]] },
    { s: "JAPCHE", pc: 3.10, w: .004, v: 40, seed: 61, way: [[240, 3.1], [569, 3.5], [640, 4.2], [700, 4.05], [960, 3.8]] }
  ];
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function make(o) {
    var r = rng(o.seed), n = 0, prev = 0, m = {}, i = 0, W = o.way, k; for (k = W[0][0]; k <= W[W.length - 1][0]; k++) {
      while (W[i + 1] && k > W[i + 1][0]) i++; var a = W[i], b = W[i + 1] || a, f = b[0] > a[0] ? (k - a[0]) / (b[0] - a[0]) : 0, near = Math.min(k - a[0], b[0] - k), c; n = n * .72 + (r() + r() + r() - 1.5) * o.w * 1.6; c = a[1] * Math.pow(b[1] / a[1], f) * (1 + n * Math.min(1, near / 3));
      if (k < 570 && r() < .55) continue; var op = prev || c, t = E.at(DAY, k), reg = k >= 570 && k < 960; m[t] = { t: t, o: op, h: Math.max(op, c) * (1 + r() * o.w * .5), l: Math.min(op, c) * (1 - r() * o.w * .5), c: c, v: Math.round((reg ? o.v * 1e3 : o.v * 60) * (.35 + r() + Math.abs(c / op - 1) * 22) / Math.max(.6, c)) }; prev = c;
    } return m;
  }
  function past() {                                                                                                      // 지난 밤 기록 보기용 (지어낸 것)
    var r = rng(99), N = {}, d = "2026-12-01", nm = "DUBUJO SOONDE GALBIT BULGOG KONGNA MIYEOK JJIGAE GUKSUU".split(" "), i, j; for (i = 0; i < 14; i++) {
      while (!E.isOpen(d)) d = E.addDay(d, 1); var c = r() < .15 ? 0 : r() < .5 ? 1 : 2, tr = []; for (j = 0; j < c; j++) { var x = r(), e = .6 + r() * 3, R = .1 + r() * .08, m = 602 + Math.floor(r() * 200), why = x < .5 ? "sl" : x < .64 ? "tp" : "time", ret = why === "sl" ? -R - .015 : why === "tp" ? R * 2.5 : (r() - .45) * R * 2; tr.push({ s: nm[Math.floor(r() * nm.length)], led: r() < .6 ? 1 : 0, m: m, m2: why === "time" ? 950 : m + 15 + Math.floor(r() * 120), e: e, stop: e * (1 - R), L: e * (1 - R) / .92, H: e * 1.6, why: why, legs: [[e * (1 + ret), 900, why]], ret: ret, q: 3, risk: 1000, won: Math.round(ret / R * 960), skip: "" }); }
      N[d] = { rule: "hb1", at: 0, cov: 20 + Math.floor(r() * 18), one: nm[i % 8], trades: tr }; d = E.addDay(d, 1);
    } return N;
  }
  function set(t) {
    X.demo.t = t; S.upd = t - 21e3; var m = E.et(t).m; L.forEach(function (o) { var b = null, k; for (k = m; k > m - 40 && !b; k--) b = S.raw[o.s].m[E.at(DAY, k)]; if (b) { S.q[o.s] = { b: b.c * .994, a: b.c * 1.005, l: b.c, t: 0 }; var it = S.items.filter(function (x) { return x.s === o.s; })[0]; it.rh = b.c; it.hi = Math.max(it.hi || 0, b.h); } });
  }
  function start() {
    var D = X.demo; clearInterval(timer); D.on = true; D.speed = 0; D.end = E.at(DAY, T1); D.mem = { nights: past(), notes: [{ id: "n1", t: E.at(DAY, 480), title: "대장이 바뀌는 때", body: "2등이 1등을 넘을 때 거래대금이 먼저 늘어나는지 보기", tag: "주식" }, { id: "n2", t: E.at(DAY, 400), title: "폰 배터리", body: "본장 전에 충전기 꽂기", tag: "생활" }] };
    S.raw = {}; S.q = {}; S.rank = []; S.kk = {}; S.fx = 1470; S.ver++; S.items = L.map(function (o, i) { S.raw[o.s] = { m: make(o), pc: o.pc, day: 1 }; return { s: o.s, n: 1 + i % 4, pc: o.pc, rh: 0, hi: 0, a: [{ t: E.at(DAY, 580 + i * 9) / 1e3, k: "12", g: ["급등 초기", "급등 진행", "재가속"][i % 3], px: o.pc * 1.2 }], sp: [], hold: null, url: "" }; });
    S.sa = { mode: "paper", pnl: 0, fx: 1470, pos: [], log: [], tlog: [], tdl: [] }; S.ats = { mode: "off", pnl: 0, log: [] }; S.ai = { mode: "off", pnl: 0, log: [] }; S.hb = null; X.open = null; set(E.at(DAY, T0));
  }
  function stop() { clearInterval(timer); X.demo.on = false; X.demo.speed = 0; S.raw = {}; S.q = {}; S.rank = []; S.items = []; S.ver++; S.lastPull = 0; X.open = null; window.__xRefresh(); }
  X.demo = { on: false, t: 0, end: 0, speed: 0, mem: {}, start: start, stop: stop, set: set, list: L, day: DAY };
  X.act.play = function () {
    var D = X.demo; clearInterval(timer); if (D.speed) { D.speed = 0; return X.draw(); } if (D.t >= D.end) start(); D.speed = 1;
    timer = setInterval(function () { set(Math.min(D.end, D.t + 6e4)); if (D.t >= D.end) { clearInterval(timer); D.speed = 0; } X.think(); X.draw(true); }, 170); X.think(); X.draw();
  };
  X.act.undemo = function () { stop(); };
  X.act.demo = function () { start(); X.think(); X.go("today"); };
})();
