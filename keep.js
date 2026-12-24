/* 타점·괴리 카드의 ⚡📐가 깜빡이던 것 고침 (아이 12/24, 버터 영상 "자꾸 깜빡깜빡거리고 있었다 없었다 사라지는 거 좀 고정해서 수정하고")
   앱이 괴리 카드를 1초마다 통째로 새로 그림. sa.js가 그 순간 다시 붙이지만(tpWatch), 바로 앞에 다른 것이 바뀌어 쉬는 중(tpBusy)이면 건너뛰어서 1초 뒤 타이머까지 비었음
   여기서는 쉬지 않고, 화면에 보이기 전에 방금 있던 단추와 순위 글을 그대로 옮겨 붙임 */
(function () {
  "use strict";
  var OLD = {}, RK = {}, busy = false;
  function key(c) { return (c.classList.contains("xgr") ? "g" : "t") + (c.dataset.g || c.dataset.s || ""); }
  function cards(n) { var L = n.matches && n.matches(".xgr[data-g],.xtp-r[data-s]") ? [n] : []; return L.concat([].slice.call(n.querySelectorAll ? n.querySelectorAll(".xgr[data-g],.xtp-r[data-s]") : [])); }
  function keep(c) { var B = [].slice.call(c.querySelectorAll(".bx-z,.bx-sa")); if (B.length) OLD[key(c)] = B; var r = c.querySelector(".xrank"); if (r && r.innerHTML.trim()) RK[key(c)] = r.innerHTML; }
  function fix(box, L) {
    if (busy) return; busy = true;
    try {
      L.forEach(function (m) { [].forEach.call(m.removedNodes, function (n) { if (n.nodeType === 1) cards(n).forEach(keep); }); });
      cards(box).forEach(function (c) { var n = c.querySelector(".n,.xtp-n"), B = OLD[key(c)], r = c.querySelector(".xrank"); if (r && !r.innerHTML.trim() && RK[key(c)]) r.innerHTML = RK[key(c)]; if (!n || !B) return; B.forEach(function (b) { var k = b.classList.contains("bx-sa") ? ".bx-sa" : b.classList.contains("bx-an2") ? ".bx-an2" : ".bx-z:not(.bx-an2)"; if (!b.isConnected && !n.querySelector(k)) n.appendChild(b); }); });
    } catch (e) {} busy = false;
  }
  (function wait() { var box = document.getElementById("xtp"); if (!box) return setTimeout(wait, 400); new MutationObserver(function (L) { fix(box, L); }).observe(box, { childList: true, subtree: true }); })();
})();
