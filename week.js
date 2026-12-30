/* 🗓 요일별 움직인 시간 (아이 12/29, 버터 "종목별로 최근 두 달간 요일별 경향을 넣어 줘" · "주포가 움직이는 시간을 보는 거야" · "완벽하진 않더라도 … 순간적으로 오르는 시간들이 있었는지 … 상승과 하락의 폭을 보는 건데")
   자료: 로빈후드 1시간봉 두 달. 지난 데이장 거래는 거의 없어서 "데이" 칸은 데이장 전 마지막 값과 18시 첫 값만 비교. 거래대금 3천 달러가 안 되는 시간은 값이 튀어 보일 수 있어 뺌(숫자는 아이가 정함)
   누가 샀는지는 거래 자료에 없음 → "세력"이라고 적지 않고 크게 움직인 시간만 보여 줌. 보기만: 주문·소리·알림·봇은 안 건드림. 끄기: index.html에서 이 파일 줄 하나를 지움 */
(function (root) {
  "use strict";
  var MIN = 3000, DAYS = 61, W = ["월", "화", "수", "목", "금"], C = [], i; C.push("데이"); for (i = 4; i < 20; i++) C.push(i);
  var F = null; function ny(t) { F = F || new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }); var o = {}; F.formatToParts(new Date(t)).forEach(function (p) { o[p.type] = p.value; }); return { d: o.year + "-" + o.month + "-" + o.day, h: +o.hour }; }
  function wd(d) { return (new Date(d + "T00:00Z").getUTCDay() + 6) % 7; }
  /* 지금 장의 요일. 한국 10시에 다음 날로 넘어감. 주말은 월 */
  function today(t) { var a = ny(t), w = wd(a.d) + (a.h >= 20 ? 1 : 0); return w > 4 ? 0 : w; }
  /* 오늘 요일부터 장이 열리는 차례 (버터 12/30 16:01 "요일순 오늘 기준으로 하고 그다음은 내일 모레 순"). 수요일이면 수 목 금 월 화 */
  function turn(n) { return [0, 1, 2, 3, 4].map(function (i) { return (n + i) % 5; }); }
  function near(k, n) { return ["오늘", "내일", "모레"][(k - n + 7) % 7] || ""; }
  /* 종목의 다섯 요일 [보통 폭, 시, 번, 날수, 시 개수] → 가장 크게 오르던 요일 {k, v, g 오늘부터 몇 번째 장}. m번이 안 되는 요일은 안 봄 */
  function best(A, n, m) { var o = null; turn(n).forEach(function (k, g) { var v = A && A[k]; if (v && v[3] >= m && (!o || v[0] > o.v[0])) o = { k: k, v: v, g: g }; }); return o; }
  /* 뉴욕 시 → 지금 한국 시 (여름과 겨울이 섞여도 장 시각으로 맞춤) */
  function kr(h, t) { var d = (new Date(t).getUTCHours() + 9 - ny(t).h + 48) % 24; return (h + d) % 24; }
  function mid(a) { var b = a.slice().sort(function (x, y) { return x - y; }), n = b.length; return !n ? null : n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; }
  function top(a) { var c = {}, m = 0, L; a.forEach(function (h) { c[h] = (c[h] || 0) + 1; m = Math.max(m, c[h]); }); L = Object.keys(c).filter(function (h) { return c[h] === m; }).map(Number); return { h: L, n: m }; }
  function add(r, k, a, z) { r.U[k] = (r.U[k] || 0) + Math.max(0, a); r.D[k] = (r.D[k] || 0) + Math.max(0, -z); }
  /* 봉들 → 요일마다 {n 날수, up/dn 하루에 가장 큰 한 시간 오름·내림, g 데이장 사이 변화, tv 거래 가장 많은 시, U/D 칸마다 오른 폭·내린 폭의 합(날수로 나누면 평균)} */
  function calc(H, now) {
    var D = {}, K, cut = new Date(now - DAYS * 864e5).toISOString().slice(0, 10), cur = ny(now).d, R = W.map(function () { return { n: 0, up: [], dn: [], g: [], uh: [], dh: [], tv: [], U: {}, D: {} }; });
    (H || []).forEach(function (x) { if (!x || x.interpolated || !(+x.volume > 0)) return; var o = +x.open_price, h = +x.high_price, l = +x.low_price, c = +x.close_price, t = Date.parse(x.begins_at), a; if (!(o > 0 && h > 0 && l > 0 && c > 0) || !t) return; a = ny(t); if (a.h < 4 || a.h >= 20) return; (D[a.d] = D[a.d] || []).push([a.h, o, h, l, c, +x.volume * c]); });
    K = Object.keys(D).sort(); K.forEach(function (d, k) {
      if (!k || d < cut || d >= cur) return; var r = R[wd(d)]; if (!r) return; var p = D[K[k - 1]], q = D[d][0][1], g = q / p[p.length - 1][4] - 1, u = null, n = null, v = null;
      D[d].forEach(function (b) { if (b[5] >= MIN) { var a = b[2] / q - 1, z = b[3] / q - 1; if (!u || a > u[0]) u = [a, b[0]]; if (!n || z < n[0]) n = [z, b[0]]; add(r, b[0], a, z); if (!v || b[5] > v[0]) v = [b[5], b[0]]; } q = b[4]; });
      if (!u) return; r.n++; r.g.push(g); add(r, "데이", g, g); r.up.push(u[0]); r.uh.push(u[1]); r.dn.push(n[0]); r.dh.push(n[1]); r.tv.push(v[1]);
    }); return R;
  }
  var api = { calc: calc, today: today, kr: kr, mid: mid, top: top, W: W, C: C, turn: turn, near: near, best: best }; if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  root.BXWK = api; if (/\/bix2\/(index\.html)?$/.test(location.pathname)) return;
  var DB = {}, AT = {}, SEL = {}, busy = 0, css = document.createElement("style");
  css.textContent = ".wkz{margin:8px 0 4px;background:#13233D;border:1px solid #2B3D5C;border-radius:12px;padding:10px 12px;font:14px/1.45 -apple-system,'Noto Sans KR',Roboto,sans-serif;color:#E8EEF8}.xlc-fs .wkz{display:none}.wkz .h{display:flex;justify-content:space-between;font-size:13px;color:#A9B5C9;font-weight:700}.wkz{word-break:keep-all}.wkz .a{display:block;font-size:16.5px;margin-top:9px}.wkz p{margin:3px 0 0;color:#C9D3E3}.wkz .u{color:#FF6B6B;font-weight:700}.wkz .d{color:#6CA6FF;font-weight:700}.wkz .t{display:flex;gap:5px;margin-top:8px}.wkz .t button{flex:1;min-height:44px;border:1px solid #3B4C69;background:#0B1628;color:#C9D3E3;border-radius:10px;font:700 14px/1.15 -apple-system,'Noto Sans KR',Roboto,sans-serif;padding:0}.wkz .t button.on{background:#fff;color:#0B1628;border-color:#fff}.wkz .t small{display:block;font-size:11px;font-weight:400}.wkz svg{display:block;width:100%;height:auto;margin-top:8px}.wkz .s{font-size:12.5px;color:#A9B5C9}";
  document.head.appendChild(css);
  function pc(v, n) { return (v < 0 ? "−" : "+") + Math.abs(v * 100).toFixed(n || 0) + "%"; }
  function hrs(o, t) { return o.h.slice(0, 2).map(function (h) { return kr(h, t) + "시"; }).join("와 ") + (o.h.length > 2 ? " 등" : ""); }
  function plot(r, t) {
    var x0 = 2, w = 17.4, m = 52, mx = .04, s, h; C.forEach(function (c) { mx = Math.max(mx, (r.U[c] || 0) / r.n, (r.D[c] || 0) / r.n); }); s = 38 / mx; h = '<svg viewBox="0 0 300 120" role="img" aria-label="시간마다 평균 오른 폭과 내린 폭">';
    C.forEach(function (c, i) {
      var x = x0 + i * w, y = (x + 6.5).toFixed(1);
      [[r.U[c], -1, "#FF6B6B"], [r.D[c], 1, "#4F8DF0"]].forEach(function (q) { var v = (q[0] || 0) / r.n, z = v * s; if (v < .005) return; h += '<rect x="' + x.toFixed(1) + '" y="' + (q[1] < 0 ? m - 1 - z : m + 1).toFixed(1) + '" width="13" height="' + z.toFixed(1) + '" rx="' + Math.min(2, z / 2).toFixed(1) + '" fill="' + q[2] + '"/><text x="' + y + '" y="' + (q[1] < 0 ? m - 4 - z : m + 11 + z).toFixed(1) + '" fill="#E8EEF8" font-size="10" text-anchor="middle">' + Math.round(v * 100) + "</text>"; });
      if (!(i % 2)) h += '<text x="' + (i ? y : 0) + '" y="117" fill="#A9B5C9" font-size="10"' + (i ? ' text-anchor="middle"' : "") + ">" + (i ? kr(c, t) + "시" : "데이") + "</text>";
    }); return h + '<path d="M0 52H300" stroke="#3B4C69"/></svg>';
  }
  function html(s) {
    var t = Date.now(), o = DB[s], n = today(t), k = SEL[s] == null ? n : SEL[s], h = '<div class="h"><span>🗓 요일별 움직인 시간 (최근 두 달)</span></div>', r, u, d, dn;
    if (!o) return h + "<p>두 달치를 받는 중이에요</p>"; if (o === 1 || !o.some(function (x) { return x.n; })) return h + "<p>두 달치 자료를 못 받았거나 거래가 거의 없었어요</p>";
    h += '<div class="t">' + turn(n).map(function (i) { return '<button type="button" data-w="' + i + '"' + (i === k ? ' class="on"' : "") + ">" + W[i] + "<small>" + (near(i, n) || o[i].n + "번") + "</small></button>"; }).join("") + "</div>"; r = o[k]; if (!r.n) return h + "<p>" + W[k] + "요일에는 거래가 거의 없었어요</p>";
    u = top(r.uh); d = top(r.dh); dn = r.g.filter(function (x) { return x < 0; }).length;
    h += '<b class="a">' + W[k] + "요일 " + r.n + "번" + (u.n < 2 ? ", 크게 오른 시간이 매번 달랐어요" : " 중 " + u.n + "번은 " + (u.h.length > 1 ? "각각 " : "") + hrs(u, t) + "에 가장 크게 올랐어요") + "</b>" + "<p>그 한 시간에 보통 <span class='u'>" + pc(mid(r.up)) + "</span>, 가장 컸을 때 <span class='u'>" + pc(Math.max.apply(null, r.up)) + "</span></p><p>가장 크게 내린 한 시간엔 보통 <span class='d'>" + pc(mid(r.dn)) + "</span>" + (d.n < 2 ? "" : "<br>" + r.n + "번 중 " + d.n + "번은 " + (d.h.length > 1 ? "각각 " : "") + hrs(d, t)) + "</p><p>데이장이 끝났을 때 " + r.n + "번 중 " + dn + "번 내려 있었어요<br>전날 끝과 견줘 보통 " + pc(mid(r.g), 1) + "</p>" + plot(r, t);
    return h + "<p class='s'>막대는 그 시간에 평균 몇 % <span class='u'>올랐고</span> <span class='d'>내렸는지</span>예요. 데이장 안의 움직임은 지난 자료가 없어 끝난 값만 봐요. 누가 샀는지는 알 수 없고, 요일마다 " + r.n + "번 안팎뿐이라 우연일 수 있어요</p>";
  }
  function pull(s) {
    var n = Date.now(); if (busy && n - busy < 15e3 || n - (AT[s] || 0) < (DB[s] && DB[s] !== 1 ? 36e5 : 6e4) || !window.BXAC || !BXAC.ask) return; busy = n; AT[s] = n;
    BXAC.ask("req", ["https://api.robinhood.com/marketdata/historicals/?symbols=" + s + "&interval=hour&span=3month&bounds=24_7"], function (d) { busy = 0; var r = d && d.results && d.results[0]; try { if (r && r.symbol === s && (r.historicals || []).length) DB[s] = calc(r.historicals, Date.now()); else DB[s] = DB[s] || 1; } catch (e) { DB[s] = DB[s] || 1; } tick(); });
  }
  function sym(n) { var s = ((n.querySelector(".fsn") || {}).textContent || "").trim(), r = n.closest("[data-s]"); return s || (r ? r.dataset.s : ""); }
  function tick() {
    if (document.hidden) return; [].forEach.call(document.querySelectorAll(".xlc"), function (n) {
      var t = n.querySelector(".sgz") || n.querySelector(".mzy") || n.querySelector(".bx-gd"), s, g, h; if (!t || !n.offsetWidth || !/^[A-Z.]{1,6}$/.test(s = sym(n))) return; g = n.querySelector(".wkz");
      if (!g) { g = document.createElement("div"); g.className = "wkz"; g.addEventListener("click", function (e) { e.stopPropagation(); var b = e.target.closest("[data-w]"); if (b) { SEL[sym(n)] = +b.dataset.w; tick(); } }); ["touchstart", "touchmove", "pointerdown", "wheel"].forEach(function (k) { g.addEventListener(k, function (e) { e.stopPropagation(); }, { passive: true }); }); }
      if (g.previousSibling !== t && !(t.nextSibling && t.nextSibling.className === "sgz")) t.parentNode.insertBefore(g, t.nextSibling); pull(s); h = html(s); if (g.__h !== h) { g.innerHTML = h; g.__h = h; }
    });
  }
  api.html = html; setInterval(tick, 900);
  /* 요일순 정렬 (와이 12/29, 버터 "요일 경향 별 정렬하고 싶어"): 종목마다 "가장 크게 오른 한 시간"의 보통 폭이 가장 큰 요일을 찾아, 그 요일이 오늘인 종목 → 내일 → 모레 차례로 세움(버터 12/30). 같은 요일 안에서는 폭이 큰 것부터. 위 칸의 첫 숫자와 같은 셈
     3번이 안 되는 요일은 안 보고, 다 모자라면 꼴등. 정렬을 골랐을 때만 다섯 종목씩 받고, 그날 잰 값은 폰에 적어 두고 다시 씀 */
  var KEY = "bx:wks2", MINN = 3, V = {}, VD = "", TRY = {}, going = 0, goAt = 0, drawn = 0, left = 0;
  function dkey() { var t = Date.now(); return new Date(t - 36e5).toISOString().slice(0, 10) + "/" + today(t); }              // 한국 10시에 바뀜
  function sum(R) { return R.map(function (r) { var u = r.n ? top(r.uh) : null; return u ? [+mid(r.up).toFixed(4), u.h[0], u.n, r.n, u.h.length] : [0, 0, 0, 0, 0]; }); }
  function same() { var k = dkey(); if (VD === k) return; VD = k; V = {}; TRY = {}; try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.d === k && o.V) V = o.V; } catch (e) {} }
  function keep() { try { localStorage.setItem(KEY, JSON.stringify({ d: VD, V: V })); } catch (e) {} }
  function picked() { var a = document.getElementById("xsortSel"), b = document.querySelector(".bx-x2 select"); return !!(a && a.value === "o:wk" || b && b.value === "wk"); }
  function good(s) { return best(V[s], today(Date.now()), MINN); }
  function again(f) { var n = Date.now(); if (window.__xRender && (f || n - drawn > 4e3)) { drawn = n; try { window.__xRender(); } catch (e) {} } }
  function sorter() {
    if (document.hidden) return; var y = picked(), n = Date.now(); if (y) { same(); if (going && n - goAt > 2e4) going = 0;
      var I = ((window.__xD && window.__xD.items) || []).map(function (x) { return x.s; }).filter(function (s) { return /^[A-Z.]{1,8}$/.test(s) && !V[s]; }), L = I.filter(function (s) { return n - (TRY[s] || 0) > 12e4; }).slice(0, 5); left = I.length;
      if (L.length && !going && window.BXAC && BXAC.ask) { going = 1; goAt = n; L.forEach(function (s) { TRY[s] = n; });
        BXAC.ask("req", ["https://api.robinhood.com/marketdata/historicals/?symbols=" + L.join(",") + "&interval=hour&span=3month&bounds=24_7"], function (d) { going = 0; ((d && d.results) || []).forEach(function (r) { if (!r || !r.symbol || !(r.historicals || []).length) return; try { var R = calc(r.historicals, Date.now()); DB[r.symbol] = R; AT[r.symbol] = Date.now(); V[r.symbol] = sum(R); } catch (e) {} }); if (d && d.results) L.forEach(function (s) { if (!V[s]) V[s] = []; }); left = I.filter(function (s) { return !V[s]; }).length; keep(); again(left <= 0); paint(); });
      } }
    paint();
  }
  function paint() {
    var y = picked(), h = document.getElementById("sorts"), e = document.getElementById("bxwk"), t = Date.now(), n = today(t), x = y ? "가장 크게 오르던 요일이 " + turn(n).map(function (k) { return W[k]; }).join("→") + " 차례" + (left > 0 ? " · " + left + "종목 받는 중" : "") + " · 몇 번뿐이라 우연일 수 있어요" : "";
    if (x && h && !e) { e = document.createElement("div"); e.id = "bxwk"; h.after(e); } if (e) { if (e.textContent !== x) e.textContent = x; e.style.display = x ? "" : "none"; }
    document.querySelectorAll("#main .row[data-s]").forEach(function (r) {
      var v = y && good(r.dataset.s), q = r.querySelector(".bx-wk"), z = v ? "🗓 " + (near(v.k, n) ? near(v.k, n) + " " : "") + W[v.k] + "요일에 가장 셈 · 보통 " + pc((v = v.v)[0]) + (v[2] > 1 && v[4] === 1 ? " · " + kr(v[1], t) + "시에 " + v[3] + "번 중 " + v[2] + "번" : " · 시간은 매번 달라요") : y && V[r.dataset.s] ? "🗓 요일 기록이 모자라요" : "";
      if (!q) { if (!z) return; q = document.createElement("div"); q.className = "bx-wk"; var c = r.querySelector(".xtv"); c = c && c.closest(".sub"); if (c) c.after(q); else { c = r.querySelector(".nm"); if (!c) return; c.parentNode.appendChild(q); } } if (q.textContent !== z) q.textContent = z; q.style.display = z ? "" : "none";
    });
  }
  css.textContent += ".bx-wk{order:8;flex:0 0 100%;font-size:12px;color:#FFD166;font-weight:700}#bxwk{flex:0 0 100%;font-size:11.5px;color:#A9B5C9;padding:2px 0 0}";
  window.__wkNow = function (s) { var v = good(s); return v ? (5 - v.g) * 1e3 + v.v[0] : null; };                      // 클수록 앞. 오늘 요일이 맨 앞. 모르면 null(꼴등)
  var MM = document.getElementById("main"); if (MM && window.MutationObserver) new MutationObserver(paint).observe(MM, { childList: true });
  document.addEventListener("change", function (e) { if (e.target.closest && e.target.closest("#sorts")) setTimeout(function () { sorter(); again(true); }, 0); }); setInterval(sorter, 1500);
})(typeof window !== "undefined" ? window : globalThis);
