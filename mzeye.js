/* 👁 마쯔가 눈으로 보기 (와이 12/27, 버터 "튜터 파트는 오히려 더 기능을 강화해서 내가 그걸 토대로 직접 매일도 매수가 가능할 수 있게끔")
   차트 튜터 바로 아래. 그가 본다고 쓴 것을 이 종목의 봉으로 세어 보여 주고, 버터가 살 값·버릴 값·남길 돈을 직접 정하게 도움
   사라는 신호는 없음 (새 밤을 통과한 타점이 아직 0개). 보기만: 주문·소리·알림·봇은 안 건드림. 메인과 베타가 같은 파일을 씀. 끄기: 이 파일 줄 하나를 지움 */
(function (root) {
  "use strict";
  /* B = 봉 [{t,h,l,c,v}] 10:00부터, pc = 전날 값, n = 지금 → 쏜 고점, 그 뒤 최저, 안 흐른 분, 최근 거래 */
  function look(B, pc, n) {
    var H = 0, Ht = 0, L = 1 / 0, Lt = 0, R = 0, last = 0, a = 0, b = 0; if (!B.length || !(pc > 0)) return null;
    B.forEach(function (x) { if (x.h > H) { H = x.h; Ht = x.t; L = 1 / 0; } if (x.l < L) { L = x.l; Lt = x.t; } if (x.c < pc && last >= pc || x.c < pc && !R) R = x.t; if (x.c >= pc) R = 0; last = x.c; if (x.t >= n - 6e5) a += x.v * x.c; else if (x.t >= n - 18e5) b += x.v * x.c; });
    return { H: H, Ht: Ht, L: L, Lt: Lt, last: last, up: H / pc - 1, g: last / pc - 1, red: last < pc, held: Math.max(0, Math.floor((n - Math.max(Lt, R)) / 6e4) - 1), off: last / L - 1, v10: a, v20: b / 2, pc: pc };
  }
  /* 산 기록(오래된 것부터 [k, p, q])에서 마지막에 산 것이 평균을 올렸나 → [전 평균, 새 평균] */
  function raised(T) { var q = 0, c = 0, r = null; T.forEach(function (x) { var n = x.q > 0 ? x.q : 1; if (x.k === "b" && x.p > 0) { var a = q > 0 ? c / q : 0; q += n; c += x.p * n; r = a > 0 && x.p > a ? [a, c / q] : null; } else if (x.k === "s") { var f = x.q > 0 && q > 0 ? Math.min(1, x.q / q) : 1; q -= q * f; c -= c * f; if (q < 1e-9) q = c = 0; r = null; } }); return q > 0 ? r : null; }
  var BIG = .8, HOLD = 15;                                            // 버터 12/28 "80%로 해 … 15분으로 하고" (원래 88%, 10분)
  /* 지금 모습 한 줄 */
  function word(v, k) {
    if (v.up <= 0) return ["아직 안 쐈어요", "그는 크게 쏜 뒤 꺼진 종목에 자리를 잡았어요"];
    if (v.up < BIG) return ["아직 크게 안 쐈어요", "+80%부터 크게 쏜 것으로 봐요. 지금은 +" + Math.floor(v.up * 100) + "%까지예요"];
    if (!v.red) return ["아직 전날 값 위예요", "이미 오른 것은 “소액으로만”이라고 썼어요. 전날 값 아래로 꺼지면 다시 봐요"];
    if (v.held < HOLD) return ["꺼졌어요. " + v.held + "분째 버티는 중", "“안흐르고 10분이상 버티는” 것을 봤어요. 우리는 15분으로 봐요. 새 저점이 나오면 다시 세요"];
    return ["꺼진 뒤 " + v.held + "분째 안 흘러요", k === "day" ? "그가 넘겨 갈 후보라고 쓴 모습이에요. 왜 꺼졌는지와 버릴 값을 먼저 봐요" : "“안흐른다는거 자체가 80%는 성공한듯”이라고 쓴 모습이에요. 튀면 전부 팔았어요"];
  }
  var X = { look: look, raised: raised, word: word, BIG: BIG, HOLD: HOLD }; root.BXEYE = X; if (typeof module !== "undefined" && module.exports) module.exports = X;
})(typeof window !== "undefined" ? window : globalThis);

