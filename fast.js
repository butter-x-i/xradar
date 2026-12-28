/* 나우 (아이 12/29, 버터 "뭐가 가장 시급하게 유력하게 봐야 되는 상황인지를 알 수가 없어. 그것으로 바로 넘어갈 수 있는 패스트트랙")
   새 신호를 만들지 않음. 앱이 이미 내는 말을 한 곳에 모아 급한 순서로 세움. 아래 노란 동그라미 "나우"를 누르면 가장 급한 종목이 메인에서 펼쳐지고, 1분 안에 또 누르면 그다음 종목 (버터 12/29 "노란색 트레이닝 버튼을 나우라는 이름으로")
   순서: 산 종목의 버릴 값 → 산 종목의 팔 때 → 산 종목이 위험할 때 → 관심 살 값에 닿음 → 연습 신호(남은 시간이 있음) → 살 값 3% 안 → 곧 나올 수 있는 자리 → 방금 온 타점 알림. 같은 칸이면 여러 곳에 나온 종목, 그다음 남은 시간이 짧은 것
   버릴 값은 차트 아래 튜터가 정해 둔 것만 씀(없으면 산 값에서 10% 밀렸을 때 알림)
   순서는 급한 순서일 뿐 오를 확률이 아님. 보기만: 주문·소리·알림·봇은 안 건드림. 끄기: index.html에서 이 파일 줄 하나를 지움 */
