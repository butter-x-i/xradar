/* 매집 흔적 · 최근 1시간 (아이 12/23, 버터 "매집을 크게 받은 흔적 … 한 시간 전으로 … 하나의 기준으로 넣어 줘. 거래 대금처럼")
   점수 = 봇 seryeok_m과 같은 네 가지 (봇의 다섯 가지 중 '유통량만큼 돌았나'는 앱에 유통량이 없어 뺌). 3점 이상이고 산 돈이 판 돈보다 많으면 흔적 있음
   산 돈 = 오른 1분들의 거래대금 − 내린 1분들의 거래대금 (어림셈. 누가 샀는지는 알 수 없음)
   자료: 본장은 로빈후드 1분봉(20종목씩). 로빈후드는 본장 밖 거래량이 0이라 그때와 개장 뒤 1시간은 한투 분봉(kisChart1, 한 종목씩)
   보기와 정렬만. 매매 규칙·봇은 안 씀 */
(function (g, f) { var c = f(); if (typeof module === "object" && module.exports) module.exports = c; else { g.BXAC = c; c.start(); } })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var MIN = 22, WIN = 60;
  /* A: [[시각ms, 시, 고, 저, 종, 거래량]…] 시간순, 끝난 봉만 → {n, sc, net} · 자료가 모자라면 {n} */
  function score(A, now) {
    A = A.filter(function (b) { return b[5] > 0 && b[4] > 0 && b[0] >= now - (WIN + 1) * 6e4 && b[0] <= now - 6e4; }); if (A.length < MIN) return { n: A.length };
    var w = A.slice(1), p = A[0][4], lo = 1e9, hi = 0, sc = 0, obv = 0, o1 = 0, net = 0, all = 0, low = 0, u = [0, 0], d = [0, 0], h = w.length >> 1, r = [0, 0];
    w.forEach(function (b, i) { lo = Math.min(lo, b[3]); hi = Math.max(hi, b[2]); var s = b[4] > p ? 1 : b[4] < p ? -1 : 0; obv += s * b[5]; net += s * b[5] * b[4]; if (!i) o1 = obv; else if (s > 0) { u[0] += b[5]; u[1]++; } else if (s < 0) { d[0] += b[5]; d[1]++; } p = b[4]; all += b[5]; r[i < h ? 0 : 1] += (b[2] - b[3]) / b[3] / (i < h ? h : w.length - h); });
    w.forEach(function (b) { if (b[4] <= lo + (hi - lo) * .33) low += b[5]; });
    if (obv >= o1) sc++; if (u[1] && d[1] && d[0] / d[1] < u[0] / u[1]) sc++; if (low / all >= .4) sc++; if (r[1] < r[0]) sc++;
    return { n: A.length, sc: sc, net: net, ok: sc >= 3 && net > 0 };
  }
  function start() {
    if (!window.XRN || !XRN.req) return;
    var V = {}, AMT = {}, at = {}, amtAt = {}, busy = 0, kb = 0, WAIT = {}, old = Object.getOwnPropertyDescriptor(window, "__xr"), kept = old && !old.get ? old.value : null, EX = { 201: ["NAS", "BAQ"], 200: ["NYS", "BAY"], 202: ["AMS", "BAA"] }, last = 0;
    /* 내 번호만 받고 나머지는 원래 자리로 (lead.js와 같은 방식) */
    function door(id, t) { var f = WAIT[id], n; if (f) { delete WAIT[id]; var j = null; try { j = typeof t === "string" ? (t ? JSON.parse(t) : null) : t; } catch (e) {} return f(j); } n = old && old.get ? old.get.call(window) : kept; if (typeof n === "function" && n !== door) return n.apply(this, arguments); }
    try { Object.defineProperty(window, "__xr", { configurable: true, get: function () { return door; }, set: function (v) { if (v === door) return; if (old && old.set) old.set.call(window, v); else kept = v; } }); } catch (e) { return; }
    function ask(fn, args, f) { var id = "c" + (window.__kn = (window.__kn || 900000) + 1); WAIT[id] = f; try { XRN[fn].apply(XRN, [id].concat(args)); } catch (e) { delete WAIT[id]; return f(null); } setTimeout(function () { if (WAIT[id]) { delete WAIT[id]; f(null); } }, 14000); }
    function kis() { try { return !!(XRN.kisOn && XRN.kisOn() && XRN.kisChart1); } catch (e) { return false; } }
    function items() { return (window.__xD && window.__xD.items) || []; }
    function near(el) { var r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > -200 && r.top < innerHeight + 200; }
    function picked(k) { var a = document.getElementById("xsortSel"), b = document.querySelector(".bx-x2 select"); return !!(a && a.value === "o:" + k || b && b.value === k); }
    function min() { return window.BXLD && BXLD.et ? BXLD.et(Date.now()).m : -1; }
    function put(s, A) { V[s] = score(A, Date.now()); V[s].t = Date.now(); }
    function bars(h) { return (h || []).filter(function (x) { return !x.interpolated; }).map(function (x) { return [Date.parse(x.begins_at), +x.open_price, +x.high_price, +x.low_price, +x.close_price, +x.volume || 0]; }); }
    function d18() { var n = Date.now(), k = n + 324e5, s = Math.floor(k / 864e5) * 864e5 + 648e5; if (s > k) s -= 864e5; return s - 324e5; }                      // 앱 거래대금과 같은 시작(18:00)
    function rh(L, span, f) { busy++; ask("req", ["https://api.robinhood.com/marketdata/historicals/?symbols=" + L.join(",") + "&interval=minute&span=" + span + "&bounds=24_7"], function (d) { busy--; ((d && d.results) || []).forEach(function (r) { if (r && r.symbol) f(r.symbol, bars(r.historicals)); }); paint(); }); }
    function tick() {
      if (document.hidden) return; var n = Date.now(), m = min(), I = items(), see = {}, L, reg = m >= 570 && m < 960, k = kis(); if (m < 0) return;
      document.querySelectorAll("#main .row[data-s]").forEach(function (r) { if (near(r)) see[r.dataset.s] = 1; }); var all = picked("acc");
      L = I.filter(function (x) { return (all || see[x.s]) && /^[A-Z.]{1,8}$/.test(x.s); });
      if (reg && (m >= 630 || !k)) { L = L.filter(function (x) { return n - (at[x.s] || 0) >= 6e4; }).map(function (x) { return x.s; }).slice(0, 20); if (L.length && busy < 2) { L.forEach(function (s) { at[s] = n; }); rh(L, "day", put); } }
      else if (k && !kb) {                                                                                              // 한투: 한 번에 한 종목, 가장 오래된 것부터, 같은 종목은 2분에 한 번
        var x = L.filter(function (x) { return n - (at[x.s] || 0) >= 12e4 && /\/info\/20[012]\//.test(x.url || ""); }).sort(function (a, b) { return (at[a.s] || 0) - (at[b.s] || 0); })[0];
        if (x) { var h = new Date(n + 324e5).getUTCHours(), e = EX[/\/info\/(\d+)\//.exec(x.url)[1]][h >= 10 && h < 18 ? 1 : 0]; at[x.s] = n; kb = 1; ask("kisChart1", [e, x.s], function (d) { kb = 0; if (d && d.b) put(x.s, d.b); paint(); }); }
      }
      if (picked("amt")) { L = I.map(function (x) { return x.s; }).filter(function (s) { return (!window.__tvNow || window.__tvNow(s) == null) && n - (amtAt[s] || 0) >= 6e4; }).slice(0, 20); if (L.length && busy < 2) { L.forEach(function (s) { amtAt[s] = n; }); rh(L, "day", function (s, A) { var st = d18(); AMT[s] = A.reduce(function (v, b) { return b[0] >= st ? v + b[4] * b[5] : v; }, 0); }); } }
      if ((all || document.querySelector(".bx-x2.on")) && n - last > 15e3 && window.__xRender) { last = n; try { window.__xRender(); } catch (e) {} }
      paint();
    }
    function money(v) { v = Math.abs(v); return v >= 1e6 ? "$" + (v / 1e6).toFixed(1) + "M" : v >= 1e3 ? "$" + (v / 1e3).toFixed(0) + "K" : "$" + Math.round(v); }
    function now(s) { var v = V[s]; return v && Date.now() - v.t < 3e5 ? v : null; }                                  // 5분 넘게 못 받은 값은 안 씀
    function paint() {
      document.querySelectorAll("#main .row[data-s] .xtv").forEach(function (t) {
        var e = t.parentNode.querySelector(".bx-ac"), v = now(t.dataset.s), x = v && v.sc != null ? (v.ok ? "매집 흔적 " + v.sc + "/4 · +" + money(v.net) : "") : ""; if (!e) { if (!x) return; e = document.createElement("span"); e.className = "bx-ac"; t.after(e); } if (e.textContent !== x) e.textContent = x;
      });
    }
    var css = document.createElement("style"); css.textContent = ".bx-ac{font-size:11px;color:#FFD166;font-weight:700;white-space:nowrap;margin-left:6px}"; document.head.appendChild(css);
    var M = document.getElementById("main"); if (M) new MutationObserver(paint).observe(M, { childList: true });
    /* 정렬 값: 흔적 있는 종목이 먼저, 그 안에서 산 돈이 큰 순. 모르면 null(꼴등) */
    window.__accNow = function (s) { var v = now(s); return !v || v.sc == null ? null : (v.ok ? 1e13 : 0) + v.net; };
    window.__amtNow = function (s) { var v = window.__tvNow ? window.__tvNow(s) : null; return v == null ? AMT[s] : v; };
    window.BXAC.ask = ask; setInterval(tick, 2000); tick();
  }
  return { score: score, start: start };
});
