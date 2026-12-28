/* 나우 (아이 12/29, 버터 "뭐가 가장 시급하게 유력하게 봐야 되는 상황인지를 알 수가 없어. 그것으로 바로 넘어갈 수 있는 패스트트랙")
   새 신호를 만들지 않음. 앱이 이미 내는 말을 한 곳에 모아 급한 순서로 세움. 아래 노란 동그라미 "나우"를 누르면 급한 종목을 차트와 함께 한 페이지에 모아 보여 줌 (버터 12/29 "해당 페이지 몰아 있는 페이지로 넘어가게 해. 5개를 다 확인하는데 5번 클릭하라는 건 좀 아닌 거 같애"). 칸을 누르면 메인의 그 종목
   순서: 산 종목의 버릴 값 → 산 종목의 팔 때 → 산 종목이 위험할 때 → 관심 살 값에 닿음 → 연습 신호(남은 시간이 있음) → 살 값 3% 안 → 곧 나올 수 있는 자리 → 방금 온 타점 알림. 같은 칸이면 여러 곳에 나온 종목, 그다음 남은 시간이 짧은 것
   버릴 값은 차트 아래 튜터가 정해 둔 것만 씀(없으면 산 값에서 10% 밀렸을 때 알림)
   순서는 급한 순서일 뿐 오를 확률이 아님. 보기만: 주문·소리·알림·봇은 안 건드림. 끄기: index.html에서 이 파일 줄 하나를 지움 */
