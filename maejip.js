/* 매집 반복 셈 (아이 12/28, 버터 "매집이 반복적으로 나타나는 종목에 매집 흔적 있음"). 기준: butter-team 연구/매집반복_1228/0_기준.md
   D = 끝난 일봉 [[날짜, 시, 고, 저, 종, 거래량]…] 시간순 → {ok, strong, buy 매집 날들, sell 판 날들, ud 오른 날÷내린 날 거래, hold 저점 지킴} · 41일이 안 되면 null */
(function (g, f) { var c = f(); if (typeof module === "object" && module.exports) module.exports = c; else { g.BXMJ = c; c.start(); } })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  function day(D, i) {
    var b = D[i], p = D[i - 1], v = D.slice(i - 20, i).map(function (x) { return x[5]; }).sort(function (a, c) { return a - c; }), m = (v[9] + v[10]) / 2, r = b[2] - b[3], pos = r > 0 ? (b[4] - b[3]) / r : .5, ch = b[4] / p[4] - 1, x = m > 0 ? b[5] / m : 0;
    if (x >= 1.5 && ch <= -.05 && pos < .5 || b[2] >= p[4] * 1.2 && pos <= .4) return -1;
    if (x >= 2 && Math.abs(ch) <= .05) return 1;
    if (x >= 1.5 && b[3] < p[3] && pos >= .5 && ch >= -.03) return 2;
    if (x >= 1.5 && ch > 0 && ch <= .1 && b[5] > p[5] && pos >= .5) return 3;
    return 0;
  }
  function look(D) {
    var n = D.length, i, k, buy = [], sell = [], u = 0, d = 0, a = 1 / 0, b = 1 / 0; if (n < 41) return null;
    for (i = n - 20; i < n; i++) { k = day(D, i); if (k > 0) buy.push([D[i][0], k]); if (k < 0) sell.push(D[i][0]); if (D[i][4] > D[i - 1][4]) u += D[i][5]; else if (D[i][4] < D[i - 1][4]) d += D[i][5]; if (i < n - 5) a = Math.min(a, D[i][3]); else b = Math.min(b, D[i][3]); }
    var ok = buy.length >= 3 && buy.length > sell.length && u > d && b >= a * .97;
    return { ok: ok, strong: ok && buy.length >= 5, buy: buy, sell: sell, ud: d > 0 ? u / d : 99, hold: b >= a * .97 };
  }
  /* 메인 줄에 "매집 흔적 있음 · 20일에 N번". 보이는 종목만, 하루에 한 번 로빈후드 일봉(석 달, 끝난 날만). 누르면 까닭. 보기만: 정렬·주문·소리·알림·봇은 안 건드림. 끄기: index.html의 이 파일 줄 하나를 지움 */
  var NM = { 1: "거래가 2배 넘게 터졌는데 값은 거의 그대로", 2: "전날 최저 아래로 뺐다가 다시 올려놓음", 3: "거래가 늘며 조금 올라 위쪽에서 끝남" };
  function start() {
    if (!window.XRN || !XRN.req || !window.BXAC || !BXAC.ask) return;
    var V = {}, at = {}, busy = 0;
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    function et() { var p = {}; new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; }); return { d: p.year + "-" + p.month + "-" + p.day, h: +p.hour }; }
    function near(el) { var r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > -200 && r.top < innerHeight + 200; }
    function tick() {
      if (document.hidden) return; var e = et(), day = e.d + (e.h >= 17 ? "b" : "a"), n = Date.now(), L = [];
      document.querySelectorAll("#main .row[data-s]").forEach(function (r) { var s = r.dataset.s; if (near(r) && /^[A-Z.]{1,8}$/.test(s) && !(V[s] && V[s].day === day) && n - (at[s] || 0) > 12e4 && L.indexOf(s) < 0) L.push(s); });
      if (L.length && !busy) { L = L.slice(0, 20); L.forEach(function (s) { at[s] = n; }); busy = 1; BXAC.ask("req", ["https://api.robinhood.com/marketdata/historicals/?symbols=" + L.join(",") + "&interval=day&span=3month&bounds=regular"], function (d) { busy = 0; ((d && d.results) || []).forEach(function (r) { if (!r || !r.symbol) return; var D = (r.historicals || []).filter(function (b) { return !b.interpolated && (b.begins_at.slice(0, 10) < e.d || e.h >= 17); }).map(function (b) { return [b.begins_at.slice(0, 10), +b.open_price, +b.high_price, +b.low_price, +b.close_price, +b.volume || 0]; }); V[r.symbol] = { day: day, v: look(D) }; }); paint(); }); }
      paint();
    }
    function paint() {
      document.querySelectorAll("#main .row[data-s] .xtv").forEach(function (t) {
        var s = t.dataset.s, v = V[s] && V[s].v, x = v && v.ok ? "매집 흔적 있음 · 20일에 " + v.buy.length + "번" : "", e = t.parentNode.querySelector(".bx-mj"), a;
        if (!e) { if (!x) return; e = document.createElement("span"); e.className = "bx-mj"; a = t.parentNode.querySelector(".bx-ac") || t; a.after(e); } if (e.textContent !== x) { e.textContent = x; e.dataset.k = s; }
      });
    }
    function md(d) { return +d.slice(5, 7) + "/" + +d.slice(8, 10); }
    function show(s) {
      var v = V[s] && V[s].v, p; if (!v || document.getElementById("mjp")) return; p = document.createElement("div"); p.className = "bxpop"; p.id = "mjp"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", s + " 매집 흔적");
      p.innerHTML = '<div class="in"><div class="tp"><b>' + esc(s) + ' 매집 흔적</b><button type="button" aria-label="닫기">✕</button></div><p>최근 20거래일에 매집처럼 보인 날 <b>' + v.buy.length + "번</b>, 판 것처럼 보인 날 <b>" + v.sell.length + "번</b></p>" + v.buy.slice().reverse().map(function (b) { return '<div class="li"><b>' + md(b[0]) + "</b><span>" + NM[b[1]] + "</span></div>"; }).join("") + "<p>세 번 이상 나오고, 판 날보다 많고, 오른 날 거래가 더 많고, 바닥이 안 깨졌을 때만 떠요. 누가 샀는지는 알 수 없어요.</p><p>1년 시험에서는 흔적이 있는 종목이 덜 떨어졌지만 덜 오르기도 했어요. 다음 날 사서 +20%에 팔고, 안 오르면 닷새째 판 셈으로 비용 빼고 평균 −3.8%였어요. <b>사라는 표시가 아니에요</b></p></div>";
      p.addEventListener("click", function (e) { e.stopPropagation(); if (e.target === p || e.target.closest(".tp button")) p.remove(); }); document.body.appendChild(p);
    }
    var css = document.createElement("style"); css.textContent = ".bx-mj{display:inline-block;font-size:11.5px;line-height:1.3;color:#0B1628;background:#FFD166;font-weight:700;white-space:nowrap;margin:3px 0 0;padding:3px 6px;border-radius:8px}.bx-mj:empty{display:none}#mjp .in{max-height:86%;overflow-y:auto;padding:14px;overscroll-behavior:contain}#mjp .tp{display:flex;align-items:center;gap:8px}#mjp .tp b{flex:1;font-size:18px}#mjp .tp button{min-width:44px;height:44px;border:1px solid #3B4C69;border-radius:10px;background:#0B1628;color:#fff;font-size:15px}#mjp p{color:#A9B5C9;font-size:13.5px;line-height:1.5;margin:8px 0}#mjp p b{color:#fff}#mjp .li{display:flex;gap:10px;align-items:center;min-height:40px;border-top:1px solid #24344F;font-size:14px;color:#E8EEF8}#mjp .li b{min-width:48px}"; document.head.appendChild(css);
    document.addEventListener("click", function (e) { var m = e.target.closest && e.target.closest(".bx-mj"); if (m && m.dataset.k) { e.stopPropagation(); e.preventDefault(); show(m.dataset.k); } }, true);
    var M = document.getElementById("main"); if (M) new MutationObserver(paint).observe(M, { childList: true }); setInterval(tick, 3000); tick(); window.BXMJ.view = function () { return V; };
  }
  return { day: day, look: look, start: start };
});
