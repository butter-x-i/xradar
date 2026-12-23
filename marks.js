/* 🏷 차트 자동 표시 (아이 12/23, 버터 "차트 자동 표시 시험판으로 먼저 만들어 줘": 고점·저점, 지지·저항 구간을 차트에 찍어 줌)
   위쪽 BXMK는 계산만 (시험 butter-team 연구/만두_1223이 그대로 불러 씀). 끝난 봉만 쓰고, 고점·저점은 가격이 되돌아온 뒤에야 확정됨 → ci = 확정된 봉
   보기만 하는 참고 표시. 사는 신호가 아님: 27밤 시험 결과는 연구/만두_1223/한발앞_결과.txt */
(function (root) {
  "use strict";
  function med(a) { var b = a.slice().sort(function (x, y) { return x - y; }); return b.length ? b[b.length >> 1] : 0; }
  /* 꺾인 자리: 마지막 끝에서 th만큼 되돌아오면 그 끝을 고점·저점으로 확정 */
  function swings(H, th) {
    var P = [], hi = 0, lo = 0, dir = 0;
    for (var i = 1; i < H.length; i++) {
      var b = H[i];
      if (dir >= 0 && b.h > H[hi].h) hi = i; if (dir <= 0 && b.l < H[lo].l) lo = i;
      if (dir >= 0 && hi < i && b.c <= H[hi].h * (1 - th) && (dir || hi <= lo)) { P.push({ k: "h", i: hi, p: H[hi].h, ci: i }); dir = -1; lo = i; for (var a = hi + 1; a <= i; a++) if (H[a].l < H[lo].l) lo = a; }
      else if (dir <= 0 && lo < i && b.c >= H[lo].l * (1 + th) && (dir || lo <= hi)) { P.push({ k: "l", i: lo, p: H[lo].l, ci: i }); dir = 1; hi = i; for (var c = lo + 1; c <= i; c++) if (H[c].h > H[hi].h) hi = c; }
    }
    var L = {}; P.forEach(function (p) { var q = L[p.k]; p.up = q ? (p.p > q.p * 1.001 ? 1 : p.p < q.p * .999 ? -1 : 0) : null; L[p.k] = p; });
    return P;
  }
  function calc(H) {
    var n = H.length; if (n < 20) return null;
    var last = H[n - 1].c, r = med(H.slice(-120).map(function (b) { return (b.h - b.l) / b.c; }).filter(function (v) { return v > 0; })), th = Math.max(.015, Math.min(.12, r * 2.5)), P = swings(H, th), tol = Math.max(.004, th * .35);
    /* 추세 전환: 고점이 낮아지다가 마지막 고점을 종가로 넘음 / 저점이 높아지다가 마지막 저점을 종가로 깸 */
    var T = [], lh = null, ll = null, tr = 0, j = 0;
    for (var i = 0; i < n; i++) {
      while (j < P.length && P[j].ci <= i) { if (P[j].k === "h") lh = P[j]; else ll = P[j]; j++; }
      if (lh && !lh.x && H[i].c > lh.p) { lh.x = 1; if (tr < 0) T.push({ i: i, i0: lh.i, p: lh.p, up: 1 }); tr = 1; }
      if (ll && !ll.x && H[i].c < ll.p) { ll.x = 1; if (tr > 0) T.push({ i: i, i0: ll.i, p: ll.p, up: 0 }); tr = -1; }
    }
    /* 지지·저항 구간: 꺾인 자리가 가까이 모인 곳. 두 번 넘게 꺾인 곳을 먼저, 없으면 한 번 꺾인 곳 */
    var G = []; P.slice(-24).slice().sort(function (a, b) { return a.p - b.p; }).forEach(function (p) { var g = G[G.length - 1]; if (g && p.p <= g.l * (1 + tol * 2) && p.p <= g.h * (1 + tol)) { g.h = Math.max(g.h, p.p); g.n++; g.i = Math.min(g.i, p.i); } else G.push({ l: p.p, h: p.p, n: 1, i: p.i }); });
    G.forEach(function (g) { var w = g.h / g.l - 1; if (w < tol) { var m = (g.l + g.h) / 2; g.l = m * (1 - tol / 2); g.h = m * (1 + tol / 2); } });
    function pick(L) { var a = L.filter(function (g) { return g.n > 1; }); return (a.length ? a : L)[0] || null; }
    var sup = pick(G.filter(function (g) { return g.l <= last && (g.l + g.h) / 2 <= last; }).reverse()), res = pick(G.filter(function (g) { return g.h >= last && g !== sup && (g.l + g.h) / 2 > last; }));
    /* 거래 많은 가격: 거래량이 절반 넘는 봉에 있을 때만 (로빈후드는 본장 밖 거래량이 없음) */
    var poc = null, hv = H.filter(function (b) { return b.v > 0; }).length; if (hv >= n * .5) { var hi = -1e9, lo = 1e9; H.forEach(function (b) { hi = Math.max(hi, b.h); lo = Math.min(lo, b.l); }); var K = 40, s = (hi - lo) / K || 1, V = []; for (var z = 0; z < K; z++) V.push(0); H.forEach(function (b) { V[Math.min(K - 1, Math.floor(((b.h + b.l + b.c) / 3 - lo) / s))] += b.v; }); poc = lo + s * (V.indexOf(Math.max.apply(null, V)) + .5); }
    /* 흐름: 마지막 고점과 저점이 앞 것보다 둘 다 높은가 */
    var hh = P.filter(function (p) { return p.k === "h"; }), l2 = P.filter(function (p) { return p.k === "l"; }), h1 = hh[hh.length - 1], l1 = l2[l2.length - 1], fl = !h1 || !l1 || h1.up == null || l1.up == null ? null : h1.up > 0 && l1.up > 0 ? 1 : h1.up < 0 && l1.up < 0 ? -1 : 0;
    /* 흐름 선: 높아지는 두 저점, 낮아지는 두 고점 */
    var ln = null, Q = fl > 0 ? l2 : fl < 0 ? hh : []; if (Q.length > 1) { var A = Q[Q.length - 2], B = Q[Q.length - 1]; ln = { i0: A.i, p0: A.p, k: (B.p - A.p) / (B.i - A.i), up: fl > 0 }; }
    /* 빈 구간: 거래 없이 건너뛴 자리(앞 봉 고가 < 뒤 봉 저가)가 아직 안 메워진 것 중 가장 최근 */
    var gap = null; for (var e = n - 2; e > 0 && !gap; e--) { var u = H[e + 1].l > H[e - 1].h * (1 + tol * 1.5), d = H[e + 1].h < H[e - 1].l * (1 - tol * 1.5); if (!u && !d) continue; var gl = u ? H[e - 1].h : H[e + 1].h, gh = u ? H[e + 1].l : H[e - 1].l; for (var f = e + 2; f < n; f++) if (u) gh = Math.min(gh, H[f].l); else gl = Math.max(gl, H[f].h); if (gh > gl * (1 + tol)) gap = { i: e, l: gl, h: gh, up: u }; }
    var wv = P.length > 1 ? { a: P[P.length - 2], b: P[P.length - 1] } : null;
    return { n: n, last: last, th: th, tol: tol, P: P, T: T, sup: sup, res: res, poc: poc, fl: fl, ln: ln, gap: gap, wv: wv };
  }
  var X = { swings: swings, calc: calc }; root.BXMK = X; if (typeof module !== "undefined" && module.exports) module.exports = X;
})(typeof window !== "undefined" ? window : globalThis);

