/* 타점 탭 맨 위 "지금 할 일" 한 칸 (와이 12/29, 버터 18:10 "만들어")
   네 구간 타임라인(mzday.js의 S4)에서 지금 구간의 할 일 하나만 크게 보여 주고, 체크하면 다음 것으로 넘어감. 체크는 세로 막대와 같은 곳에 저장됨
   사라는 신호가 아님. 알림 목록은 안 건드림. 끄기: index.html에서 이 파일 줄 하나를 지움 */
(function () {
  "use strict";
  if (!window.__mzTodo) return; var B, ALL = false, sig = "", css = document.createElement("style");
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function on() { var v = document.querySelector("nav button.on"), x = document.getElementById("xtp"); return !!(v && v.dataset.pg === "tp" && x && x.style.display !== "none"); }
  function row(q) { return '<label class="' + (q.ok ? "ok" : "") + '"><input type="checkbox" data-c="' + q.k + '"' + (q.ok ? " checked" : "") + "><span>" + esc(q.n) + "</span></label>"; }
  function draw() {
    var y = on(), x = document.getElementById("xtp"); if (!y) { if (B) B.style.display = "none"; return; }
    if (!B) { B = document.createElement("section"); B.id = "bxnow"; B.setAttribute("aria-label", "지금 할 일"); }
    if (B.nextElementSibling !== x) x.parentNode.insertBefore(B, x); B.style.display = "";
    var t = window.__mzTodo(), n = t.L.filter(function (q) { return q.ok; }).length, nx = t.L.filter(function (q) { return !q.ok; })[0], g = t.t + t.rest + ALL + t.L.map(function (q) { return +q.ok; }).join(""); if (g === sig) return; sig = g;
    B.innerHTML = '<div class="h"><b>⚡ ' + (t.rest ? "다음 장 준비" : "지금 할 일") + "</b><em>" + (t.rest ? "" : t.w + " · ") + n + "/" + t.L.length + '</em></div><div class="p">' + esc(t.t) + "</div>" + (ALL ? t.L.map(row).join("") : nx ? row(nx) : '<p>이 구간 할 일을 다 했어요</p>') + '<div class="b"><button type="button" data-n="a">' + (ALL ? "접기" : "이 구간 " + t.L.length + "개 다 보기") + '</button><button type="button" data-n="t">하루 타임라인</button></div>';
  }
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("#bxnow [data-n]"); if (!b) return; if (b.dataset.n === "a") { ALL = !ALL; draw(); } else window.__mzOpen(-1); });
  document.addEventListener("change", function (e) { if (!e.target.closest || !e.target.closest("#bxnow")) return; window.__mzTodo(e.target.dataset.c, e.target.checked); draw(); });
  css.textContent = "#bxnow{margin:8px 10px 10px;padding:10px 12px;border:1.5px solid #F5C451;border-radius:14px;background:#3A2E0E;color:#FFF3CF}#bxnow .h{display:flex;justify-content:space-between;align-items:baseline;gap:8px}#bxnow .h b{font-size:15px;color:#FFE27A;white-space:nowrap}#bxnow em{font-style:normal;font-weight:700;font-size:12.5px;color:#F5C451;white-space:nowrap}#bxnow .p{font-size:13px;line-height:1.4;color:#F2E3BC;margin-top:3px;word-break:keep-all}#bxnow p{margin:10px 0;font-size:15px}" +
    "#bxnow label{display:flex;gap:11px;align-items:center;min-height:48px;cursor:pointer}#bxnow input{flex:none;width:24px;height:24px;margin:0;accent-color:#34D399}#bxnow label span{font-size:16px;font-weight:700;line-height:1.35;color:#fff;word-break:keep-all}#bxnow label.ok span{color:#B9A97A;font-weight:400}#bxnow .b{display:flex;gap:6px;margin-top:4px}#bxnow button{flex:1;min-height:44px;padding:0 6px;border:1px solid #7A6326;border-radius:10px;background:transparent;color:#FFF3CF;font:700 13px/1.2 -apple-system,'Noto Sans KR',Roboto,sans-serif;white-space:nowrap}";
  document.head.appendChild(css);
  addEventListener("click", function () { setTimeout(draw, 0); setTimeout(draw, 80); }, true); setInterval(function () { if (!document.hidden) draw(); }, 700); draw();
})();
