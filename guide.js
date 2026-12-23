/* 👩‍🏫 차트 튜터 (아이 12/23, 버터 "그래프를 눌렀을 때 … 모든 타점들이 이 종목을 들고 있을 경우를 대비해서 가이드를 줘야 된다" · "아주 빠삭한 가정 교사가 옆에 붙어 있으면서" · "만두보다 빨랐으면")
   목록에 뜬 어떤 종목이든 차트를 열면 그 아래에서 말함. 안 들고 있으면 살 자리 규칙(pick.js)이 하는 말, 들고 있으면 손절·절반 팔 값과 지금 할 일
   지지·저항은 marks.js의 셈을 끝난 5분봉에. 손절 = 처음 잡은 지지 아래 1%에서 1분봉이 끝나면, 절반 = 저항. 시험: butter-team 연구/차트_튜터
   현재가는 열어 둔 차트만 2초마다. 산 값은 한투 보유 또는 직접 넣은 값(이 폰에만 저장). 보기만: 주문·소리·텔레그램·봇은 안 건드림 */
(function (root) {
  "use strict";
  function fm(p) { return !(p > 0) ? "-" : p >= 1 ? "$" + p.toFixed(2) : "$" + p.toFixed(4); }
  function pc(v) { return (v >= 0 ? "+" : "−") + Math.abs(v * 100).toFixed(1) + "%"; }
  /* 지지·저항에서 손절 값 */
  function stopOf(M, px) { return px > 0 ? Math.max(M && M.sup ? M.sup.l * .99 : 0, px * .9) : 0; }
  /* 절반 팔 값: 저항. 너무 멀면 튜터를 켠 때 값의 +20% */
  function halfOf(M, p0) { return Math.min(M && M.res ? M.res.l : 1 / 0, p0 > 0 ? p0 * 1.2 : 1 / 0); }
  /* 들고 있을 때 할 말. o = {px 지금 값, avg 산 값, stop 정해 둔 손절, out 깨진 시각 글자, M 지지·저항, left 이 1분봉이 끝날 때까지 초} */
  function hold(o) {
    var M = o.M, p = o.px, g = p / o.avg - 1, r = halfOf(M, o.p0), wall = !!(M && M.res && M.res.l <= r), up = r / p - 1, dn = o.stop ? o.stop / p - 1 : 0, ns = M && M.sup ? M.sup.l * .99 : 0, k, a, b, nx = "";
    if (o.out) { k = "out"; a = "나와요. 이 판은 끝났어요"; b = o.out + "에 " + fm(o.stop) + "이 깨진 채로 봉이 끝났어요"; nx = p < o.stop ? "미련 두지 말고 현금 들고 다음 바닥을 봐요. 20분 넘게 버티고 돌아서면 바로 말할게요" : "지금은 다시 위예요. 안 팔았으면 손절을 새로 잡고 다시 붙어요"; }
    else if (p <= o.stop) { k = "warn"; a = "깨졌어요. 팔 준비해요"; b = "이 봉이 " + fm(o.stop) + " 아래로 끝나면 다 던져요"; nx = "봉 끝까지 " + o.left + "초"; }
    else if (p >= r) { k = "half"; a = g > 0 ? "여기서 절반 챙겨요" : "줄일 기회예요"; b = g > 0 ? (wall ? fm(r) + "부터 파는 사람이 몰리는 자리예요. " : "20% 올랐어요. ") + "나머지는 " + fm(o.stop) + "까지 태워요" : "본전 기다리다 다시 밀리는 자리예요. 절반은 여기서 덜어요"; }
    else if (dn > -.02) { k = "low"; a = "손가락 올려 둬요"; b = fm(o.stop) + "까지 " + pc(dn) + "예요. 깨지면 미련 없이 나와요"; nx = "여기서 더 사는 건 안 해요. 지키는지부터 봐요"; }
    else if (up < .02) { k = "near"; a = "남들보다 먼저 준비해요"; b = fm(r) + "까지 " + pc(up) + "예요. 절반 주문을 미리 걸어 둬요"; }
    else { k = "keep"; a = g > 0 ? "잘 들고 있어요. 더 태워요" : "아직 안 틀렸어요. 버텨요"; b = fm(o.stop) + " 안 깨지면 흔들기로 봐요"; nx = fm(r) + "에 오면 절반 챙겨요"; }
    return { k: k, a: a, b: b, nx: nx, g: g, stop: o.stop, dn: dn, res: r, up: up, raise: !o.out && ns > o.stop * 1.03 && ns < p ? ns : 0 };
  }
  /* 판세 한 줄: 흐름과 가장 최근에 바뀐 것 */
  function scene(M, H, hm) {
    if (!M) return "봉이 더 쌓이면 판세를 말할게요"; var L = [];
    M.T.forEach(function (t) { L.push([t.i, fm(t.p) + (t.up ? "을 넘으며 위로 꺾였어요" : " 아래로 꺾였어요")]); });
    M.P.forEach(function (p) { if (p.up) L.push([p.ci, (p.k === "h" ? "고점이 " : "저점이 ") + (p.up > 0 ? "높아졌어요 " : "낮아졌어요 ") + fm(p.p)]); });
    L.sort(function (a, b) { return b[0] - a[0]; });
    return (M.fl > 0 ? "높아지는 흐름이에요" : M.fl < 0 ? "낮아지는 흐름이에요" : "흐름이 뚜렷하지 않아요") + (L.length && H[L[0][0]] ? ". " + hm(H[L[0][0]].t + 3e5) + " " + L[0][1] : "");
  }
  /* 다시 들어갈 자리 (버터 12/23 "한번 들어갔던 종목은 다시 들어가지 않는다는 거는 말이 안 되는 거야 … 하루에 몇 번이나 바닥에 꽂힐 수도")
     전날보다 30% 넘게 오른 뒤 고점에서 30% 넘게 빠지고, 바닥을 20~90분 지키고, 돌아서는 봉. 한 번이 끝나면(+20% 또는 −10%) 그 뒤에서 다시 찾음. 몇 번이든
     A = 끝난 1분봉 [분, 시, 고, 저, 종]. 돌려줌: R = 오늘 나온 자리들, 그리고 지금 어디까지 왔는지 */
  var RR = { run: .3, drop: .3, off: .25, near: .15, h0: 20, h1: 90, tp: .2, sl: .1, late: 5 };
  function rounds(A, pc0, from, to) {
    var H = 0, L = 1 / 0, Lm = 0, R = [], cur = null, i, b, z, c;
    for (i = 0; i < A.length; i++) {
      b = A[i]; z = A[i - 1];
      if (cur) {
        if (cur.e === 0) { if (b[0] - cur.m > 15) { R.pop(); cur = null; } else { cur.e = b[1]; cur.m1 = b[0]; cur.i = i; } }
        if (cur && b[3] <= cur.e * (1 - RR.sl)) { cur.ret = i === cur.i ? -RR.sl : Math.min(-RR.sl, b[1] / cur.e - 1); cur.m2 = b[0]; cur = null; }
        else if (cur && i > cur.i && b[2] >= cur.e * (1 + RR.tp)) { cur.ret = RR.tp; cur.m2 = b[0]; cur = null; }
        c = 1;
      } else c = 0;
      if (b[2] > H) { H = b[2]; L = 1 / 0; } if (b[3] < L) { L = b[3]; Lm = b[0]; }
      if (cur || c || !z || b[0] < from || b[0] >= to || !(pc0 > 0) || H < pc0 * (1 + RR.run) || L > H * (1 - RR.drop)) continue;
      if (b[0] - Lm < RR.h0 || b[0] - Lm >= RR.h1 || !(b[4] > b[1] && b[4] > z[2]) || b[4] > H * (1 - RR.off) || b[4] > L * (1 + RR.near) || b[4] < .05) continue;
      cur = { m: b[0], c: b[4], L: L, H: H, e: 0, i: -1, n: R.length + 1 }; R.push(cur);
    }
    b = A[A.length - 1]; return { R: R, open: cur, H: H, L: L, Lm: Lm, last: b ? b[4] : 0, m: b ? b[0] : 0, run: pc0 > 0 ? H / pc0 - 1 : 0, dep: H > 0 && L < 1 / 0 ? 1 - L / H : 0 };
  }
  var X = { rounds: rounds, RR: RR, hold: hold, scene: scene, stopOf: stopOf, halfOf: halfOf, fm: fm, pc: pc }; root.BXGD = X; if (typeof module !== "undefined" && module.exports) module.exports = X;
})(typeof window !== "undefined" ? window : globalThis);

