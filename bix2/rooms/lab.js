/* 방 3 · 연구: 종목 넣어 보기, 규칙을 말로, 노트. 규칙 글은 engine.js의 숫자에서 만들어서 규칙을 바꾸면 글도 따라 바뀜 */
(function () {
  "use strict";
  var X = window.BX, E = X.E, T = X.T, S = X.S, N0 = { title: "", body: "", tag: "주식" }, note = null;
  X.lab = { s: "", r: null, msg: "" };
  function rules() {
    var P = X.P, h = T.next, w = function (v) { return X.num(v) + "원"; }, p = function (v) { return Math.round(v * 100) + "%"; };
    return [["무엇을", "전날보다 " + p(P.run) + " 넘게 오른 종목. 값은 $" + P.pmin + "~$" + P.pmax + ", 본장 거래가 충분한 것만"], ["언제 눈여겨볼까", "고점에서 " + p(P.drop) + " 넘게 내려왔을 때. 본장이 열린 뒤에 내려온 것만, 고점에서 " + P.fresh / 60 + "시간 안"], ["언제 살까", "바닥을 새로 깨지 않고, 오르는 봉이 앞 봉의 꼭대기를 넘을 때. 바닥에서 " + p(P.near) + " 안쪽일 때만"], ["사는 시간", E.hm(h.from) + "부터 " + E.hm(h.to) + "까지"], ["손절", "바닥보다 " + p(P.low) + " 아래"], ["익절", "손절까지 거리의 " + P.tp[0] + "배에서 절반, " + P.tp[1] + "배에서 나머지"], ["정리", E.hm(h.out) + "에 남은 것을 모두. 밤을 넘기지 않아요"], ["돈", "한 건에 " + w(P.risk) + "까지만 잃게 주 수를 맞춰요. 한 건 " + w(P.cap) + ", 동시에 " + P.open + "종목, 하룻밤 " + w(P.night) + "까지"]];
  }
  function result() {
    var L = X.lab, r = L.r; if (!r) return L.msg ? '<p class="s" style="margin-top:12px">' + X.esc(L.msg) + "</p>" : ""; var t = r.play, k = r.k, why = k.block.filter(function (b) { return b !== "late" && b !== "early"; }).map(function (b) { return X.WHY[b]; }), m = E.size(t ? t.e : 1, t ? t.stop : .5, S.fx, X.P);
    return '<div style="margin-top:14px"><b class="nm">' + X.esc(r.s) + "</b> <small>" + X.nite(r.d) + " · 가장 높았을 때 " + X.pct(k.up) + '</small><svg class="ch" data-ch="x" data-lab="1" role="img" aria-label="' + X.esc(r.s) + ' 1분 차트와 타점"></svg>' + X.callist(r) +
      (t ? '<b class="' + X.cls(t.ret) + '">' + (t.open ? "지금까지 " : "") + X.pct(t.ret, 1) + '</b><p class="s">' + X.mt(t.m, r.d) + "에 " + X.px(t.e) + "로 사서 " + (t.open ? "아직 들고 있어요." : X.mt(t.m2, r.d) + "에 " + { sl: "손절했어요", tp: "2차까지 다 팔았어요", time: "시간이 되어 정리했어요" }[t.why] + ".") + (m.q ? " " + m.q + "주였다면 " + X.won(E.pay(t, m.q, S.fx, X.P)) + "이에요." : "") + "</p>" : "<b>사지 않는 종목이에요</b><p class='s'>" + (why.length ? why.join(" · ") : k.step < 1 ? "전날보다 " + Math.round(X.P.run * 100) + "% 넘게 오른 적이 없어요" : k.step < 2 ? "고점에서 " + Math.round(X.P.drop * 100) + "% 눌린 적이 없어요" : "사는 시간 안에 바닥을 지키고 돌아선 때가 없었어요") + ".</p>") + "</div>";
  }
  X.act.labgo = function () {
    var L = X.lab, s = (document.getElementById("ls").value || "").toUpperCase().replace(/[^A-Z.]/g, ""); if (!s) return X.toast("종목을 넣어 주세요"); L.s = s; L.r = null; L.msg = "1분 시세를 받는 중이에요."; document.getElementById("ls").blur(); X.draw();
    (X.demo.on ? Promise.resolve() : X.bars([s], "day")).then(function () { X.think(); L.r = X.run(s, T.d, X.now()); L.msg = L.r ? "" : X.demo.on ? "연습 자료에 없는 종목이에요. " + X.demo.list[0].s + "를 넣어 보세요." : S.live ? "이 종목의 " + X.nite(T.d) + " 1분 시세가 없어요." : "앱 안에서만 시세를 받을 수 있어요."; X.draw(); });
  };
  function text(n) { return n.title + "\n" + new Date(n.t + 324e5).toISOString().slice(0, 10) + " · " + n.tag + "\n\n" + n.body; }
  function b64(s) { return btoa(unescape(encodeURIComponent(s))); }
  X.b64 = b64;
  X.ai = function (t) { try { if (window.XRN && XRN.shareAI) { XRN.shareAI(t, "[]"); return; } } catch (e) {} X.copy(t).then(function (y) { X.toast(y ? "복사했어요. AI 앱에 붙여 넣어 주세요" : "복사가 안 됐어요"); }); };
  X.act.nnew = function () { note = { id: "", title: "", body: "", tag: "주식" }; X.draw(); var f = document.getElementById("nt"); if (f) f.focus(); };
  X.act.nopen = function (a) { note = X.get("notes", []).filter(function (n) { return n.id === a.dataset.id; })[0] || null; X.draw(); };
  X.act.nsave = function () {
    var v = function (i) { return document.getElementById(i).value.trim(); }, L = X.get("notes", []), n = { id: note.id || X.now() + "", t: note.t || X.now(), title: v("nt") || v("nb").slice(0, 20), body: v("nb"), tag: v("ng") || "기타" }; if (!n.title) return X.toast("적은 내용이 없어요");
    L = L.filter(function (x) { return x.id !== n.id; }); L.unshift(n); if (X.set("notes", L)) { note = null; X.toast("저장했어요"); } X.draw();
  };
  X.act.nclose = function () { note = null; X.draw(); };
  X.act.ndel = function () { var id = note.id; X.dlg("<h2>이 노트를 지울까요?</h2><p class='s'>지우면 되돌릴 수 없어요.</p>", [["지우기", true, "stop"], ["그만두기", false, "b"]]).then(function (y) { if (y) { X.set("notes", X.get("notes", []).filter(function (n) { return n.id !== id; })); note = null; X.draw(); } }); };
  X.act.nai = function () { X.ai(text(note)); };
  X.act.night = function () { if (X.demo.on) return X.toast("연습 자료는 이미 채점돼 있어요"); X.toast("지난밤 시세를 받는 중이에요"); X.pull().then(function () { X.think(); X.draw(); X.toast(X.get("nights", {})[T.d] ? X.nite(T.d) + " 채점이 끝나 있어요" : "아직 채점할 만큼 시세가 없어요"); }); };

  X.room({
    id: "lab", name: "연구", icon: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M8 15h8"/>',
    draw: function () {
      var L = X.lab, notes = X.get("notes", []), last = E.prevOpen(E.zone(X.now()).day), nd = X.get("nights", {})[last];
      return '<section style="margin-top:12px"><h2>종목 넣어 보기</h2><div class="card"><p class="s">종목을 넣으면 ' + X.nite(T.d) + '에 규칙대로 했을 때 어떻게 됐는지 보여 줘요.</p><div style="display:flex;gap:8px;margin-top:10px"><input id="ls" aria-label="종목" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="' + (X.demo.on ? "예: " + X.demo.list[0].s : "예: ABCD") + '" value="' + X.esc(L.s) + '"><button class="go" style="width:auto;flex:none" data-a="labgo">보기</button></div>' + result() + "</div></section>" +
        "<section><h2>지금 쓰는 규칙 <small>" + X.P.name + '</small></h2><div class="card">' + rules().map(function (r) { return '<div class="li"><div><small>' + r[0] + '</small><div>' + r[1] + "</div></div></div>"; }).join("") + "</div></section>" +
        '<section><h2>지난밤 채점</h2><div class="card"><div class="li"><div><b>' + X.nite(last) + '</b><div class="sub">' + (X.demo.on ? "연습 자료예요" : nd ? nd.cov + "종목으로 채점했어요" : "아직 채점하지 않았어요. 아침 10시 전에 앱을 한 번 열어 주세요") + '</div></div><button data-a="night">채점</button></div></div></section>' +
        "<section><h2>노트 <small>" + notes.length + '개</small></h2>' + (note ? '<div class="card"><label for="nt">제목</label><input id="nt" value="' + X.esc(note.title) + '"><label for="nb">내용</label><textarea id="nb">' + X.esc(note.body) + '</textarea><label for="ng">묶음</label><input id="ng" value="' + X.esc(note.tag) + '"><button class="go" style="margin-top:12px" data-a="nsave">저장</button><div class="' + (note.id ? "three" : "") + '" style="margin-top:8px">' + (note.id ? '<button class="go b" data-a="nai">AI에게</button><button class="go b" data-a="ndel">지우기</button>' : "") + '<button class="go b" data-a="nclose">닫기</button></div></div>' : '<button class="go b" data-a="nnew">새 노트 쓰기</button>' + (notes.length ? '<div class="card" style="margin-top:8px">' + notes.map(function (n) { return '<div class="li"><div><b>' + X.esc(n.title) + '</b><div class="sub">' + X.esc(n.tag) + " · " + X.ago(X.now() - n.t) + '</div></div><button data-a="nopen" data-id="' + X.esc(n.id) + '">열기</button></div>'; }).join("") + "</div>" : "")) + "</section>" +
        '<section><h2>지금 앱의 방</h2><div class="card"><div class="li"><div><b>버터연구실</b><div class="sub">파일과 대화로 하는 큰 연구</div></div><a href="../lab.html">열기</a></div><div class="li"><div><b>트레이닝룸</b><div class="sub">유형별로 직접 사고파는 연습</div></div><a href="../bix.html">열기</a></div></div></section>';
    }
  });
})();
