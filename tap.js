/* 타점 화면에서 글로만 나오던 줄의 종목을 누를 수 있게 (아이, 버터 12/23 00:37 "티커 눌러지지도 않아", 5🧡 최저가)
   봇이 여러 종목을 한 카드에 글로 보내면 앱이 종목인 줄 몰라서 안 눌렸어요. "종목 … $값" 모양인 줄만 찾아서
   종목을 누르면 메인의 그 종목으로, 카카오 단추를 누르면 카카오로 가요 (kakao.js가 번호표로 열어요). 글과 순서는 그대로 */
(function () {
  "use strict";
  var EX = {}, X = window.BXKX || {}, busy = false, KAK = '<svg viewBox="0 0 24 24" width="14" height="14"><path fill="#191919" d="M12 4C6.8 4 3 7.1 3 10.9c0 2.4 1.6 4.5 4 5.7l-1 3.9c-.1.3.3.6.6.4l4.6-3.1c.3 0 .5 0 .8 0 5.2 0 9-3.1 9-6.9S17.2 4 12 4z"/></svg>';
  Object.keys(X).forEach(function (n) { X[n].split(" ").forEach(function (s) { EX[s] = 1; }); });
  function find(t) {                                                                                                    // 줄에서 종목 찾기: 괄호 안 → 맨 앞 영어. 값($)이 있는 줄만
    var i = t.search(/\s\$\d/); if (i < 0) return null; var h = t.slice(0, i), m = /\(([A-Z]{1,5}(?:\.[A-Z])?)\)/.exec(h) || /^[^A-Za-z(]*?([A-Z]{1,5}(?:\.[A-Z])?)(?=[\s·]|$)/.exec(h);
    return m ? { s: m[1], from: m.index + m[0].indexOf(m[1]) } : null;
  }
  function fix() {
    var box = document.getElementById("xtp"); if (!box || busy) return; busy = true;
    try {
      box.querySelectorAll(".xtp-hd").forEach(function (d) {
        if (d.__bxt) return; d.__bxt = 1; [].slice.call(d.childNodes).forEach(function (n) {
          if (n.nodeType !== 3) return; var f = find(n.data); if (!f) return; var a = n.splitText(f.from), b = a.splitText(f.s.length), e = document.createElement("span"), k;
          e.className = "bx-tap"; e.dataset.bxt = f.s; e.setAttribute("role", "button"); e.textContent = f.s; a.replaceWith(e);
          if (EX[f.s]) { k = document.createElement("button"); k.type = "button"; k.className = "xk xtp-k bx-tk2"; k.dataset.s = f.s; k.setAttribute("aria-label", f.s + " 카카오"); k.innerHTML = KAK; e.after(k); if (b.data.charAt(0) === ")") k.before(document.createTextNode(")")), b.data = b.data.slice(1); }
        });
      });
    } finally { busy = false; }
  }
  document.addEventListener("click", function (e) { var t = e.target.closest && e.target.closest("#xtp .bx-tap[data-bxt]"); if (!t || !window.bixGoMain) return; e.stopPropagation(); e.preventDefault(); window.bixGoMain(t.dataset.bxt); }, true);
  var c = document.createElement("style"); c.textContent = "#xtp .bx-tap{color:#E8EEF8;font-weight:800;text-decoration:underline;text-decoration-color:#4A5D80;text-underline-offset:3px;cursor:pointer;display:inline-block;padding:5px 2px}#xtp .bx-tk2{vertical-align:middle;margin:0 4px}"; document.head.appendChild(c);
  (function wait() { var box = document.getElementById("xtp"); if (!box) return setTimeout(wait, 400); new MutationObserver(fix).observe(box, { childList: true, subtree: true }); fix(); })();
})();