(function () {
  "use strict";
  if (typeof document === "undefined" || !window.BXMK || !window.__bxPick || window.__bxGuide) return;
  var G = BXGD, fm = G.fm, pc = G.pc, KEY = "bx:guide", Q = {}, LV = {}, MN = {}, TAB = {}, OPEN = {}, AG = {}, at = 0, busy = 0, ST = {};
  try { ST = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  function save() { try { var c = Date.now() - 7 * 864e5; Object.keys(ST).forEach(function (s) { if (!(ST[s].t > c)) delete ST[s]; }); localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
  function hm(t) { var d = new Date(t + 324e5); return String(d.getUTCHours()).padStart(2, "0") + ":" + String(d.getUTCMinutes()).padStart(2, "0"); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function sym(n) { var s = ((n.querySelector(".fsn") || {}).textContent || "").trim(), r = n.closest("[data-s]"); return s || (r ? r.dataset.s : ""); }
  function bars(s) { return ((window.__lcBars && window.__lcBars(s)) || []).filter(function (b) { return b.v || b.o !== b.h || b.h !== b.l || b.l !== b.c; }); }
  /* 끝난 5분봉으로만. 5분에 한 번 다시 셈 */
  function lev(s) {
    var B = bars(s), now = Date.now(); if (!B.length) return null; var k = Math.floor(now / 3e5) + "|" + Math.floor(B.length / 5) + "|" + B[0].t; if (LV[s] && LV[s].k === k) return LV[s];
    var H = [], c = null; B.forEach(function (b) { var t = Math.floor(b.t / 3e5) * 3e5; if (t + 3e5 > now) return; if (!c || c.t !== t) { c = { t: t, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v || 0 }; H.push(c); } else { c.h = Math.max(c.h, b.h); c.l = Math.min(c.l, b.l); c.c = b.c; c.v += b.v || 0; } });
    H = H.slice(-160); return LV[s] = { k: k, H: H, M: BXMK.calc(H) };
  }
  /* 오늘 나온 자리. 거래일 = 데이장 끝(동부 04:00)부터. 전날 종가는 레이더, 없으면 차트 자료 */
  function again(s) {
    var E = window.BXE, B = window.__lcBars && window.__lcBars(s), n = Date.now(), z = E && E.zone(n); if (!B || !B.length || !z || z.k !== "reg" && z.k !== "pre") return null; var k = Math.floor(n / 6e4) + "|" + B.length; if (AG[s] && AG[s].k === k) return AG[s].v;
    var it = ((window.__xD && window.__xD.items) || []).filter(function (x) { return x.s === s; })[0], pc0 = it && it.pc > 0 ? +it.pc : +B.pc || 0, A = E.bars(bars(s).filter(function (b) { return b.t + 6e4 <= n; }), z.day), v = A.length > 20 && pc0 > 0 ? G.rounds(A, pc0, z.k === "reg" ? 570 : 240, z.k === "reg" ? E.close(z.day) - 30 : 570) : null; if (v) { v.k = z.k; v.day = z.day; v.now = E.et(n).m; }
    AG[s] = { k: k, v: v }; return v;
  }
  /* 다시 들어갈 자리를 말로. 자리가 나온 지 5분 안이고 그 값에서 3% 안일 때만 '지금' */
  function reSay(s, px) {
    var v = again(s), E = window.BXE; if (!v) return null; var r = v.R[v.R.length - 1], t = function (m) { return E.hm(E.at(v.day, m)); }, n = v.R.length, held_ = v.now - v.Lm;
    var past = n ? "오늘 " + n + "번 나왔어요: " + v.R.slice(-3).map(function (q) { return t(q.m) + " " + fm(q.e || q.c) + (q.ret == null ? " 진행 중" : q.ret > 0 ? " +20%" : " 손절"); }).join(", ") : "";
    if (r && r.ret == null && v.now - r.m <= G.RR.late + 1 && px <= r.c * 1.03 && px > r.L) return { on: 1, a: (n > 1 ? n + "번째 " : "") + "기회예요. 받을 만해요 " + fm(px), b: "바닥 " + fm(r.L) + "를 " + "지키다 돌아섰어요. 사면 손절 " + fm(px * .9) + ", 팔 값 " + fm(px * 1.2), nx: v.k === "pre" ? "프리장에서는 이런 자리가 평균 본전이었어요. 적게만 봐요" : "대장이면 27밤 " + (n > 1 ? "120번 중 57%" : "222번 중 47%") + " 이겼어요. 두 번에 한 번은 지는 자리라 금액은 똑같이, 진 돈 찾겠다고 키우지 않아요", past: past };
    var pt = window.__bxPick.points(s); if (pt && (pt.sig || pt.t && pt.t.open)) return null;                     // 살 자리 규칙이 지금 말하는 것이 있으면 그 말이 먼저
    if (v.run < G.RR.run) return { a: "아직 판이 안 열렸어요", b: "오늘 최고 " + pc(v.run) + "예요. +30%는 넘겨야 눌림을 노려요", nx: "먼저 들어가 기다릴 까닭이 없어요", past: past };
    if (v.dep < G.RR.drop) return { a: "쫓지 않아요. 떨어질 때 받아요", b: "고점 " + fm(v.H) + "에서 30% 빠진 " + fm(v.H * (1 - G.RR.drop)) + "부터가 우리 자리예요", nx: "지금 사면 남이 파는 물량을 받아 주는 거예요", past: past };
    return { a: held_ < G.RR.h0 ? "바닥 " + fm(v.L) + "를 " + Math.max(0, held_) + "분 지켰어요" : held_ < G.RR.h1 ? "바닥을 " + held_ + "분 지켰어요. 돌아서는 봉을 기다려요" : "바닥을 지킨 지 오래돼서 힘이 약해요", b: held_ < G.RR.h0 ? "20분을 넘기고 돌아서면 " + (n + 1) + "번째 자리예요" : px > v.L * (1 + G.RR.near) ? "지금은 바닥에서 멀어요. " + fm(v.L * (1 + G.RR.near)) + " 아래로 와야 봐요" : "새 바닥이 나오면 처음부터 다시 세요", nx: "", past: past };
  }
  function price(s) { var B = bars(s), b = B[B.length - 1], q = Q[s]; return q && Date.now() - q.t < 2e4 ? q.p : b ? b.c : 0; }
  function held(s) { var i = ((window.__xD && window.__xD.items) || []).filter(function (x) { return x.s === s; })[0]; return i && i.hold && i.hold.avg > 0 ? +i.hold.avg : 0; }
  /* 내가 적은 보유(own.js)와 같은 기록을 씀. 거기서 팔았다고 적으면 여기서도 끝 */
  function mine(s) { return window.BXOW ? BXOW.avg(s) : 0; }
  function avgOf(s) { return held(s) || mine(s) || (ST[s] && !ST[s].own && ST[s].avg) || 0; }
  function state(s, avg, px) {
    var o = ST[s], L = lev(s), n = Date.now(), v; if (!o || o.avg !== avg) { o = ST[s] = { avg: avg, t: n, stop: 0, out: 0, p0: px, log: [], own: mine(s) > 0 ? 1 : 0 }; save(); }
    if (!o.stop && L && (v = G.stopOf(L.M, px)) > 0 && v < px) { o.stop = v; o.p0 = px; o.t0 = n; save(); }
    /* 1분봉이 손절 값 아래에서 끝났나: 차트의 봉, 봉이 없는 때는 여기서 본 마지막 값 */
    if (o.stop && !o.out) { bars(s).some(function (b) { if (b.t >= o.t0 && b.t + 6e4 <= n && b.c <= o.stop) { o.out = b.t + 6e4; return true; } return false; }); var m = MN[s]; if (!o.out && m && m.end && m.end.t >= o.t0 && m.end.p <= o.stop) o.out = m.end.t + 6e4; if (o.out) save(); }
    return o;
  }
  function say(s) {
    var avg = avgOf(s), px = price(s), L = lev(s), n = Date.now(); if (!(avg > 0) || !(px > 0)) return null;
    var o = state(s, avg, px), c = G.hold({ px: px, avg: avg, stop: o.stop, p0: o.p0, out: o.out ? hm(o.out) : "", M: L && L.M, left: 60 - Math.floor(n / 1e3) % 60 }), z = o.log[o.log.length - 1];
    if (!z || z[1] !== c.a) { o.log = o.log.concat([[n, c.a]]).slice(-6); save(); } c.o = o; c.px = px; return c;
  }
  var css = document.createElement("style");
  css.textContent = ".bx-gd{margin:8px 0 4px;background:#13233D;border:1px solid #2B3D5C;border-radius:12px;padding:10px 12px;font:14px/1.45 -apple-system,'Noto Sans KR',Roboto,sans-serif;color:#E8EEF8}.bx-gd .tb{display:flex;gap:6px;margin-bottom:8px}.bx-gd button{min-height:44px;border:1px solid #3B4C69;background:#0B1628;color:#C9D3E3;border-radius:10px;padding:0 10px;font:700 13px/1.2 inherit;font-family:inherit}.bx-gd .tb button{flex:1}.bx-gd .tb button.on{border-color:#F5C451;color:#F5C451}" +
    ".bx-gd .a{display:block;font-size:17px}.bx-gd .a.out,.bx-gd .a.warn,.bx-gd .a.low{color:#6CA6FF}.bx-gd .a.go{color:#F5C451}.bx-gd .a.half,.bx-gd .a.near{color:#FF6B6B}.bx-gd p{margin:2px 0 0;color:#C9D3E3}.bx-gd .kv{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin:8px 0}.bx-gd .kv div{background:#0B1628;border-radius:9px;padding:6px 8px;min-width:0}.bx-gd small{display:block;font-size:12px;color:#A9B5C9}.bx-gd .kv b{font-size:14px;font-variant-numeric:tabular-nums;white-space:nowrap}" +
    ".bx-gd .in{display:flex;gap:6px;margin-top:8px}.bx-gd input{flex:1;min-width:0;height:44px;border-radius:10px;border:1px solid #3B4C69;background:#0B1628;color:#fff;font-size:16px;padding:0 10px}.bx-gd .bt{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}.bx-gd .pk b,.bx-gd .pk small{display:block}.bx-gd .pk small{color:#C9D3E3;font-size:14px}.bx-gd .pk b{font-size:17px}.bx-gd .sc{margin-top:6px;font-size:13px;color:#A9B5C9}" +
    ".xlc-fs .bx-gd{margin:3px 0;padding:6px 10px;max-height:46vh;overflow-y:auto;flex:none}.xlc-fs .bx-gd:not(.op) .more{display:none}.xlc-fs .bx-gd .tp{display:flex;align-items:center;gap:8px}.xlc-fs .bx-gd .tp>div{flex:1;min-width:0}.xlc-fs .bx-gd .a,.xlc-fs .bx-gd .pk b{font-size:15px}.xlc-fs .bx-gd:not(.op) p,.xlc-fs .bx-gd:not(.op) .pk small{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.xlc-fs .bx-gd:not(.op) .pk small~small{display:none}.bx-gd .mo{display:none}.xlc-fs .bx-gd .mo{display:block;flex:none}";
  document.head.appendChild(css);
  function box(t, v, sub) { return "<div><small>" + t + "</small><b>" + v + "</b><small>" + sub + "</small></div>"; }
  function html(s) {
    var avg = avgOf(s), my = held(s), tab = TAB[s] || (avg ? "h" : "n"), L = lev(s), M = L && L.M, px = price(s), top, more = "", c = null;
    if (tab === "h" && avg) {
      c = say(s); if (!c) return "";
      top = '<b class="a ' + c.k + '">' + c.a + "</b><p>" + c.b + "</p>";
      var rh = c.o.out ? reSay(s, c.px) : null; more = (c.nx ? "<p>" + c.nx + "</p>" : "") + (rh ? '<p><b>다시 들어간다면</b> ' + rh.a + ". " + rh.b + "</p>" : "") + '<div class="kv">' + box("산 값", fm(avg), pc(c.g)) + box("손절", fm(c.stop), c.stop ? pc(c.dn) : "기다려요") + box("절반 팔기", fm(c.res), c.up > 0 ? pc(c.up) : "지금") + "</div>" +
        (c.o.log.length > 1 ? '<p class="sc">' + c.o.log.slice(-3).map(function (z) { return hm(z[0]) + " " + z[1]; }).join(" → ") + "</p>" : "") +
        '<div class="bt">' + (c.raise ? '<button type="button" data-g="raise">손절을 ' + fm(c.raise) + "로 올리기</button>" : "") + (c.o.out ? '<button type="button" data-g="new">손절 새로 잡기</button>' : "") + (my ? "" : '<button type="button" data-g="sold">다 팔았어요</button>') + "</div>";
    } else if (tab === "h") {
      top = '<b class="a">얼마에 샀어요?</b><p>산 값을 넣으면 손절과 팔 값을 이어서 말할게요</p>'; more = '<div class="in"><input inputmode="decimal" aria-label="산 값" placeholder="' + (px ? px.toFixed(px < 1 ? 4 : 2) : "산 값") + '"><button type="button" data-g="buy">시작</button></div>';
    } else {
      var re = reSay(s, px); top = re ? '<b class="a' + (re.on ? " go" : "") + '">' + re.a + "</b><p>" + re.b + "</p>" : '<div class="pk">' + window.__bxPick.status(s) + "</div>"; var sp = M && M.sup, rs = M && M.res;
      more = (re && re.nx ? "<p>" + re.nx + "</p>" : "") + (re && re.past ? '<p class="sc">' + re.past + "</p>" : "") + '<div class="kv">' + box("지금", fm(px), sp && rs && px > 0 ? "둘 사이" : "") + box("큰 지지", sp ? fm(sp.h) : "안 보임", sp && px > 0 ? pc(sp.h / px - 1) : "") + box("큰 저항", rs ? fm(rs.l) : "안 보임", rs && px > 0 ? pc(rs.l / px - 1) : "") + "</div><p>지지에 닿았다고 바로 사지 않아요. 20분 넘게 지키고 돌아설 때만 봐요</p>";
    }
    more += '<p class="sc">판세 · ' + G.scene(M, L ? L.H : [], hm) + "</p>" + (tab === "h" && avg ? '<p class="sc">손절은 더 벌려는 게 아니라 크게 안 다치려는 값이에요. 27밤에서 나쁜 열에 하나가 본장 −12%에서 −11%, 프리 −28%에서 −12%로 줄었어요</p>' : "");
    return '<div class="tp"><div>' + top + '</div><button type="button" class="mo" data-g="mo">' + (OPEN[s] ? "접기" : "더 보기") + '</button></div><div class="more">' + more + '<div class="tb" style="margin:10px 0 0"><button type="button" data-g="n" class="' + (tab === "n" ? "on" : "") + '">안 들고 있어요</button><button type="button" data-g="h" class="' + (tab === "h" ? "on" : "") + '">들고 있어요</button></div></div>';
  }
  function act(n, s, k) {
    if (k === "n" || k === "h") TAB[s] = k; if (k === "mo") OPEN[s] = !OPEN[s];
    if (k === "buy") { var v = parseFloat(((n.querySelector("input") || {}).value || "").replace(/[^0-9.]/g, "")), p = price(s); if (!(v > 0) || p > 0 && (v > p * 20 || v < p / 20)) { var w = n.querySelector("p"); if (w) w.textContent = "산 값을 숫자로 다시 넣어 주세요"; return; } ST[s] = null; delete ST[s]; if (window.BXOW && BXOW.buy(s, v)) v = mine(s) || v; ST[s] = { avg: v, t: Date.now(), stop: 0, out: 0, log: [], own: window.BXOW ? 1 : 0 }; save(); if (document.activeElement) document.activeElement.blur(); }
    if (k === "sold") { if (mine(s)) BXOW.sell(s, price(s)); delete ST[s]; TAB[s] = "n"; save(); }
    if (k === "new" && ST[s]) { ST[s].stop = 0; ST[s].out = 0; save(); }
    if (k === "raise" && ST[s]) { var c = say(s); if (c && c.raise) { ST[s].stop = c.raise; ST[s].t0 = Date.now(); save(); } }
    n.__h = ""; tick(); dispatchEvent(new Event("resize"));
  }
  function charts() { return [].filter.call(document.querySelectorAll(".xlc"), function (n) { return n.offsetWidth && n.querySelector(".bx-in") && sym(n); }); }
  function tick() {
    if (document.hidden) return; var L = charts(); poll(L.map(sym));
    L.forEach(function (n) {
      var s = sym(n), g = n.querySelector(".bx-gd"); if (!bars(s).length) return;
      if (!g) { g = document.createElement("div"); g.className = "bx-gd"; g.setAttribute("role", "region"); g.setAttribute("aria-label", s + " 튜터"); g.addEventListener("click", function (e) { e.stopPropagation(); var b = e.target.closest("[data-g]"); if (b) { e.preventDefault(); act(g, sym(n), b.dataset.g); } }); ["touchstart", "touchmove", "pointerdown", "wheel"].forEach(function (k) { g.addEventListener(k, function (e) { e.stopPropagation(); }, { passive: true }); }); n.insertBefore(g, n.querySelector(".bx-mks") || n.querySelector(".lg")); }
      if (g.contains(document.activeElement) && document.activeElement.tagName === "INPUT") return; g.classList.toggle("op", !!OPEN[s]); var h = html(s); if (h && g.__h !== h) { g.innerHTML = h; g.__h = h; }
    });
  }
  /* 열어 둔 차트의 현재가만 2초마다 */
  function poll(L) {
    var n = Date.now(), A = window.BXAC; if (!L.length || !A || !A.ask || n - at < 2e3 || busy && n - at < 1e4) return; at = n; busy = 1;
    var reg = !!window.BXLD && BXLD.night(n).k === "reg";
    A.ask("req", ["https://api.robinhood.com/marketdata/quotes/?bounds=24_5&symbols=" + L.filter(function (s, i) { return L.indexOf(s) === i; }).slice(0, 10).join(",")], function (d) {
      busy = 0; ((d && d.results) || []).forEach(function (q) { var p = q && q.symbol ? (reg ? +q.last_trade_price : +q.last_non_reg_trade_price || +q.last_extended_hours_trade_price || +q.last_trade_price) : 0, t = Date.now(), k = Math.floor(t / 6e4) * 6e4, m; if (!(p > 0)) return; m = MN[q.symbol]; if (!m || m.t !== k) m = MN[q.symbol] = { t: k, p: p, end: m ? { t: m.t, p: m.p } : null }; m.p = p; Q[q.symbol] = { p: p, t: t }; });
    });
  }
  /* 차트에도 산 값, 손절, 절반 팔기를 그음 */
  var P0 = window.__bxPick.draw; window.__bxPick.draw = function (g, s, q) {
    var r = P0.apply(this, arguments); try {
      var avg = avgOf(s), o = ST[s]; if (avg > 0 && TAB[s] !== "n" && o) { var L = lev(s), M = L && L.M; g.save(); [[avg, "산 값", "#F5C451"], [o.stop, "손절", "#6CA6FF"], [G.halfOf(M, o.p0), "절반 팔기", "#FF6B6B"]].forEach(function (z) { if (!(z[0] > q.lo && z[0] < q.hi)) return; var y = q.Y(z[0]); g.strokeStyle = z[2]; g.lineWidth = 1.6; g.setLineDash([6, 3]); g.beginPath(); g.moveTo(0, y); g.lineTo(q.W - q.R, y); g.stroke(); q.tag(y, z[1] + " " + fm(z[0]), z[2]); }); g.restore(); }
    } catch (e) { window.__bxGuideErr = e.message; } return r;
  };
  window.__bxGuide = { say: say, tick: tick, st: function () { return ST; }, lev: lev, again: again, reSay: reSay }; setInterval(tick, 500); tick();
})();
