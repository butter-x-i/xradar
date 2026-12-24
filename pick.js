/* 📐 지표 고르기 (버터 12/22 19:26 "지표페이지 따로 열리게 하지말고 지표 누르면 지표 종류 스크롤 박스 나와서 선택하게. 특히 진입 등 타점 나오게") · 아이
   차트 위에 고르는 상자를 띄우고, 고른 것을 그 차트에 바로 그림. 계산은 sa.js의 calcPro(전과 같음), 타점은 bix2/engine.js + tutor.js(베타와 같은 규칙).
   전에 지표 창에 있던 "살 만한 자리·살 자리"는 뺌: 지난 27밤으로 재 보니 그대로 사면 손해였음. 대신 '받침·벽'으로만 보여 줌 */
(function () {
  "use strict";
  var C = window.__bxCalc, E = window.BXE, U = window.BXT; if (!C) return;
  var KEY = "bxpick1", ON = { pt: 1 }; try { ON = JSON.parse(localStorage.getItem(KEY)) || ON; } catch (e) {}
  var LIST = [["pt", "🎯 타점", "준비 · 모의 사기 · 절반 팔기 · 나머지 팔기 · 손절"], ["sr", "받침·벽", "지금 값에서 가장 가까운 아래 받침과 위 벽"], ["key", "핵심 가격", "오늘 고가·저가, 직전 장, 전날 고가"], ["zone", "수요·공급", "급등·급락이 시작된 구간"], ["tr", "추세선", "저점끼리, 고점끼리 이은 선"], ["fib", "되돌림", "오른 폭의 38·50·62%를 되돌린 값"], ["ma", "이평", "5·20·60·120봉 평균"], ["vp", "매물대", "거래가 가장 많이 몰린 값"], ["rd", "라운드", "$0.5, $1처럼 딱 떨어지는 값"], ["pre", "◆ 선매수", "조용한데 큰 매수가 들어온 봉 (참고만)"]];
  var DAY = {}, MEMO = {}, PM = {}, css = document.createElement("style");
  css.textContent = ".bx-pick{position:absolute;left:6px;z-index:6;width:min(300px,calc(100% - 12px));overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background:#102038;border:1px solid #F5C451;border-radius:12px;color:#E8EEF8;font:13px/1.4 -apple-system,'Noto Sans KR',Roboto,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.6)}.bx-pick .h{position:sticky;top:0;display:flex;align-items:center;background:#102038;padding:6px 6px 6px 12px;border-bottom:1px solid #24344F;font-weight:800}.bx-pick .h button{margin-left:auto;background:#1A2D4A;border:0;color:#fff;border-radius:9px;padding:7px 14px;font:inherit}.bx-pick .it{display:flex;width:100%;gap:10px;align-items:center;text-align:left;background:none;border:0;border-bottom:1px solid #1B2A44;color:inherit;font:inherit;padding:8px 12px;min-height:44px}.bx-pick .it i{flex:none;width:18px;height:18px;border-radius:5px;border:2px solid #5B6B86}.bx-pick .it.on i{background:#F5C451;border-color:#F5C451;box-shadow:inset 0 0 0 3px #102038}.bx-pick .it b{display:block;font-size:14px}.bx-pick .it small{color:#A9B5C9;font-size:12px}.bx-pick .now{padding:8px 12px;border-bottom:1px solid #24344F;background:#0B1628}.bx-pick .now b{color:#F5C451;font-size:14px}.bx-pick .now small{display:block;color:#A9B5C9;font-size:12px}.xlc .bx-in.on{background:#F5C451!important;color:#0B1628!important}";
  document.head.appendChild(css);
  function fm(p) { return p >= 1 ? "$" + p.toFixed(2) : "$" + p.toFixed(4); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function flat(b) { return !b.v && b.o === b.h && b.h === b.l && b.l === b.c; }

  /* ── 타점: 끝난 1분봉만 써서 규칙을 처음부터 다시 돌림 ── */
  function points(s) {
    if (!E || !U) return null; var B = window.__lcBars && window.__lcBars(s); if (!B || B.length < 5) return null;
    var now = Date.now(), k = Math.floor(now / 6e4) + "|" + B.length + "|" + B[B.length - 1].t; if (PM[s] && PM[s].k === k) return PM[s].v;
    var z = E.zone(now), live = z.k === "reg" || z.k === "pre" || z.k === "aft", d = live ? z.day : E.prevOpen(z.day), P = E.rule(), h = E.hours(d, P), it = ((window.__xD && window.__xD.items) || []).filter(function (x) { return x.s === s; })[0], pc = it && it.pc > 0 ? it.pc : B.pc;
    var A = E.bars(B.filter(function (b) { return b.t + 6e4 <= now && !flat(b); }), d), v = { d: d, live: live, zone: z, h: h, m: live ? E.et(now).m : 1199, L: [] };
    if (pc > 0 && A.length >= 5) {
      var w = U.walk(A, pc, P, d), t = E.play(A, pc, P, d), last = A[A.length - 1][4], r = { s: s, pc: pc, A: A, st: w.st, k: E.look(w.st, h), sig: w.sig, last: last }; if (t) t.q = 2;       // q=2: 절반과 나머지로 나눠 파는 것까지 보이게
      v.L = U.calls(w.ready, t); v.t = t; v.last = last;
      if (!t && z.k === "reg" && w.sig && v.m - w.sig.m <= P.late) { var px = last * (1 + P.cost.in), p = E.plan(px, w.sig.L, P); if (p.ok && px <= w.sig.lim * 1.01 && px > p.stop && px <= P.pmax && px >= P.pmin) v.sig = { p: p, lim: w.sig.lim, m: w.sig.m }; }
      if (!t && !v.sig && live) {
        v.say = U.say({ s: s, r: r, v: last, m: v.m, h: h, d: d, P: P });
        if (v.say.k === "out" && z.k === "pre" && U.hard(r.k).every(function (b) { return b === "amt" || b === "still"; })) v.say = { a: "아직 몰라요", b: "본장 거래가 쌓여야 타점을 볼 수 있어요", nx: "" };
      }
    }
    PM[s] = { k: k, v: v }; return v;
  }
  function status(s) {
    var v = points(s), z0 = E && E.zone(Date.now()), n0 = z0 && E.mOf(Date.now(), z0), H0 = z0 && E.hours(z0.day, E.rule()), g0;
    /* 본장의 정해진 시간 밖(데이·프리·애프터)에서는 튜터와 같은 한마디 (버터 12/24 "시간 제한 없이 모든 장이 운영되는 방향으로") */
    if (z0 && z0.k !== "off" && !(z0.k === "reg" && n0 >= H0.mFrom && n0 < H0.mTo) && !(v && (v.sig || v.t && v.t.open)) && window.__bxGuide && (g0 = window.__bxGuide.call(s))) return "<b>" + esc(g0.n + " · " + g0.a) + "</b>" + (g0.todo ? "<small><b>지금 할 일</b> " + esc(g0.todo) + "</small>" : "") + "<small>" + esc(g0.b) + "</small>" + (g0.nx ? "<small>" + esc(g0.nx) + "</small>" : "");
    if (!v) return "<b>시세를 못 받았어요. 사지 않아요</b>"; var t = v.t, c = v.L[v.L.length - 1];
    if (v.sig) return "<b>사지 말고 보기 · " + fm(v.sig.p.px) + "</b><small><b>지금 할 일</b> 사지 마세요. " + fm(v.sig.p.tp1) + "에 먼저 닿는지, " + fm(v.sig.p.stop) + "가 먼저 깨지는지 지켜보기만 해요</small><small>" + (window.BXGD ? BXGD.ENG : "") + "</small><small>손절 " + fm(v.sig.p.stop) + " · 절반 " + fm(v.sig.p.tp1) + " · 나머지 " + fm(v.sig.p.tp2) + "</small><small>" + fm(v.sig.lim * 1.01) + "보다 비싸지면 넘겨요</small>";
    if (t && t.open) return "<b>규칙은 " + fm(t.e) + "에 샀어요 (가상)</b><small>손절 " + fm(t.stop) + " · 절반 " + fm(t.tp1) + " · 나머지 " + fm(t.tp2) + "</small>";
    if (t) return "<b>오늘 밤 타점은 끝났어요</b><small>" + esc(c.name) + " " + fm(c.px) + " · 규칙이 산 값 " + fm(t.e) + "</small>";
    if (v.say) return "<b>" + esc(v.say.a) + "</b><small>" + esc(v.say.b) + "</small>" + (v.say.nx ? "<small>" + esc(v.say.nx) + "</small>" : "") + (v.m < v.h.mFrom ? "<small>연습 신호가 뜨는 시간은 " + E.hm(v.h.from) + "~" + E.hm(v.h.to) + "이에요</small>" : "");
    return "<b>지금은 타점이 없어요</b><small>본장 " + E.hm(E.at(v.zone.day, v.h.mFrom)) + "부터 봐요</small>";
  }

  /* ── 그리기 ── sa.js가 앱 차트를 다 그린 뒤에 부름. q = {vis,N,W,R,T,PB,hi,lo,X,Y,dtb,tag} */
  function agg(B, ms) { var o = [], c = null; B.forEach(function (b) { var k = Math.floor(b.t / ms) * ms; if (!c || c.t !== k) { c = { t: k, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v || 0 }; o.push(c); } else { c.h = Math.max(c.h, b.h); c.l = Math.min(c.l, b.l); c.c = b.c; c.v += b.v || 0; } }); return o; }
  function calc(s, min) {
    var B = window.__lcBars && window.__lcBars(s); if (!B || B.length < 20) return null; var z = B[B.length - 1], k = min + "|" + B.length + "|" + z.t + "|" + z.c + "|" + z.v; if (MEMO[s] && MEMO[s].k === k) return MEMO[s].v;
    var H = min > 1 ? agg(B, min * 6e4) : B.slice(); H = H.slice(-480); var v = H.length < 20 ? null : { H: H, A: C.calcPro(H) }; MEMO[s] = { k: k, v: v }; return v;
  }
  function near(A, n) {
    var L0 = A.last, F = A.fib, e = function (T) { return T && T.p0 + T.k * (n - 1 - T.i0); };
    var up = [A.hod, A.sz && A.sz.l, e(A.dn), A.prevS && A.prevS.h].filter(function (v) { return v && v > L0 * 1.002; }), dn = [F && F.b - (F.b - F.a) * .5, F && F.b - (F.b - F.a) * .618, A.dz && A.dz.h, A.vw[n - 1], A.lod, A.prevS && A.prevS.l, e(A.up)].filter(function (v) { return v && v < L0 * .998; });
    return { up: up.length ? Math.min.apply(null, up) : null, dn: dn.length ? Math.max.apply(null, dn) : null };
  }
  function day(s) { if (DAY[s]) return DAY[s].h; DAY[s] = { h: 0 }; C.xrq("https://api.robinhood.com/marketdata/historicals/" + s + "/?interval=day&span=month&bounds=regular", function (d) { var r = d && (d.historicals ? d : d.results && d.results[0]), h = (r && r.historicals || []).filter(function (x) { return !x.interpolated; }); if (h.length >= 2) DAY[s].h = +h[h.length - 2].high_price; else setTimeout(function () { delete DAY[s]; }, 6e4); }); return 0; }
  function draw(g, s, q) {
    var any = LIST.some(function (l) { return ON[l[0]]; }); if (!any) return;
    var N = q.N, vis = q.vis, xe = q.W - q.R, t0 = vis[0].t, tz = vis[N - 1].t, min = q.dtb < 15e4 ? 1 : q.dtb < 6e5 ? 5 : 15;
    function idx(t) { var a = 0, b = N - 1; if (t < t0) return -1; while (a < b) { var m = (a + b + 1) >> 1; vis[m].t <= t ? a = m : b = m - 1; } return a; }
    function xt(t) { var i = idx(t); return i < 0 ? -9 : q.X(i); }
    function inn(p) { return p > q.lo && p < q.hi; }
    function hl(p, c, txt, dash, w) { if (!(p > 0) || !inn(p)) return; var y = q.Y(p); g.strokeStyle = c; g.lineWidth = w || 1.2; g.setLineDash(dash || [5, 4]); g.beginPath(); g.moveTo(0, y); g.lineTo(xe, y); g.stroke(); g.setLineDash([]); g.lineWidth = 1; if (txt) q.tag(y, txt + " " + fm(p), c); }
    g.save(); g.globalAlpha = 1;
    var K = LIST.some(function (l) { return l[0] !== "pt" && ON[l[0]]; }) ? calc(s, min) : null;
    if (K) {
      var A = K.A, H = K.H, n = H.length;
      var clip = function (f) { g.save(); g.beginPath(); g.rect(0, q.T, xe, q.PB - q.T); g.clip(); f(); g.restore(); };
      var ser = function (a, c) { g.strokeStyle = c; g.lineWidth = 1.2; g.beginPath(); var on = false; a.forEach(function (v, i) { if (v == null || H[i].t < t0 || H[i].t > tz) return; var x = xt(H[i].t); on ? g.lineTo(x, q.Y(v)) : g.moveTo(x, q.Y(v)); on = true; }); g.stroke(); g.lineWidth = 1; };
      if (ON.vp) { clip(function () { g.fillStyle = "rgba(245,196,81,.09)"; g.fillRect(0, q.Y(A.vah), xe, q.Y(A.val) - q.Y(A.vah)); }); hl(A.poc, "#F5C451", "거래 몰린 값", [], 1.4); }
      if (ON.zone) [[A.dz, "61,220,151", "#3DDC97", "수요"], [A.sz, "255,107,107", "#FF6B6B", "공급"]].forEach(function (z) { if (!z[0]) return; clip(function () { var x = Math.max(0, xt(H[z[0].i].t)); g.fillStyle = "rgba(" + z[1] + ",.18)"; g.fillRect(x, q.Y(z[0].h), xe - x, Math.max(3, q.Y(z[0].l) - q.Y(z[0].h))); }); var md = (z[0].h + z[0].l) / 2; if (inn(md)) q.tag(q.Y(md), z[3] + " " + fm(z[0].l) + "~" + fm(z[0].h), z[2]); });
      if (ON.rd) A.rd.forEach(function (v) { hl(v, "#7F8DA6", "딱", [2, 5], 1); });
      if (ON.fib && A.fib) [[.382, 38], [.5, 50], [.618, 62]].forEach(function (f) { hl(A.fib.b - (A.fib.b - A.fib.a) * f[0], "#C084FC", "되돌림 " + f[1] + "%", [4, 3]); });
      if (ON.key) { hl(A.hod, "#FF6B6B", "고가", [6, 3]); hl(A.lod, "#6CA6FF", "저가", [6, 3]); if (A.prevS) { hl(A.prevS.h, "#D98A8A", A.prevS.z + " 고가", [2, 3]); hl(A.prevS.l, "#8FB4E8", A.prevS.z + " 저가", [2, 3]); } hl(day(s), "#94A3B8", "전날 고가", [8, 4]); }
      if (ON.ma) clip(function () { [[5, "#FDE68A"], [20, "#38BDF8"], [60, "#34D399"], [120, "#E879F9"]].forEach(function (m) { ser(A.ma[m[0]], m[1]); }); });
      if (ON.tr) [[A.up, "#A78BFA", "상승 추세"], [A.dn, "#F472B6", "하락 추세"]].forEach(function (z) { var L = z[0]; if (!L) return; var e = L.p0 + L.k * (n - 1 - L.i0); clip(function () { ser(H.map(function (b, i) { return i < L.i0 ? null : L.p0 + L.k * (i - L.i0); }), z[1]); }); if (inn(e)) q.tag(q.Y(e), z[2] + " " + fm(e), z[1]); });
      if (ON.pre && min === 1) A.pre.forEach(function (z) { if (z.t < t0 || z.t > tz) return; var x = xt(z.t), y = Math.min(q.PB - 8, q.Y(H[z.i].l) + 26); g.fillStyle = "#FACC15"; g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + 5, y); g.lineTo(x, y + 7); g.lineTo(x - 5, y); g.closePath(); g.fill(); });
      if (ON.sr) { var w = near(A, n); hl(w.up, "#FF9F9F", "가까운 벽", [3, 3], 1.4); hl(w.dn, "#8FE3BF", "가까운 받침", [3, 3], 1.4); }
    }
    if (ON.pt) {
      var v = points(s), COL = { ready: "#A9B5C9", buy: "#F5C451", half: "#FF6B6B", all: "#FF6B6B", stop: "#6CA6FF", time: "#C9D3E3" }, BX = [];
      if (v) {
        var o = v.sig ? v.sig.p : v.t && v.t.open ? { px: v.t.e, stop: v.t.stop, tp1: v.t.tp1, tp2: v.t.tp2 } : null;
        if (o) { hl(o.px, COL.buy, v.sig ? "연습 값" : "규칙이 산 값", [], 1.6); hl(o.stop, COL.stop, "손절", [6, 3], 1.6); hl(o.tp1, COL.half, "절반 팔기", [6, 3], 1.6); hl(o.tp2, COL.all, "나머지 팔기", [6, 3], 1.6); }
        g.font = "bold 11px sans-serif"; g.textBaseline = "middle";
        v.L.forEach(function (c) { var t = E.at(v.d, c.m); if (t < t0 || t > tz + q.dtb) return; var x = xt(t), y = q.Y(Math.max(q.lo, Math.min(q.hi, c.px))), txt = c.name + (c.k === "ready" ? "" : " " + fm(c.px)), w = g.measureText(txt).width + 12, up = c.k !== "buy" && c.k !== "ready", bx = Math.max(2, Math.min(xe - w - 2, x - w / 2)), by = up ? y - 30 : y + 16;
          for (var k = 0; k < 8 && BX.some(function (r) { return Math.abs(r[1] - by) < 20 && bx < r[0] + r[2] + 2 && r[0] < bx + w + 2; }); k++) by += up ? -20 : 20; by = Math.max(q.T, Math.min(q.PB - 18, by)); BX.push([bx, by, w]);
          g.strokeStyle = g.fillStyle = COL[c.k] || "#fff"; g.beginPath(); g.moveTo(x, y); g.lineTo(x, up ? by + 18 : by); g.stroke(); g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); g.fillRect(bx, by, w, 18); g.fillStyle = "#0B1628"; g.fillText(txt, bx + 6, by + 9.5); });
      }
    }
    g.restore();
  }

  /* ── 고르는 상자 ── */
  function shut(n) { var b = n.querySelector(".bx-pick"), i = n.querySelector(".bx-in"); if (b) b.remove(); if (i) i.classList.remove("on"); }
  function place(n) { var b = n.querySelector(".bx-pick"), i = n.querySelector(".bx-in"); if (!b || !i) return; var top = i.offsetTop + i.offsetHeight + 6; b.style.top = top + "px"; b.style.maxHeight = Math.max(170, Math.min(420, n.clientHeight - top - 8)) + "px"; }
  function toggle(n, s) {
    if (n.querySelector(".bx-pick")) return shut(n); document.querySelectorAll(".xlc").forEach(shut);
    var b = document.createElement("div"); b.className = "bx-pick"; b.setAttribute("role", "group"); b.setAttribute("aria-label", "지표 고르기"); b.dataset.pk = s;
    b.innerHTML = '<div class="h">지표 고르기<button type="button" data-x>닫기</button></div><div class="now"></div>' + LIST.map(function (l) { return '<button type="button" class="it' + (ON[l[0]] ? " on" : "") + '" data-l="' + l[0] + '" aria-pressed="' + !!ON[l[0]] + '"><i></i><span><b>' + l[1] + "</b><small>" + l[2] + "</small></span></button>"; }).join("");
    b.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); if (e.target.closest("[data-x]")) return shut(n); var t = e.target.closest("[data-l]"); if (!t) return; var k = t.dataset.l; ON[k] = ON[k] ? 0 : 1; t.classList.toggle("on", !!ON[k]); t.setAttribute("aria-pressed", String(!!ON[k])); try { localStorage.setItem(KEY, JSON.stringify(ON)); } catch (z) {} dispatchEvent(new Event("resize")); });
    ["touchstart", "touchmove", "pointerdown", "wheel"].forEach(function (k) { b.addEventListener(k, function (e) { e.stopPropagation(); }, { passive: true }); });
    n.appendChild(b); var i = n.querySelector(".bx-in"); if (i) i.classList.add("on"); place(n); tick();
  }
  function tick() { document.querySelectorAll(".bx-pick").forEach(function (b) { var h = window.__bxPick.status(b.dataset.pk), w = b.querySelector(".now"); if (w.__h !== h) { w.innerHTML = h; w.__h = h; } place(b.parentNode); }); }
  setInterval(tick, 1000);
  /* 차트가 없는 곳(목록의 📐)에서 누르면 메인의 그 종목을 펼치고 상자를 띄움 */
  function name(n) { var s = ((n.querySelector(".fsn") || {}).textContent || "").trim(), r = n.closest("[data-s]"); return s || (r ? r.dataset.s : ""); }
  function chart(s) { return [].filter.call(document.querySelectorAll(".xlc"), function (n) { return n.offsetWidth && name(n) === s && n.querySelector(".bx-in"); })[0]; }
  function go(s) { var n = chart(s); if (n) { if (!n.querySelector(".bx-pick")) toggle(n, s); n.scrollIntoView({ block: "nearest" }); return; } window.bixGoMain(s); var k = 0, w = setInterval(function () { var c = chart(s); if (c) { clearInterval(w); if (!c.querySelector(".bx-pick")) toggle(c, s); } else if (++k > 40) clearInterval(w); }, 250); }
  window.__bxPick = { draw: draw, toggle: toggle, go: go, points: points, status: status, on: ON };
})();
