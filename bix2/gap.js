/* 괴리: 같은 종목의 로빈후드 값과 한투 값이 얼마나 다른지 (아이, 버터 12/23 00:28 "베타에 괴리 넣어")
   본 앱과 같은 계산: 괴리 = 로빈 현재가 ÷ 한투 현재가 − 1 · 호가 괴리 = 1호가 가운데끼리. 보여 주기만 하고 규칙, 튜터, 가상 장부는 이 값을 쓰지 않아요
   카드에는 빈 칸(gapBox)만 넣고 글자는 여기서 채워요. 그래야 1초마다 화면 전체를 다시 그리지 않아요 */
(function () {
  "use strict";
  var X = window.BX, E = X.E, S = X.S, K = {}, R = {}, ask = {}, busy = 0, rAt = 0, EXN = { 200: ["NYS", "BAY"], 201: ["NAS", "BAQ"], 202: ["AMS", "BAA"] }, NO = { XNYS: 200, XNAS: 201, XASE: 202, NYS: 200, NAS: 201, AMS: 202 };
  function zone() { return E.zone(Date.now()).k; }
  function exOf(s) {                                                                                                    // 한투 거래소 이름. 데이장은 이름이 따로 있음
    var it = S.items.filter(function (x) { return x.s === s; })[0], m = /\/info\/(\d{3})\//.exec(it && it.url || ""), n = m && m[1], r, B = window.BXKX || {}, k;
    if (!n && (r = S.rank.filter(function (x) { return x.s === s; })[0])) n = NO[r.ex]; if (!n) for (k in B) if ((" " + B[k] + " ").indexOf(" " + s + " ") >= 0) n = k;
    return EXN[n] ? EXN[n][zone() === "day" ? 1 : 0] : "";
  }
  function mid(o) { return o.b > 0 && o.a > 0 ? (o.b + o.a) / 2 : 0; }
  X.gap = function (s) {
    var k = K[s], r = R[s]; if (!k || !r || !(k.l > 0) || !(r.l > 0) || k.ex !== exOf(s)) return null;                     // 장이 바뀌면 앞 장의 한투 값은 안 씀
    return { g: r.l / k.l - 1, h: mid(r) && mid(k) ? mid(r) / mid(k) - 1 : null, k: k.l, r: r.l, t: Math.min(k.t, r.t) };
  };
  function num(v) { var z = Math.abs(v) < .0005; return '<b class="' + (z ? "s" : X.cls(v)) + '">' + (z ? "0.0%" : X.pct(v, 1)) + "</b>"; }
  function text(s, full) {
    if (!X.kis()) return "괴리 — 한투 키가 없어요"; var g = X.gap(s), e = K[s] && K[s].err;
    if (!g) return "괴리 — " + (zone() === "off" ? "쉬는 시간이에요" : !exOf(s) ? "거래소를 몰라요" : e ? "한투: " + X.esc(String(e).slice(0, 40)) : "받는 중이에요");
    return "<span>괴리 " + num(g.g) + ' <small class="m">(' + X.ago(Date.now() - g.t) + ")</small></span><i> · </i><span>호가 괴리 " + (g.h == null ? "—" : num(g.h)) + "</span>" + (full ? "<br>로빈 " + X.px(g.r) + " · 한투 " + X.px(g.k) : "");
  }
  X.gapBox = function (s, full, fast) { return X.demo.on ? "" : '<div class="sub gapx" data-g="' + X.esc(s) + '"' + (full ? " data-full" : "") + (fast ? " data-fast" : "") + "></div>"; };
  function boxes() { return [].slice.call(document.querySelectorAll("main .gapx[data-g]")).filter(function (n) { return /^[A-Z.]{1,8}$/.test(n.dataset.g); }); }
  function paint() { boxes().forEach(function (n) { var h = text(n.dataset.g, "full" in n.dataset); if (n.__h !== h) { n.__h = h; n.innerHTML = h; } }); }
  function seen(n) { var r = n.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight; }
  /* 화면에 보이는 종목만 받음. 펼친 종목 2초, 나머지 8초. 한투는 한 번에 하나씩 물어서 순위 받는 길을 막지 않음 */
  function poll() {
    if (document.hidden || X.demo.on || !S.live || !X.kis() || zone() === "off") return; var need = {}, n = Date.now(), best = "", late = -1;
    boxes().forEach(function (b) { if (seen(b)) { var s = b.dataset.g; need[s] = Math.min(need[s] || 8e3, "fast" in b.dataset ? 2e3 : 8e3); } }); var L = Object.keys(need).slice(0, 40); if (!L.length) return;
    if (n - rAt > 3e3) {
      rAt = n; X.xrn("req", ["https://api.robinhood.com/marketdata/quotes/?bounds=24_5&symbols=" + L.join(",")]).then(function (d) {
        var reg = zone() === "reg"; ((d && d.results) || []).forEach(function (q) { if (q && q.symbol) R[q.symbol] = { b: +q.bid_price || 0, a: +q.ask_price || 0, l: +(reg ? q.last_trade_price : q.last_non_reg_trade_price || q.last_extended_hours_trade_price || q.last_trade_price) || 0, t: Date.now() }; }); paint();
      });
    }
    if (busy) return; L.forEach(function (s) { var w = n - (ask[s] || 0) - need[s]; if (w >= 0 && w > late && exOf(s)) { late = w; best = s; } }); if (!best) return;
    var ex = exOf(best); busy = 1; ask[best] = n; X.xrn("kisAsk", [ex, best], 15000).then(function (j) {
      busy = 0; if (j && !j.err && +j.l > 0) K[best] = { l: +j.l, b: +j.b || 0, a: +j.a || 0, t: +j.t || Date.now(), ex: ex }; else if (!K[best] || K[best].ex !== ex) K[best] = { err: (j && j.err) || "답이 없어요", ex: ex }; paint();
    });
  }
  new MutationObserver(paint).observe(document.querySelector("main"), { childList: true });                              // 화면을 다시 그리면 빈 칸을 바로 채움
  X.gapTick = function () { poll(); paint(); };                                                                          // core.js의 1초 타이머가 부름
})();
