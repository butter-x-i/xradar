/* 🎯 대장 살 자리 (아이 12/23, 버터 "대장주가 30% 정도 빠지고 자리를 지키고 나서 매수해도 되는 신호를 앱에다 넣어" · "최고 수익을 내는 부분을 간과하지 말라")
   대장 = 오늘 오른 폭 3등 안(+30% 넘게)을 해 본 종목. 확인 바닥 엔진(bix2/engine.js)을 그대로 쓰고, 모든 장에서 봄 (버터 12/23 "모든 장에서 다 해")
   파는 법: 손절폭의 2배에서 절반, 나머지는 최고에서 20% 내려오면. 위쪽 계산은 시험(butter-team 연구/대장조건/살자리_앱그대로.mjs)이 그대로 불러 씀
   보기와 소리만. 주문·텔레그램·봇·가상 장부는 건드리지 않음 */
(function (g, f) { if (typeof module === "object" && module.exports) module.exports = f(require("./bix2/engine.js")); else if (g.BXE) g.BXSP = f(g.BXE); })(typeof self !== "undefined" ? self : this, function (E) {
  "use strict";
  var TRAIL = .2, NEAR = .3, LATE = 5, FREE = { pre: 1, amt: 1, still: 1 };
  function zone(m, c) { return m < 240 ? "day" : m < 570 ? "pre" : m < c ? "reg" : "aft"; }
  /* 앱의 1분봉 [분,시,고,저,종,거래량] → 엔진 봉. 본장 밖은 꼬리를 안 믿고 몸통만 */
  function bars(A, c) { return A.map(function (b) { return b[0] >= 570 && b[0] < c ? [b[0], b[1], b[2], b[3], b[4], b[5], 1] : [b[0], b[1], Math.max(b[1], b[4]), Math.min(b[1], b[4]), b[4], 0, 0]; }); }
  /* 종목마다 처음 3등 안에 든 분. L: [{s, pc, A(엔진 봉)}] */
  function leds(L, upto, amt) {
    var R = L.map(function (x) { return { s: x.s, x: x, i: 0, px: 0, v: 0 }; }), o = {}, m;
    for (m = R.some(function (r) { return r.x.A.length && r.x.A[0][0] < 240; }) ? -240 : 240; m <= upto; m++) {
      R.forEach(function (r) { var A = r.x.A; while (r.i < A.length && A[r.i][0] <= m) { var b = A[r.i++]; r.px = b[4]; if (b[6]) r.v += b[4] * b[5]; } r.g = r.px > 0 ? r.px / r.x.pc - 1 : -1; });
      R.filter(function (r) { return r.px >= .1 && r.g >= .1 && (m < 575 || r.v >= amt); }).sort(function (a, b) { return b.g - a.g; }).slice(0, 3).forEach(function (r) { if (r.g >= .3 && o[r.s] == null) o[r.s] = m; });
    }
    return o;
  }
  /* 한 종목을 봉 하나씩. x = {A, pc, led, d}, hi20 = 오늘 전 20거래일 고점(모르면 0) → {st, k, T: [장마다 첫 매매, 본장은 잘 되는 시간(00:00~04:30)과 나머지를 따로], last} */
  function run(x, P, hi20) {
    var c = E.close(x.d), S = E.start(x.pc, P), h = { mFrom: -240, mTo: 1200, mOut: c - 10 }, T = [], done = {}, on = null, A = x.A, C = P.cost, i, w = null;
    function shut(t, p, m, why) { t.legs.push([p, m, t.left, why]); t.left = 0; t.why = why; t.m2 = m; on = null; }
    for (i = 0; i < A.length; i++) {
      var b = A[i], m = b[0], z = zone(m, c), good = z === "reg" && m >= 600 && m < 870 - (960 - c), k; E.push(S, b, h);
      if (w) {                                                                       // 앞 봉에서 신호 → 이 봉 시가에 산 것으로 셈
        if (m - w.sig <= 3 && b[1] <= w.lim && z === w.z) { var e = b[1] * (1 + C.in), p = E.plan(e, w.L, P); if (p.ok && e >= P.pmin && e <= P.pmax) { w.e = e; w.m = m; w.stop = p.stop; w.tp1 = p.tp1; w.w = p.w; w.hi = e; w.tr = 0; on = w; if (b[3] <= w.stop) shut(on, Math.min(e, w.stop) * (1 - C.stop), m, "sl"); } }
        if (!w.e) { T.pop(); done[w.z + w.good] = 0; } w = null; if (T.length && T[T.length - 1].m === m) continue;
      }
      if (on) {
        var s = Math.max(on.stop, on.tr);
        if (b[3] <= s) shut(on, Math.min(b[1], s) * (1 - C.stop), m, on.tr > on.stop ? "tr" : "sl");
        else { if (on.left === 1 && b[2] >= on.tp1 * 1.001) { on.legs.push([on.tp1, m, .5, "tp1"]); on.left = .5; } on.hi = Math.max(on.hi, b[2]); if (on.left < 1) on.tr = Math.max(on.tr, on.hi * (1 - TRAIL)); if (m >= on.out) shut(on, b[4] * (1 - C.out), m, "time"); }
        continue;
      }
      k = S.k; if (k.step < 4 || done[z + good] || !(x.led <= m) || z === "reg" && m >= c - 30 || z === "pre" && m >= 565 || z === "day" && m >= 225 || m >= (c === 960 ? 1190 : 1010)) continue;
      if (k.block.some(function (q) { return !(z !== "reg" && FREE[q]) && !(z === "aft" && q === "old"); })) continue;
      done[z + good] = 1; w = { sig: m, z: z, c: b[4], lim: b[4] * (1 + P.chase), L: S.L, H: S.H, near: hi20 > 0 ? hi20 / S.H - 1 <= NEAR : null, good: good, out: z === "aft" ? (c === 960 ? 1190 : 1010) : z === "day" ? 230 : h.mOut, legs: [], left: 1, e: 0, why: "" }; T.push(w);
    }
    if (w) { w.fresh = true; w.e = w.c * (1 + C.in); var q = E.plan(w.e, w.L, P); w.stop = q.stop; w.tp1 = q.tp1; w.w = q.w; w.m = w.sig + 1; w.hi = w.e; w.tr = 0; if (!q.ok || w.e < P.pmin || w.e > P.pmax) T.pop(); }   // 방금 끝난 봉에서 나온 신호
    return { S: S, k: S.k || { step: 0, block: [] }, T: T, last: A.length ? A[A.length - 1][4] : 0, m: A.length ? A[A.length - 1][0] : 0 };
  }
  function ret(t, C) { var g = 0; t.legs.forEach(function (l) { g += l[0] * l[2]; }); return g * (1 - C.fee) / (t.e * (1 + C.fee)) - 1; }
  /* 신호를 켜 둔 곳인지 (버터 12/24 1단계: 프리·애프터·본장의 00:00~04:30 밖은 끔). run()은 시험이 그대로 쓰므로 안 고치고, 보여 주는 쪽에서 거름 */
  function on(t) { return t.z === "day" || t.z === "reg" && t.good; }
  function live(m, c) { var z = zone(m, c); return z === "day" || z === "reg" && m >= 600 && m < 870 - (960 - c); }
  /* 비용 뺀 성적, 나란히: butter-team 자료/아이/보고/타점_매매로그_1224.csv */
  var REC = { reg: "만든 27밤 65번 중 55% 이김, 평균 +5.7% · 새 사흘 밤 9번 중 22%, 평균 −5.5%", day: "데이장은 이 규칙의 성적이 없어요" };
  return { on: on, live: live, REC: REC, run: run, leds: leds, bars: bars, ret: ret, zone: zone, TRAIL: TRAIL, NEAR: NEAR, LATE: LATE };
});

