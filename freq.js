/* 자주 쏜 순 정렬 (와이 12/29, 버터 20:31 "어 만들어" ← "메인 정렬에 자주 쏜 순을 만들어 볼까요?")
   최근 20밤(오늘 밤은 뺌)에 몇 번 쏘았나. 쏨 = 그 밤 안에 전날 본장 끝값보다 +30% 넘게 간 것
   근거와 셈: butter-team 연구/경향지도_1229 (다시보기.py와 같은 셈: 봉 꼬리 말고 몸통, 그 시간 거래 2만 달러·그 밤 30만 달러 넘게)
   보기와 정렬만. 사라는 신호가 아님. 정렬을 골랐을 때만 로빈후드 시간봉을 다섯 종목씩 받고, 그 밤 동안 폰에 적어 두고 다시 씀
   끄기: index.html에서 이 파일 줄과 SORTS 줄을 지움 */
(function (g) {
  "use strict";
  var NN = 20, OFF = {};
  function et(t) {                                                                                                      // 뉴욕 날짜와 시. 서머타임은 날짜마다 한 번만 물어봄
    var k = Math.floor(t / 864e5), o = OFF[k]; if (o == null) { var h = +new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", hourCycle: "h23" }).format(new Date(k * 864e5 + 432e5)); o = OFF[k] = (h - 12) * 36e5; }
    var d = new Date(t + o); return [Math.floor((t + o) / 864e5), d.getUTCHours()];
  }
  function ses(h) { return h >= 20 || h < 4 ? "데이장" : h < 9 ? "프리장" : h < 16 ? "본장" : "애프터"; }
  function night(t) { var e = et(t), d = e[0] + (e[1] >= 20 ? 1 : 0), w = (d + 4) % 7; return d + (w === 6 ? 2 : w === 0 ? 1 : 0); }     // 그 밤이 끝나는 미국 날짜. 주말이면 월요일
  function calc(H, now) {
    var N = {}, reg = {}, cur = night(now), K, D, pc = null, P = [], n = 0;
    H.forEach(function (b) { if (!b || b.interpolated) return; var t = Date.parse(b.begins_at), e = et(t), x = { d: night(t), h: e[1], o: +b.open_price, c: +b.close_price, v: +b.volume }; if (!(x.c > 0)) return; (N[x.d] = N[x.d] || []).push(x); if (e[1] >= 9 && e[1] < 16) reg[x.d] = x.c; });
    K = Object.keys(reg).map(Number).sort(function (a, b) { return a - b; });
    Object.keys(N).map(Number).sort(function (a, b) { return a - b; }).forEach(function (d) { if (reg[d]) return; var q = K.filter(function (k) { return k > d; })[0]; if (q && d < cur) { N[q] = N[d].concat(N[q]); } });       // 본장이 없던 날(쉬는 날)은 다음 밤에 붙임
    D = K.filter(function (d) { return d < cur; }); var from = D.length - NN;
    D.forEach(function (d, i) {
      var L = N[d], p = pc; pc = reg[d]; if (i < from || !p) return; n++; if (L[0].o / p >= 2.5 || L[0].o / p <= .4) return;                    // 병합·분할로 값이 어긋난 밤은 안 셈
      if (L.reduce(function (s, x) { return s + x.c * x.v; }, 0) < 3e5) return; var f = L.filter(function (x) { return x.c * x.v >= 2e4 && Math.max(x.o, x.c) / p >= 1.3; })[0]; if (f) P.push([d, ses(f.h)]);
    });
    var C = {}, top = "", l = P[P.length - 1]; P.forEach(function (x) { C[x[1]] = (C[x[1]] || 0) + 1; }); Object.keys(C).forEach(function (k) { if (!top || C[k] > C[top]) top = k; });
    return { n: n, k: P.length, top: P.length > 1 && C[top] * 2 > P.length ? top : "", last: l ? l[0] : 0, at: l ? l[1] : "", P: P };
  }
  var api = { calc: calc, night: night }; if (typeof module !== "undefined" && module.exports) { module.exports = api; return; } g.BXFQ = api;
  var KEY = "bx:fq", V = {}, VD = 0, TRY = {}, going = 0, goAt = 0, drawn = 0, left = 0, css = document.createElement("style"), MM = document.getElementById("main");
  function same() { var k = night(Date.now()); if (VD === k) return; VD = k; V = {}; TRY = {}; try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.d === k && o.V) V = o.V; } catch (e) {} }
  function keep() { try { localStorage.setItem(KEY, JSON.stringify({ d: VD, V: V })); } catch (e) {} }
  function picked() { var a = document.getElementById("xsortSel"), b = document.querySelector(".bx-x2 select"); return !!(a && a.value === "o:fq" || b && b.value === "fq"); }
  function again(f) { var n = Date.now(); if (window.__xRender && (f || n - drawn > 4e3)) { drawn = n; try { window.__xRender(); } catch (e) {} } }
  function md(d) { var x = new Date(d * 864e5); return (x.getUTCMonth() + 1) + "/" + x.getUTCDate(); }
  function tick() {
    if (document.hidden) return; var n = Date.now(); if (picked()) { same(); if (going && n - goAt > 2e4) going = 0;
      var I = ((window.__xD && window.__xD.items) || []).map(function (x) { return x.s; }).filter(function (s) { return /^[A-Z.]{1,8}$/.test(s) && !V[s]; }), L = I.filter(function (s) { return n - (TRY[s] || 0) > 12e4; }).slice(0, 5); left = I.length;
      if (L.length && !going && window.BXAC && BXAC.ask) { going = 1; goAt = n; L.forEach(function (s) { TRY[s] = n; });
        BXAC.ask("req", ["https://api.robinhood.com/marketdata/historicals/?symbols=" + L.join(",") + "&interval=hour&span=3month&bounds=24_5"], function (d) {
          going = 0; if (!d || !d.results) return; d.results.forEach(function (r) { if (!r || !r.symbol || !(r.historicals || []).length) return; try { var c = calc(r.historicals, Date.now()); V[r.symbol] = [c.k, c.last, c.top, c.at, c.n]; } catch (e) {} });
          L.forEach(function (s) { if (!V[s]) V[s] = [0, 0, "", "", 0]; }); left = I.filter(function (s) { return !V[s]; }).length; keep(); again(left <= 0); paint(); });
      } }
    paint();
  }
  function paint() {
    var y = picked(), h = document.getElementById("sorts"), e = document.getElementById("bxfq"), x = y ? "최근 20밤에 +30% 넘게 쏜 횟수 순" + (left > 0 ? " · " + left + "종목 받는 중" : " · 사라는 신호 아님") : "";
    if (x && h && !e) { e = document.createElement("div"); e.id = "bxfq"; h.after(e); } if (e) { if (e.textContent !== x) e.textContent = x; e.style.display = x ? "" : "none"; }
    document.querySelectorAll("#main .row[data-s]").forEach(function (r) {
      var v = y && V[r.dataset.s], q = r.querySelector(".bx-fq"), z = !v ? "" : !v[4] ? "🎯 지난 기록이 없어요" : v[0] ? "🎯 " + v[4] + "밤에 " + v[0] + "번 쏨" + (v[2] ? " · 주로 " + v[2] : "") + " · 지난번 " + md(v[1]) + (v[2] ? "" : " " + v[3]) : "🎯 " + v[4] + "밤에 쏜 적 없음";
      if (!q) { if (!z) return; q = document.createElement("div"); q.className = "bx-fq"; var c = r.querySelector(".xtv"); c = c && c.closest(".sub"); if (c) c.after(q); else { c = r.querySelector(".nm"); if (!c) return; c.parentNode.appendChild(q); } }
      if (q.textContent !== z) q.textContent = z; q.style.display = z ? "" : "none"; q.classList.toggle("no", !(v && v[0]));
    });
  }
  css.textContent = ".bx-fq{order:8;flex:0 0 100%;font-size:12px;color:#FFD166;font-weight:700}.bx-fq.no{color:#8494AD;font-weight:400}#bxfq{flex:0 0 100%;font-size:11.5px;color:#A9B5C9;padding:2px 0 0}"; document.head.appendChild(css);
  window.__fqNow = function (s) { var v = V[s]; return v && v[4] ? v[0] + (v[0] ? v[1] / 1e6 : 0) : null; };              // 많이 쏜 것부터, 같으면 최근에 쏜 것부터. 모르면 꼴등
  if (MM && window.MutationObserver) new MutationObserver(paint).observe(MM, { childList: true });
  document.addEventListener("change", function (e) { if (e.target.closest && e.target.closest("#sorts")) setTimeout(function () { tick(); again(true); }, 0); }); setInterval(tick, 1500);
})(typeof window !== "undefined" ? window : globalThis);
