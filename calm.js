/* 🧘 화면 흔들림 줄이기 (버터 12/28 01:51 영상 "화면이 위아래로 너무 흔들려") · 와이
   까닭: 상자마다 1~2초 간격으로 따로 끼어들고, 탭을 옮겨도 잠깐 남아 있다가 사라짐
   ① 메인에서만 쓰는 상자는 탭을 옮기는 순간 바로 숨김 ② 처음 열 때와 탭을 옮길 때 상자가 다 모일 때까지 잠깐 가렸다가 한 번에 보임(길어도 0.9초, 처음 열 때 2.6초)
   ③ 맨 위 줄은 지난번 높이만큼 자리를 미리 비움. 보이는 때만 다룸: 자료·주문·소리·알림은 안 건드림. 끄기: 이 파일 줄 하나를 지움 */
(function () {
  "use strict";
  if (window.__bxCalm || !document.body) return; window.__bxCalm = 1;
  var KEY = "bx:hh", B = document.body, H = document.querySelector("header"), N = document.getElementById("nav"), IDS = ["bxnw", "bxcd", "bxsp", "bxld", "xt4", "xtt"], ALL = IDS.concat(["bxw", "main", "xtp"]), hh = {}, was = null, t0 = 0, end = 0, sig = "", same = 0, raf = 0, freed = 0;
  try { hh = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  var css = document.createElement("style"); css.textContent = IDS.map(function (k) { return "body.bxoff #" + k; }).join() + "{display:none!important}" + ALL.map(function (k) { return "body.bxhold #" + k; }).join() + "{opacity:0!important;pointer-events:none!important}" + ALL.map(function (k) { return "#" + k; }).join() + "{transition:opacity .12s}" + (window.XRN ? "body{padding-top:0!important}" : "");   // 앱에서는 위에 앱 단추 줄이 있어 위쪽 여백이 빈 띠로 남고, 내리면 맨 위 줄이 통째로 올라감 (버터 12/28 05:02 영상)
  document.head.appendChild(css);
  function tab() { var v = N && N.querySelector("button.on"), x = document.getElementById("xtp"); if (!v) return "alert"; if (v.dataset.v === "alert" && !(x && x.style.display !== "none")) return "alert"; return v.textContent.trim() || "x"; }
  function shape() { return ALL.map(function (k) { var e = document.getElementById(k); return e ? e.offsetHeight : 0; }).join() + "|" + (H ? H.scrollHeight : 0); }
  function busy() { return document.querySelector(".xlc.xlc-fs,#bxan,#bxs"); }
  function hold(ms) { if (busy()) return; t0 = Date.now(); end = t0 + ms; same = 0; sig = ""; B.classList.add("bxhold"); setTimeout(look, 60); }
  function look() {
    if (!B.classList.contains("bxhold")) return; var n = Date.now(), s = shape(), first = end - t0 > 2e3, ready = !first || document.getElementById("bxld") && document.getElementById("bxsp") && document.getElementById("bxcd") || tab() !== "alert";
    if (s !== sig) { sig = s; same = n; } if (n >= end || ready && n - same >= (first ? 450 : 130)) { B.classList.remove("bxhold"); return; } setTimeout(look, 60);
  }
  /* 맨 위 줄: 이 탭의 지난 높이만큼 비워 두고, 차면 풀어 줌. 4초가 지나도 안 차면 그냥 풂 */
  function room(k) { if (!H) return; H.style.minHeight = hh[k] > 60 && hh[k] < 320 ? hh[k] + "px" : ""; freed = Date.now() + 4e3; }
  function real() { var m = H.style.minHeight, h; H.style.minHeight = ""; h = Math.round(H.getBoundingClientRect().height); H.style.minHeight = m; return h; }
  function keep() { if (!H || document.hidden || busy()) return; var k = tab(), h = real(), n = Date.now(); if (H.style.minHeight && (h >= hh[k] || n > freed)) H.style.minHeight = ""; if (!H.style.minHeight && n > freed && h > 60 && hh[k] !== h) { hh[k] = h; try { localStorage.setItem(KEY, JSON.stringify(hh)); } catch (e) {} } }
  function move() { var k = tab(); if (k === was) return; var f = was === null; was = k; B.classList.toggle("bxoff", k !== "alert"); room(k); hold(f ? 2600 : 900); if (window.__mzPaint) window.__mzPaint(); }
  move(); if (N) new MutationObserver(move).observe(N, { subtree: true, attributes: true, attributeFilter: ["class"] });
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#nav button")) { setTimeout(move, 0); setTimeout(move, 70); } }); setInterval(function () { move(); keep(); }, 500);
})();