(function () {
  "use strict";
  if (typeof document === "undefined" || !window.BXMK || !window.__bxPick) return;
  var KEY = "bxmarks1", ON = 1, MEMO = {}, UP = "#FF6B6B", DN = "#6CA6FF", SU = "#3DDC97", RE = "#C084FC", PO = "#F5C451";
  try { ON = localStorage.getItem(KEY) === "0" ? 0 : 1; } catch (e) {}
  var css = document.createElement("style");
  css.textContent = ".bx-mk{position:absolute;z-index:3;height:28px;padding:0 9px;border-radius:9px;background:#0B1628;border:1px solid #3B4C69;color:#A9B5C9;font:700 12px/1 -apple-system,'Noto Sans KR',Roboto,sans-serif;white-space:nowrap}.bx-mk.on{border-color:#3DDC97;color:#3DDC97}" +
    ".bx-mks{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:6px 0 2px;font:12px/1.35 -apple-system,'Noto Sans KR',Roboto,sans-serif;color:#A9B5C9}.bx-mks div{background:#13233D;border-radius:9px;padding:6px 9px;min-width:0}.bx-mks small{display:flex;align-items:center;gap:5px;font-size:11px}.bx-mks i{width:7px;height:7px;border-radius:50%;flex:none}.bx-mks b{display:block;color:#E8EEF8;font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bx-mks p{grid-column:1/-1;margin:0;font-size:11px;color:#7F8DA6}" +
    ".xlc-fs .bx-mks{gap:3px 4px;margin:2px 0}.xlc-fs .bx-mks div{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:3px 7px}.xlc-fs .bx-mks b{font-size:11.5px}.xlc-fs .bx-mks small{font-size:10px;gap:4px;white-space:nowrap}.xlc-fs .bx-mks i{width:5px;height:5px}.xlc-fs .bx-mks p{display:none}@media(max-width:359px){.xlc-fs .bx-mks div{padding:3px 5px;gap:2px}.xlc-fs .bx-mks b{font-size:10.5px;letter-spacing:-.3px}.xlc-fs .bx-mks small{font-size:9.5px;gap:3px}}";
  document.head.appendChild(css);
  function fm(p) { return p >= 1 ? "$" + p.toFixed(2) : "$" + p.toFixed(4); }
  function pc(v) { return (v >= 0 ? "+" : "−") + Math.abs(v * 100).toFixed(1) + "%"; }
  function agg(B, ms) { var o = [], c = null; B.forEach(function (b) { var k = Math.floor(b.t / ms) * ms; if (!c || c.t !== k) { c = { t: k, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v || 0 }; o.push(c); } else { c.h = Math.max(c.h, b.h); c.l = Math.min(c.l, b.l); c.c = b.c; c.v += b.v || 0; } }); return o; }
  /* VWAP 이름표 자리 (sa.js가 먼저 그림) → 그 위에 겹쳐 쓰지 않게 */
  function vwap(B) { var z = function (t) { var h = new Date(t + 324e5), m = h.getUTCHours() * 100 + h.getUTCMinutes(); return m >= 1000 && m < 1800 ? 1 : m >= 1800 && m < 2330 ? 2 : m >= 600 && m < 1000 ? 3 : 4; }, k = 0, p = 0, v = 0; B.forEach(function (b) { var q = z(b.t), w = b.v || 0; if (q !== k) { k = q; p = v = 0; } p += (b.h + b.l + b.c) / 3 * w; v += w; }); return v ? p / v : null; }
  /* 끝난 봉만. 1분에 한 번만 다시 셈 */
  function get(s, min) {
    var B = window.__lcBars && window.__lcBars(s); if (!B || !B.length) return null; var w = min * 6e4, now = Date.now(), k = min + "|" + Math.floor(now / 6e4) + "|" + B.length + "|" + B[0].t; if (MEMO[s] && MEMO[s].k === k) return MEMO[s].v;
    var H = (min > 1 ? agg(B, w) : B.slice()).filter(function (b) { return b.t + w <= now; }).slice(-480), M = BXMK.calc(H), v = M && { H: H, M: M, vw: vwap(B) }; MEMO[s] = { k: k, v: v }; return v;
  }
  function draw(g, s, q) {
    if (!ON) return; var tf = tfOf(g.canvas.parentNode), min = +tf || 0, D = min && get(s, min); if (!D) return;
    var H = D.H, M = D.M, vis = q.vis, N = q.N, xe = q.W - q.R, t0 = vis[0].t, BX = [];
    function xi(i) { var t = H[i].t; if (t < t0) return null; var a = 0, b = N - 1; while (a < b) { var m = (a + b + 1) >> 1; vis[m].t <= t ? a = m : b = m - 1; } return vis[a].t === t || a < N - 1 ? q.X(a) : null; }
    function inn(p) { return p > q.lo && p < q.hi; }
    function clip(f) { g.save(); g.beginPath(); g.rect(0, q.T, xe, q.PB - q.T); g.clip(); f(); g.restore(); }
    function band(z, c, i, a) { var x = i == null ? 0 : Math.max(0, xi(i) || 0), y = q.Y(z.h), h = Math.max(3, q.Y(z.l) - y); clip(function () { g.globalAlpha = a; g.fillStyle = c; g.fillRect(x, y, xe - x, h); g.globalAlpha = .7; g.strokeStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(xe, y); g.moveTo(x, y + h); g.lineTo(xe, y + h); g.stroke(); }); }
    function name(z, t, c) { var m = (z.l + z.h) / 2; if (inn(m)) { q.tag(q.Y(m), t, c); BX.push([xe - 96, q.Y(m) - 8, 96, 16]); } }
    /* 이름표: 겹치면 조금 옮기고, 자리가 없으면 안 씀 (최근 것부터) */
    function pill(x, y, txt, c, up, dot) {
      g.font = "bold 10px sans-serif"; var w = g.measureText(txt).width + 10, bx = Math.max(2, Math.min(xe - w - 2, x - w / 2)), by, ok = 0, TRY = up ? [-23, -40, 8, 25] : [8, 25, -23, -40];
      for (var k = 0; k < 4 && !ok; k++) { by = y + TRY[k]; ok = by >= q.T && by <= q.PB - 15 && !BX.some(function (r) { return bx < r[0] + r[2] + 2 && r[0] < bx + w + 2 && by < r[1] + r[3] + 1 && r[1] < by + 16; }); }
      if (dot) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fill(); } if (!ok) return; BX.push([bx, by, w, 15]);
      g.fillStyle = "rgba(11,22,40,.88)"; g.strokeStyle = c; g.beginPath(); if (g.roundRect) g.roundRect(bx, by, w, 15, 7); else g.rect(bx, by, w, 15); g.fill(); g.stroke(); g.fillStyle = c; g.fillText(txt, bx + 5, by + 8); }
    g.save(); g.globalAlpha = 1; g.setLineDash([]); g.lineWidth = 1; g.textBaseline = "middle"; g.textAlign = "left"; if (D.vw && inn(D.vw)) BX.push([xe - 156, q.Y(D.vw) - 8, 156, 16]);
    if (M.gap) band(M.gap, "#94A3B8", M.gap.i, .12);
    if (M.res) band(M.res, RE, null, .16); if (M.sup) band(M.sup, SU, null, .16);
    if (M.poc && inn(M.poc)) { g.strokeStyle = PO; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(0, q.Y(M.poc)); g.lineTo(xe, q.Y(M.poc)); g.stroke(); g.setLineDash([]); }
    if (M.ln) clip(function () { var a = M.ln, i0 = Math.max(0, H.findIndex(function (b) { return b.t >= t0; })), i = Math.max(a.i0, i0), x = xi(i), z = M.n - 1, xz = xi(z); if (x == null || xz == null || z <= i) return; g.strokeStyle = "#FB923C"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, q.Y(a.p0 + a.k * (i - a.i0))); g.lineTo(xz, q.Y(a.p0 + a.k * (z - a.i0))); g.stroke(); g.lineWidth = 1; });
    if (M.res) name(M.res, "저항 " + fm(M.res.l), RE); if (M.sup) name(M.sup, "지지 " + fm(M.sup.h), SU); if (M.poc) name({ l: M.poc, h: M.poc }, "거래 많은 값", PO);
    M.P.slice().reverse().forEach(function (p) { var x = xi(p.i); if (x == null || !inn(p.p)) return; pill(x, q.Y(p.p), (p.k === "h" ? "고점" : "저점") + (p.up > 0 ? " ↑" : p.up < 0 ? " ↓" : ""), p.up > 0 ? UP : p.up < 0 ? DN : "#A9B5C9", p.k === "h", 1); });
    M.T.slice().reverse().forEach(function (t) { var x = xi(t.i), a = xi(t.i0); if (x == null || !inn(t.p)) return; var c = t.up ? UP : DN, y = q.Y(t.p); g.strokeStyle = c; g.lineWidth = 1.6; g.beginPath(); g.moveTo(a == null ? 0 : a, y); g.lineTo(x, y); g.stroke(); g.lineWidth = 1; pill(((a || 0) + x) / 2, y, "추세 전환 " + (t.up ? "↑" : "↓"), c, t.up); });
    if (M.gap) { var gx = Math.max(24, xi(M.gap.i) || 0) + 20; if (inn((M.gap.l + M.gap.h) / 2)) pill(gx, q.Y((M.gap.l + M.gap.h) / 2) - 16, "빈 구간", "#94A3B8", 0); }
    g.restore();
  }
  function zone(z) { var d = z.h < .1 ? 4 : z.h < 1 ? 3 : 2; return "$" + z.l.toFixed(d) + "~" + z.h.toFixed(d); }
  function chips(D) {
    if (!D) return '<p>봉이 20개 넘게 쌓이면 표시해요</p>'; var M = D.M, L = M.last;
    function c(col, t, v) { return '<div><small><i style="background:' + col + '"></i>' + t + "</small><b>" + v + "</b></div>"; }
    function z(g) { return g ? zone(g) : "안 보임"; }
    return c(M.fl > 0 ? UP : M.fl < 0 ? DN : "#94A3B8", "흐름", M.fl == null ? "더 쌓여야 해요" : M.fl > 0 ? "높아지는 중" : M.fl < 0 ? "낮아지는 중" : "뚜렷하지 않음") +
      c(PO, "거래 많은 값", M.poc ? fm(M.poc) : "거래량 자료 없음") +
      c(RE, "저항" + (M.res && L < M.res.l ? " " + pc(M.res.l / L - 1) : M.res ? " (여기)" : ""), z(M.res)) + c(SU, "지지" + (M.sup && L > M.sup.h ? " " + pc(M.sup.h / L - 1) : M.sup ? " (여기)" : ""), z(M.sup)) +
      "<p>끝난 봉으로 계산한 참고 표시예요. 사라는 신호가 아니에요.</p>";
  }
  function sym(n) { var s = ((n.querySelector(".fsn") || {}).textContent || "").trim(), r = n.closest("[data-s]"); return s || (r ? r.dataset.s : ""); }
  function tfOf(n) { var b = n.querySelector(".tfb button.on"); return b ? b.dataset.tf : "1"; }
  function tick() {
    document.querySelectorAll(".xlc").forEach(function (n) {
      var ib = n.querySelector(".bx-in"), s = sym(n); if (!ib || !s || !n.offsetWidth) return; var b = n.querySelector(".bx-mk"), k = n.querySelector(".bx-mks");
      if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "bx-mk"; b.textContent = "🏷 표시"; b.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); ON = ON ? 0 : 1; try { localStorage.setItem(KEY, String(ON)); } catch (z) {} tick(); dispatchEvent(new Event("resize")); }); n.appendChild(b); }
      var fs = n.classList.contains("xlc-fs"), lq = n.querySelector(".bx-lq"), a = fs && lq && lq.offsetWidth ? lq : ib, x = a.offsetLeft + a.offsetWidth + 6, y = a.offsetTop; if (x + b.offsetWidth > n.clientWidth - 4) { x = 8; y = a.offsetTop + a.offsetHeight + 6; }
      if (b.style.left !== x + "px") b.style.left = x + "px"; if (b.style.top !== y + "px") b.style.top = y + "px"; b.style.height = a.offsetHeight + "px"; b.classList.toggle("on", !!ON); b.setAttribute("aria-pressed", String(!!ON));
      var tf = tfOf(n), show = ON && !/[WM]/.test(tf); if (!show) { if (k) k.remove(); return; }
      if (!k) { k = document.createElement("div"); k.className = "bx-mks"; n.insertBefore(k, n.querySelector(".lg")); }
      var h = chips(get(s, +tf || 1)); if (k.__h !== h) { k.innerHTML = h; k.__h = h; }
    });
  }
  var P0 = window.__bxPick.draw; window.__bxPick.draw = function (g, s, q) { try { draw(g, s, q); } catch (e) { window.__bxMarkErr = e.message; } return P0.apply(this, arguments); };
  window.__bxMark = { get: get, tick: tick }; setInterval(tick, 700); tick();
})();
