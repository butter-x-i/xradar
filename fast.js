/* 나우 (아이 12/29, 버터 "뭐가 가장 시급하게 유력하게 봐야 되는 상황인지를 알 수가 없어. 그것으로 바로 넘어갈 수 있는 패스트트랙")
   새 신호를 만들지 않음. 앱이 이미 내는 말을 한 곳에 모아 급한 순서로 세움. 아래 노란 동그라미 "나우"를 누르면 급한 종목을 차트와 함께 한 페이지에 모아 보여 줌 (버터 12/29 "해당 페이지 몰아 있는 페이지로 넘어가게 해. 5개를 다 확인하는데 5번 클릭하라는 건 좀 아닌 거 같애"). 칸을 누르면 메인의 그 종목
   순서: 산 종목의 버릴 값 → 산 종목의 팔 때 → 버릴 값 코앞 → 관심 살 값에 닿음 → 방금 뜬 연습 신호 → 살 값 2% 안 → 산 종목이 10% 넘게 밀림 → 곧 나올 수 있는 자리. 같은 칸이면 여러 곳에 나온 종목, 그다음 남은 시간이 짧은 것
   버터 12/29 "Now가 now가 아니라 다 지나간걸 보내는데?" → 연습 신호는 나온 지 2분 안(NOW)일 때만, 살 값은 지금 값이 그 자리일 때만. 봇의 급등 알림(이미 오른 뒤에 옴)과 "하루가 지났어요"는 뺌. 지나간 칸은 바로 사라짐
   버터 12/29 "목표 호가차이가 별로 안날때 보내" → 사는 쪽은 모두 매도호가(지금 살 수 있는 값)와 목표 값의 차이가 GAP(5%, 버터가 정함) 안일 때만, RING(2%) 안이면 울림. 호가를 모르면 안 보냄
   버릴 값은 차트 아래 튜터가 정해 둔 것만 씀(없으면 산 값에서 10% 밀렸을 때 알림)
   순서는 급한 순서일 뿐 오를 확률이 아님. 주문·봇은 안 건드림. 새 종목이 뜨면 소리와 진동 (버터 12/29 12:53 "나우 알람소리나오게", "알람과 진동"). 트레이닝 단추는 뺌 (버터 12/29 "나우 누르니 트레이닝으로 가"). 끄기: index.html에서 이 파일 줄 하나를 지움 */
