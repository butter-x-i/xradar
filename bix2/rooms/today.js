/* 방 1 · 오늘: 지금 할 일 하나, 하루 띠, 오늘 밤 손익과 한도, 들고 있는 종목, 자동매매까지 다섯 계단 */
(function () {
  "use strict";
  var X = window.BX, E = X.E, T = X.T, S = X.S;

  /* 지금 할 일은 늘 하나만. 위에 있는 것이 먼저 */
  function todo() {
    var n = X.now(), z = T.z, h = T.next, b = X.bot(), c = T.top[0], hot = c && c.own && c.u >= 80;
    if (hot) return tell(c);                                                                                             // 내 것을 팔 때는 무엇보다 먼저. 사는 말은 봇이 살아 있을 때만
    if (S.live && !X.demo.on && b[0] === "bad") return { h: "봇 폰을 봐 주세요", p: "봇이 보내는 자료가 끊겼어요. 마지막 자료는 " + (S.upd ? X.ago(n - S.upd) : "없음") + "이에요.", b: ["연결 상태 보기", "link"] };
    if (z.k === "off") return { h: "볼 종목부터 골라 두세요", p: "종목을 누르면 볼 값이 떠요. " + X.day(z.end) + " " + E.hm(z.end) + " 데이장부터 바로 봐요." };
    if (c && c.k === "buy") return tell(c);
    if (z.k === "aft" || z.k === "reg" && n >= T.h.out) return { h: "오늘 밤 자동매매는 끝났어요", p: (z.k === "aft" ? "애프터 자동매매는 꺼 뒀어요. " : "") + "가상 자동매매 " + T.end.length + "건, " + X.won(T.real) + "이에요. " + (S.live && !X.demo.on && !X.get("nights", {})[T.d] ? "조금 뒤 채점해서 기록 방에 넣어요." : "기록 방에 모아 뒀어요."), b: ["기록 보기", "book"] };
    if (c) return tell(c);
    if (n < h.from) { var k = T.rows.filter(function (r) { return r.k.step >= 2 && !r.k.block.length; }).length; return { h: "연습 신호를 지켜보는 중이에요", p: z.name + (k ? " 후보 " + k + "종목이 바닥을 찾고 있어요. 돌아서면 여기에 바로 떠요." : "에 아직 조건에 맞는 종목이 없어요. 나오면 여기에 바로 떠요.") + " 가상 자동매매는 " + E.hm(h.from) + "부터예요.", b: ["대장판 보기", "trade", "all"] }; }
    if (n < T.h.to) { var c = T.rows.filter(function (r) { return r.k.step >= 2 && !r.k.block.length && !r.play; }).length; return { h: "맞는 자리가 없으면 사지 않아요", p: c ? "후보 " + c + "종목이 바닥을 찾고 있어요. 돌아서면 여기에 바로 떠요." : "아직 조건에 맞는 종목이 없어요. 없는 날은 안 사는 게 맞아요.", b: ["대장판 보기", "trade", "all"] }; }
    return { h: "연습 신호를 지켜보는 중이에요", p: T.on.length ? "가상 자동매매는 이제 팔기만 해요. 남은 종목은 " + E.hm(T.h.out) + "에 모두 정리해요." : "가상 자동매매는 내일 " + E.hm(E.hours(E.nextOpen(z.day), X.P).from) + "에 다시 시작해요." };
  }

  /* 튜터의 말 → 첫 칸 */
  function tell(c) { return { h: c.s + ", " + c.a, p: c.b, c: c, b: c.k === "buy" ? ["주문 계획 보기", "trade", "sig"] : ["차트와 타점 보기", "trade", "all"], hot: c.u >= 80 }; }
  function more(c) {
    var L = T.top.filter(function (x) { return x !== c; }).slice(0, 4);
    return (c.nx ? '<p class="nx"><b>다음</b> ' + X.esc(c.nx) + "</p>" : "") + X.relay(c.relay) + (c.why.length ? '<details id="why"><summary>왜요?</summary><ul>' + c.why.map(function (w) { return "<li>" + X.esc(w) + "</li>"; }).join("") + "</ul></details>" : "") +
      (L.length ? '<div class="says">' + L.map(function (x) { return '<button data-a="say" data-s="' + X.esc(x.s) + '"><b>' + X.esc(x.s + ", " + x.a) + "</b><span>" + X.esc(X.whose(x) + " · " + x.b) + "</span></button>"; }).join("") + "</div>" : "");
  }

  /* 하루 띠: 데이장부터 애프터까지. 금색 = 사는 시간 */
  function strip() {
    var z = T.z, d = z.day, c = E.close(d), a = E.at(E.addDay(d, -1), 1200), e = E.at(d, c === 960 ? 1200 : 1020), n = X.now(), P = [["데이장", a, E.at(d, 240), "day"], ["프리장", E.at(d, 240), E.at(d, 570), "pre"], ["본장", E.at(d, 570), E.at(d, c), "reg"], ["애프터", E.at(d, c), e, "aft"]], h = E.hours(d, X.P);
    function x(t) { return ((t - a) / (e - a) * 100).toFixed(2) + "%"; }
    var out = '<div class="day" role="img" aria-label="하루 시간표. 가상 자동매매가 사는 시간은 ' + E.hm(h.from) + "부터 " + E.hm(h.to) + '까지"><div class="bar">' + P.map(function (p, i) { return '<i class="' + (z.k === p[3] ? "on" : "") + (i === 3 ? " last" : "") + '" style="width:' + x(a + p[2] - p[1]) + '">' + p[0] + "</i>"; }).join("");
    out += '<b class="buy" style="left:' + x(h.from) + ";width:" + x(a + h.to - h.from) + '"></b>' + (n >= a && n < e ? '<b class="now" style="left:' + x(n) + '"></b>' : "") + "</div>";
    out += '<div class="tm">' + [a, P[1][1], P[2][1], P[3][1], e].map(function (t) { return '<span style="left:' + x(t) + '">' + E.hm(t).replace(":00", "시").replace(/^0/, "") + "</span>"; }).join("") + "</div>";
    return out + '<p class="s" style="margin-top:8px">연습 신호는 데이·프리·본장에서 봐요. <b class="g">금색</b>은 가상 자동매매가 사는 시간이에요 · ' + E.hm(h.from) + "~" + E.hm(h.to) + (z.half ? ' · <b class="w">이날은 ' + E.hm(E.at(d, c)) + "에 일찍 닫아요</b>" : "") + "</p></div>";
  }

  /* 가상으로 산 것은 산 자리에서도 바로 팔 수 있게. 어느 화면이든 같은 단추 (버터 12/28 "팔 수 있는 칸이 동일하지 않아서 못 팔았어") */
  X.sellBtn = function (s) {
    var o = X.mine().filter(function (x) { return !x.done && x.s === s; })[0]; if (!o) return "";
    return '<button class="go b" style="margin:10px 0" data-a="msell" data-id="' + X.esc(o.id) + '">가상으로 지금 팔기 <b style="margin-left:8px" class="' + X.cls(o.won) + '">' + X.won(o.won) + "</b></button>";
  };

  /* 들고 있는 종목 한 줄: 손절 ─ 산 값 ─ 1차 ─ 2차 사이 어디쯤인지 */
  X.pos = function (t, own) {
    var v = X.live(t.s), last = own ? v.l : (T.by[t.s] || {}).last || v.l, lo = t.stop, hi = t.tp2, f = function (p) { return Math.max(0, Math.min(100, (p - lo) / (hi - lo) * 100)); }, half = (t.legs || []).some(function (l) { return l[2] === "tp1"; });
    return '<div class="card"><div style="display:flex;align-items:baseline;gap:8px"><b class="nm">' + X.esc(t.s) + "</b>" + (t.led ? '<span class="tag">대장</span>' : "") + (t.re ? '<span class="tag g">' + t.re + "번째</span>" : "") + (half ? '<span class="tag g">절반 팔았어요</span>' : "") + '<b class="gn ' + X.cls(t.won) + '" style="margin-left:auto">' + X.won(t.won) + "</b></div>" +
      '<div class="sub">' + t.q + "주를 " + X.px(t.e) + "에 " + X.mt(t.m, t.d) + " · 지금 " + X.px(last) + ' <b class="' + X.cls(last / t.e - 1) + '">' + X.pct(last / t.e - 1, 1) + "</b></div>" + (own ? X.sellBtn(t.s) : "") + (X.histBox ? X.histBox(t.s) : "") + X.gapBox(t.s, 1) +
      '<div class="pos" style="--e:' + f(t.e).toFixed(1) + '%"><i class="tr"></i><i class="t1" style="left:' + f(t.tp1).toFixed(1) + '%"></i><i class="cu" style="left:' + f(last).toFixed(1) + '%"></i><em style="left:0">손절 ' + X.px(t.stop) + '</em>' + (t.re ? '<em style="right:0">다 팔기 ' + X.px(t.tp2) + "</em>" : f(t.tp1) > 60 ? '<em style="right:0">1차 ' + X.px(t.tp1) + " · 2차</em>" : '<em style="left:' + f(t.tp1).toFixed(1) + '%;transform:translateX(-50%)">1차 ' + X.px(t.tp1) + '</em><em style="right:0">2차</em>') + "</div>" + X.relay(X.relayOf(t.s, own)) + "</div>";
  };

  function ladder() {
    var x = X.exam(), real = X.real(), st = [["자료 모으기", "레이더와 1분 시세를 받아요", "ok"], ["알림 받기", "레이더 알림이 폰으로 와요", "ok"], ["가상 자동매매", (X.hb() ? "봇이 밤새" : "앱이") + " 규칙대로 사고판 척하며 기록해요 · " + x.s.n + "/" + E.EXAM.n + "건", x.pass ? "ok" : "on"], ["내가 눌러야 나가는 주문", x.pass ? (real.ok ? "열려 있어요. 연습 신호에서 누르면 문장이 만들어져요" : "시험을 통과했어요. 연결 방에서 직접 켜면 열려요") : "졸업 시험을 통과하고 직접 켜야 열려요", x.pass ? "on" : ""], ["한도 안에서 자동으로", "진짜 주문이 충분히 좋았을 때 의논해요", ""]];
    return '<ol class="lad">' + st.map(function (s, i) { return '<li class="' + s[2] + '"><i>' + (s[2] === "ok" ? "✓" : i + 1) + "</i><div><b>" + s[0] + "</b><span class='sub'>" + s[1] + "</span></div></li>"; }).join("") + "</ol>";
  }

  X.act.todo = function (a) { if (a.dataset.s) X.open = a.dataset.s; if (a.dataset.f) X.tab = a.dataset.f; X.go(a.dataset.to); };
  X.act.msell = function (a) { if (X.now() - a.dataset.id < 1500) return; X.sell(a.dataset.id); };                                 // 사기를 두 번 눌러 바로 팔리는 것을 막음

  X.room({
    id: "today", name: "오늘", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    draw: function () {
      var t = todo(), B = T.last || { d: T.d, book: T.book, on: T.on, end: T.end }, live = T.live && !T.last, add = function (a, x) { return a + x.won; }, real = B.end.reduce(add, 0), run = B.on.reduce(add, 0), lost = Math.max(0, -(real + Math.min(0, run))), lim = X.P.night, sk = B.book.filter(function (x) { return x.skip; }), mine = X.mine().filter(function (o) { return !o.done; }), h = "";
      h += '<section class="hero">' + (t.c ? '<small class="who">' + X.whose(t.c) + "</small>" : "") + "<h1>" + X.esc(t.h) + "</h1><p>" + X.esc(t.p) + "</p>" + (t.c ? more(t.c) : "") + (t.b ? '<button class="go' + (t.hot ? "" : " b") + '" data-a="todo" data-to="' + t.b[1] + '"' + (t.b[2] ? ' data-f="' + t.b[2] + '"' : "") + (t.c ? ' data-s="' + X.esc(t.c.s) + '"' : "") + ">" + t.b[0] + "</button>" : "") + strip() + "</section>";
      h += X.nearHTML(); if (X.mateHTML) h += X.mateHTML();
      h += "<section><h2>" + (live ? "오늘 밤" : "지난밤") + " 가상 자동매매 <small>" + X.nite(B.d) + '</small></h2><div class="card"><div class="two"><div><small>끝난 것 ' + B.end.length + '건</small><div class="big ' + X.cls(real) + '">' + X.won(real) + "</div></div><div><small>들고 있는 것 " + B.on.length + '종목</small><div class="big ' + X.cls(run) + '">' + X.won(run) + "</div></div></div>" +
        '<div class="gauge"><i style="width:' + Math.min(100, lost / lim * 100).toFixed(0) + '%"></i></div><p class="sub">하룻밤에 ' + X.num(lim) + "원까지만 잃어요. 지금 " + X.num(lost) + "원 썼어요." + (sk.length ? " 한도 때문에 " + sk.map(function (x) { return X.esc(x.s); }).filter(function (s, i, a) { return a.indexOf(s) === i; }).join(", ") + "는 건너뛰었어요." : "") + "</p>" + (live ? '<p class="sub m" style="margin-top:4px">' + (T.bot ? "봇이 밤새 지켜보며 적은 장부예요. 앱을 꺼도 이어져요." : "앱이 1분 시세로 계산한 장부예요. 앱을 켤 때마다 처음부터 다시 맞춰요.") + "</p>" : "") + "</div>";
      h += B.on.map(function (x) { return X.pos(x); }).join("") + B.end.map(function (x) { return '<div class="card"><div style="display:flex;align-items:baseline;gap:8px"><b>' + X.esc(x.s) + (x.re ? " <small>" + x.re + "번째</small>" : "") + '</b><span class="sub">' + X.mt(x.m) + " → " + X.mt(x.m2) + " " + { sl: "손절", tp: x.re ? "+20% 익절" : "2차까지 익절", time: "시간 끝" }[x.why] + '</span><b class="' + X.cls(x.won) + '" style="margin-left:auto">' + X.won(x.won) + "</b></div></div>"; }).join("") + "</section>";
      if (mine.length) h += "<section><h2>내가 누른 가상 매매</h2>" + mine.map(function (o) { return X.pos(o, 1); }).join("") + "</section>";
      h += '<section><h2>자동매매까지 다섯 계단</h2><div class="card">' + ladder() + '<button class="go b" data-a="go" data-to="book" style="margin-top:14px">졸업 시험 보기</button></div></section>';
      return h + '<section><button class="go stop" data-a="stopall">모두 멈추기</button><p class="sub" style="margin-top:8px;text-align:center">봇의 자동매매를 한 번에 끄는 문장을 보내요</p></section>';
    }
  });
})();
