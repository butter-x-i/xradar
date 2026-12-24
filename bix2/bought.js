/* 진짜로 산 종목 표시 (아이 12/23, 버터 "어 보유했다라고 누를 수 있는 곳이 없어"): 종목 칸마다 "샀어요" 단추. 산 값을 넣으면 메인의 내 보유와 같은 곳(own.js)에 적힘
   주문은 안 나감. 가상 장부와도 따로. 적은 뒤에는 차트 아래 튜터(guide.js)가 산 값으로 손절과 팔 값을 말함 */
(function () {
  "use strict";
  var X = window.BX, W = window.BXOW, S = X.S; if (!W) { X.ownBox = X.ownList = function () { return ""; }; return; }
  function off() { return X.demo.on || !S.live; }
  function box(s, o) { var v = X.live(s).l, g = o.avg > 0 && v > 0 ? v / o.avg - 1 : null; return "💼 샀어요 " + (o.avg > 0 ? X.px(o.avg) : "") + (o.q ? " · " + (+o.q.toFixed(4)) + "주" : "") + (g == null ? "" : ' <b class="' + X.cls(g) + '">' + X.pct(g, 1) + "</b>"); }
  X.ownBox = function (s) { if (off()) return ""; var o = W.get(s); return '<div class="own"><button data-a="own" data-s="' + X.esc(s) + '"' + (o ? ' class="on"' : "") + ">" + (o ? box(s, o) : "💼 샀어요") + "</button></div>"; };
  function ask(s, o) {
    var v = X.live(s).l, F = { p: o && o.avg > 0 ? +o.avg.toFixed(4) : v > 0 ? +v.toFixed(v < 1 ? 4 : 2) : "", q: o && o.q ? +o.q.toFixed(4) : "" };
    var btn = o ? [["고친 값 저장", "fix"], ["팔았어요", "sold", "b"], ["닫기", null, "b"]] : [["산 걸로 적기", "buy"], ["그만두기", null, "b"]];
    var w = X.dlg("<h2>" + X.esc(s) + (o ? " 들고 있어요" : " 샀어요") + '</h2><p class="s">이 폰에만 적어요. 주문은 안 나가요.</p><label for="op">산 값 ($)</label><input id="op" inputmode="decimal" autocomplete="off" value="' + F.p + '"><label for="oq">몇 주 (안 적어도 돼요)</label><input id="oq" inputmode="decimal" autocomplete="off" value="' + F.q + '"><p class="sub" style="margin:8px 0">' + (o ? "팔았어요를 누르면 지금 값 " + X.px(v) + "에 판 것으로 적어요." : "지금 값 " + X.px(v) + "을 넣어 뒀어요. 실제로 산 값으로 고쳐 주세요.") + "</p>", btn), d = document.getElementById("dlg");
    [["op", "p"], ["oq", "q"]].forEach(function (k) { var i = d.querySelector("#" + k[0]); i.addEventListener("input", function () { F[k[1]] = i.value; }); });
    return w.then(function (a) {
      if (!a) return; var p = parseFloat(String(F.p).replace(/[^0-9.]/g, "")), q = parseFloat(String(F.q).replace(/[^0-9.]/g, "")) || 0; if (a === "sold") { W.sell(s, v); X.toast(s + " 판 것으로 적었어요"); return X.draw(); }
      if (!(p > 0) || v > 0 && (p > v * 20 || p < v / 20)) return X.toast("산 값을 숫자로 다시 넣어 주세요"); if (!(a === "fix" ? W.fix(s, p, q) : W.buy(s, p, q))) return X.toast(a === "fix" ? "나눠 판 기록이 있어요. 메인의 보유·관심에서 고쳐 주세요" : "폰에 저장하지 못했어요"); X.toast(s + " " + X.px(p) + "에 산 걸로 적었어요"); X.draw();
    });
  }
  X.act.own = function (a) { ask(a.dataset.s, W.get(a.dataset.s)); };
  /* 들고 있는 것 칸의 맨 위 */
  X.ownList = function () {
    if (off()) return ""; var H = W.all(), L = Object.keys(H).sort(function (a, b) { return H[b].t - H[a].t; }); return "<section><h2>내가 진짜로 산 것 <small>이 폰에만 저장</small></h2>" + (L.length ? L.map(function (s) {
      var on = X.open === s, v = X.live(s).l, g = H[s].avg > 0 && v > 0 ? v / H[s].avg - 1 : null; return '<div class="row" data-a="row" data-s="' + X.esc(s) + '"><div class="rt" role="button" tabindex="0" id="o-' + X.esc(s) + '" aria-expanded="' + on + '"><div class="rk">💼</div><div><span class="nm">' + X.esc(s) + X.kkIcon(s) + " <small>" + X.px(v) + "</small></span>" + X.ownBox(s) + (X.histBox ? X.histBox(s, on) : "") + X.gapBox(s, on, on) + '</div><div class="gn ' + X.cls(g) + '">' + X.pct(g, 1) + "</div></div>" + (on ? '<div class="det"></div>' : "") + "</div>";
    }).join("") : '<div class="card s">종목 칸의 💼 샀어요를 누르면 여기에 모여요.</div>') + "</section>";
  };
  X.ownNames = function () { return off() ? [] : Object.keys(W.all()).filter(function (s) { return /^[A-Z.]{1,8}$/.test(s); }).slice(0, 10); };
})();
