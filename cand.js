/* 🌱 대장 후보 (아이 12/23, 버터 "대장이 됐을 때 보는 거 말고 대장으로 가는 과정에 있는 애들을 뽑아서 대장판에" · "후보 5~6개 … 떨어지면 탈락" · "많이 올랐다가 아니라 낌새")
   아직 +5~30%인 종목만 점수를 매겨 위 6개를 줄 세움. 많이 떨어지거나 밀리면 탈락, +50%를 넘으면 대장 감지로 올라감
   12/28 버터 "더 나은 거라고 판단이 되면 앱에 반영해": 점수를 회전율(그 밤 데이장부터 거래량 ÷ 유통주식)로 바꿈. 옛 점수는 o.old로만 남김
   위쪽 계산은 시험(butter-team 연구/대장조건/후보판_앱그대로.mjs, 연구/대장열쇠_1228)이 그대로 불러 씀. 보기만. 주문·소리·텔레그램·봇은 안 건드림 */
(function (g, f) { if (typeof module === "object" && module.exports) module.exports = f(); else g.BXCD = f(); })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var LO = .05, HI = .3, TOP = .5, SIZE = 6, SEAT = 9, WAIT = 10, FALL = .2, MIN = .04;
  /* 순서: 기본 · 평소 거래대금이 작음 · 10분 거래대금(본장) · 20일 고점까지 남은 거리 · 본장 · 본장에서 지난 시간 */
  var W = [-2.747, 0.533, 0.093, 1.663, -0.842, -2.993];
  function cl(v, a, b) { return Math.min(b, Math.max(a, v)); }
  /* r: {px, h20(오늘 전 20일 고점), v20(평소 하루 거래대금), v10(10분 거래대금), m(동부 분)} */
  function feat(r) { var reg = r.m >= 570 && r.m < 960; return [1, -cl(Math.log(Math.max(r.v20, 1e4) / 1e6), -4, 4), reg ? cl(Math.log(Math.max(r.v10, 1e3) / 3e5), -4, 3) : 0, r.h20 > 0 ? cl(Math.log(r.h20 / r.px), 0, 1.5) : 0, +reg, reg ? (r.m - 570) / 390 : 0]; }
  function score(r, w) { var f = feat(r), s = 0, i; w = w || W; for (i = 0; i < f.length; i++) s += w[i] * f[i]; return 1 / (1 + Math.exp(-s)); }
  /* 밤 처음부터 1분씩. L: [{s, pc, h20, v20, A: [[분, 시, 고, 저, 종, 거래량]…]}], o: {from, amt(본장 거래대금 아래 문턱), vol(거래량 곱하기), w, each}
     L에 fl(유통주식)·dv(프리 앞 데이장 거래량)을 더하면 회전율로 세움
     → {on: [지금 판, 점수 높은 순], gone: [탈락·올라감, 최근 것부터], n: 견준 종목 수} */
  function run(L, upto, o) {
    o = o || {}; var least = o.old || o.w ? MIN : 1e-9, K = o.vol || 1, S = L.map(function (x) { return { x: x, s: x.s, i: 0, px: 0, hi: 0, reg: 0, V: new Float64Array(1441), sum: 0, run: 0, on: 0, bad: 0, lo: 0, again: 0, vs: 0 }; }), gone = [], m, n = 0;
    for (m = o.from == null ? 240 : o.from; m <= upto; m++) {
      S.forEach(function (r) {
        var A = r.x.A, b; while (r.i < A.length && A[r.i][0] <= m) { b = A[r.i++]; if (b[0] < (o.from == null ? 240 : o.from)) continue; r.px = b[4]; r.vs += b[5]; r.sum += b[4] * b[5] * K; if (b[0] >= 570) r.reg += b[4] * b[5] * K; if (b[4] > r.hi) { r.hi = b[4]; r.lo = b[4]; } r.lo = Math.min(r.lo, b[4]); }
        r.V[m + 240] = r.sum; r.m = m; r.g = r.px > 0 ? r.px / r.x.pc - 1 : -1; r.top = r.hi > 0 ? r.hi / r.x.pc - 1 : -1; r.off = r.hi > 0 ? 1 - r.px / r.hi : 0; r.v10 = r.sum - (r.V[Math.max(0, m + 230)] || 0); r.h20 = r.x.h20; r.v20 = r.x.v20; r.again = r.top >= .15 && r.lo < r.hi * .9 && r.px > r.lo * 1.05;
        r.ok = r.px >= .1 && r.v20 > 0 && r.g >= LO && r.top < TOP && !(m >= 575 && m < 960 && r.reg < (o.amt || 1e5)) && (r.on || r.g < HI && r.off < FALL); if (m < 570 || m >= 575) r.p = !(r.px > 0 && r.v20 > 0) ? 0 : o.old || o.w ? score(r, o.w) : r.x.fl > 0 ? ((r.x.dv || 0) + r.vs) / r.x.fl : 0;      // 개장 뒤 5분은 거래대금이 덜 모여 앞 점수 그대로
      });
      if (m >= 570 && m < 575) { S.forEach(function (r) { r.run = 0; }); continue; }
      var T = S.filter(function (r) { return r.ok; }).sort(function (a, b) { return b.p - a.p || b.g - a.g; }); n = T.length;
      S.forEach(function (r) {
        var j = r.ok ? T.indexOf(r) : 99, why = ""; if (r.on) {
          r.bad = j >= SEAT || r.p < least * .6 ? r.bad + 1 : 0; if (r.g > r.best) r.best = r.g; why = r.top >= TOP ? "up" : r.off >= FALL ? "fall" : r.g < LO * .6 ? "back" : r.bad >= WAIT ? "out" : "";
          if (why) { gone.unshift({ s: r.s, why: why, m: m, at: r.on, px: r.px, was: r.was, off: r.off }); r.on = 0; r.run = 0; r.rest = m + 30; }                       // 탈락하면 30분 쉬었다 다시 들어올 수 있음
          return; }
        r.run = j < SIZE && r.p >= least && !(r.rest > m) ? r.run + 1 : 0; if (r.run >= 2) { r.on = m || .1; r.was = r.px; r.best = r.g; r.bad = 0; if (o.each) o.each(r, m); }
      });
    }
    return { on: S.filter(function (r) { return r.on; }).sort(function (a, b) { return b.p - a.p || b.g - a.g; }), gone: gone, n: n };
  }
  /* 일봉 [[날짜, 시, 고, 저, 종, 거래량]…] (오늘 전까지만) → 평소 거래대금·20일 고점·전날 종가·5일 안 급등·며칠 매집 */
  function daily(D) {
    var y = D.slice(-21), z = y.slice(-20), v = z.map(function (b) { return b[4] * b[5]; }), mean = function (a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 0; }, last = y[y.length - 1], ran = 0, i; if (!z.length) return null;
    for (i = Math.max(1, y.length - 5); i < y.length; i++) if (y[i][2] / y[i - 1][4] - 1 >= .3) ran = y.length - i;                                                     // 1 = 어제
    var p5 = y.length > 5 ? last[4] / y[y.length - 6][4] - 1 : 0; return { pc: last[4], v20: mean(v), h20: Math.max.apply(0, z.map(function (b) { return b[2]; })), ran: ran, quiet: z.length >= 15 && !ran && mean(v.slice(-3)) >= 1.5 * mean(v.slice(0, -3)) && Math.abs(p5) < .1 };
  }
  return { W: W, feat: feat, score: score, run: run, daily: daily, LO: LO, HI: HI, TOP: TOP, FALL: FALL, SIZE: SIZE };
});

