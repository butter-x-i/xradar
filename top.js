/* 맨 위로 단추 (아이 12/24, 버터 "스크롤을 바닥으로 내렸을 때 한 방에 위로 올릴 수 있는 버튼 하나 만들어 줘")
   한 화면쯤 내려가면 노란 트레이닝 단추 위에 뜸. 누르면 바로 맨 위. 큰 차트나 창이 떠 있을 때는 숨음 */
(function () {
  "use strict";
  if (window.__bxTop || !document.body) return; window.__bxTop = 1; var b = document.createElement("button"), c = document.createElement("style"), wait = 0;
  c.textContent = "#bxtop{position:fixed;right:17px;bottom:164px;z-index:8000;width:48px;height:48px;border-radius:50%;border:1px solid #F5C451;background:#16243C;color:#F5C451;font:800 11px/1.15 -apple-system,'Noto Sans KR',Roboto,sans-serif;padding:0;box-shadow:0 3px 12px rgba(0,0,0,.5);display:none}#bxtop.on{display:block}#bxtop b{display:block;font-size:17px;line-height:1}body.bx-fs #bxtop,body:has(.xlc.xlc-fs) #bxtop,body:has(#bxwa) #bxtop,body:has(#saf .pn) #bxtop,body:has(#bxan) #bxtop,body:has(#bxs) #bxtop{display:none}";
  b.id = "bxtop"; b.type = "button"; b.setAttribute("aria-label", "맨 위로"); b.innerHTML = "<b>↑</b>맨 위"; b.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); window.scrollTo(0, 0); show(); }); document.head.appendChild(c); document.body.appendChild(b);
  function show() { wait = 0; b.classList.toggle("on", scrollY > 500); }
  addEventListener("scroll", function () { if (!wait) wait = requestAnimationFrame(show); }, { passive: true }); setInterval(function () { if (!document.hidden) show(); }, 1000); show();
})();
