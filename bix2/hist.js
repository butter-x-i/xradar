/* 급등 이력: 1년 안에 크게 뛴 날이 몇 번, 언제, 얼마나 (아이 12/23, 버터 "각 판에 급등이력 붙혀줘")
   기준은 봇과 같음: 하루 고가가 전날 종가의 1.3배 넘고 거래대금 5백만 달러 넘음, 3거래일 안에 이어진 것은 1번. 로빈후드 거래량은 전체의 절반쯤이라 절반으로 봄 (near.js와 같음)
   등급과 횟수는 레이더에 있으면 봇의 것을 먼저 씀. 보여 주기만 하고 규칙, 튜터, 가상 장부는 쓰지 않아요 */
(function () {
  "use strict";
  var X = window.BX, S = X.S, T = X.T, H = {}, busy = false, last = 0, UP = 1.3, AMT = 2.5e6, JOIN = 9;                  // 하루에 9배 넘게 뛴 것은 주식 병합으로 보고 뺌
  function count(B, d) {                                                                                                // B = [[날짜, 고가, 종가, 거래량]] → {n, mx, L: [[날짜, 폭]]}. 오늘(d)은 아직 이력이 아니라서 뺌
    var o = { n: 0, mx: 0, L: [] }, at = -9, i, g; for (i = 1; i < B.length && B[i][0] < d; i++) { g = B[i - 1][2] > 0 ? B[i][1] / B[i - 1][2] : 0; if (!(g >= UP && g < JOIN && B[i][2] * B[i][3] >= AMT)) continue;
      if (i - at > 3) { o.n++; o.L.push([B[i][0], g - 1]); } else if (g - 1 > o.L[o.L.length - 1][1]) o.L[o.L.length - 1] = [B[i][0], g - 1]; at = i; if (g - 1 > o.mx) o.mx = g - 1; }
    return o;
  }
  function grade(n, mx) { var g = n >= 11 ? ["🧞‍♂️", "에이스"] : n >= 8 ? ["🫅", "킹"] : n >= 6 ? ["👸", "퀸"] : n >= 4 ? ["👼", "쟈니"] : n >= 2 ? ["🌝", "단골"] : ["🌚", "뜨문"]; return n ? g[0] + (mx >= 3 ? "큰" : mx < 1 ? "작은" : "") + g[1] : ""; }
  function face(g) { var w = g.replace(/[^가-힣]/g, ""), e = { "에이스": "🧞‍♂️", "킹": "🫅", "퀸": "👸", "쟈니": "👼", "단골": "🌝", "뜨문": "🌚" }[w.replace(/^(큰|작은)/, "")] || ""; return e + w; }   // 봇은 등급을 이모지 없이 보냄
  function md(d) { return +d.slice(5, 7) + "/" + +d.slice(8); }
  X.hist = function (s) { var h = H[s]; return h && h.d === T.d && h.ok ? h : null; };
  X.histBox = function (s, full) {
    if (X.demo.on) return ""; var h = X.hist(s), it = S.items.filter(function (x) { return x.s === s; })[0] || {}, n = it.sn > 0 ? it.sn : h ? h.n : 0, g = it.sn > 0 && it.gr ? face(String(it.gr)) : h ? grade(n, h.mx) : "", z = h && h.L[h.L.length - 1], t;
    if (!n && !h) t = H[s] && H[s].d === T.d ? "급등 이력을 못 받았어요" : "급등 이력을 받는 중이에요"; else if (!n) t = "급등 이력 없음 (1년)"; else t = "급등 " + (g ? X.esc(g) + " " : "") + "<b>" + n + "번</b>" + (z ? " · 최근 " + md(z[0]) + " " + X.pct(z[1]) : "");
    return '<div class="sub hist">' + t + (full && z ? '<br>가장 컸던 날 ' + X.pct(h.mx) + (h.L.length > 1 ? " · 그 전 " + h.L.slice(-5, -1).reverse().map(function (x) { return md(x[0]) + " " + X.pct(x[1]); }).join(", ") : "") : "") + "</div>";
  };
  X.histTick = function () {                                                                                            // 매매 방을 보고 있을 때만, 종목마다 하루 한 번 (못 받으면 5분 뒤 다시)
    if (busy || X.demo.on || !S.live || document.hidden || X.at !== "trade" || !T.d || Date.now() - last < 5e3) return; var n = Date.now(), d = T.d, o = {}, L, J = [], i;
    T.rows.slice(0, 12).forEach(function (r) { o[r.s] = 1; }); S.items.forEach(function (x) { o[x.s] = 1; }); Object.keys(T.by).forEach(function (s) { o[s] = 1; });
    L = Object.keys(o).filter(function (s) { var h = H[s]; return /^[A-Z.]{1,8}$/.test(s) && (!h || h.d !== d || !h.ok && n - h.t > 3e5); }).slice(0, 60); if (!L.length) return; busy = true; last = n;
    for (i = 0; i < L.length; i += 20) J.push(L.slice(i, i + 20));
    Promise.all(J.map(function (p) { return X.xrn("req", ["https://api.robinhood.com/marketdata/historicals/?symbols=" + p.join(",") + "&interval=day&span=year&bounds=regular"]).then(function (j) {
      p.forEach(function (s) { H[s] = { d: d, t: n, ok: false }; });
      ((j && j.results) || []).forEach(function (r) { if (!r || !r.symbol) return; var B = (r.historicals || []).filter(function (b) { return !b.interpolated && +b.close_price > 0; }).map(function (b) { return [String(b.begins_at).slice(0, 10), +b.high_price, +b.close_price, +b.volume || 0]; }), c; if (B.length < 2) return; c = count(B, d); H[r.symbol] = { d: d, t: n, ok: true, n: c.n, mx: c.mx, L: c.L }; });
    }); })).then(function () { busy = false; X.draw(true); }, function () { busy = false; });
  };
  X.histCount = count; X.histGrade = grade;                                                                             // 시험에서 씀
})();
