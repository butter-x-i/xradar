/* BiX 베타 · 투매판, 바닥판, 5🧡판 화면 (아이 12/23, 버터 "대장판 말고 다른 판들도 넣어 달라… 대장판처럼 세세하게 매매법을 가이드")
   규칙은 plays.js. 대장판의 규칙, 가상 자동매매, 졸업 시험은 이 판들과 섞이지 않아요. 진짜 주문 단추는 없고 가상으로만 사 볼 수 있어요.
   돌파는 '추격, 돌파는 제안하지 않아요' 규칙 때문에 뺐어요. */
(function () {
  "use strict";
  var X = window.BX, E = X.E, T = X.T, S = X.S, P = window.BXP, WK = {}, MA = {}, RAW = {}, busy = 0, wkAt = 0, maAt = 0, rawAt = 0, WAIT = 15, memo = {};
  /* buy = 살 값(바닥의 몇 배) · stop = 손절(바닥의 몇 배) · r = 1차·2차(손절폭의 몇 배) → 트레이닝룸의 유형별 숫자 그대로 */
  var B = {
    tm: { t: "투매판", ty: "투매", one: "급하게 떨어진 종목의 <b>두 번째 바닥</b>만 봐요.", buy: 1.01, stop: .97, r: [1.5, 3], u: 1, st: ["20% 급락", "첫 반등", "다시 내려옴", "돌아섬"],
      test: "만든 27밤 188번 중 37% 이김, 평균 −1.1% · 새 밤 성적 없음.",
      how: ["<b>찾기</b> 30분 안에 고점에서 20% 넘게 떨어진 종목만 봐요.", "<b>첫 바닥은 보내기</b> 떨어지는 중에는 사지 않아요. 꽂은 뒤에도 30분 안에 보통 5~9% 더 빠졌어요.", "<b>첫 반등 보기</b> 바닥에서 5% 넘게 튀는지 봐요. 튈 때 따라 사지 않아요.", "<b>두 번째 바닥 기다리기</b> 첫 바닥 근처(+3% 안)로 다시 내려와서 멈추는지 봐요. 첫 바닥보다 3% 넘게 깨지면 처음부터 다시 봐요.", "<b>사기</b> 오르는 1분봉이 앞 봉의 꼭대기를 넘으면, 두 번째 바닥 +1%에 지정가로 걸어요. 15분 안에 그 값까지 안 내려오면 그만둬요.", "<b>손절</b> 두 번째 바닥 −3%예요. 닿으면 바로 다 팔아요. 값을 내리지 않아요.", "<b>팔기</b> 손절폭의 1.5배에서 절반, 3배에서 나머지를 팔아요.", "<b>끝내기</b> 05:50에는 남은 것을 모두 정리해요."] },
    bd: { t: "바닥판", ty: "바닥", one: "1주 최저가 근처에서 <b>거래가 마른 조용한 종목</b>을 봐요.", buy: 1.01, stop: .97, r: [2, 3], u: 5, st: ["1주 최저 근처", "거래 마름", "10분 지킴", "돌아섬"],
      test: "만든 15밤 103번 중 29% 이김, 평균 −1.1% · 새 밤 성적 없음.",
      how: ["<b>찾기</b> 지금 값이 1주 최저가의 +4% 안인 종목만 봐요. 오늘 10% 넘게 올랐던 종목은 빼요.", "<b>조용한지 보기</b> 최근 30분 거래가 그 앞 2시간의 절반 밑으로 줄었는지 봐요.", "<b>지키는지 보기</b> 10분 동안 새 저점이 안 나와야 해요.", "<b>사기</b> 오르는 5분봉이 앞 봉의 꼭대기를 넘으면, 바닥 +1%에 지정가로 걸어요. 쫓아가지 않아요. 15분 안에 안 오면 그만둬요.", "<b>받아 줄 사람 보기</b> 1분 거래대금이 내가 살 금액의 10배는 돼야 팔 때도 팔려요.", "<b>손절</b> 바닥 −3%예요. 깨지면 바로 끝이에요.", "<b>팔기</b> 손절폭의 2배에서 절반, 3배에서 나머지를 팔아요. 알림이 뜨면 사람이 몰리는 때라 나눠 팔 기회예요.", "<b>끝내기</b> 05:50에는 남은 것을 모두 정리해요."] },
    lo: { t: "5🧡판", ty: "5🧡", one: "<b>1주 최저가를 찍은 뒤 버티는</b> 종목을 봐요.", buy: 1.02, stop: .95, r: [3, 5], u: 5, st: ["1주 최저 찍음", "+4% 안", "30분 지킴", "돌아섬"],
      test: "만든 15밤 257번 중 29% 이김, 평균 −1.8% · 새 밤 성적 없음.",
      how: ["<b>찾기</b> 오늘 1주 최저가와 같거나 더 낮은 값을 찍은 종목만 봐요. 레이더의 5🧡 알림과 같은 종목이에요. 1년 안에 급등 이력이 없는 종목과 25일 평균보다 60% 넘게 빠진 종목은 빼요.", "<b>기다리기</b> 새 저점을 깨고 내려가는 중이면 사지 않아요.", "<b>지키는지 보기</b> 30분 동안 새 저점이 안 나오고, 값이 최저가의 +4% 안에 있어야 해요.", "<b>사기</b> 오르는 5분봉이 앞 봉의 꼭대기를 넘으면, 최저가 +2%에 지정가로 걸어요. 15분 안에 안 오면 그만둬요.", "<b>손절</b> 최저가 −5%예요. 닿으면 바로 다 팔아요.", "<b>팔기</b> 손절폭의 3배에서 절반, 5배에서 나머지를 팔아요. 멀어서 안 닿는 날이 많아요.", "<b>끝내기</b> 05:50에는 남은 것을 모두 정리해요. 다음 장으로 넘기면 거래가 말라요."] }
  };
  /* 버터 12/23 "특정 시간대로 하지 말란 말이야": 세 판의 신호는 프리·본장·애프터 내내 봄 (전에는 00:00~04:30). 대장판의 규칙과 가상 장부 시간은 그대로 */
  function all() { return { mFrom: -240, mTo: E.close(T.d) === 960 ? 1200 : 1020 }; }
  function ext() { return T.live && T.z.k !== "reg"; }
  function item(s) { return S.items.filter(function (x) { return x.s === s; })[0]; }
  function low5(it) { return !!it && (it.a || []).some(function (a) { return String(a.k) === "5"; }); }
  function pct(v) { return Math.round(Math.abs(v) * 100) + "%"; }
  function mm(m) { return E.hm(E.at(T.d, m)); }

  /* ── 자료 ── 1주 최저가는 하루에 한 번, 레이더에 없는 급등이 아닌 종목의 1분봉은 그 판을 보고 있을 때만 1분에 한 번 */
  X.wk = function (s) { return wk(s); };
  function wk(s) { var w = WK[s]; return w && w.d === T.d ? w.v : 0; }
  function week(L) {
    var d = T.d, J = [], i; for (i = 0; i < L.length; i += 20) J.push(L.slice(i, i + 20));
    return Promise.all(J.map(function (p) { return X.xrn("req", ["https://api.robinhood.com/marketdata/historicals/?symbols=" + p.join(",") + "&interval=5minute&span=week&bounds=24_7"]).then(function (j) {
      ((j && j.results) || []).forEach(function (r) {
        if (!r || !r.symbol) return; var lo = Infinity, D = {}, from = d, k; for (k = 0; k < 5; k++) from = E.prevOpen(from);
        (r.historicals || []).forEach(function (b) { if (b.interpolated) return; var t = Date.parse(b.begins_at), e = E.et(t), reg = e.m >= 570 && e.m < E.close(e.d), v = reg ? +b.low_price : Math.min(+b.open_price, +b.close_price); if (e.d >= d || e.d < from || e.m < 240 || e.m >= 1200 || !(v > 0)) return; D[e.d] = 1; if (v < lo) lo = v; });
        WK[r.symbol] = { d: d, v: Object.keys(D).length >= 3 ? lo : 0, t: Date.now() };
      });
    }); }));
  }
  /* 25일 평균(오늘 전 25거래일 종가, 본장): 5🧡판에서 60% 넘게 빠진 종목을 빼는 데만 씀 (버터 12/23 "60% 넘게 빠진 종목 빼는 시험판"). 25일이 안 되거나 전날 종가와 크게 다르면(병합) 0 = 모름, 안 뺌 */
  function ma(s) { var a = MA[s]; return a && a.d === T.d ? a.v : 0; }
  function month(L) {
    var d = T.d, J = [], i; for (i = 0; i < L.length; i += 20) J.push(L.slice(i, i + 20)); L.forEach(function (s) { MA[s] = { d: d, v: 0, t: Date.now() }; });
    return Promise.all(J.map(function (p) { return X.xrn("req", ["https://api.robinhood.com/marketdata/historicals/?symbols=" + p.join(",") + "&interval=day&span=3month&bounds=regular"]).then(function (j) {
      ((j && j.results) || []).forEach(function (r) {
        if (!r || !r.symbol) return; var h = (r.historicals || []).filter(function (b) { return !b.interpolated && String(b.begins_at).slice(0, 10) < d && +b.close_price > 0; }).map(function (b) { return +b.close_price; }).slice(-25), it = item(r.symbol), pc = T.by[r.symbol] ? T.by[r.symbol].pc : it && it.pc, l = h[h.length - 1];
        MA[r.symbol] = { d: d, v: h.length < 25 || pc > 0 && Math.abs(l / pc - 1) > .5 ? 0 : h.reduce(function (a, b) { return a + b; }, 0) / 25, ok: 1, t: Date.now() };
      });
    }); }));
  }
  function deep(s) { var a = ma(s), p = px0(s); return a > 0 && p > 0 && p < a * (1 - P.PL.lo.deep); }
  /* 급등 이력이 없는 종목: 텔레그램 봇의 5🧡와 같게 뺌 (봇 v200, 버터 12/11 "급등 이력 있는 종목만" · 12/23 "그 기준 반영해서 앱 수정하고 있는 거지? 크로스 체크해").
     봇이 보낸 횟수가 있으면 있는 것, 봇처럼 1년 하루봉이 120일 안 되거나 시총이 3억 달러를 넘으면(12/18 값) 없는 것, 아직 못 받았으면 모름 = 안 뺌 */
  function bare(s) { var i = item(s), h; if (i && i.sn > 0 || low5(i)) return false; if (X.cap && X.cap(s) > 3e8) return true; h = X.hist && X.hist(s); return !!h && (h.n < 1 || h.len < 120); }
  function names() { var o = {}; S.items.forEach(function (i) { o[i.s] = 1; }); Object.keys(T.by).forEach(function (s) { o[s] = 1; }); return Object.keys(o).filter(function (s) { return /^[A-Z.]{1,8}$/.test(s); }); }
  function px0(s) { var r = T.by[s], i = item(s); return r ? r.last : (i && i.rh) || 0; }
  function cand(id) {                                                                                                     // 바닥판과 5🧡판에서 볼 종목: 1주 최저가 +8% 안이거나 5🧡 알림이 뜬 것
    return names().filter(function (s) { var w = wk(s), p = px0(s); return (w > 0 && p > 0 && p <= w * 1.08 || low5(item(s))) && !(id === "lo" && (deep(s) || bare(s)) && !own(s)); }).sort(function (a, b) { return (px0(a) / (wk(a) || 1e-9)) - (px0(b) / (wk(b) || 1e-9)); }).slice(0, 20);
  }
  function minute1(L) {
    return X.xrn("req", ["https://api.robinhood.com/marketdata/historicals/?symbols=" + L.join(",") + "&interval=minute&span=day&bounds=24_7"]).then(function (j) {
      var n = Date.now(); ((j && j.results) || []).forEach(function (r) { if (!r || !r.symbol) return; var o = { m: {}, pc: +r.previous_close_price || 0 }; (r.historicals || []).forEach(function (x) { var t = Date.parse(x.begins_at), c = +x.close_price; if (!x.interpolated && c > 0 && t + 6e4 <= n) o.m[t] = { t: t, o: +x.open_price, h: +x.high_price, l: +x.low_price, c: c, v: +x.volume || 0 }; }); RAW[r.symbol] = o; }); memo = {};
    });
  }
  X.boardNames = function () { var a = cand("bd").slice(0, 10), b = cand("lo").slice(0, 10), o = []; b.concat(a).forEach(function (s) { if (o.indexOf(s) < 0) o.push(s); }); return o; };                    // 데이장에 한투 1분봉을 받을 종목 (day.js)
  X.boardTick = function () {
    if (busy || X.demo.on || !S.live || document.hidden || !T.z || X.at !== "trade" && X.at !== "today") return; var n = Date.now(), need = names().filter(function (s) { var w = WK[s]; return !w || w.d !== T.d || !w.v && n - w.t > 6e5; }), L;
    if (need.length && n - wkAt > 3e4) { wkAt = n; busy = 1; return week(need.slice(0, 100)).then(done, done); }
    if (X.at !== "trade" || X.tab !== "bd" && X.tab !== "lo") return;                                                       // 1주 최저는 모든 판의 정보 줄이 씀, 나머지는 이 두 판만
    if (X.tab === "lo" && n - maAt > 2e4) { L = cand("lo").filter(function (s) { var a = MA[s]; return !a || a.d !== T.d || !a.ok && n - a.t > 6e5; }); if (L.length) { maAt = n; busy = 1; return month(L).then(done, done); } }
    L = cand(X.tab).filter(function (s) { return !S.raw[s]; }); if (T.live && T.z.k !== "day" && L.length && n - rawAt > 55e3) { rawAt = n; busy = 1; return minute1(L).then(done, done); }
  };
  function done() { busy = 0; memo = {}; X.draw(true); }

  /* ── 한 종목을 이 판의 규칙으로 ── 바닥판과 5🧡판은 시험과 똑같이 5분봉으로 봄 */
  function five(A, m) { var o = [], z = null; A.forEach(function (b) { var k = Math.floor(b[0] / 5) * 5; if (!z || z[0] !== k) o.push(z = [k, b[1], b[2], b[3], b[4], b[5], b[6]]); else { z[2] = Math.max(z[2], b[2]); z[3] = Math.min(z[3], b[3]); z[4] = b[4]; z[5] += b[5]; } }); if (z && z[0] + 5 > m) o.pop(); return o; }
  function run(id, s) {
    var now = X.now(), k = id + s, key = T.d + "|" + Math.floor(now / 6e4) + "|" + S.ver, dy = T.z && T.z.k === "day", src = dy ? S.day[s] : S.raw[s] || RAW[s], b = B[id], it, pc, A, u, r; if (memo[k] && memo[k].key === key && !X.demo.on) return memo[k].v; if (!src) return null;
    it = item(s); pc = T.by[s] ? T.by[s].pc : dy ? X.dayPc(s) : (it && it.pc) || src.pc; A = E[dy ? "dayBars" : "bars"](Object.keys(src.m).map(function (t) { return src.m[t]; }).filter(function (x) { return x.t + 6e4 <= now; }).sort(function (x, y) { return x.t - y.t; }), T.d); if (!(pc > 0) || A.length < 5) return null;
    A.forEach(function (b) { if (!b[6]) { var v = src.m[E.at(T.d, b[0])]; if (v) b[5] = v.v; } });                       // 본장 밖 거래량은 E.bars가 0으로 비우므로 여기서만 다시 채움
    u = b.u > 1 ? five(A, T.live ? T.m : 1200) : A; r = P.scan(id, u, { wk: wk(s), pc: pc, ma: id === "lo" ? ma(s) : 0 }, all()); r.s = s; r.pc = pc; r.A = A; r.last = A[A.length - 1][4]; r.g = r.last / pc - 1; r.wk = wk(s);
    var g = r.sigs[r.sigs.length - 1], i, amt = 0; r.sig = null; for (i = A.length - 1; i >= 0 && A[i][0] >= T.m - 5; i--) amt += A[i][4] * A[i][5]; r.amt = amt / 5;
    if (g && r.why !== "deep" && T.live && T.m - (g.m + b.u) <= WAIT && !A.some(function (x) { return x[0] > g.m && x[3] <= g.L * b.stop; })) r.sig = { m: g.m, L: g.L, left: WAIT - (T.m - (g.m + b.u)) };
    memo[k] = { key: key, v: r }; return r;
  }
  function own(s) { return X.mine().filter(function (o) { return !o.done && o.s === s; })[0]; }
  /* 살 값, 손절, 1차, 2차, 주 수. 신호 전에는 '지금 바닥 기준으로 미리 본 값' */
  function plan(id, r) {
    var b = B[id], L = r.sig ? r.sig.L : r.L, lim = L * b.buy, stop = L * b.stop, v = X.live(r.s), a = v.a > 0 ? v.a : r.last * (1 + X.P.cost.in), e = Math.min(lim, a), z = E.size(e, stop, S.fx, X.P), why = "", sp = X.spread(v); if (!(L > 0)) return null;
    if (!r.sig) why = "아직 네 칸이 다 안 찼어요"; else if (T.m >= T.oh.mOut) why = E.hm(T.oh.out) + "에 정리하는 때라 새로 사지 않아요"; else if (v.halt) why = "거래가 멈춰 있어요"; else if (a <= stop) why = "이미 손절 값 아래예요"; else if (a > lim * 1.001) why = "살 값까지 내려오면 눌러요. 지금은 " + X.px(a) + "예요"; else if (e < X.P.pmin || e > X.P.pmax) why = "값이 $" + X.P.pmin + "~$" + X.P.pmax + " 밖이에요"; else if (sp !== null && sp > X.P.spread) why = "살 값과 팔 값이 " + (sp * 100).toFixed(1) + "% 벌어졌어요"; else if (z.q < 1) why = "한 건 한도로 1주도 못 사요"; else if (r.amt * S.fx < z.cost * 10) why = "거래가 적어서 팔 때 안 팔릴 수 있어요"; else if (X.mine().filter(function (o) { return !o.done; }).length >= X.P.open) why = "이미 가상으로 " + X.P.open + "종목을 들고 있어요";
    return { e: e, lim: lim, stop: stop, t1: e + (e - stop) * b.r[0], t2: e + (e - stop) * b.r[1], z: z, w: (e - stop) / e, why: why, a: a };
  }

  /* ── 지금 할 말 ── {a 할 일, b 지금 상태, nx 그다음, c 색} */
  function say(id, r, p) {
    var f = X.px, b = B[id], L1 = r.L1, W;
    if (r.sig) return { c: "g", a: p.why && p.a > p.lim * 1.001 ? f(p.lim) + "까지 내려오는지 봐요" : f(p.lim) + "에서 연습 중이에요", b: f(p.lim) + "에 " + p.z.q + "주 · 손절 " + f(p.stop), nx: r.sig.left > 0 ? r.sig.left + "분 안에 " + f(p.lim) + "까지 안 내려오면 그만둬요. 쫓아가지 않아요" : "이번 1분이 마지막이에요. 안 내려오면 그만둬요" };
    if (!T.live) return { c: "m", a: f(r.last * .7) + "까지 빠지면 봐요", b: "마지막 값 " + f(r.last) + "에서 30% 빠진 값이에요", nx: E.hm(T.z.end) + " 데이장부터 바로 볼 수 있어요" };
    W = !ext() ? "" : T.z.k === "day" ? "데이장은 아직 시험 못 했어요. " : (T.z.k === "pre" ? "프리장은" : "애프터는") + " 시험 성적이 본장보다 나빴어요. ";
    if (id === "tm") return [{ c: "m", a: "아직 급락이 없어요", b: "30분 안에 20% 넘게 떨어지면 1단계예요", nx: "" },
      { c: "s", a: "떨어지는 중이에요. 사지 않아요", b: "고점 " + f(r.H) + "에서 " + pct(1 - L1 / r.H) + " 내려왔어요. 지금까지 바닥은 " + f(L1) + "예요", nx: f(L1 * 1.05) + "까지 튀면 첫 반등이에요. 그때도 따라 사지 않아요" },
      { c: "s", a: "첫 반등이에요. 따라 사지 않아요", b: "첫 바닥 " + f(L1) + "에서 " + f(r.B) + "까지 튀었어요", nx: f(L1 * 1.03) + " 아래로 다시 내려오면 봐요" },
      { c: "w", a: "준비해요. 두 번째 바닥을 보는 중이에요", b: "첫 바닥 " + f(L1) + " · 두 번째 바닥 " + f(r.L), nx: W + "오르는 1분봉이 앞 봉의 꼭대기를 넘으면 " + f(r.L * b.buy) + "에 걸어요. " + f(L1 * .97) + "가 깨지면 처음부터 다시 봐요" },
      { c: "s", a: "돌아섰지만 지금은 빼요", b: "걸어 둘 시간이 지났어요", nx: "다음 자리에서 다시 봐요" }][r.step];
    if (r.why === "wk") return { c: "m", a: "1주 최저가를 몰라요", b: "지난 5거래일 값을 아직 못 받았어요", nx: "" };
    if (r.why === "deep") return { c: "m", a: "이 판에서는 빼요", b: "25일 평균 " + f(ma(r.s)) + "보다 60% 넘게 빠진 종목이에요", nx: "" };
    if (r.why === "up") return { c: "m", a: "이 판에서는 빼요", b: "오늘 10% 넘게 올랐던 종목이에요", nx: "" };
    var off = r.last / r.wk - 1, base = r.L * b.buy, hold = Math.max(0, T.m - r.Lm);
    if (id === "bd") return [{ c: "m", a: "아직 멀어요", b: "1주 최저 " + f(r.wk) + "보다 " + pct(off) + (off < 0 ? " 아래예요" : " 위예요"), nx: f(r.wk * 1.04) + " 아래로 와야 봐요" },
      { c: "s", a: "바닥 근처예요. 아직 시끄러워요", b: "1주 최저 " + f(r.wk) + " · 지금 " + f(r.last), nx: "최근 30분 거래가 앞 2시간의 절반 밑으로 줄어야 해요" },
      { c: "s", a: "조용해졌어요. 지키는지 봐요", b: "오늘 바닥 " + f(r.L) + "가 나온 지 " + hold + "분 됐어요", nx: "10분 동안 새 저점이 없어야 해요" },
      { c: "w", a: "준비해요. 바닥을 지키고 있어요", b: "오늘 바닥 " + f(r.L), nx: W + "오르는 5분봉이 앞 봉의 꼭대기를 넘으면 " + f(base) + "에 걸어요" }, { c: "s", a: "돌아섰지만 지금은 빼요", b: "걸어 둘 시간이 지났어요", nx: "다음 자리에서 다시 봐요" }][r.step];
    return [{ c: "m", a: "아직 1주 최저를 안 찍었어요", b: "1주 최저 " + f(r.wk) + " · 지금 " + f(r.last), nx: f(r.wk) + "를 찍으면 1단계예요" },
      { c: "s", a: "바닥에서 멀어졌어요. 쫓지 않아요", b: "최저 " + f(r.L) + "에서 " + pct(r.last / r.L - 1) + " 올라왔어요", nx: f(r.L * 1.04) + " 아래로 다시 와야 봐요" },
      { c: "s", a: "새 저점이 더 나올 수 있어요. 사지 않아요", b: "최저 " + f(r.L) + "가 나온 지 " + hold + "분 됐어요", nx: "30분 동안 새 저점이 없어야 해요. 더 내려가면 다시 세요" },
      { c: "w", a: "준비해요. 최저가를 지키고 있어요", b: "최저 " + f(r.L) + "를 " + hold + "분 지켰어요", nx: W + "오르는 5분봉이 앞 봉의 꼭대기를 넘으면 " + f(base) + "에 걸어요" }, { c: "s", a: "돌아섰지만 지금은 빼요", b: "걸어 둘 시간이 지났어요", nx: "다음 자리에서 다시 봐요" }][r.step];
  }
  /* 이 판의 한마디: 사요 · 기다려요 · 관망해요 */
  function mark(r, p, t) { return r.sig ? (p && !p.why || p && p.a > p.lim * 1.001 && p.a > p.stop ? "buy" : "watch") : t.c === "m" || !r.step || r.step > 3 ? "watch" : "wait"; }
  X.boardCall = function (id, s) {
    var r = X.boardRun(id, s), p, t, v, f = X.px; if (!r || !r.A) return null; p = plan(id, r); t = say(id, r, p); if (!t) return null; v = mark(r, p, t);
    return { v: v, n: { buy: "사지 말고 보기", wait: "볼 값 있음", watch: "관망해요" }[v], a: v === "watch" && r.sig ? "이번엔 빼요" : X.esc(t.a), b: X.esc(v === "watch" && r.sig ? p.why : t.b), nx: X.esc((t.nx || "") + (v === "buy" ? " · " + B[id].test : "")), box: p && v !== "watch" ? [["연습 값", f(p.lim), r.sig ? r.sig.left + "분 안에" : "돌아서면"], ["손절", f(p.stop), X.pct(-p.w, 1)], ["절반 팔기", f(p.t1), X.pct(p.w * B[id].r[0], 1)]] : null };
  };
  function held(s) { return (T.say || []).filter(function (c) { return c.s === s && c.own; })[0]; }

  function detail(id, r, p) {
    var b = B[id], o = own(r.s), c = o && held(r.s), t = c ? { c: "g", a: c.a, b: c.b, nx: c.nx, relay: c.relay } : say(id, r, p), u = X.kakao(r.s), h = '<div class="det">' + X.kkHide(r.s, u) + '<ol class="steps">' + b.st.map(function (n, i) { return '<li class="' + ((r.sig ? 4 : r.step) > i ? "ok" : "") + '">' + n + "</li>"; }).join("") + "</ol>";
    h += '<div class="card do"><b class="' + t.c + '">' + X.esc(t.a) + '</b><p class="s">' + X.esc(t.b) + "</p>" + (t.nx ? '<p class="nx"><b>다음</b> ' + X.esc(t.nx) + "</p>" : "") + X.relay(t.relay) + "</div>";
    h += '<svg class="ch" data-ch="' + X.esc(r.s) + '" data-pl="' + id + '" role="img" aria-label="' + X.esc(r.s) + " 차트와 " + b.t + ' 값"></svg>';
    if (o) h += '<dl class="kv"><dt>가상으로 산 값</dt><dd>' + X.px(o.e) + " · " + o.q + '주</dd><dt>손절</dt><dd class="d">' + X.px(o.stop) + '</dd><dt>1차, 절반 팔기</dt><dd class="u">' + X.px(o.tp1) + '</dd><dt>2차, 나머지</dt><dd class="u">' + X.px(o.tp2) + "</dd><dt>안 팔리면</dt><dd>" + E.hm(o.out ? E.at(o.d, o.out) : T.h.out) + '에 정리</dd></dl><button class="go b" data-a="msell" data-id="' + X.esc(o.id) + '">가상으로 지금 팔기</button>';
    else if (p && (r.step || r.sig)) h += (r.sig ? "" : '<p class="sub">지금 바닥으로 미리 본 값이에요. 바닥이 바뀌면 값도 바뀌어요.</p>') + '<dl class="kv"><dt>살 값 (지정가)</dt><dd>' + X.px(p.lim) + " <small>바닥 +" + Math.round((b.buy - 1) * 100) + '%</small></dd><dt>몇 주</dt><dd>' + p.z.q + "주 · " + X.num(p.z.cost) + '원</dd><dt>손절</dt><dd class="d">' + X.px(p.stop) + " (" + X.pct(-p.w, 1) + ") · −" + X.num(p.z.risk) + '원</dd><dt>1차, 절반 팔기</dt><dd class="u">' + X.px(p.t1) + " (" + X.pct(p.w * b.r[0], 1) + ')</dd><dt>2차, 나머지</dt><dd class="u">' + X.px(p.t2) + " (" + X.pct(p.w * b.r[1], 1) + ")</dd><dt>안 팔리면</dt><dd>" + E.hm(T.oh.out) + "에 정리</dd></dl>" + (p.why ? '<p class="w" style="margin-bottom:10px">' + X.esc(p.why) + "</p>" : "") + '<button class="go" data-a="pbuy" data-id="' + id + '" data-s="' + X.esc(r.s) + '"' + (p.why ? " disabled" : "") + ">가상으로 사 보기</button>";
    return h + "</div>";
  }
  function row(id, r) {
    var p = plan(id, r), o = own(r.s), c = o && held(r.s), t = c || say(id, r, p), on = X.open === r.s;
    return '<div class="row' + (r.sig && p && !p.why ? " hot" : "") + '" data-a="row" data-s="' + X.esc(r.s) + '"><div class="rt" role="button" tabindex="0" id="r-' + X.esc(r.s) + '" aria-expanded="' + on + '"><div class="rk' + (r.step > 2 || r.sig ? " t" : "") + '">' + (r.sig ? 4 : r.step) + '</div><div><span class="nm">' + X.esc(r.s) + X.kkIcon(r.s) + " <small>" + X.px(r.last) + (o ? " · 가상 보유" : "") + '</small></span><div class="sub tell ' + (c ? "g" : t.c) + '">' + (c || !t || !T.live ? "" : X.badge(mark(r, p, t))) + X.esc(!c && r.sig && mark(r, p, t) === "watch" ? p.why : t.a) + "</div>" + (X.histBox ? X.histBox(r.s, on) : "") + X.gapBox(r.s, on, on) + X.ownBox(r.s) + '</div><div class="gn ' + X.cls(r.g) + '">' + X.pct(r.g) + "</div></div>" + (on ? detail(id, r, p) : "") + "</div>";
  }
  /* 뺀 종목은 이름을 남겨서 무엇이 빠졌는지 보이게 */
  function cut() {
    var L = names().filter(function (s) { var w = wk(s), p = px0(s); return !own(s) && (w > 0 && p > 0 && p <= w * 1.08 || low5(item(s))); }), N = L.filter(bare), D = L.filter(function (s) { return !bare(s) && deep(s); });
    function line(id, t, A) { return A.length ? '<p class="sub" id="' + id + '" style="margin-top:8px">' + t + " " + A.length + "개 · " + A.slice(0, 8).map(X.esc).join(", ") + (A.length > 8 ? " 등" : "") + "</p>" : ""; }
    return line("lo-cut", "25일 평균보다 60% 넘게 빠져서 뺀 종목", D) + line("lo-bare", "급등 이력 목록에 없어서 뺀 종목", N);
  }
  X.board = function (id) {
    var b = B[id], L = (id === "tm" ? Object.keys(T.by) : cand(id)), R = L.map(function (s) { return run(id, s); }).filter(Boolean).filter(function (r) { return r.step > 0 || r.sig || X.open === r.s || own(r.s) || id !== "tm" && r.why !== "up" && r.why !== "deep"; }).sort(function (x, y) { return (y.sig ? 9 : y.step) - (x.sig ? 9 : x.step) || y.g - x.g; }).slice(0, 15), h;
    var top = '<section class="card"><small>' + b.t + '</small><p style="margin:4px 0 10px">' + b.one + '</p><p class="w">' + b.test + ' 수수료와 밀리는 값까지 뺀 숫자예요.</p><p class="sub" style="margin-top:4px">그대로 사면 손해였던 방법이라 <b>가상으로만</b> 열어 뒀어요. 진짜 주문 단추는 없어요.</p><details id="pg-' + id + '"><summary>처음부터 끝까지 따라 하기</summary><ol class="how">' + b.how.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol></details></section>";
    h = "<section><h2>지금 종목 <small>앞의 숫자는 몇 단계까지 왔는지</small></h2>" + (R.length ? R.map(function (r) { return row(id, r); }).join("") : '<div class="card s">' + (X.demo.on && id !== "tm" ? "연습 자료에는 1주 최저가가 없어서 진짜 앱에서만 보여요." : !T.live ? "쉬는 시간이에요. " + E.hm(T.z.end) + "에 데이장이 열리면 여기에 떠요." : T.z.k === "day" && !X.kis() ? "데이장은 한투 키가 있어야 봐요. 메인의 🔑 한투 호가에서 넣어요." : T.z.k === "day" && !X.dayTried() ? "한투 1분봉을 받는 중이에요." : id === "tm" ? "지금 급락한 종목이 없어요." : names().some(function (s) { return wk(s) > 0; }) ? "지금 1주 최저가 근처에 온 종목이 없어요." : "1주 최저가를 받는 중이에요.") + "</div>") + (id === "lo" ? cut() : "") + "</section>"; return h + top;
  };
  X.boards = [["tm", "투매판"], ["bd", "바닥판"], ["lo", "5🧡판"]];
  /* ── 판 상자와 판마다 튜터 ── 버터 12/23 "박스 안에 하나하나의 판들이 다 들어가게 하고, 판을 바꾸면 각각의 튜터가 매수와 매도 가이드를"
     ways = 살 때 · 손절 · 팔 때 · 시험. 대장판은 규칙 그대로, 나머지는 살 값·손절·파는 배수를 바꿔 가며 앞 절반 밤에서 고르고 뒤 절반에서 확인했지만 남는 조합이 없었음 (연구/대장조건/최고수익_결과.txt) */
  var WAY = {
    all: ["대장이 고점에서 30% 넘게 눌리고, 바닥을 지키고, 돌아설 때", "바닥에서 8% 아래", "손절폭의 2배에서 절반, 3배에서 나머지", "만든 27밤 102번 중 58% 이김, 평균 +6.4% · 새 사흘 밤 10번 중 30%, 평균 −4.4%", 0],
    tm: ["첫 반등을 보내고, 두 번째 바닥에서 돌아설 때 바닥 +1%", "두 번째 바닥에서 3% 아래", "손절폭의 1.5배에서 절반, 3배에서 나머지", "864가지로 바꿔 봐도 뒤 절반 밤에서는 평균 −2%였어요. 사기보다 대장판의 눌림을 먼저 봐요", 0],
    bd: ["1주 최저 근처가 조용해지고 10분 지킨 뒤, 바닥 +1%", "바닥에서 3% 아래", "손절폭의 2배에서 절반, 3배에서 나머지", "168가지로 바꿔 봐도 앞뒤 밤 모두 남는 값이 없었어요. 관심 종목 찾기로 써요", 0],
    lo: ["1주 최저를 찍고 30분 지킨 뒤, 최저 +2%", "최저에서 5% 아래", "손절폭의 3배에서 절반, 5배에서 나머지", "288가지로 바꿔 봐도 앞뒤 밤 모두 남는 값이 없었어요. 관심 종목 찾기로 써요", 0]
  };
  function rows(id) { return (id === "tm" ? Object.keys(T.by) : cand(id)).map(function (s) { return run(id, s); }).filter(function (r) { return r && (r.sig || r.step > 0); }).sort(function (x, y) { return (y.sig ? 9 : y.step) - (x.sig ? 9 : x.step) || y.g - x.g; }); }
  /* 상자에 적을 한마디: [글, 색] */
  function brief(id) {
    if (id === "all") { var g = T.sig.filter(function (x) { return !x.why; })[0], n = T.rows.filter(function (r) { return r.k.step >= 3 && !r.k.block.length && !r.play; }).length; return g ? [g.s + " 연습 신호", "g"] : n ? [n + "종목 바닥 지킴", "e"] : T.rows.length ? ["1등 " + T.rows[0].s, "s"] : ["아직 없음", "m"]; }
    var R = rows(id), a = R.filter(function (r) { return r.sig; })[0], k = R.filter(function (r) { return r.step === 3; }).length; return a ? [a.s + " 신호", "w"] : k ? [k + "종목 준비", "s"] : R.length ? [R.length + "종목 보는 중", "s"] : ["지금 없음", "m"];
  }
  X.boardBox = function () {
    return '<div class="bds" role="group" aria-label="판 고르기">' + [["all", "대장판"]].concat(X.boards).map(function (b) { var on = X.tab === b[0], t = brief(b[0]); return '<button data-a="tab" data-t="' + b[0] + '" class="' + (on ? "on" : "") + '" aria-pressed="' + on + '"><b>' + b[1] + '</b><span class="' + t[1] + '">' + X.esc(t[0]) + "</span></button>"; }).join("") + "</div>";
  };
  X.guide = function (id) {
    var w = WAY[id], nm = id === "all" ? "대장판" : B[id].t, c, r, p, t, h, kv = ""; function line(a, b, k) { return "<div><dt>" + a + '</dt><dd class="' + (k || "") + '">' + b + "</dd></div>"; }
    if (id === "all") {
      var g = T.sig.filter(function (x) { return !x.why; })[0], L = (T.say || []).filter(function (x) { return !x.own && x.u >= 5; }); c = g ? (T.say || []).filter(function (x) { return x.s === g.s && !x.own; })[0] || L[0] : L[0];
      if (c) t = { s: c.s, a: c.a, b: c.b, nx: c.nx, relay: c.relay, c: c.u >= 50 ? "g" : "s" }; if (g) { p = g.p; kv = line("연습 값", X.px(g.px)) + line("손절", X.px(p.stop), "d") + line("절반 팔기", X.px(p.tp1), "u") + line("나머지 팔기", X.px(p.tp2), "u"); }
    } else { r = rows(id)[0]; if (r) { p = plan(id, r); c = say(id, r, p); t = { s: r.s, a: c.a, b: c.b, nx: c.nx, c: c.c }; if (p && (r.step > 2 || r.sig)) kv = line("연습 값", X.px(p.lim)) + line("손절", X.px(p.stop), "d") + line("절반 팔기", X.px(p.t1), "u") + line("나머지 팔기", X.px(p.t2), "u"); } }
    h = '<section class="card tut" data-tut="' + id + '"><small>' + nm + " 튜터</small>" + (t ? '<div class="now"><b class="' + t.c + '">' + X.esc(t.s + ", " + t.a) + '</b><p class="s">' + X.esc(t.b) + "</p>" + (t.nx ? '<p class="sub">다음 · ' + X.esc(t.nx) + "</p>" : "") + X.relay(t.relay) + "</div>" + (kv ? '<dl class="kv q">' + kv + "</dl>" : "") : '<div class="now"><b class="m">' + (T.live ? "맞는 자리가 없어요. 사지 않아요" : "쉬는 시간이에요. " + E.hm(T.z.end) + "에 다시 봐요") + "</b></div>");
    w = '<dl class="way"><dt class="g">매수</dt><dd>' + w[0] + '</dd><dt class="d">손절</dt><dd>' + w[1] + '</dd><dt class="u">매도</dt><dd>' + w[2] + "</dd><dt>시험</dt><dd class=\"" + (w[4] ? "e" : "w") + '">' + w[3] + "</dd></dl>"; return h + (kv ? '<details id="way-' + id + '"><summary>이 판의 사고파는 법</summary>' + w + "</details>" : w) + "</section>";
  };
  /* 차트에 그릴 것: 봉은 같고 선만 이 판의 값 */
  X.boardRun = function (id, s) {
    var r = run(id, s), t = T.by[s], p, l = [], o; if (!r) return null; p = plan(id, r); o = own(s);
    if (r.H > 0) l.push([r.H, "#8C9BB4", "고점"]); if (id !== "tm" && r.wk) l.push([r.wk, "#F5C451", "1주최저"]); if (id === "tm" && r.step > 1) l.push([r.L1, "#8C9BB4", "첫바닥"]);
    if (o) l.push([o.tp2, "#FF5F61", "2차"], [o.tp1, "#FF5F61", "1차"], [o.e, "#34D399", "산 값"], [o.stop, "#66A0FF", "손절"]); else if (p && (r.step > 2 || r.sig)) l.push([p.t1, "#FF5F61", "1차"], [p.lim, "#34D399", "살 값"], [p.stop, "#66A0FF", "손절"]); else if (r.L > 0 && r.step) l.push([r.L, "#34D399", "바닥"]);
    return { s: s, d: T.d, A: r.A, st: { H: r.H || r.last, L: r.L || r.last }, k: { dep: 0 }, play: null, calls: [], mycalls: (t && t.mycalls) || [], lines: l };
  };
  X.boardSay = function (id, s) { var r = run(id, s); return r && { r: r, p: plan(id, r), t: say(id, r, plan(id, r)) }; };                 // 시험에서 씀
  X.act.pbuy = function (a) {
    var id = a.dataset.id, r = run(id, a.dataset.s), p = r && plan(id, r); if (!p || p.why) return X.toast(p ? p.why : "지금은 연습 신호가 없어요");
    X.buy({ s: r.s, px: p.e, stop: p.stop, tp1: p.t1, tp2: p.t2, bd: "판" }); X.draw();
  };
})();
