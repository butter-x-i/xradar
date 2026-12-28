/* 방 2 · 매매: 대장판, 모의 신호, 들고 있는 것, 직접 주문
   앱이 알림을 눌렀을 때 찾는 이름표를 지켜야 해요: button[data-t="all"], .row[data-s="종목"], .det, .det a(카카오) */
(function () {
  "use strict";
  var X = window.BX, E = X.E, T = X.T, S = X.S, KX = { XNYS: 200, XNAS: 201, XASE: 202, NYS: 200, NAS: 201, AMS: 202 }, form = { s: "", px: "", stop: "" };
  X.tab = "same";                                                                                                        // 처음 보이는 것은 메인과 같은 종목 (와이 12/27, 버터 "메인에 있는 화면처럼 … 종목을 고대로 동일하게")
  function item(s) { return S.items.filter(function (x) { return x.s === s; })[0]; }
  function kakao(s) { var it = item(s), k = S.rank.filter(function (x) { return x.s === s; })[0]; return it && /^https:/.test(it.url || "") ? it.url : k && KX[k.ex] ? "https://stock.kakaopaysec.com/stock/info/" + KX[k.ex] + "/" + s + "/X?public=true" : table(s); }
  X.kakao = function (s) { return kakao(s); };
  /* 카카오는 메인과 같은 자리·모양: 티커 바로 옆 노란 아이콘 (버터 12/24 "카카오버튼 메인이랑동일판위치로"). 폰 알림을 누르면 앱이 '.det a'의 주소를 읽으므로 펼친 칸에는 메인처럼 숨긴 링크를 남김 */
  X.kkIcon = function (s) { var u = kakao(s); return u ? '<a class="xk" data-a="kakao" data-s="' + X.esc(s) + '" href="' + X.esc(u) + '" aria-label="카카오에서 ' + X.esc(s) + ' 보기"><svg viewBox="0 0 24 24" width="14" height="14"><path fill="#191919" d="M12 4C6.8 4 3 7.1 3 10.9c0 2.4 1.6 4.5 4 5.7l-1 3.9c-.1.3.3.6.6.4l4.6-3.1c.3 0 .5 0 .8 0 5.2 0 9-3.1 9-6.9S17.2 4 12 4z"/></svg></a>' : ""; };
  X.kkHide = function (s, u) { return u ? '<a hidden data-a="kakao" data-s="' + X.esc(s) + '" href="' + X.esc(u) + '">카카오에서 보기</a>' : ""; };
  function hist(s, on) { return X.histBox ? X.histBox(s, on) : ""; }                                                     // 급등 이력 (hist.js)
  function table(s) { var B = window.BXKX || {}, n; for (n in B) if ((" " + B[n] + " ").indexOf(" " + s + " ") >= 0) return "https://stock.kakaopaysec.com/stock/info/" + n + "/" + s + "/X?public=true"; return ""; }        // 레이더에도 순위에도 없으면 거래소 표에서
  var FIRM = ["아직 대장이 없어요", "아직 이른 1등이에요", "1등이 자리를 잡는 중이에요", "굳은 1등이에요"];

  /* 고점에서 얼마나 내려왔는지 자. 왼쪽 끝 = 고점, 금색 = −30%, 초록 = 바닥(−30%를 넘게 내려온 뒤에만 그림. 버터 12/22 23:24 "초록선이 앞에 있는데 금색을 지나고 나서래?"), 흰 점 = 지금 */
  function ruler(r, lab) {
    var top = r.st.H, off = Math.max(0, 1 - r.last / top), f = function (v) { return Math.min(100, v / .6 * 100).toFixed(1) + "%"; };
    return '<div class="rule' + (lab ? " l" : "") + '"><i class="tr"></i><i class="fi" style="width:' + f(off) + '"></i><i class="mk" style="left:' + f(X.P.drop) + '"></i>' + (r.k.dep >= X.P.drop ? '<i class="lo" style="left:' + f(r.k.dep) + '"></i>' : "") + '<i class="cu" style="left:' + f(off) + '"></i>' + (lab ? '<em class="a">고점</em><em class="b" style="left:' + f(X.P.drop) + '">−30%</em>' : "") + "</div>";
  }
  function plan(g) {
    var p = g.p, z = g.z, real = X.real(), own = X.mine().some(function (o) { return !o.done && o.s === g.s; });
    return '<p class="nx" style="margin-bottom:10px"><b>지금 할 일</b> 진짜 돈으로는 사지 마세요. 연습하려면 가상으로 사 보기만 눌러요</p><dl class="kv"><dt>연습 값</dt><dd>' + X.px(g.px) + " <small>" + g.src + "</small></dd><dt>몇 주</dt><dd>" + z.q + "주 · " + X.num(z.cost) + '원</dd><dt>손절</dt><dd class="d">' + X.px(p.stop) + " (" + X.pct(-p.w) + ") · −" + X.num(z.risk) + '원</dd>' + (p.re ? '<dt>다 팔기</dt><dd class="u">' + X.px(p.tp2) + " (" + X.pct(E.RE.tp) + ")</dd>" : '<dt>1차, 절반 팔기</dt><dd class="u">' + X.px(p.tp1) + " (" + X.pct(p.w * X.P.tp[0]) + ')</dd><dt>2차, 나머지</dt><dd class="u">' + X.px(p.tp2) + " (" + X.pct(p.w * X.P.tp[1]) + ")</dd>") + "<dt>안 팔리면</dt><dd>" + E.hm(T.oh.out) + "에 정리</dd></dl>" + '<p class="w" style="margin-bottom:10px">' + X.esc(g.warn || g.sc) + "</p>" +
      (g.why ? '<p class="w" style="margin-bottom:10px">' + X.esc(g.why) + "</p>" : "") + (own ? X.sellBtn(g.s) : '<button class="go" data-a="paper" data-s="' + g.s + '"' + (g.why ? " disabled" : "") + ">가상으로 사 보기</button>") + '<button class="go b" style="margin-top:8px" data-a="real" data-s="' + g.s + '"' + (g.why ? " disabled" : "") + ">" + (real.ok ? "진짜 주문 문장 만들기" : "진짜 주문은 잠겨 있어요") + "</button>";
  }
  function steps(k) { return '<ol class="steps">' + ["+30% 찍음", "30% 눌림", "바닥 지킴", "돌아섬"].map(function (t, i) { return '<li class="' + (k.step > i ? "ok" : "") + '">' + t + "</li>"; }).join("") + "</ol>"; }
  function detail(r) {
    var g = T.sig.filter(function (x) { return x.s === r.s; })[0], u = kakao(r.s), t = r.play, b = r.k.block.filter(function (x) { return X.WHY[x]; });
    return '<div class="det">' + X.kkHide(r.s, u) + steps(r.k) + '<svg class="ch" data-ch="' + X.esc(r.s) + '" role="img" aria-label="' + X.esc(r.s) + ' 오늘 밤 1분 차트와 타점"></svg>' + X.callist(r) + (g ? "" : X.sellBtn(r.s)) + (g ? plan(g) : '<p class="s" style="margin-bottom:10px">' + (t ? "가상 장부는 " + X.mt(t.m) + "에 " + X.px(t.e) + "로 샀어요. 지금은 신호가 없어요." : b.length ? "가상 장부는 이번에 빼요: " + b.map(function (x) { return X.WHY[x]; }).join(" · ") + "." : "네 칸이 다 차면 연습 신호예요.") + "</p>") + "</div>";
  }
  function row(r, i) {
    var w = X.tell(r), hot = T.sig.some(function (g) { return g.s === r.s && !g.why; }), on = X.open === r.s, it = r.it || item(r.s);
    return '<div class="row' + (hot ? " hot" : "") + '" data-a="row" data-s="' + X.esc(r.s) + '"><div class="rt" role="button" tabindex="0" id="r-' + X.esc(r.s) + '" aria-expanded="' + on + '"><div class="rk' + (r.rank && r.rank < 4 ? " t" : "") + '">' + (r.rank || "·") + '</div><div><span class="nm">' + X.esc(r.s) + X.kkIcon(r.s) + " <small>" + X.px(r.last) + (it && it.hold ? " · 보유 중" : "") + '</small></span><div class="sub tell ' + w.c + '" data-d>' + X.badge(w.v) + X.esc(w.t) + "</div>" + hist(r.s, on) + X.gapBox(r.s, on, on) + X.ownBox(r.s) + '</div><div class="gn ' + X.cls(r.g) + '">' + X.pct(r.g) + "</div></div>" + ruler(r, i === 0 || on) + (on ? detail(r) : "") + "</div>";
  }
  /* 며칠 전 대장 한 줄 (near.js). 누르면 대장판과 똑같이 펼쳐짐 */
  X.nearRow = function (r, n, sub) {
    var on = X.open === n.s, g = r && r.pc > 0 ? r.last / r.pc - 1 : null, w = r ? X.tell(r) : { c: "m", t: T.live ? "시세를 못 받았어요. 사지 않아요" : E.hm(T.z.end) + "에 다시 지켜봐요" };
    return '<div class="row" data-a="row" data-s="' + X.esc(n.s) + '"><div class="rt" role="button" tabindex="0" id="r-' + X.esc(n.s) + '" aria-expanded="' + on + '"><div class="rk">·</div><div><span class="nm">' + X.esc(n.s) + X.kkIcon(n.s) + " <small>" + (r ? X.px(r.last) : "") + '</small></span><div class="sub">' + X.esc(sub) + '</div><div class="sub tell ' + w.c + '"' + (r ? " data-d" : "") + ">" + X.badge(w.v) + X.esc(w.t) + "</div>" + hist(n.s, on) + X.gapBox(n.s, on, on) + X.ownBox(n.s) + '</div><div class="gn ' + X.cls(g) + '">' + X.pct(g) + "</div></div>" + (on ? (r ? detail(r) : '<div class="det">' + X.sellBtn(n.s) + '<p class="s">아직 시세가 없어요.</p>' + X.kkHide(n.s, kakao(n.s)) + "</div>") : "") + "</div>";
  };
  function plain(it) {                                                                                                   // 대장판에는 없지만 레이더에 뜬 종목
    var g = it.pc > 0 && it.rh > 0 ? it.rh / it.pc - 1 : null, al = it.a || [], a = al[al.length - 1] || {}, on = X.open === it.s, u = kakao(it.s), r = T.by[it.s];
    return '<div class="row" data-a="row" data-s="' + X.esc(it.s) + '"><div class="rt" role="button" tabindex="0" id="r-' + X.esc(it.s) + '" aria-expanded="' + on + '"><div class="rk">·</div><div><span class="nm">' + X.esc(it.s) + X.kkIcon(it.s) + " <small>" + X.px(it.rh) + '</small></span><div class="sub">' + X.esc(a.g || "알림") + (a.t ? " · " + X.ago(X.now() - a.t * 1e3) : "") + "</div>" + hist(it.s, on) + X.gapBox(it.s, on, on) + X.ownBox(it.s) + '</div><div class="gn ' + X.cls(g) + '">' + X.pct(g) + "</div></div>" + (on ? (r ? detail(r) : '<div class="det">' + X.sellBtn(it.s) + '<p class="s">1분 시세가 아직 없어서 규칙으로 볼 수 없어요.</p>' + X.kkHide(it.s, u) + "</div>") : "") + "</div>";
  }

  /* 메인과 같은 종목, 같은 차례(레이더가 준 그대로), 같은 칸: 시각 · 이름 · 오늘 · 알림가/현재가/괴리 · 알림 뒤. 누르면 메인과 같은 차트와 튜터 (와이 12/27) */
  function mini(s) { var r = T.by[s], A = r && r.A ? r.A.slice(-45) : [], lo = Infinity, hi = 0; if (A.length < 3) return ""; A.forEach(function (b) { lo = Math.min(lo, b[3]); hi = Math.max(hi, b[2]); }); var y = function (v) { return (28 - (v - lo) / (hi - lo || 1) * 26 + 1).toFixed(1); }; return '<svg class="mn" viewBox="0 0 ' + A.length * 2.4 + ' 30" preserveAspectRatio="none" aria-hidden="true">' + A.map(function (b, i) { var c = b[4] >= b[1] ? "#FF5F61" : "#66A0FF", x = (i * 2.4 + 1.2).toFixed(1), a = y(Math.max(b[1], b[4])); return '<path d="M' + x + " " + y(b[2]) + "V" + y(b[3]) + '" stroke="' + c + '" stroke-width=".5"/><rect x="' + (i * 2.4 + .3).toFixed(1) + '" y="' + a + '" width="1.8" height="' + Math.max(.6, y(Math.min(b[1], b[4])) - a).toFixed(1) + '" fill="' + c + '"/>'; }).join("") + "</svg>"; }
  function twin(it) {
    var r = T.by[it.s], on = X.open === it.s, al = it.a || [], f = al[0] || {}, z = al[al.length - 1] || {}, p = r && r.last > 0 ? r.last : it.rh, d = it.pc > 0 && p > 0 ? p / it.pc - 1 : null, g = it.rh0 > 0 && p > 0 ? p / it.rh0 - 1 : null, t = it.rh0 > 0 && it.hi > 0 ? Math.max(it.hi, p) / it.rh0 - 1 : null, u = kakao(it.s), k = f.t ? E.hm(f.t * 1e3) : "";
    return '<div class="row tw" data-a="row" data-s="' + X.esc(it.s) + '"><div class="twt" role="button" tabindex="0" id="r-' + X.esc(it.s) + '" aria-expanded="' + on + '"><div class="twl"><b>' + k + "</b><small>" + (z.t ? X.ago(X.now() - z.t * 1e3) : "") + '</small></div><div class="twm"><span class="nm">' + X.esc(it.s) + X.kkIcon(it.s) + (it.hold ? ' <span class="tag g">보유 중</span>' : "") + '</span><div class="sub">오늘 <b class="' + X.cls(d) + '">' + X.pct(d, 1) + "</b> · " + X.esc(z.g || "알림") + " · 알림 " + (it.n || al.length) + "번</div></div>" + '<div class="twr"><b class="bg ' + (g >= 0 ? "u" : "d") + '">' + X.pct(g, 1) + "</b><small>최고 " + X.pct(t, 1) + "</small>" + mini(it.s) + "</div></div>" +
      hist(it.s, on) + '<div class="tw3"><div><small>알림가</small><b>' + X.px(it.rh0) + "</b></div><div><small>현재가</small><b>" + X.px(p) + "</b></div><div>" + X.gapBox(it.s, 0) + "</div></div>" + X.ownBox(it.s) + (on ? (r ? detail(r) : '<div class="det"><svg class="ch" data-ch="' + X.esc(it.s) + '" role="img" aria-label="' + X.esc(it.s) + ' 1분 차트"></svg>' + X.sellBtn(it.s) + X.kkHide(it.s, u) + "</div>") : "") + "</div>";
  }
  function vSame() {
    var L = S.items || []; return "<section><h2>메인과 같은 종목 <small>" + L.length + "종목 · 새 알림부터</small></h2>" + (L.length ? L.map(twin).join("") : '<div class="card s">' + (T.z.k === "off" ? "쉬는 시간이에요. " + E.hm(T.z.end) + "에 데이장이 열리면 메인과 같은 종목이 떠요." : "아직 레이더에 뜬 종목이 없어요.") + "</div>") + "</section>";
  }

  function vAll() {
    var B = T.board, one = T.by[B.one], seen = {}, h = "", rows = T.rows.slice(0, 12), firm = one ? B.firm : 0, i;
    rows.forEach(function (r) { seen[r.s] = 1; }); var rest = S.items.filter(function (it) { return !seen[it.s]; });
    h += '<section class="card"><small>' + (T.live ? "지금 1등" : X.nite(T.d) + " 마지막 1등") + '</small><div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap"><span class="big">' + (firm ? X.esc(B.one) : "없음") + "</span>" + (firm ? '<span class="s">' + X.left(Math.max(1, B.held) * 6e4) + "째 · 2등과 " + Math.round(B.gap * 100) + "%p 차이</span>" : "") + '</div><div style="display:flex;gap:4px;margin:12px 0 8px" aria-hidden="true">';
    for (i = 1; i < 4; i++) h += '<i style="flex:1;height:8px;border-radius:4px;background:' + (firm >= i ? "var(--gold)" : "var(--box)") + '"></i>';
    h += "</div><b>" + FIRM[firm] + '</b><p class="sub" style="margin-top:2px">' + ["+30%를 넘긴 종목이 아직 없어요.", E.hm(E.at(T.d, E.LEAD.firm)) + "이 지나야 등수가 잘 안 바뀌어요.", "2등과 " + Math.round(E.LEAD.gap * 100) + "%p 넘게 벌어지면 굳은 1등이에요.", "등수는 이어져도 값은 자주 내려와요. 바로 사지 말고 30% 눌릴 때 봐요."][firm] + "</p></section>";
    h += "<section><h2>대장판 <small>" + (T.z.k === "day" ? "데이장 · 한투 1분봉" : X.kis() ? "한투 순위 + 레이더" : "레이더에 뜬 종목 안에서") + "</small></h2>" + (rows.length ? '<p class="sub" style="margin-bottom:10px">흰 점은 지금 값이에요. 고점에서 내려올수록 오른쪽으로 가요. <b class="g">금색(−30%)</b>을 넘으면 가장 낮았던 곳에 <b class="e">초록선</b>이 생겨요. 거기서 버티고 다시 오르면 연습 신호를 봐요.</p>' + rows.map(row).join("") : '<div class="card s">' + (T.z.k === "off" ? "쉬는 시간이에요. " + E.hm(T.z.end) + "에 데이장이 열리면 여기에 순위가 떠요." : T.z.k === "day" ? (!X.kis() ? "데이장은 한투 키가 있어야 봐요. 메인의 🔑 한투 호가에서 넣어요." : X.dayTried() ? "아직 크게 오른 종목이 없어요." : "한투 1분봉을 받는 중이에요.") : S.rhAt || X.demo.on ? "아직 크게 오른 종목이 없어요." : "1분 시세를 받는 중이에요.") + "</div>") + "</section>";
    if (rest.length) h += "<section><h2>레이더에 뜬 다른 종목</h2>" + rest.map(plain).join("") + "</section>"; return h;
  }
  function vSig() {
    var h = T.sig.map(function (g) { return '<section class="card"><div style="display:flex;align-items:baseline;gap:8px"><b class="nm">' + X.esc(g.s) + "</b>" + (g.r.led ? '<span class="tag">대장</span>' : "") + '<span class="tag ' + (g.why ? "w" : "g") + '" style="margin-left:auto">' + (g.why ? "사지 않아요" : g.left + "분 남음") + "</span></div>" + hist(g.s, 1) + X.gapBox(g.s, 1, 1) + '<svg class="ch" data-ch="' + X.esc(g.s) + '" role="img" aria-label="' + X.esc(g.s) + ' 차트와 타점"></svg>' + X.callist(g.r) + plan(g) + "</section>"; }).join("");
    var near = T.rows.filter(function (r) { return r.k.step >= 1 && !r.play && !r.k.block.some(function (b) { return b !== "early"; }); }).sort(function (a, b) { return b.k.step - a.k.step || b.k.dep - a.k.dep; }).slice(0, 5);
    if (!h) h = '<section class="card"><h3>지금은 연습 신호가 없어요</h3><p class="s" style="margin-top:6px">' + (T.z.k === "aft" ? "애프터는 손해라 자동매매를 꺼 뒀어요. " + X.esc(X.warn("aft", { re: 1 })) : "없는 날은 없는 게 맞아요. 30% 넘게 눌린 대장이 바닥을 지키고 돌아서면 바로 떠요.") + '</p></section>';
    return h + "<section><h2>가까운 후보</h2>" + (near.length ? near.map(row).join("") : '<div class="card s">조건에 가까운 종목이 없어요.</div>') + "</section>";
  }
  function vHold() {
    var a = X.mine().filter(function (o) { return !o.done; }), p = ((S.sa && S.sa.pos) || []).filter(function (x) { return !x.train; }), hd = S.items.filter(function (i) { return i.hold; }), h = "";
    h += X.ownList(); h += "<section><h2>가상 자동매매</h2>" + (T.on.length ? T.on.map(function (t) { return X.pos(t); }).join("") : '<div class="card s">지금 들고 있는 것이 없어요.</div>') + "</section>"; if (a.length) h += "<section><h2>내가 누른 가상 매매</h2>" + a.map(function (o) { return X.pos(o, 1); }).join("") + "</section>";
    h += "<section><h2>봇 반자동 <small>" + mode(S.sa) + "</small></h2>" + (p.length ? p.map(function (x) { return '<div class="card"><b class="nm">' + X.esc(x.s) + '</b><div class="sub">' + ({ buy: "사는 중", hold: "들고 있음", exit: "파는 중" }[x.st] || X.esc(x.st)) + " · " + (x.st === "buy" ? x.qty + "주 " + X.px(x.px) : (x.left || 0) + "주 평균 " + X.px(x.avg)) + " · 손절 " + X.px(x.stop) + "</div>" + hist(x.s) + X.gapBox(x.s, 1) + '<button class="go b" style="margin-top:10px" data-a="bsell" data-s="' + X.esc(x.s) + '" data-k="' + (x.st === "buy" ? "cancel" : "sell") + '">' + (x.st === "buy" ? "사는 주문 취소" : "지금 팔기") + "</button></div>"; }).join("") : '<div class="card s">봇이 반자동으로 산 것이 없어요.</div>') + "</section>";
    if (hd.length) h += "<section><h2>한투에 있는 종목</h2><div class='card'>" + hd.map(function (i) { var g = i.rh / i.hold.avg - 1; return '<div class="li"><div><b>' + X.esc(i.s) + '</b><div class="sub">' + (i.hold.q || 0) + "주 · 평균 " + X.px(i.hold.avg) + "</div>" + hist(i.s) + X.gapBox(i.s) + '</div><b class="' + X.cls(g) + '">' + X.pct(g, 1) + "</b></div>"; }).join("") + '</div><p class="sub" style="margin-top:8px">레이더에 뜬 보유 종목만 보여요.</p></section>'; return h;
  }
  function mode(o) { return o ? { off: "꺼짐", paper: "가상", real: "실전" }[o.mode] || "모름" : "모름"; }
  X.mode = mode;
  function vForm() {
    var m = S.sa && S.sa.mode, L = X.get("orders", []).slice(-6).reverse();
    return '<section class="card"><h3>직접 주문</h3><p class="s" style="margin:6px 0 4px">' + (m === "real" ? '<b class="w">봇이 실전이에요. 보내면 진짜 돈이 나가요.</b>' : m === "paper" ? "봇이 가상이라 보내도 진짜 돈은 나가지 않아요." : "봇의 반자동이 꺼져 있거나 상태를 몰라요.") + '</p><label for="fs">종목</label><input id="fs" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="예: ABCD" value="' + X.esc(form.s) + '"><div class="two"><div><label for="fp">살 값 ($)</label><input id="fp" inputmode="decimal" autocomplete="off" value="' + X.esc(form.px) + '"></div><div><label for="ft">손절 값 ($)</label><input id="ft" inputmode="decimal" autocomplete="off" value="' + X.esc(form.stop) + '"></div></div><div id="fo"></div><button class="go" id="fg" style="margin-top:12px" data-a="send" disabled>패턴 그리고 문장 만들기</button></section>' +
      (L.length ? "<section><h2>보낸 문장</h2><div class='card'>" + L.map(function (o) { var s = X.OST[o.st] || X.OST.sent; return '<div class="li"><i class="dot ' + s[0] + '"></i><div><b>' + X.esc(o.text) + '</b><div class="sub">' + X.ago(X.now() - o.t) + " · " + X.esc(s[1]) + (o.msg ? " (" + X.esc(o.msg) + ")" : "") + "</div></div></div>"; }).join("") + "</div></section>" : "");
  }
  function calc() {
    var o = document.getElementById("fo"), g = document.getElementById("fg"); if (!o) return; form = { s: document.getElementById("fs").value.toUpperCase().replace(/[^A-Z.]/g, ""), px: document.getElementById("fp").value, stop: document.getElementById("ft").value };
    var px = parseFloat(form.px), st = parseFloat(form.stop), z = E.size(px, st, S.fx, X.P), w = (px - st) / px, bad = !form.s ? "종목을 넣어 주세요" : !(px > 0 && st > 0) ? "살 값과 손절 값을 넣어 주세요" : st >= px ? "손절 값은 살 값보다 낮아야 해요" : w < .01 || w > .5 ? "손절까지 1~50% 사이여야 해요" : z.q < 1 ? "한 건 한도로 1주도 못 사요" : "";
    g.disabled = !!bad; o.innerHTML = bad ? '<p class="sub" style="margin-top:12px">' + bad + "</p>" : '<dl class="kv"><dt>몇 주</dt><dd>' + z.q + "주 · " + X.num(z.cost) + '원</dd><dt>손절되면</dt><dd class="d">−' + X.num(z.risk) + '원</dd><dt>1차, 절반</dt><dd class="u">' + X.px(px + (px - st) * 2) + '</dd><dt>2차, 나머지</dt><dd class="u">' + X.px(px + (px - st) * 3) + "</dd></dl>";
  }

  X.act.tab = function (a) { X.tab = a.dataset.t; X.draw(); };
  X.act.row = function (a, e) { if (e.target.closest(".det")) return; X.open = X.open === a.dataset.s ? null : a.dataset.s; X.draw(); if (X.open && S.live && !X.demo.on) X.quote([X.open]).then(function () { X.think(); X.draw(true); }); };
  X.act.kakao = function (a) { var u = a.getAttribute("href"); try { if (window.XRN && XRN.kakao2) return XRN.kakao2(a.dataset.s, u); } catch (e) {} location.href = u; };
  X.act.paper = function (a) { var g = T.sig.filter(function (x) { return x.s === a.dataset.s; })[0]; if (!g || g.why) return X.toast("지금은 연습 신호가 없어요"); X.buy({ s: g.s, px: g.px, stop: g.p.stop, tp1: g.p.tp1, tp2: g.p.tp2 }); X.draw(); };
  X.act.real = function (a) {
    var g = T.sig.filter(function (x) { return x.s === a.dataset.s; })[0], r = X.real(), m = S.sa && S.sa.mode; if (!g || g.why) return X.toast("지금은 연습 신호가 없어요");
    if (!r.ok) return X.dlg("<h2>아직 잠겨 있어요</h2><p class='s'>" + X.esc(r.why) + ". 규칙이 좋은지는 가상 매매로 먼저 확인해요.</p>", [["졸업 시험 보기", "b"], ["닫기", null, "b"]]).then(function (v) { if (v) X.go("book"); });
    X.order({ kind: "buy", s: g.s, px: g.px, stop: g.p.stop, note: g.s + " " + g.z.q + "주 사기 · 봇은 " + (m === "real" ? "실전" : "가상") });
  };
  X.act.send = function () { calc(); var px = parseFloat(form.px), st = parseFloat(form.stop), m = S.sa && S.sa.mode; X.order({ kind: "buy", s: form.s, px: px, stop: st, note: form.s + " 사기 · 봇은 " + (m === "real" ? "실전" : m === "paper" ? "가상" : "꺼짐") }).then(function (y) { if (y) { form = { s: "", px: "", stop: "" }; X.draw(); } }); };
  X.act.bsell = function (a) { X.order({ kind: a.dataset.k, s: a.dataset.s, note: a.dataset.s + (a.dataset.k === "sell" ? " 지금 팔기" : " 사는 주문 취소") }); };
  document.addEventListener("input", function (e) { if (/^f[spt]$/.test(e.target.id)) calc(); });

  X.room({
    id: "trade", name: "매매", icon: '<path d="M4 17l5-6 4 3 7-9"/><path d="M15 5h5v5"/>',
    draw: function () {
      var n = T.sig.filter(function (g) { return !g.why; }).length, k = T.on.length + X.mine().filter(function (o) { return !o.done; }).length + ((S.sa && S.sa.pos) || []).filter(function (x) { return !x.train; }).length;
      return '<button class="same' + (X.tab === "same" ? " on" : "") + '" data-a="tab" data-t="same" aria-pressed="' + (X.tab === "same") + '"><b>메인 종목</b><span>메인과 같은 종목과 차트 · ' + (S.items || []).length + '종목</span></button>' + X.boardBox() + '<div class="chips">' + [].concat([["sig", "연습 신호" + (n ? " " + n : "")], ["hold", "들고 있는 것" + (k ? " " + k : "")], ["form", "직접 주문"]]).map(function (c) { return '<button data-a="tab" data-t="' + c[0] + '" class="' + (X.tab === c[0] ? "on" : "") + '" aria-pressed="' + (X.tab === c[0]) + '">' + c[1] + "</button>"; }).join("") + "</div>" + (X.boards && X.boards.some(function (b) { return b[0] === X.tab; }) ? X.guide(X.tab) + X.board(X.tab) : { same: vSame, all: function () { return X.guide("all") + vAll(); }, sig: vSig, hold: vHold, form: vForm }[X.tab]());
    },
    after: function () { if (X.tab === "form") calc(); }
  });
})();
