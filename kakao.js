/* BiX 카카오 바로가기 고침 (엑스 12/22) · 버터 "VBIO가 앱이 아니고 웹에서 떠"
   앱은 종목의 국제 번호(ISIN)를 찾아야 카카오 앱으로 보내요. 주식을 병합하면 번호가 바뀌는데, 앱이 새 번호를 못 찾으면 웹으로 열려요.
   번호표(isin.js)와 여기 적은 종목만, 앱이 쓰는 것과 같은 카카오 주소에 새 번호를 넣어 열어요. 나머지 종목은 손대지 않아요.
   번호 출처: 회사가 낸 병합 공시의 새 CUSIP 앞에 US, 뒤에 확인 숫자 (VBIO: 11/30 4주를 1주로, 918942301) */
(function () {
  "use strict";
  if (!window.XRN) return; var FIX = window.BXKK = {}, last = 0;
  (window.BXKI || "").replace(/([A-Z]+):([A-Z0-9]{12})/g, function (_, s, i) { FIX[s] = i; }); FIX.VBIO = "US9189423018";   // isin.js: 확인된 번호표 (아이 12/22, 버터 "웹으로 열리는게 너무 많다")
  window.addEventListener("click", function (e) {
    var t = e.target && e.target.closest && e.target.closest('.xk,[data-ks],#lead [data-lu],.xtp-sym,.xtp-k,.xtp-one,a[href*="kakaopaysec.com/stock/info/"]'), row, m; if (!t) return;
    var A = e.target.closest("[data-a]"); if (A && A.dataset.a !== "kakao" && !t.classList.contains("xtp-k")) return;   // 기사 링크는 그대로 · data-a="kakao"는 베타의 카카오 단추 (버터 12/22 23:44 "SOC이게 웹으로가")
    row = t.closest("[data-u]"); m = /\/info\/(\d+)\/([A-Z.]{1,8})\//.exec(t.dataset.u || t.dataset.ku || t.dataset.lu || t.href || row && row.dataset.u || ""); if (!m || !FIX[m[2]]) return;
    e.stopImmediatePropagation(); e.preventDefault(); if (Date.now() - last < 1500) return; last = Date.now();
    location.href = "https://link.kakaopay.com/p/mts/stock?is_deferred_link=true&stock_id=" + m[2] + "&exchange_id=" + m[1] + "&isin_code=" + FIX[m[2]] + "&on=false&t_ch=paysec.stkdetail_simple.bottom&t_obj=paysec.stkdetail";
  }, true);
})();
