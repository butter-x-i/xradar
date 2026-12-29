/* 메인 정렬 두 가지를 교차 (아이 12/23, 버터 "메인에 정렬탭 두가지로 교차해서 정렬하도록 박스 추가")
   앞 상자(원래 있던 것) × 뒤 상자(새로 붙인 것). 두 순서에서 몇 등인지를 더해서 작은 종목부터 = 둘 다 높은 종목이 위. 같으면 앞 상자 순서.
   뒤 상자가 "없음"이면 전과 똑같음. 값이 없는 종목(괴리·거래대금)은 그 순서에서 꼴등. index.html의 render가 목록을 줄 세운 뒤 __bxCross를 부름 */
(function () {
  "use strict";
  var KEY = "bxsort2", ANTI = { up: "drop", drop: "up", gaph: "gapl", gapl: "gaph" }, two = "", cur = "new", re = null, sel = document.createElement("select"), box = document.createElement("label"), key = "";
  try { two = localStorage.getItem(KEY) || ""; } catch (e) {}
  box.className = "xsort bx-x2"; box.appendChild(document.createTextNode("×")); box.appendChild(sel); sel.setAttribute("aria-label", "교차할 두 번째 정렬");
  var css = document.createElement("style"); css.textContent = "#sorts .bx-x2{margin-left:4px}#sorts .xsort select{max-width:118px}#sorts{flex-wrap:nowrap}.bx-x2.on select{border-color:#F5C451!important;color:#F5C451!important}"; document.head.appendChild(css);
  function no(k) { return k === cur || ANTI[k] === cur; }                                                               // 같은 것과 반대되는 것끼리는 교차가 안 됨
  function val(k, x, i, f) {                                                                                            // 클수록 앞
    var v = k === "new" ? -i : k === "hot" ? f.now(x) : k === "many" ? x.n || 0 : k === "up" ? f.day(x) : k === "drop" ? f.day(x) : k === "flr" ? window.__flrNow && window.__flrNow(x.s) : k === "wk" ? window.__wkNow && window.__wkNow(x.s) : k === "fq" ? window.__fqNow && window.__fqNow(x.s) : k === "acc" ? window.__accNow && window.__accNow(x.s) : k === "amt" ? (window.__amtNow || window.__tvNow || function () {})(x.s) : window.__gapNow && window.__gapNow(x.s);
    return v == null || !isFinite(v) ? null : k === "drop" || k === "gapl" ? -v : v;
  }
  function rank(k, L, f) { var V = L.map(function (x) { return val(k, x, f.its.indexOf(x), f); }); return V.map(function (v) { return v == null ? L.length : V.filter(function (w) { return w != null && w > v; }).length; }); }
  window.__bxCross = function (L, sort, f) {
    cur = sort; re = f.re; if (sort === "acc" || sort === "flr" || sort === "wk" || sort === "fq") { var r0 = rank(sort, L, f), C = L.map(function (x, i) { return [x, r0[i], i]; }); C.sort(function (x, y) { return x[1] - y[1] || x[2] - y[2]; }).forEach(function (m, i) { L[i] = m[0]; }); }   // 앞 상자가 매집순·바닥 반등순
    if (!two || no(two) || L.length < 2) return; var a = rank(sort, L, f), b = rank(two, L, f), M = L.map(function (x, i) { return [x, a[i] + b[i], a[i], i]; });
    M.sort(function (x, y) { return x[1] - y[1] || x[2] - y[2] || x[3] - y[3]; }).forEach(function (m, i) { L[i] = m[0]; });
  };
  sel.addEventListener("change", function () { two = sel.value; try { localStorage.setItem(KEY, two); } catch (e) {} var r = window.__xRender || re; if (r) r(); put(); });
  function put() {
    var so = document.getElementById("sorts"), one = so && so.querySelector(".xsort:not(.bx-x2)"), src = one && one.querySelector("select"), o, k; if (!src) return;
    o = [].slice.call(src.options).filter(function (x) { return x.value.indexOf("o:") === 0; }).map(function (x) { return [x.value.slice(2), x.textContent]; }); k = JSON.stringify([o, cur, two]);
    if (k !== key && document.activeElement !== sel || k !== key && !sel.options.length) { key = k; sel.innerHTML = '<option value="">없음</option>' + o.map(function (x) { return '<option value="' + x[0] + '"' + (no(x[0]) ? " disabled" : "") + ">" + x[1] + "</option>"; }).join(""); sel.value = no(two) ? "" : two; box.classList.toggle("on", !!sel.value); }
    if (one.nextSibling !== box) one.after(box);
  }
  sel.addEventListener("blur", put); var t = document.getElementById("sorts"); if (t) new MutationObserver(put).observe(t, { childList: true, subtree: false }); setInterval(put, 1000); put();
})();