/* ═══ 화면 ═══ 앞 화면에서만, 대장 감지 칸 바로 위 */
(function () {
  "use strict";
  if (typeof window === "undefined" || !window.document || !window.XRN || !window.BXSP || !window.BXLD || !BXLD.state || !window.BXAC || !BXAC.ask) return;
  var SP = window.BXSP, D = window.BXLD, E = window.BXE, P = E.RH, box = null, HI = {}, told = {}, first = true, key = "", R = [], bad = 0, T0 = 0, ZN = { day: "데이장", pre: "프리장", reg: "본장", aft: "애프터" };
  /* 끈 장과 그 성적 */
  var OFF = { pre: "프리장: 만든 27밤 104번 중 38% 이김, 평균 −0.9% · 새 사흘 밤 5번 중 60%, 평균 +8.1%", reg: "00:00~04:30 밖: 만든 27밤 21번 중 38% 이김, 평균 −2.0% · 새 사흘 밤 1번, −2.1%", aft: "애프터: 만든 27밤 120번 중 35% 이김, 평균 −1.7% · 새 사흘 밤 16번 중 25%, 평균 −3.0%" };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function px(v) { return !(v > 0) ? "-" : "$" + (v < 1 ? v.toFixed(4) : v.toFixed(2)); }
  function pct(v) { return (v < 0 ? "−" : "+") + Math.abs(v * 100).toFixed(0) + "%"; }
  /* 오늘 전 20거래일 고점: 종목마다 하루 한 번 */
  function daily(s, d) {
    var o = HI[s], n = Date.now(); if (o && o.d === d && (o.ok || n - o.at < 6e4)) return o.v; HI[s] = o = { d: d, at: n, v: 0, ok: 0 };
    BXAC.ask("req", ["https://api.robinhood.com/marketdata/historicals/?symbols=" + s + "&interval=day&span=3month&bounds=regular"], function (j) { var r = j && j.results && j.results[0], H = ((r && r.historicals) || []).filter(function (b) { return !b.interpolated && String(b.begins_at).slice(0, 10) < d && +b.high_price > 0; }).slice(-20); if (!H.length) return; o.ok = 1; o.v = Math.max.apply(0, H.map(function (b) { return +b.high_price; })); key = ""; });
    return 0;
  }
  function think() {
    var s = D.state(), N = s.N, c, L, led, k; if (!N || !N.k || !s.S.length) { R = []; return; } k = N.d + N.k + N.m + "|" + s.S.length + "|" + s.S.reduce(function (a, x) { return a + x.A.length; }, 0); if (k === key) return; key = k;
    c = E.close(N.d); L = s.S.map(function (x) { return { s: x.s, pc: x.pc, d: N.d, A: SP.bars(x.A, c) }; }); led = SP.leds(L, N.m - 1, P.amt);
    R = L.filter(function (x) { return led[x.s] != null; }).map(function (x) { x.led = led[x.s]; var r = SP.run(x, P, daily(x.s, N.d)), t; r.T = r.T.filter(SP.on); t = r.T[r.T.length - 1]; r.s = x.s; r.t = t && SP.zone(t.sig, c) === N.k || t && !t.why ? t : null; return r; });
    R.forEach(function (r) { r.T.forEach(function (t) { var id = N.d + r.s + t.sig; if (told[id]) return; told[id] = 1; if (!first && N.m - t.sig <= 2 && D.ring) D.ring(r.s, "Test signal. "); }); }); first = false;
  }
  /* 지금 값: 실시간 로빈 값(live.js)이 있으면 그것 */
  function now(r) { var q = window.BXLV && BXLV.get && BXLV.get(r.s), k = D.state().N.k; return k !== "day" && q && Date.now() - q.t < 3e4 ? q.p : r.last; }
  /* [급한 정도, 종류, 제목, 설명] */
  function word(r) {
    var N = D.state().N, t = r.t, v = now(r), S = r.S, k = r.k, half, left; if (t) {
      half = t.left === .5; left = t.sig + 1 + SP.LATE - N.m;
      if (!t.why && !half && left > 0) return v > t.lim * 1.01 ? [40, "x", "이번엔 보내요", "신호 값에서 너무 올랐어요. " + px(t.lim * 1.01) + " 넘으면 쫓지 않아요"] : v <= t.stop ? [40, "x", "이번엔 빼요", "벌써 손절 값 아래예요"] : [t.good && t.near !== false ? 100 : 80, "b", "사지 말고 보기", left + "분 안 · " + px(t.lim * 1.01) + "보다 비싸면 보내요"];
      if (!t.why) return half ? [70, "h", "샀다면 나머지는 끝까지", "절반은 " + px(t.tp1) + "에 팔았어요. 최고 " + px(t.hi) + "에서 20% 내려온 " + px(Math.max(t.tr, t.stop)) + "에 오면 다 팔아요"] : [60, "h", "샀다면 들고 있어요", px(t.tp1) + "에 절반 팔기 · " + px(t.stop) + "에 손절"];
      return [10, "e", t.why === "sl" ? "손절했어요" : t.why === "tr" ? "나머지까지 팔았어요" : "시간이 돼서 정리했어요", "신호 값 대비 " + pct(SP.ret(t, P.cost)) + " · 이 장에서는 다시 안 봐요"];
    }
    if (k.step < 2) return [5, "w", "아직 비싸요", px(S.H * .7) + "까지 내려와야 봐요 (고점 −30%)"];
    if (k.block.indexOf("old") >= 0 && N.k !== "aft") return [2, "w", "지나갔어요", "고점이 2시간 넘게 지났어요"]; if (r.last > P.pmax) return [2, "w", "값이 비싸요", "$5 아래만 봐요"]; if (r.last < P.pmin) return [2, "w", "값이 너무 싸요", "$0.2 위만 봐요"];
    if (N.k === "reg" && k.block.indexOf("pre") >= 0) return [2, "w", "본장 전에 무너졌어요", "시험에서 뺀 모양이에요"]; if (N.k === "reg" && (k.block.indexOf("amt") >= 0 || k.block.indexOf("still") >= 0)) return [3, "w", "아직 약해요", "본장 거래나 움직임이 모자라요"];
    if (k.step === 2) return [20, "w", "바닥 찾는 중", "아직 사지 않아요. 지금까지 바닥 " + px(S.L)]; if (k.far) return [15, "w", "쫓지 않아요", px(S.L * (1 + P.near)) + " 아래로 다시 와야 봐요"];
    return [30, "r", "바닥 지키는 중", "바닥 " + px(S.L) + " · 1분봉이 " + px(S.b[2]) + " 위에서 끝나면 신호가 떠요"];
  }
  function row(r, w) {
    var t = r.t, v = now(r), off = r.S.H > 0 ? 1 - v / r.S.H : 0, big = w[1] === "b" || w[1] === "h", star = t && t.good && t.near === true, h, m = D.state().N.d;
    h = '<div class="sp-r ' + w[1] + (w[1] === "b" && t.good && t.near !== false ? " g" : "") + '" data-sp="' + esc(r.s) + '"><div class="sp-a"><b>' + esc(r.s) + '</b><span class="sp-t">' + (star && big ? "⭐ " : "") + w[2] + "</span><em>" + px(v) + (big && t ? " · " + pct(v / t.e - 1) : " · 고점 −" + Math.round(Math.max(0, off) * 100) + "%") + "</em></div>";
    if (big) h += '<div class="sp-k"><div><small>신호 ' + D.hm(m, t.sig + 1) + "</small><b>" + px(t.e) + '</b></div><div class="d"><small>손절</small><b>' + px(t.stop) + " <i>−" + Math.round(t.w * 100) + '%</i></b></div><div class="u"><small>절반 팔기</small><b>' + px(t.tp1) + " <i>+" + Math.round(t.w * 200) + "%</i></b></div></div>";
    h += '<div class="sp-b">' + esc(w[3]) + "</div>"; if (w[1] === "b") h += '<div class="sp-b"><b>지금 할 일</b> 사지 마세요. ' + px(t.tp1) + "에 먼저 닿는지, " + px(t.stop) + '가 먼저 깨지는지 지켜보기만 해요</div><div class="sp-b">나머지 절반은 최고에서 20% 내려올 때까지 가져가요</div><div class="sp-n">' + (t.near === true ? "20일 고점이 가까워요. " : t.near === false ? "20일 고점이 멀어요. " : "") + SP.REC[t.z] + "</div>"; return h + "</div>";
  }
  function html() {
    var N = D.state().N, L = R.map(function (r) { return [word(r), r]; }).sort(function (a, b) { return b[0][0] - a[0][0]; }), a = L.filter(function (x) { return x[0][0] >= 10; }).slice(0, 4), h = '<div class="sp-h"><b>🎯 대장 연습 신호</b><small>' + (N && N.k ? ZN[N.k] + " · 대장 " + R.length + "종목" : "쉬는 날") + '</small><button type="button" data-spw>왜 30%?</button></div>', off = N && N.k && !SP.live(N.m, E.close(N.d));
    if (off) { a = L.filter(function (x) { return x[0][1] !== "b" && x[0][1] !== "e" && x[0][0] >= 5; }).slice(0, 4); return h + a.map(function (x) { var w = x[0].slice(); w[3] = w[3].replace("위에서 끝나면 신호가 떠요", "위에서 끝나면 돌아선 거예요"); return row(x[1], w); }).join("") + '<div class="sp-e"><b>지금 할 일</b> 사지 말고 볼 값만 봐요. ' + OFF[N.k] + "</div>"; }   // 신호는 끈 그대로, 볼 값은 모든 장에서 보임
    if (a.length) return h + a.map(function (x) { return row(x[1], x[0]); }).join(""); var n = L.filter(function (x) { return x[0][0] === 5; })[0];
    return h + '<div class="sp-e">' + (n ? "<b>" + esc(n[1].s) + "</b> " + n[0][3] : "없음. 지금은 볼 대장이 없어요") + "</div>";
  }
  function shown() { var v = document.querySelector("nav button.on"), x = document.getElementById("xtp"), m = document.getElementById("main"); return !!(m && v && v.dataset.v === "alert" && m.style.display !== "none" && !(x && x.style.display !== "none")); }
  function why() {
    if (window.bixRules) window.bixRules("왜 30%에서 봐요?", ["아직 돈을 버는 방법이라고 말할 수 없어요. 만든 27밤 65번 중 55% 이김, 평균 +5.7% · 새 사흘 밤 9번 중 22%, 평균 −5.5%였어요. 그래서 연습 신호로만 보여요", "30%는 저절로 받쳐 주는 값이 아니에요. 30% 빠졌을 때 바로 사면 만든 27밤에서도 217번 평균 +0.1%로 남는 게 없었어요", "연습 신호는 30% 넘게 빠진 뒤 바닥을 지키고, 오르는 1분봉이 앞 봉의 꼭대기를 넘을 때 떠요", "30%라는 숫자는 만든 27밤에서 고른 거예요. 새 밤에서도 맞는지는 아직 몰라요", "⭐는 최근 20일 고점이 오늘 고점에서 30% 안쪽이라는 뜻이에요", "프리장, 애프터, 본장의 00:00~04:30 밖은 신호를 껐어요", "값은 로빈후드 기준이에요"]);
  }
  function tap(e) { e.stopPropagation(); if (e.target.closest("[data-spw]")) return why(); var r = e.target.closest("[data-sp]"); if (r && window.bixGoMain) window.bixGoMain(r.dataset.sp); }
  function paint() {
    if (!shown()) { if (box) box.style.display = "none"; return; } var ld = document.getElementById("bxld"), h; if (!ld || !ld.parentNode) return;
    if (!box) { box = document.createElement("div"); box.id = "bxsp"; box.addEventListener("click", tap); } if (box.nextSibling !== ld) ld.parentNode.insertBefore(box, ld); box.style.display = ""; h = html(); if (box.__h !== h) { box.innerHTML = h; box.__h = h; }
  }
  function tick() { if (document.hidden) return; try { think(); paint(); } catch (e) { if (++bad >= 6) { clearInterval(T0); if (box) box.remove(); } } }
  var css = document.createElement("style"); css.textContent = "#bxsp{background:#111D33;border:1px solid #1E2E4C;border-radius:16px;padding:10px;margin:8px 0 0}#bxsp .sp-h{display:flex;align-items:center;gap:6px;margin:0 2px}#bxsp .sp-h b{font-size:16px;color:#E8EEF8;white-space:nowrap}#bxsp .sp-h small{flex:1;min-width:0;font-size:11.5px;color:#8A9AB3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#bxsp button{font:inherit;font-size:12px;font-weight:700;color:#DDE5F2;background:#16243C;border:1px solid #26385A;border-radius:12px;padding:4px 10px;white-space:nowrap}" +
    "#bxsp .sp-r{background:#0E1930;border:1px solid #1E2E4C;border-radius:12px;padding:8px 10px;margin-top:8px;cursor:pointer}#bxsp .sp-r.b{border:2px solid #FB923C}#bxsp .sp-r.b.g{border-color:#F5C451;background:#1C2538}#bxsp .sp-a{display:flex;align-items:center;gap:6px}#bxsp .sp-a>b{font-size:17px;font-weight:900;color:#fff}#bxsp .sp-a em{margin-left:auto;font-style:normal;font-size:12.5px;color:#C9D3E3;white-space:nowrap;font-variant-numeric:tabular-nums}#bxsp .sp-t{font-size:12px;font-weight:800;border-radius:8px;padding:1px 7px;color:#C9D3E3;background:#1E2E4C;white-space:nowrap}#bxsp .b .sp-t{background:#FB923C;color:#0B1628}#bxsp .b.g .sp-t{background:#F5C451}#bxsp .r .sp-t{color:#0B1628;background:#34D399}" +
    "#bxsp .sp-b{font-size:12.5px;color:#A9B5C9;margin-top:4px;line-height:1.45}#bxsp .sp-n{font-size:12px;font-weight:700;color:#F5C451;margin-top:4px}#bxsp .sp-k{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}#bxsp .sp-k>div{background:#16243C;border-radius:10px;padding:5px 8px;min-width:0}#bxsp .sp-k small{display:block;font-size:11px;color:#8A9AB3;white-space:nowrap}#bxsp .sp-k b{font-size:14.5px;color:#fff;font-variant-numeric:tabular-nums;white-space:nowrap}#bxsp .sp-k i{font-style:normal;font-size:11px}#bxsp .d b{color:#4D8DFF}#bxsp .u b{color:#FF4D4F}#bxsp .sp-e{font-size:12.5px;color:#A9B5C9;margin:6px 2px 0}#bxsp .sp-e b{color:#fff}";
  document.head.appendChild(css); T0 = setInterval(tick, 1000); document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#nav button")) setTimeout(function () { try { paint(); } catch (x) {} }, 70); }); window.BXSP.now = function (s) { var r = R.filter(function (x) { return x.s === s; })[0], w = r && r.t && word(r); return w && w[1] === "b" ? r.t : null; }; window.BXSP.view = function () { return { R: R, words: R.map(word) }; };
})();
