/* 메인 종목창의 그래프 2개를 베타에도 똑같이 (엑스 12/24, 버터 "메인판에 있는 매물 관련된 그래프 2개를 지워 버리고", "다른 판에 있는 종목창 동일하게")
   ① 펼친 칸: 매도세·매수세 막대(최근 3분) + 매도 잔량·매수 잔량 막대(1호가) ② 줄 오른쪽: 매수세·잔량 작은 막대 2개. 셈·글자·색은 앱의 quote.js(panel, sery, mbPaint)와 같음. 보기만 하고 매매 규칙은 안 건드림
   xchart.js보다 먼저 불러야 함: 차트가 자리를 재기 전에 붙여서 화면이 안 튐 */
(function () {
  "use strict";
  var X = window.BX, Q = {}, F = {}, Y = {}, KC = {}, A = {}, M = {}, busy = 0, at = {}, NO = { 201: "BAQ", 200: "BAY", 202: "BAA" }, D0 = X.draw;
  function due(k, ms) { if (Date.now() - (at[k] || 0) < ms) return false; at[k] = Date.now(); return true; }
  function num(v) { v = parseFloat(v); return isFinite(v) ? v : null; }
  function px(v) { return v == null ? "-" : v < 1 ? "$" + v.toFixed(4) : "$" + v.toFixed(2); }
  function vol(v) { return v >= 1e4 ? (v / 1e4).toFixed(1) + "만 주" : Math.round(v) + "주"; }
  function mean(a) { return a.reduce(function (s, x) { return s + x; }, 0) / a.length; }
  function kst() { var d = new Date(); return (d.getUTCHours() + 9) % 24 * 60 + d.getUTCMinutes(); }
  function dayS() { var k = kst(); return k >= 600 && k < 1080; }
  function sery(b) {
    var tb = b.slice(-36), c = b[b.length - 1][4], hb = tb[0]; tb.forEach(function (x) { if (x[2] > hb[2]) hb = x; });
    var hv = Math.max.apply(null, tb.map(function (x) { return x[5]; })), v3 = mean(b.slice(-3).map(function (x) { return x[5]; })), sl = Math.min.apply(null, tb.slice(0, -3).map(function (x) { return x[3]; })), up = c >= b[b.length - 4][4];
    var rv = b.slice(-6).filter(function (x) { return x[4] < x[1]; }).map(function (x) { return x[5]; }), gv = b.slice(-12).filter(function (x) { return x[4] >= x[1]; }).map(function (x) { return x[5]; }), dry = !rv.length || (gv.length && mean(rv) < .6 * mean(gv)), who = "있음", now = up ? "끌어올리는 중" : "개미털기";
    if (c < sl && !dry) { who = "나감"; now = "물량 넘기는 중"; } else if (c < hb[2] * .9 && !dry) { who = "나가는 중"; now = "물량 넘기는 중"; }
    return { warn: who !== "있음", text: "세력: " + who + " · 지금: " + now + " (최근 3분 평균 " + vol(v3) + " · 고점 봉 " + vol(hv) + " · 고가 " + px(hb[2]) + ")" };
  }
  function get(s) {
    if (due("q" + s, 2500)) X.xrn("req", ["https://api.robinhood.com/marketdata/quotes/?bounds=24_5&symbols=" + s]).then(function (d) { var r = d && d.results && d.results[0]; if (r) { Q[s] = r; paint(); } });
    if (due("b" + s, 1e4)) X.xrn("req", ["https://api.robinhood.com/marketdata/historicals/?symbols=" + s + "&interval=minute&span=day&bounds=24_7"]).then(function (d) {
      var r = d && d.results && d.results[0], n = Date.now(), b = [], bu = 0, se = 0; if (!r) return;
      (r.historicals || []).forEach(function (x) { var t = Date.parse(x.begins_at), o = num(x.open_price), h = num(x.high_price), l = num(x.low_price), c = num(x.close_price), v = x.volume || 0; if (n - t >= 12e4 && o != null && (v > 0 || h > l)) b.push([t, o, h, l, c, v]); });
      Y[s] = b.length >= 6 ? sery(b) : { warn: false, text: "세력: 확인 실패 (1분봉 부족)" };
      b.slice(-3).forEach(function (x) { var k = x[2] > x[3] ? (x[4] - x[3]) / (x[2] - x[3]) : x[4] >= x[1] ? 1 : 0; bu += x[5] * k; se += x[5] * (1 - k); }); F[s] = bu + se > 0 ? Math.round(bu / (bu + se) * 100) : null; paint();
    });
  }
  /* 데이장 매수세는 한투 체결로. 한 번에 하나씩: 펼친 종목 10초, 화면에 보이는 종목 15초 */
  function kis(L, O) {
    if (busy || !dayS() || !X.kis() || !window.XRN.kisCcnl) return; var best = "", late = -1, n = Date.now(), m, ex;
    L.forEach(function (s) { var d = n - (at["k" + s] || 0) - (O.indexOf(s) >= 0 ? 1e4 : 15e3); if (d >= 0 && d > late) { late = d; best = s; } }); if (!best) return;
    at["k" + best] = n; m = /\/info\/(\d{3})\//.exec((X.kakao && X.kakao(best)) || ""); ex = m && NO[m[1]]; if (!ex) return; busy = 1; X.xrn("kisCcnl", [ex, best], 15000).then(function (j) { busy = 0; if (j) { KC[best] = j; paint(); } });
  }
  function part(L, n, f) { for (var i = 0; i < Math.min(L.length, 40); i += n) f(L.slice(i, Math.min(i + n, 40)).join(",")); }
  function small(L) {
    if (!L.length) return;
    if (due("sq", 5e3)) part(L, 40, function (a) { X.xrn("req", ["https://api.robinhood.com/marketdata/quotes/?bounds=24_5&symbols=" + a]).then(function (d) { ((d && d.results) || []).forEach(function (r) { if (r && r.symbol) A[r.symbol] = r; }); paint(); }); });
    if (!dayS() && due("sb", 3e4)) part(L, 20, function (a) { X.xrn("req", ["https://api.robinhood.com/marketdata/historicals/?symbols=" + a + "&interval=minute&span=hour&bounds=24_7"]).then(function (d) {
      ((d && d.results) || []).forEach(function (r) {
        if (!r || !r.symbol) return; var n = Date.now(), b = [], bu = 0, se = 0; (r.historicals || []).forEach(function (x) { var o = num(x.open_price), h = num(x.high_price), l = num(x.low_price), c = num(x.close_price), v = x.volume || 0; if (n - Date.parse(x.begins_at) >= 6e4 && o != null && (v > 0 || h > l)) b.push([o, h, l, c, v]); });
        b.slice(-3).forEach(function (x) { var k = x[1] > x[2] ? (x[3] - x[2]) / (x[1] - x[2]) : x[3] >= x[0] ? 1 : 0; bu += x[4] * k; se += x[4] * (1 - k); }); M[r.symbol] = bu + se > 0 ? bu / (bu + se) : null;
      }); paint();
    }); });
  }
  function bar2(f, nm) { return '<div class="xbr"><span>' + nm + "</span>" + (f == null ? '<i class="xb-n"></i>' : '<i style="background:linear-gradient(90deg,#4D8DFF 0 ' + (f * 100).toFixed(0) + "%,#FF4D4F " + (f * 100).toFixed(0) + '% 100%)"></i>') + "</div>"; }
  function panel(s) {
    var r = Q[s], ds = dayS(), kc = KC[s], f = ds ? (kc && !kc.err && kc.f != null ? Math.round(kc.f * 100) : null) : F[s], y = Y[s], k = kst(), h = "";
    h += f == null ? '<div class="xq-n">' + (ds ? (!X.kis() ? "데이장 매수세: 한투 키가 있어야 봐요" : kc && kc.err ? "데이장 매수세: 한투 " + X.esc(kc.err) : kc ? "데이장 매수세: 최근 3분 한투 체결 없음" : "데이장 매수세: 한투 체결 받는 중…") : s in F ? "최근 3분 거래가 없어요" : "매수세·매도세 계산 중…") + "</div>"
      : '<div class="xq-h2"><span class="xq-b">매도세 <b>' + (100 - f) + '%</b></span><span class="xq-c">' + (ds ? "최근 3분 한투 체결" : "최근 3분 체결 (추정)") + '</span><span class="xq-r">매수세 <b>' + f + '%</b></span></div><div class="xq-bar"><i style="width:' + (100 - f) + '%"></i></div>';
    h += '<div class="xq-gap"></div>';
    if (r) {
      var bp = num(r.bid_price), ap = num(r.ask_price), bs = r.bid_size || 0, as = r.ask_size || 0, sp = as && bs ? Math.round(as / (as + bs) * 100) : null, last = num(r.last_non_reg_trade_price) || num(r.last_trade_price), gap = bp && ap ? ((ap - bp) / bp * 100).toFixed(2) + "%" : "-", df;
      if (sp == null) h += '<div class="xq-n">지금 걸린 호가가 없어요</div>';
      else { df = Math.abs(sp - (100 - sp)); h += '<div class="xq-h"><span class="xq-b">매도 잔량 <b>' + sp + '%</b></span><span class="xq-m"><b>' + px(last) + "</b><small>호가 차이 " + gap + '</small></span><span class="xq-r">매수 잔량 <b>' + (100 - sp) + '%</b></span></div><div class="xq-bar"><i style="width:' + sp + '%"></i></div><div class="xq-s">' + (df < 10 ? "매도·매수 잔량이 비슷해요" : (sp > 50 ? "매도 쪽이 " : "매수 쪽이 ") + df + "%p 더 쌓였어요") + '</div><div class="xq-t"><span class="xq-b">매도 1호가 ' + px(ap) + " · " + as.toLocaleString() + '주</span><span class="xq-r">매수 1호가 ' + px(bp) + " · " + bs.toLocaleString() + "주</span></div>"; }
    } else h += '<div class="xq-n">호가 불러오는 중…</div>';
    if (!(k >= 1410 || k < 360)) h += '<div class="xq-n">본장 밖이라 거래가 적어 호가가 얇을 수 있어요</div>';
    return h + '<div class="xq-y' + (y && y.warn ? " w" : "") + '">' + (y ? (y.warn ? "⚠ " : "") + y.text : "세력 계산 중…") + '</div><div class="xq-f">로빈후드 무료 시세 · 호가는 1호가만(3초마다) · 매수세는 1분봉으로 추정(10초마다) · 참고용</div>';
  }
  function rows() { return X.demo.on || !window.XRN ? [] : [].slice.call(document.querySelectorAll("#main .row[data-s]")).filter(function (r) { return /^[A-Z.]{1,8}$/.test(r.dataset.s); }); }
  function open() { return X.demo.on || !window.XRN ? [] : [].slice.call(document.querySelectorAll("#main .row[data-s]>.det")).filter(function (d) { return /^[A-Z.]{1,8}$/.test(d.parentNode.dataset.s); }); }
  function paint() {
    rows().forEach(function (r) {
      var g = r.querySelector(":scope>.rt>.gn"), s = r.dataset.s, q = A[s], k = KC[s], m = dayS() ? (k && !k.err && k.f != null ? k.f : null) : M[s], t = q && +q.bid_size + +q.ask_size, h, n; if (!g) return; n = g.querySelector(".xb2"); if (!n) { n = document.createElement("div"); n.className = "xb2"; g.appendChild(n); }
      h = bar2(m == null ? null : 1 - m, "매수세") + bar2(t > 0 ? +q.ask_size / t : null, "잔량"); if (n.__h !== h) { n.innerHTML = h; n.__h = h; }
    });
    open().forEach(function (d) {
      var p = d.querySelector(":scope>.xq"), a = d.querySelector(":scope>svg[data-ch]") || d.querySelector(":scope>.xlc"), h = panel(d.parentNode.dataset.s);
      if (!p) { p = document.createElement("div"); p.className = "xq"; d.insertBefore(p, a ? a.nextSibling : d.firstChild); } if (p.__h !== h) { p.innerHTML = h; p.__h = h; }
    });
  }
  var c = document.createElement("style"); c.textContent = ".xq{margin:8px 0 12px;padding:10px;background:#0E1A2E;border-radius:12px;font-size:13px}.xq-h,.xq-h2,.xq-t{display:flex;justify-content:space-between;align-items:center;gap:6px}.xq-b{color:#4D8DFF}.xq-r{color:#FF4D4F;text-align:right}.xq-m{text-align:center}.xq-m small{display:block;color:#7F8DA6;font-size:12px}.xq-c{color:#7F8DA6;font-size:12px}.xq-bar{height:10px;border-radius:6px;background:#FF4D4F;overflow:hidden;margin:6px 0}.xq-bar i{display:block;height:100%;background:#4D8DFF}.xq-s{text-align:center;color:#C9D3E3;font-weight:700;margin:2px 0 6px}.xq-t{font-size:12px}.xq-n,.xq-f{color:#7F8DA6;font-size:12px;text-align:center;margin:4px 0}.xq-y{margin-top:8px;color:#C9D3E3}.xq-y.w{color:#F5C451}.xb2{width:92px;margin:6px 0 0 auto;letter-spacing:0}.xbr{display:flex;align-items:center;gap:3px;margin-top:2px}.xbr span{width:35px;flex:none;color:#7F8DA6;font-size:12px;font-weight:400;line-height:14px;text-align:left;white-space:nowrap}.xb2 i{display:block;flex:1;height:4px;border-radius:2px}.xb2 i.xb-n{box-sizing:border-box;border:1px solid #4A5D7E;height:2px}.xq-gap{height:8px;border-bottom:1px solid #24344F;margin-bottom:8px}"; document.head.appendChild(c);
  X.draw = function () { var r = D0.apply(this, arguments); try { paint(); } catch (e) { window.__xqErr = e.message; } return r; };
  setInterval(function () { if (document.hidden) return; var O = open().map(function (d) { return d.parentNode.dataset.s; }), R = rows(), one = function (s, i, a) { return a.indexOf(s) === i; }; O.forEach(get); small(R.map(function (r) { return r.dataset.s; }).filter(one)); kis(R.filter(function (r) { var b = r.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; }).map(function (r) { return r.dataset.s; }).filter(one), O); paint(); }, 1e3);
})();
