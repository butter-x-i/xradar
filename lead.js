/* BiX 대장 감지 · v1 (엑스 12/22)
   버터 12/22 17:53 "대장주는 바로 써보고 싶으니까 그거는 그냥 빅스에 넣어 줘"
   - 보기만 하는 파일이에요. 주문·텔레그램·폰 알림·봇은 건드리지 않아요. 소리는 버터가 켤 때만 나요.
   - 자료: 한투 상승률 순위(앱이 30초마다 이미 받는 것)와 엑스 레이더 목록 → 로빈후드 1분봉(1분마다)·현재가(10초마다)
   - 대장 확률 = 오늘 밤 본장 남은 시간의 절반 넘게 '오른 폭 3등 안'에 있을 가능성
   - 위쪽(계산)은 시험 코드가 그대로 불러 써요. 시험한 것과 도는 것이 같아야 해서요. 아래쪽은 화면이에요. */
(function (g, f) { var c = f(); if (typeof module === "object" && module.exports) module.exports = c; else g.BXLD = c; })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var W = [-3.932, 2.085, 1.108, 0.710, 1.207, 1.267, 0.331];                    // 기본 · 다음 순위와 벌어진 정도 · 3등 안 · 오른 폭 · +50%를 지킨 시간 · 본장 · 01시 뒤
  var STEP = [[.3, "조짐"], [.5, "유력"], [.8, "대장"]], HOLD = 2, LAST = 1199, SEAT = 18e4;     // 단계마다 확률 문턱 · 몇 분 이어져야 켜지나 · 새로 찾는 마지막 시각(버터 12/23 "모든 장에서 다 해": 04:30 → 장이 끝날 때까지)
  var FULL = { rank: 1e6, min: 3e5, pre: 0, day: 0, a5: 1e6 }, RH = { rank: 5e5, min: 1.5e5, pre: 2e5, day: 6e4, a5: 5e5 };   // 거래대금 기준(달러). 로빈후드 거래량은 전체의 절반쯤이라 반으로

  /* ── 시계 (미국 서머타임·휴장·일찍 닫는 날) ── */
  function dst(t) { var y = new Date(t).getUTCFullYear(), a = new Date(Date.UTC(y, 2, 1)).getUTCDay(), b = new Date(Date.UTC(y, 10, 1)).getUTCDay(); return t >= Date.UTC(y, 2, 8 + (7 - a) % 7, 7) && t < Date.UTC(y, 10, 1 + (7 - b) % 7, 6); }
  function et(t) { var x = new Date(t - (dst(t) ? 4 : 5) * 36e5); return { d: x.toISOString().slice(0, 10), m: x.getUTCHours() * 60 + x.getUTCMinutes(), w: x.getUTCDay(), s: x.getUTCSeconds() }; }
  function hm(d, m) { var t = Date.parse(d + "T00:00:00Z") + m * 6e4 + 5 * 36e5; if (dst(t)) t -= 36e5; return new Date(t + 9 * 36e5).toISOString().slice(11, 16); }   // 동부 날짜·분 → 한국 시각
  var OFF = "2026-12-25 2027-01-01 2027-01-18 2027-02-15 2027-03-26 2027-05-31 2027-06-18 2027-07-05 2027-09-06 2027-11-25 2027-12-24", HALF = "2026-12-24 2027-11-26";
  function isOpen(d) { var w = new Date(d + "T00:00:00Z").getUTCDay(); return w > 0 && w < 6 && OFF.indexOf(d) < 0; }
  function add(d, n) { return new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10); }
  /* 지금 장: k = day(데이장) · pre · reg(본장) · aft(애프터) · ""(쉬는 날). d = 거래일, m = 그 거래일의 동부 분(데이장은 −240~239). next = 쉬는 중이면 다음에 여는 거래일 */
  function night(t) {
    var e = et(t), d = e.m >= 1200 ? add(e.d, 1) : e.d, m = e.m >= 1200 ? e.m - 1440 : e.m, half = HALF.indexOf(d) >= 0, c = half ? 780 : 960, out = half ? 1020 : 1200, x = d, i = 0, k = !isOpen(d) || m >= out ? "" : m < 240 ? "day" : m < 570 ? "pre" : m < c ? "reg" : "aft";
    if (!k) { if (m >= out) x = add(x, 1); while (!isOpen(x) && ++i < 15) x = add(x, 1); } return { d: d, m: m, s: e.s, last: LAST, out: out, k: k, next: x };
  }

  /* ── 한 시각의 순위표 ── R: [{px, g(오른 비율), amt(거래대금), held(+50%를 지킨 분)}] → rank, next(다음 순위의 오른 비율), p(확률)를 채움 */
  function table(R, m, o) {
    var reg = m >= 575, low = m < 240 ? o.day || 0 : o.pre, need = reg ? o.rank : low, T = R.filter(function (r) { return r.px >= .1 && r.amt >= need; }).sort(function (a, b) { return b.g - a.g; });
    var g3 = T[2] ? T[2].g : .1, g4 = T[3] ? T[3].g : .1; R.forEach(function (r) { r.rank = 0; r.p = 0; }); T.forEach(function (r, i) { r.rank = i + 1; });
    R.forEach(function (r) {
      var top = r.rank > 0 && r.rank <= 3; r.next = top ? g4 : g3; if (!(r.px > 0) || r.g < .3 || r.amt < (reg ? o.min : low)) return;
      r.p = 1 / (1 + Math.exp(-(W[0] + W[1] * Math.min(3, Math.max(-2, 2 * Math.log((1 + r.g) / (1 + r.next)))) + (top ? W[2] : 0) + W[3] * Math.log((1 + Math.min(r.g, 4)) / 1.3) / Math.LN2 + W[4] * Math.min(1, r.held / 30) + (reg ? W[5] : 0) + (m >= 660 ? W[6] : 0))));
    });
    return T;
  }
  /* ── 밤 처음부터 1분씩 ── L: [{s, pc(전날 종가), A: [[동부 분, 시가, 고가, 저가, 종가, 거래량], …] 시간순}], upto = 끝난 마지막 봉. 그 분까지 나온 봉만 써요 */
  function scan(L, upto, o, last, each) {
    o = o || RH; last = last || LAST;
    var S = L.map(function (x) { return { s: x.s, pc: x.pc, A: x.A, i: 0, px: 0, g: -1, pre: 0, reg: 0, amt: 0, hi: 0, held: 0, p: 0, rank: 0, next: 0, run: [0, 0, 0], on: [0, 0, 0], at: [0, 0, 0], P: new Float32Array(1440), C: new Float64Array(1440), V: new Float64Array(1440) }; });
    for (var m = L.some(function (x) { return x.A.length && x.A[0][0] < 240; }) ? -240 : 240; m <= upto; m++) {          // P·C·V의 자리 = 분 + 240
      S.forEach(function (x) {
        while (x.i < x.A.length && x.A[x.i][0] <= m) { var b = x.A[x.i++], v = b[4] * b[5]; x.px = b[4]; if (b[0] >= 570) x.reg += v; else x.pre += v; if (b[2] > x.hi) x.hi = b[2]; }
        x.g = x.px > 0 ? x.px / x.pc - 1 : -1; x.held = x.g >= .5 ? x.held + 1 : 0; x.amt = m >= 575 ? x.reg : x.pre; x.C[m + 240] = x.px; x.V[m + 240] = x.pre + x.reg;
      });
      if (m < 570 || m >= 575) table(S, m, o);                                   // 개장 뒤 5분은 거래대금이 덜 모여서 직전 확률을 그대로 둠
      S.forEach(function (x) { x.P[m + 240] = x.p; STEP.forEach(function (t, k) { x.run[k] = x.p >= t[0] ? x.run[k] + 1 : 0; if (!x.on[k] && x.run[k] >= HOLD && m <= last) { x.on[k] = m || .1; x.at[k] = x.px; } }); });
      if (each) each(m, S);                                                      // 시험용: 1분마다 그때까지의 상태
    }
    return S;
  }
  /* ── 지금 값 ── 마지막 봉 다음 1분(m)을 지금 현재가 Q로 미리 봄. 봉이 끝나길 기다리지 않아 최대 1분 빨라요 */
  function live(S, m, Q, o, last) {
    o = o || RH; last = last || LAST;
    var R = S.map(function (x) {
      var q = Q[x.s], px = q > 0 && x.px > 0 && q / x.px < 1.6 && x.px / q < 1.6 ? q : x.px, g = px > 0 ? px / x.pc - 1 : -1, lo = px, k;
      for (k = Math.max(0, m + 230); k < m + 240; k++) if (x.C[k] > 0 && x.C[k] < lo) lo = x.C[k];
      return { x: x, s: x.s, px: px, g: g, amt: m >= 575 ? x.reg : x.pre, held: g >= .5 ? x.held + 1 : 0, hi: Math.max(x.hi, px), jump: lo > 0 ? px / lo - 1 : 0, a5: (x.V[m + 239] || 0) - (x.V[m + 234] || 0), p: x.p, rank: x.rank, next: x.next, on: x.on.slice(), at: x.at.slice() };
    });
    if (m < 570 || m >= 575) table(R, m, o); else R.forEach(function (r) { r.p = r.x.p; });
    R.forEach(function (r) { STEP.forEach(function (t, k) { if (!r.on[k] && r.x.run[k] >= HOLD - 1 && r.p >= t[0] && m <= last) { r.on[k] = m || .1; r.at[k] = r.px; } }); r.step = r.p >= .8 ? 2 : r.p >= .5 ? 1 : r.p >= .3 ? 0 : -1; r.sign = signs(r, m); r.lit = r.sign.filter(Boolean).length; });
    return R.sort(function (a, b) { return b.p - a.p || b.g - a.g; });
  }
  /* 네 가지 조짐: 3등 안 · +80% 넘음 · 다음 순위(4등)보다 1.5배 높음 · +50% 위에서 30분 버팀 */
  function signs(r) { return [r.rank > 0 && r.rank <= 3, r.g >= .8, (1 + r.g) / (1 + r.next) >= 1.5, r.held >= 30]; }
  /* 1위가 바뀌었는지. Z = {top, c, at}, s = 지금 1위(없으면 ""), t = 지금(ms). 새 1위가 3분 이어지면 그 이름을 한 번 돌려줌 (1분만 보면 하룻밤 20번, 3분이면 8번) */
  function seat(Z, s, t) { if (!s || s === Z.top) { Z.c = ""; return ""; } if (!Z.top) { Z.top = s; return ""; } if (s !== Z.c) { Z.c = s; Z.at = t; return ""; } if (t - Z.at < SEAT) return ""; Z.top = s; Z.c = ""; return s; }
  return { seat: seat, W: W, STEP: STEP, LAST: LAST, FULL: FULL, RH: RH, et: et, hm: hm, add: add, isOpen: isOpen, night: night, table: table, scan: scan, live: live, signs: signs };
});

