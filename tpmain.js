/* 타점 화면의 종목을 메인과 똑같은 칸으로 (아이 12/24, 버터 "타점 종목들도 메인처럼하라고")
   흉내 낸 칸이 아니라 메인의 목록(#main)을 그대로 씀. 그래서 누르면 펼쳐지는 차트·튜터·괴리·급등 이력·⚡📐까지 메인과 같음.
   타점 탭이 열려 있는 동안만 메인 목록을 '타점 알림에 나온 종목'으로 바꿔 그리고, 칸 맨 위에 그 알림 글을 붙임. 위쪽 단추(폰 알림·종류·정렬)는 앱 것 그대로
   종목을 못 찾은 알림은 원래 카드로 남김. 괴리·뉴스·기록 화면은 안 건드림. 끄기: index.html에서 이 파일 줄 하나를 지움 */
(function () {
  "use strict";
  var M = document.getElementById("main"), KX = window.BXKX || {}, NO = {}, Q = {}, qAt = 0, key = "", MAX = 60, AL = {}; if (!M || !window.MutationObserver || !window.__bxAlert) return;
  Object.keys(KX).forEach(function (n) { KX[n].split(" ").forEach(function (s) { NO[s] = n; }); });
  function box() { return document.getElementById("xtp"); }
  function kind() { var b = box(), c = b && b.querySelector(".xtp-c:not(.bx-tpo) button.on[data-tp]"); return c ? c.dataset.tp : ""; }
  function on() { var b = box(), v = document.querySelector("nav button.on"); return !!(b && b.style.display !== "none" && v && v.dataset.pg === "tp" && kind() && kind() !== "gap"); }
  function clean(t) { return t.replace(/\x04([A-Z0-9.]{1,8})\x05([^\x06]*)\x06/g, "$2").replace(/[\x04-\x06]/g, "").replace(/[▁-█]+/g, "").replace(/https?:\/\/\S+/g, "").replace(/\s{2,}/g, " ").trim(); }
  function find(t) { var i = t.search(/\s\$\d/), h, m; if (i < 0) return ""; h = t.slice(0, i); m = /\(([A-Z]{1,5}(?:\.[A-Z])?)\)/.exec(h) || /^[^A-Za-z(]*?([A-Z]{1,5}(?:\.[A-Z])?)(?=[\s·]|$)/.exec(h); return m ? m[1] : ""; }   // tap.js와 같은 법
  /* 지금 고른 종류의 알림 → 종목마다 가장 최근 것 하나 */
  function list() {
    var b = box(), f = kind(), nm = {}, o = [], got = {}, F = ((window.__xD && window.__xD.feed) || []).slice().sort(function (x, y) { return y.t - x.t; }); if (!b) return o;
    b.querySelectorAll(".xtp-c:not(.bx-tpo) button[data-tp]").forEach(function (c) { if (c.dataset.tp !== "all" && c.dataset.tp !== "gap") nm[c.dataset.tp] = c.textContent.trim(); });
    F.forEach(function (x) {
      if (!nm[x.c] || f !== "all" && x.c !== f) return; var L = String(x.tx || "").split("\n"), R = [], head = [];
      L.forEach(function (l) { var m = /\x04([A-Z0-9.]{1,8})\x05/.exec(l), c = clean(l), s = m ? m[1] : find(c); if (s) R.push([s, c]); else if (c) head.push(c); }); if (!R.length && x.s && x.s.length === 1) R = [[x.s[0], ""]];
      R.forEach(function (r) { if (!/^[A-Z.]{1,8}$/.test(r[0])) return; var e = got[r[0]]; if (e) { e.n++; return; } o.push(got[r[0]] = { s: r[0], t: x.t, c: x.c, nm: nm[x.c], tx: r[1] || head.join(" · "), more: R.length === 1 && r[1] ? head.join(" · ") : "", n: 1 }); });
    });
    return o.slice(0, MAX);
  }
  function price(e) { var q = Q[e.s]; return q && Date.now() - q.t < 12e4 ? q : null; }
  /* 레이더 목록에 있는 종목은 메인 자료 그대로, 없으면 알림 글의 값과 실시간 값으로 같은 모양의 칸을 만듦 */
  function made(e, its) {
    var it = its.filter(function (x) { return x.s === e.s; })[0], q, m; if (it) return it; q = price(e); m = /\$(\d[\d.]*)/.exec(e.tx);
    return { s: e.s, n: e.n, rh0: m ? parseFloat(m[1]) : null, rh: q ? q.l : null, hi: 0, pc: q ? q.p : null, a: [{ t: e.t, k: "", g: e.nm }], sp: [], url: NO[e.s] ? "https://stock.kakaopaysec.com/stock/info/" + NO[e.s] + "/" + e.s + "/X?public=true" : "" };
  }
  var old = window.__bxCross;
  window.__bxCross = function (L, sort, f) {
    if (!on()) return old && old.apply(this, arguments); var A = list(), b = box().querySelector(".bx-tpo button.on"), o = b ? b.dataset.o : "new", R = A.map(function (e) { return made(e, f.its); }), g = function (x) { var v = f.day(x); return v == null || !isFinite(v) ? null : v; };
    if (o !== "new") R = R.map(function (x, i) { return [x, g(x), i]; }).sort(function (x, y) { return x[1] == null || y[1] == null ? (x[1] == null) - (y[1] == null) || x[2] - y[2] : (o === "up" ? y[1] - x[1] : x[1] - y[1]) || x[2] - y[2]; }).map(function (x) { return x[0]; });
    AL = {}; A.forEach(function (e) { AL[e.s] = e; }); L.length = 0; R.forEach(function (x) { L.push(x); });
  };
  function ago(t) { var m = Math.max(0, Math.round((Date.now() / 1e3 - t) / 60)); return m < 60 ? m + "분 전" : m < 1440 ? Math.floor(m / 60) + "시간 전" : Math.floor(m / 1440) + "일 전"; }
  function when(t) { var d = new Date(t * 1e3), p = function (v) { return ("0" + v).slice(-2); }; return (d.toDateString() === new Date().toDateString() ? "" : d.getMonth() + 1 + "/" + d.getDate() + " ") + p(d.getHours()) + ":" + p(d.getMinutes()); }
  /* 칸 맨 위의 알림 글 */
  function mark() {
    var y = on(); M.querySelectorAll(":scope > .row[data-s]").forEach(function (r) {
      var e = y && AL[r.dataset.s], a = r.querySelector(":scope > .tp-al"), k; if (!e) { if (a) a.remove(); return; } k = e.nm + e.t + e.n + ago(e.t) + e.tx; if (a && a.__k === k) return;
      if (!a) { a = document.createElement("div"); a.className = "tp-al"; r.insertBefore(a, r.querySelector(":scope > .det")); } a.__k = k; a.innerHTML = "<div><b></b><i></i></div><p></p>"; a.querySelector("b").textContent = e.nm; a.querySelector("i").textContent = when(e.t) + " · " + ago(e.t) + (e.n > 1 ? " · 알림 " + e.n + "번" : ""); a.querySelector("p").textContent = e.tx + (e.more ? " · " + e.more : "");
    });
  }
  function sync(force) {
    var y = on(), b = box(), was = document.body.classList.contains("tp-main"), k, o; if (!y && !was) return; o = b && b.querySelector(".bx-tpo button.on");
    k = y ? kind() + (o ? o.dataset.o : "") + "|" + list().map(function (e) { return e.s + e.t + e.n; }).join() : ""; if (y && b.nextElementSibling !== M) M.parentNode.insertBefore(b, M);                                                   // 단추가 목록 위에 오게
    if (y) window.__bxTpUsed = 1; if (y !== was) document.body.classList.toggle("tp-main", y); if (y) { if (force || !was || k !== key || !M.querySelector(":scope > .row") && k.slice(-1) !== "|") { key = k; window.__bxAlert(); if (!was) scrollTo(0, 0); } ask(); } else { key = ""; if ((document.querySelector("nav button.on") || { dataset: {} }).dataset.v === "alert" || document.querySelector("nav button.on[data-pg]")) window.__bxAlert(); } mark();
  }
  /* 레이더에 없는 종목의 지금 값: 10초마다 한 묶음 */
  function ask() {
    var A = window.BXAC, n = Date.now(), its = (window.__xD && window.__xD.items) || [], L; if (!A || !A.ask || n - qAt < 1e4 || document.hidden) return; L = list().map(function (e) { return e.s; }).filter(function (s) { return !its.some(function (x) { return x.s === s; }); }); if (!L.length) return; qAt = n;
    A.ask("req", ["https://api.robinhood.com/marketdata/quotes/?bounds=24_5&symbols=" + L.join(",")], function (d) {
      var ch = 0; ((d && d.results) || []).forEach(function (q) { if (!q || !q.symbol) return; var x = +q.last_non_reg_trade_price || +q.last_extended_hours_trade_price || +q.last_trade_price, p = +q.previous_close, w; if (q.venue_last_non_reg_trade_time && q.venue_last_trade_time && Date.parse(q.venue_last_trade_time) > Date.parse(q.venue_last_non_reg_trade_time)) x = +q.last_trade_price || x; if (!(x > 0 && p > 0)) return; w = Q[q.symbol]; if (!w || w.l !== x) ch = 1; Q[q.symbol] = { l: x, p: p, t: Date.now() }; });
      if (ch && on()) { window.__bxAlert(); mark(); }
    });
  }
  addEventListener("click", function () { setTimeout(sync, 0); setTimeout(sync, 60); }, true); setInterval(function () { if (!document.hidden) sync(); }, 700); new MutationObserver(mark).observe(M, { childList: true });
  var c = document.createElement("style"); c.textContent = "body.tp-main #main{display:block!important}body.tp-main #main>.empty,body.tp-main #tabs,body.tp-main #sorts,body.tp-main #xh{display:none!important}body.tp-main #xtp .xtp-r:has([data-s],.bx-tap),body.tp-main #xtp .xtp-r[data-s]{display:none!important}body.tp-main:has(#main>.row) #xtp .bx-tpo{display:flex!important}body.tp-main #xtp{min-height:0!important;padding-bottom:0!important}" +
    ".tp-al{grid-column:1/-1;order:-1;min-width:0;background:#16243C;border-radius:10px;padding:7px 10px}.tp-al div{display:flex;gap:8px;align-items:baseline}.tp-al b{color:#F472B6;font-size:13.5px;white-space:nowrap}.tp-al i{font-style:normal;margin-left:auto;color:#8A9AB3;font-size:12px;white-space:nowrap}.tp-al p{margin:3px 0 0;color:#C9D3E3;font-size:13px;line-height:1.45;overflow-wrap:anywhere}"; document.head.appendChild(c);
  window.BXTP = { on: on, list: list, sync: sync };
})();
