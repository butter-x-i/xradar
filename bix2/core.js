/* BiX 베타 · 뼈대: 시계, 자료 받기, 규칙 돌리기, 가상 장부, 주문 문장, 방 바꾸기 (엑스 12/22)
   - 이 화면은 주문을 직접 내지 않아요. 문장을 만들어 텔레그램을 열고, 버터가 '전송'을 눌러야 봇이 받아요.
   - 가상 매매는 앱 안에서만 해요. 텔레그램도 봇도 쓰지 않아요 (버터 12/20).
   - 새로 저장하는 것은 모두 'bx2:'로 시작해요. 지금 앱이 쓰는 'bx:'는 읽기만 해요.
   읽는 순서: 저장·글자 → 앱 통로 → 자료 받기 → 규칙 돌리기 → 가상 매매 → 주문 문장 → 패턴 → 방 → 차트 → 켜기 */
(function () {
  "use strict";
  var E = window.BXE, U = window.BXT, D = window.BXLD, TG = "MyClaudystock3_bot";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var BX = window.BX = {
    E: E, P: E.RH, $: $, $$: $$, rooms: [], act: {}, at: "today", open: null,
    S: { live: false, upd: 0, items: [], rank: [], rankAt: 0, rankErr: "", raw: {}, ver: 0, q: {}, sa: null, ats: null, ai: null, hb: null, kk: {}, fx: 1470, err: "", rhAt: 0, tick: 0, lastPull: 0 },
    T: { d: "", rows: [], sig: [], book: [], on: [], by: {}, board: null, real: 0, run: 0, m: 0, say: [], calls: [], lead: [] }
  };
  var S = BX.S, T = BX.T;
  function demo() { return !!(BX.demo && BX.demo.on); }

  /* ── 저장 ── 연습 자료를 볼 때는 폰에 아무것도 쓰지 않음 */
  function raw(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  BX.get = function (k, d) { if (demo()) return k in BX.demo.mem ? BX.demo.mem[k] : d; return raw("bx2:" + k, d); };
  BX.set = function (k, v) { if (demo()) { BX.demo.mem[k] = v; return true; } try { localStorage.setItem("bx2:" + k, JSON.stringify(v)); return true; } catch (e) { BX.toast("폰에 저장하지 못했어요"); return false; } };
  BX.old = function (k, d) { return raw("bx:" + k, d); };

  /* ── 글자 ── */
  BX.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  BX.px = function (v) { return !(v > 0) ? "-" : "$" + (v < 1 ? v.toFixed(4) : v.toFixed(2)); };
  BX.pct = function (v, n) { return v == null || !isFinite(v) ? "-" : (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v * 100).toFixed(n == null ? (Math.abs(v) < .0995 ? 1 : 0) : n) + "%"; };
  BX.won = function (v) { v = Math.round(v || 0); return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toLocaleString("ko-KR") + "원"; };
  BX.num = function (v) { return Math.round(v || 0).toLocaleString("ko-KR"); };
  BX.cls = function (v) { return v > 0 ? "u" : v < 0 ? "d" : "s"; };
  BX.left = function (ms) { var m = Math.max(0, Math.ceil(ms / 6e4)), h = Math.floor(m / 60); return h >= 48 ? Math.round(h / 24) + "일" : h ? h + "시간" + (m % 60 ? " " + (m % 60) + "분" : "") : m + "분"; };
  BX.ago = function (ms) { var s = Math.max(0, Math.round(ms / 1e3)); return s < 60 ? s + "초 전" : s < 5400 ? Math.round(s / 60) + "분 전" : s < 172800 ? Math.round(s / 3600) + "시간 전" : Math.round(s / 86400) + "일 전"; };
  BX.nite = function (d) { var p = d.split("-"); return +p[1] + "/" + +p[2] + " 밤"; };
  BX.mt = function (m, d) { return E.hm(E.at(d || T.d || "2026-12-22", m)); };                                        // 동부 분 → 한국 시각
  BX.day = function (t) { var k = E.kst(t); return +k.d.slice(5, 7) + "/" + +k.d.slice(8) + "(" + "일월화수목금토"[k.w] + ")"; };
  BX.now = function () { return demo() ? BX.demo.t : Date.now(); };

  /* ── 알림말·창 ── */
  var tt = 0, dq = null;
  BX.toast = function (m) { var t = $("#toast"); t.innerHTML = "<span></span>"; t.firstChild.textContent = m; clearTimeout(tt); tt = setTimeout(function () { t.innerHTML = ""; }, 2800); };
  BX.shut = function (v) { var d = $("#dlg"), q = dq; d.hidden = true; d.innerHTML = ""; dq = null; if (q) q(v); };
  /* btns: [[글자, 돌려줄 값, 모양]] */
  BX.dlg = function (html, btns) {
    BX.shut(null); btns = btns || [["닫기", null, "b"]];
    return new Promise(function (ok) {
      dq = ok; var d = $("#dlg");
      d.innerHTML = '<div role="dialog" aria-modal="true">' + html + btns.map(function (b, i) { return '<button class="go ' + (b[2] || "") + '" data-dlg="' + i + '">' + BX.esc(b[0]) + "</button>"; }).join("") + "</div>";
      d.hidden = false; var f = $("button", d); if (f) f.focus({ preventScroll: true });
      d.onclick = function (e) { if (e.target === d) return BX.shut(null); var b = e.target.closest("[data-dlg]"); if (b) BX.shut(btns[+b.dataset.dlg][1]); };
    });
  };
  addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !$("#dlg").hidden) BX.shut(null);
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[role=button]")) { e.preventDefault(); e.target.click(); }
  });
  BX.copy = function (t) { try { if (window.XRN && XRN.copy) { XRN.copy(t); return Promise.resolve(true); } } catch (e) {} return navigator.clipboard ? navigator.clipboard.writeText(t).then(function () { return true; }, function () { return false; }) : Promise.resolve(false); };

  /* ── 앱 통로 (XRN) ── 번호표는 지금 앱과 같은 'c'+숫자 */
  var WAIT = {}, before = window.__xr;
  window.__xr = function (id, t) {
    var f = WAIT[id]; if (!f) { if (before) before(id, t); return; }
    delete WAIT[id]; var j = null; try { j = typeof t === "string" ? JSON.parse(t) : t; } catch (e) {} f(j);
  };
  BX.xrn = function (fn, args, ms) {
    return new Promise(function (ok) {
      if (!(window.XRN && XRN[fn])) return ok(null);
      var id = "c" + (window.__kn = (window.__kn || 900000) + 1); WAIT[id] = ok;
      try { XRN[fn].apply(XRN, [id].concat(args || [])); } catch (e) { delete WAIT[id]; return ok(null); }
      setTimeout(function () { if (WAIT[id]) { delete WAIT[id]; ok(null); } }, ms || 14000);
    });
  };
  BX.kis = function () { try { return !!(window.XRN && XRN.kisOn && XRN.kisOn()); } catch (e) { return false; } };
  function rh(u) { return BX.xrn("req", ["https://api.robinhood.com/marketdata/" + u]).then(function (d) { if (d && d.results) S.rhAt = Date.now(); return d; }); }

  /* ── 자료 받기 ── */
  BX.radar = function () {
    return fetch("../__radar.json?_=" + Date.now(), { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error("응답 " + r.status); return r.json(); }).then(function (j) {
      var c = j && j.files && j.files["radar.json"], d = c ? JSON.parse(c.content) : j;                                // 앱은 gist 모양으로 한 번 감싸서 줌
      if (!d || !d.items) throw new Error("모양이 달라요"); BX.take(d); S.err = ""; return true;
    }).catch(function (e) { S.err = String(e && e.message || e); return false; });
  };
  BX.take = function (d) { S.upd = (d.upd || 0) * 1000; S.items = window.BXOW && BXOW.clean ? BXOW.clean(d.items || []) : d.items || []; S.sa = d.sa || null; S.ats = d.at || null; S.ai = d.ai || null; S.hb = botOnly(d.hb); S.kk = d.kk || {}; if (d.sa && d.sa.fx > 900) S.fx = d.sa.fx; track(); keep(); };
  /* 봇이 밤새 돌리는 가상 매매 (봇에 조각을 붙였을 때만 'hb'가 옴). 있으면 앱이 다시 계산한 것보다 봇의 기록을 먼저 믿음 */
  BX.hb = function () { return !!S.hb && S.hb.mode === "paper" && BX.now() / 1e3 - S.hb.t < 600; };
  function botOnly(h) { if (!h || !h.mode) return null; function L(a) { return Array.isArray(a) ? a.filter(whole) : []; } return { mode: h.mode, t: +h.t || 0, d: h.d, since: h.since, on: L(h.on), end: L(h.end), nights: h.nights && typeof h.nights === "object" ? h.nights : {} }; }
  function whole(t) { return !!t && /^[A-Z.]{1,8}$/.test(t.s) && [t.m, t.e, t.stop, t.q, t.won].every(function (v) { return typeof v === "number" && isFinite(v); }) && Array.isArray(t.legs); }
  function keep() {                                                                                                    // 끝난 밤을 폰에 옮겨 적음. 사는 시간이 시작되기 전부터 본 밤만
    if (!S.hb || demo()) return; var N = BX.get("nights", {}), H = S.hb.nights, ch = false;
    Object.keys(H).forEach(function (d) { var n = H[d]; if (!/^20\d\d-\d\d-\d\d$/.test(d) || !n || !Array.isArray(n.trades) || !n.trades.every(whole) || !(n.since <= BX.P.from)) return; if (N[d] && N[d].src === "bot" && N[d].at >= n.at) return; N[d] = { rule: n.rule, src: "bot", at: n.at, cov: n.cov || 0, one: "", trades: n.trades }; ch = true; });
    if (ch) BX.set("nights", N);
  }
  function botBook(d) {
    if (!BX.hb() || S.hb.d !== (d || T.d) || !(S.hb.since <= BX.P.from)) return null;                                          // 밤 중간에 켰으면 앱의 계산이 더 온전함
    return S.hb.end.concat(S.hb.on.map(function (t) { var x = {}, k; for (k in t) x[k] = t[k]; x.open = true; x.legs = t.legs.concat([[t.last > 0 ? t.last : t.e, T.m, "time"]]); x.why = "time"; x.m2 = T.m; x.won = Math.round(E.pay(x, x.q, S.fx, BX.P)); x.ret = E.pay(x, 2, 1, BX.P) / (2 * x.e); return x; })).sort(function (a, b) { return a.m - b.m; });
  }
  /* 봇은 한 종목을 한 번만 사고팖. 그 매매가 끝난 뒤 다시 들어간 것은 앱이 셈해서 봇 장부 뒤에 붙임. 한도는 봇이 적은 매매까지 합쳐서 봄 */
  function rejoin(bot, R, P) {
    var by = {}, used = bot.filter(function (t) { return !t.skip; }), add = [], ok = []; used.forEach(function (t) { by[t.s] = t; }); R.forEach(function (r) { var t = by[r.s]; if (t && !t.open) add = add.concat(more(r, t.m2)); });
    add.sort(function (a, b) { return a.m - b.m; }).forEach(function (t) {
      var L = used.concat(ok.filter(function (x) { return !x.skip; })), on = L.filter(function (x) { return x.m <= t.m && (x.open || x.m2 > t.m); }), real = L.filter(function (x) { return !x.open && x.m2 <= t.m; }).reduce(function (a, x) { return a + x.won; }, 0), z = E.size(t.e, t.stop, S.fx, P), g = E.guard({ open: on.map(function (x) { return x.risk; }), real: real, add: z.risk }, P), o = {}, k;
      for (k in t) o[k] = t[k]; o.q = z.q; o.risk = z.risk; o.cost = Math.round(z.cost); if (z.q < 1) o.skip = "qty"; else if (!g.ok) o.skip = g.why; else o.won = Math.round(E.pay(t, z.q, S.fx, P)); ok.push(o);
    });
    return bot.concat(ok).sort(function (a, b) { return a.m - b.m; });
  }
  /* 한투 상승률 순위: 레이더에 안 뜬 급등주도 대장판에 넣으려고 */
  BX.rank = function () { if (!BX.kis()) { S.rankErr = "한투 키 없음"; return Promise.resolve(false); } return BX.xrn("kisRank", [], 25000).then(function (j) { if (j && j.r && j.r.length) { S.rank = j.r; S.rankAt = Date.now(); S.rankErr = ""; return true; } S.rankErr = (j && j.err) || "자료 없음"; return false; }); };
  function up(it) { var hi = Math.max(it.rh || 0, it.hi || 0, it.rh0 || 0); (it.sp || []).forEach(function (p) { if (p[1] > hi) hi = p[1]; }); return it.pc > 0 ? hi / it.pc - 1 : 0; }
  /* 1분봉을 받을 종목: 레이더 + 한투 순위 + 오늘 밤 이미 +30%를 찍은 종목 (값이 내려와 순위에서 빠져도 계속 봄) */
  function want() {
    var got = {}, L = [], must = [];
    function add(s, u) { if (/^[A-Z.]{1,8}$/.test(s) && !got[s]) { got[s] = 1; L.push([s, u]); } }
    ((S.sa && S.sa.pos) || []).concat(S.hb ? S.hb.on : [], BX.ownNames ? BX.ownNames().map(function (s) { return { s: s }; }) : [], BX.get("mine", []).filter(function (o) { return !o.done; })).forEach(function (p) { if (/^[A-Z.]{1,8}$/.test(p.s) && !got[p.s]) { got[p.s] = 1; must.push(p.s); } });
    var nr = BX.near && BX.near(); if (nr) nr.L.forEach(function (n) { if (!got[n.s]) { got[n.s] = 1; must.push(n.s); } });                            // 며칠 전 대장은 오르기 전부터 봄 (near.js)
    S.items.forEach(function (it) { if (up(it) >= .2) add(it.s, up(it)); });
    S.rank.forEach(function (x) { if (x.rate >= 20) add(x.s, x.rate / 100); });
    Object.keys(T.by).forEach(function (s) { if (T.by[s].k.up >= .3) add(s, T.by[s].k.up); });
    return must.concat(L.sort(function (a, b) { return b[1] - a[1]; }).map(function (x) { return x[0]; })).slice(0, 60);
  }
  function bar(x) { return { t: Date.parse(x.begins_at), o: +x.open_price, h: +x.high_price, l: +x.low_price, c: +x.close_price, v: +x.volume || 0 }; }
  BX.bars = function (L, span) {
    var jobs = [], n = 0, t0 = Date.now(); function one(part) {                                                            // t0: 물어볼 때 아직 안 끝난 봉은 버림. 담아 두면 다음에 받기 전까지 만들다 만 봉을 끝난 봉으로 읽음
      return rh("historicals/?symbols=" + part.join(",") + "&interval=minute&span=" + span + "&bounds=24_7").then(function (d) {
        ((d && d.results) || []).forEach(function (r) {
          if (!r || !r.symbol) return; var o = S.raw[r.symbol] || (S.raw[r.symbol] = { m: {}, pc: 0, day: 0 }); if (+r.previous_close_price > 0) o.pc = +r.previous_close_price;
          (r.historicals || []).forEach(function (x) { if (x.interpolated) return; var b = bar(x); if (b.c > 0 && b.t + 6e4 <= t0) { o.m[b.t] = b; n++; } }); if (span === "day") o.day = Date.now();
        });
      });
    }
    for (var i = 0; i < L.length; i += 20) jobs.push(one(L.slice(i, i + 20)));
    return Promise.all(jobs).then(function () { if (n) S.ver++; return n; });
  };
  BX.pull = function () { var L = want(), day = L.filter(function (s) { return !S.raw[s] || !S.raw[s].day; }), hour = L.filter(function (s) { return S.raw[s] && S.raw[s].day; }); return Promise.all([day.length ? BX.bars(day, "day") : 0, hour.length ? BX.bars(hour, "hour") : 0]).then(function () { grade(); }); };
  BX.quote = function (L) {
    var g = {}; L = L.filter(function (s) { return s && !g[s] && (g[s] = 1); }).slice(0, 40); if (!L.length) return Promise.resolve();
    return rh("quotes/?bounds=24_5&symbols=" + L.join(",")).then(function (d) {
      var reg = E.zone(Date.now()).k === "reg";
      ((d && d.results) || []).forEach(function (q) { if (!q || !q.symbol) return; S.q[q.symbol] = { b: +q.bid_price || 0, a: +q.ask_price || 0, l: (reg && +q.last_trade_price) || +q.last_non_reg_trade_price || +q.last_extended_hours_trade_price || +q.last_trade_price || 0, halt: !!q.trading_halted, t: Date.now() }; });
    });
  };
  /* 지금 값: 한투(봇이 60초 안에 받은 것) → 로빈후드 호가 → 마지막 봉. 데이장은 로빈후드 값이 한투와 달라서 한투 봉만 */
  BX.live = function (s) {
    var k = S.kk[s], q = S.q[s], r = T.by[s], it;
    if (k && k.px > 0 && BX.now() / 1e3 - k.t < 60) return { l: k.px, b: k.bid || 0, a: k.ask || 0, src: "한투" };
    if (q && !(T.z && T.z.k === "day") && (demo() || Date.now() - q.t < 6e4)) return { l: q.l, b: q.b, a: q.a, src: "로빈후드", halt: q.halt };
    it = S.items.filter(function (x) { return x.s === s; })[0]; return { l: (r && r.last) || (it && it.rh) || 0, b: 0, a: 0, src: "마지막 봉" };
  };
  BX.spread = function (v) { return v.a > 0 && v.b > 0 ? (v.a - v.b) / v.a : null; };

  /* ── 규칙 돌리기 ── 저장해 둔 결과가 아니라 1분봉에서 매번 다시 계산하므로, 앱을 꺼 뒀다 켜도 같은 답이 나와요 */
  function list(s, upto) { var o = S.raw[s]; if (!o) return []; return Object.keys(o.m).map(function (k) { return o.m[k]; }).filter(function (b) { return b.t + 6e4 <= upto; }).sort(function (a, b) { return a.t - b.t; }); }
  function isDay(d, t) { var z = E.zone(t); return z.k === "day" && z.day === d; }
  BX.dayPc = function (s) { var it = S.items.filter(function (x) { return x.s === s; })[0]; return (S.pcd || {})[s] || (it && it.pc) || (S.raw[s] || {}).pc || 0; };
  BX.run = function (s, d, upto) {                                                                                    // 한 종목, 한 밤
    var it = S.items.filter(function (x) { return x.s === s; })[0], P = BX.P, h = E.hours(d, P), pc = (BX.get("pc", {})[d] || {})[s] || (it && it.pc) || (S.raw[s] || {}).pc, dy = isDay(d, upto), A = dy ? E.dayBars(dlist(s, upto), d) : E.bars(list(s, upto), d); if (dy) pc = BX.dayPc(s);
    if (!(pc > 0) || A.length < 5) return null;
    var w = U.walk(A, pc, P, d), p = E.play(A, pc, P, d); if (p) { p.s = s; p.d = d; }
    return { s: s, d: d, it: it, pc: pc, A: A, st: w.st, k: E.look(w.st, h), sig: w.sig, ready: w.ready, play: p, calls: U.calls(w.ready, p), last: A[A.length - 1][4], lastM: A[A.length - 1][0] };
  };
  var memos = [];
  function dlist(s, upto) { var o = (S.day || {})[s]; return !o ? [] : Object.keys(o.m).map(function (k) { return o.m[k]; }).filter(function (b) { return b.t + 6e4 <= upto; }); }
  function night(d, upto, m) {                                                                                         // 그 밤 전체. 같은 분, 같은 자료면 다시 세지 않음
    var k = d + "|" + Math.floor(upto / 6e4) + "|" + S.ver + "|" + S.items.length; var old = memos.filter(function (x) { return x.k === k; })[0]; if (old) return old.v;
    var R = Object.keys((isDay(d, upto) ? S.day : S.raw) || {}).map(function (s) { return BX.run(s, d, upto); }).filter(Boolean), v = { R: R, B: E.board(R, Math.min(m, 1199), BX.P) }; R.forEach(function (r) { r.plays = r.play ? [r.play] : []; });
    v.B.led.forEach(function (x) { var r = x.x; r.ledm = x.led; if (r.play && !r.play.open) r.plays = r.plays.concat(more(r, r.play.m2)); }); R.forEach(function (r) { r.own = r.plays[r.plays.length - 1] || null; }); memos = [{ k: k, v: v }].concat(memos).slice(0, 2); return v;
  }
  /* 앞 매매가 끝난 뒤 다시 들어간 것들 (engine.js again). 대장이었던 종목만 */
  function more(r, from) { return r.ledm == null ? [] : E.again(r.A, r.pc, BX.P, r.d, from, r.ledm).map(function (t) { t.s = r.s; t.d = r.d; return t; }); }
  function lock(d) {                                                                                                   // 전날 종가는 그날 처음 본 값으로 고정 (밤이 끝나면 자료 쪽 값이 바뀜)
    var all = BX.get("pc", {}), o = all[d] || {}, ch = false, keep = {};
    S.items.forEach(function (it) { if (it.pc > 0 && !o[it.s]) { o[it.s] = it.pc; ch = true; } }); Object.keys(S.raw).forEach(function (s) { if (S.raw[s].pc > 0 && !o[s]) { o[s] = S.raw[s].pc; ch = true; } });
    if (ch) { if (all[E.prevOpen(d)]) keep[E.prevOpen(d)] = all[E.prevOpen(d)]; keep[d] = o; BX.set("pc", keep); }
  }
  BX.think = function () {
    var now = BX.now(), z = E.zone(now), live = z.k !== "off", P = BX.P; if (z.k === "reg" || z.k === "pre") lock(z.day);
    T.z = z; T.live = live; T.d = live ? z.day : E.prevOpen(z.day); T.m = live ? E.mOf(now, z) : 1199; T.h = E.hours(T.d, P); T.last = z.k === "day" ? past(E.prevOpen(z.day), now) : null; T.next = E.hours(z.k === "aft" || z.k === "reg" && now >= T.h.out ? E.nextOpen(z.day) : z.day, P);
    var N = night(T.d, now, T.m); T.board = N.B; T.by = {}; N.R.forEach(function (r) { T.by[r.s] = r; r.led = false; r.rank = 0; r.play = r.own; });
    N.B.led.forEach(function (r) { T.by[r.s].led = true; }); T.rows = N.B.rows.map(function (r) { var x = T.by[r.s]; x.rank = r.rank; x.g = r.g; x.off = r.off; return x; });
    /* 애프터에 새로 튄 종목은 본장 거래가 적어 위 목록에서 빠짐 → 화면 목록에만 넣음. 장부·1등 기록은 그대로 (버터 12/24 모든 장) */
    if (z.k === "aft") { N.R.forEach(function (r) { if (T.rows.indexOf(r) < 0 && r.last >= 0.1) { r.g = r.last / r.pc - 1; r.off = r.st.H > 0 ? 1 - r.last / r.st.H : 0; T.rows.push(r); } }); T.rows.sort(function (a, b) { return b.g - a.g; }).forEach(function (r, i) { r.rank = i + 1; }); }
    T.book = E.night(N.R.reduce(function (a, r) { return a.concat(r.plays); }, []), S.fx, P);
    var bot = botBook(); T.bot = !!bot; if (bot) { bot = rejoin(bot, N.R, P); T.book = bot; N.R.forEach(function (r) { r.play = null; }); bot.forEach(function (t) { if (!t.skip && T.by[t.s]) T.by[t.s].play = t; }); } T.book.forEach(function (t) { t.led = !!T.by[t.s] && T.by[t.s].led; });
    var used = T.book.filter(function (t) { return !t.skip; }); T.on = used.filter(function (t) { return t.open; }); T.end = used.filter(function (t) { return !t.open; });
    T.real = T.end.reduce(function (a, t) { return a + t.won; }, 0); T.run = T.on.reduce(function (a, t) { return a + t.won; }, 0);
    /* 모든 장 (버터 12/24 "시간 제한 없이 모든 장이 운영되는 방향으로"): 가상 자동매매가 사는 시간 밖에서도 살 자리를 봄. 셈은 본 앱의 🎯 대장 살 자리(spot.js)와 같은 것. 장부와 졸업 시험에는 안 섞임 */
    T.free = live && !(z.k === "reg" && T.m >= T.h.mFrom && T.m < T.h.mTo); T.oh = T.free ? { mFrom: -240, mTo: 1200, mOut: z.k === "aft" ? E.span(z)[1] - 10 : T.h.mOut } : T.h; if (T.free) T.oh.out = E.at(T.d, T.oh.mOut); var wk = {};
    if (T.free) { var SP = window.BXSP, ld = SP ? SP.leds(N.R, T.m - 1, P.amt) : {}; N.R.forEach(function (r) { r.k = E.look(r.st, T.oh); if (z.k !== "reg") r.k.block = r.k.block.filter(function (b) { return b !== "pre" && b !== "amt" && b !== "still" && !(z.k === "aft" && b === "old"); }); if (z.k === "day" && ld[r.s] != null) r.led = true;
      var L = ld[r.s] == null ? [] : SP.run({ A: r.A, pc: r.pc, led: ld[r.s], d: T.d }, P, 0).T, t = L[L.length - 1], G = window.BXGD, v, q; if (t && SP.on(t) && !t.why && !t.legs.length && SP.zone(t.sig, E.close(T.d)) === z.k && T.m - t.sig <= P.late) { wk[r.s] = t; return; }
      /* 줄과 차트의 한마디(guide.js)가 "모의 신호"인 자리도 같이 띄움 (애프터는 끔). 위 튜터와 줄이 다른 말을 하지 않게 */
      if (!G || !r.A.length || z.k === "aft") return; v = G.rounds(r.A, r.pc, E.span(z)[0], E.span(z)[1]); q = v.R[v.R.length - 1]; if (q && q.ret == null && T.m - q.m <= P.late && v.last > q.L && (z.k === "aft" || q.age <= G.RR.age || q.n > 1)) wk[r.s] = { sig: q.m, lim: q.c * G.RR.cap, L: q.L, re: q.n, c: q.c }; }); }
    /* 살 자리: 몇 분 안에 나온 신호만 */
    N.R.forEach(function (r) { r.now = r.play ? { m: r.play.sig, lim: r.play.lim, L: r.play.L } : r.sig; if (T.free && !(r.play && r.play.open)) { var t = wk[r.s]; r.now = t ? { m: t.sig, lim: t.lim, L: t.L, re: t.re || 0, c: t.c, warn: BX.warn(z.k, t) } : null; } });                // 가상 장부가 산 신호가 있으면 그 신호, 없으면 마지막 신호
    T.sig = !live ? [] : N.R.filter(function (r) { return r.now && T.m - r.now.m <= P.late; }).map(ready).sort(function (a, b) { return (a.why ? 1 : 0) - (b.why ? 1 : 0) || (b.r.led ? 1 : 0) - (a.r.led ? 1 : 0); });
    tutor(N.R); if (BX.nearTick) BX.nearTick(); return T;
  };
  /* 데이장에는 지난밤 장부를 따로 들고 있음 (오늘 방) */
  function past(d, now) {
    var N = night(d, now, 1199), B = E.night(N.R.reduce(function (a, r) { return a.concat(r.plays); }, []), S.fx, BX.P), bot = botBook(d), u; if (bot) B = rejoin(bot, N.R, BX.P); u = B.filter(function (t) { return !t.skip; });
    return { d: d, book: B, on: u.filter(function (t) { return t.open; }), end: u.filter(function (t) { return !t.open; }) };
  }
  /* 신호 옆에 붙이는 성적. t.re가 없으면 대장 모의 신호 규칙(spot.js), 있으면 튜터 규칙(guide.js) */
  BX.warn = function (k, t) { var G = window.BXGD, S = window.BXSP; return t && t.re == null && S && S.REC[k] || (G ? G.WARN[k].replace(/\. $/, "") : "성적을 아직 몰라요"); };
  /* 튜터: 종목마다 지금 할 말 하나와, 오늘 밤 한 말 모두(차트에 찍는 타점). 말의 내용은 tutor.js에 있음 */
  function tutor(R) {
    var B = {}, G = {}, M = {}; T.book.forEach(function (t) { B[t.s] = t; }); T.sig.forEach(function (g) { G[g.s] = g; }); BX.mine().forEach(function (o) { if (o.d === T.d) M[o.s] = o; });      // 같은 종목을 두 번 샀으면 나중 것
    R.forEach(function (r) { var L = T.book.filter(function (t) { return t.s === r.s; }); r.calls = L.length ? L.reduce(function (a, t, i) { return a.concat(U.calls(i ? [] : r.ready, t)); }, []) : U.calls(r.ready, null); r.mycalls = M[r.s] ? U.calls([], M[r.s], 1) : []; });
    T.say = !T.live ? [] : U.top(R.map(function (r) { return U.say({ s: r.s, r: r, g: G[r.s], t: B[r.s], own: M[r.s], v: BX.live(r.s).l, m: T.m, h: M[r.s] && M[r.s].out ? { mFrom: T.oh.mFrom, mTo: T.oh.mTo, mOut: M[r.s].out } : T.oh, d: T.d, P: BX.P, off: T.z.k === "aft" ? "애프터: " + BX.warn("aft", { re: 1 }) : "" }); }));
    T.top = T.say.filter(function (c) { return c.u >= U.SHOW; });
  }
  /* 신호 → 지금 값으로 다시 계산한 주문 계획. why가 있으면 사면 안 됨 */
  function ready(r) {
    var P = BX.P, g = r.now, v = BX.live(r.s), px = v.a > 0 ? v.a : r.last * (1 + P.cost.in), p = g.warn && g.re ? { px: px, stop: g.c * (1 - E.RE.sl), tp1: g.c * (1 + E.RE.tp), tp2: g.c * (1 + E.RE.tp), R: px - g.c * (1 - E.RE.sl), w: 1 - g.c * (1 - E.RE.sl) / px, ok: true, re: g.re } : !g.warn && r.play && r.play.re ? { px: px, stop: px * (1 - E.RE.sl), tp1: px * (1 + E.RE.tp), tp2: px * (1 + E.RE.tp), R: px * E.RE.sl, w: E.RE.sl, ok: true, re: r.play.re } : E.plan(px, g.L, P), z = E.size(px, p.stop, S.fx, P), sp = BX.spread(v), why = "";
    var on = T.on.filter(function (t) { return t.s !== r.s; }), ok = E.guard({ open: on.map(function (t) { return t.risk; }), real: T.real, add: z.risk }, P);
    if (v.halt) why = "거래가 멈춰 있어요"; else if (!g.warn && r.play && !r.play.open) why = "이 자리는 이미 끝났어요"; else if (px > g.lim * 1.01) why = "신호 뒤에 너무 올랐어요. 쫓지 않아요"; else if (px <= p.stop) why = "이미 손절 값 아래예요"; else if (px > P.pmax) why = "값이 $" + P.pmax + "를 넘어요"; else if (px < P.pmin) why = "값이 $" + P.pmin + "보다 싸요";
    else if (sp !== null && sp > P.spread) why = "살 값과 팔 값이 " + (sp * 100).toFixed(1) + "% 벌어졌어요"; else if (z.q < 1) why = "한 건 한도로 1주도 못 사요"; else if (!ok.ok) why = ok.why === "open" ? "이미 " + P.open + "종목을 들고 있어요" : "오늘 밤 손실 한도에 걸려요";
    return { r: r, s: r.s, px: px, p: p, z: z, sp: sp, src: v.src, left: Math.max(0, g.m + 1 + P.late - T.m), why: why, warn: g.warn || "", sc: window.BXGD ? BXGD.ENG : "" };
  }
  BX.WHY = { pre: "본장 전에 이미 무너졌어요", old: "고점이 2시간 넘게 지났어요", amt: "거래가 아직 적어요", still: "본장에서 크게 안 움직였어요", cheap: "값이 $0.2보다 싸요", dear: "값이 $5를 넘어요", early: "자동매매는 00시부터예요", late: "오늘 자동매매는 끝났어요" };
  /* 한 종목의 지금 상태를 한마디로: [색, 글] */
  BX.word = function (r) {
    var t = T.book.filter(function (x) { return x.s === r.s && !x.skip; }).pop(), g = T.sig.filter(function (x) { return x.s === r.s; })[0], k = r.k, hard = k.block.filter(function (b) { return b !== "early" && b !== "late"; })[0];
    if (t && t.open) return ["g", "가상으로 들고 있어요 " + BX.pct(r.last / t.e - 1)]; if (g && !g.why) return ["g", "연습 신호가 떴어요"]; if (t) return [t.won >= 0 ? "u" : "d", (t.re ? t.re + "번째 매매 끝 " : "첫 매매 끝 ") + BX.won(t.won) + (r.led && T.live && T.m < T.h.mOut - 20 ? ". 다음 자리를 봐요" : "")];
    if (g) return g.why ? ["w", g.why] : ["g", "연습 신호가 떴어요"]; if (k.step < 1) return ["m", "아직 +30%를 못 찍었어요"]; if (hard) return ["m", BX.WHY[hard]];
    if (k.step === 1) return ["s", "고점에서 " + Math.round(k.dep * 100) + "%까지만 내렸어요"]; if (k.block[0] === "late") return ["m", BX.WHY.late]; if (k.step === 2) return ["s", "아직 바닥을 찾는 중이에요"];
    return ["s", k.far ? "바닥에서 이미 멀어졌어요" : k.block[0] === "early" ? "바닥은 지켰어요. " + BX.mt(T.h.mFrom) + "부터 봐요" : "바닥을 지키는 중. 돌아서는지 봐요"];
  };

  /* 목록 줄의 한마디 (사요·기다려요·관망해요). 차트 튜터와 같은 함수라 줄과 차트가 다른 말을 안 함. 가상으로 들고 있을 때와 쉬는 때는 전처럼 */
  var VC = { buy: "g", wait: "w", watch: "m" };
  BX.tell = function (r) {
    var G = window.BXGD, w = BX.word(r), z = T.z, t = T.book.filter(function (x) { return x.s === r.s && !x.skip; }).pop(), g = T.sig.filter(function (x) { return x.s === r.s; })[0], c; if (!G || t && t.open || !z || !E.span(z) || !r.A || !r.A.length || !(r.pc > 0)) return { t: w[1], c: w[0] };
    if (BX.open === r.s && window.__bxGuide && !demo()) c = window.__bxGuide.call(r.s);
    if (!c && g && !g.why) return { v: "buy", t: BX.px(g.lim || g.px) + "에서 연습 중이에요", c: "g" }; if (!c && window.BXMZ) c = BXMZ.say({ A: r.A, pc: r.pc, k: z.k, now: T.m, c: E.close(z.day), t: function (m) { return E.hm(E.at(z.day, m)); } }); if (!c) { c = G.rounds(r.A, r.pc, E.span(z)[0], E.span(z)[1]); c.k = z.k; c.now = T.m; c.to = E.close(z.day) - 30; c.reg = E.hm(E.at(z.day, 570)); c = G.verdict(c, function (m) { return E.hm(E.at(z.day, m)); }, null); } return { v: c.v, t: c.a, c: VC[c.v] };
  };
  BX.badge = function (v) { return v ? '<span class="bxv ' + v + '">' + { buy: "사지 말고 보기", wait: "볼 값 있음", watch: "관망해요" }[v] + "</span> " : ""; };
  BX.said = function (s) { var n = $('#main .row[data-s="' + s + '"] .tell[data-d]'), r = T.by[s], w = n && r && BX.tell(r); if (!w) return; n.className = "sub tell " + w.c; w = BX.badge(w.v) + BX.esc(w.t); if (n.innerHTML !== w) n.innerHTML = w; };

  /* ── 밤이 끝나면 장부를 굳혀 저장 ── 한 번 굳힌 밤은 더 많은 종목이 잡혔을 때만 다시 */
  function grade() {
    if (demo()) return 0; var now = Date.now(), z = E.zone(now), N = BX.get("nights", {}), ch = 0;
    [z.day, E.prevOpen(z.day)].forEach(function (d) {
      var h = E.hours(d, BX.P); if (now < h.out + 3e5) return; var v = night(d, now, 1199), quiet = {}, full; if (BX.near && BX.near()) BX.near().L.forEach(function (n) { quiet[n.s] = 1; }); full = v.R.filter(function (r) { return r.lastM >= h.mOut - 3 && !(quiet[r.s] && r.k.up < .2); }).length;   /* 조용한 며칠 전 대장은 "그 밤을 다 봤다"로 안 셈 */ if (BX.mateSave) BX.mateSave(d, v.R, full, now); if (full < 3 || (N[d] && (N[d].src === "bot" || N[d].cov >= full))) return;
      var led = {}; v.B.led.forEach(function (r) { led[r.s] = 1; });
      N[d] = { rule: BX.P.id, at: now, cov: full, one: v.B.rows[0] ? v.B.rows[0].s : "", trades: E.night(v.R.reduce(function (a, r) { return a.concat(r.plays); }, []), S.fx, BX.P).map(function (t) { return { s: t.s, re: t.re || 0, led: led[t.s] || 0, m: t.m, m2: t.m2, e: t.e, stop: t.stop, L: t.L, H: t.H, why: t.why, legs: t.legs, ret: t.ret, q: t.q || 0, risk: Math.round(t.risk || 0), won: t.won || 0, skip: t.skip || "" }; }) }; ch++;
    });
    if (ch) { BX.set("nights", N); BX.toast("지난밤을 규칙대로 채점했어요"); } return ch;
  }
  BX.grade = grade;
  BX.done = function () { var N = BX.get("nights", {}), o = []; Object.keys(N).sort().forEach(function (d) { N[d].trades.forEach(function (t) { if (!t.skip) { var c = { d: d }; for (var k in t) c[k] = t[k]; o.push(c); } }); }); return o; };
  BX.exam = function () { return E.exam(BX.done().filter(function (t) { return !t.re; }), BX.P); };                          // 졸업 시험은 대장판 규칙(첫 매매)만 셈. 다시 들어간 것은 규칙이 달라서 뺌
  /* 규칙이 찾은 자리를 진짜 돈으로 살 수 있는지: 시험 통과 + 버터가 직접 켜야 함 */
  BX.real = function () { var x = BX.exam(); return !x.pass ? { ok: false, why: "졸업 시험을 아직 못 마쳤어요 (" + x.s.n + "/" + E.EXAM.n + "건)" } : !BX.get("realok", false) ? { ok: false, why: "연결 방에서 직접 켜야 열려요" } : { ok: true, why: "" }; };

  /* ── 내가 누른 가상 매매 ── 살 땐 살 수 있는 값(매도 호가), 팔 땐 팔 수 있는 값(매수 호가). 산 뒤에는 규칙대로 손절·익절 */
  BX.buy = function (o) {                                                                                              // {s, px, stop, tp1, tp2}
    var z = E.size(o.px, o.stop, S.fx, BX.P), L = BX.get("mine", []), e = E.et(BX.now()); if (z.q < 1) { BX.toast("한 건 한도로 1주도 못 사요"); return false; }
    if (L.some(function (x) { return !x.done && x.s === o.s; })) { BX.toast("이미 가상으로 들고 있어요"); return false; }
    L.push({ id: BX.now() + "", s: o.s, d: E.zone(BX.now()).day, m: E.mOf(BX.now(), E.zone(BX.now())), out: T.z && T.z.k === "aft" ? T.oh.mOut : 0, t: BX.now(), e: o.px, stop: o.stop, tp1: o.tp1, tp2: o.tp2, q: z.q, risk: Math.round(z.risk), bd: o.bd || "" }); BX.set("mine", L.slice(-300)); BX.think(); BX.toast(o.s + " " + z.q + "주를 가상으로 샀어요"); return true;
  };
  BX.mine = function () {
    var L = BX.get("mine", []), ch = false; L.forEach(function (o) {
      if (o.done) return; var now = BX.now(), A = (o.m < 240 ? E.dayBars(dlist(o.s, now), o.d) : []).concat(E.bars(list(o.s, now), o.d)).filter(function (b) { return b[0] > o.m; }), h = E.hours(o.d, BX.P), v = BX.live(o.s), x = { e: o.e, legs: [], why: "" }; o.last = v.l; o.lost = !A.length && now > h.out;
      if (o.out) { h.mOut = o.out; h.out = E.at(o.d, o.out); o.lost = !A.length && now > h.out; }
      if (A.length) { E.follow(x, o, A, 0, h, BX.P); o.won = Math.round(E.pay(x, o.q, S.fx, BX.P)); o.legs = x.legs; if (!x.open) { o.done = 1; o.why = x.why; o.m2 = x.m2; ch = true; } else o.legs = x.legs.slice(0, -1); } else { o.won = v.l > 0 ? Math.round((v.l - o.e) * o.q * S.fx) : 0; o.legs = []; }
    }); if (ch) BX.set("mine", L); return L;
  };
  BX.sell = function (id) {
    var L = BX.mine(), o = L.filter(function (x) { return x.id === id && !x.done; })[0]; if (!o) return; var v = BX.live(o.s), px = v.b > 0 ? v.b : v.l * (1 - BX.P.cost.out); if (!(px > 0)) return BX.toast("지금 값을 못 받았어요");
    o.legs = (o.legs || []).concat([[px, E.mOf(BX.now(), E.zone(BX.now())), "me"]]); o.won = Math.round(E.pay({ e: o.e, legs: o.legs }, o.q, S.fx, BX.P)); o.done = 1; o.why = "me"; o.m2 = E.mOf(BX.now(), E.zone(BX.now())); BX.set("mine", L); BX.think(); BX.toast(o.s + " 가상으로 팔았어요 " + BX.won(o.won)); BX.draw();
  };

  /* ── 주문 문장 ── 지금 앱(sa.js)과 같은 모양 */
  function tick(p, upw) { var u = p < 1 ? 1e4 : 100; return (upw ? Math.ceil(p * u - 1e-9) : Math.floor(p * u + 1e-9)) / u; }
  BX.text = function (o) { var P = BX.P; return o.kind === "stop" ? "끔" : o.kind === "mode" ? o.who + " " + o.to : o.kind === "sell" ? "팔기 " + o.s : o.kind === "cancel" ? "취소 " + o.s : "사기 " + o.s + " " + tick(o.px, 1) + " 손절 " + tick(o.stop) + " 익절 " + P.tp[0] + " " + P.tp[1] + " 위험 " + P.risk + " 한도 " + P.cap + " 시간 180"; };
  /* o: {kind: buy·sell·cancel·stop·mode, s, px, stop, note}. 멈추기·끄기 말고는 모두 패턴을 거침 */
  BX.order = function (o) {
    var t = BX.text(o), same = BX.get("orders", []).filter(function (x) { return x.text === t && BX.now() - x.t < 6e5 && x.st !== "no"; })[0], go = Promise.resolve(true), safe = o.kind === "stop" || o.kind === "mode" && o.to === "끔";
    if (same && o.kind === "buy") go = BX.dlg("<h2>방금 만든 주문이에요</h2><p class='s'>" + BX.ago(BX.now() - same.t) + "에 같은 문장을 보냈어요. 또 보내면 두 번 사질 수 있어요.</p>", [["그만두기", false], ["그래도 다시 보내기", true, "b"]]);
    return go.then(function (ok) { return !ok ? false : safe ? true : BX.pattern(o.note || "이 문장을 보내요", t); }).then(function (ok) {
      if (!ok) return false; var L = BX.get("orders", []); L.push({ id: BX.now() + "-" + L.length, t: BX.now(), kind: o.kind, s: o.s || "", text: t, st: "sent" }); BX.set("orders", L.slice(-60));
      if (demo() || !S.live) return BX.dlg("<h2>연습이라 보내지 않았어요</h2><p class='s'>진짜 앱에서는 이 문장이 텔레그램에 채워지고, 전송을 누르면 봇이 받아요.</p><code>" + BX.esc(t) + "</code>", [["알겠어요", null]]).then(function () { return true; });
      BX.copy(t); location.href = "https://t.me/" + TG + "?text=" + encodeURIComponent(t); BX.toast("텔레그램에서 전송을 눌러 주세요"); return true;
    }).then(function (v) { BX.draw(); return v; });
  };
  /* 보낸 문장이 봇에 닿았는지 레이더 자료로 확인 */
  function track() {
    var L = BX.get("orders", []), a = S.sa, ch = false; if (!a) return;
    L.forEach(function (o) {
      if (o.st !== "sent" || S.upd < o.t + 2e4) return; var k = E.kst(o.t), hit = "";
      if (o.kind === "buy" && (a.pos || []).some(function (p) { return p.s === o.s && !p.train && p.t * 1e3 > o.t - 3e4; })) hit = "ok";
      if (o.kind === "mode" && o.text.indexOf("반자동") === 0 && a.mode === { "끔": "off", "가상": "paper", "실전": "real" }[o.text.split(" ")[1]]) hit = "ok"; if (o.kind === "mode" && o.text.indexOf("확인바닥") === 0 && S.hb && S.hb.mode === { "끔": "off", "가상": "paper" }[o.text.split(" ")[1]]) hit = "ok"; if (o.kind === "stop" && a.mode === "off") hit = "ok";
      if (!hit && o.s) (a.log || []).forEach(function (x) { var m = /^(\d\d):(\d\d)/.exec(x), dm; if (!m || x.indexOf(o.s) < 0) return; dm = +m[1] * 60 + +m[2] - k.m; if (dm < -720) dm += 1440; if (dm < -1 || dm > 15) return; if (x.indexOf("❌") >= 0) { hit = "no"; o.msg = x.replace(/^[\d:]+\s*/, "").replace(/🧪가상|❌/g, "").trim(); } else if (hit !== "no") hit = "ok"; });
      if (hit) { o.st = hit; ch = true; } else if (S.upd > o.t + 24e4) { o.st = "lost"; ch = true; }
    }); if (ch) BX.set("orders", L);
  }
  BX.OST = { sent: ["wait", "봇이 받았는지 확인하는 중"], ok: ["ok", "봇이 받았어요"], no: ["bad", "봇이 거절했어요"], lost: ["bad", "봇에서 안 보여요. 텔레그램에서 전송을 눌렀는지 봐 주세요"] };

  /* ── 패턴 ── 지금 앱에서 만든 패턴을 그대로 씀 */
  function sha(s) { return crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }); }
  BX.pattern = function (title, text) {
    var h = BX.old("pinh", null), salt = BX.old("pins", ""), box = text ? "<code>" + BX.esc(text) + "</code>" : "";
    if (demo()) return Promise.resolve(true);
    if (!h) return BX.dlg("<h2>패턴이 아직 없어요</h2><p class='s'>지금 앱의 첫 화면에서 패턴을 만든 뒤 다시 해 주세요.</p>").then(function () { return false; });
    var p = BX.dlg("<h2>" + BX.esc(title || "패턴으로 열기") + "</h2>" + box + "<p class='s' id='pm'>패턴을 그려 주세요</p><canvas width='500' height='500'></canvas>", text ? [["그만두기", false, "b"]] : []);
    var c = $("#dlg canvas"), x = c.getContext("2d"), D = [], path = [], on = false, i; for (i = 0; i < 9; i++) D.push([90 + (i % 3) * 160, 90 + Math.floor(i / 3) * 160]);
    function draw() { x.clearRect(0, 0, 500, 500); x.lineWidth = 12; x.lineCap = x.lineJoin = "round"; x.strokeStyle = "#34D399"; x.beginPath(); path.forEach(function (i, k) { x[k ? "lineTo" : "moveTo"](D[i][0], D[i][1]); }); x.stroke(); D.forEach(function (d, i) { var o = path.indexOf(i) >= 0; x.beginPath(); x.fillStyle = o ? "#34D399" : "#8C9BB4"; x.arc(d[0], d[1], o ? 22 : 14, 0, 7); x.fill(); }); }
    function hit(e) { var r = c.getBoundingClientRect(), a = (e.clientX - r.left) * 500 / r.width, b = (e.clientY - r.top) * 500 / r.height; D.forEach(function (d, i) { if (path.indexOf(i) < 0 && Math.hypot(d[0] - a, d[1] - b) < 56) path.push(i); }); draw(); }
    c.onpointerdown = function (e) { on = true; path = []; try { c.setPointerCapture(e.pointerId); } catch (z) {} hit(e); }; c.onpointermove = function (e) { if (on) hit(e); };
    c.onpointerup = c.onpointercancel = function () { if (!on) return; on = false; sha(salt + ":" + path.join("")).then(function (v) { if (v === h) return BX.shut(true); path = []; draw(); var m = $("#pm"); if (m) m.textContent = "틀렸어요. 다시 그려 주세요"; }); };
    draw(); return p.then(function (v) { return v === true; });
  };

  /* ── 방 ── 새 방은 rooms/에 파일 하나를 만들고 index.html에 한 줄만 더하면 생겨요: BX.room({id, name, icon, draw, after}) */
  BX.room = function (r) { BX.rooms.push(r); };
  function has(id) { return BX.rooms.some(function (r) { return r.id === id; }); }
  BX.go = function (id) { BX.at = has(id) ? id : "today"; try { localStorage.setItem("bx2:room", JSON.stringify(BX.at)); history.replaceState(null, "", "#" + BX.at); } catch (e) {} BX.draw(); scrollTo(0, 0); };
  function typing() { var a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $("main").contains(a); }
  var was = "";
  BX.draw = function (soft) {
    if (soft && typing()) return head(); var r = BX.rooms.filter(function (x) { return x.id === BX.at; })[0], html; if (!r) return;
    try { html = r.draw(); } catch (e) { html = "<section class='card'><h2>이 방을 그리다 멈췄어요</h2><p class='s'>" + BX.esc(e.message) + "</p></section>"; if (window.console) console.error(e); }
    if (!(soft && html === was)) {
      var op = $$("main details[open]").map(function (d) { return d.id; }), sx = $$("main .chips").map(function (c) { return c.scrollLeft; }), fo = document.activeElement && $("main").contains(document.activeElement) ? document.activeElement.id : ""; was = html; $("main").innerHTML = html;
      op.forEach(function (id) { var d = id && document.getElementById(id); if (d) d.open = true; }); $$("main .chips").forEach(function (c, i) { c.scrollLeft = sx[i] || 0; }); fo = fo && document.getElementById(fo); if (fo) fo.focus({ preventScroll: true });
      if (r.after) r.after();
    }
    $$("svg[data-ch]").forEach(BX.chart); head();
  };
  BX.whose = function (c) { return c.own ? "내 가상 매매" : /^(hold|soon|half|all|stop|time|done)$/.test(c.k) ? "가상 자동매매" : "튜터"; };
  /* 오늘 방이 아닌 곳에서는 머리 아래 한 줄로 가장 급한 말만 */
  function line() {
    var n = $("#say"), c = (T.top || []).filter(function (x) { return /^(buy|hold|soon|half|all|stop|time|done)$/.test(x.k); })[0], hide = !c || BX.at === "today", h; n.hidden = hide; if (hide) return;
    h = "<b>" + BX.esc(c.s + ", " + c.a) + "</b><span>" + BX.esc(BX.whose(c) + " · " + c.b) + "</span>"; if (n.innerHTML !== h) n.innerHTML = h; n.className = c.u >= 80 ? "hot" : ""; n.dataset.s = c.s;
  }
  BX.act.say = function (a) { BX.open = a.dataset.s; BX.tab = "all"; BX.go("trade"); var r = $('.row[data-s="' + a.dataset.s + '"]'); if (r) r.scrollIntoView({ block: "center" }); };
  BX.bot = function () { if (!S.upd) return ["bad", "봇 자료 없음"]; var a = BX.now() - S.upd; return a < 18e4 ? ["ok", "봇 " + BX.ago(a)] : a < 12e5 ? ["wait", "봇 자료 " + BX.ago(a)] : ["bad", "봇 자료가 " + BX.ago(a) + " 것"]; };
  function head() {
    line(); var z = T.z || E.zone(BX.now()), b = BX.bot(), n = $("#demo"); $("header .st").innerHTML = '<i class="dot ' + b[0] + '"></i>' + BX.esc(b[1]) + " · " + z.name; n.hidden = !demo();
    if (demo()) { $("span", n).textContent = "연습 자료 · " + E.hm(BX.now()) + " · " + (BX.demo.label || "지어낸 종목이에요"); $("[data-a=play]", n).textContent = BX.demo.speed ? "멈춤" : BX.demo.t >= BX.demo.end ? "처음부터" : "빨리 돌리기"; $("[data-a=undemo]", n).hidden = !S.live; }
    $$("nav button[data-room]").forEach(function (x) { var on = x.dataset.room === BX.at; x.classList.toggle("on", on); if (on) x.setAttribute("aria-current", "page"); else x.removeAttribute("aria-current"); });
    var t = $("nav button[data-room=trade]"), g = T.sig.some(function (s) { return !s.why; }), i = t && $(".bdg", t); if (t && g && !i) t.insertAdjacentHTML("beforeend", '<i class="bdg"></i>'); else if (i && !g) i.remove();
  }
  document.addEventListener("click", function (e) { var a = e.target.closest("[data-a]"), n = e.target.closest("nav button[data-room]"), l = e.target.closest('a[href^="../"]'); if (l && !S.live) { e.preventDefault(); return BX.toast("진짜 앱 안에서 열려요"); } if (n) return BX.go(n.dataset.room); if (a && BX.act[a.dataset.a]) { if (a.tagName === "A") e.preventDefault(); BX.act[a.dataset.a](a, e); } });
  BX.act.go = function (a) { BX.go(a.dataset.to); };
  BX.act.stopall = function () { BX.dlg("<h2>모두 멈출까요?</h2><p class='s'>아이·엑스 자동매매와 반자동을 한 번에 끄는 문장 <b>끔</b>을 보내요. 이미 산 종목은 팔리지 않고, 반자동으로 산 것은 봇이 손절·익절을 계속 지켜봐요.</p>", [["멈추기 문장 보내기", true, "stop"], ["그만두기", false, "b"]]).then(function (y) { if (y) BX.order({ kind: "stop" }); }); };

  /* ── 차트 ── <svg data-ch="종목">: 1분봉 캔들, 고점·−30%·바닥·손절·익절 선, 튜터가 말한 타점 모두
     세모(위)와 노랑 = 준비·사기, 세모(아래) = 팔기. 동그라미는 정말로(가상) 사고판 값. 봉이 많으면 몇 분씩 묶어 그림 */
  var SIDE = { ready: 1, buy: 1, skip: 1 }, INK = { ready: "#34D399", buy: "#F5C451", skip: "#8C9BB4", half: "#FF8E90", all: "#FF8E90", stop: "#8DB8FF", time: "#fff", me: "#fff" };
  var SHORT = { ready: "준비", buy: "모의 사기", skip: "건너뜀", half: "절반", all: "다 팔기", stop: "손절", time: "정리", me: "직접" };
  BX.group = function (A, n) {                                                                                         // 1분봉을 n분씩 묶음
    if (n < 2) return A; var o = [], z = null; A.forEach(function (b) { var m = Math.floor(b[0] / n) * n; if (!z || z[0] !== m) o.push(z = [m, b[1], b[2], b[3], b[4]]); else { z[2] = Math.max(z[2], b[2]); z[3] = Math.min(z[3], b[3]); z[4] = b[4]; } }); return o;
  };
  BX.marks = function (r) { return (r.calls || []).concat(r.mycalls || []).sort(function (a, b) { return a.at - b.at; }); };
  BX.chart = function (el) {
    var r = el.dataset.pl && BX.boardRun ? BX.boardRun(el.dataset.pl, el.dataset.ch) : el.dataset.lab ? BX.lab && BX.lab.r : T.by[el.dataset.ch]; if (!r || !r.A.length) return; var W = el.clientWidth || 340, H = el.clientHeight || 250, t = r.play, top = r.st.H, M = BX.marks(r), a0 = Math.max(0, r.A.length - 120), pr = 50, g = "", i;
    r.A.some(function (b, i) { if (b[2] === top) { a0 = Math.min(a0, Math.max(0, i - 80)); return true; } return false; });
    if (M.length) r.A.some(function (b, i) { if (b[0] >= M[0].m) { a0 = Math.min(a0, Math.max(0, i - 15)); return true; } return false; });                                    // 첫 타점이 화면 밖에 있으면 그만큼 앞에서부터
    var A = r.A.slice(a0), m0 = A[0][0], m1 = Math.max(A[A.length - 1][0] + 1, m0 + 30), n = [1, 2, 3, 5, 10, 15].filter(function (k) { return (W - pr - 6) / ((m1 - m0) / k) >= 3.4; })[0] || 15, C = BX.group(A, n), ys = []; m0 = C[0][0]; m1 = Math.max(m1, C[C.length - 1][0] + n);
    C.forEach(function (b) { ys.push(b[2], b[3]); }); M.forEach(function (c) { ys.push(c.px); }); if (t) ys.push(t.stop); (r.lines || []).forEach(function (l) { if (/살 값|손절|산 값/.test(l[2])) ys.push(l[0]); }); var lo = Math.min.apply(0, ys), hi = Math.max.apply(0, ys); if (t && t.tp2 < hi * 1.25) hi = Math.max(hi, t.tp2); else if (t && t.tp1 < hi * 1.25) hi = Math.max(hi, t.tp1);
    var T0 = 34, B0 = H - 54; function x(m) { return 2 + (m - m0) / (m1 - m0) * (W - pr - 6); } function y(v) { return T0 + (hi - v) / (hi - lo || 1) * (B0 - T0); }
    var lab = []; function ln(v, c, n) { if (v < lo * .999 || v > hi * 1.001) return; var yy = y(v); g += '<line x1="0" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" stroke="' + c + '" stroke-dasharray="3 4" opacity=".7"/>'; lab.push([yy, c, n]); }
    if (r.lines) r.lines.forEach(function (l) { ln(l[0], l[1], l[2]); }); else ln(top, "#8C9BB4", "고점"); if (r.lines) {} else if (t) { ln(t.tp2, "#FF5F61", t.re ? "다 팔기" : "2차"); if (!t.re) ln(t.tp1, "#FF5F61", "1차"); ln(t.stop, "#66A0FF", "손절"); } else { ln(top * (1 - BX.P.drop), "#F5C451", "−30%"); if (r.k.dep > .33) ln(r.st.L, "#34D399", "바닥"); }
    lab.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (l, i) { if (i && l[0] - lab[i - 1][0] < 14) l[0] = lab[i - 1][0] + 14; g += '<text x="' + (W - pr + 5) + '" y="' + (l[0] + 4) + '" fill="' + l[1] + '">' + l[2] + "</text>"; });
    var bw = Math.max(1.6, Math.min(9, (W - pr - 6) / ((m1 - m0) / n) * .68)); C.forEach(function (b) {
      var c = b[4] >= b[1] ? "#FF5F61" : "#66A0FF", cx = x(b[0] + n / 2).toFixed(1), y1 = y(Math.max(b[1], b[4])), y2 = y(Math.min(b[1], b[4]));
      g += '<path d="M' + cx + " " + y(b[2]).toFixed(1) + "V" + y(b[3]).toFixed(1) + '" stroke="' + c + '"/><rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + y1.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(1, y2 - y1).toFixed(1) + '" fill="' + c + '"/>';
    });
    /* 타점: 사는 쪽은 봉 아래, 파는 쪽은 봉 위에. 이름이 겹치면 한 칸씩 바깥으로 */
    var put = { d: [], u: [] };
    M.forEach(function (c) {
      var dn = SIDE[c.k], cx = Math.max(4, Math.min(W - pr - 4, x(c.at))), name = (c.own ? "내 " : "") + (c.k === "all" && c.half ? "나머지" : SHORT[c.k]), w = name.length * 11.5 + 4, tx = Math.max(w / 2, Math.min(W - pr - w / 2, cx)), near = C.filter(function (b) { return Math.abs(b[0] + n / 2 - c.at) <= n; }), v = near.length ? dn ? Math.min.apply(0, near.map(function (b) { return b[3]; })) : Math.max.apply(0, near.map(function (b) { return b[2]; })) : c.px, ty = dn ? Math.min(H - 20, y(v) + 22) : Math.max(11, y(v) - 14), L = put[dn ? "d" : "u"], k = 0;
      while (k++ < 8 && L.some(function (p) { return Math.abs(p[0] - tx) < (p[2] + w) / 2 && Math.abs(p[1] - ty) < 13; })) { ty += dn ? 13 : -13; if (dn ? ty > H - 20 : ty < 11) { ty = dn ? H - 20 : 11; tx = Math.max(w / 2, Math.min(W - pr - w / 2, tx + w * .6)); } } L.push([tx, ty, w]);
      var a = y(v) + (dn ? 4 : -4), s = dn ? 6 : -6; g += '<path class="mk" data-k="' + c.k + '" d="M' + cx + " " + a + "l5 " + s + "h-10z\" fill=\"" + INK[c.k] + '"/><text x="' + tx + '" y="' + ty + '" fill="' + INK[c.k] + '" text-anchor="middle" font-weight="700" stroke="#102038" stroke-width="3" paint-order="stroke">' + name + "</text>";
      if (c.k !== "ready" && c.k !== "skip") g += '<circle cx="' + cx + '" cy="' + y(c.px) + '" r="4" fill="' + INK[c.k] + '" stroke="#102038" stroke-width="1.5"/>';
    });
    var st = m1 - m0 > 420 ? 120 : m1 - m0 > 150 ? 60 : 30; for (i = Math.ceil(m0 / st) * st; i <= m1; i += st) if (x(i) > 18 && x(i) < W - pr - 16) g += '<text x="' + x(i) + '" y="' + (H - 4) + '" fill="#8C9BB4" text-anchor="middle">' + BX.mt(i, r.d) + "</text>";
    g += '<text x="' + (W - 2) + '" y="' + (H - 4) + '" fill="#8C9BB4" text-anchor="end">' + n + "분봉</text>";
    el.setAttribute("viewBox", "0 0 " + W + " " + H); el.innerHTML = g;
  };
  /* 차트 아래에 같은 타점을 글로 */
  BX.callist = function (r) {
    var M = BX.marks(r); if (!M.length) return ""; var why = { night: "하룻밤 손실 한도", open: "이미 두 종목", qty: "1주도 못 삼" };
    return '<ol class="calls" aria-label="오늘 밤 타점">' + M.map(function (c) { return '<li><i style="background:' + INK[c.k] + '"></i><time>' + BX.mt(c.at, r.d) + "</time><b>" + (c.own ? "내 " : "") + c.name + "</b><span>" + BX.px(c.px) + "</span><em class='" + (c.g == null ? "" : BX.cls(c.g)) + "'>" + (c.g == null ? c.k === "skip" ? why[c.why] || "" : c.k === "buy" ? "손절 " + BX.px(c.stop) : c.off ? "고점 −" + Math.round(c.off * 100) + "%" : "" : BX.pct(c.g, 1)) + "</em></li>"; }).join("") + "</ol>";
  };

  /* ── 켜기 ── 10초마다 한 바퀴. 본장과 그 직전 90분은 자주, 나머지는 드물게 받음 */
  var busy = false, mAt = 0;
  function free() { busy = false; }
  /* 1초마다: 새 분이 되고 3초 뒤에 바로 1분봉을 받아 말함. 순위는 그 뒤에 받고, 새로 뜬 종목이 있으면 그것만 더 받음 */
  function minute() {
    if (BX.dayTick) BX.dayTick(); if (BX.gapTick) BX.gapTick(); if (BX.boardTick) BX.boardTick(); if (BX.histTick) BX.histTick(); if (BX.infoTick) BX.infoTick();
    if (document.hidden || demo() || !S.live || busy || !S.rankAt && BX.kis()) return; var n = Date.now(), z = E.zone(n), k = Math.floor((n - 3e3) / 6e4); if (!(z.k === "reg" || z.k === "pre" || z.k === "aft") || k === mAt) return;
    mAt = k; busy = true; S.lastPull = n;
    BX.pull().then(again).then(BX.rank).then(function (ok) { var L = ok ? want().filter(function (s) { return !S.raw[s] || !S.raw[s].day; }) : []; return L.length ? BX.bars(L, "day").then(again) : 0; }).then(free, free);
  }
  function again() { BX.think(); BX.draw(true); }
  BX.again = again;
  function loop() {
    if (document.hidden || demo() || !S.live) return; var n = Date.now(), z = E.zone(n), act = z.k === "reg" || z.k === "pre" || z.k === "aft"; S.tick++;
    if (S.tick % 3 === 0) BX.radar().then(again);
    if (!busy && n - S.lastPull > (act ? 9e4 : 6e5)) {                                                                    // 순위를 먼저 받아야 레이더에 없는 급등주도 같은 바퀴에 시세를 받음
      busy = true; S.lastPull = n; (act || !S.rankAt ? BX.rank() : Promise.resolve()).then(BX.pull).then(function () { free(); again(); }, free);
    }
    if (act) BX.quote(T.sig.map(function (s) { return s.s; }).concat(BX.open || [], BX.ownNames ? BX.ownNames() : [], T.on.map(function (t) { return t.s; }), BX.get("mine", []).filter(function (o) { return !o.done; }).map(function (o) { return o.s; }), T.rows.slice(0, 5).map(function (r) { return r.s; }))).then(again);
  }
  window.__xRefresh = function () { if (demo()) return BX.draw(); S.lastPull = 0; BX.radar().then(function () { BX.think(); BX.draw(); loop(); }); };
  BX.boot = function () {
    $("nav>div").innerHTML = BX.rooms.map(function (r) { return '<button data-room="' + r.id + '"' + (r.id === "trade" ? ' data-v="alert"' : "") + '><svg viewBox="0 0 24 24" aria-hidden="true">' + r.icon + "</svg>" + r.name + "</button>"; }).join("");   // data-v: 앱이 알림을 눌렀을 때 찾는 이름표
    var h = location.hash.slice(1); BX.at = has(h) ? h : has(raw("bx2:room", "")) ? raw("bx2:room", "") : "today";
    return BX.radar().then(function (ok) {
      S.live = ok; if (!ok) BX.demo.start(); BX.think(); BX.draw(); var need = false; try { need = ok && BX.old("pinh", null) && sessionStorage.getItem("bxok") !== "1"; } catch (e) {} if (need) gate();
      setInterval(loop, 1e4); setInterval(minute, 1e3); setInterval(function () { if (!demo()) again(); }, 3e4); loop(); document.addEventListener("visibilitychange", function () { if (!document.hidden) { S.lastPull = 0; loop(); } }); addEventListener("resize", function () { $$("svg[data-ch]").forEach(BX.chart); }); return ok;
    });
  };
  function gate() { document.body.classList.add("locked"); BX.pattern(null).then(function (ok) { if (!ok) return gate(); document.body.classList.remove("locked"); try { sessionStorage.setItem("bxok", "1"); } catch (e) {} }); }
})();
