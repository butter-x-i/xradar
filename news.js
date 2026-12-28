/* 📰 뉴스 칸 (버터 12/28 12:04 "뉴스는 앱에 칸으로 게시") · 와이
   news.json = {t 확인한 때(한국 시각), L: [[티커, 한 줄, 날짜, 기사 주소]], m: [[병합된 값으로 거래되는 날, [다른 종목과 몇 주를 1주로]]]}. 와이가 아침마다 이 파일만 바꿈
   메인에는 접히는 칸, 차트 아래에는 그 종목 것만, 장 전 후보에도 한 줄. 보기만: 주문·소리·알림·봇은 안 건드림. 끄기: 이 파일 줄 하나를 지움 */
(function () {
  "use strict";
  if (typeof document === "undefined" || window.BXNW) return;
  var D = null, OPEN = false, box = null, src = (document.currentScript || {}).src || "news.js", BETA = /\/bix2\/(index\.html)?$/.test(location.pathname);
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function when() { var a = Date.parse(D.t + ":00+09:00"), o = Date.now() - a, d = D.t.slice(5, 10).split("-"); return +d[0] + "/" + +d[1] + " " + D.t.slice(11) + " 확인" + (o > 20 * 36e5 ? " · 새로 확인 전" : ""); }
  function live() { return !!D && D.L.length > 0 && Date.now() - Date.parse(D.t + ":00+09:00") < 4 * 864e5; }
  function url(u) { return /^https:\/\//.test(u || "") ? u : ""; }
  function of(s) { return live() ? D.L.filter(function (x) { return x[0] === s; }) : []; }
  function row(x, name) { var u = url(x[3]); return '<div class="nw-r">' + (name ? "<b>" + esc(x[0]) + "</b>" : "") + "<em>" + esc(x[2]) + "</em><p>" + esc(x[1]) + (u ? ' <a href="' + esc(u) + '" target="_blank" rel="noopener">기사</a>' : "") + "</p></div>"; }
  var css = document.createElement("style");
  css.textContent = "#bxnw,.nwz{background:#111D33;border:1px solid #1E2E4C;border-radius:16px;padding:10px 12px;margin:8px 0 0;font:14px/1.45 -apple-system,'Noto Sans KR',Roboto,sans-serif;color:#E8EEF8}#bxnw{margin:8px 10px 0}.nwz{border-radius:12px;border-color:#5A4A1C;background:#13233D}.xlc-fs .nwz{display:none}#bxnw .nw-h{display:flex;align-items:center;gap:6px;width:100%;min-height:44px;margin:-6px 0;padding:0;border:0;background:none;color:#E8EEF8;font:700 16px/1.2 -apple-system,'Noto Sans KR',Roboto,sans-serif;text-align:left}#bxnw .nw-h small{flex:1;font-size:12px;font-weight:400;color:#8C9BB4;text-align:right}" +
    ".nw-r{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;padding:8px 0;border-top:1px solid #1E2E4C}.nw-r b{font-size:16px;color:#fff}.nw-r em{font-style:normal;font-size:12.5px;font-weight:700;color:#F5C451}.nw-r p{flex-basis:100%;margin:0;color:#C9D3E3}.nw-r a{display:inline-block;padding:4px 8px;margin:-4px 0;color:#6CA6FF;text-decoration:underline}.nw-f{margin:6px 0 0;font-size:12.5px;color:#8C9BB4}.nwz .t{font-size:13px;font-weight:700;color:#F5C451;margin-bottom:6px}";
  document.head.appendChild(css);
  function html() {
    return '<button type="button" class="nw-h" aria-expanded="' + OPEN + '">📰 오늘 뉴스 ' + D.L.length + "종목<small>" + when() + " " + (OPEN ? "▲" : "▼") + "</small></button>" + (OPEN ? '<div style="margin-top:8px">' + D.L.map(function (x) { return row(x, true); }).join("") + "</div>" + (D.m && D.m.length ? '<p class="nw-f">1주로 합치는 다른 종목. ' + D.m.map(function (q) { return "<b>" + esc(q[0]) + "</b> " + q[1].map(esc).join(", "); }).join(" · ") + ". 그날 값이 크게 뛰어 보여도 급등이 아닐 수 있어요</p>" : "") + '<p class="nw-f">장 전 후보만 확인했어요. 여기 없다고 악재가 없는 것은 아니에요. 사라는 목록이 아니에요</p>' : "");
  }
  function shown() { var v = document.querySelector("nav button.on"), x = document.getElementById("xtp"), m = document.getElementById("main"); return !!(m && v && v.dataset.v === "alert" && m.style.display !== "none" && !(x && x.style.display !== "none")); }
  function main() {
    if (BETA) return; if (!live() || !shown()) { if (box) box.style.display = "none"; return; } var r = document.getElementById("bxcd") || document.getElementById("bxsp") || document.getElementById("bxld"), h; if (!r || !r.parentNode) return;
    if (!box) { box = document.createElement("div"); box.id = "bxnw"; box.addEventListener("click", function (e) { if (e.target.closest(".nw-h")) { OPEN = !OPEN; main(); } }); }
    if (box.nextSibling !== r) r.parentNode.insertBefore(box, r); box.style.display = ""; h = html(); if (box.__h !== h) { box.innerHTML = h; box.__h = h; }
  }
  function sym(n) { var s = ((n.querySelector(".fsn") || {}).textContent || "").trim(), r = n.closest("[data-s]"); return s || (r ? r.dataset.s : ""); }
  function charts() {
    [].forEach.call(document.querySelectorAll(".xlc"), function (n) {
      var t = n.querySelector(".bx-gd"), g = n.querySelector(".nwz"), L, h; if (!t || !n.offsetWidth) return; L = of(sym(n)); if (!L.length) { if (g) g.remove(); return; }
      if (!g) { g = document.createElement("div"); g.className = "nwz"; g.addEventListener("click", function (e) { e.stopPropagation(); }); ["touchstart", "touchmove", "pointerdown", "wheel"].forEach(function (k) { g.addEventListener(k, function (e) { e.stopPropagation(); }, { passive: true }); }); }
      if (t.previousSibling !== g) t.parentNode.insertBefore(g, t); h = '<div class="t">📰 이 종목 뉴스 · ' + when() + "</div>" + L.map(function (x) { return row(x, false); }).join(""); if (g.__h !== h) { g.innerHTML = h; g.__h = h; }
    });
  }
  function tick() { if (document.hidden) return; try { main(); charts(); } catch (e) {} }
  function get() { fetch(src.replace(/news\.js.*$/, "news.json") + "?" + Math.floor(Date.now() / 3e5)).then(function (r) { return r.json(); }).then(function (j) { if (j && Array.isArray(j.L) && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(j.t)) { D = j; try { if (!/\/bix2\//.test(location.pathname)) localStorage.setItem("bx:nw", JSON.stringify(j)); } catch (e) {} tick(); } }).catch(function () {}); }
  window.BXNW = { of: of, line: function (s) { var x = of(s)[0]; return x ? x[2] + " · " + x[1] : ""; } };
  /* 지난번에 받은 것을 먼저 그려 늦게 끼어들지 않게 함 (아이 검수 12/28) */
  try { var P = JSON.parse(localStorage.getItem("bx:nw")); if (P && Array.isArray(P.L) && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(P.t)) D = P; } catch (e) {}
  tick(); get(); setInterval(get, 6e5); setInterval(tick, 1000); document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#nav button")) setTimeout(tick, 75); });
})();
