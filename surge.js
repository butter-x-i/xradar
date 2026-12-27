/* 📈 급등 이력 (아이 위클리 → 와이 12/28, 버터 "위클리 공유해. 와이한테도 그거 반영해서 앱 고쳐야 될 거 아니야. 급등의 이력")
   surge.json = {d 기준일, s: {티커: [이번 주 순서(0 = 없음), 1년 횟수, 2년 횟수, 마지막 뒤 거래일, 평균 간격, 급등일들]}}. p = 최근 5거래일 안에 급등한 것 [티커, 종가, 며칠 전, 위험] (장 열기 전 후보). 매주 일요일 이 파일만 새로 바꿈
   급등 = 하루 고가가 전날 종가의 1.3배 이상, 거래대금 5백만 달러 이상, 3거래일 안은 한 번. 야후 일봉. 보기만: 주문·소리·알림·봇은 안 건드림
   메인은 차트 아래에 붙음. 베타 차트에는 이미 이력 칸(hist.js)이 있어 목록만 엶. 끄기: 이 파일 줄 하나를 지움 */
(function () {
  "use strict";
  if (typeof document === "undefined" || window.BXSG) return;
  var D = null, BETA = /\/bix2\/(index\.html)?$/.test(location.pathname), src = (document.currentScript || {}).src || "surge.js", OPEN = {};
  function md(d) { return +d.slice(4, 6) + "/" + +d.slice(6, 8); }
  function ms(d) { return Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var css = document.createElement("style");
  css.textContent = ".sgz{margin:8px 0 4px;background:#13233D;border:1px solid #2B3D5C;border-radius:12px;padding:10px 12px;font:14px/1.45 -apple-system,'Noto Sans KR',Roboto,sans-serif;color:#E8EEF8}.xlc-fs .sgz{display:none}.sgz .h{display:flex;justify-content:space-between;font-size:13px;color:#A9B5C9;font-weight:700}.sgz .h em{font-style:normal;color:#F5C451}.sgz .a{display:block;font-size:17px;margin-top:2px}.sgz p{margin:2px 0 0;color:#C9D3E3}.sgz svg{display:block;width:100%;height:34px;margin-top:8px}.sgz .yr{display:flex;justify-content:space-between;font-size:12px;color:#8C9BB4}.sgz button{min-height:44px;width:100%;margin-top:8px;border:1px solid #3B4C69;background:#0B1628;color:#E8EEF8;border-radius:10px;font:700 13.5px/1.2 -apple-system,'Noto Sans KR',Roboto,sans-serif}.sgz .dl{font-size:13px;color:#C9D3E3;margin-top:6px}" +
    "#sgp .in{max-height:86%;overflow-y:auto;padding:14px;overscroll-behavior:contain}#sgp .tp{display:flex;align-items:center;gap:8px}#sgp .tp b{flex:1;font-size:18px}#sgp .tp button{min-width:44px;height:44px;border:1px solid #3B4C69;border-radius:10px;background:#0B1628;color:#fff;font-size:15px}#sgp p{color:#A9B5C9;font-size:13px;margin:6px 0}#sgp .li{display:grid;grid-template-columns:30px 1fr auto;gap:8px;align-items:center;min-height:50px;border-top:1px solid #24344F}#sgp .li i{font-style:normal;color:#F5C451;font-weight:700}#sgp .li b{font-size:16px;color:#fff}#sgp .li small{display:block;font-size:12.5px;color:#A9B5C9}#sgp .li span{text-align:right;font-size:14px;color:#fff}#sgp .li em{font-style:normal;font-size:12px;color:#34D399;margin-left:6px}";
  document.head.appendChild(css);
  function strip(L) { var e = ms(D.d.replace(/-/g, "")), a = e - 730 * 864e5; return '<svg viewBox="0 0 300 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 29H300" stroke="#3B4C69"/><path d="M150 25V33" stroke="#3B4C69"/>' + L.map(function (d) { var x = Math.max(1.5, Math.min(298.5, (ms(d) - a) / (e - a) * 300)).toFixed(1); return '<path d="M' + x + ' 4V29" stroke="#FF6B6B" stroke-width="2.4"/>'; }).join("") + '</svg><div class="yr"><span>2년 전</span><span>1년 전</span><span>' + md(D.d.replace(/-/g, "")) + "</span></div>"; }
  function html(s) {
    var v = D.s[s], h = '<div class="h"><span>📈 급등 이력 (하루 +30% 넘게)</span>' + (v && v[0] ? "<em>이번 주 " + v[0] + "번째</em>" : "") + "</div>"; if (!v) return h + "<p>1년에 세 번 이상 뛴 433종목에는 없어요</p>";
    var L = v[5].split(" "), z = L[L.length - 1];
    h += '<b class="a">1년에 ' + v[1] + "번, 2년에 " + v[2] + "번</b><p>마지막 " + md(z) + (v[4] ? " · 평균 " + Math.round(v[4]) + "거래일마다" : "") + "</p>" + strip(L);
    if (OPEN[s]) h += '<div class="dl">' + L.slice().reverse().map(function (d) { return d.slice(2, 4) + "/" + md(d); }).join(" · ") + "</div><p>" + md(D.d.replace(/-/g, "")) + "까지의 야후 일봉이에요. 지난 기록일 뿐, 또 뛴다는 신호가 아니에요</p>";
    return h + '<button type="button" data-g="o">' + (OPEN[s] ? "접기" : "뛴 날 모두 보기") + "</button>";
  }
  function list() {
    if (!D || document.getElementById("sgp")) return; var on = {}, p = document.createElement("div"); ((window.__xD && window.__xD.items) || []).forEach(function (x) { on[x.s] = 1; });
    p.className = "bxpop"; p.id = "sgp"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "이번 주 급등 이력 순서"); var K = Object.keys(D.s).filter(function (s) { return D.s[s][0]; }).sort(function (a, b) { return D.s[a][0] - D.s[b][0]; });
    p.innerHTML = '<div class="in"><div class="tp"><b>이번 주 급등 이력 ' + K.length + '종목</b><button type="button" data-g="x" aria-label="닫기">✕</button></div><p>아이 위클리의 “먼저 볼 순서”예요. ' + md(D.d.replace(/-/g, "")) + " 종가까지 셌고, 사라는 순서가 아니에요</p>" + K.map(function (s) { var v = D.s[s], L = v[5].split(" "); return '<div class="li"><i>' + v[0] + "</i><div><b>" + esc(s) + "</b>" + (on[s] ? "<em>지금 레이더에 있음</em>" : "") + "<small>마지막 " + md(L[L.length - 1]) + (v[4] ? " · 평균 " + Math.round(v[4]) + "거래일마다" : "") + "</small></div><span>1년 " + v[1] + "번</span></div>"; }).join("") + "</div>";
    p.addEventListener("click", function (e) { e.stopPropagation(); if (e.target === p || e.target.closest('[data-g="x"]')) p.remove(); }); document.body.appendChild(p);
  }
  function sym(n) { var s = ((n.querySelector(".fsn") || {}).textContent || "").trim(), r = n.closest("[data-s]"); return s || (r ? r.dataset.s : ""); }
  function tick() {
    if (BETA || !D || document.hidden) return; [].forEach.call(document.querySelectorAll(".xlc"), function (n) {
      var t = n.querySelector(".mzy") || n.querySelector(".bx-gd"), s, g, h; if (!t || !n.offsetWidth || !(s = sym(n))) return; g = n.querySelector(".sgz");
      if (!g) { g = document.createElement("div"); g.className = "sgz"; g.addEventListener("click", function (e) { e.stopPropagation(); if (e.target.closest('[data-g="o"]')) { var y = sym(n); OPEN[y] = !OPEN[y]; tick(); } }); ["touchstart", "touchmove", "pointerdown", "wheel"].forEach(function (k) { g.addEventListener(k, function (e) { e.stopPropagation(); }, { passive: true }); }); }
      if (t.nextSibling !== g) t.parentNode.insertBefore(g, t.nextSibling); h = html(s); if (g.__h !== h) { g.innerHTML = h; g.__h = h; }
    });
  }
  function get(k) { fetch(src.replace(/surge\.js.*$/, "surge.json") + "?" + Math.floor(Date.now() / 36e5)).then(function (r) { return r.json(); }).then(function (j) { if (j && j.s && j.d) { D = j; tick(); } }).catch(function () { if (k < 5) setTimeout(function () { get(k + 1); }, 6e4); }); }
  window.BXSG = { open: list, ok: function () { return !!D; }, prep: function () { return D && D.p ? { d: md(D.d.replace(/-/g, "")), L: D.p.map(function (x) { var L = (D.s[x[0]] || [])[5]; return { s: x[0], c: x[1], z: L ? md(L.split(" ").pop()) : "", w: x[3] }; }) } : null; }, html: html }; get(0); setInterval(tick, 900);
})();