(function (g, f) { var c = f(); if (typeof module === "object" && module.exports) module.exports = c; else { g.BXFT = c; c.start(); } })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var K = { stop: 100, sell: 95, near: 90, ping: 85, sig: 70, close: 60, soon: 40, news: 30 }, HOLD = 15e3;
  function px(v) { return !(v > 0) ? "-" : "$" + (v < 1 ? v.toFixed(4) : v.toFixed(2)); }
  function pc(v) { return (v >= 0 ? "+" : "−") + Math.abs(v * 100).toFixed(1) + "%"; }
  /* L = [{s, k 종류, a 할 말, b 까닭, src 어디서 나온 말, end 끝나는 시각 ms}] → 종목마다 가장 급한 것 하나, 나온 곳 수 n */
  function rank(L) {
    var o = {}; L.forEach(function (x) { var e = o[x.s]; if (!e) { e = o[x.s] = { s: x.s, src: [] }; } if (e.src.indexOf(x.src) < 0) e.src.push(x.src); if (e.w == null || K[x.k] > e.w || K[x.k] === e.w && (x.end || 1 / 0) < (e.end || 1 / 0)) { e.w = K[x.k]; e.k = x.k; e.a = x.a; e.f = x.f || x.a; e.b = x.b; e.end = x.end || 0; e.top = x.src; } });
    return Object.keys(o).map(function (s) { o[s].n = o[s].src.length; return o[s]; }).sort(function (a, b) { return b.w - a.w || b.n - a.n || (a.end || 1 / 0) - (b.end || 1 / 0) || (a.s < b.s ? -1 : 1); });
  }
  /* 맨 위가 자꾸 바뀌어 잘못 누르지 않게: 더 급한 칸이 나오거나 사라지거나 15초가 지나야 바꿈 */
  function keep(R, was, now) { if (!R.length) return null; var c = was && R.filter(function (x) { return x.s === was.s; })[0]; return c && R[0].w <= c.w && now - was.t < HOLD ? c : R[0]; }
  /* 산 종목 하나. o = {s, avg, px, stop, hi 가장 높았던 수익, zone, day 산 지 며칠, red}, own = 마쯔가 방식의 파는 말(mz.js) */
  function held(o, own) {
    var r = o.px / o.avg - 1, st = o.stop > 0 ? o.stop : 0, u; if (!(o.px > 0 && o.avg > 0)) return null;
    if (st && o.px <= st) return { s: o.s, k: "stop", a: "버릴 값 깨짐", f: "버릴 값이 깨졌어요", b: "지금 " + px(o.px) + " (" + pc(r) + ") · 버릴 값 " + px(st), src: "내 보유" };
    u = own && own({ g: r, hi: o.hi, pre: o.zone === "pre", ds: o.zone === "day", day: Math.min(o.day || 0, .9), red: o.red });
    if (u && u.k === "half") return { s: o.s, k: "sell", a: "팔 때예요", f: u.t || u.a, b: "지금 " + px(o.px) + " (" + pc(r) + ") · 산 값 " + px(o.avg), src: "내 보유" };
    if (st && o.px <= st * 1.03) return { s: o.s, k: "near", a: "버릴 값 코앞", f: "버릴 값이 코앞이에요", b: "지금 " + px(o.px) + " · 버릴 값 " + px(st) + " (" + pc(st / o.px - 1) + ")", src: "내 보유" };
    if (u) return { s: o.s, k: "near", a: r <= -.1 ? "10% 넘게 밀림" : "아직 안 튐", f: u.a, b: "지금 " + px(o.px) + " (" + pc(r) + ")", src: "내 보유" };
    return null;
  }
  /* 관심 살 값. x = ping.js 저장값 {p, up, hit:{t}}, v = 지금 값 */
  function ping(s, x, v, now) {
    if (x.hit) return now - x.hit.t < 6e5 ? { s: s, k: "ping", a: "살 값 닿음", f: "적어 둔 살 값에 닿았어요", b: "살 값 " + px(x.p) + (v > 0 ? " · 지금 " + px(v) : "") + " · 바닥이 안 깨지는지 봐요", src: "관심 살 값", end: x.hit.t + 6e5 } : null;
    var d = v > 0 ? v / x.p - 1 : 9; return Math.abs(d) <= .03 ? { s: s, k: "close", a: "살 값 근처", f: "적어 둔 살 값이 가까워요", b: "살 값 " + px(x.p) + " · 지금 " + px(v), src: "관심 살 값" } : null;
  }
  function start() {
    if (!window.XRN || !XRN.req || !window.BXAC || !BXAC.ask || !document.body) return;
    var E = window.BXE, Q = {}, qAt = 0, HI = {}, R = [], top = null, open = false, went = {}, cur = "", till = 0, box, list, MZ = {}, bad = 0, T = 0, NAME = {};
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
        if (c.v === "buy") { var lim = c.box && c.box[0], q = /(\d\d):(\d\d)까지만/.exec((lim && lim[2]) || ""), end = 0; if (q) { var w = new Date(n + 324e5); end = Date.UTC(w.getUTCFullYear(), w.getUTCMonth(), w.getUTCDate(), +q[1], +q[2]) - 324e5; if (end < n - 12 * 36e5) end += 864e5; } if (end && end <= n) return; var cap = parseFloat(((lim && lim[1]) || "").replace(/^\$/, "")); if (cap > 0 && l[4] > cap * 1.01) return;   /* 이미 비싸진 신호는 급한 것이 아님 (대장 연습 신호와 같은 1%) */ out.push({ s: x.s, k: "sig", a: e.fd ? "음전 연습" : "바닥 연습", f: (e.fd ? "음전배팅" : "두 번째 바닥") + " 연습 신호", b: lim ? lim[1].replace(/까지$/, "") + "까지만 봐요" : c.b, src: "튜터", end: end }); }
        else if (c.v === "wait" && e.fd && /^꺼진 뒤 1\d분째/.test(c.a)) out.push({ s: x.s, k: "soon", a: "곧 음전", f: c.a.replace(/\. .*/, ""), b: "15분을 버티면 음전배팅 연습 신호가 떠요", src: "튜터" });
      });
    }
    function spot(out) {
      var N = (lead() || {}).N, v, n = Date.now(); if (!N || !N.k || !window.BXSP || !BXSP.view) return; v = BXSP.view();
      var live = BXSP.live(N.m, E.close(N.d)); v.R.forEach(function (r, i) { var w = v.words[i], left; if (!w || N.m - r.m > 4) return; if (w[1] === "b") { left = r.t.sig + 1 + BXSP.LATE - N.m; out.push({ s: r.s, k: "sig", a: "대장 연습", f: "대장 연습 신호", b: px(r.t.lim * 1.01) + "까지만 봐요", src: "대장", end: (Math.floor(n / 6e4) + left) * 6e4 }); } else if (live && w[1] === "r") out.push({ s: r.s, k: "soon", a: "바닥 지킴", f: "바닥 지키는 중", b: "1분봉이 " + px(r.S.b[2]) + " 위에서 끝나면 대장 신호가 떠요", src: "대장" }); });
    }
    /* 봇이 보낸 타점 알림 가운데 3분 안에 온, 종목이 하나인 것 */
    function feed(out) { var n = Date.now() / 1e3; document.querySelectorAll("#xtp .xtp-c:not(.bx-tpo) button[data-tp]").forEach(function (b) { NAME[b.dataset.tp] = b.textContent.trim(); }); ((window.__xD && window.__xD.feed) || []).forEach(function (x) { if (!x || x.c === "gap" || !(n - x.t < 180) || !x.s || x.s.length !== 1 || !/^[A-Z.]{1,8}$/.test(x.s[0])) return; out.push({ s: x.s[0], k: "news", a: "새 알림", f: "방금 온 타점 알림", b: NAME[x.c] || "타점 탭", src: "알림", end: (x.t + 180) * 1e3 }); }); }
    function think() {
      var n = Date.now(), z = E ? E.zone(n) : { k: "off" }, H = mine(), P = {}, out = [], G = window.__bxGuide && __bxGuide.st ? __bxGuide.st() : {}, reg = z.k === "reg"; try { P = JSON.parse(localStorage.getItem("bx:ping")) || {}; } catch (e) {}
      pull(Object.keys(H).concat(Object.keys(P).filter(function (s) { return !H[s]; })), reg);
      if (z.k !== "off") Object.keys(H).forEach(function (s) { var h = H[s], v = price(s), t = G[s] && Math.abs(G[s].avg / h.avg - 1) < .001 ? G[s] : null, g = v / h.avg - 1, i = items().filter(function (x) { return x.s === s; })[0], hk = s + h.avg, x; if (!(v > 0)) return; HI[hk] = Math.max(HI[hk] == null ? -9 : HI[hk], g, t && t.hi || -9); x = held({ s: s, avg: h.avg, px: v, stop: t && t.stop || 0, hi: HI[hk], zone: z.k, day: h.t ? (n - h.t) / 864e5 : 1, red: !!(i && i.pc > 0 && h.avg < i.pc) }, window.BXMZ && BXMZ.own); if (x) out.push(x); });
      if (z.k !== "off") { Object.keys(P).forEach(function (s) { if (H[s] || !P[s] || !(P[s].p > 0)) return; var x = ping(s, P[s], price(s), n); if (x) out.push(x); }); mz(z, out); spot(out); }
      feed(out); R = rank(out); var t = keep(R, top, n); top = t ? { s: t.s, t: top && top.s === t.s ? top.t : n } : null;
      if (t && R[0] !== t) { R.splice(R.indexOf(t), 1); R.unshift(t); }
    }
    function left(x) { var s = x.end ? Math.ceil((x.end - Date.now()) / 6e4) : 0; return x.k === "sig" && s > 0 ? s + "분" : ""; }
    function row(x, i) { return '<button type="button" class="ft-r ' + x.k + '" data-ft="' + esc(x.s) + '">' + (i ? "<i>" + i + "</i>" : "") + "<span><b>" + esc(x.s) + "</b> " + esc(i ? x.f : x.a) + "<small>" + esc(x.b) + "</small></span><em>" + (left(x) ? left(x) + (i ? " 남음" : "") : x.n > 1 ? x.n + "곳" : "") + "</em>" + (i ? "<u>›</u>" : "") + "</button>"; }
    function busy() { return document.querySelector(".xlc.xlc-fs,#bxan,#bxs,#bxwa,#saf .pn,.bxpop:not(#ftp)"); }
    function put(e, h) { if (e.__h !== h) { e.innerHTML = h; e.__h = h; } }
    /* 노란 동그라미의 글자. sa.js가 불러 감 */
    function fab() { var x = R[0]; return '<button class="fab" aria-label="' + (x ? "나우, 급한 것 " + R.length + "개, " + esc(x.s) : "나우, 급한 것 없음") + '">나우<small>' + (x ? esc(x.s) : "없음") + "</small>" + (x ? "<i>" + R.length + "</i>" : "") + "</button>"; }
    /* 아직 안 가 본 것 가운데 가장 급한 것. 다 봤으면 처음부터 */
    function next() { var n = Date.now(), x; Object.keys(went).forEach(function (k) { if (n - went[k] > 6e4) delete went[k]; }); x = R.filter(function (y) { return !went[y.s + y.k]; })[0]; if (!x) { went = {}; x = R[0]; } return x; }
    function press() { var x; think(); x = next(); if (!x) { open = true; return paint(); } shut(); went[x.s + x.k] = Date.now(); cur = x.s; till = Date.now() + 12e3; if (window.bixGoMain) window.bixGoMain(x.s); paint(); }
    function paint() {
      var i = -1, x; if (window.bixFab) window.bixFab(); R.forEach(function (y, k) { if (y.s === cur) i = k; }); x = R[i];
      if (!box) { box = document.createElement("div"); box.id = "bxft"; box.setAttribute("role", "status"); box.addEventListener("click", tap); document.body.appendChild(box); }
      box.style.display = !x || Date.now() > till || busy() ? "none" : ""; if (x) put(box, row(x, 0) + '<button type="button" class="ft-m" data-ftm aria-label="급한 순서 모두 보기">' + (i + 1) + "/" + R.length + "</button>");
      if (open) sheet();
    }
    function sheet() {
      if (!list || !list.isConnected) { list = document.createElement("div"); list.id = "ftp"; list.className = "bxpop"; list.setAttribute("role", "dialog"); list.setAttribute("aria-label", "나우, 급한 순서"); list.addEventListener("click", function (e) { e.stopPropagation(); if (e.target === list || e.target.closest("[data-ftx]")) return shut(); tap(e); }); document.body.appendChild(list); }
      put(list, '<div class="in"><div class="tp"><b>나우 · 급한 순서</b><button type="button" data-ftx aria-label="닫기">✕</button></div>' + (R.length ? R.slice(0, 8).map(function (x, i) { return row(x, i + 1) + (x.n > 1 ? '<p class="s">나온 곳: ' + x.src.join(", ") + "</p>" : ""); }).join("") : "<p>지금은 급한 것이 없어요. 신호가 뜨면 여기에 가장 급한 것부터 나와요</p>") + "<p>산 종목의 버릴 값과 팔 때가 먼저, 그다음은 적어 둔 살 값, 연습 신호 순서예요. <b>급한 순서일 뿐, 오를 확률 순서가 아니에요.</b> 연습 신호는 아직 돈을 번다고 확인된 것이 없어요</p><p>대장과 튜터 신호는 메인 탭을 보고 있을 때 새로 받아요. 값은 로빈후드라 주문 전에 한투 값을 봐요</p>" + '<button type="button" class="ft-t" data-ftt>🎮 트레이닝 (가상 매매) 열기</button></div>');
    }
    function shut() { open = false; if (list) list.remove(); list = null; }
    function tap(e) { var r = e.target.closest("[data-ft]"); e.stopPropagation(); e.preventDefault(); if (r) { shut(); cur = r.dataset.ft; till = Date.now() + 12e3; R.forEach(function (y) { if (y.s === cur) went[y.s + y.k] = Date.now(); }); if (window.bixGoMain) window.bixGoMain(r.dataset.ft); } else if (e.target.closest("[data-ftt]")) { shut(); if (window.bixOpenTR) window.bixOpenTR(cur || ""); } else if (e.target.closest("[data-ftm]")) { open = true; paint(); } }
    function tick() { if (document.hidden) return; if (open && (!list || !list.isConnected)) open = false; try { think(); paint(); bad = 0; } catch (e) { window.__ftErr = e.message; if (++bad >= 6) { clearInterval(T); shut(); if (box) box.remove(); window.__nowFab = null; } } }
    var css = document.createElement("style"); css.textContent = "#bxft{position:fixed;left:8px;right:70px;bottom:calc(var(--bxnav,56px) + 8px);z-index:7000;display:flex;gap:6px;pointer-events:none}body.mzr #bxft{left:42px}#bxft button{pointer-events:auto}#bxft .ft-m{flex:none;width:44px;min-height:52px;border-radius:14px;border:1px solid #F5C451;background:#16243C;color:#F5C451;font:800 15px/1 -apple-system,'Noto Sans KR',Roboto,sans-serif}" +
      "#saf .fab{position:relative}#saf .fab i{position:absolute;right:-3px;top:-5px;min-width:19px;height:19px;border-radius:10px;background:#FF4D4F;color:#fff;font:800 12px/19px -apple-system,Roboto,sans-serif;letter-spacing:0;padding:0 4px;box-sizing:border-box}body.bx-fs #saf .fab i{display:none}#ftp .ft-t{width:100%;min-height:44px;margin-top:12px;border:1px solid #3B4C69;border-radius:12px;background:#0B1628;color:#C9D3E3;font:700 14px/1.2 -apple-system,'Noto Sans KR',Roboto,sans-serif}.ft-r{display:flex;align-items:center;gap:8px;width:100%;min-width:0;min-height:52px;text-align:left;padding:5px 9px;border-radius:14px;border:2px solid #F5C451;background:#1C2538;color:#fff;font:700 14px/1.3 -apple-system,'Noto Sans KR',Roboto,sans-serif}#bxft .ft-r{flex:1;box-shadow:0 4px 16px rgba(0,0,0,.55)}.ft-r span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ft-r b{font-size:16px;font-weight:900}.ft-r small{display:block;font-size:12px;font-weight:500;color:#C9D3E3;overflow:hidden;text-overflow:ellipsis}.ft-r em{font-style:normal;font-size:12.5px;color:#F5C451;white-space:nowrap}.ft-r u{text-decoration:none;font-size:20px;color:#A9B5C9}.ft-r i{font-style:normal;color:#F5C451;width:14px}" +
      ".ft-r.stop,.ft-r.near{border-color:#6CA6FF}.ft-r.sell{border-color:#FF6B6B}.ft-r.close,.ft-r.soon,.ft-r.news{border-color:#3B4C69}#ftp .in{max-height:86%;overflow-y:auto;padding:14px;overscroll-behavior:contain}#ftp .tp{display:flex;align-items:center;gap:8px}#ftp .tp b{flex:1;font-size:18px}#ftp .tp button{min-width:44px;height:44px;border:1px solid #3B4C69;border-radius:10px;background:#0B1628;color:#fff;font-size:15px}#ftp .ft-r{margin-top:8px}#ftp .ft-r span,#ftp .ft-r small{white-space:normal}#ftp p{color:#A9B5C9;font-size:13px;line-height:1.5;margin:10px 0 0}#ftp p b{color:#fff}#ftp p.s{margin:3px 0 0 24px;font-size:12px}"; document.head.appendChild(css);
    T = setInterval(tick, 1000); tick(); api.view = function () { return R; }; window.__nowFab = fab;
    /* 큰 차트에서는 전처럼 ⚡ 창 */
    document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("#saf .fab"); if (!b || document.body.classList.contains("bx-fs")) return; e.stopPropagation(); e.preventDefault(); try { press(); } catch (x) { window.__ftErr = x.message; } }, true); paint();
  }
  var api = { rank: rank, keep: keep, held: held, ping: ping, start: start, K: K }; return api;
});
