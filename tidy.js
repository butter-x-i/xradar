/* 화면 흔들림 막기와 줄 맞추기 (아이 12/23, 버터 "새로고침할 때마다 앱이 심하게 위아래로 흔들려" · "각 라인 열 좀 맞춰서 가독성 있게 깔끔하게")
   1) 70초마다 목록을 새로 그릴 때 펼쳐 둔 칸(차트·괴리·호가·메모)을 버리지 않고 그대로 옮겨 붙임. 보던 줄은 3초 동안 같은 자리에 붙잡아 둠. 손으로 움직이면 바로 놓음
   2) 카드·머리줄·차트 단추를 같은 칸에 맞춤 (모양만. 숫자와 기준은 안 바꿈)
   끄기: index.html에서 이 파일 줄 하나를 지움 */
(function () {
  "use strict";
  var M = document.getElementById("main"), H = document.querySelector("header"); if (!M || !H || !window.MutationObserver) return;
  function rows() { return [].slice.call(M.querySelectorAll(":scope > .row[data-s]")); }
  function now() { return Date.now(); }

  /* ── 붙잡기 ── */
  var A = null, hand = 0, until = 0, raf = 0, KEEP = 3000, HAND = 700;
  function top(n) { return n.getBoundingClientRect().top; }
  function busy() { return now() - hand < HAND; }
  /* 지금 보는 곳: 머리줄 바로 아래에 걸친 줄과, 그 안의 칸. 맨 위를 보고 있으면 붙잡지 않음 */
  function mark() {
    A = null; if (scrollY < 40) return; var y = H.getBoundingClientRect().bottom + 6, r = rows().filter(function (x) { return x.getBoundingClientRect().bottom > y; })[0]; if (!r || top(r) > innerHeight) return;
    var d = r.querySelector(".det"), k = d && [].slice.call(d.children).filter(function (c) { return c.offsetHeight && c.getBoundingClientRect().bottom > y; })[0]; if (d && top(d) > y) k = null; A = { s: r.dataset.s, y: top(r), k: k, ky: k ? top(k) : 0 };
  }
  function pin() {
    raf = 0; if (!A || busy() || document.querySelector(".xlc.xlc-fs")) { until = 0; loose(); if (!busy()) mark(); return; }
    var k = A.k && A.k.isConnected && A.k.offsetHeight ? A.k : null, r = k ? null : rows().filter(function (x) { return x.dataset.s === A.s; })[0], gap = k ? top(k) - A.ky : r ? top(r) - A.y : 0;
    if (Math.abs(gap) >= 1) scrollBy({ top: gap, left: 0, behavior: "instant" }); if (now() < until) raf = requestAnimationFrame(pin); else if (loose()) pin();
  }
  function loose() { var n = 0; rows().forEach(function (x) { if (x.style.minHeight) { x.style.minHeight = ""; n = 1; } }); return n; }     // 잠깐 붙잡아 둔 높이를 풀고, 그 자리에서 한 번 더 맞춤
  function hold() { until = now() + KEEP; if (!raf) pin(); }
  function touch() { hand = now(); }
  ["touchstart", "touchmove", "wheel", "mousedown", "keydown"].forEach(function (e) { addEventListener(e, touch, { passive: true, capture: true }); });
  addEventListener("scroll", function () { if (busy()) { hand = now(); A = null; } }, { passive: true });                       // 손을 뗀 뒤 미끄러지는 동안도 손으로 침
  function free(o, k) { var f = o[k]; if (f) o[k] = function () { hand = now(); A = null; until = 0; return f.apply(this, arguments); }; }
  free(Element.prototype, "scrollIntoView"); free(window, "scrollTo");                                                            // 알림이나 테마에서 다른 종목으로 데려갈 때는 놓아 줌
  /* 목록 위의 판(대장 후보·살 자리·대장 감지·지속 급등) 높이가 바뀔 때도 보던 줄을 붙잡음 */
  var UP = window.ResizeObserver && new ResizeObserver(function () { if (A && !busy()) hold(); }), seenUp = {};
  if (UP) setInterval(function () { ["bxcd", "bxsp", "bxld", "xt4", "xtt"].forEach(function (k) { var e = document.getElementById(k); if (e && seenUp[k] !== e) { seenUp[k] = e; UP.observe(e); } }); }, 1000);
  setInterval(function () { if (!document.hidden && !busy() && now() > until) mark(); }, 250);

  /* ── 옮겨 붙이기 ── */
  var foc = null; addEventListener("focusin", function (e) { foc = e.target; }); addEventListener("focusout", function () { setTimeout(function () { if (document.activeElement !== foc) foc = null; }, 0); });
  var LATE = "xrank xtv bx-ac bx-fl bx-wb bx-z xb2 pk-tag xgrd xpinb xnb xsell xm-dot xhalt".split(" ");                        // 화면이 뜬 뒤 1초쯤 늦게 붙는 것들
  function first(n) { return n.nodeName + "." + String(n.getAttribute("class") || "").split(" ")[0]; }
  function move(R, N) {
    var a = R.querySelector(":scope > .det"), b = N.querySelector(":scope > .det"); if (N.dataset.moved) return; N.dataset.moved = "1"; N.style.minHeight = R.__h ? R.__h + "px" : "";
    [0, 1, 2].forEach(function (i) {                                                                                               // 시각 칸, 이름 칸, 오른쪽 칸
      var o = R.children[i], n = N.children[i]; if (!o || !n || n.className === "det") return;
      [].slice.call(o.querySelectorAll("*")).forEach(function (x) { var c = LATE.filter(function (k) { return x.classList.contains(k); })[0], y; if (!c) return; y = n.querySelector("." + c); if (y) { if (!y.innerHTML && x.innerHTML) y.innerHTML = x.innerHTML; } else if (x.parentNode === o) { var b4 = x.previousElementSibling, w = null, one; while (b4 && !w) { one = String(b4.getAttribute("class") || "").split(" ")[0]; w = one && n.querySelector(":scope > ." + one); b4 = b4.previousElementSibling; } if (w) w.after(x); else n.appendChild(x); } else if (c === "bx-ac") { y = n.querySelector(".xtv"); if (y) y.after(x); } });
    });
    var g = R.querySelector(".xpl .xgl"), g2 = N.querySelector(".xpl .xgl"); if (g && g2 && /—\s*$/.test(g2.textContent)) g2.innerHTML = g.innerHTML;
    if (!a || !b) return; var F = b.contains(document.activeElement) ? document.activeElement : foc && a.contains(foc) ? foc : null, p, q; if (F) try { p = F.selectionStart; q = F.selectionEnd; } catch (e) {}
    [].slice.call(b.children).forEach(function (n) { var o = [].slice.call(a.children).filter(function (x) { return first(x) === first(n); })[0]; if (o) { if (o.innerHTML !== n.innerHTML && !/xq|xm$/.test(n.className)) { n.style.cssText = o.style.cssText; a.replaceChild(n, o); } } else a.insertBefore(n, a.querySelector(":scope > .btns")); });      // 새 자료에서 나온 줄(단계, 알림 뒤 최고)만 새것으로
    b.replaceWith(a); if (F) try { F.focus({ preventScroll: true }); if (p != null) F.setSelectionRange(p, q); } catch (e) {}                // 메모를 쓰는 중이면 커서도 그대로
  }
  new MutationObserver(function (L) {
    var old = {}, any = 0; L.forEach(function (m) { [].forEach.call(m.removedNodes, function (n) { if (n.nodeType === 1 && n.dataset.s && !n.isConnected && !old[n.dataset.s]) { old[n.dataset.s] = n; any = 1; } }); }); if (!any) return;
    try { rows().forEach(function (n) { var o = old[n.dataset.s]; if (o && o !== n) move(o, n); }); } catch (e) {} lines(); hold();
  }).observe(M, { childList: true });

  /* ── 맨 위 다섯 칸 ── 새로 그리면 1초쯤 알림 종목 순서로 바뀌었다 돌아옴 → 화면에 보이기 전에 방금 전 한투 순위로 되돌림 */
  var LD = document.getElementById("lead"), was = "";
  if (LD) new MutationObserver(function () { if (LD.querySelector("[data-rk]")) was = LD.innerHTML; else if (was && LD.dataset.rk) LD.innerHTML = was; }).observe(LD, { childList: true });

  /* 괴리를 셈한 두 값(로빈·한투 현재가). 앱의 🔀 괴리 화면이 쓰는 글에서 그대로 읽음. 그 화면은 __xD 목록만 보므로 부르는 동안만 화면의 종목으로 바꿔 줌
     버터 12/24 "내가 언제 괴리에 가격 없애고 호가 넣으라고 했어" */
  var P2 = {}, p2At = 0;
  function pair() {
    if (now() - p2At < 900 || !window.__gapHTML || !window.__gapNow) return P2; p2At = now(); var D0 = window.__xD, m = {}, L = [], o = {}, h = ""; if (!D0) return P2; (D0.items || []).forEach(function (x) { m[x.s] = x; });
    rows().forEach(function (r) { var s = r.dataset.s; if (window.__gapNow(s) != null) L.push(m[s] || { s: s, url: r.dataset.u || "" }); }); if (!L.length) return P2 = o;
    try { window.__xD = { items: L, gap: [] }; h = window.__gapHTML(); } catch (e) {} finally { window.__xD = D0; }
    h.split('<div class="xgr ').slice(1).forEach(function (c) { var s = (/data-g="([^"]+)"/.exec(c) || [])[1], a = /현재가 \(로빈\)<\/small><b>([^<]+)</.exec(c), b = /한투 현재가 ([^<\s]+)/.exec(c); if (a && b && !o[s]) o[s] = [a[1], b[1]]; }); return P2 = o;
  }
  /* ── 줄 맞추기 ── 알림가 · 현재가 · 괴리 · 두 값(로빈·한투)을 카드 맨 아래 네 칸으로 (글은 원래 줄에서 그대로 베낌) */
  function lines() {
    var p2 = pair(); rows().forEach(function (r) {
      if (!r.style.minHeight) r.__h = r.querySelector(":scope > .det") ? 0 : r.offsetHeight; var l = r.querySelector(".sub.xpl"), b = r.querySelector(":scope > .bx-pl"), x, t, h; if (!l) return;
      t = l.textContent; x = /알림가\s*(\S+)\s*·\s*(\S+)\s*(\S+)/.exec(t); if (!x) return; var g = l.querySelector(".xgl"), more = /타점\s*(\$[\d.]+)/.exec(t); var q = g ? g.querySelectorAll("b") : [], w = g && g.querySelector("small"); w = w ? " " + w.textContent.replace(/[()]/g, "") : "";
      h = "<div><small>알림가</small><b>" + x[1] + "</b></div><div><small>" + x[2] + "</small><b>" + x[3] + "</b></div><div><small>괴리" + w + "</small>" + (q[0] ? q[0].outerHTML : "<b>—</b>") + "</div><div class=\"bx-2p\"><small>로빈 <b>" + (p2[r.dataset.s] || ["—"])[0] + "</b></small><small>한투 <b>" + (p2[r.dataset.s] || ["", "—"])[1] + "</b></small></div>" + (more ? "<div><small>타점</small><b>" + more[1] + "</b></div>" : "");
      if (!b) { b = document.createElement("div"); b.className = "bx-pl"; var d = r.querySelector(":scope > .det"); r.insertBefore(b, d); r.classList.add("bx-td"); } if (b.__h !== h) { b.innerHTML = h; b.__h = h; }
    });
  }
  setInterval(function () { if (!document.hidden) lines(); }, 500);

  var R = "main#main .row.bx-td", css = document.createElement("style"); css.textContent =
    /* 카드: 위 한 줄(단계·시각) / 왼쪽 이름과 오름폭 / 오른쪽 고정 폭 / 아래 네 칸 */
    R + "{grid-template-columns:minmax(0,1fr) 122px!important;gap:6px 10px!important;padding:10px 12px!important;align-items:start}" +
    R + ">.t{grid-column:1/-1;display:flex;align-items:center;gap:7px;font-size:12.5px!important;white-space:nowrap;overflow:hidden;padding-bottom:6px;border-bottom:1px solid #1E2E4C;font-variant-numeric:tabular-nums}" +
    R + ">.t small{display:inline!important;margin:0!important;font-size:11px!important;flex:none}" + R + ">.t .xst{flex-direction:row!important;align-items:center!important;gap:5px!important;margin:0!important;flex:none}" + R + ">.t .xst b{font-size:12px!important}" + R + ">.t .xnb{margin:0!important;max-width:none!important;white-space:nowrap!important}" +
    R + ">div:nth-child(2){display:flex;flex-wrap:wrap;align-items:center;gap:4px 5px}" + R + ">div:nth-child(2)>*{margin:0!important}" + R + ">div:nth-child(2):before{content:'';order:4;flex:0 0 100%;height:0}" +
    R + " .xpinb{order:0}" + R + " .nm{order:1;font-size:18px!important;line-height:1.2}" + R + " .xk{order:2;width:24px;height:24px}" + R + " .bx-z{order:3;height:24px;min-width:24px;padding:0 5px}" + R + " .xm-dot{order:3}" + R + " .pk-tag{order:5;font-size:11px;padding:1px 6px}" + R + " .xgrd{order:6}" +
    R + ">div:nth-child(2)>.sub{order:7;flex:0 0 100%;display:flex;flex-wrap:wrap;align-items:baseline;gap:1px 6px}" + R + ">div:nth-child(2)>.sub>b{font-size:15px;font-variant-numeric:tabular-nums}" + R + " .bx-ac{margin:0!important}" + R + " .bx-fl{order:8;flex:0 0 100%}" + R + " .hold{order:9}" + R + ">div:nth-child(2)>.sub.xpl{display:none}" +
    R + ">.r{display:flex;flex-wrap:wrap;gap:4px 6px;justify-content:space-between}" + R + ">.r>*{margin:0!important;flex:0 0 100%}" + R + ">.r .xbrow{justify-content:space-between!important}" + R + ">.r .xbrow{gap:2px!important;letter-spacing:-.3px}" + R + ">.r .xbl{display:none}" + R + ">.r svg," + R + ">.r canvas{width:100%!important;max-width:none!important}" + R + ">.r .xb2{width:100%}" + R + ">.r .xbr span{width:28px;font-size:9.5px;text-align:left}" + R + ">.r .xsell{width:100%;text-align:center}" +
    R + ">.r .bx-wb," + R + ">.r .xhb{flex:1 1 0;min-width:0;height:28px;padding:0!important;font-size:11.5px;text-align:center;line-height:1;border-radius:9px}" +
    R + ">.bx-pl{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}.bx-pl>div{background:#16243C;border-radius:9px;padding:4px 7px;min-width:0}.bx-pl small{display:block;white-space:nowrap;overflow:hidden;letter-spacing:-.4px;font-size:10.5px;color:#8A9AB3;line-height:1.3}.bx-pl b{display:block;font-size:13.5px;letter-spacing:-.3px;color:#E8EEF8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}.bx-pl .bx-2p{padding:5px 5px}.bx-pl .bx-2p small{line-height:1.5}.bx-pl .bx-2p b{display:inline;font-size:11.5px}" +
    /* 머리줄: 순위 다섯 칸, 그 아래 [순위 시각 | 알림 기록 | 오늘 관심], [정렬 × 정렬 | 검색] */
    "header>#lead{gap:4px!important}#lead span{background:#101D33;border-radius:9px;padding:3px 0;overflow:hidden}#lead span,#lead span b{font-variant-numeric:tabular-nums}header>#xrk{flex:1 1 0;min-width:0;text-align:left!important;margin:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:-.3px}header>#tabs .xh-tab,header>#bxwgo{padding:0 9px!important;height:28px;font-size:12px!important;line-height:1;border-radius:9px!important;margin:0!important;flex:none}" +
    "header>#sorts{flex:0 0 100%!important;display:flex;align-items:center;gap:6px}#sorts .xsort{flex:1 1 0;min-width:0}#sorts .xsort:first-child{flex-grow:1.35;white-space:nowrap}#sorts .xsort select{flex:1 1 0;width:0;min-width:0;max-width:none!important;height:30px!important;border-radius:9px;text-overflow:ellipsis}#sorts .bx-x2{margin:0!important}#sorts .bx-sr{margin:0!important;height:30px;padding:0 9px;border-radius:9px;white-space:nowrap}header{row-gap:5px}" +
    /* 차트: 단추를 그림 위에 겹치지 않고 두 줄로 위에 */
    ".xlc:not(.xlc-fs){padding-top:70px;margin:0 0 8px}.xlc:not(.xlc-fs) .fsb,.xlc:not(.xlc-fs) .xdb{height:28px;padding:0 9px;line-height:1;border-radius:9px}.xlc:not(.xlc-fs) .fsb{left:0;top:2px;width:72px}.xlc:not(.xlc-fs) .tfb{left:78px;right:0;top:2px;gap:5px}.xlc:not(.xlc-fs) .tfb button{flex:1 1 0;height:28px;padding:0;border-radius:9px;line-height:1}.xlc:not(.xlc-fs)>.xdb{top:36px!important}.xlc:not(.xlc-fs)>.xdb:not(.bx-au):not(.bx-in):not(.bx-lq):not(.bx-zz){left:0!important}.xlc .lg{gap:2px 12px}" +
    /* 펼친 칸: 같은 간격, 같은 모서리 */
    R + ">.det{margin-top:2px;padding-top:8px}" + R + ">.det>*{margin-left:0!important;margin-right:0!important}.det .xq{padding:10px 12px}.det .xq-t,.det .xq-h2{white-space:nowrap;letter-spacing:-.3px;font-variant-numeric:tabular-nums}.det .xq-t{font-size:11.5px}" +
    "body:not(.bx-fs) #saf .fab{width:48px;height:48px;font-size:16px}body:not(.bx-fs) #saf .fab small{font-size:9px}" +
    "#bxsp,#bxld,#xt4{margin-left:10px!important;margin-right:10px!important}#bxsp .sp-k>div{padding:5px 6px!important}#bxsp .sp-k b,#bxsp .sp-k i{letter-spacing:-.4px}#bxld{font-variant-numeric:tabular-nums}" +
    "@media(max-width:350px){.bx-pl>div{padding:4px 5px}.bx-pl b{font-size:12px}}" +
    "nav#nav button{flex:1 1 auto!important;min-width:0;padding-left:2px!important;padding-right:2px!important;font-size:clamp(11px,3.4vw,13px)!important;letter-spacing:-.4px}";
  /* 급등 이력 칩은 이모티콘으로 (버터 12/23 "급등 이력표 표시를 이모티콘으로 … 풀어서 쓰고 있어"): "쟈니 4번" → "👼 4번". 색과 횟수는 앱 그대로. 그려지기 전에 바꿔서 안 깜빡임 */
  var EM = { "에이스": "🧞‍♂️", "킹": "🫅", "퀸": "👸", "쟈니": "👼", "단골": "🌝", "뜨문": "🌚" };
  function emo() { [].forEach.call(document.querySelectorAll(".xgrd:not([data-e])"), function (c) { var m = /^\s*(큰|작은)?(에이스|킹|퀸|쟈니|단골|뜨문)(?=\s|$)/.exec(c.textContent); c.setAttribute("data-e", 1); if (!m) return; c.setAttribute("aria-label", c.textContent); c.textContent = EM[m[2]] + (m[1] || "") + c.textContent.slice(m[0].length); }); }
  new MutationObserver(emo).observe(document.body, { childList: true, subtree: true }); emo();
  document.head.appendChild(css); lines(); window.BXTD = { state: function () { return { A: A, until: until, busy: busy() }; } };
})();
