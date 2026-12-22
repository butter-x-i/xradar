/* BiX 2 · 뼈대: 시계, 자료 받기, 규칙 돌리기, 가상 장부, 주문 문장, 방 바꾸기 (엑스 12/22)
   - 이 화면은 주문을 직접 내지 않아요. 문장을 만들어 텔레그램을 열고, 버터가 '전송'을 눌러야 봇이 받아요.
   - 새로 저장하는 것은 모두 'bx2:'로 시작해요. 지금 앱이 쓰는 'bx:'는 읽기만 해요. */
(function () {
  "use strict";
  var E = window.BXE, TG = "MyClaudystock3_bot", $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var BX = window.BX = { E: E, $: $, $$: $$, rooms: [], act: {}, at: "today", open: null,
    S: { live: false, ok: false, upd: 0, items: [], raw: {}, q: {}, sa: null, ats: null, ai: null, kk: {}, fx: 1470, err: "", rhAt: 0, tick: 0 }, T: { d: "", rows: [], sig: [], book: [], board: null, by: {} } };
  var S = BX.S, T = BX.T;

  /* ── 저장 ── */
  function get(k, d, pre) { try { var v = localStorage.getItem((pre || "bx2:") + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { if (BX.demo && BX.demo.on && k !== "room") { BX.demo.mem[k] = v; return true; } try { localStorage.setItem("bx2:" + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  BX.get = function (k, d) { return BX.demo && BX.demo.on && k in BX.demo.mem ? BX.demo.mem[k] : BX.demo && BX.demo.on && k !== "room" ? d : get(k, d); }; BX.set = set; BX.old = function (k, d) { return get(k, d, "bx:"); };

  /* ── 글자 ── */
  BX.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  BX.px = function (v) { return !(v > 0) ? "-" : "$" + (v < 1 ? v.toFixed(4) : v.toFixed(2)); };
  BX.pct = function (v, n) { return v == null || !isFinite(v) ? "-" : (v >= 0 ? "+" : "−") + Math.abs(v * 100).toFixed(n == null ? (Math.abs(v) < .1 ? 1 : 0) : n) + "%"; };
  BX.won = function (v) { v = Math.round(v || 0); return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toLocaleString("ko-KR") + "원"; };
  BX.num = function (v) { return Math.round(v || 0).toLocaleString("ko-KR"); };
  BX.cls = function (v) { return v > 0 ? "u" : v < 0 ? "d" : "s"; };
  BX.left = function (ms) { var m = Math.max(0, Math.round(ms / 6e4)), h = Math.floor(m / 60); return h >= 48 ? Math.round(h / 24) + "일" : h ? h + "시간" + (m % 60 ? " " + (m % 60) + "분" : "") : m + "분"; };
  BX.ago = function (ms) { var s = Math.max(0, Math.round(ms / 1e3)); return s < 60 ? s + "초 전" : s < 5400 ? Math.round(s / 60) + "분 전" : s < 172800 ? Math.round(s / 3600) + "시간 전" : Math.round(s / 86400) + "일 전"; };
  BX.nite = function (d) { var p = d.split("-"); return +p[1] + "/" + +p[2] + " 밤"; };
  BX.mt = function (m) { return E.hm(E.at(T.d || "2026-12-22", m)); };        // 동부 분 → 한국 시각

  /* ── 시계 ── */
  BX.now = function () { return BX.demo && BX.demo.on ? BX.demo.t : Date.now(); };
  BX.P = E.RH;

  /* ── 알림말·창 ── */
  var tt = 0; BX.toast = function (m) { var t = $("#toast"); t.innerHTML = "<span></span>"; t.firstChild.textContent = m; clearTimeout(tt); tt = setTimeout(function () { t.innerHTML = ""; }, 2800); };
  var dq = null; BX.dlg = function (html, btns) { BX.shut(null); return new Promise(function (ok) { dq = ok; var d = $("#dlg"); d.innerHTML = '<div role="dialog" aria-modal="true">' + html + (btns || [["닫기", null, "b"]]).map(function (b, i) { return '<button class="go ' + (b[2] || "") + '" data-dlg="' + i + '">' + BX.esc(b[0]) + "</button>"; }).join("") + "</div>"; d.hidden = false; d.onclick = function (e) { if (e.target === d) return BX.shut(null); var b = e.target.closest("[data-dlg]"); if (b) BX.shut(btns ? btns[+b.dataset.dlg][1] : null); }; }); };
  BX.shut = function (v) { var d = $("#dlg"); d.hidden = true; d.innerHTML = ""; var q = dq; dq = null; if (q) q(v); };
  addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("#dlg").hidden) BX.shut(null); });
  BX.copy = function (t) { try { if (window.XRN && XRN.copy) { XRN.copy(t); return Promise.resolve(true); } } catch (e) {} return navigator.clipboard ? navigator.clipboard.writeText(t).then(function () { return true; }, function () { return false; }) : Promise.resolve(false); };

  /* ── 앱 통로 (XRN) ── 번호표는 지금 앱과 같은 'c'+숫자 */
  var WAIT = {}, old = window.__xr;
  window.__xr = function (id, t) { if (WAIT[id]) { var f = WAIT[id]; delete WAIT[id]; var j = null; try { j = typeof t === "string" ? JSON.parse(t) : t; } catch (e) {} f(j); } else if (old) old(id, t); };
  BX.xrn = function (fn, args, ms) { return new Promise(function (ok) { if (!(window.XRN && XRN[fn])) return ok(null); var id = "c" + (window.__kn = (window.__kn || 900000) + 1); WAIT[id] = ok; try { XRN[fn].apply(XRN, [id].concat(args)); } catch (e) { delete WAIT[id]; return ok(null); } setTimeout(function () { if (WAIT[id]) { delete WAIT[id]; ok(null); } }, ms || 14000); }); };
  function rh(u) { return BX.xrn("req", ["https://api.robinhood.com/marketdata/" + u]).then(function (d) { if (d) { S.rhAt = Date.now(); } return d; }); }

  /* ── 자료 받기 ── */
  BX.radar = function () { return fetch("../__radar.json?_=" + Date.now(), { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error("응답 " + r.status); return r.json(); }).then(function (j) { var c = j && j.files && j.files["radar.json"]; var d = c ? JSON.parse(c.content) : j; if (!d || !d.items) throw new Error("모양이 달라요"); take(d); S.ok = true; S.err = ""; return true; }).catch(function (e) { S.ok = false; S.err = String(e && e.message || e); return false; }); };
  function take(d) { S.upd = (d.upd || 0) * 1000; S.items = d.items || []; S.sa = d.sa || null; S.ats = d.at || null; S.ai = d.ai || null; S.kk = d.kk || {}; if (d.sa && d.sa.fx > 900) S.fx = d.sa.fx; track(); }
  BX.take = take;
  function up(it) { var hi = Math.max(it.rh || 0, it.hi || 0, it.rh0 || 0); (it.sp || []).forEach(function (p) { if (p[1] > hi) hi = p[1]; }); return it.pc > 0 ? hi / it.pc - 1 : 0; }
  function want() { var d = E.zone(BX.now()).day, L = S.items.filter(function (it) { return /^[A-Z.]{1,8}$/.test(it.s) && up(it) >= .2; }).sort(function (a, b) { return up(b) - up(a); }).slice(0, 38).map(function (it) { return it.s; }); ((S.sa && S.sa.pos) || []).forEach(function (p) { if (L.indexOf(p.s) < 0) L.push(p.s); }); return L; }
  function bar(x) { return { t: Date.parse(x.begins_at), o: +x.open_price, h: +x.high_price, l: +x.low_price, c: +x.close_price, v: x.interpolated ? 0 : +x.volume || 0, ip: !!x.interpolated }; }
  BX.bars = function (L, span) { var jobs = []; for (var i = 0; i < L.length; i += 20) jobs.push(rh("historicals/?symbols=" + L.slice(i, i + 20).join(",") + "&interval=minute&span=" + span + "&bounds=24_7").then(function (d) { ((d && d.results) || []).forEach(function (r) { if (!r || !r.symbol) return; var o = S.raw[r.symbol] || (S.raw[r.symbol] = { m: {}, pc: 0, day: 0 }); if (+r.previous_close_price > 0) o.pc = +r.previous_close_price; (r.historicals || []).forEach(function (x) { var b = bar(x); if (b.c > 0 && !b.ip) o.m[b.t] = b; }); if (span === "day") o.day = Date.now(); o.at = Date.now(); }); })); return Promise.all(jobs); };
  BX.pull = function () { var L = want(), day = L.filter(function (s) { return !S.raw[s] || !S.raw[s].day; }), hour = L.filter(function (s) { return S.raw[s] && S.raw[s].day; }); return Promise.all([day.length ? BX.bars(day, "day") : 0, hour.length ? BX.bars(hour, "hour") : 0]); };
  BX.quote = function (L) { L = L.filter(Boolean).slice(0, 40); if (!L.length) return Promise.resolve(); return rh("quotes/?bounds=24_5&symbols=" + L.join(",")).then(function (d) { ((d && d.results) || []).forEach(function (q) { if (!q || !q.symbol) return; var l = +q.last_non_reg_trade_price || +q.last_extended_hours_trade_price || +q.last_trade_price; if (E.zone(Date.now()).k === "reg") l = +q.last_trade_price || l; S.q[q.symbol] = { b: +q.bid_price || 0, a: +q.ask_price || 0, l: l, halt: !!q.trading_halted, t: Date.now() }; }); }); };
  /* 지금 값: 한투(봇이 60초 안에 받은 것) → 로빈후드 호가 → 마지막 봉 */
  BX.live = function (s) { var k = S.kk[s], n = BX.now() / 1e3, q = S.q[s], r = T.by[s]; if (k && k.px > 0 && n - k.t < 60) return { l: k.px, b: k.bid || 0, a: k.ask || 0, src: "한투" }; if (q && Date.now() - q.t < 6e4) return { l: q.l, b: q.b, a: q.a, src: "로빈후드", halt: q.halt }; var it = S.items.filter(function (x) { return x.s === s; })[0]; return { l: r && r.last || it && it.rh || 0, b: 0, a: 0, src: "마지막 봉" }; };
  BX.spread = function (s) { var v = BX.live(s); return v.a > 0 && v.b > 0 ? (v.a - v.b) / v.a : null; };

  /* ── 규칙 돌리기 ── 자료가 바뀔 때와 1분마다. 장부는 저장된 결과가 아니라 봉에서 매번 다시 계산하므로, 앱을 꺼 뒀다 켜도 같은 답이 나와요 */
  function list(s, upto) { var o = S.raw[s]; if (!o) return []; return Object.keys(o.m).map(function (k) { return o.m[k]; }).filter(function (b) { return b.t + 6e4 <= upto; }).sort(function (a, b) { return a.t - b.t; }); }
  function night(d, upto) {                                                       // 그 밤의 종목별 판단과 장부
    var P = BX.P, h = E.hours(d, P), pcs = BX.get("pc", {})[d] || {}, out = [];
    Object.keys(S.raw).forEach(function (s) {
      var it = S.items.filter(function (x) { return x.s === s; })[0], pc = pcs[s] || (it && it.pc) || S.raw[s].pc, A = E.bars(list(s, upto), d); if (!(pc > 0) || A.length < 5) return;
      var st = E.start(pc, P), sigs = [], i; for (i = 0; i < A.length; i++) { var g = E.push(st, A[i], h); if (g) sigs.push(g); }
      var p = E.play(A, pc, P, d); if (p) { p.s = s; p.d = d; }
      out.push({ s: s, it: it, pc: pc, A: A, st: st, k: E.look(st, h), sig: sigs.length ? sigs[sigs.length - 1] : null, play: p, last: A[A.length - 1][4], lastM: A[A.length - 1][0] });
    });
    return out;
  }
  BX.think = function () {
    var now = BX.now(), z = E.zone(now), e = E.et(now), d = z.day, live = z.k === "reg" || z.k === "pre" || z.k === "aft", P = BX.P;
    var pcAll = BX.get("pc", {}), pcD = pcAll[d] || {}; if (live) { var ch = false; S.items.forEach(function (it) { if (it.pc > 0 && !pcD[it.s]) { pcD[it.s] = it.pc; ch = true; } }); if (ch) { var keep = {}; [E.prevOpen(d), d].forEach(function (k) { if (pcAll[k]) keep[k] = pcAll[k]; }); keep[d] = pcD; BX.set("pc", keep); } }
    var show = live ? d : E.prevOpen(d), R = night(show, now), m = live ? e.m : 1199;
    T.d = show; T.live = live; T.z = z; T.h = E.hours(show, P); T.m = m; T.by = {}; R.forEach(function (r) { T.by[r.s] = r; });
    T.board = E.board(R, Math.min(m, 1199), P); T.board.rows.forEach(function (r) { var x = T.by[r.s]; x.rank = r.rank; x.g = r.g; x.off = r.off; x.led = r.led !== null; });
    T.rows = T.board.rows.map(function (r) { return T.by[r.s]; });
    var plays = R.filter(function (r) { return r.play; }).map(function (r) { return r.play; });
    T.book = E.night(plays, S.fx, P); T.book.forEach(function (t) { t.led = !!(T.by[t.s] && T.by[t.s].led); });
    var used = T.book.filter(function (t) { return !t.skip; }); T.real = used.filter(function (t) { return !t.open; }).reduce(function (a, t) { return a + t.won; }, 0); T.on = used.filter(function (t) { return t.open; }); T.run = T.on.reduce(function (a, t) { return a + t.won; }, 0);
    /* 살 자리: 방금(몇 분 안) 나온 신호만. 값이 너무 달아났거나 호가가 벌어졌으면 막음 */
    T.sig = R.filter(function (r) { return z.k === "reg" && r.sig && r.lastM === r.sig.m || z.k === "reg" && r.sig && m - r.sig.m <= P.late; }).map(function (r) { return ready(r, m); }).sort(function (a, b) { return (a.why ? 1 : 0) - (b.why ? 1 : 0) || (b.r.led ? 1 : 0) - (a.r.led ? 1 : 0); });
    grade(now); return T;
  };
  function ready(r, m) {
    var P = BX.P, v = BX.live(r.s), px = v.a > 0 ? v.a : r.last * (1 + P.cost.in), p = E.plan(px, r.sig.L, P), z = E.size(px, p.stop, S.fx, P), sp = BX.spread(r.s), why = "";
    var opens = T.on.filter(function (t) { return t.s !== r.s; }), mine = T.book.filter(function (t) { return t.s === r.s && !t.skip; })[0], g = E.guard({ open: opens.map(function (t) { return t.risk; }), real: T.real, add: z.risk }, P);
    if (v.halt) why = "거래가 멈춰 있어요"; else if (mine && mine.sig < r.sig.m) why = "이 종목은 오늘 밤 이미 한 번 샀어요"; else if (px > r.sig.lim * 1.01) why = "신호 뒤에 너무 올랐어요. 쫓지 않아요"; else if (sp !== null && sp > P.spread) why = "호가가 " + (sp * 100).toFixed(1) + "% 벌어졌어요"; else if (z.q < 1) why = "1주도 살 수 없는 값이에요"; else if (!g.ok) why = g.why === "open" ? "이미 " + P.open + "종목을 들고 있어요" : "오늘 밤 손실 한도에 걸려요";
    return { r: r, s: r.s, px: px, p: p, z: z, sp: sp, src: v.src, left: Math.max(0, r.sig.m + 1 + P.late - m), why: why };
  }
  /* 밤이 끝나면 장부를 굳혀 저장 (한 번 굳힌 밤은 종목이 더 많이 잡혔을 때만 다시) */
  function grade(now) {
    if (BX.demo && BX.demo.on) return; var z = E.zone(now), N = BX.get("nights", {}), ch = false;
    [z.day, E.prevOpen(z.day)].forEach(function (d) { var h = E.hours(d, BX.P); if (now < h.out + 3e5) return; var R = night(d, now), full = R.filter(function (r) { return r.lastM >= h.mOut - 3; }).length; if (full < 3 || (N[d] && N[d].cov >= full)) return;
      var b = E.night(R.filter(function (r) { return r.play; }).map(function (r) { return r.play; }), S.fx, BX.P), bd = E.board(R, 1199, BX.P); N[d] = { rule: BX.P.id, at: now, cov: full, one: bd.rows[0] ? bd.rows[0].s : "", trades: b.map(function (t) { return { s: t.s, m: t.m, m2: t.m2, e: t.e, stop: t.stop, L: t.L, H: t.H, why: t.why, legs: t.legs, ret: t.ret, q: t.q || 0, risk: Math.round(t.risk || 0), won: t.won || 0, skip: t.skip || "" }; }) }; ch = true; });
    if (ch) { BX.set("nights", N); BX.toast("지난밤을 규칙대로 채점했어요"); }
  }
  BX.done = function () { var N = BX.get("nights", {}), o = []; Object.keys(N).sort().forEach(function (d) { N[d].trades.forEach(function (t) { if (!t.skip) { var c = {}; for (var k in t) c[k] = t[k]; c.d = d; o.push(c); } }); }); return o; };
  BX.exam = function () { return E.exam(BX.done(), BX.P); };

  /* ── 주문 문장 ── */
  function tick(p, upw) { var u = p < 1 ? 1e4 : 100; return (upw ? Math.ceil(p * u - 1e-9) : Math.floor(p * u + 1e-9)) / u; }
  BX.text = function (o) { var P = BX.P, h = o.paper ? "트레이닝 " : ""; if (o.kind === "stop") return "끔"; if (o.kind === "off") return o.who + " 끔"; if (o.kind === "sell") return h + "팔기 " + o.s; if (o.kind === "cancel") return h + "취소 " + o.s; return h + "사기 " + o.s + " " + tick(o.px, 1) + " 손절 " + tick(o.stop) + (o.paper ? " 유형 " + (o.ty || P.ty) : "") + " 익절 " + P.tp[0] + " " + P.tp[1] + (o.paper ? "" : " 위험 " + P.risk + " 한도 " + P.cap) + " 시간 " + (o.paper ? 300 : 180); };
  BX.order = function (o) {
    var t = BX.text(o), L = BX.get("orders", []), same = L.filter(function (x) { return x.text === t && BX.now() - x.t < 6e5 && x.st !== "no"; })[0], go = Promise.resolve(true);
    if (same && o.kind === "buy") go = BX.dlg("<h2>방금 보낸 주문이에요</h2><p class='s'>" + BX.esc(BX.ago(BX.now() - same.t)) + "에 같은 문장을 만들었어요. 또 보내면 두 번 사져요.</p>", [["그만두기", false], ["그래도 다시 보내기", true, "b"]]);
    return go.then(function (ok) { if (!ok) return false; if (o.paper || o.kind === "stop" || o.kind === "off") return true; return BX.pattern(o); }).then(function (ok) {
      if (!ok) return false; L = BX.get("orders", []); L.push({ id: BX.now() + "-" + L.length, t: BX.now(), kind: o.kind, s: o.s || "", paper: !!o.paper, text: t, st: "sent" }); BX.set("orders", L.slice(-60));
      if (BX.demo && BX.demo.on || !S.live) return BX.dlg("<h2>" + (BX.demo && BX.demo.on ? "연습이라 보내지 않았어요" : "앱 밖이라 보내지 못했어요") + "</h2><p class='s'>진짜 앱에서는 이 문장이 텔레그램에 채워지고, 전송을 누르면 봇이 받아요.</p><code>" + BX.esc(t) + "</code>", [["문장 복사", "c", "b"], ["알겠어요", null]]).then(function (v) { if (v === "c") BX.copy(t).then(function (y) { BX.toast(y ? "복사했어요" : "복사가 안 됐어요"); }); return true; });
      BX.copy(t); location.href = "https://t.me/" + TG + "?text=" + encodeURIComponent(t); BX.toast("텔레그램에서 전송을 눌러 주세요"); return true; }).then(function (v) { BX.draw(); return v; });
  };
  /* 보낸 문장이 봇에 닿았는지 레이더 자료로 확인 */
  function track() { var L = BX.get("orders", []), a = S.sa, ch = false; if (!a) return; L.forEach(function (o) { if (o.st !== "sent" || S.upd < o.t + 2e4) return; var tr = o.paper, log = (tr ? a.tlog : a.log) || [], k = E.kst(o.t), hit = "";
      if (o.kind === "buy" && (a.pos || []).some(function (p) { return p.s === o.s && !!p.train === tr && p.t * 1e3 > o.t - 3e4; })) hit = "ok"; else if ((a.tdl || []).some(function (p) { return p.s === o.s && tr && p.t * 1e3 > o.t - 3e4; })) hit = "ok";
      if (!hit) log.forEach(function (x) { var m = /^(\d\d):(\d\d)/.exec(x); if (!m) return; var dm = +m[1] * 60 + +m[2] - k.m; if (dm < -720) dm += 1440; if (dm < -1 || dm > 15 || (o.s && x.indexOf(o.s) < 0)) return; if (x.indexOf("❌") >= 0) { hit = "no"; o.msg = x.replace(/^[\d: ]+/, "").replace(/^(🎮|🧪가상|❌)\s*/g, "").replace("❌", "").trim(); } else if (hit !== "no") hit = "ok"; });
      if (hit) { o.st = hit; ch = true; } else if (S.upd > o.t + 24e4) { o.st = "lost"; ch = true; } }); if (ch) BX.set("orders", L); }
  BX.OST = { sent: ["봇이 받았는지 확인하는 중", "wait"], ok: ["봇이 받았어요", "ok"], no: ["봇이 거절했어요", "bad"], lost: ["봇에서 안 보여요. 텔레그램에서 전송을 눌렀는지 봐 주세요", "bad"] };

  /* ── 패턴 (지금 앱에서 만든 패턴을 그대로 씀) ── */
  function sha(s) { return crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }); }
  BX.pattern = function (o) {
    if (BX.demo && BX.demo.on) return Promise.resolve(true); var h = BX.old("pinh", null), salt = BX.old("pins", ""); if (!h) return BX.dlg("<h2>패턴이 아직 없어요</h2><p class='s'>지금 앱의 첫 화면에서 패턴을 만든 뒤 다시 해 주세요.</p>").then(function () { return false; });
    var p = BX.dlg("<h2>" + (o ? "주문 확인" : "패턴으로 열기") + "</h2><p class='s' id='pm'>패턴을 그려 주세요</p><canvas width='500' height='500'></canvas>", o ? [["그만두기", false, "b"]] : []);
    var c = $("#dlg canvas"), x = c.getContext("2d"), D = [], path = [], on = false, i; for (i = 0; i < 9; i++) D.push([90 + (i % 3) * 160, 90 + Math.floor(i / 3) * 160]);
    function draw() { x.clearRect(0, 0, 500, 500); x.lineWidth = 12; x.lineCap = "round"; x.strokeStyle = "#34D399"; x.beginPath(); path.forEach(function (i, k) { x[k ? "lineTo" : "moveTo"](D[i][0], D[i][1]); }); x.stroke(); D.forEach(function (d, i) { x.beginPath(); x.fillStyle = path.indexOf(i) >= 0 ? "#34D399" : "#8C9BB4"; x.arc(d[0], d[1], path.indexOf(i) >= 0 ? 22 : 14, 0, 7); x.fill(); }); }
    function hit(e) { var r = c.getBoundingClientRect(), a = (e.clientX - r.left) * 500 / r.width, b = (e.clientY - r.top) * 500 / r.height; D.forEach(function (d, i) { if (path.indexOf(i) < 0 && Math.hypot(d[0] - a, d[1] - b) < 56) path.push(i); }); draw(); }
    c.onpointerdown = function (e) { on = true; path = []; try { c.setPointerCapture(e.pointerId); } catch (z) {} hit(e); }; c.onpointermove = function (e) { if (on) hit(e); };
    c.onpointerup = c.onpointercancel = function () { if (!on) return; on = false; sha(salt + ":" + path.join("")).then(function (v) { if (v === h) BX.shut(true); else { path = []; draw(); var m = $("#pm"); if (m) m.textContent = "틀렸어요. 다시 그려 주세요"; } }); }; draw(); return p.then(function (v) { return v === true; });
  };

  /* ── 방 ── 새 방은 rooms/에 파일 하나를 만들고 index.html에 한 줄만 더하면 생겨요 */
  BX.room = function (r) { BX.rooms.push(r); };
  BX.go = function (id) { if (!BX.rooms.some(function (r) { return r.id === id; })) id = "today"; BX.at = id; BX.set("room", id); try { history.replaceState(null, "", "#" + id); } catch (e) {} BX.draw(); scrollTo(0, 0); };
  function typing() { var a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $("main").contains(a); }
  BX.draw = function (soft) {
    if (soft && typing()) return head(); var r = BX.rooms.filter(function (x) { return x.id === BX.at; })[0]; if (!r) return;
    var op = $$("main details[open]").map(function (d) { return d.id; }), html; try { html = r.draw(); } catch (e) { html = "<section class='card'><h2>이 방을 그리다 멈췄어요</h2><p class='s'>" + BX.esc(e.message) + "</p></section>"; if (window.console) console.error(e); }
    $("main").innerHTML = html; op.forEach(function (id) { var d = id && document.getElementById(id); if (d) d.open = true; }); if (r.after) r.after(); $$("svg[data-ch]").forEach(BX.chart); head();
  };
  BX.bot = function () { if (!S.live && !(BX.demo && BX.demo.on)) return ["bad", "앱 밖"]; if (!S.upd) return ["bad", "봇 자료 없음"]; var a = BX.now() - S.upd; return a < 18e4 ? ["ok", "봇 " + BX.ago(a)] : a < 12e5 ? ["wait", "봇 자료 " + BX.ago(a)] : ["bad", "봇 멈춤 의심 · " + BX.ago(a)]; };
  function head() { var z = T.z || E.zone(BX.now()), b = BX.bot(), dm = BX.demo && BX.demo.on; $("header .st").innerHTML = '<i class="dot ' + b[0] + '"></i>' + BX.esc(b[1]) + " · " + z.name; var n = $("#demo"); n.hidden = !dm; if (dm) { $("#demo span").textContent = "연습 자료 · " + E.hm(BX.now()) + (BX.demo.speed ? " 빨리 돌리는 중" : ""); $("#demo [data-a=play]").textContent = BX.demo.speed ? "멈춤" : BX.demo.t >= BX.demo.end ? "처음부터" : "밤 빨리 돌리기"; $("#demo [data-a=undemo]").hidden = !S.live; }
    $$("nav button").forEach(function (x) { x.classList.toggle("on", x.dataset.room === BX.at); }); var t = $("nav button[data-room=trade]"); if (t) { var g = T.sig.some(function (s) { return !s.why; }), i = $(".bdg", t); if (g && !i) t.insertAdjacentHTML("beforeend", '<i class="bdg"></i>'); else if (!g && i) i.remove(); } }
  document.addEventListener("click", function (e) { var a = e.target.closest("[data-a]"), n = e.target.closest("nav button"); if (n) return BX.go(n.dataset.room); if (a && BX.act[a.dataset.a]) { if (a.tagName === "A") e.preventDefault(); BX.act[a.dataset.a](a, e); } });
  BX.act.go = function (a) { BX.go(a.dataset.to); };
  BX.act.stopall = function () { BX.dlg("<h2>모두 멈출까요?</h2><p class='s'>봇의 자동매매(아이·엑스)와 반자동을 한 번에 끄는 문장 <b>끔</b>을 보내요. 이미 산 종목은 팔리지 않아요.</p>", [["멈추기 문장 보내기", true, "stop"], ["그만두기", false, "b"]]).then(function (y) { if (y) BX.order({ kind: "stop" }); }); };

  /* ── 차트 ── <svg data-ch="종목">: 고점·살 자리(−30%)·바닥·손절·익절과 산 곳·판 곳 */
  BX.chart = function (el) {
    var r = (el.dataset.d === "x" ? BX.lab && BX.lab.r : T.by[el.dataset.ch]); if (!r || !r.A.length) return; var W = el.clientWidth || 340, H = el.clientHeight || 190, t = r.play, a0 = Math.max(0, r.A.length - 260), H0 = r.st.H; r.A.forEach(function (b, i) { if (b[2] === H0) a0 = Math.min(a0, Math.max(0, i - 25)); }); var A = r.A.slice(a0), m0 = A[0][0], m1 = Math.max(A[A.length - 1][0], m0 + 30);
    var ys = [], i; A.forEach(function (b) { ys.push(b[2], b[3]); }); if (t) ys.push(t.stop, Math.min(t.tp2, Math.max.apply(0, ys) * 1.1)); var lo = Math.min.apply(0, ys), hi = Math.max.apply(0, ys), pr = 52, x = function (m) { return 2 + (m - m0) / (m1 - m0) * (W - pr - 4); }, y = function (v) { return 14 + (hi - v) / (hi - lo || 1) * (H - 36); };
    var ln = function (v, c, n, ds) { return v >= lo && v <= hi ? '<line x1="0" x2="' + (W - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + c + '" stroke-dasharray="' + (ds || "3 4") + '"/><text x="' + (W - pr + 5) + '" y="' + (y(v) + 4) + '" fill="' + c + '">' + n + "</text>" : ""; };
    var g = ln(H0, "#8C9BB4", "고점") + ln(H0 * (1 - BX.P.drop), "#F5C451", "−30%"); if (t) g += ln(t.stop, "#66A0FF", "손절") + ln(t.tp1, "#FF5F61", "1차") + ln(t.tp2, "#FF5F61", "2차"); else if (r.st.L < 1e9 && 1 - r.st.L / H0 > .33) g += ln(r.st.L, "#34D399", "바닥");
    g += '<polyline fill="none" stroke="#fff" stroke-width="1.7" stroke-linejoin="round" points="' + A.map(function (b) { return x(b[0]).toFixed(1) + "," + y(b[4]).toFixed(1); }).join(" ") + '"/>'; if (t) { g += '<circle cx="' + x(t.m) + '" cy="' + y(t.e) + '" r="6" fill="#F5C451" stroke="#102038" stroke-width="2"/>'; t.legs.forEach(function (l, i) { if (t.open && i === t.legs.length - 1) return; g += '<circle cx="' + x(l[1]) + '" cy="' + y(Math.max(lo, Math.min(hi, l[0]))) + '" r="5" fill="' + (l[0] >= t.e ? "#FF5F61" : "#66A0FF") + '" stroke="#102038" stroke-width="2"/>'; }); }
    for (i = Math.ceil(m0 / 60) * 60; i <= m1; i += m1 - m0 > 240 ? 120 : 60) if (x(i) > 16 && x(i) < W - pr - 14) g += '<text x="' + x(i) + '" y="' + (H - 3) + '" fill="#8C9BB4" text-anchor="middle">' + BX.mt(i) + "</text>"; el.setAttribute("viewBox", "0 0 " + W + " " + H); el.innerHTML = g;
  };

  /* ── 켜기 ── */
  var busy = false; function loop() { if (document.hidden || (BX.demo && BX.demo.on) || !S.live) return; var n = Date.now(), z = E.zone(n), act = z.k === "reg" || z.k === "pre" && z.end - n < 54e5; S.tick++;
    if (S.tick % 3 === 0) BX.radar().then(function () { BX.think(); BX.draw(true); });
    if (!busy && (act || !S.lastPull || z.k === "aft") && n - (S.lastPull || 0) > (act ? 55e3 : 6e5)) { busy = true; S.lastPull = n; BX.pull().then(function () { busy = false; BX.think(); BX.draw(true); }, function () { busy = false; }); }
    if (act) BX.quote(T.sig.map(function (s) { return s.s; }).concat(T.on.map(function (t) { return t.s; }), T.rows.slice(0, 5).map(function (r) { return r.s; }), BX.open ? [BX.open] : [])).then(function () { BX.think(); BX.draw(true); }); }
  window.__xRefresh = function () { S.lastPull = 0; if (BX.demo && BX.demo.on) return BX.draw(); BX.radar().then(function () { BX.think(); BX.draw(); loop(); }); };
  BX.boot = function () {
    $("nav>div").innerHTML = BX.rooms.map(function (r) { return '<button data-room="' + r.id + '"' + (r.id === "trade" ? ' data-v="alert"' : "") + '><svg viewBox="0 0 24 24" aria-hidden="true">' + r.icon + "</svg>" + r.name + "</button>"; }).join(""); var h = location.hash.slice(1); BX.at = BX.rooms.some(function (r) { return r.id === h; }) ? h : get("room", "today");
    return BX.radar().then(function (ok) { S.live = ok; if (!ok) BX.demo.start(); BX.think(); if (!BX.rooms.some(function (r) { return r.id === BX.at; })) BX.at = "today";
      var need = false; try { need = ok && BX.old("pinh", null) && sessionStorage.getItem("bxok") !== "1"; } catch (e) {} BX.draw(); if (need) lock(); setInterval(loop, 1e4); setInterval(function () { if (!(BX.demo && BX.demo.on)) { BX.think(); BX.draw(true); } }, 3e4); loop(); document.addEventListener("visibilitychange", function () { if (!document.hidden) { S.lastPull = 0; loop(); } }); return ok; });
  };
  function lock() { BX.pattern(null).then(function (ok) { if (ok) { try { sessionStorage.setItem("bxok", "1"); } catch (e) {} } else lock(); }); }
})();
