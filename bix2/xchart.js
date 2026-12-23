/* 베타의 큰 차트 (아이 12/23, 버터 "베타에 그래프들 메인 페이지처럼 지표라든가 그리기라든가"): 1·5·15분, 주·월, 크게 보기, 밀기와 확대, 그리기, 지표, 표시, 자동 선, 튜터
   메인의 차트는 앱 안에 들어 있어 메인 화면에서만 돌아감. 그래서 같은 이름표(.xlc, __lcBars, __m)로 베타용을 따로 그리고, 지표(pick.js)·표시(marks.js)·VWAP·RSI(sa.js)·튜터(guide.js)는 메인과 같은 파일을 그대로 씀
   그린 선은 메인과 같은 곳(xdraw:종목)에 저장해서 서로 보임. 봉을 못 받는 때와 연습 자료에서는 전의 작은 그림이 그대로 나옴 */
(function () {
  "use strict";
  var X = window.BX, E = X.E, T = X.T, S = X.S, N = {}, V = {}, RB = {}, KB = {}, LB = {}, LQ = {}, DY = {}, at = {}, UP = "#FF4D4F", DN = "#4D8DFF";
  if (!window.__bxPick) return;
  try { Object.defineProperty(window, "__xD", { configurable: true, get: function () { return { items: S.items || [], feed: [], gap: [] }; } }); } catch (e) {}
  function due(k, ms) { if (Date.now() - (at[k] || 0) < ms) return false; at[k] = Date.now(); return true; }
  function rh(u) { return X.xrn("req", ["https://api.robinhood.com/marketdata/" + u]); }
  function fm(v) { return v == null ? "-" : v < 1 ? "$" + v.toFixed(4) : "$" + v.toFixed(2); }
  function two(n) { return String(n).padStart(2, "0"); }
  function kmin(t) { return (Math.floor(t / 6e4) + 540) % 1440; }

  /* ── 봉 ── 로빈 1분봉, 데이장(10~18시)은 한투 주간 분봉으로 채움 */
  function bar(x) { return { t: Date.parse(x.begins_at), o: +x.open_price, h: +x.high_price, l: +x.low_price, c: +x.close_price, v: +x.volume || 0, ip: !!x.interpolated }; }
  function load(s) {
    if (due("b" + s, 3e4)) { var t0 = Date.now(); day(s); rh("historicals/?symbols=" + s + "&interval=minute&span=day&bounds=24_7").then(function (d) { var r = ((d && d.results) || [])[0], h = r && r.symbol === s ? (r.historicals || []).map(bar).filter(function (b) { return b.c > 0 && b.t + 6e4 <= t0; }) : [];                 /* 만들다 만 봉은 버리고, 지금 봉은 아래 현재가로 만듦 */ if (!h.length) return; RB[s] = h; RB[s].pc = +r.previous_close_price || 0; merge(s); }); }
    if (due("q" + s, 2500)) rh("quotes/?bounds=24_5&symbols=" + s).then(function (d) {
      var q = ((d && d.results) || [])[0], p, B = LB[s], m = Math.floor(Date.now() / 6e4) * 6e4, z; if (!q) return; p = (E.zone(Date.now()).k === "reg" && +q.last_trade_price) || +q.last_non_reg_trade_price || +q.last_extended_hours_trade_price || +q.last_trade_price; if (!(p > 0)) return; LQ[s] = { l: p, t: Date.now() }; if (!B || !B.length) return;
      z = B[B.length - 1]; if (z.t < m) B.push({ t: m, o: z.c, h: Math.max(z.c, p), l: Math.min(z.c, p), c: p, v: 0 }); else { z.c = p; z.h = Math.max(z.h, p); z.l = Math.min(z.l, p); } draw(s);
    });
  }
  function day(s) {
    var k = kmin(Date.now()), it = (S.items || []).filter(function (x) { return x.s === s; })[0], m = /\/info\/(\d{3})\//.exec((it && it.url) || (X.kakao && X.kakao(s)) || ""), ex = m && { 201: "BAQ", 200: "BAY", 202: "BAA" }[m[1]]; if (!ex || !X.kis() || !window.XRN.kisChart) return; if (!(k >= 600 && k < 1080) && KB[s]) return;
    X.xrn("kisChart", [ex, s, 1]).then(function (j) { var b = ((j && j.b) || []).map(function (x) { return { t: +x[0], o: +x[1], h: +x[2], l: +x[3], c: +x[4], v: +x[5] || 0 }; }).filter(function (x) { return x.c > 0; }); if (b.length) { KB[s] = b; merge(s); } });
  }
  function merge(s) {
    var R = RB[s], K = KB[s], seen = {}, o, a, z, old = LB[s], w; if (!R) return; if (K) { a = K[0].t; z = K[K.length - 1].t; K.forEach(function (b) { seen[b.t] = 1; }); }
    o = (K ? R.filter(function (b) { var k = kmin(b.t); return !(b.t >= a && (b.t <= z || b.ip)) && !(b.ip && k >= 600 && k < 1080) && !seen[b.t]; }).concat(K).sort(function (p, q) { return p.t - q.t; }) : R).map(function (b) { return { t: b.t, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v }; });
    if (old && old.length) { w = old[old.length - 1]; z = o[o.length - 1]; if (z && w.t === z.t) { z.h = Math.max(z.h, w.h); z.l = Math.min(z.l, w.l); z.c = w.c; } else if (z && w.t > z.t) o.push(w); } o.pc = R.pc; LB[s] = o; draw(s);
  }
  window.__lcBars = function (s) { load(s); return LB[s] || null; };
  function group(B, key) { var o = [], c = null; B.forEach(function (b) { var k = key(b.t); if (!c || c.t !== k) { c = { t: k, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v }; o.push(c); } else { c.h = Math.max(c.h, b.h); c.l = Math.min(c.l, b.l); c.c = b.c; c.v += b.v; } }); return o; }
  function long(s, k) {
    if (due("d" + s, 6e5)) rh("historicals/?symbols=" + s + "&interval=day&span=5year&bounds=regular").then(function (d) { var r = ((d && d.results) || [])[0], h = ((r && r.historicals) || []).map(bar).filter(function (b) { return b.c > 0 && !b.ip; }); if (h.length) { DY[s] = h; draw(s); } else at["d" + s] = Date.now() - 54e4; });
    if (!DY[s]) return null; var o = group(DY[s], function (t) { var d = new Date(t); return k === "M" ? Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) : Math.floor(t / 864e5) * 864e5 - (d.getUTCDay() + 6) % 7 * 864e5; }), q = LQ[s], z = o[o.length - 1]; if (q && Date.now() - q.t < 6e4) { z.c = q.l; z.h = Math.max(z.h, q.l); z.l = Math.min(z.l, q.l); } return o;
  }

  /* ── 그리기 ── */
  function lines(s) { try { var a = JSON.parse(localStorage.getItem("xdraw:" + s)); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function keep(s, a) { try { localStorage.setItem("xdraw:" + s, JSON.stringify(a.slice(-30))); } catch (e) { X.toast("폰에 저장하지 못했어요"); } }
  function pen(n, s) {
    var b = document.createElement("button"), p = document.createElement("div"), msg = function () { p.querySelector(".xdm").textContent = !n.__d ? "" : n.__d.k === "h" ? "평행선: 가격 위치를 누르세요" : n.__d.a ? "두 번째 점을 누르세요" : "추세선: 첫 점을 누르세요"; p.querySelectorAll("[data-d]").forEach(function (x) { x.classList.toggle("on", !!n.__d && x.dataset.d === n.__d.k); }); }, sure = 0;
    b.type = "button"; b.className = "xdb"; b.textContent = "✏️ 그리기"; p.className = "xdp"; p.hidden = true; p.innerHTML = [["h", "─ 평행선"], ["t", "／ 추세선"], ["u", "↶ 하나 지우기"], ["x", "🗑 모두 지우기"], ["ok", "완료"]].map(function (z) { return '<button type="button" data-d="' + z[0] + '">' + z[1] + "</button>"; }).join("") + '<span class="xdm"></span>';
    b.addEventListener("click", function () { p.hidden = !p.hidden; b.classList.toggle("on", !p.hidden); n.__d = p.hidden ? null : { k: "h" }; msg(); draw(s); });
    p.addEventListener("click", function (e) { var k = (e.target.closest("[data-d]") || { dataset: {} }).dataset.d, A; if (!k) return; if (k === "h" || k === "t") n.__d = { k: k }; else if (k === "ok") { p.hidden = true; b.classList.remove("on"); n.__d = null; } else if (k === "u") { A = lines(s); A.pop(); keep(s, A); } else if (Date.now() - sure < 3e3) { sure = 0; keep(s, []); X.toast("선을 모두 지웠어요"); } else { sure = Date.now(); X.toast("한 번 더 누르면 모두 지워요"); } msg(); draw(s); });
    n.__pt = function (x, y) { var m = n.__m, D = n.__d, p0, t, w, A; if (!m || !D || x > m.W - m.R || y < m.T || y > m.PB) return; p0 = m.hi - (y - m.T) / (m.PB - m.T) * (m.hi - m.lo); w = m.N > 1 ? (m.vis[m.N - 1].t - m.vis[0].t) / (m.N - 1) : 6e4; t = m.vis[0].t + ((x - 2) / m.CW - .5) * w; A = lines(s); if (D.k === "h") A.push({ k: "h", p: p0 }); else if (!D.a) { D.a = [t, p0]; msg(); return draw(s); } else { A.push({ k: "t", a: D.a, b: [t, p0] }); D.a = null; } keep(s, A); msg(); draw(s); };
    n.append(b); n.insertBefore(p, n.firstChild);                                                                                    // 그리기 단추 바로 아래, 그림 위
  }

  /* ── 칸 하나 ── */
  function node(s) {
    var n = N[s], c, f, t, nm; if (n) return n; n = N[s] = document.createElement("div"); n.className = "xlc"; V[s] = { n: 60, off: 0, tf: 1 };
    n.innerHTML = '<canvas role="img" aria-label="' + X.esc(s) + ' 차트"></canvas><div class="lg"><span><b>▲</b> 엑스 알림</span><span>┄ 전날 종가</span><span>│ 장 바뀜</span><span style="color:#FF4D4F">■ 지금 값 · 봉 마감까지</span></div><div class="hint">옆으로 밀기 · 두 손가락 확대 · 두 번 누르면 처음 화면</div>'; c = n.querySelector("canvas"); pen(n, s); hand(c, n, s);
    f = document.createElement("button"); f.type = "button"; f.className = "fsb"; f.textContent = "⛶ 크게"; f.addEventListener("click", function () { big(n, s, !n.classList.contains("xlc-fs")); }); nm = document.createElement("div"); nm.className = "fsn"; nm.textContent = s;
    t = document.createElement("div"); t.className = "tfb"; t.innerHTML = [[1, "1분"], [5, "5분"], [15, "15분"], ["W", "주"], ["M", "월"]].map(function (z, i) { return '<button type="button" data-tf="' + z[0] + '"' + (i ? "" : ' class="on"') + ">" + z[1] + "</button>"; }).join("");
    t.addEventListener("click", function (e) { var b = e.target.closest("[data-tf]"); if (!b) return; V[s].tf = +b.dataset.tf || b.dataset.tf; V[s].off = 0; t.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); }); draw(s); });
    n.append(f, nm, t); n.addEventListener("click", function (e) { e.stopPropagation(); }); return n;
  }
  function big(n, s, on) { n.classList.toggle("xlc-fs", on); n.querySelector(".fsb").textContent = on ? "✕ 닫기" : "⛶ 크게"; document.documentElement.style.overflow = on ? "hidden" : ""; if (on) { document.body.appendChild(n); V[s].n = Math.max(V[s].n, 120); } else { n.remove(); place(); } draw(s); setTimeout(function () { draw(s); }, 120); }
  function hand(c, n, s) {
    var p = null, d = 0, v = null, tap = 0, len = function () { return n.__len || 60; }, wide = function (e) { return Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY) || 1; }, home = function () { V[s].n = 60; V[s].off = 0; draw(s); };
    c.addEventListener("touchstart", function (e) { v = { n: V[s].n, off: V[s].off }; if (e.touches.length === 2) { d = wide(e); p = null; return; } p = { x: e.touches[0].clientX, y: e.touches[0].clientY, k: null }; if (Date.now() - tap < 300 && !n.__d) home(); tap = Date.now(); }, { passive: true });
    c.addEventListener("touchmove", function (e) { var x, y; if (e.touches.length === 2 && d) { e.preventDefault(); V[s].n = Math.max(15, Math.min(len(), Math.round(v.n * d / wide(e)))); return draw(s); } if (!p) return; x = e.touches[0].clientX - p.x; y = e.touches[0].clientY - p.y; if (p.k === null && (Math.abs(x) > 8 || Math.abs(y) > 8)) p.k = Math.abs(x) > Math.abs(y); if (p.k) { e.preventDefault(); V[s].off = Math.max(0, Math.min(Math.max(0, len() - V[s].n), Math.round(v.off + x / ((c.clientWidth - 56) / V[s].n)))); draw(s); } }, { passive: false });
    c.addEventListener("touchend", function (e) { if (e.touches.length < 2) d = 0; if (!e.touches.length) p = null; }, { passive: true }); c.addEventListener("dblclick", function () { if (!n.__d) home(); }); c.addEventListener("click", function (e) { var r = c.getBoundingClientRect(); if (n.__d) n.__pt(e.clientX - r.left, e.clientY - r.top); });
  }

  var ZN = [[360, "애프터"], [600, "데이"], [1080, "프리"], [1410, "본장"]];
  function draw(s) {
    var n = N[s]; if (!n || !n.isConnected) return; var v = V[s], big_ = typeof v.tf === "string", src = big_ ? long(s, v.tf) : LB[s], c = n.querySelector("canvas"), W = c.clientWidth, H = c.clientHeight, b, g, dpr = window.devicePixelRatio || 1, i; if (!W || !H || !src || src.length < 2) return;
    b = big_ || v.tf === 1 ? src : group(src, function (t) { return Math.floor(t / (v.tf * 6e4)) * v.tf * 6e4; }); n.__len = b.length; if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); } g = c.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    var end = b.length - v.off, vis = b.slice(Math.max(0, end - v.n), end), M = vis.length, R = 56, T0 = 10, PB = Math.round(H * .72), VT = PB + 8, VB = H - 16, CW = (W - R - 4) / M, live = LQ[s] && !v.off ? LQ[s].l : 0, hi = 0, lo = 1 / 0, vm = 1; if (M < 2) return;
    vis.forEach(function (x) { hi = Math.max(hi, x.h); lo = Math.min(lo, x.l); vm = Math.max(vm, x.v); }); if (live) { hi = Math.max(hi, live); lo = Math.min(lo, live); } var pad = (hi - lo) * .06 || hi * .01; hi += pad; lo = Math.max(0, lo - pad);
    var Y = function (p) { return T0 + (hi - p) / (hi - lo) * (PB - T0); }, Q = function (i) { return 2 + (i + .5) * CW; }, xe = W - R, line = function (x1, y1, x2, y2, col, dash, w) { g.strokeStyle = col; g.lineWidth = w || 1; g.setLineDash(dash || []); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.setLineDash([]); g.lineWidth = 1; };
    n.__m = { vis: vis, N: M, CW: CW, T: T0, PB: PB, hi: hi, lo: lo, W: W, R: R }; g.font = "10px sans-serif"; g.textBaseline = "middle";
    for (i = 0; i <= 4; i++) { var p = lo + (hi - lo) * i / 4; line(0, Y(p), xe, Y(p), "#16243C"); g.fillStyle = "#8A9AB3"; g.fillText(fm(p), xe + 4, Y(p)); }
    g.textBaseline = "alphabetic"; for (i = 0; i < M; i += Math.max(1, Math.round(M / 5))) { var d = new Date(vis[i].t + (big_ ? 0 : 324e5)); g.fillText(v.tf === "M" ? String(d.getUTCFullYear()).slice(2) + "." + two(d.getUTCMonth() + 1) : big_ ? d.getUTCMonth() + 1 + "/" + d.getUTCDate() : two(d.getUTCHours()) + ":" + two(d.getUTCMinutes()), Math.max(0, Math.min(xe - 30, Q(i) - 12)), H - 3); }
    if (!big_ && src.pc > lo && src.pc < hi) line(0, Y(src.pc), xe, Y(src.pc), "#9AA3B2", [4, 3]);
    if (!big_) for (i = 1; i < M; i++) { var a = kmin(vis[i - 1].t), z = kmin(vis[i].t), nm = null; ZN.forEach(function (q) { if (a <= z ? a < q[0] && z >= q[0] : a < q[0] || z >= q[0]) nm = q[1]; }); if (nm == null) continue; var xx = Q(i) - CW / 2, tw = g.measureText(nm).width; line(xx, T0, xx, VB, "rgba(203,213,225,.45)"); g.fillStyle = "rgba(203,213,225,.8)"; g.fillText(nm, xx + 4 + tw > xe - 2 ? xx - 4 - tw : xx + 4, T0 + 9); }
    var bw = Math.max(1, CW * .7); vis.forEach(function (x, i) { var col = x.c >= x.o ? UP : DN, y1 = Y(Math.max(x.o, x.c)), y2 = Y(Math.min(x.o, x.c)), h = x.v / vm * (VB - VT); line(Q(i), Y(x.h), Q(i), Y(x.l), col); g.fillStyle = col; g.fillRect(Q(i) - bw / 2, y1, bw, Math.max(1, y2 - y1)); g.globalAlpha = .75; g.fillRect(Q(i) - bw / 2, VB - h, bw, Math.max(.5, h)); g.globalAlpha = 1; });
    var it = (S.items || []).filter(function (x) { return x.s === s; })[0]; if (!big_ && it) (it.a || []).forEach(function (a) { var t = a.t * 1e3, j = M - 1; if (t < vis[0].t || t >= vis[M - 1].t + 6e4 * v.tf) return; while (j > 0 && vis[j].t > t) j--; var y = Math.min(PB - 5, Y(vis[j].l) + 10); line(Q(j), T0, Q(j), VB, "rgba(52,211,153,.45)", [2, 3]); g.fillStyle = "#34D399"; g.beginPath(); g.moveTo(Q(j), y - 6); g.lineTo(Q(j) - 5, y + 3); g.lineTo(Q(j) + 5, y + 3); g.fill(); });
    var w = (vis[M - 1].t - vis[0].t) / (M - 1), TX = function (t) { return Q((t - vis[0].t) / w); }; g.save(); g.beginPath(); g.rect(0, T0, xe, PB - T0); g.clip();
    lines(s).forEach(function (d) { if (d.k === "h") { line(0, Y(d.p), xe, Y(d.p), "#22D3EE", null, 1.6); g.fillStyle = "#22D3EE"; g.textBaseline = "bottom"; g.fillText(fm(d.p), 4, Y(d.p) - 2); } else if (d.k === "t" && d.a[0] !== d.b[0]) { var x1 = TX(d.a[0]), y1 = Y(d.a[1]), x2 = TX(d.b[0]), y2 = Y(d.b[1]); line(x1, y1, xe, y1 + (y2 - y1) / (x2 - x1) * (xe - x1), "#F472B6", null, 1.6); g.fillStyle = "#F472B6"; [[x1, y1], [x2, y2]].forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], 3, 0, 7); g.fill(); }); } });
    if (n.__d && n.__d.a) { g.fillStyle = "#F472B6"; g.beginPath(); g.arc(TX(n.__d.a[0]), Y(n.__d.a[1]), 4, 0, 7); g.fill(); } g.restore();
    var lp = live || vis[M - 1].c; if (!v.off) { line(0, Y(lp), xe, Y(lp), "rgba(255,77,79,.7)", [3, 3]); var y0 = Math.max(T0 + 10, Math.min(PB - 10, Y(lp))), left = v.tf * 60 - Math.floor(Date.now() / 1e3) % (v.tf * 60); g.fillStyle = "#E5484D"; g.fillRect(xe + 1, y0 - 13, R - 2, 26); g.fillStyle = "#fff"; g.textBaseline = "middle"; g.font = "bold 10.5px sans-serif"; g.fillText(fm(lp), xe + 4, y0 - 5); g.font = "10px sans-serif"; if (!big_) g.fillText(two(Math.floor(left / 60)) + ":" + two(left % 60), xe + 4, y0 + 7); }
    g.fillStyle = "#8A9AB3"; g.font = "10px sans-serif"; g.textBaseline = "alphabetic"; g.fillText("거래량", xe + 4, VB);                                                // 이 글자를 쓰는 순간 sa.js가 VWAP, RSI, 지표, 표시, 튜터 선을 덧그림
  }

  /* 🎯 타점: 베타에서는 이 판이 말한 값과 베타 장부의 타점을 그림 (메인의 타점 셈 대신) */
  var COL = { ready: "#A9B5C9", buy: "#F5C451", half: "#FF6B6B", all: "#FF6B6B", stop: "#6CA6FF", time: "#C9D3E3", me: "#fff", skip: "#8C9BB4" }, P0 = window.__bxPick.draw, ON = window.__bxPick.on;
  window.__bxPick.draw = function (g, s, q) { var on = ON.pt, r; ON.pt = 0; try { r = P0.apply(this, arguments); } finally { ON.pt = on; } if (on) try { spots(g, s, q); } catch (e) { window.__bxPickErr = e.message; } return r; };
  /* 그 판의 규칙이 하는 한마디 (대장판은 guide.js가 말함) */
  window.__bxCall = function (s) { var pl = (N[s] || {}).__pl; return pl && X.boardCall ? X.boardCall(pl, s) : null; };
  window.__bxSaid = function (s) { X.said(s); };
  function spots(g, s, q) {
    var pl = (N[s] || {}).__pl, r = pl && X.boardRun ? X.boardRun(pl, s) : T.by[s], t = r && r.play, xe = q.W - q.R, L, BX = []; if (!r) return;
    L = r.lines || (t && t.open ? [[t.e, "#34D399", "산 값(가상)"], [t.stop, "#66A0FF", "손절"]].concat(t.re ? [[t.tp2, "#FF5F61", "다 팔기"]] : [[t.tp1, "#FF5F61", "1차"], [t.tp2, "#FF5F61", "2차"]]) : r.k && r.k.dep > .33 ? [[r.st.L, "#34D399", "바닥"]] : []); g.save(); g.globalAlpha = 1;
    if (window.BXOW && window.BXOW.get(s)) L = [];                                                                                      // 진짜로 산 종목은 튜터의 산 값·손절·팔 값 선만
    L.forEach(function (l) { if (!(l[0] > q.lo && l[0] < q.hi)) return; var y = q.Y(l[0]); g.strokeStyle = l[1]; g.lineWidth = 1.5; g.setLineDash([6, 3]); g.beginPath(); g.moveTo(0, y); g.lineTo(xe, y); g.stroke(); g.setLineDash([]); q.tag(y, l[2] + " " + fm(l[0]), l[1]); });
    g.font = "bold 11px sans-serif"; g.textBaseline = "middle"; X.marks(r).forEach(function (c) {
      var t = E.at(r.d, c.m), j = q.N - 1, y, tx, w, up = c.k !== "buy" && c.k !== "ready", bx, by, k, x; if (t < q.vis[0].t || t > q.vis[j].t + q.dtb) return; while (j > 0 && q.vis[j].t > t) j--; x = q.X(j); y = q.Y(Math.max(q.lo, Math.min(q.hi, c.px))); tx = (c.own ? "내 " : "") + c.name; w = g.measureText(tx).width + 12; bx = Math.max(2, Math.min(xe - w - 2, x - w / 2)); by = up ? y - 30 : y + 16;
      for (k = 0; k < 8 && BX.some(function (z) { return Math.abs(z[1] - by) < 20 && bx < z[0] + z[2] + 2 && z[0] < bx + w + 2; }); k++) by += up ? -20 : 20; by = Math.max(q.T, Math.min(q.PB - 18, by)); BX.push([bx, by, w]); g.strokeStyle = g.fillStyle = COL[c.k] || "#fff"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, up ? by + 18 : by); g.stroke(); g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); g.fillRect(bx, by, w, 18); g.fillStyle = "#0B1628"; g.fillText(tx, bx + 6, by + 9.5);
    }); g.restore();
  }

  /* ── 펼친 종목 칸에 붙이기 ── 화면을 다시 그려도 같은 칸을 옮겨 붙여서 확대와 그리던 것이 안 풀림 */
  function place() {
    if (X.demo.on || !S.live || !window.XRN) return; document.querySelectorAll("#main .row[data-s]>.det").forEach(function (d) {
      var s = d.parentNode.dataset.s, n, o = d.querySelector("svg[data-ch]"); if (!/^[A-Z.]{1,8}$/.test(s)) return; n = node(s); n.__pl = o ? o.dataset.pl || "" : ""; load(s); if (n.classList.contains("xlc-fs")) return; if (!LB[s] || LB[s].length < 2) return;
      d.classList.toggle("said", !!n.__pl && !X.mine().some(function (z) { return !z.done && z.s === s; })); if (n.parentNode !== d) { if (o) d.insertBefore(n, o); else d.insertBefore(n, d.firstChild); } if (o && o.style.display !== "none") o.style.display = "none"; draw(s);
    }); var f = document.querySelector(".xlc.xlc-fs"); if (f) draw(f.querySelector(".fsn").textContent);
  }
  /* 화면이 튀지 않게: 저절로 다시 그릴 때는 손을 대고 있거나 밀리는 중이면 멈출 때까지 미루고(4초까지), 그린 뒤에는 보던 종목을 같은 자리에 둠 */
  var hot = 0, down = 0, wait = 0, since = 0, D0 = X.draw; addEventListener("touchstart", function () { down = 1; hot = Date.now(); }, { passive: true, capture: true }); ["touchend", "touchcancel"].forEach(function (k) { addEventListener(k, function (e) { down = e.touches && e.touches.length ? 1 : 0; hot = Date.now(); }, { passive: true, capture: true }); }); addEventListener("scroll", function () { hot = Date.now(); }, { passive: true });
  function spot() { var L = [].slice.call(document.querySelectorAll("#main .row[data-s]")), o = L.filter(function (n) { var r = n.getBoundingClientRect(); return r.bottom > 110 && r.top < innerHeight; }), n = o.filter(function (n) { return n.dataset.s === X.open; })[0] || o[0]; if (!n) return null; var c = n.querySelector(".xlc") || n; return { s: n.dataset.s, c: c !== n, y: c.getBoundingClientRect().top }; }
  X.draw = function (soft) {
    if (soft && !X.demo.on && (down || Date.now() - hot < 600)) { if (!since) since = Date.now(); if (Date.now() - since < 4e3) { if (!wait) wait = setTimeout(function () { wait = 0; X.draw(true); }, 300); return; } } since = 0;
    var p = soft ? spot() : null, r = D0.apply(this, arguments), n, d; try { place(); if (p && scrollY > 0) { n = document.querySelector('#main .row[data-s="' + p.s + '"]'); if (n && p.c) n = n.querySelector(".xlc") || n; d = n ? n.getBoundingClientRect().top - p.y : 0; if (Math.abs(d) > 1) scrollBy(0, d); } } catch (e) { window.__xcErr = e.message; } return r;
  }; setInterval(place, 1e3); addEventListener("resize", function () { Object.keys(N).forEach(draw); });
  /* 크게 본 채로 아래 메뉴를 누르면 먼저 닫음 */
  document.addEventListener("click", function (e) { var f = e.target.closest && e.target.closest("#nav button,#bxnav button") && document.querySelector(".xlc.xlc-fs .fsb"); if (f) f.click(); }, true);
  window.__xc = { bars: LB, draw: draw, node: N, view: V };
})();