(function (g, f) { var c = f(); if (typeof module === "object" && module.exports) module.exports = c; else { g.BXFT = c; c.start(); } })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var K = { stop: 100, sell: 95, near: 90, ping: 85, sig: 70, close: 60, low: 50, soon: 40 }, NOW = 12e4, GAP = .05, RING = .02;   // 버터 12/29 12:55 "5퍼까지 리스트에 넣고 2퍼 인근 일경우 알람과 진동"
  function px(v) { return !(v > 0) ? "-" : "$" + (v < 1 ? v.toFixed(4) : v.toFixed(2)); }
  function pc(v) { return (v >= 0 ? "+" : "−") + Math.abs(v * 100).toFixed(1) + "%"; }
  /* 어떤 매매법에서 나온 말인지와 채운 조건 (버터 12/29 "현재 이 신호를 준 종목이 어떤 매매법에 해당해서 사인을 준 건지 표시해"). 조건은 mz.js와 spot.js(engine.js)의 기준 그대로 */
  var W = {
    fade: ["음전배팅", "전날 값보다 80% 넘게 쏜 뒤, 전날 값 아래에서 15분 넘게 버텼어요", "데이장에서 산 6번이 모두 +8%에 닿았어요. 번수가 적어요", "데이장 10:40~13:05"],
    red: ["음전배팅", "전날 값보다 80% 넘게 쏘고 전날 값 아래로 내려와 버티는 중이에요"],
    two: ["두 번째 바닥", "고점에서 30% 넘게 빠지고 10% 튄 뒤, 첫 바닥 값으로 다시 왔어요", "프리장과 본장에서 산 541번 중 72%가 +8%에 닿았어요. 애프터는 40%, 데이장은 아직 안 쟀어요", "모든 장"],
    lead: ["대장 −30%", "오늘 많이 오른 3등 안 종목이 30% 넘게 빠진 뒤, 바닥을 지키고 다시 올랐어요", "본장 00:00~04:30에 산 76번 중 78%가 +8%에 닿았어요. 데이장은 아직 안 쟀어요", "데이장, 본장 00:00~04:30"],
    leadw: ["대장 −30%", "오늘 많이 오른 3등 안 종목이 30% 넘게 빠지고 바닥을 지키는 중이에요"],
    stop: ["버릴 값", "차트 아래 튜터에 정해 둔 버릴 값이에요"],
    own: ["마쯔가 파는 법", ""],
    ping: ["내가 적은 살 값", "매매법 신호는 아니에요"]
  };
  /* L = [{s, k 종류, a 할 말, b 까닭, src 어디서 나온 말, end 끝나는 시각 ms}] → 종목마다 가장 급한 것 하나, 나온 곳 수 n */
  function rank(L) {
    var o = {}; L.forEach(function (x) { var e = o[x.s]; if (!e) { e = o[x.s] = { s: x.s, src: [], ways: [] }; } if (x.y) { var y = x.y[0]; if (e.ways.indexOf(y) < 0) e.ways.push(y); } if (e.src.indexOf(x.src) < 0) e.src.push(x.src); if (e.w == null || K[x.k] > e.w || K[x.k] === e.w && (x.at || 0) > (e.at || 0)) { e.w = K[x.k]; e.k = x.k; e.a = x.a; e.f = x.f || x.a; e.b = x.b; e.at = x.at || 0; e.lv = x.lv; e.y = x.y; e.d = x.d; e.top = x.src; } });
    return Object.keys(o).map(function (s) { o[s].n = o[s].src.length; return o[s]; }).sort(function (a, b) { return b.w - a.w || b.n - a.n || (b.at || 0) - (a.at || 0) || (a.s < b.s ? -1 : 1); });
  }
  /* 페이지를 보는 동안 칸이 자리를 안 옮기게: 처음 순서를 지키고, 새로 뜬 것은 맨 아래, 지나간 것은 바로 뺌. P = [{x, fresh}] */
  function stay(P, R) {
    var by = {}, had = {}; R.forEach(function (x) { by[x.s] = x; }); P = P.filter(function (p) { return by[p.x.s]; }).map(function (p) { had[p.x.s] = 1; return { x: by[p.x.s], fresh: p.fresh }; });
    R.forEach(function (x) { if (!had[x.s]) P.push({ x: x, fresh: true }); }); return P;
  }
  /* 새로 떠서 울릴 것. TOLD = {종목: [급한 정도, 마지막으로 본 때]}. 더 급해지면 다시 울리고, 10분 동안 안 보이다 다시 뜨면 새것. 살 값에 닿은 것(ping)은 ping.js가 이미 울림 */
  /* 울릴 만한 것: 살 종목은 매도호가가 목표와 2% 안일 때(d = 차이), 산 종목은 버릴 값과 팔 때 */
  function loud(x) { return x.d != null ? Math.abs(x.d) <= RING + 1e-9 : x.k === "stop" || x.k === "sell" || x.k === "near"; }
  function fresh(R, TOLD, now) {
    var N = R.filter(loud).filter(function (x) { var o = TOLD[x.s], hit = !o || now - o[1] > 6e5 || x.w > o[0]; TOLD[x.s] = [hit ? x.w : o[0], now]; return hit; });
    return N.filter(function (x) { return x.k !== "ping"; });
  }
  /* 매도호가 v가 목표 값 t와 가까운지 */
  function near(v, t) { return v > 0 && t > 0 && Math.abs(v / t - 1) <= GAP + 1e-9; }
  /* 연습 신호가 지금 것인지. at = 신호 봉이 끝난 때, v = 매도호가, t = 목표 값, stop = 깨지면 버릴 값 */
  function live(at, v, t, stop, now) { return at > 0 && now - at <= NOW && near(v, t) && !(stop > 0 && v <= stop); }
  function gap(v, t, from) { return (from || "") + " 매도호가 " + px(v) + ", 차이 " + pc(v / t - 1); }
  /* 산 종목 하나. o = {s, avg, px, stop, hi 가장 높았던 수익, zone, day 산 지 며칠, red}, own = 마쯔가 방식의 파는 말(mz.js) */
  function held(o, own) {
    var r = o.px / o.avg - 1, st = o.stop > 0 ? o.stop : 0, u; if (!(o.px > 0 && o.avg > 0)) return null;
    if (st && o.px <= st) return { s: o.s, k: "stop", a: "버릴 값 깨짐", f: "버릴 값이 깨졌어요", b: "산 값에서 " + pc(r) + " · 버릴 값 " + px(st), lv: st, y: W.stop, src: "내 보유" };
    u = own && own({ g: r, hi: o.hi, pre: o.zone === "pre", ds: o.zone === "day", day: Math.min(o.day || 0, .9), red: o.red });
    if (u && u.k === "half") return { s: o.s, k: "sell", a: "팔 때예요", f: u.t || u.a, b: "산 값 " + px(o.avg) + "에서 " + pc(r), lv: o.avg, y: [W.own[0], (u.b || "").replace(/\. .*/, "")], src: "내 보유" };
    if (st && o.px <= st * 1.03) return { s: o.s, k: "near", a: "버릴 값 코앞", f: "버릴 값이 코앞이에요", b: "버릴 값 " + px(st) + "까지 " + pc(st / o.px - 1), lv: st, y: W.stop, src: "내 보유" };
    if (u && u.a.indexOf("하루가 지났어요") === 0) return null;   // 며칠이고 떠 있을 말이라 "지금"이 아님
    if (u) return { s: o.s, k: "low", a: r <= -.1 ? "10% 넘게 밀림" : "아직 안 튐", f: u.a, b: "산 값 " + px(o.avg) + "에서 " + pc(r), lv: o.avg, y: [W.own[0], (u.b || "").replace(/\. .*/, "")], src: "내 보유" };
    return null;
  }
  /* 관심 살 값. x = ping.js 저장값 {p, up, hit:{t}}, v = 매도호가 */
  function ping(s, x, v, from) {
    if (!near(v, x.p)) return null;   // 닿은 뒤 값이 떠났거나 아직 먼 것은 지금 것이 아님
    return { s: s, k: x.hit ? "ping" : "close", a: x.hit ? "살 값 닿음" : "살 값 근처", f: x.hit ? "지금 살 값에 있어요" : "적어 둔 살 값이 가까워요", b: "살 값 " + px(x.p) + ". " + gap(v, x.p, from), lv: x.p, d: v / x.p - 1, y: W.ping, src: "관심 살 값" };
  }
  function start() {
    if (!window.XRN || !XRN.req || !window.BXAC || !BXAC.ask || !document.body) return;
    var E = window.BXE, Q = {}, qAt = 0, HI = {}, R = [], PG = [], C = {}, cAt = {}, open = false, list, MZ = {}, bad = 0, T = 0, WANT = {}, KA = {}, kBusy = 0, kLast = 0, SRC = {};
    /* 소리·진동: 처음부터 켜짐. 끄고 켜기는 나우 페이지 위 단추 */
    var AC = null, TOLD = {}, OS = [];
    function bell() { try { return localStorage.getItem("bx:nowsnd") !== "0"; } catch (e) { return true; } }
    function unlock() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) {} }
    function hush() { OS.forEach(function (o) { try { o.stop(); } catch (e) {} }); OS = []; try { navigator.vibrate && navigator.vibrate(0); } catch (e) {} }
    function ring(few) {
      hush(); unlock(); try { navigator.vibrate && navigator.vibrate(few ? [300, 120, 300] : [500, 150, 500, 150, 500, 150, 900]); } catch (e) {}
      if (!AC) return; var t0 = Date.now(); function play() { if (Date.now() - t0 > 2e3) return; for (var i = 0, n = few ? 3 : 15; i < n; i++) { var o = AC.createOscillator(), g = AC.createGain(), a = AC.currentTime + .05 + Math.floor(i / 3) * 1.1 + i % 3 * .2; o.type = "triangle"; o.frequency.value = [1047, 1319, 1568][i % 3]; g.gain.setValueAtTime(.001, a); g.gain.linearRampToValueAtTime(.35, a + .02); g.gain.exponentialRampToValueAtTime(.001, a + .19); o.connect(g); g.connect(AC.destination); o.start(a); o.stop(a + .2); OS.push(o); } }
      try { if (AC.state === "running") play(); else AC.resume().then(play, function () {}); } catch (e) {}   // 화면을 안 눌러 막힌 소리가 나중에 뒤늦게 울리지 않게
    }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    function lead() { try { return BXLD.state(); } catch (e) { return null; } }                                         // 켜진 직후 1초는 아직 답이 없음
    function items() { return (window.__xD && window.__xD.items) || []; }
    /* 🗑 삭제 (와이 12/29, 버터 "나 이거 안 샀는데" → "무조건 삭제하는 버튼 만들어"): 산 기록을 판 기록 없이 지움. 레이더가 보낸 보유는 앱이 못 지우므로 같은 산 값인 동안 나우에서만 뺌. 10초 안에 되돌릴 수 있음. 주문·봇은 안 건드림 */
    var GK = "bx:nowdel", UN = null;
    function dels() { try { var o = JSON.parse(localStorage.getItem(GK)); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }
    function gone(s, avg) { var v = dels()[s]; return v > 0 && Math.abs(avg / v - 1) < .001; }
    function put2(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); return true; } catch (e) { return false; } }
    function guide() { return window.__bxGuide && __bxGuide.st ? __bxGuide.st() : {}; }
    function del(s) {
      var it = items().filter(function (x) { return x.s === s; })[0], a = it && it.hold && it.hold.avg > 0 ? +it.hold.avg : 0, G = guide(), u = { s: s, t: Date.now(), g: G[s], h: dels()[s], a: a, D: window.BXOW && BXOW.drop ? BXOW.drop(s) : [] }, o;
      if (G[s]) { delete G[s]; put2("bx:guide", G); } if (a) { o = dels(); o[s] = a; put2(GK, o); }
      u.bad = !!mine()[s]; UN = u; hush(); think(); paint();
    }
    function undo() {
      var u = UN, o, G; if (!u) return; UN = null; if (u.D.length) BXOW.back(u.D); if (u.g) { G = guide(); G[u.s] = u.g; put2("bx:guide", G); }
      if (u.a) { o = dels(); if (u.h) o[u.s] = u.h; else delete o[u.s]; put2(GK, o); } think(); paint();
    }
    function said() { var u = UN; if (!u) return ""; if (Date.now() - u.t > 1e4) { UN = null; return ""; } return "<span>" + esc(u.s) + (u.bad ? " 기록을 못 지웠어요. 폰 저장 공간을 봐 주세요" : u.a ? " 지웠어요. 한투에 있는 종목으로 온 것이라 나우에서만 뺐어요. 한투 잔고는 그대로예요" : " 산 기록을 지웠어요") + "</span>" + (u.bad ? "" : '<button type="button" data-ftu>되돌리기</button>'); }
    function mine() { var o = {}, A = window.BXOW ? BXOW.all() : {}; Object.keys(A).forEach(function (s) { if (A[s].avg > 0) o[s] = { avg: A[s].avg, t: A[s].t }; }); items().forEach(function (x) { if (x.hold && x.hold.avg > 0 && !gone(x.s, +x.hold.avg)) o[x.s] = { avg: +x.hold.avg, t: (o[x.s] || {}).t || 0 }; }); return o; }
    /* 값은 한투 먼저 (주문을 한투로 하므로). 데이장의 로빈후드 호가는 묵거나 뒤집힌 것이 섞여 안 씀. k = 한투 {l 마지막 값, b 매수호가, a 매도호가, t 받은 때} */
    function kis() { try { return !!(XRN.kisAsk && XRN.kisOn && XRN.kisOn()); } catch (e) { return false; } }
    function dayz() { var h = new Date(Date.now() + 324e5).getUTCHours(); return h >= 10 && h < 18; }
    function price(s) { var n = Date.now(), k = KA[s], q = Q[s]; if (k && k.l > 0 && n - k.t < 6e4) return k.l; return !(kis() && dayz()) && q && n - q.t < 3e4 ? q.p : 0; }
    function ask(s) { var n = Date.now(), k = KA[s], q = Q[s]; SRC[s] = "한투"; if (k && n - k.t < 2e4) return k.a > 0 && k.a >= k.b ? k.a : 0; if (kis() && !(k && (k.bad || k.ask > k.t && n - k.ask > 4e3))) return 0; SRC[s] = "로빈"; return !dayz() && q && n - q.t < 2e4 && q.a >= q.b && q.up > n - 12e4 ? q.a : 0; }
    function code(s, d) { var m = /\/info\/(20[0-2])\//.exec((items().filter(function (x) { return x.s === s; })[0] || {}).url || ""), e = m && m[1], K = window.BXKX || {}; if (!e) e = Object.keys(K).filter(function (k) { return (" " + K[k] + " ").indexOf(" " + s + " ") >= 0; })[0] || "201"; return { 201: ["NAS", "BAQ"], 200: ["NYS", "BAY"], 202: ["AMS", "BAA"] }[e][d ? 1 : 0]; }
    /* 한투 호가: 1초에 한 종목. 신호가 뜬 것(6초마다) → 산 종목과 살 값을 적은 종목(12초마다) */
    function pullK(A, B) {
      var n = Date.now(), L; if (!kis() || kBusy && n - kBusy < 15e3 || n - kLast < 1e3) return;
      function due(gap) { return function (s) { return n - (KA[s] && KA[s].ask || 0) >= gap; }; }
      L = A.filter(due(6e3)); if (!L.length) L = B.filter(due(12e3)); if (!L.length) return;
      var s = L.sort(function (a, b) { return (KA[a] && KA[a].ask || 0) - (KA[b] && KA[b].ask || 0); })[0], o = KA[s] || (KA[s] = { t: 0 }); o.ask = kBusy = kLast = n;
      BXAC.ask("kisAsk", [code(s, dayz()), s], function (d) { kBusy = 0; if (d && !d.err && (+d.l > 0 || +d.a > 0)) { o.l = +d.l || 0; o.b = +d.b || 0; o.a = +d.a || 0; o.t = Date.now(); o.bad = 0; } else o.bad = Date.now(); });
    }
    function pull(L, reg) {
      var n = Date.now(); if (!L.length || n - qAt < 5e3) return; qAt = n;
      BXAC.ask("req", ["https://api.robinhood.com/marketdata/quotes/?bounds=24_5&symbols=" + L.slice(0, 30).join(",")], function (d) { ((d && d.results) || []).forEach(function (q) { var p = q && q.symbol ? (reg ? +q.last_trade_price : +q.last_non_reg_trade_price || +q.last_extended_hours_trade_price || +q.last_trade_price) : 0; if (p > 0) Q[q.symbol] = { p: p, a: +q.ask_price || 0, b: +q.bid_price || 0, up: Date.parse(q.updated_at) || 0, t: Date.now() }; }); });
    }
    /* 대장 감지가 지켜보는 종목에 마쯔가 방식 규칙(차트 아래 튜터와 같은 말)을 봉이 바뀔 때만 다시 물음 */
    function mz(z, out) {
      var D = lead(), N = D && D.N, n = Date.now(), m; if (!window.BXMZ || !N || !N.k || !E || z.k !== N.k) return; m = E.mOf(n, z);
      D.S.forEach(function (x) {
        var A = x.A, l = A[A.length - 1], key, c, e; if (!l || !(x.pc > 0) || m - l[0] > 4) return; key = m + "|" + A.length + "|" + l[4]; e = MZ[x.s];
        if (!e || e.key !== key) { var B = z.k === "day" ? A.map(function (b) { return [b[0], b[1], Math.max(b[1], b[4]), Math.min(b[1], b[4]), b[4], 0, 0, b[5] || 0, b[2]]; }) : BXSP.bars(A, E.close(z.day)); try { c = BXMZ.say({ A: B, pc: x.pc, k: z.k, now: m, c: E.close(z.day), t: function (y) { return E.hm(E.at(z.day, y)); } }); } catch (q) { c = null; } e = MZ[x.s] = { key: key, c: c, fd: c && c.life === "fade" }; }
        c = e.c; if (!c) return;
        if (c.v === "buy") { var lim = c.box && c.box[0], q = /(\d\d):(\d\d)까지만/.exec((lim && lim[2]) || ""), end = 0, cap = parseFloat(((lim && lim[1]) || "").replace(/^\$/, "")), stop = parseFloat(((c.box && c.box[1] && c.box[1][1]) || "").replace(/^\$/, "")), at; if (q) { var w = new Date(n + 324e5); end = Date.UTC(w.getUTCFullYear(), w.getUTCMonth(), w.getUTCDate(), +q[1], +q[2]) - 324e5; if (end < n - 12 * 36e5) end += 864e5; if (end > n + 12 * 36e5) end -= 864e5; }
          at = end ? end - (e.fd ? 10 : 3) * 6e4 : 0; WANT[x.s] = n; var tg = e.fd ? cap / 1.03 : cap, v = ask(x.s); if (!live(at, v, tg, stop, n)) return; out.push({ s: x.s, k: "sig", a: e.fd ? "음전 연습" : "바닥 연습", f: (e.fd ? "음전배팅" : "두 번째 바닥") + " 연습 신호", b: "목표 " + px(tg) + ". " + gap(v, tg, SRC[x.s]), lv: tg, d: v / tg - 1, y: e.fd ? W.fade : W.two, src: "튜터", at: at }); }
        else if (c.v === "wait" && e.fd && /^꺼진 뒤 1\d분째/.test(c.a)) out.push({ s: x.s, k: "soon", a: "곧 음전", f: c.a.replace(/\. .*/, ""), b: "15분을 버티면 음전배팅 연습 신호가 떠요", y: W.red, src: "튜터" });
      });
    }
    function spot(out) {
      var N = (lead() || {}).N, v, n = Date.now(); if (!N || !N.k || !window.BXSP || !BXSP.view) return; v = BXSP.view();
      var open = BXSP.live(N.m, E.close(N.d)); v.R.forEach(function (r, i) { var w = v.words[i], left; if (!w || N.m - r.m > 2) return; if (w[1] === "b") { left = (Math.floor(n / 6e4) - (N.m - r.t.sig - 1)) * 6e4; WANT[r.s] = n; var v2 = ask(r.s); if (!live(left, v2, r.t.lim, r.t.stop || 0, n)) return; out.push({ s: r.s, k: "sig", a: "대장 연습", f: "대장 연습 신호", b: "목표 " + px(r.t.lim) + ". " + gap(v2, r.t.lim, SRC[r.s]), lv: r.t.lim, d: v2 / r.t.lim - 1, y: W.lead, src: "대장", at: left }); } else if (open && w[1] === "r") { WANT[r.s] = n; if (near(ask(r.s), r.S.b[2])) out.push({ s: r.s, k: "soon", a: "바닥 지킴", f: "바닥 지키는 중", b: "1분봉이 " + px(r.S.b[2]) + " 위에서 끝나면 대장 신호가 떠요", lv: r.S.b[2], d: ask(r.s) / r.S.b[2] - 1, y: W.leadw, src: "대장" }); } });
    }
    function think() {
      var n = Date.now(), z = E ? E.zone(n) : { k: "off" }, H = mine(), P = {}, out = [], G = window.__bxGuide && __bxGuide.st ? __bxGuide.st() : {}, reg = z.k === "reg"; try { P = JSON.parse(localStorage.getItem("bx:ping")) || {}; } catch (e) {}
      pull(Object.keys(H).concat(Object.keys(P).filter(function (s) { return !H[s]; }), Object.keys(WANT).filter(function (s) { return n - WANT[s] < 6e5; })), reg);
      if (z.k !== "off") pullK(Object.keys(WANT).filter(function (s) { return n - WANT[s] < 3e4; }), Object.keys(H).concat(Object.keys(P).filter(function (s) { return !H[s]; })));
      if (z.k !== "off") Object.keys(H).forEach(function (s) { var h = H[s], v = price(s), t = G[s] && Math.abs(G[s].avg / h.avg - 1) < .001 ? G[s] : null, g = v / h.avg - 1, i = items().filter(function (x) { return x.s === s; })[0], hk = s + h.avg, x; if (!(v > 0)) return; HI[hk] = Math.max(HI[hk] == null ? -9 : HI[hk], g, t && t.hi || -9); x = held({ s: s, avg: h.avg, px: v, stop: t && t.stop || 0, hi: HI[hk], zone: z.k, day: h.t ? (n - h.t) / 864e5 : 1, red: !!(i && i.pc > 0 && h.avg < i.pc) }, window.BXMZ && BXMZ.own); if (x) out.push(x); });
      if (z.k !== "off") { Object.keys(P).forEach(function (s) { if (H[s] || !P[s] || !(P[s].p > 0)) return; var x = ping(s, P[s], ask(s), SRC[s]); if (x) out.push(x); }); mz(z, out); spot(out); }
      R = rank(out); var N = fresh(R, TOLD, n); window.__nowBell = bell(); if (N.length && bell()) ring();
    }
    function ago(x) { var m = x.at ? Math.floor((Date.now() - x.at) / 6e4) : -1; return m < 0 ? "" : m < 1 ? "방금 떴어요" : m + "분 전에 떴어요"; }
    function put(e, h) { if (e.__h !== h) { e.innerHTML = h; e.__h = h; } }
    /* 노란 동그라미의 글자. sa.js가 불러 감 */
    function fab() { var x = R[0]; return '<button class="fab" aria-label="' + (x ? "나우, 급한 것 " + R.length + "개, " + esc(x.s) : "나우, 급한 것 없음") + '">나우<small>' + (x ? esc(x.s) : "없음") + "</small>" + (x ? "<i>" + R.length + "</i>" : "") + "</button>"; }
    /* 차트 한 칸에 쓸 1분봉 끝값 90개: 대장 감지가 가진 봉 → 따로 받은 봉 → 레이더가 준 값 */
    function line(s) {
      var D = lead(), x = D && D.S.filter(function (y) { return y.s === s; })[0], i; if (x && x.A.length > 4) return x.A.slice(-90).map(function (b) { return b[4]; });
      if (C[s] && C[s].length > 4) return C[s]; i = items().filter(function (y) { return y.s === s; })[0]; return i && i.sp ? i.sp.map(function (p) { return +p[1]; }).filter(function (v) { return v > 0; }).slice(-90) : [];
    }
    function bars() {
      var n = Date.now(), D = lead(), L = PG.map(function (p) { return p.x.s; }).filter(function (s) { return !(D && D.S.some(function (y) { return y.s === s && y.A.length > 4; })) && n - (cAt[s] || 0) > 6e4; }).slice(0, 12); if (!L.length) return; L.forEach(function (s) { cAt[s] = n; });
      BXAC.ask("req", ["https://api.robinhood.com/marketdata/historicals/?symbols=" + L.join(",") + "&interval=minute&span=day&bounds=24_7"], function (d) { ((d && d.results) || []).forEach(function (r) { if (r && r.symbol) C[r.symbol] = (r.historicals || []).filter(function (b) { return !b.interpolated && +b.close_price > 0; }).slice(-90).map(function (b) { return +b.close_price; }); }); if (open) paint(); });
    }
    function chart(V, lv) {
      if (V.length < 5) return '<div class="nc">차트 받는 중</div>'; var lo = Math.min.apply(0, V), hi = Math.max.apply(0, V), in_ = lv > 0 && lv > lo * .7 && lv < hi * 1.3, Y; if (in_) { lo = Math.min(lo, lv); hi = Math.max(hi, lv); } if (!(hi > lo)) hi = lo * 1.01; Y = function (v) { return (4 + (hi - v) / (hi - lo) * 52).toFixed(1); };
      return '<svg viewBox="0 0 120 60" preserveAspectRatio="none" aria-hidden="true">' + (in_ ? '<path d="M0 ' + Y(lv) + 'H120" stroke="#F5C451" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>' : "") + '<path d="' + V.map(function (v, i) { return (i ? "L" : "M") + (i / (V.length - 1) * 118 + 1).toFixed(1) + " " + Y(v); }).join("") + '" fill="none" stroke="' + (V[V.length - 1] >= V[0] ? "#FF6B6B" : "#6CA6FF") + '" stroke-width="1.8" vector-effect="non-scaling-stroke"/></svg>';
    }
    function card(p, i) {
      var x = p.x, V = line(x.s), v = price(x.s) || V[V.length - 1] || 0, D = lead(), a = D && D.S.filter(function (y) { return y.s === x.s; })[0], it = items().filter(function (y) { return y.s === x.s; })[0], c = it && it.pc > 0 ? +it.pc : a && a.pc > 0 ? a.pc : 0, g = v > 0 && c > 0 ? v / c - 1 : null, t = ago(x);
      return '<div class="ft-w"><button type="button" class="ft-c ' + x.k + '" data-ft="' + esc(x.s) + '">' + (x.y ? '<span class="y">' + [x.y[0]].concat(x.ways.filter(function (n) { return n !== x.y[0]; })).map(function (n) { return "<b>" + esc(n) + "</b>"; }).join("") + "<small>" + esc(x.y[1]) + "</small></span>" : "") + '<span class="l"><span class="h"><i>' + (i + 1) + "</i><b>" + esc(x.s) + "</b>" + (t ? "<em>" + t + "</em>" : p.fresh ? "<em>새로 떴어요</em>" : "") + '</span><span class="f">' + esc(x.f) + "</span><small>" + esc(x.b) + "</small>" + '</span><span class="r"><span class="p">' + (v > 0 ? px(v) : "-") + (g == null ? "" : ' <u class="' + (g < 0 ? "d" : "") + '">' + pc(g) + "</u>") + "</span>" + chart(V, x.lv) + "</span></button>" + (x.src.indexOf("내 보유") >= 0 ? '<button type="button" class="ft-x" data-ftd="' + esc(x.s) + '">🗑 안 샀어요, 삭제</button>' : "") + "</div>";
    }
    /* 대장과 튜터 신호는 메인 탭일 때만 새로 받으므로, 다른 탭이면 메인으로 옮긴 뒤 엶 */
    function press() { hush(); unlock(); var m = document.querySelector('nav button[data-v="alert"]'); if (m && !m.classList.contains("on")) m.click(); think(); PG = stay([], R).map(function (p) { p.fresh = false; return p; }); open = true; paint(); if (list) list.querySelector(".in").scrollTop = 0; }
    function paint() { if (window.bixFab) window.bixFab(); if (!open) return; PG = stay(PG, R).slice(0, 20); bars(); sheet(); }
    /* 신호마다 어떤 전략인지, 지난 기록 (와이 12/29, 버터 21:37 "그 나우 타점이 어떤 전략에서 근거하는지를 표시를 좀 해"). 기록 = 그 자리에 사서 +8%에 걸고 그 밤 끝까지 둔 것. butter-team 연구/나우_팔퍼센트_1229 */
    function how() { return "<b>나우가 보내는 살 신호 3가지</b>" + [W.fade, W.two, W.lead].map(function (y, i) { return "<div><i>" + (i + 1) + " " + esc(y[0]) + "</i>" + esc(y[1]) + "<br>나오는 장: " + esc(y[3]) + "<u>지난 기록: " + esc(y[2]) + "</u></div>"; }).join("") + "<div>세 가지 모두 많이 올랐다가 떨어진 종목이에요. 안 팔린 것은 크게 빠진 적이 많아서, 늘 버는 방법은 아니에요</div><div>직접 적은 살 값과, 산 종목의 버릴 값·팔 때도 같이 나와요</div>"; }
    function sheet() {
      if (!list || !list.isConnected) { list = document.createElement("div"); list.id = "ftp"; list.className = "bxpop"; list.setAttribute("role", "dialog"); list.setAttribute("aria-label", "나우, 지금 볼 종목"); list.addEventListener("click", tap); list.innerHTML = '<div class="in"><div class="tp"><b></b><button type="button" class="ft-s" data-fts></button><button type="button" data-ftx aria-label="닫기">✕</button></div><div class="un" role="status"></div><div class="cs"></div><div class="hw"></div><p>연습 신호는 뜬 지 2분 안에만 나와요. 살 종목은 매도호가가 목표 값과 5% 안으로 가까울 때만 나와요. <b>급한 순서일 뿐, 오를 확률 순서가 아니에요.</b> 연습 신호는 아직 돈을 번다고 확인된 것이 없어요</p><p>칸 맨 위 노란 네모가 신호를 낸 매매법이고, 그 뒤 글은 채운 조건이에요. 노란 점선은 산 값, 살 값, 버릴 값 같은 기준 값이에요. 칸을 누르면 큰 차트로 가요. 값은 한투가 먼저이고, 못 받으면 로빈후드예요. 주문 전에 한투 값을 한 번 더 봐요</p><p>살 종목이 목표 값과 2% 안으로 오거나, 산 종목이 버릴 값에 가깝거나 팔 때가 되면 소리와 진동으로 알려요. 이 앱이 화면에 켜져 있을 때만 울려요</p></div>'; document.body.appendChild(list); }
      var n = PG.length; put(list.querySelector(".tp b"), n ? "나우 · 지금 볼 종목 " + n + "개" : "나우"); put(list.querySelector("[data-fts]"), bell() ? "🔔 소리·진동 켜짐" : "🔕 꺼짐"); put(list.querySelector(".un"), said()); put(list.querySelector(".hw"), how()); put(list.querySelector(".cs"), PG.length ? PG.map(card).join("") : "<p>지금 볼 종목이 없어요. 지나간 신호는 안 보여 줘요. 새로 뜨면 여기에 바로 나와요</p>");
    }
    function shut() { open = false; if (list) list.remove(); list = null; }
    function tap(e) { var r = e.target.closest("[data-ft]"); e.stopPropagation(); e.preventDefault(); var d = e.target.closest("[data-ftd]"); if (e.target.closest("[data-ftx]")) shut(); else if (d) del(d.dataset.ftd); else if (e.target.closest("[data-ftu]")) undo(); else if (r) { shut(); if (window.bixGoMain) window.bixGoMain(r.dataset.ft); } else if (e.target.closest("[data-fts]")) { var on = !bell(); try { localStorage.setItem("bx:nowsnd", on ? "1" : "0"); } catch (x) {} if (on) ring(1); else hush(); sheet(); } }
    function tick() { if (document.hidden) return; if (open && (!list || !list.isConnected)) open = false; try { think(); paint(); bad = 0; } catch (e) { window.__ftErr = e.message; if (++bad >= 6) { clearInterval(T); shut(); window.__nowFab = null; window.__nowBell = false; hush(); } } }
    var css = document.createElement("style"); css.textContent = "#saf .fab{position:relative}#saf .fab i{position:absolute;right:-3px;top:-5px;min-width:19px;height:19px;border-radius:10px;background:#FF4D4F;color:#fff;font:800 12px/19px -apple-system,Roboto,sans-serif;letter-spacing:0;padding:0 4px;box-sizing:border-box}body.bx-fs #saf .fab i{display:none}#ftp .in{height:100%;box-sizing:border-box;border-radius:0;overflow-y:auto;padding:10px 12px 20px;overscroll-behavior:contain;background:#0B1628}#ftp .tp{position:sticky;top:-10px;z-index:1;display:flex;align-items:center;gap:8px;background:#0B1628;margin:-10px -12px 0;padding:10px 12px 6px}#ftp .tp b{flex:1;font-size:18px}#ftp .tp button{min-width:44px;height:44px;border:1px solid #3B4C69;border-radius:10px;background:#16243C;color:#fff;font-size:15px}#ftp .tp .ft-s{font-size:12.5px;font-weight:700;padding:0 10px;white-space:nowrap}#ftp p{color:#A9B5C9;font-size:13px;line-height:1.5;margin:10px 0 0}#ftp p b{color:#fff}" +
      "#ftp .ft-c{display:grid;grid-template-columns:minmax(0,1fr) 128px;gap:10px;width:100%;margin-top:8px;padding:8px 10px;text-align:left;border:2px solid #F5C451;border-radius:14px;background:#16243C;color:#fff;font:500 13px/1.35 -apple-system,'Noto Sans KR',Roboto,sans-serif}#ftp .ft-c.stop,#ftp .ft-c.near,#ftp .ft-c.low{border-color:#6CA6FF}#ftp .ft-c.sell{border-color:#FF6B6B}#ftp .ft-c.close,#ftp .ft-c.soon{border-color:#3B4C69}#ftp .l,#ftp .r{display:block;min-width:0}#ftp .h{display:flex;align-items:center;gap:6px}#ftp .h i{font-style:normal;font-weight:800;color:#F5C451}#ftp .h b{font-size:18px;font-weight:900}#ftp .h em{margin-left:auto;font-style:normal;font-weight:700;font-size:12px;color:#F5C451;white-space:nowrap}#ftp .f{display:block;font-size:14.5px;font-weight:700;margin-top:2px}#ftp .ft-c small{display:block;font-size:12.5px;color:#C9D3E3;margin-top:1px}#ftp .p{display:block;text-align:right;font-weight:800;font-size:14px;white-space:nowrap;font-variant-numeric:tabular-nums}#ftp .p u{text-decoration:none;font-size:12px;color:#FF6B6B}#ftp .p u.d{color:#6CA6FF}#ftp svg{display:block;width:100%;height:50px;margin-top:3px}#ftp .y{grid-column:1/-1;display:block;border-bottom:1px solid #2A3A55;margin-bottom:-3px;padding-bottom:6px;line-height:1.55}#ftp .hw u{text-decoration:none;color:#8FE3BF}#ftp .hw{margin-top:12px;padding:10px 12px;border:1px solid #2A3A55;border-radius:14px;background:#111D33}#ftp .hw>b{display:block;font-size:15px;color:#fff}#ftp .hw div{padding:8px 0 0;font-size:13.5px;line-height:1.5;color:#C9D3E3}#ftp .hw i{font-style:normal;font-weight:800;color:#F5C451;margin-right:6px}#ftp .hw u{display:block}#ftp .y b{display:inline-block;margin:0 5px 0 0;padding:2px 7px;border-radius:7px;background:#0B1628;border:1px solid #F5C451;color:#F5C451;font-size:12.5px;font-weight:800;line-height:1.3}#ftp .ft-c .y small{display:inline;margin:0}#ftp .ft-x{display:block;width:100%;min-height:46px;margin-top:5px;border:1px solid #FF6B6B;border-radius:12px;background:#0B1628;color:#FF8A8A;font:700 14.5px/1.2 -apple-system,'Noto Sans KR',Roboto,sans-serif}#ftp .un{display:flex;align-items:center;gap:10px;margin-top:8px;padding:8px 10px;border:1px solid #34D399;border-radius:12px;color:#fff;font-size:14px;line-height:1.4}#ftp .un:empty{display:none}#ftp .un span{flex:1}#ftp .un button{flex:none;min-height:44px;padding:0 14px;border:1px solid #34D399;border-radius:10px;background:#16243C;color:#fff;font-weight:700;font-size:14px}#ftp .nc{height:50px;display:flex;align-items:center;justify-content:center;font-size:12px;color:#8C9BB4}"; document.head.appendChild(css);
    document.addEventListener("click", function () { if (bell()) unlock(); }, true);   // 화면을 한 번 눌러야 브라우저가 소리를 허락함
    T = setInterval(tick, 1000); tick(); api.view = function () { return R; }; window.__nowFab = fab;
    /* 큰 차트에서는 전처럼 ⚡ 창 */
    document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("#saf .fab"); if (!b || document.body.classList.contains("bx-fs")) return; e.stopPropagation(); e.preventDefault(); try { press(); } catch (x) { window.__ftErr = x.message; } }, true); paint();
  }
  var api = { rank: rank, stay: stay, fresh: fresh, loud: loud, live: live, near: near, held: held, ping: ping, start: start, K: K, W: W }; return api;
});
