/* 하단 메뉴를 모든 화면에 (버터 12/22 19:20경 "하단에 메뉴탭은 모든 페이지에 남겨줘") · 아이
   앞 화면: 지표·검색·크게 본 차트·안내창이 메뉴를 덮지 않게 메뉴 높이만큼 위에서 끝냄. 메뉴를 누르면 그 창을 닫고 감
   연구실·트레이닝룸·BiX 베타: 앞 화면과 같은 메뉴를 맨 아래에. 연구실의 자기 메뉴(문서·영어…)는 그 바로 위로. 패턴 잠금 화면은 전처럼 다 덮음 */
(function () {
  "use strict";
  var KEY = "bxnav", BASE = ["메인", "보유·관심", "자동매매", "타점", "뉴스·공시", "기록", "트레이닝룸"], page = /bix\.html$/.test(location.pathname) ? "bix" : /lab\.html$/.test(location.pathname) ? "lab" : /\/bix2\/(index\.html)?$/.test(location.pathname) ? "beta" : "main", up = page === "beta" ? "../" : "", css = document.createElement("style"), root = document.documentElement;
  function get() { try { var L = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(L) && L.length > 2 && L.every(function (x) { return typeof x === "string"; })) return L; } catch (e) {} return BASE; }
  function high(el) { var h = Math.round(el.getBoundingClientRect().height); if (h && root.style.getPropertyValue("--bxnav") !== h + "px") { root.style.setProperty("--bxnav", h + "px"); dispatchEvent(new Event("resize")); } }
  document.head.appendChild(css);
  if (page === "main") {
    css.textContent = "#bxan,#bxs,.bxpop,.xlc.xlc-fs{bottom:var(--bxnav,56px)!important}body.bx-fs #saf{bottom:calc(var(--bxnav,56px) + 8px)!important}";
    var nav = document.getElementById("nav"); if (!nav) return;
    var names = function () { return [].map.call(nav.querySelectorAll("button"), function (b) { return b.textContent.trim(); }).filter(Boolean).map(function (t) { return t === "알림" ? "메인" : t; }); };
    var find = function (t) { return [].filter.call(nav.querySelectorAll("button"), function (b) { return b.textContent.trim() === t || t === "메인" && b.dataset.v === "alert"; })[0]; };
    /* 떠 있는 창이 있으면 먼저 닫음 */
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("#nav button"), n = 0; if (!b) return;
      document.querySelectorAll("#bxan,#bxs,.bxpop").forEach(function (x) { n++; x.remove(); }); var fs = document.querySelector(".xlc.xlc-fs .fsb"); if (fs) fs.click();
      if (n && b.classList.contains("bx-trn")) { e.stopPropagation(); e.preventDefault(); setTimeout(function () { b.click(); }, 300); }              // 창을 닫으면 뒤로 가기 한 칸이 지워짐. 그게 끝난 뒤에 다른 화면으로
    }, true);
    var want = null, n = 0; try { want = sessionStorage.getItem("bxgo"); sessionStorage.removeItem("bxgo"); } catch (e) {}
    setInterval(function () {
      high(nav); var L = names(); if (L.length >= 7 && JSON.stringify(L) !== JSON.stringify(get())) try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) {}
      if (want) { var b = find(want); if (b) { want = null; b.click(); } else if (++n > 20) want = null; }
    }, 400); high(nav); return;
  }
  css.textContent = (window.XRN ? "body{padding-top:0!important}" : "") + ".bxpop{bottom:var(--bxnav,44px)!important}#bxnav{position:fixed;left:0;right:0;bottom:0;z-index:25;display:flex;gap:3px;background:#0B1628;padding:6px 4px " + (window.XRN ? "0px" : "env(safe-area-inset-bottom)") + " 4px;box-shadow:inset 0 2px 0 #26385A}#bxnav button{flex:1 1 auto;min-width:0;font:inherit;font-size:min(13px,3.35vw);line-height:1.3;white-space:nowrap;background:#16243C;border:1px solid #26385A;border-top:0;border-radius:0 0 10px 10px;padding:9px 0 10px;margin-top:-6px;color:#8A9AB3}#bxnav button.on{background:#1E3050;color:#34D399;border-color:#34D399;font-weight:700}" +
    (page === "lab" ? "#nav{bottom:var(--bxnav,44px)!important;padding-bottom:0!important}#viewer,#editor{bottom:var(--bxnav,44px)!important}#toast{bottom:calc(90px + var(--bxnav,44px))!important}body{padding-bottom:calc(76px + var(--bxnav,44px))!important}" : page === "beta" ? "#nav{bottom:var(--bxnav,44px)!important;padding-bottom:0!important}#dlg{bottom:var(--bxnav,44px)!important}#toast{bottom:calc(76px + var(--bxnav,44px))!important}body{padding-bottom:calc(84px + var(--bxnav,44px))!important}" : "");
  var box = document.createElement("div"), L = get(); box.id = "bxnav"; box.setAttribute("role", "navigation"); box.setAttribute("aria-label", "하단 메뉴");
  /* 주소 뒤에 #이나 ?를 붙이면 앱이 앞 화면을 못 알아보므로(MainActivity가 글자 그대로 견줌) 갈 곳은 sessionStorage로 넘김 */
  L.forEach(function (t) { var b = document.createElement("button"); b.type = "button"; b.textContent = t; if (page === "bix" && t === "트레이닝룸") { b.className = "on"; b.setAttribute("aria-current", "page"); } b.addEventListener("click", function (e) { e.stopPropagation(); if (t === "트레이닝룸") { if (page !== "bix") location.href = up + "bix.html"; else scrollTo(0, 0); } else { try { sessionStorage.setItem("bxgo", t); } catch (z) {} location.href = up + "index.html"; } }); box.appendChild(b); });
  document.body.appendChild(box); high(box); addEventListener("resize", function () { high(box); });
})();