(function () {
  "use strict";
  if (typeof document === "undefined" || !window.__bxGuide || window.__mzeye) return; window.__mzeye = 1;
  var Y = window.BXEYE, G = window.__bxGuide, KEY = "bx:mzeye", ST = {}, OPEN = {}, C = [["n", "왜 쏘고 왜 꺼졌는지 뉴스를 봤어요"], ["o", "공모 값, 워런트, 병합 날짜를 봤어요"], ["b", "공매도 수량과 이자율을 봤어요"], ["w", "호가에 매도벽이 두껍지 않아요"]];
  try { ST = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {} if (!ST || typeof ST !== "object") ST = {}; if (!ST.c) ST.c = {};
  function save() { try { var d = day(); Object.keys(ST.c).forEach(function (k) { if (k.indexOf(d) !== 0) delete ST.c[k]; }); localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
  function day() { return window.BXDAY ? BXDAY.at(Date.now(), window.BXE).day : new Date().toISOString().slice(0, 10); }
  function fm(p) { return !(p > 0) ? "-" : p >= 1 ? "$" + p.toFixed(2) : "$" + p.toFixed(4); }
  function pc(v, z) { return (v >= 0 ? "+" : "−") + Math.abs(v * 100).toFixed(z == null ? 1 : z) + "%"; }
  function money(v) { return v >= 1e6 ? "$" + (v / 1e6).toFixed(1) + "M" : v >= 1e3 ? "$" + Math.round(v / 1e3) + "K" : "$" + Math.round(v); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function sym(n) { var s = ((n.querySelector(".fsn") || {}).textContent || "").trim(), r = n.closest("[data-s]"); return s || (r ? r.dataset.s : ""); }
  function hm(t) { var d = new Date(t + 324e5); return ("0" + d.getUTCHours()).slice(-2) + ":" + ("0" + d.getUTCMinutes()).slice(-2); }
  function view(s) {
    var n = Date.now(), v = G.again(s), z = window.BXE && BXE.zone(n), k = new Date(n + 324e5), a = Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate(), 1); if (a > n) a -= 864e5; if (!v || !z || z.k === "off") return null;
    var B = ((window.__lcBars && window.__lcBars(s)) || []).filter(function (b) { return b.t >= a && b.t + 6e4 <= n && b.c > 0; }), r = z.k !== "day" && B.length < 5 ? null : Y.look(B, v.pc, n); if (r) r.k = z.k; return r;
  }
  function trades(s) { try { return (JSON.parse(localStorage.getItem("mytrades")) || []).filter(function (x) { return x && x.s === s; }).sort(function (a, b) { return a.t - b.t; }); } catch (e) { return []; } }
  var css = document.createElement("style");
  css.textContent = ".mzy{margin:8px 0 4px;background:#13233D;border:1px solid #5A4A1C;border-radius:12px;padding:10px 12px;font:14px/1.45 -apple-system,'Noto Sans KR',Roboto,sans-serif;color:#E8EEF8}.xlc-fs .mzy{display:none}.mzy .h{display:flex;align-items:center;gap:6px;font-size:13px;color:#F5C451;font-weight:700}.mzy .a{display:block;font-size:17px;margin-top:3px}.mzy p{margin:2px 0 0;color:#C9D3E3}.mzy .sp{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:9px 0 2px}.mzy .sp i{font-style:normal;font-size:11.5px;color:#8C9BB4;border-top:4px solid #2B3D5C;padding-top:4px;text-align:center}.mzy .sp i.ok{border-color:#F5C451;color:#fff}" +
    ".mzy .kv{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin:8px 0}.mzy .kv div{background:#0B1628;border-radius:9px;padding:6px 8px;min-width:0}.mzy small{display:block;font-size:12px;color:#A9B5C9}.mzy .kv b{font-size:14px;font-variant-numeric:tabular-nums;white-space:nowrap}.mzy .u{color:#FF6B6B}.mzy .d{color:#6CA6FF}.mzy button{min-height:44px;border:1px solid #3B4C69;background:#0B1628;color:#E8EEF8;border-radius:10px;padding:0 12px;font:700 13.5px/1.2 -apple-system,'Noto Sans KR',Roboto,sans-serif}.mzy .wd{width:100%;margin-top:6px;border-color:#F5C451;color:#F5C451}.mzy .al{margin:8px 0;padding:8px 10px;border-left:4px solid #FF6B6B;background:#0B1628;border-radius:0 8px 8px 0;color:#fff}" +
    ".mzy label.k{display:flex;gap:10px;align-items:center;min-height:42px;border-top:1px solid #24344F;font-size:14.5px}.mzy label.k input{width:22px;height:22px;flex:none;accent-color:#34D399;margin:0}.mzy .fr{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:10px 0 6px}.mzy .fr label{font-size:12px;color:#A9B5C9;min-width:0}.mzy .fr input{width:100%;height:44px;border-radius:10px;border:1px solid #3B4C69;background:#0B1628;color:#fff;font-size:16px;padding:0 8px;margin-top:2px}.mzy ul{margin:4px 0;padding-left:18px;color:#E8EEF8}.mzy li{margin:2px 0}.mzy .bt{display:flex;gap:6px;margin-top:8px}.mzy .bt button{flex:1}.mzy .ft{font-size:12.5px;color:#8C9BB4;margin-top:8px}";
  document.head.appendChild(css);
  function box(t, v, sub) { return "<div><small>" + t + "</small><b>" + v + "</b><small>" + sub + "</small></div>"; }
  function plan(s, r) {
    var F = ST.f && ST.f[s] || {}, m = +(ST.m || 0), p = F.p > 0 ? +F.p : r ? r.last : 0, x = F.x > 0 ? +F.x : r && r.L < p ? r.L : 0, q1, q2, o = ""; if (!(m > 0) || !(p > 0)) return "<p>쓸 돈을 넣으면 나눠 살 주수와 잃을 돈을 말할게요</p>";
    q1 = Math.floor(m * .3 / p); q2 = Math.floor(m * .7 / p); if (x > 0 && x >= p) return "<p>버릴 값은 살 값보다 낮아야 해요</p>"; if (q1 < 1) return "<p>이 돈으로는 1주도 못 나눠 사요</p>";
    o += "<li>먼저 <b>" + q1.toLocaleString() + "주</b> (" + money(q1 * p) + "), 더 살 돈 " + money(m - q1 * p) + " 남김</li><li>더 산다면 " + fm(p) + " 근처나 아래에서만, 많아야 " + q2.toLocaleString() + "주</li>";
    o += x > 0 ? "<li>" + fm(x) + "가 깨지면 버려요. 먼저 산 것만이면 <b class='d'>−" + money(q1 * (p - x)) + "</b>, 다 샀으면 <b class='d'>−" + money((q1 + q2) * (p - x)) + "</b></li>" : "<li>버릴 값을 정해 주세요</li>";
    return "<ul>" + o + "<li>튀면 전부 팔아요. 20~30%는 <b class='u'>" + fm(p * 1.2) + "~" + fm(p * 1.3) + "</b>. 그가 이긴 것은 절반이 +5~14%에서 팔렸어요</li></ul><p class='ft'>나누는 몫은 그의 “600불에 1400불”을 따랐어요. 수수료와 밀리는 값은 뺀 셈이에요</p>";
  }
  function html(s) {
    var r = view(s), w = r && Y.word(r, r.k), o = OPEN[s], d = day() + s, c = ST.c[d] || {}, R = Y.raised(trades(s)), F = ST.f && ST.f[s] || {}, h = '<div class="h">👁 마쯔가 눈으로 보기</div>';
    if (!r) h += '<b class="a">지금은 볼 봉이 없어요</b><p>장이 열리면 쏘고 꺼진 모습을 세어 줄게요</p>';
    else h += '<b class="a">' + w[0] + "</b><p>" + esc(w[1]) + '</p><div class="sp">' + [["쏨", r.up >= Y.BIG], ["꺼짐", r.up >= Y.BIG && r.red], ["15분 버팀", r.up >= Y.BIG && r.red && r.held >= Y.HOLD], ["확인 " + C.filter(function (q) { return c[q[0]]; }).length + "/4", C.every(function (q) { return c[q[0]]; })]].map(function (q) { return '<i class="' + (q[1] ? "ok" : "") + '">' + q[0] + "</i>"; }).join("") + '</div><div class="kv">' + box("가장 높이", "<span class='u'>" + pc(r.up, 0) + "</span>", hm(r.Ht)) + box("전날보다", "<span class='" + (r.g < 0 ? "d" : "u") + "'>" + pc(r.g) + "</span>", fm(r.last)) + box("버틴 저점", fm(r.L), "지금 " + pc(r.off) + " 위") + "</div>";
    if (R) h += '<div class="al"><b>더 비싸게 사서 평균이 올라갔어요</b> (' + fm(R[0]) + " → " + fm(R[1]) + ")<br>마쯔가가 가장 크게 잃은 이샬고가 이랬어요. 2.13 → 2.47, −3,016만 원</div>";
    h += '<button type="button" class="wd" data-y="o">' + (o ? "접기" : "사기 전에 확인하고 계획 세우기") + "</button>"; if (!o) return h;
    if (r) h += '<p style="margin-top:8px">거래 최근 10분 ' + money(r.v10) + " · 그 앞 20분은 10분에 " + money(r.v20) + "</p>";
    h += '<div style="margin-top:8px">' + C.map(function (q) { return '<label class="k"><input type="checkbox" data-k="' + q[0] + '"' + (c[q[0]] ? " checked" : "") + ">" + q[1] + "</label>"; }).join("") + "</div>";
    h += '<div class="fr"><label>쓸 돈 ($)<input inputmode="decimal" data-f="m" value="' + esc(ST.m || "") + '" placeholder="100"></label><label>살 값<input inputmode="decimal" data-f="p" value="' + esc(F.p || "") + '" placeholder="' + (r ? fm(r.last).slice(1) : "") + '"></label><label>버릴 값<input inputmode="decimal" data-f="x" value="' + esc(F.x || "") + '" placeholder="' + (r && r.L < r.last ? fm(r.L).slice(1) : "") + '"></label></div><div class="pl">' + plan(s, r) + "</div>";
    return h + '<div class="bt"><button type="button" data-y="k">카카오에서 열기</button><button type="button" data-y="b">샀어요로 적기</button></div><p class="ft">사라는 신호가 아니에요. 새 밤에서 확인된 타점은 아직 0개라, 살지는 버터가 정해요. 여기서 주문은 나가지 않아요</p>';
  }
  function num(v) { v = parseFloat(String(v).replace(/[^0-9.]/g, "")); return v > 0 ? v : 0; }
  function kakao(n, s) { var r = n.closest(".row") || document.querySelector('.row[data-s="' + s + '"]'), a = r && (r.querySelector("a.xk") || r.querySelector(".det a[href^='https:']")), x = r && r.querySelector(".xk"); if (a && a.href && window.XRN && XRN.kakao2) { try { return XRN.kakao2(s, a.href); } catch (e) {} } if (x) x.click(); else if (a) a.click(); }
  function act(g, n, s, k) {
    if (k === "o") OPEN[s] = !OPEN[s]; if (k === "k") return kakao(n, s);
    if (k === "b") { var r = view(s), F = ST.f && ST.f[s] || {}, p = F.p > 0 ? +F.p : r ? r.last : 0, q = ST.m > 0 && p > 0 ? Math.floor(ST.m * .3 / p) : 0, b = g.querySelector('[data-y="b"]'); if (!(p > 0) || !window.BXOW) return; if (!g.__s) { g.__s = 1; b.textContent = fm(p) + (q ? " · " + q + "주로 적을까요?" : "에 샀다고 적을까요?"); setTimeout(function () { g.__s = 0; g.__h = ""; tick(); }, 5e3); return; } g.__s = 0; BXOW.buy(s, p, q); }
    g.__h = ""; tick();
  }
  function tick() {
    if (document.hidden) return; [].forEach.call(document.querySelectorAll(".xlc"), function (n) {
      var t = n.querySelector(".bx-gd"), s, g, h; if (!t || !n.offsetWidth || !(s = sym(n))) return; g = n.querySelector(".mzy");
      if (!g) { g = document.createElement("div"); g.className = "mzy"; g.setAttribute("role", "region"); g.setAttribute("aria-label", s + " 마쯔가 눈으로 보기"); g.addEventListener("click", function (e) { e.stopPropagation(); var b = e.target.closest("[data-y]"); if (b) { e.preventDefault(); act(g, n, sym(n), b.dataset.y); } }); ["touchstart", "touchmove", "pointerdown", "wheel"].forEach(function (k) { g.addEventListener(k, function (e) { e.stopPropagation(); }, { passive: true }); });
        g.addEventListener("change", function (e) { var q = e.target.dataset.k, d = day() + sym(n); if (!q) return; var c = ST.c[d] || (ST.c[d] = {}); if (e.target.checked) c[q] = 1; else delete c[q]; save(); g.__h = ""; tick(); });
        g.addEventListener("input", function (e) { var f = e.target.dataset.f, y = sym(n); if (!f) return; if (f === "m") ST.m = num(e.target.value) || ""; else { ST.f = ST.f || {}; (ST.f[y] = ST.f[y] || {})[f] = num(e.target.value) || ""; } var K = Object.keys(ST.f || {}); if (K.length > 40) delete ST.f[K[0]]; save(); g.querySelector(".pl").innerHTML = plan(y, view(y)); }); }
      if (t.nextSibling !== g) t.parentNode.insertBefore(g, t.nextSibling); if (g.__s || g.contains(document.activeElement) && document.activeElement.dataset.f) return; h = html(s); if (g.__h !== h) { g.innerHTML = h; g.__h = h; }
    });
  }
  setInterval(tick, 700); tick(); window.__mzEye = { view: view, tick: tick };
})();
