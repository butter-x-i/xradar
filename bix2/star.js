/* 베타에도 ☆ 관심과 살 값 알람 (아이 12/24, 버터 "여기는 관심으로 누를 그게 없는데?"). "샀어요" 옆에 붙음
   목록(bx:watch)과 알람(bx:ping)은 메인과 같은 곳이라 어느 쪽에서 담아도 똑같이 보임. 울리는 것은 ping.js. 주문은 안 나감 */
(function () {
  "use strict";
  var X = window.BX, P = window.BXPG, KEY = "bx:watch", old = X.ownBox; if (!P || !old) return;
  function day() { return new Date(Date.now() + 2 * 36e5).toISOString().slice(0, 10); }                                 // 메인과 같은 하루 (한국 07:00에 바뀜)
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function save(A) { Object.keys(A).sort().slice(0, -30).forEach(function (k) { delete A[k]; }); Object.keys(A).forEach(function (k) { if (!A[k].length) delete A[k]; }); try { localStorage.setItem(KEY, JSON.stringify(A)); return true; } catch (e) { return false; } }
  function has(s) { var g = P.get(s); return (load()[day()] || []).some(function (x) { return x.s === s; }) || !!(g && !g.hit); }
  function add(s) { var A = load(), d = day(), L = A[d] = A[d] || []; if (L.some(function (x) { return x.s === s; })) return true; L.push({ s: s, t: Date.now(), p: X.live(s).l || 0, m: "" }); return save(A); }
  function del(s) { P.off(s); var A = load(), d = day(); A[d] = (A[d] || []).filter(function (x) { return x.s !== s; }); save(A); }
  X.ownBox = function (s) {
    var h = old(s), g = P.get(s), on = has(s); if (!h) return h;
    return h.replace(/<\/div>$/, '<button data-a="star" data-s="' + X.esc(s) + '"' + (on ? ' class="on"' : "") + ">" + (on ? "★ 관심" + (g ? (g.hit ? " ✔ " : " 🔔 ") + P.px(g.p) : "") : "☆ 관심") + "</button></div>");
  };
  var css = document.createElement("style"); css.textContent = ".own{display:flex;flex-wrap:wrap;gap:8px}body:has(#dlg:not([hidden])) #bxtop{display:none!important}"; document.head.appendChild(css);
  X.act.star = function (a) {
    var s = a.dataset.s, on = has(s), g = P.get(s), v = X.live(s).l, f = g ? String(g.p) : "";
    var w = X.dlg("<h2>★ " + X.esc(s) + ' 관심</h2><p class="s">지금 값 ' + X.px(v) + (g && g.hit ? ". 전에 적은 값에는 이미 닿았어요" : "") + '</p><label for="sp">살 값 ($)</label><input id="sp" inputmode="decimal" autocomplete="off" maxlength="10" placeholder="안 적으면 관심에만 담아요" value="' + X.esc(f) + '"><p class="sub" style="margin:8px 0">이 값에 닿으면 20초 울려요. 앱을 화면에 켜 둔 동안만 울려요.</p>', [["저장", "ok"]].concat(on ? [["관심에서 빼기", "del", "b"]] : [], [["닫기", null, "b"]]));
    document.getElementById("sp").addEventListener("input", function () { f = this.value; });
    return w.then(function (r) {
      if (!r) return; if (r === "del") { del(s); X.toast(s + " 관심에서 뺐어요"); return X.draw(); }
      var t = f.trim(), p = parseFloat(t.replace(/[^\d.]/g, "")); if (t && !(p > 0)) return X.toast("살 값을 숫자로 적어 주세요"); if (!add(s)) return X.toast("폰에 저장하지 못했어요");
      if (!t) P.off(s); else if (!(g && !g.hit && g.p === p) && !P.set(s, p, v)) return X.toast("폰에 저장하지 못했어요");
      X.toast(t ? s + " " + P.px(p) + "에 닿으면 울려요" : s + " 관심에 담았어요"); X.draw();
    });
  };
})();
