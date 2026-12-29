/* 보유·관심 화면에 "안 들고 있어요" 단추 (와이 12/29, 버터 22:32 "안 들고 있다라고 표시를 해도 보유에 계속 떠"). own.js의 no를 부름: 산 기록을 지우고 나우, 튜터, 보유, 메인 카드에서 모두 뺌
   주문과 한투 잔고는 안 건드림. 끄기: index.html에서 이 파일 줄 하나를 지움 */
(function () {
  "use strict";
  var W = window.BXOW, U = null, bar, css; if (!W || !W.no || !document.body) return;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function say(u) {
    if (!bar) { bar = document.createElement("div"); bar.id = "bxno"; bar.setAttribute("role", "status"); bar.addEventListener("click", function (e) { if (e.target.closest("button") && U) { W.yes(U); if (U.g && window.__bxGuide && __bxGuide.st) { __bxGuide.st()[U.s] = U.g; keep(); } U = null; bar.style.display = "none"; } }); document.body.appendChild(bar); }
    U = u; bar.innerHTML = "<span>" + esc(u.s) + (u.ok ? " 보유와 알림에서 뺐어요" : " 못 지웠어요. 폰 저장 공간을 봐 주세요") + "</span>" + (u.ok ? '<button type="button">되돌리기</button>' : ""); bar.style.display = "flex"; setTimeout(function () { if (U === u) { U = null; bar.style.display = "none"; } }, 1e4);
  }
  function keep() { try { localStorage.setItem("bx:guide", JSON.stringify(__bxGuide.st())); } catch (e) {} }
  function add() {
    [].forEach.call(document.querySelectorAll("#xmy .mc[data-g]"), function (c) { var b = c.querySelector(".b"); if (b && !b.querySelector("[data-no]")) b.insertAdjacentHTML("beforeend", '<button type="button" class="no" data-no="' + esc(c.dataset.g) + '">안 들고 있어요</button>'); });
    if (document.body.classList.contains("xv-hold")) [].forEach.call(document.querySelectorAll("#main .row[data-s] .hold"), function (h) { var s = h.closest(".row").dataset.s; if (W.isNo(s)) h.closest(".row").remove(); else if (!h.parentNode.querySelector("[data-no]")) h.insertAdjacentHTML("afterend", ' <button type="button" class="no" data-no="' + esc(s) + '">안 들고 있어요</button>'); });
    else [].forEach.call(document.querySelectorAll("#main .row[data-s] .hold"), function (h) { if (W.isNo(h.closest(".row").dataset.s)) h.remove(); });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-no]"), s, u, G; if (!b) return; e.stopPropagation(); e.preventDefault(); s = b.dataset.no; G = window.__bxGuide && __bxGuide.st ? __bxGuide.st() : {};
    u = W.no(s); if (G[s]) { u.g = G[s]; delete G[s]; keep(); } var c = b.closest(".mc"); if (c && u.ok) c.remove(); add(); say(u);
  }, true);
  css = document.createElement("style"); css.textContent = "#xmy .mc .b{flex-wrap:wrap}#xmy button.no,#main button.no{min-height:40px;padding:0 12px;border:1px solid #FF6B6B;border-radius:14px;background:transparent;color:#FF8C8C;font:700 13px/1.2 -apple-system,'Noto Sans KR',Roboto,sans-serif}#bxno{position:fixed;left:10px;right:10px;bottom:calc(var(--bxnav,56px) + 10px);z-index:9000;display:none;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-radius:14px;background:#E8EEF8;color:#0B1628;font:700 14px/1.4 -apple-system,'Noto Sans KR',Roboto,sans-serif}#bxno button{flex:none;min-height:44px;padding:0 14px;border:0;border-radius:10px;background:#0B1628;color:#fff;font:inherit}";
  document.head.appendChild(css); setInterval(function () { if (!document.hidden) add(); }, 500); add();
})();
