/* 📈 우상향 종목 (와이 12/29, 버터 21:33 "우상향 종목만 따로 볼 수 있게 … 이거 만들어줘")
   보유·관심 화면의 접히는 칸. up.json = {d 마지막 본장, t 만든 때, P: {m1, m3, m6, y1: [[티커, 하는 일, 처음, 지금, 오른 %, 고점에서 %, [살필 것], 선 24점, 하루 급등 덕 1]]}}. 와이가 아침마다 이 파일만 바꿈
   우상향 = 5달러 아래, 시총 3억 달러 아래에서 기간을 넷으로 나눠 값이 차례로 높아진 것. 보기만: 주문·소리·알림·봇은 안 건드림. 사라는 목록이 아님. 끄기: 이 파일 줄 하나를 지움 */
(function () {
  "use strict";
  if (typeof document === "undefined" || window.BXUP) return; window.BXUP = 1;
  var D = null, OPEN = false, K = "m1", box = null, src = (document.currentScript || {}).src || "up.js", N = [["m1", "한 달"], ["m3", "3개월"], ["m6", "반년"], ["y1", "1년"], ["two", "겹침"]], css = document.createElement("style");
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function good(j) { return j && /^\d{4}-\d\d-\d\d$/.test(j.d) && j.P && ["m1", "m3", "m6", "y1"].every(function (k) { return Array.isArray(j.P[k]); }); }
  function px(v) { return v < 1 ? v.toFixed(3) : v.toFixed(2); }
  function pct(v) { return (v < 0 ? "−" : "+") + Math.abs(v).toLocaleString() + "%"; }
  function md(d) { return +d.slice(5, 7) + "/" + +d.slice(8); }
  function where(s) { return N.slice(0, 4).filter(function (n) { return D.P[n[0]].some(function (x) { return x[0] === s; }); }).map(function (n) { return n[1]; }); }
  function list(k) { if (k !== "two") return D.P[k]; var M = {}; ["y1", "m6", "m3", "m1"].forEach(function (q) { D.P[q].forEach(function (x) { M[x[0]] = M[x[0]] || x; }); }); return Object.keys(M).filter(function (s) { return where(s).length > 1; }).sort(function (a, b) { return where(b).length - where(a).length || (a < b ? -1 : 1); }).map(function (s) { return M[s]; }); }
  function line(v) { return '<svg width="64" height="26" viewBox="0 0 64 26" aria-hidden="true"><polyline fill="none" stroke="#FF5B5B" stroke-width="1.6" stroke-linejoin="round" points="' + v.map(function (y, i) { return (1 + i * 62 / (v.length - 1)).toFixed(1) + "," + (23 - y / 99 * 20).toFixed(1); }).join(" ") + '"/></svg>'; }
  function row(x, two) {
    var h = window.BXWT && BXWT.has(x[0]);
    return '<div class="up-r"><button type="button" class="up-s" data-u="see" data-s="' + esc(x[0]) + '"><b>' + esc(x[0]) + "</b><span>" + esc(x[1]) + "</span><small>" + (two ? where(x[0]).join(", ") : px(x[2]) + " → " + px(x[3]) + "달러 · 고점에서 " + pct(x[5])) + "</small></button>" + '<div class="up-g">' + line(x[7]) + "<strong>" + pct(x[4]) + "</strong></div>" + (window.BXWT ? '<button type="button" class="up-w' + (h ? " on" : "") + '" data-u="star" data-s="' + esc(x[0]) + '" aria-label="' + esc(x[0]) + (h ? " 관심에서 빼기" : " 관심에 담기") + '">' + (h ? "★" : "☆") + "</button>" : "") + (x[6].length ? '<div class="up-t">' + x[6].map(function (t) { return "<i>" + esc(t) + "</i>"; }).join("") + "</div>" : "") + "</div>";
  }
  function html() {
    var o = Date.now() - Date.parse(D.t + ":00+09:00") > 4 * 864e5, h = '<button type="button" class="up-h" data-u="open" aria-expanded="' + OPEN + '">📈 우상향 종목<small>' + md(D.d) + " 본장까지" + (o ? " · 오래된 목록" : "") + " " + (OPEN ? "▲" : "▼") + "</small></button>"; if (!OPEN) return h;
    var L = list(K), A = K === "two" ? L : L.filter(function (x) { return !x[8]; }), B = K === "two" ? [] : L.filter(function (x) { return x[8]; });
    return h + '<div class="up-c">' + N.map(function (n) { return '<button type="button" data-u="k" data-k="' + n[0] + '"' + (n[0] === K ? ' class="on"' : "") + ">" + n[1] + " " + list(n[0]).length + "</button>"; }).join("") + "</div>" + (A.length ? A.map(function (x) { return row(x, K === "two"); }).join("") : '<p class="up-f">없어요</p>') + (B.length ? '<div class="up-d">하루 급등 덕에 오른 것 ' + B.length + "</div>" + B.map(function (x) { return row(x); }).join("") : "") + '<p class="up-f">5달러 아래, 시총 3억 달러 아래에서 값이 차례로 높아진 종목이에요. 지금까지의 모양이고, 사라는 목록이 아니에요</p>';
  }
  function draw() {
    var v = document.querySelector("#nav button.on"), y = D && v && v.dataset.v === "hold", w = document.getElementById("bxw") || document.getElementById("main"), h; if (!y || !w) { if (box) box.style.display = "none"; return; }
    if (!box) { box = document.createElement("section"); box.id = "bxup"; box.setAttribute("aria-label", "우상향 종목"); box.addEventListener("click", click); }
    if (box.nextElementSibling !== w) w.parentNode.insertBefore(box, w); box.style.display = ""; h = html(); if (box.__h !== h) { box.innerHTML = h; box.__h = h; }
  }
  function click(e) {
    var b = e.target.closest("[data-u]"), s; if (!b) return; e.stopPropagation(); s = b.dataset.s;
    if (b.dataset.u === "open") OPEN = !OPEN; else if (b.dataset.u === "k") K = b.dataset.k; else if (b.dataset.u === "star") { if (BXWT.has(s)) BXWT.del(s); else BXWT.add(s); } else if (window.BXWT) { BXWT.see(s); return; } draw();
  }
  css.textContent = "#bxup{margin:10px 10px 0;padding:10px 12px;background:#111D33;border:1px solid #1E2E4C;border-radius:16px;color:#E8EEF8;font:14px/1.4 -apple-system,'Noto Sans KR',Roboto,sans-serif}#bxup button{font:inherit;color:inherit;background:none;border:0;padding:0;text-align:left}#bxup .up-h{display:flex;align-items:center;width:100%;min-height:44px;margin:-6px 0;font-size:16px;font-weight:700}#bxup .up-h small{flex:1;text-align:right;font-size:12px;font-weight:400;color:#8C9BB4}" +
    "#bxup .up-c{display:flex;gap:6px;overflow-x:auto;margin:10px -12px 4px;padding:0 12px 4px;scrollbar-width:none}#bxup .up-c button{flex:none;min-height:40px;padding:0 12px;border:1px solid #26385A;border-radius:20px;font-size:13px;font-weight:700;color:#A9B5C9}#bxup .up-c .on{border-color:#F5C451;color:#F5C451}#bxup .up-r{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:0 8px;align-items:center;padding:6px 0;border-top:1px solid #1E2E4C}#bxup .up-s{min-height:48px;min-width:0}#bxup .up-s b{font-size:16px;color:#fff}#bxup .up-s span{margin-left:7px;font-size:13px;color:#C9D3E3}#bxup .up-s small{display:block;font-size:12px;color:#8C9BB4}" +
    "#bxup .up-g{text-align:right}#bxup .up-g svg{display:block;width:64px;height:26px;margin-left:auto}#bxup .up-g strong{font-size:15px;color:#FF5B5B}#bxup .up-w{width:44px;min-height:48px;text-align:center;font-size:22px;color:#8C9BB4}#bxup .up-w.on{color:#F5C451}#bxup .up-t{grid-column:1/-1;margin:0 0 4px}#bxup .up-t i{display:inline-block;font-style:normal;font-size:11.5px;color:#F5C451;background:#2B2610;border-radius:7px;padding:1px 7px;margin:2px 4px 0 0}#bxup .up-d{margin:10px 0 4px;font-size:13px;font-weight:700;color:#A9B5C9}#bxup .up-f{margin:8px 0 2px;font-size:12.5px;color:#8C9BB4}";
  document.head.appendChild(css);
  function get() { fetch(src.replace(/up\.js.*$/, "up.json") + "?" + Math.floor(Date.now() / 3e5)).then(function (r) { return r.json(); }).then(function (j) { if (good(j)) { D = j; try { localStorage.setItem("bx:up", JSON.stringify(j)); } catch (e) {} draw(); } }).catch(function () {}); }
  try { var P = JSON.parse(localStorage.getItem("bx:up")); if (good(P)) D = P; } catch (e) {}
  draw(); get(); setInterval(get, 18e5); setInterval(function () { if (!document.hidden) draw(); }, 1000); document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#nav button")) setTimeout(draw, 75); });
})();
