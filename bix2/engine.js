/* BiX 베타 · 규칙 엔진 (엑스 12/22)
   화면과 되돌려 보기 시험이 이 파일 하나를 같이 써요. 시험한 코드와 도는 코드가 다르면 시험이 소용없어요.
   봉 = [미국 동부 분(0~1439), 시가, 고가, 저가, 종가, 거래량, 본장이면 1] · 주문은 여기서 내지 않아요. */
(function (g, f) { if (typeof module === "object" && module.exports) module.exports = f(); else g.BXE = f(); })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var RULE = {
    id: "hb1", name: "확인 바닥", ty: "확인바닥",
    run: 0.30, drop: 0.30, near: 0.10, hold: 1, fresh: 120,      // 오른 폭 · 내린 폭 · 바닥에서 얼마 안 · 바닥 지킨 봉 수 · 고점 뒤 몇 분 안
    amt: 1e6, minv: 2000, up1: 0.20, in1: 0.30,                  // 거래대금(달러) · 이보다 적게 거래된 봉은 고점·바닥으로 안 봄 · 본장에서 이만큼은 움직인 종목
    from: 600, to: 870, out: 950, early: 240,                    // 사는 시간과 정리 시간 (동부 분) · 일찍 닫는 날은 닫기 몇 분 전까지만 살지는 zoneEnd로 따로 셈
    low: 0.08, minStop: 0.04, maxStop: 0.50, tp: [2, 3],         // 손절 = 바닥보다 이만큼 아래 · 익절 = 손절폭의 몇 배
    pmin: 0.2, pmax: 5, chase: 0.03, late: 5, spread: 0.03,      // 가격 범위 · 신호값보다 이만큼 넘게 오르면 안 삼 · 신호 뒤 몇 분까지 · 호가 벌어짐
    risk: 1000, cap: 30000, open: 2, night: 2000,                // 한 건 손실 · 한 건 금액 · 동시에 몇 종목 · 하룻밤 손실 한도 (원)
    cost: { in: 0.01, out: 0.005, stop: 0.01, fee: 0.0025 }      // 살 때·팔 때·손절 때 밀리는 값과 수수료 (시험용 가정)
  };
  function rule(o) { var r = {}, k; for (k in RULE) r[k] = RULE[k]; for (k in o || {}) r[k] = o[k]; return r; }
  var RH = rule({ amt: 5e5, minv: 1000 });                       // 로빈후드 거래량은 전체의 절반쯤이라 거래량 기준만 절반으로

  /* ── 시계: 미국 서머타임·휴장·일찍 닫는 날 ── */
  function dst(t) {
    var y = new Date(t).getUTCFullYear(), m = new Date(Date.UTC(y, 2, 1)).getUTCDay(), n = new Date(Date.UTC(y, 10, 1)).getUTCDay();
    return t >= Date.UTC(y, 2, 8 + (7 - m) % 7, 7) && t < Date.UTC(y, 10, 1 + (7 - n) % 7, 6);
  }
  function et(t) { var x = new Date(t - (dst(t) ? 4 : 5) * 3600e3); return { d: x.toISOString().slice(0, 10), m: x.getUTCHours() * 60 + x.getUTCMinutes(), w: x.getUTCDay(), s: x.getUTCSeconds() }; }
  function at(d, m) { var t = Date.parse(d + "T00:00:00Z") + m * 6e4 + 5 * 3600e3; return dst(t) ? t - 3600e3 : t; }     // 동부 날짜+분 → 시각
  function kst(t) { var x = new Date(t + 9 * 3600e3); return { d: x.toISOString().slice(0, 10), h: x.getUTCHours(), mi: x.getUTCMinutes(), m: x.getUTCHours() * 60 + x.getUTCMinutes(), w: x.getUTCDay() }; }
  function hm(t) { var k = kst(t); return (k.h < 10 ? "0" : "") + k.h + ":" + (k.mi < 10 ? "0" : "") + k.mi; }
  function addDay(d, n) { return new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10); }
  var OFF = "2026-12-25 2027-01-01 2027-01-18 2027-02-15 2027-03-26 2027-05-31 2027-06-18 2027-07-05 2027-09-06 2027-11-25 2027-12-24".split(" ");   // 뉴욕거래소 쉬는 날
  var HALF = "2026-11-27 2026-12-24 2027-11-26".split(" ");                                                                                                         // 오후 1시(동부)에 닫는 날
  function isOpen(d) { var w = new Date(d + "T00:00:00Z").getUTCDay(); return w > 0 && w < 6 && OFF.indexOf(d) < 0; }
  function close(d) { return HALF.indexOf(d) >= 0 ? 780 : 960; }
  function nextOpen(d) { var i = 0; do { d = addDay(d, 1); } while (!isOpen(d) && ++i < 15); return d; }
  function prevOpen(d) { var i = 0; do { d = addDay(d, -1); } while (!isOpen(d) && ++i < 15); return d; }
  var ZN = { day: "데이장", pre: "프리장", reg: "본장", aft: "애프터", off: "쉬는 시간" };
  /* 지금이 어느 장인지. day = 이 거래의 날짜(동부), end = 이 장이 끝나는 시각 */
  function zone(t) {
    var e = et(t), c = close(e.d), k, end, d = e.d;
    if (e.m >= 1200) { d = addDay(e.d, 1); k = isOpen(d) ? "day" : "off"; end = at(d, 240); }
    else if (!isOpen(d)) k = "off";
    else if (e.m < 240) { k = "day"; end = at(d, 240); }
    else if (e.m < 570) { k = "pre"; end = at(d, 570); }
    else if (e.m < c) { k = "reg"; end = at(d, c); }
    else { var a = c === 960 ? 1200 : 1020; if (e.m < a) { k = "aft"; end = at(d, a); } else k = "off"; }
    if (k === "off") { var n = isOpen(d) && e.m < 1200 && c !== 960 ? nextOpen(d) : isOpen(d) ? d : nextOpen(d); end = at(addDay(n, -1), 1200); d = n; }
    return { k: k, name: ZN[k], day: d, end: end, half: HALF.indexOf(d) >= 0 };
  }
  /* 이 날 사는 시간과 정리 시간 (일찍 닫는 날은 앞당김) */
  function hours(d, P) { P = P || RULE; var c = close(d), cut = 960 - c; return { from: at(d, P.from), to: at(d, P.to - cut), out: at(d, P.out - cut), mFrom: P.from, mTo: P.to - cut, mOut: P.out - cut }; }

  /* ── 한 종목을 봉 하나씩 따라가며 판단 (지나간 봉만 봄) ── */
  function start(pc, P) { return { P: P || RULE, pc: pc, n: 0, H: 0, Hm: 0, L: Infinity, Li: -1, Lm: 0, amt: 0, rH: 0, rL: Infinity, cut: false, cutReg: false, cutM: 0, a: null, b: null, sig: null }; }
  function push(S, b, h) {
    var P = S.P, i = S.n++, m = b[0], thin = b[6] && b[5] < P.minv, a = S.b; S.a = a; S.b = b; S.sig = null;
    if (!thin) {
      if (b[6]) S.amt += b[4] * b[5];
      if (b[2] > S.H) { S.H = b[2]; S.Hm = m; S.L = Infinity; S.cut = false; S.cutReg = false; }
      else if (!S.cut && b[3] <= S.H * (1 - P.drop)) { S.cut = true; S.cutReg = !!b[6]; S.cutM = m; }
      if (b[3] < S.L) { S.L = b[3]; S.Li = i; S.Lm = m; }
      if (b[6]) { S.rH = Math.max(S.rH, b[2]); S.rL = Math.min(S.rL, b[3]); }
    }
    var k = S.k = look(S, h), go = P.pick ? k.step >= 2 && P.pick(S) : k.step === 4;   // pick은 시험에서만 (아무 때나 샀을 때와 견주기)
    if (a && go && !k.block.length) S.sig = { m: m, c: b[4], lim: b[4] * (1 + P.chase), L: S.L, H: S.H, up: k.up, dep: k.dep };
    return S.sig;
  }
  /* 네 단계 중 어디까지 왔는지와, 막힌 이유 */
  function look(S, h) {
    var P = S.P, b = S.b, a = S.a, f = h ? h.mFrom : P.from, to = h ? h.mTo : P.to, r = { up: S.pc > 0 ? S.H / S.pc - 1 : 0, dep: S.H > 0 && S.L < Infinity ? 1 - S.L / S.H : 0, block: [] };
    if (!b) { r.step = 0; r.off = 0; return r; }
    r.off = b[4] / S.L - 1;
    var s1 = S.H >= S.pc * (1 + P.run), s2 = s1 && r.dep >= P.drop && S.cut, s3 = s2 && S.n - 1 - S.Li >= P.hold, s4 = s3 && !!a && b[4] > b[1] && b[4] > a[2] && b[4] <= S.L * (1 + P.near);
    r.step = s4 ? 4 : s3 ? 3 : s2 ? 2 : s1 ? 1 : 0;
    if (s2 && !S.cutReg) r.block.push("pre");
    if (s1 && b[0] - S.Hm > P.fresh) r.block.push("old");
    if (S.amt < P.amt) r.block.push("amt");
    if (!(S.rH >= S.pc * (1 + P.up1) || S.rH >= S.rL * (1 + P.in1))) r.block.push("still");
    if (b[4] < P.pmin) r.block.push("cheap"); if (b[4] > P.pmax) r.block.push("dear");
    if (b[0] < f) r.block.push("early"); if (b[0] >= to) r.block.push("late");
    if (s3 && b[4] > S.L * (1 + P.near)) r.far = true;
    return r;
  }
  /* 신호값 → 주문 계획 */
  function plan(px, L, P) {
    P = P || RULE; var stop = L * (1 - P.low); if ((px - stop) / px < P.minStop) stop = px * (1 - P.minStop);
    var R = px - stop; return { px: px, stop: stop, R: R, w: R / px, tp1: px + R * P.tp[0], tp2: px + R * P.tp[1], ok: R > 0 && R / px <= P.maxStop };
  }
  /* 손실 한도와 금액 한도로 주 수를 셈 */
  function size(px, stop, fx, P) {
    P = P || RULE; var R = px - stop; if (!(px > 0 && R > 0 && fx > 0)) return { q: 0, cost: 0, risk: 0 };
    var q = Math.floor(Math.min(P.risk / (R * fx), P.cap / (px * fx)) + 1e-9); return { q: q, cost: q * px * fx, risk: q * R * fx, capped: P.cap / (px * fx) < P.risk / (R * fx) };
  }
  /* 지금 하나 더 사도 되는지: 열린 것이 다 손절된다고 보고 셈 */
  function guard(o, P) {
    P = P || RULE; var worst = (o.open || []).reduce(function (p, x) { return p + x; }, 0);
    if ((o.open || []).length >= P.open) return { ok: false, why: "open" };
    if (o.real - (worst + o.add) * 1.1 < -P.night) return { ok: false, why: "night" };
    return { ok: true };
  }

  /* ── 하루치 봉에서 규칙대로 했으면 어떻게 됐을지 ── */
  function play(A, pc, P, d) {
    P = P || RULE; var S = start(pc, P), h = hours(d || "2026-12-01", P), out = null, C = P.cost, i, n = A.length;
    for (i = 0; i < n && !out; i++) {
      var g = push(S, A[i], h), j = i + 1 + (P.delay || 0); if (!g || j >= n) continue;
      var x = A[j]; if (x[0] - A[i][0] > 3 + (P.delay || 0) || x[1] > g.lim) continue;
      var e = x[1] * (1 + C.in); if (e < P.pmin || e > P.pmax) continue;
      var p = plan(e, g.L, P); if (!p.ok) continue;
      out = { sig: g.m, lim: g.lim, m: x[0], e: e, stop: p.stop, R: p.w, L: g.L, H: g.H, legs: [], why: "", m2: 0, i: j, i2: 0 };
      if (x[3] <= p.stop) end(out, "sl", Math.min(e, p.stop) * (1 - C.stop), x[0], j); else follow(out, p, A, j + 1, h, P);
      out.tp1 = p.tp1; out.tp2 = p.tp2; out.ret = pay(out, 2, 1, P) / (2 * e);
    }
    return out;
  }
  /* 한 번 끝난 종목에 다시 들어감 (버터 12/23 "한번 들어갔던 종목은 다시 들어가지 않는다는 거는 말이 안 되는 거야"). 하룻밤에 몇 번이든
     전날보다 30% 넘게 오른 뒤 고점에서 30% 넘게 빠지고, 바닥을 20~90분 지키고, 돌아서는 봉 다음 시가. +20%에 다 팔고 −10%에 손절. from = 앞 매매가 끝난 분, led = 대장이 된 분
     자리 찾기는 본 앱 guide.js의 rounds와 같음 (시험: butter-team 연구/차트_튜터/장부_다시.mjs) */
  var RE = { off: 0.25, near: 0.15, h0: 20, h1: 90, tp: 0.2, sl: 0.1 };
  function again(A, pc, P, d, from, led) {
    P = P || RULE; var h = hours(d || "2026-12-01", P), C = P.cost, H = 0, L = Infinity, Lm = 0, out = [], i, b, z, x, e, o, p, wait = from;
    for (i = 0; i < A.length; i++) {
      b = A[i]; z = A[i - 1]; if (b[2] > H) { H = b[2]; L = Infinity; } if (b[3] < L) { L = b[3]; Lm = b[0]; }
      if (!z || b[0] <= wait || b[0] < led || b[0] < h.mFrom - 30 || b[0] >= h.mOut - 20 || !(pc > 0) || H < pc * (1 + P.run) || L > H * (1 - P.drop)) continue;
      if (b[0] - Lm < RE.h0 || b[0] - Lm >= RE.h1 || !(b[4] > b[1] && b[4] > z[2]) || b[4] > H * (1 - RE.off) || b[4] > L * (1 + RE.near)) continue;
      x = A[i + 1]; if (!x) break; if (x[0] - b[0] > 15 || x[1] > b[4] * (1 + P.chase)) continue; e = x[1] * (1 + C.in); if (e < P.pmin || e > P.pmax) continue;
      p = { stop: e * (1 - RE.sl), tp1: e * (1 + RE.tp), tp2: e * (1 + RE.tp) }; o = { sig: b[0], lim: b[4] * (1 + P.chase), m: x[0], e: e, stop: p.stop, tp1: p.tp1, tp2: p.tp2, R: RE.sl, L: L, H: H, legs: [], why: "", m2: 0, i: i + 1, i2: 0, re: out.length + 2 };
      if (x[3] <= p.stop) end(o, "sl", Math.min(e, p.stop) * (1 - C.stop), x[0], i + 1); else follow(o, p, A, i + 2, h, P);
      o.ret = pay(o, 2, 1, P) / (2 * e); out.push(o); if (o.open) break; wait = o.m2;
    }
    return out;
  }
  /* 산 뒤: 손절 → 1차 절반 → 2차 나머지 → 정리 시간. 앱의 가상 장부와 손으로 산 가상 매매가 같이 씀 */
  function follow(o, p, A, i, h, P) {
    var C = P.cost, n = A.length, k;
    for (k = i; k < n && !o.why; k++) {
      var y = A[k];
      if (y[3] <= p.stop) { end(o, "sl", Math.min(y[1], p.stop) * (1 - C.stop), y[0], k); break; }
      if (!o.legs.length && y[2] >= p.tp1 * 1.001) o.legs.push([p.tp1, y[0], "tp1"]);
      if (o.legs.length && y[2] >= p.tp2 * 1.001) { end(o, "tp", p.tp2, y[0], k); break; }
      if (y[0] >= h.mOut || k === n - 1) end(o, "time", y[4] * (1 - C.out), y[0], k);
    }
    if (!o.why && n) end(o, "time", A[n - 1][4] * (1 - C.out), A[n - 1][0], n - 1);
    o.open = o.why === "time" && o.i2 === n - 1 && A[n - 1][0] < h.mOut;          // 봉이 여기까지뿐이고 아직 정리 시간 전이면 '들고 있는 중'
    return o;
  }
  function end(o, why, px, m, k) { o.legs.push([px, m, why]); o.why = why; o.m2 = m; o.i2 = k; }
  /* q주를 샀을 때 손익(원): 1차에서 절반, 나머지는 마지막 값 */
  function pay(o, q, fx, P) {
    var f = (P || RULE).cost.fee, left = q, got = 0, h = q > 1 ? Math.floor(q / 2) : q;
    o.legs.forEach(function (l, i) { var s = i === o.legs.length - 1 ? left : Math.min(h, left); got += s * l[0]; left -= s; });
    return (got * (1 - f) - q * o.e * (1 + f)) * fx;
  }
  /* 하룻밤: 먼저 나온 신호부터, 동시 종목 수와 하룻밤 한도를 지키며 */
  function night(L, fx, P) {
    P = P || RULE; var on = [], real = 0, out = [];
    L.slice().sort(function (a, b) { return a.m - b.m || (a.s < b.s ? -1 : 1); }).forEach(function (t) {
      on = on.filter(function (o) { if (o.m2 <= t.m) { real += o.won; return false; } return true; });
      var z = size(t.e, t.stop, fx, P), g = guard({ open: on.map(function (o) { return o.risk; }), real: real, add: z.risk }, P);
      if (z.q < 1) { out.push(mix(t, { skip: "qty" })); return; }
      if (!g.ok) { out.push(mix(t, { skip: g.why })); return; }
      var o = mix(t, { q: z.q, cost: Math.round(z.cost), risk: z.risk, won: Math.round(pay(t, z.q, fx, P)) }); on.push(o); out.push(o);
    });
    return out;
  }
  function mix(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }

  /* ── 대장판 ── list: [{s, pc, A(엔진 봉)}], m: 지금(동부 분) · 23시부터 1분씩 다시 세므로 앱을 늦게 열어도 같은 답이 나옴 */
  var LEAD = { from: 540, top: 3, firm: 615, gap: 0.30 };
  function board(list, m, P) {
    P = P || RULE; var R = list.map(function (x) { return { s: x.s, x: x, i: -1, amt: 0, H: 0, px: 0, g: -1, led: null, best: 99 }; }), one = null, since = 0, T = [];
    for (var k = Math.min(LEAD.from, m); k <= m; k++) {
      R.forEach(function (r) { var A = r.x.A; while (r.i + 1 < A.length && A[r.i + 1][0] <= k) { var b = A[++r.i]; r.px = b[4]; if (b[6]) r.amt += b[4] * b[5]; if (b[2] > r.H) r.H = b[2]; } r.g = r.x.pc > 0 && r.px > 0 ? r.px / r.x.pc - 1 : -1; });
      T = R.filter(function (r) { return r.px >= 0.1 && (k < 575 || r.amt >= P.amt); }).sort(function (a, b) { return b.g - a.g; });
      T.forEach(function (r, i) { if (i < LEAD.top && r.g >= P.run) { if (r.led === null) r.led = k; } if (r.g >= P.run) r.best = Math.min(r.best, i); });
      if (T[0] && T[0].s !== one) { one = T[0].s; since = k; }
    }
    T.forEach(function (r, i) { r.rank = i + 1; r.off = r.H > 0 ? 1 - r.px / r.H : 0; });
    var gap = T.length > 1 ? T[0].g - T[1].g : 0;
    return { rows: T, one: one, held: one ? m - since : 0, gap: gap, firm: !T.length || T[0].g < P.run ? 0 : m >= LEAD.firm && gap >= LEAD.gap ? 3 : m >= LEAD.firm ? 2 : 1, led: R.filter(function (r) { return r.led !== null; }) };
  }

  /* ── 성적과 졸업 시험 ── trades: [{d, won, risk}] */
  function score(T, risk) {
    risk = risk || RULE.risk; var n = T.length, sum = 0, r = [], by = {}, st = 0, mst = 0, c = 0, pk = 0, dd = 0, curve = [];
    T.forEach(function (t) { sum += t.won; r.push(t.won / (t.risk > 0 ? t.risk : risk)); by[t.d] = (by[t.d] || 0) + t.won; if (t.won < 0) { st++; mst = Math.max(mst, st); } else st = 0; c += t.won; pk = Math.max(pk, c); dd = Math.min(dd, c - pk); curve.push(c); });
    var m = n ? r.reduce(function (a, b) { return a + b; }, 0) / n : 0, sd = n > 1 ? Math.sqrt(r.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / (n - 1)) : 0, nv = Object.keys(by).map(function (k) { return by[k]; });
    return { n: n, sum: sum, avg: n ? sum / n : 0, win: n ? T.filter(function (t) { return t.won > 0; }).length / n : 0, r: m, lo: n > 1 ? m - 1.645 * sd / Math.sqrt(n) : -9, nights: nv.length, worst: nv.length ? Math.min.apply(0, nv) : 0, plus: nv.filter(function (x) { return x > 0; }).length, streak: mst, dd: dd, curve: curve, by: by };
  }
  /* 3단계(가상) → 4단계(내가 눌러야 나가는 진짜 주문)로 가는 시험 · 기준은 제안이고 정하는 건 버터 */
  var EXAM = { n: 100, nights: 20, night: 1.25 };
  function exam(T, P) {
    P = P || RULE; var s = score(T, P.risk), lim = -P.night * EXAM.night;
    var g = [
      { id: "n", t: "가상 매매 100건", need: EXAM.n, got: s.n, ok: s.n >= EXAM.n, u: "건" },
      { id: "nights", t: "서로 다른 밤 20일", need: EXAM.nights, got: s.nights, ok: s.nights >= EXAM.nights, u: "밤" },
      { id: "luck", t: "운만으로는 어려운 성적", need: 0, got: s.lo, ok: s.n >= 30 && s.lo > 0, u: "R" },
      { id: "worst", t: "가장 나쁜 밤도 −" + (-lim).toLocaleString("ko-KR") + "원 안", need: lim, got: s.worst, ok: s.nights > 0 && s.worst >= lim, u: "원" }
    ];
    return { s: s, g: g, pass: g.every(function (x) { return x.ok; }), pct: Math.min(1, s.n / EXAM.n) };
  }

  /* ── 다른 모양의 봉을 엔진 봉으로 ── x: [{t(ms), o, h, l, c, v}] · 본장 밖은 꼬리를 믿지 않고 몸통만 씀 */
  function bars(x, day) {
    var o = []; (x || []).forEach(function (b) {
      if (!(b.c > 0) || b.ip) return; var e = et(b.t); if (e.d !== day || e.m < 240 || e.m >= 1200) return;
      if (e.m >= 570 && e.m < close(day)) o.push([e.m, b.o, b.h, b.l, b.c, b.v || 0, 1]); else o.push([e.m, b.o, Math.max(b.o, b.c), Math.min(b.o, b.c), b.c, 0, 0]);
    });
    return o.sort(function (a, b) { return a[0] - b[0]; });
  }
  /* 데이장(한국 10:00~18:00) 봉. 분은 그 거래일 0시를 0으로 셈: −240~239. 본장 밖이라 몸통만 씀. 뒤의 두 칸은 거래량과 꼬리까지의 고가로 튜터의 음전배팅만 씀 (버터 12/24 "시간 제한 없이 모든 장이 운영되는 방향으로") */
  function dayBars(x, day) { var a = at(day, -240), z = at(day, 240), o = []; (x || []).forEach(function (b) { if (b.c > 0 && !b.ip && b.t >= a && b.t < z) o.push([Math.round((b.t - a) / 6e4) - 240, b.o, Math.max(b.o, b.c), Math.min(b.o, b.c), b.c, 0, 0, b.v || 0, b.h || b.c]); }); return o.sort(function (p, q) { return p[0] - q[0]; }); }
  /* 지금이 그 장의 몇 분째인지(데이장은 −240~239)와, 그 장의 처음과 끝 */
  function mOf(t, z) { return z.k === "day" ? Math.floor((t - at(z.day, 0)) / 6e4) : et(t).m; }
  function span(z) { var c = close(z.day); return { day: [-240, 240], pre: [240, 570], reg: [570, c], aft: [c, c === 960 ? 1200 : 1020] }[z.k] || null; }
  return { dayBars: dayBars, mOf: mOf, span: span, RE: RE, again: again, RULE: RULE, RH: RH, EXAM: EXAM, LEAD: LEAD, board: board, rule: rule, dst: dst, et: et, at: at, kst: kst, hm: hm, addDay: addDay, isOpen: isOpen, nextOpen: nextOpen, prevOpen: prevOpen, close: close, zone: zone, hours: hours, ZN: ZN, start: start, push: push, look: look, plan: plan, size: size, guard: guard, play: play, follow: follow, pay: pay, night: night, score: score, exam: exam, bars: bars };
});