/* ═══ 화면 ═══ 앱 안(XRN)에서만. 안에서 무슨 오류가 나도 이 카드만 사라지고 나머지 화면은 그대로 */
(function () {
  "use strict";
  if (typeof window === "undefined" || !window.document || !window.XRN || !window.BXLD || window.__bxld) return; window.__bxld = 1;
  var D = window.BXLD, U = "https://api.robinhood.com/marketdata/", bad = 0, T0 = 0;
  function get(k, d) { try { var v = localStorage.getItem("bx:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("bx:" + k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function px(v) { return !(v > 0) ? "-" : "$" + (v < 1 ? v.toFixed(4) : v.toFixed(2)); }
  function pct(v) { return (v < 0 ? "−" : "+") + Math.abs(v * 100).toFixed(0) + "%"; }
  function usd(v) { return v >= 1e6 ? "$" + (v / 1e6).toFixed(1) + "M" : "$" + Math.round(v / 1e3) + "K"; }

  function safe(f) { return function () { if (bad >= 6) return; try { return f.apply(null, arguments); } catch (e) { if (++bad >= 6) { clearInterval(T0); if (box) box.remove(); box = null; } } }; }   // 여섯 번 넘게 탈이 나면 이 카드만 치우고 멈춤

  /* ── 앱 통로 ── 답은 window.__xr(번호, 글)로 와요. 내 번호만 받고 나머지는 전부 원래 자리로 넘겨요 (sa.js·앱 코드가 쓰는 통로를 그대로 둠) */
  var WAIT = {}, old = Object.getOwnPropertyDescriptor(window, "__xr"), kept = old && !old.get ? old.value : null;
  function door(id, txt) { var f = WAIT[id], n; if (f) { delete WAIT[id]; var j = null; try { j = typeof txt === "string" ? (txt ? JSON.parse(txt) : null) : txt; } catch (e) {} return f(j); } n = old && old.get ? old.get.call(window) : kept; if (typeof n === "function" && n !== door) return n.apply(this, arguments); }
  try { Object.defineProperty(window, "__xr", { configurable: true, get: function () { return door; }, set: function (v) { if (v === door) return; if (old && old.set) old.set.call(window, v); else kept = v; } }); } catch (e) { return; }
  function ask(fn, args, ms) {
    return new Promise(function (ok) {
      if (!XRN[fn]) return ok(null); var id = "c" + (window.__kn = (window.__kn || 900000) + 1); WAIT[id] = ok;
      try { XRN[fn].apply(XRN, [id].concat(args || [])); } catch (e) { delete WAIT[id]; return ok(null); }
      setTimeout(function () { if (WAIT[id]) { delete WAIT[id]; ok(null); } }, ms || 14000);
    });
  }
  function req(u) { return ask("req", [U + u]); }

  /* ── 자료 ── */
  var N = null, RAW = {}, Q = {}, PC = {}, MYRK = null, rkAsk = 0, qAt = 0, barMin = -1, barAt = 0, busy = 0, okAt = 0, barOk = 0, extra = 0, loadAt = {}, dead = {}, S = [], R = [], upto = 0, doneAt = 0, startAt = Date.now(), told = {}, first = true, Z = { top: "", c: "", at: 0 }, topAt = 0;
  function rank() { var a = null; try { a = window.__rankList && window.__rankList(); } catch (e) {} if (a && a.r && (!MYRK || a.t >= MYRK.t)) return a; return MYRK; }
  function items() { return (window.__xD && window.__xD.items) || []; }
  function kis() { try { return !!(XRN.kisOn && XRN.kisOn()); } catch (e) { return false; } }
  /* 전날 종가: 로빈후드(프리장엔 '직전 본장 값', 본장엔 '전날 종가')를 쓰되, 한투 등락률로 거꾸로 셈한 값과 맞춰 봐요.
     둘이 다르면 높은 쪽: 낮은 쪽을 쓰면 주식을 병합한 날이나 어제 순위가 남아 있을 때 가짜 급등이 떠요 */
  function base(s) {
    var k = null, p = PC[s], b = 0, K = rank(), c; if (K && N.k !== "day") K.r.some(function (x) { return x.s === s && (k = x); }); if (N.k === "aft" && p) return p.r === 1 ? p.a : Math.max(p.a, p.a * p.r); if (k && k.last > 0 && k.rate > -99) b = k.last / (1 + k.rate / 100);
    if (!p) return b || (RAW[s] && RAW[s].pc) || (N.k === "day" && items().reduce(function (v, i) { return i.s === s && i.pc > 0 ? i.pc : v; }, 0)) || 0; c = p.a * p.r; if (b > 0 && Math.abs(b / p.a - 1) <= .03) return p.a; if (b > 0 && Math.abs(b / c - 1) <= .03) return c; return Math.max(p.a, c, b);
  }
  function prev(q) {                                                             // 개장 앞뒤 2분은 값이 바뀌는 중이라 안 읽음. 프리장에서 읽은 값이 있으면 밤새 그 값. r = 병합·분할 비율
    var a = +q.last_trade_price, d = +q.adjusted_previous_close, e = +q.previous_close;
    if ((N.k === "pre" || N.k === "day") && N.m <= 567 && a > 0) PC[q.symbol] = { a: a, r: d > 0 && e > 0 ? d / e : 1 }; else if ((N.k === "reg" || N.k === "aft") && N.m >= 572 && !PC[q.symbol] && (d || e) > 0) PC[q.symbol] = { a: d || e, r: 1 };
  }
  /* 볼 종목: 한투 순위 + 레이더 + 오늘 밤 이미 +30%를 넘긴 종목 (순위에서 빠져도 계속 봄). 많이 오른 순 30개까지 */
  function want() {
    var g = {}, L = [], K = rank(); function add(s, u) { if (!/^[A-Z.]{1,8}$/.test(s) || dead[s] > Date.now()) return; if (g[s] == null) L.push(s); g[s] = Math.max(g[s] || 0, u); }
    S.forEach(function (x) { if (x.hi / x.pc - 1 >= .3) add(x.s, x.g); });
    if (K && N.k !== "day") K.r.forEach(function (x) { var amt = x.tvol * x.last || 0; if (x.rate >= 18 && x.last >= .1 && !(amt > 0 && amt < 1e4)) add(x.s, x.rate / 100); });
    items().forEach(function (it) { var h = Math.max(it.rh || 0, it.hi || 0); if (it.pc > 0 && h / it.pc - 1 >= .18) add(it.s, it.rh / it.pc - 1); });
    return L.sort(function (a, b) { return g[b] - g[a]; }).slice(0, N.k === "day" ? 15 : 30);          // 데이장: 한투 순위는 어제 것일 수 있어 안 쓰고, 한 종목씩 받으므로 15개까지
  }
  function put(d) {
    ((d && d.results) || []).forEach(function (r) {
      if (!r || !r.symbol) return; var o = RAW[r.symbol] || (RAW[r.symbol] = { m: {}, pc: 0 }); if (+r.previous_close_price > 0) o.pc = +r.previous_close_price;
      (r.historicals || []).forEach(function (x) { if (x.interpolated) return; var e = D.et(Date.parse(x.begins_at)), c = +x.close_price; if (e.d === N.d && e.m >= 240 && c > 0) o.m[e.m] = [e.m, +x.open_price, +x.high_price, +x.low_price, c, +x.volume || 0]; });
    });
  }
  /* 한 묶음이 통째로 실패하면(모르는 종목이 끼었을 때) 반으로 나눠 다시. 인터넷이 끊긴 것 같으면 나누지 않고 나중에 다시 */
  function bars(L, span) {
    if (!L.length) return Promise.resolve(); var t = Date.now();
    return req("historicals/?symbols=" + L.join(",") + "&interval=minute&span=" + span + "&bounds=24_7").then(function (d) {
      var n = Date.now(), h = L.length >> 1; if (d && d.results) { okAt = barOk = n; put(d); L.forEach(function (s) { loadAt[s] = n; }); return; }
      if (n - t > 8e3 || n - okAt > 6e4 || ++extra > 8) return; if (L.length === 1) { dead[L[0]] = n + 6e5; return; }
      return bars(L.slice(0, h), span).then(function () { return bars(L.slice(h), span); });
    });
  }
  function cut(L, n) { var o = []; for (var i = 0; i < L.length; i += n) o.push(L.slice(i, i + n)); return o; }
  function pull() {                                                              // 처음 보거나 50분 넘게 못 받은 종목은 밤 처음부터, 나머지는 최근 1시간만
    var L = want(), t = Date.now(), nw = L.filter(function (s) { return !(t - loadAt[s] < 50 * 6e4); }), od = L.filter(function (s) { return t - loadAt[s] < 50 * 6e4; }), chain = Promise.resolve();
    busy = t; barAt = t; extra = 0; cut(nw, 10).forEach(function (c) { chain = chain.then(function () { return bars(c, "day"); }); });
    return Promise.all([chain].concat(cut(od, 20).map(function (c) { return bars(c, "hour"); }))).then(function () { busy = 0; if (barOk >= t) think(true); }, function () { busy = 0; });
  }
  /* 데이장: 한투 1분봉 (kbar.js). 새 자료가 오면 다시 셈 */
  function day() {
    var L = want(), t = 0, all = true; if (!window.BXKB || !BXKB.on()) return; BXKB.want("lead", L);
    L.forEach(function (s) { var o, a = BXKB.at(s); if (!BXKB.tried(s)) all = false; if (!a || a <= (loadAt[s] || 0)) return; loadAt[s] = a; t = a; o = RAW[s] || (RAW[s] = { m: {}, pc: 0 }); BXKB.bars(s).forEach(function (b) { var n = D.night(b[0]); if (n.d === N.d && n.k === "day") o.m[n.m] = [n.m, b[1], b[2], b[3], b[4], b[5]]; }); });
    if (t) barOk = okAt = t; if (L.length && all && (t || upto !== N.m - 1) && L.some(function (s) { return PC[s]; })) think(true);
  }
  function quotes() {
    var L = want(), top = R.slice(0, 8).map(function (r) { return r.s; }), g = {}, got = 0, A = top.concat(L).filter(function (s) { return !g[s] && (g[s] = 1); }); if (!A.length) return Promise.resolve();
    return Promise.all(cut(A, 20).map(function (c) { return req("quotes/?bounds=24_5&symbols=" + c.join(",")).then(function (d) {
      if (!d || !d.results) return; got = okAt = Date.now(); d.results.forEach(function (q) { if (!q || !q.symbol) return; prev(q); Q[q.symbol] = { p: (N.k === "reg" ? +q.last_trade_price : +q.last_non_reg_trade_price || +q.last_extended_hours_trade_price) || 0, t: got, halt: !!q.trading_halted }; });
    }); })).then(function () { if (got) think(false); });
  }

  /* ── 계산 ── */
  var think = safe(function (all) {
    if (!N || !N.k || (!all && !barOk)) return; var n = Date.now(), m = N.m, cq = {}, L; if (!all && !S.length) return;      // 첫 답은 1분봉을 다 받은 뒤에 (반만 받고 순위를 매기면 확률이 부풀어요)
    if (all || upto !== m - 1) {
      L = Object.keys(RAW).map(function (s) { var o = RAW[s], pc = base(s), A = Object.keys(o.m).map(Number).filter(function (k) { return k < m; }).sort(function (a, b) { return a - b; }).map(function (k) { return o.m[k]; }); return { s: s, pc: pc, A: A }; }).filter(function (x) { return x.pc > 0 && x.A.length; });
      S = D.scan(L, m - 1, D.RH, N.last); upto = m - 1;
    }
    if (N.k !== "day") Object.keys(Q).forEach(function (s) { if (n - Q[s].t < 3e4) cq[s] = Q[s].p; }); /* 데이장 값은 한투 봉만 */ R = D.live(S, m, cq, D.RH, N.last); if (S.length) doneAt = n;
    R.forEach(function (r) { var hit = -1; [0, 1, 2].forEach(function (k) { var id = N.d + (N.k === "day" ? "D" : "") + r.s + k; if (!r.on[k] || told[id]) return; told[id] = n; if (!first && m - r.on[k] <= 3) hit = k; }); if (hit >= 0) ring(r, hit); });   // 한꺼번에 두 단계를 오르면 높은 단계 소리만
    if (S.length && m <= N.last && D.seat(Z, R[0].p >= .3 ? R[0].s : "", n)) { topAt = n; if (!first) ring(R[0], 3); } if (S.length) first = false;
    if (S.length && all && N.k !== "day") set("ldlast", { d: N.d, m: m, L: R.filter(function (r) { return r.on[2]; }).slice(0, 3).map(function (r) { return { s: r.s, on: r.on, hi: r.hi / r.x.pc - 1 }; }) });
    paint();
  });

  /* ── 소리 ── 처음엔 꺼져 있고, 카드의 종을 눌러야 켜져요. 앱을 보고 있을 때만. 울리는 동안 카드를 누르면 멈춰요
     버터 12/22 18:43 "더 긴 소리로" · 18:47 "단계별로 소리 울려줘. 오를 때랑 자리 바뀔 때"
     조짐 낮은 한 음 3초 · 유력 두 음 8초 · 대장 볼레로 20초(12/23) · 1위 바뀜 내려가는 두 음 4초. 종목 이름은 소리가 끝난 뒤에
     버터 12/23 16:1x "볼레로 앞에 띠또 떼또 없애, 볼레로로만" → 조짐·유력·1위 바뀜은 소리도 말도 진동도 없음. 종을 켤 때도 볼레로만. 🎯 살 자리만 따로 울림 */
  var SND = [[[660], .95, 3], [[880, 1175], .36, 11], [[880, 1109, 1319], .3, 17], [[1175, 784], .42, 5], [[784, 988, 1319, 1319], .22, 9]], RANK = [0, 2, 3, 1, 4], SAY = ["Early. ", "Watch. ", "Leader. ", "New top. ", "Test signal. "], BUZZ = [[250], [250, 120, 250], [250, 120, 250, 120, 250], [120, 80, 120], [400, 100, 400, 100, 400]];   // 다섯째 = 🎯 살 자리(spot.js), 올라가는 음 8초. 가장 먼저
  var AC = null, OS = [], VT = [], endAt = 0, cur = -1, more = 0, boEnd = 0;
  function ringing() { return !!AC && endAt > AC.currentTime; }
  function hush() { OS.forEach(function (o) { try { o.stop(); } catch (e) {} }); VT.forEach(clearTimeout); OS = []; VT = []; endAt = boEnd = 0; cur = -1; }
  /* 볼레로 (버터 12/23): bolero.mp3 = 첫 주제 앞 8마디 20초(버터 "알림 소리 20초로"), 한 소절이 끝나는 자리까지. 플루트에 이어 오보에, 작은북, 뜯는 현. 못 받았을 때만 같은 가락을 여기서 소리로 만듦 [음, 16분음표 몇 개] */
  var HZ = { c: 262, d: 294, e: 330, f: 349, g: 392, a: 440, b: 494, C: 523, D: 587 }, BO = "C6 b1 C1 D1 C1 b1 a1 C2 C1 a1 C6 b1 C1 a1 g1 e1 f1 g9 f1 e1 d1 e1 f1 g1 a1 g9 a1 b1 a1 g1 f1 e1 d1 e1 d1 c4 c1 d1 e2 f2 d4 g20".split(" "), MP = null, mpAsk = 0;
  function load(then) {
    var done = 0; function go() { if (!done) { done = 1; then && then(); } } if (MP || !window.fetch) return go(); setTimeout(go, 2500); if (mpAsk && Date.now() - mpAsk < 3000) return; mpAsk = Date.now();
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); fetch("bolero.mp3?3").then(function (x) { if (!x.ok) throw 0; return x.arrayBuffer(); }).then(function (b) { AC.decodeAudioData(b, function (d) { MP = d; go(); }, go); }).catch(go); } catch (e) { go(); }
  }
  function bolero(t, few) {                                                      // 끝나는 시각을 돌려줌. few = 종을 켤 때 앞 두 마디만
    var u = 5 / 24, x = 0, o, g = AC.createGain(), len; g.connect(AC.destination);
    if (MP) { len = few ? 24 * u : MP.duration; o = AC.createBufferSource(); o.buffer = MP; o.connect(g); g.gain.setValueAtTime(.9, t); g.gain.setValueAtTime(.9, t + len - .3); g.gain.linearRampToValueAtTime(0, t + len); o.start(t); o.stop(o.__end = t + len); OS.push(o); return t + len; }
    BO.forEach(function (n) { var l = +n.slice(1), a = t + x * u, d = l * u; if (few && x >= 24) return; x += l; o = AC.createOscillator(); g = AC.createGain(); o.type = "triangle"; o.frequency.value = HZ[n[0]] * 2; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.2, a + .02); g.gain.setValueAtTime(.2, a + d * .85); g.gain.linearRampToValueAtTime(0, a + d); o.connect(g); g.connect(AC.destination); o.start(a); o.stop(o.__end = a + d); OS.push(o); }); return t + x * u;
  }
  function beep(k, few) {                                                        // 끝날 때까지 몇 ms인지 돌려줌. 앞 소리가 남아 있으면 그 뒤에 이어서. few = 미리 듣기로 몇 번만
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); var P = SND[k], c = AC.currentTime, t = ringing() ? endAt + .3 : c, n = P[0].length * (few || P[2]), on = Math.min(.6, P[1] * .88);
      OS = OS.filter(function (o) { return o.__end > c; }); if (t - c > 60) return 0; if (k === 2 && !few && boEnd > c) return (endAt - c) * 1000 + ++more * 2500;   // 볼레로가 울리는 중에 다른 대장이 켜져도 이어 울리지 않음: 합쳐서 20초, 이름만 차례로 (버터 12/24 "볼레로 알람 20초로")
      if (k === 2) { more = 0; endAt = bolero(t, few); if (!few) boEnd = endAt; return (endAt - c) * 1000; }
      for (var i = 0; i < n; i++) { var o = AC.createOscillator(), g = AC.createGain(), s = t + i * P[1]; o.frequency.value = P[0][i % P[0].length]; g.gain.setValueAtTime(.15, s); g.gain.setValueAtTime(.15, s + on * .85); g.gain.linearRampToValueAtTime(0, s + on); o.connect(g); g.connect(AC.destination); o.start(s); o.stop(o.__end = s + on + .01); OS.push(o); }
      endAt = t + n * P[1]; return (endAt - c) * 1000;
    } catch (e) { return 0; }
  }
  function ring(r, k, say) {                                                          // k: 0 조짐 · 1 유력 · 2 대장 · 3 1위 바뀜. 더 중요한 소리가 오면 울리던 것을 끊고 바로
    if (!get("ldsnd", 0) || (k !== 2 && k !== 4)) return; try { navigator.vibrate && navigator.vibrate(BUZZ[k]); } catch (e) {}
    if (ringing() && cur >= 0 && RANK[k] > RANK[cur]) hush(); if (cur < 0 || !ringing() || RANK[k] > RANK[cur]) cur = k;
    VT.push(setTimeout(function () { try { if (get("ldsnd", 0) && XRN.speak) XRN.speak((say || SAY[k]) + r.s.split("").join(" ")); } catch (e) {} }, beep(k) + 200));
  }

  /* ── 카드 ── 앞 화면(메인)에서만, '지속 급등' 칸 바로 위 */
  var box = null, open = "", NAME = ["👀 조짐", "🔥 유력", "👑 대장"];
  function shown() { var v = document.querySelector("nav button.on"), x = document.getElementById("xtp"), mn = document.getElementById("main"); return !!(mn && v && v.dataset.v === "alert" && mn.style.display !== "none" && !(x && x.style.display !== "none")); }
  function when(r) { var a = [], top = -1; [0, 1, 2].forEach(function (k) { if (!r.on[k]) return; top = k; if (k === 2 || r.on[k] !== r.on[k + 1]) a.push(D.hm(N.d, r.on[k]) + " " + D.STEP[k][1]); }); if (a.length && r.step < top) a.push("지금 " + (r.step < 0 ? "식음" : D.STEP[r.step][1])); return a.join(" → "); }
  /* 유력·대장은 크게, 조짐과 식은 것은 한 줄로 작게 (앞 화면 자리를 아끼려고). 누르면 그 종목으로 가고 (버터 12/22 18:50), ▾나 점을 누르면 조짐 네 가지가 펼쳐져요 */
  function row(r) {
    var st = r.step, off = r.hi > 0 ? 1 - r.px / r.hi : 0, fresh = r.on[2] || r.on[1] || r.on[0], seat = r.s === Z.top && topAt && Date.now() - topAt < 3e5, nw = fresh && N.m - fresh <= 5, q = Q[r.s], sg = r.sign, kr = rank(), big = st > 0 || open === r.s, L, w = when(r);
    var tag = '<b class="ld-s">' + esc(r.s) + '</b><span class="ld-t t' + st + '">' + (st < 0 ? "식음" : NAME[st]) + "</span>" + (seat ? '<span class="ld-n">1위로</span>' : nw ? '<span class="ld-n">방금</span>' : "") + (q && q.halt ? '<span class="ld-n">멈춤</span>' : ""), num = '<span class="ld-p">' + Math.round(r.p * 100) + "<i>%</i></span>", up = '<b class="' + (r.g >= 0 ? "u" : "d") + '">' + pct(r.g) + "</b> · " + px(r.px);
    var h = '<div class="ld-r' + (st === 2 ? " k" : "") + (big ? "" : " s") + '" data-ld="' + esc(r.s) + '"><div class="ld-a">' + tag + (big ? '<em>' + (N.k === "day" ? "데이장 " : "") + '대장 확률</em>' : '<span class="ld-m">' + up + "</span>") + num + '<button type="button" class="ld-x" data-ldm="' + esc(r.s) + '" aria-expanded="' + (open === r.s) + '" aria-label="' + esc(r.s) + ' 조짐 네 가지">' + (open === r.s ? "▴" : "▾") + "</button></div>";
    if (big) h += '<div class="ld-b"><span>' + up + " · 고점에서 " + (off < .005 ? "0%" : "−" + Math.round(off * 100) + "%") + '</span><span class="ld-l" data-ldm="' + esc(r.s) + '" aria-label="조짐 ' + r.lit + '개">' + sg.map(function (v) { return "<i" + (v ? ' class="on"' : "") + "></i>"; }).join("") + "</span></div>" + (w ? '<div class="ld-c">' + w + "</div>" : "");
    if (open === r.s) {
      L = [[sg[0], "오른 순위 3등 안", r.rank ? "지금 " + r.rank + "등" : "거래가 아직 적어요"], [sg[1], "+80% 넘게 오름", "지금 " + pct(r.g)], [sg[2], (r.rank && r.rank <= 3 ? "4등" : "3등") + "보다 1.5배 높음", "지금 " + ((1 + r.g) / (1 + r.next)).toFixed(1) + "배"], [sg[3], "+50% 위에서 30분 버팀", r.held ? r.held + "분째" : "아직 +50% 아래"]];
      h += '<div class="ld-d">' + L.map(function (x) { return '<div class="' + (x[0] ? "on" : "") + '"><i></i><span>' + x[1] + "</span><em>" + x[2] + "</em></div>"; }).join("") + '<div class="x"><span>10분 사이 ' + pct(r.jump) + " · 5분 거래대금 " + usd(r.a5) + (kr && !kr.r.some(function (x) { return x.s === r.s; }) ? " · 한투 순위엔 없음" : "") + '</span></div><button type="button" class="ld-go" data-ldgo="' + esc(r.s) + '">' + esc(r.s) + " 차트 보기</button></div>";
    }
    return h + "</div>";
  }
  function html() {
    var fold = get("ldfold", 0), snd = get("ldsnd", 0), L = R.filter(function (r) { return r.p >= .3 || (r.on[1] && r.p >= .15); }).slice(0, 4), one = R[0], d = doneAt ? new Date(doneAt + 9 * 36e5).toISOString().slice(11, 19) : "", lastN = get("ldlast", null), sub, body = "", h;
    if (!N.k) { sub = lastN && lastN.L && lastN.L.length ? "지난번 " + lastN.L.map(function (x) { return x.s + " " + D.hm(lastN.d, x.on[2]); }).join(" · ") : "쉬는 날이에요"; return '<div class="ld-h"><b>👑 대장 감지</b><small>' + esc(sub) + "</small><span>" + +N.next.slice(5, 7) + "/" + +N.next.slice(8) + " " + D.hm(N.next, -240) + "부터</span></div>"; }
    sub = !doneAt ? "순위와 1분봉 받는 중" : N.m >= 570 && N.m < 575 ? D.hm(N.d, 575) + "에 다시 셈" : ({ day: "데이장 · ", pre: "", reg: "", aft: "애프터 · " })[N.k] + d + " · " + S.length + "종목 비교";
    if (!kis()) sub = N.k === "day" ? "데이장은 한투 키가 있어야 볼 수 있어요" : sub + " · 레이더 목록만"; if (doneAt && Date.now() - doneAt > 9e4) sub = "⚠ " + d + "부터 새 값이 안 와요"; else if (S.length && Date.now() - barOk > 18e4) sub = "⚠ " + new Date(barOk + 9 * 36e5).toISOString().slice(11, 16) + "부터 1분봉이 안 와요";
    h = '<div class="ld-h"><b>👑 대장 감지</b><small>' + esc(sub) + '</small><button type="button" data-ldx="snd" aria-label="소리">' + (snd ? "🔔 켬" : "🔕 끔") + '</button><button type="button" data-ldx="fold">' + (fold ? "펼치기" : "접기") + "</button></div>";
    if (fold) return h + (L.length ? '<div class="ld-f">' + L.map(function (r) { return '<span data-ld="' + esc(r.s) + '"><b>' + esc(r.s) + "</b> " + Math.round(r.p * 100) + "%</span>"; }).join("") + "</div>" : "");
    if (L.length) body = L.map(row).join(""); else if (doneAt) body = '<div class="ld-e"' + (one && one.g > 0 ? ' data-ld="' + esc(one.s) + '"' : "") + ">아직 대장 후보가 없어요." + (one && one.g > 0 ? " 지금 가장 가까운 종목은 <u>" + esc(one.s) + "</u> " + pct(one.g) + " (" + Math.round(one.p * 100) + "%)" : "") + "</div>";
    else body = '<div class="ld-e">' + (Date.now() - startAt < 4e4 ? "잠시만요. 처음엔 10초쯤 걸려요." : "시세를 못 받고 있어요. 계속 다시 해 볼게요.") + "</div>";
    return h + body + '<div class="ld-w" data-ldx="why">' + (N.k === "day" ? "데이장 대장은 본장까지 잘 안 이어졌어요 (19번 중 1번). " : "") + '켜지자마자 사면 손해였어요. 눌린 뒤 바닥을 기다려요. <u>왜요?</u></div>';
  }
  function paint() {
    if (!shown()) { if (box) box.style.display = "none"; return; } var main = document.getElementById("main"), t4 = document.getElementById("xt4"), ref = t4 && t4.parentNode === main.parentNode ? t4 : main, h;
    if (!box) { box = document.createElement("div"); box.id = "bxld"; box.addEventListener("click", tap); } if (box.nextSibling !== ref) main.parentNode.insertBefore(box, ref); box.style.display = "";
    h = html(); if (box.__h !== h) { box.innerHTML = h; box.__h = h; }
  }
  function jump(s) { if (window.bixGoMain) window.bixGoMain(s); }                   // 앞 화면 목록의 그 종목을 펼침. 목록에 없으면 앱이 분석 창을 엶
  function tap(e) {
    var b = e.target.closest("[data-ldx]"), g = e.target.closest("[data-ldgo]"), x4 = e.target.closest("[data-ldm]"), r = e.target.closest("[data-ld]"); e.stopPropagation(); if (ringing()) { hush(); if (b && b.dataset.ldx === "snd") return; }   // 울리는 중에 종을 누르면 소리만 멈추고 종은 켜진 채
    if (g) return jump(g.dataset.ldgo);
    if (b && b.dataset.ldx === "fold") set("ldfold", get("ldfold", 0) ? 0 : 1); else if (b && b.dataset.ldx === "snd") { var on = get("ldsnd", 0) ? 0 : 1; set("ldsnd", on); if (on) { load(function () { if (get("ldsnd", 0)) beep(2, 2); }); try { navigator.vibrate && navigator.vibrate(200); } catch (x) {} } else hush(); } else if (b && b.dataset.ldx === "why") return why(); else if (x4) open = open === x4.dataset.ldm ? "" : x4.dataset.ldm; else if (r && !e.target.closest(".ld-d")) return jump(r.dataset.ld);
    paint();
  }
  function why() {
    if (!window.bixRules) return;
    window.bixRules("대장 감지는 이렇게 봐요", ["확률은 오늘 밤 남은 시간의 절반 넘게 오른 폭 3등 안에 있을 가능성이에요", "노란 점은 조짐이에요. 3등 안, +80% 넘음, 4등보다 1.5배 높음, +50% 위에서 30분 버팀", "본장에서 점이 4개면 100번 중 97번, 3개면 84번, 2개면 58번 맞았어요. 프리장은 79번, 58번, 35번이에요", "막 켜진 순간만 보면 조짐 38%, 유력 49%, 대장 74%가 맞았어요",
      "하루 종일 봐요. 데이장(10:00~18:00)은 레이더 종목을 한투 분봉으로 따로 세고 18:00에 새로 시작해요. 6일 시험에서 데이장에 유력이나 대장으로 켜진 19번 중 13번은 남은 데이장 동안 3등 안을 지켰지만, 본장까지 간 것은 1번이에요", "소리는 대장이 켜질 때 라벨의 볼레로 첫 소절(20초)예요. 🎯 연습 신호가 뜨면 올라가는 음이 8초 따로 울려요. 조짐, 유력, 1위 바뀜은 카드에만 보이고 소리는 안 나요. 앱을 보고 있을 때만 나고, 카드를 누르면 멈춰요", "켜진 순간 바로 사면 손해였어요. 이미 많이 오른 뒤라 마감까지 절반은 10% 넘게 내려왔어요", "11월 11일~12월 18일 27밤 시험이에요. 본장 전에 꺼진 종목이 자료에 적어서 프리장 숫자는 조금 후할 수 있고, 앞으로도 똑같다는 뜻은 아니에요"]);
  }

  /* ── 켜기 ── */
  var css = document.createElement("style"); css.textContent = "#bxld{background:#111D33;border:1px solid #1E2E4C;border-radius:16px;padding:10px;margin:8px 0 10px}#bxld .ld-h{display:flex;align-items:center;gap:6px;margin:0 2px}#bxld .ld-h b{font-size:16px;color:#E8EEF8;white-space:nowrap}#bxld .ld-h small{font-size:11.5px;color:#8A9AB3;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#bxld .ld-h span{font-size:12px;color:#8A9AB3;white-space:nowrap}" +
    "#bxld button{font:inherit;font-size:12px;font-weight:700;color:#DDE5F2;background:#16243C;border:1px solid #26385A;border-radius:12px;padding:4px 10px;white-space:nowrap}#bxld .ld-r{background:#0E1930;border:1px solid #1E2E4C;border-radius:12px;padding:8px 10px;margin-top:8px;cursor:pointer}#bxld .ld-r.k{border-color:#F5C451}#bxld .ld-r.s{padding:5px 10px}#bxld .ld-r.s .ld-s{font-size:15px}#bxld .ld-r.s .ld-p{font-size:15px}#bxld .ld-m{font-size:13px;color:#C9D3E3;margin-left:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;font-variant-numeric:tabular-nums}#bxld .u{color:#FF4D4F}#bxld .d{color:#4D8DFF}#bxld .ld-a{display:flex;align-items:center;gap:6px}#bxld .ld-a em{font-style:normal;font-size:11.5px;color:#8A9AB3;margin-left:auto;white-space:nowrap;overflow:hidden;min-width:0}#bxld .ld-a em+.ld-p{margin-left:0}#bxld .ld-s{font-size:19px;font-weight:900;color:#fff;letter-spacing:.2px}" +
    "#bxld .ld-t{font-size:12px;font-weight:800;border-radius:8px;padding:1px 7px;color:#C9D3E3;background:#1E2E4C;white-space:nowrap}#bxld .ld-t.t1{color:#0B1628;background:#FB923C}#bxld .ld-t.t2{color:#0B1628;background:#F5C451}#bxld .ld-n{font-size:11px;font-weight:800;color:#F5C451;border:1px solid #F5C451;border-radius:8px;padding:0 6px;white-space:nowrap}#bxld .ld-p{margin-left:auto;font-size:21px;font-weight:900;color:#fff;font-variant-numeric:tabular-nums}#bxld .ld-x{padding:0!important;width:34px;height:30px;margin:-4px 0;border-color:transparent!important;background:none!important;color:#8A9AB3!important;font-size:15px!important;flex:none}#bxld .ld-l{padding:6px 2px;margin-top:-6px;margin-bottom:-6px}#bxld .ld-e u{color:#6CB6FF;text-decoration:none;font-weight:800}#bxld .ld-f span{padding:5px 0}#bxld .ld-p i{font-style:normal;font-size:12px;color:#8A9AB3;margin-left:1px}" +
    "#bxld .ld-b{display:flex;align-items:center;gap:8px;font-size:13px;color:#C9D3E3;margin-top:2px;font-variant-numeric:tabular-nums}#bxld .ld-l{margin-left:auto;display:flex;gap:4px;flex:none}#bxld .ld-l i,#bxld .ld-d i{width:9px;height:9px;border-radius:50%;background:#26385A;display:block;flex:none}#bxld .ld-l i.on,#bxld .ld-d .on i{background:#F5C451}#bxld .ld-c{font-size:12px;color:#8A9AB3;margin-top:2px}" +
    "#bxld .ld-d{border-top:1px solid #1E2E4C;margin-top:8px;padding-top:6px}#bxld .ld-d>div{display:flex;align-items:center;gap:8px;font-size:13px;color:#8A9AB3;padding:3px 0}#bxld .ld-d>div.on{color:#E8EEF8}#bxld .ld-d em{font-style:normal;margin-left:auto;text-align:right;font-variant-numeric:tabular-nums}#bxld .ld-d .x{font-size:12px}#bxld .ld-go{width:100%;margin-top:6px;padding:9px!important;font-size:13.5px!important}#bxld .ld-e{font-size:13px;color:#A9B5C9;padding:8px 2px 2px}#bxld .ld-w{font-size:11.5px;color:#8A9AB3;line-height:1.5;margin:8px 2px 0}#bxld .ld-w u{color:#6CB6FF;text-decoration:none;font-weight:700}#bxld .ld-f{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;color:#C9D3E3;margin:6px 2px 0}#bxld .ld-f b{color:#fff}";
  document.head.appendChild(css);
  var tick = safe(function () {
    var t = Date.now(), z = D.night(t), K = rank(), L; if (N && (N.d !== z.d || (N.k === "day") !== (z.k === "day"))) {          // 데이장 대장은 본장까지 잘 안 이어져서(19번 중 1번) 18:00에 새로 셈
      RAW = {}; Q = {}; PC = {}; loadAt = {}; dead = {}; S = []; R = []; told = {}; doneAt = barOk = 0; first = true; barMin = -1; open = ""; Z = { top: "", c: "", at: 0 }; topAt = 0; } N = z;
    if (document.hidden) return; if (!z.k || !(shown() || get("ldsnd", 0) || window.__nowBell)) return paint();   // 카드가 안 보이고 소리도 꺼져 있으면 아무것도 안 받아요
    if (z.k === "day") { L = want(); if (!L.length && !S.length && window.__xD) doneAt = t; if (t - qAt > 1e4) { qAt = t; quotes(); } day(); if (z.s % 2 === 0) paint(); return; }
    if (!shown() && kis() && XRN.kisRank && t - Math.max(rkAsk, K ? K.t : 0) > 45e3) { rkAsk = t; ask("kisRank", [], 25000).then(function (j) { if (j && j.r && j.r.length) MYRK = j; }); }   // 앞 화면에선 앱이 30초마다 받으므로 안 부름. 소리를 켜고 다른 탭을 볼 때만 45초에 한 번
    L = want(); var nw = L.some(function (s) { return !loadAt[s]; }); if (!L.length && !S.length && (K || window.__xD)) doneAt = t;                    // 크게 오른 종목이 하나도 없음
    if (L.length && !(busy && t - busy < 9e4) && ((z.m !== barMin && z.s >= 3) || (nw && t - barAt > (barOk >= barAt ? 5e3 : 3e4)))) { barMin = z.m; pull(); }
    if (t - qAt > 1e4) { qAt = t; quotes(); } if (z.s % 2 === 0) paint();
  });
  T0 = setInterval(tick, 1000); setTimeout(tick, 300); document.addEventListener("click", function () { setTimeout(safe(paint), 60); }); document.addEventListener("visibilitychange", function () { if (!document.hidden) { qAt = 0; tick(); } });
  if (get("ldsnd", 0)) load();
  D.ring = function (s, say) { ring({ s: s }, 4, say); };
  D.state = function () { return { N: N, S: S, R: R, want: want(), base: base, bad: bad, doneAt: doneAt }; };
})();