/* ═══ 화면 ═══ 앞 화면에서만, 대장판 맨 위 (🎯 살 자리와 👑 대장 감지 바로 위) */
(function () {
  "use strict";
  if (typeof window === "undefined" || !window.document || !window.XRN || !window.BXCD || !window.BXLD || !BXLD.state || !window.BXAC || !BXAC.ask) return;
  var C = window.BXCD, D = window.BXLD, U = "https://api.robinhood.com/marketdata/", box = null, RAW = {}, DV = {}, dvAt = {}, FL = {}, flAt = {}, DAY = {}, at = {}, dayAt = {}, NEWS = {}, newsAt = {}, Q = {}, R = null, key = "", minAt = -1, pullAt = 0, dyAt = 0, qAt = 0, busy = 0, okAt = 0, bad = 0, T0 = 0, N = null, ZN = { day: "데이장", pre: "프리장", reg: "본장", aft: "애프터" };
  function get(k, d) { try { var v = localStorage.getItem("bx:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("bx:" + k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function px(v) { return !(v > 0) ? "-" : "$" + (v < 1 ? v.toFixed(4) : v.toFixed(2)); }
  function pct(v) { return (v < 0 ? "−" : "+") + Math.abs(v * 100).toFixed(0) + "%"; }
  function items() { return (window.__xD && window.__xD.items) || []; }
  function rank() { var a = null; try { a = window.__rankList && window.__rankList(); } catch (e) {} return a && a.r && Date.now() - a.t < 6e5 ? a.r : []; }
  function kis(s) { var o = 0; rank().some(function (x) { return x.s === s && (o = x.last > 0 && x.rate > -99 ? x.last / (1 + x.rate / 100) : 0, 1); }); return o; }
  /* 전날 종가: 로빈후드 일봉. 한투 등락률로 거꾸로 셈한 값과 다르면 높은 쪽(병합한 날 가짜 급등을 막음) */
  function base(s) { var a = DAY[s] && DAY[s].pc || 0, b = N.k === "day" ? 0 : kis(s); return a && b ? (Math.abs(a / b - 1) <= .03 ? a : Math.max(a, b)) : a || b; }
  function want() {
    var g = {}, on = {}; function add(s, v) { if (/^[A-Z.]{1,8}$/.test(s) && (g[s] == null || v > g[s])) g[s] = v; } if (R) R.on.forEach(function (r) { on[r.s] = 1; add(r.s, r.g); });
    if (N.k !== "day") rank().forEach(function (x) { if (x.rate >= 4 && x.rate < 80 && x.last >= .1) add(x.s, x.rate / 100); }); items().forEach(function (x) { var p = base(x.s) || x.pc, v = p > 0 ? x.rh / p - 1 : 0; if (v >= .04 && v < .8) add(x.s, v); });
    return Object.keys(g).sort(function (a, b) { return (on[b] || 0) - (on[a] || 0) || (g[a] > C.TOP) - (g[b] > C.TOP) || g[b] - g[a]; }).slice(0, N.k === "day" ? 10 : 50);
  }
  function cut(L, n) { var o = []; for (var i = 0; i < L.length; i += n) o.push(L.slice(i, i + n)); return o; }
  function ask(u, f) { busy++; BXAC.ask("req", [U + u], function (d) { busy = Math.max(0, busy - 1); if (d && d.results) { okAt = Date.now(); d.results.forEach(function (r) { if (r && r.symbol) f(r); }); } key = ""; }); }
  /* 유통주식: 답에 종목 이름이 없어 보낸 순서로 맞춤. 줄 수가 다르면 버리고 30초 뒤 다시. 유통주식이 없으면 총발행으로 */
  function floats(L) {
    var n = Date.now(); L = L.filter(function (s) { return FL[s] == null && n - (flAt[s] || 0) > 3e4; }).slice(0, 40); L.forEach(function (s) { flAt[s] = n; });
    cut(L, 20).forEach(function (c) { BXAC.ask("req", [U + "fundamentals/?symbols=" + c.join(",")], function (d) { if (!d || !d.results || d.results.length !== c.length) return; d.results.forEach(function (x, i) { var v = x && (+x.float || +x.shares_outstanding); FL[c[i]] = v > 0 ? v : 0; }); key = ""; }); });
  }
  /* 프리부터는 데이장 거래량을 한 번만 받음. 위의 1분봉(24_7)에는 데이장 거래가 안 들어 있음 (12/28 확인). 못 받은 동안은 줄에 안 세움 */
  function dayVol(L) {
    var n = Date.now(), d0 = N.d; if (N.k === "day") return; L = L.filter(function (s) { return DV[s] == null && n - (dvAt[s] || 0) > 3e4; }).slice(0, 40); L.forEach(function (s) { dvAt[s] = n; });
    cut(L, 20).forEach(function (c) { BXAC.ask("req", [U + "historicals/?symbols=" + c.join(",") + "&interval=5minute&span=day&bounds=24_5"], function (d) { if (!d || !d.results || d0 !== N.d) return; var G = {}; d.results.forEach(function (r) { if (!r || !r.symbol) return; var v = 0; (r.historicals || []).forEach(function (x) { if (!x || x.interpolated) return; var y = D.night(Date.parse(x.begins_at)); if (y.d === N.d && y.k === "day") v += +x.volume || 0; }); G[r.symbol] = v; }); c.forEach(function (s) { if (G[s] != null) DV[s] = G[s]; }); key = ""; }); });
  }
  function pull(L) {
    floats(L); dayVol(L);
    var n = Date.now(), nw = L.some(function (s) { return !at[s]; }) && n - pullAt > 8e3, dy = n - dyAt < 8e3 ? [] : L.filter(function (s) { return !DAY[s] && n - (dayAt[s] || 0) > 3e5; }); if (dy.length) dyAt = n; cut(dy, 20).forEach(function (c) { c.forEach(function (s) { dayAt[s] = n; }); ask("historicals/?symbols=" + c.join(",") + "&interval=day&span=3month&bounds=regular", function (r) {
      var o = C.daily((r.historicals || []).filter(function (b) { return !b.interpolated && String(b.begins_at).slice(0, 10) < N.d && +b.close_price > 0; }).map(function (b) { return [b.begins_at, +b.open_price, +b.high_price, +b.low_price, +b.close_price, +b.volume || 0]; })); if (o) DAY[r.symbol] = o; }); });
    if (N.k === "day") { if (window.BXKB && BXKB.on()) { BXKB.want("cand", L); L.forEach(function (s) { if (BXKB.at(s) > (at[s] || 0)) { at[s] = BXKB.at(s); var o = RAW[s] || (RAW[s] = {}); BXKB.bars(s).forEach(function (b) { var z = D.night(b[0]); if (z.d === N.d && z.k === "day") o[z.m] = [z.m, b[1], b[2], b[3], b[4], b[5]]; }); key = ""; okAt = n; } }); } return; }
    if (!nw && (N.m === minAt || N.s < 6) || busy > 3) return; if (N.s >= 6) minAt = N.m; pullAt = n; [["day", 10, L.filter(function (s) { return !(n - at[s] < 3e6); })], ["hour", 20, L.filter(function (s) { return n - at[s] < 3e6 && n - at[s] > 2e4; })]].forEach(function (z) { cut(z[2], z[1]).forEach(function (c) { ask("historicals/?symbols=" + c.join(",") + "&interval=minute&span=" + z[0] + "&bounds=24_7", function (r) {
      var o = RAW[r.symbol] || (RAW[r.symbol] = {}); at[r.symbol] = n; (r.historicals || []).forEach(function (x) { if (x.interpolated) return; var e = D.et(Date.parse(x.begins_at)), c = +x.close_price; if (e.d === N.d && e.m >= 240 && c > 0) o[e.m] = [e.m, +x.open_price, +x.high_price, +x.low_price, c, +x.volume || 0]; }); }); }); });
  }
  function quotes() {
    var n = Date.now(), L = R ? R.on.map(function (r) { return r.s; }) : []; if (!L.length || N.k === "day" || n - qAt < 1e4) return; qAt = n;
    ask("quotes/?bounds=24_5&symbols=" + L.join(","), function (q) { var p = N.k === "reg" ? +q.last_trade_price : +q.last_non_reg_trade_price || +q.last_extended_hours_trade_price; if (p > 0) Q[q.symbol] = { p: p, t: Date.now() }; });
  }
  /* 호재 낌새: 최근 3일 뉴스 제목의 낱말로 (앱의 뉴스 칸과 같은 낱말). 옛 기록이 없어 점수에는 안 넣음 */
  var GOOD = /regain(s|ed)? compliance|fda (approv|clear|grant|accept)|approv(al|ed|es)|clearance|contract|agreement|partnership|collaborat|award|patent|acquir|launch|record|breakthrough|positive|uplist|purchase order|\bwins?\b|selected|expan|strategic|milestone|definitive|buyback|repurchase|orders?\b|grant(ed|s)?\b|signs?\b/i, BAD = /offering|private placement|registered direct|reverse (stock )?split|share consolidation|delist|deficien|non-?compliance|bankrupt|chapter 11|going concern|lawsuit|class action|investigat|warrants?\b|dilut|resign|terminat|default|\bhalt|net loss|downgrad|recall|fail/i;
  function news() { if (!XRN.newsY || !R) return; var n = Date.now(), r = R.on.filter(function (r) { return n - (newsAt[r.s] || 0) > 6e5; })[0]; if (!r) return; newsAt[r.s] = n; BXAC.ask("newsY", [r.s], function (j) { if (!j || !j.n) return; var v = 0; j.n.forEach(function (x) { if (!x.ti || n - x.t > 2592e5 || x.rt && x.rt.length && x.rt.indexOf(r.s) < 0) return; v += /regain(s|ed)? compliance/i.test(x.ti) ? 1 : BAD.test(x.ti) ? -2 : GOOD.test(x.ti) ? 1 : 0; }); NEWS[r.s] = v; }); }
  function think() {
    var k = N.d + N.k + N.m, L; if (k === key) return; key = k; L = Object.keys(RAW).map(function (s) { var d = DAY[s], pc = base(s), o = RAW[s]; return d && pc > 0 && { s: s, pc: pc, h20: d.h20, v20: d.v20, fl: N.k === "day" || DV[s] != null ? FL[s] || 0 : 0, dv: N.k === "day" ? 0 : DV[s] || 0, A: Object.keys(o).map(Number).filter(function (m) { return m < N.m; }).sort(function (a, b) { return a - b; }).map(function (m) { return o[m]; }) }; }).filter(function (x) { return x && x.A.length; });
    if (L.length) R = C.run(L, N.m - 1, { from: N.k === "day" ? -240 : 240, vol: N.k === "day" ? 1 : 2, amt: 1e5 }); }                                          // 로빈후드 분봉 거래량은 전체의 절반쯤이라 두 배로 봄
  /* 낌새 꼬리표: 모두 참고만. 순서는 회전율로만 세움 (12/28) */
  function tags(r) {
    var d = DAY[r.s] || {}, T = [], up = r.h20 / r.px - 1, x = r.reg / Math.max(r.v20, 1e4), a = window.BXAC && BXAC.score ? BXAC.score(r.x.A.filter(function (b) { return b[0] >= 570; }).map(function (b) { return [Date.now() - (N.m - b[0]) * 6e4, b[1], b[2], b[3], b[4], b[5]]; }), Date.now()) : {};
    if (r.v20 < 1e6) T.push([0, "평소 조용"]); if (r.v10 >= 3e5 && r.m >= 575) T.push([0, "대금 " + (x >= 1 ? "평소 " + (x < 10 ? x.toFixed(1) : Math.round(x)) + "배" : "들어옴")]); if (up >= .3) T.push([0, "위 자리 " + pct(up)]); if (NEWS[r.s] > 0) T.push([0, "호재"]); if (NEWS[r.s] < 0) T.push([-1, "악재"]);
    if (a.ok) T.push([0, "매집 " + a.sc + "/4"]); if (d.quiet) T.push([0, "며칠 매집"]); if (r.again) T.push([0, "재가속"]); if (d.ran) T.push([0, d.ran === 1 ? "어제 급등" : d.ran + "일 전 급등"]); return T;
  }
  function turn(v) { return (v >= 9.95 ? Math.round(v) : v >= .995 ? v.toFixed(1) : v.toFixed(2)) + "배"; }
  function row(r, i) {
    var q = Q[r.s], v = q && Date.now() - q.t < 3e4 && q.p / r.px < 1.6 && r.px / q.p < 1.6 ? q.p : r.px, g = v / r.x.pc - 1, s = v / r.was - 1, nw = N.m - r.on <= 5;
    return '<div class="cd-r" data-cd="' + esc(r.s) + '"><i class="cd-n">' + (i + 1) + '</i><b class="cd-s">' + esc(r.s) + (nw ? '<u>새로</u>' : "") + '</b><span class="cd-g ' + (g >= 0 ? "u" : "d") + '">' + pct(g) + '</span><span class="cd-p">' + px(v) + '</span><span class="cd-v">' + turn(r.p) + '</span><div class="cd-t"><em>' + D.hm(N.d, r.on) + "부터 <b class=" + (s >= 0 ? "u" : "d") + ">" + pct(s) + "</b></em>" + tags(r).map(function (t) { return '<span class="' + (t[0] > 0 ? "y" : t[0] < 0 ? "x" : "") + '">' + t[1] + "</span>"; }).join("") + "</div></div>";
  }
  var WHY = { up: "대장 감지로", fall: "고점서 20%↓", back: "다시 내려옴", out: "순위 밀림" };
  function html() {
    var fold = get("cdfold", 0), n = Date.now(), sub = !N.k ? "쉬는 날" : ZN[N.k] + (R ? " · " + R.n + "종목 중 " + Math.min(C.SIZE, R.on.length) : ""), h, seen = {}, G; if (N.k && okAt && n - okAt > 18e4) sub = "⚠ " + D.hm(N.d, N.m - Math.round((n - okAt) / 6e4)) + "부터 새 값이 안 와요";
    h = '<div class="cd-h"><b>🌱 대장 후보</b><small>' + sub + '</small><button type="button" data-cdx="why">회전율?</button><button type="button" data-cdx="fold">' + (fold ? "펼치기" : "접기") + "</button></div>"; if (!N.k) return h;
    if (fold) return h + (R && R.on.length ? '<div class="cd-f">' + R.on.map(function (r) { return '<span data-cd="' + esc(r.s) + '"><b>' + esc(r.s) + "</b> " + turn(r.p) + "</span>"; }).join("") + "</div>" : "");
    if (R && R.on.length) h += '<div class="cd-c"><i></i><span>종목</span><span>오늘</span><span>현재가</span><span>회전율</span></div>' + R.on.slice(0, C.SIZE).map(row).join(""); else h += '<div class="cd-e">' + (R ? "지금은 낌새가 모인 후보가 없어요. 올라오면 바로 보여요" : N.k === "day" && !(window.BXKB && BXKB.on()) ? "데이장은 한투 키가 있어야 볼 수 있어요" : "일봉과 1분봉 받는 중") + "</div>";
    G = R ? R.gone.filter(function (x) { return N.m - x.m <= 60 && !seen[x.s] && (seen[x.s] = 1) && !R.on.some(function (r) { return r.s === x.s; }); }).slice(0, 4) : []; if (G.length) h += '<div class="cd-o"><small>최근 1시간</small>' + G.map(function (x) { return '<span class="' + (x.why === "up" ? "up" : "") + '" data-cd="' + esc(x.s) + '"><b>' + (x.why === "up" ? "👑 " : "탈락 ") + esc(x.s) + "</b> " + WHY[x.why] + "</span>"; }).join("") + "</div>"; return h;
  }
  /* 시험 숫자: 연구/대장열쇠_1228/앱그대로_결과.txt (12/28) */
  function why() { if (window.bixRules) window.bixRules("대장 후보는 이렇게 뽑아요", ["아직 +5~30%인 종목만 봐요. 이미 +50%를 넘었던 종목은 빼요. 1분마다 다시 세워 회전율이 높은 순으로 6개까지 보여요",
    "회전율은 오늘 데이장부터 지금까지 거래된 주식 수를 유통주식 수로 나눈 값이에요. 1배면 유통주식이 한 바퀴 돈 거예요. 로빈후드 거래량이라 실제보다 작게 나와요",
    "12/17~12/24 여섯 밤을 앱 규칙 그대로 돌린 성적이에요. 올라온 219종목 중 26개(12%)가 거기서 50% 넘게 더 갔고, 70개(32%)가 20% 넘게 더 갔어요. 옛 점수로는 331종목 중 22개(7%), 57개(17%)였어요",
    "열에 여덟아홉은 50%를 더 못 가요. 올라오자마자 샀다면 비용 3%를 빼고 평균 −2.0%로 손해였어요(+20%에 팔고 −10%에 손절). 고르는 데만 쓰고 이것만 보고 사지 않아요",
    "대장은 절반쯤이 본장 30분 전에 이미 +50%를 넘었어요. 그런 종목은 이 칸이 아니라 👑 대장 감지에서 봐요",
    "꼬리표(호재, 매집, 재가속, 평소 조용)는 참고만 해요. 순서에는 안 들어가요",
    "탈락: 고점에서 20% 넘게 내려오거나, 오른 폭이 3% 아래로 돌아가거나, 10분 동안 순위 밖으로 밀리면 빠져요. +50%를 넘으면 👑 대장 감지로 올라가요", "데이장과 애프터 성적은 아직 몰라요. 사라는 신호가 아니에요. 값은 로빈후드 기준이고 주문은 카카오와 한투 값을 보고 넣어요"]); }
  function shown() { var v = document.querySelector("nav button.on"), x = document.getElementById("xtp"), m = document.getElementById("main"); return !!(m && v && v.dataset.v === "alert" && m.style.display !== "none" && !(x && x.style.display !== "none")); }
  function paint() {
    if (!shown()) { if (box) box.style.display = "none"; return; } var ref = document.getElementById("bxsp") || document.getElementById("bxld"), h; if (!ref || !ref.parentNode) return;
    if (!box) { box = document.createElement("div"); box.id = "bxcd"; box.addEventListener("click", function (e) { e.stopPropagation(); var b = e.target.closest("[data-cdx]"), r = e.target.closest("[data-cd]"); if (b && b.dataset.cdx === "why") return why(); if (b) { set("cdfold", get("cdfold", 0) ? 0 : 1); return paint(); } if (r && window.bixGoMain) window.bixGoMain(r.dataset.cd); }); }
    if (box.nextSibling !== ref) ref.parentNode.insertBefore(box, ref); box.style.display = ""; h = html(); if (box.__h !== h) { box.innerHTML = h; box.__h = h; }
  }
  function tick() {
    if (document.hidden) return; try {
      var z = D.night(Date.now()); if (N && (N.d !== z.d || (N.k === "day") !== (z.k === "day"))) { RAW = {}; DV = {}; dvAt = {}; at = {}; DAY = {}; dayAt = {}; Q = {}; R = null; minAt = -1; key = ""; okAt = 0; } N = z; if (!shown()) return paint();
      if (z.k) { pull(want()); if (busy === 0) think(); quotes(); if (z.s % 5 === 0) news(); } if (z.s % 2 === 0) paint();
    } catch (e) { if (++bad >= 6) { clearInterval(T0); if (box) box.remove(); } }
  }
  var css = document.createElement("style"); css.textContent = "#bxcd{background:#111D33;border:1px solid #2B5A4A;border-radius:16px;padding:10px;margin:8px 10px 0}#bxcd .cd-h{display:flex;align-items:center;gap:6px;margin:0 2px}#bxcd .cd-h b{font-size:16px;color:#E8EEF8;white-space:nowrap}#bxcd .cd-h small{flex:1;min-width:0;font-size:11.5px;color:#8A9AB3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#bxcd button{font:inherit;font-size:12px;font-weight:700;color:#DDE5F2;background:#16243C;border:1px solid #26385A;border-radius:12px;padding:4px 9px;white-space:nowrap}" +
    "#bxcd .cd-c,#bxcd .cd-r{display:grid;grid-template-columns:14px minmax(0,1fr) 46px 62px 44px;column-gap:6px;align-items:baseline;font-variant-numeric:tabular-nums}#bxcd .cd-c{font-size:10.5px;color:#8A9AB3;margin:8px 2px 2px}#bxcd .cd-c span:nth-child(n+3),#bxcd .cd-g,#bxcd .cd-p,#bxcd .cd-v{text-align:right;white-space:nowrap}#bxcd .cd-r{border-top:1px solid #1E2E4C;padding:7px 2px;cursor:pointer}#bxcd .cd-n{font-style:normal;font-size:12px;color:#8A9AB3}#bxcd .cd-s{font-size:16.5px;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden}#bxcd .cd-s u{text-decoration:none;font-size:10px;color:#0B1628;background:#34D399;border-radius:6px;padding:1px 5px;margin-left:5px;vertical-align:2px}#bxcd .cd-g{font-size:14px;font-weight:800}#bxcd .cd-p{font-size:13px;color:#C9D3E3}#bxcd .cd-v{font-size:14.5px;font-weight:900;color:#E8EEF8}#bxcd .cd-v.h{color:#34D399}#bxcd .cd-v.l{color:#6B7C99}#bxcd .u{color:#FF4D4F}#bxcd .d{color:#4D8DFF}" +
    "#bxcd .cd-t{grid-column:2/-1;display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;font-size:11px;align-items:center}#bxcd .cd-t em{font-style:normal;color:#8A9AB3;margin-right:2px;white-space:nowrap}#bxcd .cd-t span{border-radius:7px;padding:1px 6px;background:#1A2740;color:#A9B5C9;white-space:nowrap}#bxcd .cd-t span.y{background:#3A3013;color:#FFD166;font-weight:700}#bxcd .cd-t span.x{background:#13233F;color:#7FA8FF}#bxcd .cd-o{border-top:1px solid #1E2E4C;padding:7px 2px 0;display:flex;flex-wrap:wrap;gap:4px 10px;font-size:11.5px;color:#8A9AB3}#bxcd .cd-o span{white-space:nowrap}#bxcd .cd-o .up b{color:#F5C451}#bxcd .cd-e{font-size:13px;color:#A9B5C9;padding:8px 2px 2px}#bxcd .cd-f{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px;color:#8A9AB3;margin-top:6px}#bxcd .cd-f b{color:#fff}";
  document.head.appendChild(css); T0 = setInterval(tick, 1000); setTimeout(tick, 500); document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#nav button")) setTimeout(function () { try { paint(); } catch (x) {} }, 80); }); C.view = function () { return { N: N, R: R, DAY: DAY, NEWS: NEWS, FL: FL, DV: DV, bad: bad, want: N ? want() : [], RAW: Object.keys(RAW).length }; };
})();