(function (g, f) { var c = f(); if (typeof module === "object" && module.exports) module.exports = c; else { g.BXFT = c; c.start(); } })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var K = { stop: 100, sell: 95, near: 90, ping: 85, sig: 70, close: 60, soon: 40, news: 30 };
  function px(v) { return !(v > 0) ? "-" : "$" + (v < 1 ? v.toFixed(4) : v.toFixed(2)); }
  function pc(v) { return (v >= 0 ? "+" : "−") + Math.abs(v * 100).toFixed(1) + "%"; }
  /* 어떤 매매법에서 나온 말인지와 채운 조건 (버터 12/29 "현재 이 신호를 준 종목이 어떤 매매법에 해당해서 사인을 준 건지 표시해"). 조건은 mz.js와 spot.js(engine.js)의 기준 그대로 */
  var W = {
    fade: ["음전배팅", "전날 값보다 80% 넘게 쏜 뒤, 전날 값 아래에서 15분 넘게 버텼어요"],
    red: ["음전배팅", "전날 값보다 80% 넘게 쏘고 전날 값 아래로 내려와 버티는 중이에요"],
    two: ["두 번째 바닥", "고점에서 30% 넘게 빠지고 10% 튄 뒤, 첫 바닥 값으로 다시 왔어요"],
    lead: ["대장 −30%", "오늘 많이 오른 3등 안 종목이 30% 넘게 빠진 뒤, 바닥을 지키고 다시 올랐어요"],
    leadw: ["대장 −30%", "오늘 많이 오른 3등 안 종목이 30% 넘게 빠지고 바닥을 지키는 중이에요"],
    stop: ["버릴 값", "차트 아래 튜터에 정해 둔 버릴 값이에요"],
    own: ["마쯔가 파는 법", ""],
    ping: ["내가 적은 살 값", "매매법 신호는 아니에요"],
    news: ["타점 알림", "봇이 보낸 알림이에요. 조건은 타점 탭에서 봐요"]
  };
  /* L = [{s, k 종류, a 할 말, b 까닭, src 어디서 나온 말, end 끝나는 시각 ms}] → 종목마다 가장 급한 것 하나, 나온 곳 수 n */
  function rank(L) {
    var o = {}; L.forEach(function (x) { var e = o[x.s]; if (!e) { e = o[x.s] = { s: x.s, src: [], ways: [] }; } if (x.y) { var y = x.y[0]; if (e.ways.indexOf(y) < 0) e.ways.push(y); } if (e.src.indexOf(x.src) < 0) e.src.push(x.src); if (e.w == null || K[x.k] > e.w || K[x.k] === e.w && (x.end || 1 / 0) < (e.end || 1 / 0)) { e.w = K[x.k]; e.k = x.k; e.a = x.a; e.f = x.f || x.a; e.b = x.b; e.end = x.end || 0; e.lv = x.lv; e.y = x.y; e.top = x.src; } });
    return Object.keys(o).map(function (s) { o[s].n = o[s].src.length; return o[s]; }).sort(function (a, b) { return b.w - a.w || b.n - a.n || (a.end || 1 / 0) - (b.end || 1 / 0) || (a.s < b.s ? -1 : 1); });
  }
  /* 페이지를 보는 동안 칸이 자리를 안 옮기게: 처음 순서를 지키고, 새로 뜬 것은 맨 아래, 지나간 것은 흐리게 남김. P = [{x, gone, fresh}] */
  function stay(P, R) {
    var by = {}, had = {}; R.forEach(function (x) { by[x.s] = x; }); P = P.map(function (p) { had[p.x.s] = 1; var n = by[p.x.s]; return { x: n || p.x, gone: !n, fresh: p.fresh }; });
    R.forEach(function (x) { if (!had[x.s]) P.push({ x: x, gone: false, fresh: true }); }); return P;
  }
  /* 산 종목 하나. o = {s, avg, px, stop, hi 가장 높았던 수익, zone, day 산 지 며칠, red}, own = 마쯔가 방식의 파는 말(mz.js) */
  function held(o, own) {
    var r = o.px / o.avg - 1, st = o.stop > 0 ? o.stop : 0, u; if (!(o.px > 0 && o.avg > 0)) return null;
    if (st && o.px <= st) return { s: o.s, k: "stop", a: "버릴 값 깨짐", f: "버릴 값이 깨졌어요", b: "산 값에서 " + pc(r) + " · 버릴 값 " + px(st), lv: st, y: W.stop, src: "내 보유" };
    u = own && own({ g: r, hi: o.hi, pre: o.zone === "pre", ds: o.zone === "day", day: Math.min(o.day || 0, .9), red: o.red });
    if (u && u.k === "half") return { s: o.s, k: "sell", a: "팔 때예요", f: u.t || u.a, b: "산 값 " + px(o.avg) + "에서 " + pc(r), lv: o.avg, y: [W.own[0], (u.b || "").replace(/\. .*/, "")], src: "내 보유" };
    if (st && o.px <= st * 1.03) return { s: o.s, k: "near", a: "버릴 값 코앞", f: "버릴 값이 코앞이에요", b: "버릴 값 " + px(st) + "까지 " + pc(st / o.px - 1), lv: st, y: W.stop, src: "내 보유" };
    if (u) return { s: o.s, k: "near", a: r <= -.1 ? "10% 넘게 밀림" : "아직 안 튐", f: u.a, b: "산 값 " + px(o.avg) + "에서 " + pc(r), lv: o.avg, y: [W.own[0], (u.b || "").replace(/\. .*/, "")], src: "내 보유" };
    return null;
  }
  /* 관심 살 값. x = ping.js 저장값 {p, up, hit:{t}}, v = 지금 값 */
  function ping(s, x, v, now) {
    if (x.hit) return now - x.hit.t < 6e5 ? { s: s, k: "ping", a: "살 값 닿음", f: "적어 둔 살 값에 닿았어요", b: "살 값 " + px(x.p) + " · 바닥이 안 깨지는지 봐요", lv: x.p, y: W.ping, src: "관심 살 값", end: x.hit.t + 6e5 } : null;
    var d = v > 0 ? v / x.p - 1 : 9; return Math.abs(d) <= .03 ? { s: s, k: "close", a: "살 값 근처", f: "적어 둔 살 값이 가까워요", b: "살 값 " + px(x.p) + "까지 " + pc(x.p / v - 1), lv: x.p, y: W.ping, src: "관심 살 값" } : null;
  }
  function start() {
    if (!window.XRN || !XRN.req || !window.BXAC || !BXAC.ask || !document.body) return;
    var E = window.BXE, Q = {}, qAt = 0, HI = {}, R = [], PG = [], C = {}, cAt = {}, open = false, list, MZ = {}, bad = 0, T = 0, NAME = {};
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    function lead() { try { return BXLD.state(); } catch (e) { return null; } }                                         // 켜진 직후 1초는 아직 답이 없음
    function items() { return (window.__xD && window.__xD.items) || []; }
    function mine() { var o = {}, A = window.BXOW ? BXOW.all() : {}; Object.keys(A).forEach(function (s) { if (A[s].avg > 0) o[s] = { avg: A[s].avg, t: A[s].t }; }); items().forEach(function (x) { if (x.hold && x.hold.avg > 0) o[x.s] = { avg: +x.hold.avg, t: (o[x.s] || {}).t || 0 }; }); return o; }
    function price(s) { var q = Q[s]; return q && Date.now() - q.t < 3e4 ? q.p : 0; }
    function pull(L, reg) {
      var n = Date.now(); if (!L.length || n - qAt < 5e3) return; qAt = n;
      BXAC.ask("req", ["https://api.robinhood.com/marketdata/quotes/?bounds=24_5&symbols=" + L.slice(0, 30).join(",")], function (d) { ((d && d.results) || []).forEach(function (q) { var p = q && q.symbol ? (reg ? +q.last_trade_price : +q.last_non_reg_trade_price || +q.last_extended_hours_trade_price || +q.last_trade_price) : 0; if (p > 0) Q[q.symbol] = { p: p, t: Date.now() }; }); });
    }
    /* 대장 감지가 지켜보는 종목에 마쯔가 방식 규칙(차트 아래 튜터와 같은 말)을 봉이 바뀔 때만 다시 물음 */
    function mz(z, out) {
      var D = lead(), N = D && D.N, n = Date.now(), m; if (!window.BXMZ || !N || !N.k || !E || z.k !== N.k) return; m = E.mOf(n, z);
      D.S.forEach(function (x) {
        var A = x.A, l = A[A.length - 1], key, c, e; if (!l || !(x.pc > 0) || m - l[0] > 4) return; key = m + "|" + A.length + "|" + l[4]; e = MZ[x.s];
        if (!e || e.key !== key) { var B = z.k === "day" ? A.map(function (b) { return [b[0], b[1], Math.max(b[1], b[4]), Math.min(b[1], b[4]), b[4], 0, 0, b[5] || 0, b[2]]; }) : BXSP.bars(A, E.close(z.day)); try { c = BXMZ.say({ A: B, pc: x.pc, k: z.k, now: m, c: E.close(z.day), t: function (y) { return E.hm(E.at(z.day, y)); } }); } catch (q) { c = null; } e = MZ[x.s] = { key: key, c: c, fd: c && c.life === "fade" }; }
        c = e.c; if (!c) return;
        if (c.v === "buy") { var lim = c.box && c.box[0], q = /(\d\d):(\d\d)까지만/.exec((lim && lim[2]) || ""), end = 0; if (q) { var w = new Date(n + 324e5); end = Date.UTC(w.getUTCFullYear(), w.getUTCMonth(), w.getUTCDate(), +q[1], +q[2]) - 324e5; if (end < n - 12 * 36e5) end += 864e5; } if (end && end <= n) return; var cap = parseFloat(((lim && lim[1]) || "").replace(/^\$/, "")); if (cap > 0 && l[4] > cap * 1.01) return;   /* 이미 비싸진 신호는 급한 것이 아님 (대장 연습 신호와 같은 1%) */ out.push({ s: x.s, k: "sig", a: e.fd ? "음전 연습" : "바닥 연습", f: (e.fd ? "음전배팅" : "두 번째 바닥") + " 연습 신호", b: lim ? lim[1].replace(/까지$/, "") + "까지만 봐요" : c.b, lv: cap || 0, y: e.fd ? W.fade : W.two, src: "튜터", end: end }); }
        else if (c.v === "wait" && e.fd && /^꺼진 뒤 1\d분째/.test(c.a)) out.push({ s: x.s, k: "soon", a: "곧 음전", f: c.a.replace(/\. .*/, ""), b: "15분을 버티면 음전배팅 연습 신호가 떠요", y: W.red, src: "튜터" });
      });
    }
    function spot(out) {
      var N = (lead() || {}).N, v, n = Date.now(); if (!N || !N.k || !window.BXSP || !BXSP.view) return; v = BXSP.view();
      var live = BXSP.live(N.m, E.close(N.d)); v.R.forEach(function (r, i) { var w = v.words[i], left; if (!w || N.m - r.m > 4) return; if (w[1] === "b") { left = r.t.sig + 1 + BXSP.LATE - N.m; out.push({ s: r.s, k: "sig", a: "대장 연습", f: "대장 연습 신호", b: px(r.t.lim * 1.01) + "까지만 봐요", lv: r.t.lim, y: W.lead, src: "대장", end: (Math.floor(n / 6e4) + left) * 6e4 }); } else if (live && w[1] === "r") out.push({ s: r.s, k: "soon", a: "바닥 지킴", f: "바닥 지키는 중", b: "1분봉이 " + px(r.S.b[2]) + " 위에서 끝나면 대장 신호가 떠요", lv: r.S.b[2], y: W.leadw, src: "대장" }); });
    }
    /* 봇이 보낸 타점 알림 가운데 3분 안에 온, 종목이 하나인 것 */
    function feed(out) { var n = Date.now() / 1e3; document.querySelectorAll("#xtp .xtp-c:not(.bx-tpo) button[data-tp]").forEach(function (b) { NAME[b.dataset.tp] = b.textContent.trim(); }); ((window.__xD && window.__xD.feed) || []).forEach(function (x) { if (!x || x.c === "gap" || !(n - x.t < 180) || !x.s || x.s.length !== 1 || !/^[A-Z.]{1,8}$/.test(x.s[0])) return; out.push({ s: x.s[0], k: "news", a: "새 알림", f: "방금 온 타점 알림", b: NAME[x.c] ? "종류: " + NAME[x.c] : "종류는 타점 탭에서 봐요", y: [NAME[x.c] ? "타점 알림 · " + NAME[x.c] : W.news[0], W.news[1]], src: "알림", end: (x.t + 180) * 1e3 }); }); }
    function think() {
      var n = Date.now(), z = E ? E.zone(n) : { k: "off" }, H = mine(), P = {}, out = [], G = window.__bxGuide && __bxGuide.st ? __bxGuide.st() : {}, reg = z.k === "reg"; try { P = JSON.parse(localStorage.getItem("bx:ping")) || {}; } catch (e) {}
      pull(Object.keys(H).concat(Object.keys(P).filter(function (s) { return !H[s]; })), reg);
      if (z.k !== "off") Object.keys(H).forEach(function (s) { var h = H[s], v = price(s), t = G[s] && Math.abs(G[s].avg / h.avg - 1) < .001 ? G[s] : null, g = v / h.avg - 1, i = items().filter(function (x) { return x.s === s; })[0], hk = s + h.avg, x; if (!(v > 0)) return; HI[hk] = Math.max(HI[hk] == null ? -9 : HI[hk], g, t && t.hi || -9); x = held({ s: s, avg: h.avg, px: v, stop: t && t.stop || 0, hi: HI[hk], zone: z.k, day: h.t ? (n - h.t) / 864e5 : 1, red: !!(i && i.pc > 0 && h.avg < i.pc) }, window.BXMZ && BXMZ.own); if (x) out.push(x); });
      if (z.k !== "off") { Object.keys(P).forEach(function (s) { if (H[s] || !P[s] || !(P[s].p > 0)) return; var x = ping(s, P[s], price(s), n); if (x) out.push(x); }); mz(z, out); spot(out); }
      feed(out); R = rank(out);
    }
    function left(x) { var s = x.end ? Math.ceil((x.end - Date.now()) / 6e4) : 0; return x.k === "sig" && s > 0 ? s + "분" : ""; }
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
      var x = p.x, V = line(x.s), v = price(x.s) || V[V.length - 1] || 0, D = lead(), a = D && D.S.filter(function (y) { return y.s === x.s; })[0], it = items().filter(function (y) { return y.s === x.s; })[0], c = it && it.pc > 0 ? +it.pc : a && a.pc > 0 ? a.pc : 0, g = v > 0 && c > 0 ? v / c - 1 : null, t = left(x);
      return '<button type="button" class="ft-c ' + x.k + (p.gone ? " gone" : "") + '" data-ft="' + esc(x.s) + '"><span class="l"><span class="h"><i>' + (i + 1) + "</i><b>" + esc(x.s) + "</b>" + (p.gone ? "<em>지나갔어요</em>" : t ? "<em>" + t + " 남음</em>" : p.fresh ? "<em>새로 떴어요</em>" : "") + '</span><span class="f">' + esc(x.f) + "</span><small>" + esc(x.b) + "</small>" + '</span><span class="r"><span class="p">' + (v > 0 ? px(v) : "-") + (g == null ? "" : ' <u class="' + (g < 0 ? "d" : "") + '">' + pc(g) + "</u>") + "</span>" + chart(V, x.lv) + "</span>" + (x.y ? '<span class="y">' + [x.y[0]].concat(x.ways.filter(function (n) { return n !== x.y[0]; })).map(function (n) { return "<b>" + esc(n) + "</b>"; }).join("") + "<small>" + esc(x.y[1]) + "</small></span>" : "") + "</button>";
    }
    /* 대장과 튜터 신호는 메인 탭일 때만 새로 받으므로, 다른 탭이면 메인으로 옮긴 뒤 엶 */
    function press() { var m = document.querySelector('nav button[data-v="alert"]'); if (m && !m.classList.contains("on")) m.click(); think(); PG = stay([], R).map(function (p) { p.fresh = false; return p; }); open = true; paint(); if (list) list.querySelector(".in").scrollTop = 0; }
    function paint() { if (window.bixFab) window.bixFab(); if (!open) return; PG = stay(PG, R).slice(0, 20); bars(); sheet(); }
    function sheet() {
      if (!list || !list.isConnected) { list = document.createElement("div"); list.id = "ftp"; list.className = "bxpop"; list.setAttribute("role", "dialog"); list.setAttribute("aria-label", "나우, 지금 볼 종목"); list.addEventListener("click", tap); list.innerHTML = '<div class="in"><div class="tp"><b></b><button type="button" data-ftx aria-label="닫기">✕</button></div><div class="cs"></div><p>산 종목이 먼저, 그다음은 적어 둔 살 값, 연습 신호 순서예요. <b>급한 순서일 뿐, 오를 확률 순서가 아니에요.</b> 연습 신호는 아직 돈을 번다고 확인된 것이 없어요</p><p>노란 네모는 신호를 낸 매매법이고, 그 뒤 글은 채운 조건이에요. 노란 점선은 산 값, 살 값, 버릴 값 같은 기준 값이에요. 칸을 누르면 큰 차트로 가요. 값은 로빈후드라 주문 전에 한투 값을 봐요</p><button type="button" class="ft-t" data-ftt>🎮 트레이닝 (가상 매매) 열기</button></div>'; document.body.appendChild(list); }
      var n = PG.filter(function (p) { return !p.gone; }).length; put(list.querySelector(".tp b"), n ? "나우 · 지금 볼 종목 " + n + "개" : "나우"); put(list.querySelector(".cs"), PG.length ? PG.map(card).join("") : "<p>지금은 급한 것이 없어요. 신호가 뜨면 여기에 차트와 함께 모여요</p>");
    }
    function shut() { open = false; if (list) list.remove(); list = null; }
    function tap(e) { var r = e.target.closest("[data-ft]"); e.stopPropagation(); e.preventDefault(); if (e.target.closest("[data-ftx]")) shut(); else if (r) { shut(); if (window.bixGoMain) window.bixGoMain(r.dataset.ft); } else if (e.target.closest("[data-ftt]")) { shut(); if (window.bixOpenTR) window.bixOpenTR(""); } }
    function tick() { if (document.hidden) return; if (open && (!list || !list.isConnected)) open = false; try { think(); paint(); bad = 0; } catch (e) { window.__ftErr = e.message; if (++bad >= 6) { clearInterval(T); shut(); window.__nowFab = null; } } }
    var css = document.createElement("style"); css.textContent = "#saf .fab{position:relative}#saf .fab i{position:absolute;right:-3px;top:-5px;min-width:19px;height:19px;border-radius:10px;background:#FF4D4F;color:#fff;font:800 12px/19px -apple-system,Roboto,sans-serif;letter-spacing:0;padding:0 4px;box-sizing:border-box}body.bx-fs #saf .fab i{display:none}#ftp .ft-t{width:100%;min-height:44px;margin-top:12px;border:1px solid #3B4C69;border-radius:12px;background:#0B1628;color:#C9D3E3;font:700 14px/1.2 -apple-system,'Noto Sans KR',Roboto,sans-serif}#ftp .in{height:100%;box-sizing:border-box;border-radius:0;overflow-y:auto;padding:10px 12px 20px;overscroll-behavior:contain;background:#0B1628}#ftp .tp{position:sticky;top:-10px;z-index:1;display:flex;align-items:center;gap:8px;background:#0B1628;margin:-10px -12px 0;padding:10px 12px 6px}#ftp .tp b{flex:1;font-size:18px}#ftp .tp button{min-width:44px;height:44px;border:1px solid #3B4C69;border-radius:10px;background:#16243C;color:#fff;font-size:15px}#ftp p{color:#A9B5C9;font-size:13px;line-height:1.5;margin:10px 0 0}#ftp p b{color:#fff}" +
      "#ftp .ft-c{display:grid;grid-template-columns:minmax(0,1fr) 128px;gap:10px;width:100%;margin-top:8px;padding:8px 10px;text-align:left;border:2px solid #F5C451;border-radius:14px;background:#16243C;color:#fff;font:500 13px/1.35 -apple-system,'Noto Sans KR',Roboto,sans-serif}#ftp .ft-c.stop,#ftp .ft-c.near{border-color:#6CA6FF}#ftp .ft-c.sell{border-color:#FF6B6B}#ftp .ft-c.close,#ftp .ft-c.soon,#ftp .ft-c.news{border-color:#3B4C69}#ftp .ft-c.gone{opacity:.5}#ftp .l,#ftp .r{display:block;min-width:0}#ftp .h{display:flex;align-items:center;gap:6px}#ftp .h i{font-style:normal;font-weight:800;color:#F5C451}#ftp .h b{font-size:18px;font-weight:900}#ftp .h em{margin-left:auto;font-style:normal;font-weight:700;font-size:12px;color:#F5C451;white-space:nowrap}#ftp .f{display:block;font-size:14.5px;font-weight:700;margin-top:2px}#ftp .ft-c small{display:block;font-size:12.5px;color:#C9D3E3;margin-top:1px}#ftp .p{display:block;text-align:right;font-weight:800;font-size:14px;white-space:nowrap;font-variant-numeric:tabular-nums}#ftp .p u{text-decoration:none;font-size:12px;color:#FF6B6B}#ftp .p u.d{color:#6CA6FF}#ftp svg{display:block;width:100%;height:50px;margin-top:3px}#ftp .y{grid-column:1/-1;display:block;border-top:1px solid #2A3A55;margin-top:-3px;padding-top:5px;line-height:1.55}#ftp .y b{display:inline-block;margin:0 5px 0 0;padding:2px 7px;border-radius:7px;background:#0B1628;border:1px solid #F5C451;color:#F5C451;font-size:12.5px;font-weight:800;line-height:1.3}#ftp .ft-c .y small{display:inline;margin:0}#ftp .nc{height:50px;display:flex;align-items:center;justify-content:center;font-size:12px;color:#8C9BB4}"; document.head.appendChild(css);
    T = setInterval(tick, 1000); tick(); api.view = function () { return R; }; window.__nowFab = fab;
    /* 큰 차트에서는 전처럼 ⚡ 창 */
    document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("#saf .fab"); if (!b || document.body.classList.contains("bx-fs")) return; e.stopPropagation(); e.preventDefault(); try { press(); } catch (x) { window.__ftErr = x.message; } }, true); paint();
  }
  var api = { rank: rank, stay: stay, held: held, ping: ping, start: start, K: K, W: W }; return api;
});
