/* 오늘 관심 종목 (아이 12/23, 버터 "버튼에 오늘 관심 종목으로 해서 메모장 기능처럼 … 오늘 후보들만 데일리로 추려서 … 산 건 아니지만 관심 종목으로 볼 수 있게끔")
   메인: 종목마다 "☆ 관심" 단추, 머리에 "⭐ 오늘 관심 N" · 보유·관심 화면: 오늘 목록(담은 값, 지금 값, 메모), 직접 넣기, 지난 날
   하루는 한국 07:00에 바뀜(시간표 ① 고르기 시작). 이 폰에만 저장(bx:watch), 지난 30일. 매매·봇·알림은 안 씀. 값은 로빈후드(참고용) */
(function () {
  "use strict";
  var KEY = "bx:watch", RE = /^[A-Z.]{1,8}$/, Q = {}, qAt = 0, box = null, sig = "", old = false, AC = window.BXAC;
  function day(t) { return new Date((t || Date.now()) + 2 * 36e5).toISOString().slice(0, 10); }                          // 한국 07:00 = UTC 22:00
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function save(A) { Object.keys(A).sort().slice(0, -30).forEach(function (k) { delete A[k]; }); Object.keys(A).forEach(function (k) { if (!A[k].length) delete A[k]; }); try { localStorage.setItem(KEY, JSON.stringify(A)); return true; } catch (e) { return false; } }
  function today() { return load()[day()] || []; }
  function has(s) { return today().some(function (x) { return x.s === s; }); }
  function price(s) { var q = Q[s]; return q && Date.now() - q.t < 6e4 ? q.p : 0; }
  function add(s, m) { if (!RE.test(s) || has(s)) return; var A = load(), d = day(); (A[d] = A[d] || []).push({ s: s, t: Date.now(), p: price(s), m: m || "" }); save(A); qAt = 0; tick(); }
  function del(s) { if (window.BXPG) BXPG.off(s); var A = load(), d = day(); A[d] = (A[d] || []).filter(function (x) { return x.s !== s; }); save(A); tick(); }
  function memo(s, m) { var A = load(); (A[day()] || []).forEach(function (x) { if (x.s === s) x.m = m; }); save(A); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (t === "button") e.type = "button"; return e; }
  function set(e, x) { if (e && e.textContent !== x) e.textContent = x; }
  function px(v) { return v > 0 ? "$" + (v < 1 ? v.toFixed(4) : v.toFixed(2)) : "—"; }
  function md(d) { return +d.slice(5, 7) + "/" + +d.slice(8); }
  function hm(t) { return new Date(t + 324e5).toISOString().slice(11, 16); }
  function view() { var b = document.querySelector("#nav button.on"); return b ? b.dataset.v : ""; }
  function nav(v) { var b = document.querySelector('#nav button[data-v="' + v + '"]'); if (b) b.click(); }
  function see(s) { nav("alert"); setTimeout(function () { if (window.__xGuest) window.__xGuest(s); var r = document.querySelector('#main .row[data-s="' + s + '"]'); if (r) r.scrollIntoView({ block: "center" }); }, 300); }
  function quotes() {
    var L = view() === "hold" ? today() : today().filter(function (x) { return !(x.p > 0) && Date.now() - x.t < 3e5; }), t = Date.now(); if (!L.length || !AC || !AC.ask || document.hidden || t - qAt < 5e3) return; qAt = t;
    var y = window.BXLD && BXLD.night ? BXLD.night(t).k === "reg" : false, S = L.map(function (x) { return x.s; });
    for (var i = 0; i < S.length; i += 20) AC.ask("req", ["https://api.robinhood.com/marketdata/quotes/?bounds=24_5&symbols=" + S.slice(i, i + 20).join(",")], function (d) {
      ((d && d.results) || []).forEach(function (q) { var p = q && q.symbol ? (y ? +q.last_trade_price : +q.last_non_reg_trade_price || +q.last_extended_hours_trade_price || +q.last_trade_price) : 0; if (p > 0) Q[q.symbol] = { p: p, t: Date.now() }; });
      var A = load(), hit = 0; (A[day()] || []).forEach(function (x) { if (!(x.p > 0) && price(x.s) && Date.now() - x.t < 3e5) { x.p = price(x.s); hit = 1; } }); if (hit) save(A); live(); });
  }
  /* 메인 단추 */
  function marks() {
    document.querySelectorAll("#main .row[data-s] .r").forEach(function (r) {
      var s = r.closest(".row").dataset.s, b = r.querySelector(".bx-wb"), h = has(s); if (!b) { b = el("button", "bx-wb"); b.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); if (!has(s)) add(s); if (window.BXPG) ask(s); else del(s); }); r.appendChild(b); }
      var g_ = h && window.BXPG && BXPG.get(s); set(b, h ? "★ 관심" + (g_ ? (g_.hit ? " ✔ " : " 🔔 ") + BXPG.px(g_.p) : "") : "☆ 관심"); b.classList.toggle("on", h);
    });
    var t = document.getElementById("tabs"), g = document.getElementById("bxwgo"), n = today().length; if (t && !g) { g = el("button"); g.id = "bxwgo"; g.addEventListener("click", function (e) { e.stopPropagation(); nav("hold"); setTimeout(function () { tick(); if (box) box.scrollIntoView({ block: "center" }); }, 200); }); t.after(g); }
    if (g) { set(g, "⭐ 오늘 관심" + (n ? " " + n : "")); g.style.display = view() === "alert" ? "" : "none"; }
  }
  /* 살 값 적는 칸 (버터 12/24 "내가 사고자 하는 가격의 닿으면 소리로 알람"). ☆를 누르면 아래에 뜸. 안 적고 닫으면 그냥 관심만 */
  function num(v) { return parseFloat(String(v).replace(/[^\d.]/g, "")); }
  function now(s) { var v = price(s) || (window.BXPG && BXPG.price(s)) || 0, q = window.BXLV && BXLV.get && BXLV.get(s); return v || (q && Date.now() - q.t < 6e4 ? q.p : 0); }
  function say(x, n) { return !x ? "값을 적으면 닿을 때 20초 울려요" : x.hit ? hm(x.hit.t) + "에 닿았어요. 값을 다시 적으면 또 봐요" : x.up === true ? "지금보다 높은 값이에요. 올라와서 닿으면 울려요" : "내려와서 닿으면 울려요" + (n > 0 && n > x.p ? " (지금부터 −" + ((1 - x.p / n) * 100).toFixed(1) + "%)" : ""); }
  function priceBox(s, done) {
    var f = el("form", "bw-g"), i = el("input"), b = el("button", "", "🔔 켜기"), n = el("small", "", ""), x = BXPG.get(s); i.inputMode = "decimal"; i.maxLength = 10; i.placeholder = "살 값 (예: 0.35)"; i.setAttribute("aria-label", s + " 살 값"); if (x) i.value = x.p; b.type = "submit"; n.textContent = say(x, now(s));
    f.append(i, b, n); f.onsubmit = function (e) { e.preventDefault(); var p = num(i.value); if (!i.value.trim()) { BXPG.off(s); n.textContent = "알람을 껐어요"; marks(); return; } if (!(p > 0) || !BXPG.set(s, p, now(s))) { n.textContent = "숫자로 적어 주세요"; return; } i.blur(); n.textContent = say(BXPG.get(s), now(s)); marks(); if (done) done(); }; return f;
  }
  function shutAsk() { var o = document.getElementById("bxwa"); if (o) o.remove(); }
  function ask(s) {
    shutAsk(); var o = el("div"), h = el("div", "wa-h"), c = el("button", "", "닫기"), d = el("button", "wa-x", "관심에서 빼기"); o.id = "bxwa"; o.addEventListener("click", function (e) { e.stopPropagation(); }); c.onclick = shutAsk; d.onclick = function () { del(s); shutAsk(); };
    h.append(el("b", "", "★ " + s + " 관심에 담음"), c); o.append(h, priceBox(s, function () { setTimeout(shutAsk, 1200); }), el("small", "", "앱을 화면에 켜 둔 동안 울려요. 앱을 닫거나 화면이 꺼지면 못 울려요."), d); document.body.appendChild(o);
  }
  /* 보유·관심 화면 */
  function row(x) {
    var r = el("div", "bw-r"), a = el("div", "bw-a"), s = el("button", "bw-s", x.s), v = el("span", "bw-v"), c = el("button", "bw-x", "빼기"), i = el("input", "bw-m"); r.dataset.w = x.s; s.onclick = function () { see(x.s); }; c.onclick = function () { del(x.s); };
    i.type = "text"; i.maxLength = 100; i.placeholder = "메모: 왜 골랐는지, 살 자리, 버릴 자리"; i.value = x.m || ""; i.oninput = function () { memo(x.s, i.value); }; a.append(s, v, c); r.append(a); if (window.BXPG) r.append(priceBox(x.s)); r.append(i); return r;
  }
  function live() {
    if (!box) return; today().forEach(function (x) { var v = box.querySelector('.bw-r[data-w="' + x.s + '"] .bw-v'), p = price(x.s), g = p && x.p > 0 ? (p / x.p - 1) * 100 : null; if (!v) return; var t = px(p) + " · " + hm(x.t) + " 담음 " + px(x.p); if (v.dataset.t === t) return; v.dataset.t = t; v.textContent = ""; v.append(px(p) + " ");
      if (g != null) v.append(el("b", g >= 0 ? "u" : "d", (g >= 0 ? "+" : "−") + Math.abs(g).toFixed(1) + "%")); v.append(el("small", "", hm(x.t) + " 담음 " + px(x.p))); });
  }
  function draw() {
    var M = document.getElementById("main"), y = view() === "hold"; if (!M) return; if (!box) { box = el("div"); box.id = "bxw"; M.before(box); } box.style.display = y ? "" : "none"; if (!y) { sig = ""; return; }
    var A = load(), d = day(), T = A[d] || [], P = Object.keys(A).filter(function (k) { return k < d; }).sort().reverse(), k = JSON.stringify([d, T.map(function (x) { return x.s; }), P.length, old]); if (k === sig) return live(); sig = k; box.textContent = "";
    var h = el("div", "bw-h"), f = el("form", "bw-f"), i = el("input"), b = el("button", "", "담기"); h.append(el("b", "", "⭐ 오늘 관심 " + md(d)), el("small", "", "이 폰에만 저장 · 아침 7시에 새로 시작")); i.placeholder = "종목 코드 (예: ARBE)"; i.autocapitalize = "characters"; i.autocomplete = "off"; i.maxLength = 8; b.type = "submit";
    f.append(i, b); f.onsubmit = function (e) { e.preventDefault(); var s = i.value.trim().toUpperCase(); if (!RE.test(s)) { i.value = ""; i.placeholder = "영어 종목 코드로 적어 주세요"; return; } i.value = ""; add(s); }; box.append(h, f);
    if (!T.length) box.append(el("div", "bw-e", "아직 없어요. 메인에서 ☆ 관심을 누르거나 위에 적어 주세요.")); T.forEach(function (x) { box.append(row(x)); });
    if (P.length) { var o = el("button", "bw-o", old ? "지난 관심 접기" : "지난 관심 보기 (" + P.length + "일)"); o.onclick = function () { old = !old; draw(); }; box.append(o); if (old) P.forEach(function (p) { box.append(el("div", "bw-d", md(p))); A[p].forEach(function (x) { var r = el("div", "bw-p"), s = el("button", "bw-s", x.s), c = el("button", "bw-x", "오늘로"); s.onclick = function () { see(x.s); }; c.onclick = function () { add(x.s, x.m); }; r.append(s, el("span", "", px(x.p) + (x.m ? " · " + x.m : "")), c); box.append(r); }); }); }
    live();
  }
  /* 아침 7시에 목록이 새로 시작해도 아직 안 울린 알람 종목은 따라옴 */
  function carry() { if (window.BXPG && !carry.on) { carry.on = 1; BXPG.live().forEach(function (s) { if (!has(s)) add(s); }); carry.on = 0; } }
  function pings() { if (!box || !window.BXPG) return; box.querySelectorAll(".bw-r").forEach(function (r) { var g = r.querySelector(".bw-g"), x = BXPG.get(r.dataset.w); if (g && x && document.activeElement !== g.querySelector("input")) set(g.querySelector("small"), say(x, now(r.dataset.w))); }); }
  function tick() { carry(); marks(); draw(); quotes(); pings(); }
  var css = document.createElement("style"); css.textContent = ".bx-wb{display:block;margin:5px 0 0 auto;border:1px solid #26385A;background:#16243C;color:#A9B5C9;border-radius:14px;padding:3px 10px;font-size:12px;font-weight:700;white-space:nowrap}.bx-wb.on{border-color:#F5C451;color:#F5C451}#bxwgo{flex:none;border:1px solid #26385A;background:#16243C;color:#F5C451;border-radius:14px;padding:3px 10px;font-size:12.5px;font-weight:700}" +
    "#bxw{padding:14px 12px;border-top:1px solid #24344F}#bxw .bw-h b{font-size:16px}#bxw small{color:#8A9AB3;font-size:11px;margin-left:8px}#bxw input{box-sizing:border-box;min-width:0;background:#16243C;border:1px solid #26385A;color:#E8EEF8;border-radius:10px;padding:8px 10px;font-size:14px}#bxw .bw-f{display:flex;gap:8px;margin:10px 0}#bxw .bw-f input{flex:1}#bxw button{border:1px solid #26385A;background:#16243C;color:#E8EEF8;border-radius:10px;padding:6px 12px;font-size:13px;font-weight:700}#bxw .bw-f button{background:#F5C451;color:#0B1628;border:0}" +
    "#bxw .bw-r{border:1px solid #24344F;border-radius:12px;padding:10px;margin-top:8px}#bxw .bw-a,#bxw .bw-p{display:flex;align-items:center;gap:8px}#bxw .bw-v,#bxw .bw-p span{flex:1;min-width:0;font-size:13px;overflow-wrap:anywhere}#bxw .bw-v small{display:block;margin:0}#bxw .bw-s{font-size:15px}#bxw .bw-x{padding:4px 9px;font-size:12px;color:#A9B5C9}#bxw .bw-m{width:100%;margin-top:8px}#bxw .bw-e,#bxw .bw-d{color:#8A9AB3;font-size:13px;margin:10px 0 4px}#bxw .bw-p{margin-top:6px}#bxw .bw-o{margin-top:12px;width:100%}";
  css.textContent += "#bxw .bw-g{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}#bxw .bw-g input{flex:1}#bxw .bw-g small{flex-basis:100%;margin:0;color:#C9D3E4;font-size:12px}#bxw .bw-g button{color:#F5C451;border-color:#F5C451;border-radius:10px;padding:8px 12px;font-weight:700}" +
    "#bxwa{position:fixed;left:10px;right:10px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:9000;background:#111D33;border:1px solid #F5C451;border-radius:16px;padding:14px;color:#E8EEF8;box-shadow:0 8px 24px rgba(0,0,0,.55)}#bxwa .wa-h{display:flex;justify-content:space-between;align-items:center}#bxwa .wa-h b{font-size:16px}#bxwa button{font:inherit;font-size:14px;min-height:42px;border:1px solid #26385A;background:#16243C;color:#E8EEF8;border-radius:10px;padding:0 14px}#bxwa form{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}#bxwa input{flex:1;min-width:0;box-sizing:border-box;background:#16243C;border:1px solid #26385A;color:#E8EEF8;border-radius:10px;padding:10px 12px;font-size:17px}#bxwa form button{background:#F5C451;color:#0B1628;border-color:#F5C451;font-weight:800}#bxwa small{display:block;flex-basis:100%;font-size:12.5px;line-height:1.45;color:#C9D3E4}#bxwa .wa-x{margin-top:10px;font-size:13px;color:#A9B5C9}";
  document.head.appendChild(css); var M = document.getElementById("main"); if (M) new MutationObserver(marks).observe(M, { childList: true }); document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#nav button")) setTimeout(tick, 60); }); setInterval(tick, 1000); tick();
  window.BXWT = { has: has, add: function (s) { add(s); }, del: del, see: see };                                        // up.js(우상향 종목)가 관심에 담고 뺄 때 씀 (와이 12/29)
})();
