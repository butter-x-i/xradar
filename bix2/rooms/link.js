/* 방 5 · 연결: 이어진 앱마다 상태와 시험 단추, 봇 끄고 켜기, 내 바로가기 */
(function () {
  "use strict";
  var X = window.BX, E = X.E, S = X.S, T = X.T, res = {};
  function st(k, name, dot, text, btn) { var r = res[k]; return '<div class="li"><i class="dot ' + (r ? r[0] : dot) + '"></i><div><b>' + name + '</b><div class="sub">' + X.esc(r ? r[1] : text) + "</div></div>" + (btn ? '<button data-a="test" data-k="' + k + '">' + btn + "</button>" : "") + "</div>"; }
  function put(k, d, t) { res[k] = [d, t]; X.draw(); }
  X.act.test = function (a) {
    var k = a.dataset.k, t0 = Date.now(), has = function (f) { return window.XRN && XRN[f]; }; if (X.demo.on && !S.live) return X.toast("앱 안에서만 시험할 수 있어요"); res[k] = ["wait", "확인하는 중이에요"]; X.draw();
    if (k === "bot") return X.radar().then(function (y) { put(k, y ? X.bot()[0] : "bad", y ? "자료를 받았어요 · " + X.ago(Date.now() - S.upd) + " 자료" : "못 받았어요 · " + S.err); X.think(); });
    if (k === "kis") { if (!X.kis()) { try { if (has("kisSetup")) XRN.kisSetup(); } catch (e) {} return put(k, "wait", "키를 넣는 창을 열었어요"); } return X.rank().then(function (y) { put(k, y ? "ok" : "bad", y ? "순위 " + S.rank.length + "종목을 받았어요 · " + ((Date.now() - t0) / 1e3).toFixed(1) + "초" : "안 돼요 · " + S.rankErr); }); }
    if (k === "rh") return X.quote(["AAPL"]).then(function () { var q = S.q.AAPL, y = q && Date.now() - q.t < 2e4; put(k, y ? "ok" : "bad", y ? "시세를 받았어요 · " + ((Date.now() - t0) / 1e3).toFixed(1) + "초" : "시세를 못 받았어요"); });
    if (k === "ai") { try { if (has("aiPick")) XRN.aiPick(); } catch (e) {} delete res[k]; return X.draw(); }
  };
  X.act.mode = function (a) {
    var who = a.dataset.w, now = X.mode({ "아이": S.ai, "엑스": S.ats, "반자동": S.sa, "확인바닥": S.hb }[who]), opt = [["끄기", "끔", now === "실전" ? "stop" : "b"], ["가상으로", "가상", "b"]].filter(function (o) { return !(o[1] === "끔" && now === "꺼짐") && o[1] !== now; }); opt.push(["그만두기", null, "b"]);
    X.dlg("<h2>" + who + " 매매</h2><p class='s'>지금은 <b>" + now + "</b>이에요. " + (who === "확인바닥" ? "이 규칙은 봇에 진짜 주문 기능이 없어요. 켜도 가상으로만 사고팔아요." : "실전으로 바꾸는 단추는 여기에 두지 않았어요. 실전은 텔레그램에서 직접 적어 주세요.") + "</p>", opt).then(function (v) { if (v) X.order({ kind: "mode", who: who, to: v, note: who + " 매매를 " + (v === "끔" ? "꺼요" : v + "으로 바꿔요") }); });
  };
  X.act.realok = function () {
    var x = X.exam(), on = X.get("realok", false); if (on) { X.set("realok", false); X.toast("다시 잠갔어요"); return X.draw(); } if (!x.pass) return X.dlg("<h2>아직 열 수 없어요</h2><p class='s'>졸업 시험 네 가지를 먼저 넘어야 해요. 지금 " + x.s.n + "/" + E.EXAM.n + "건이에요.</p>");
    X.pattern("모의 신호에서 진짜 주문을 여나요?", "한 건 " + X.num(X.P.risk) + "원까지만 잃는 크기예요").then(function (y) { if (y) { X.set("realok", true); X.toast("열었어요"); X.draw(); } });
  };
  X.act.ladd = function () { var n = document.getElementById("kn").value.trim(), u = document.getElementById("ku").value.trim(), L = X.get("links", []); if (!/^https:\/\/[^\s]+\.[^\s]+/.test(u)) return X.toast("https:// 로 시작하는 주소를 넣어 주세요"); L.push({ id: X.now() + "", n: n || u.replace(/^https:\/\//, "").split("/")[0], u: u }); if (X.set("links", L)) { document.getElementById("ku").blur(); X.toast("더했어요"); X.draw(); } };
  X.act.ldel = function (a) { X.set("links", X.get("links", []).filter(function (l) { return l.id !== a.dataset.id; })); X.draw(); };

  X.room({
    id: "link", name: "연결", icon: '<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.6L12 7"/><path d="M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.6L12 17"/>',
    draw: function () {
      var b = X.bot(), L = X.get("links", []), ai = "", dm = X.demo.on, x = X.exam(), on = X.get("realok", false), rh = S.rhAt ? "마지막으로 받은 때 " + X.ago(Date.now() - S.rhAt) : dm ? "연습 자료를 보여 주는 중" : "아직 받은 적 없어요"; try { ai = window.XRN && XRN.aiLabel ? XRN.aiLabel() : ""; } catch (e) {}
      return '<section style="margin-top:12px"><h2>이어진 앱</h2><div class="card">' + st("bot", "봇 폰", b[0], (S.upd ? "마지막 자료 " + X.ago(X.now() - S.upd) : "자료 없음") + (dm ? " (연습)" : ""), "시험") + st("kis", "한투", X.kis() ? (S.rankErr ? "bad" : "ok") : "", X.kis() ? (S.rankErr || (S.rankAt ? "순위 받은 때 " + X.ago(Date.now() - S.rankAt) : "키가 들어 있어요")) : "앱 안에서 키를 넣으면 전체 순위로 대장을 찾아요", X.kis() ? "시험" : "키 넣기") + st("rh", "로빈후드 시세", S.rhAt ? "ok" : "", rh, "시험") + st("tg", "텔레그램", "ok", "주문 문장을 채워서 열어요. 전송은 직접 눌러요") + st("kk", "카카오페이증권", "ok", "종목을 펼치면 바로 여는 단추가 있어요") + st("ai", "AI 앱", ai ? "ok" : "", ai ? ai + "로 보내요" : "보낼 앱을 아직 안 골랐어요", "고르기") + "</div></section>" +
        "<section><h2>봇 매매 <small>끄기와 가상만</small></h2><div class='card'>" + [["반자동", S.sa, "내가 보낸 문장대로 사고팔아요"], ["엑스", S.ats, "엑스가 만든 자동매매"], ["아이", S.ai, "아이가 만든 자동매매"]].concat(S.hb ? [["확인바닥", S.hb, "밤새 규칙대로 가상으로만 사고팔아요"]] : []).map(function (m) { var w = X.mode(m[1]); return '<div class="li"><div><b>' + m[0] + ' <span class="tag ' + (w === "실전" ? "w" : w === "가상" ? "e" : "") + '">' + w + '</span></b><div class="sub">' + m[2] + '</div></div><button data-a="mode" data-w="' + m[0] + '">바꾸기</button></div>'; }).join("") + (S.hb || dm ? "" : '<p class="sub m" style="margin-top:10px">밤새 도는 가상 자동매매는 아직 봇에 없어요. 지금은 앱을 켤 때 앱이 계산해요.</p>') + '</div><button class="go stop" style="margin-top:8px" data-a="stopall">모두 멈추기</button></section>' +
        '<section><h2>모의 신호에서 진짜 주문</h2><div class="card"><div class="li"><div><b>' + (on && x.pass ? "열려 있어요" : "잠겨 있어요") + '</b><div class="sub">' + (x.pass ? "시험을 통과했어요. 직접 여닫을 수 있어요" : "졸업 시험을 넘으면 직접 열 수 있어요 · " + x.s.n + "/" + E.EXAM.n + "건") + '</div></div><button data-a="realok">' + (on ? "잠그기" : "열기") + "</button></div></div></section>" +
        "<section><h2>내 바로가기</h2><div class='card'>" + (L.length ? L.map(function (l) { return '<div class="li"><div><b>' + X.esc(l.n) + '</b><div class="sub">' + X.esc(l.u) + '</div></div><a href="' + X.esc(l.u) + '" rel="noopener">열기</a><button data-a="ldel" data-id="' + X.esc(l.id) + '" aria-label="' + X.esc(l.n) + ' 지우기">지우기</button></div>'; }).join("") : "") + '<details id="ladd"' + (L.length ? "" : " open") + '><summary>바로가기 더하기</summary><label for="kn">이름</label><input id="kn" autocomplete="off"><label for="ku">주소</label><input id="ku" inputmode="url" autocomplete="off" placeholder="https://"><button class="go b" style="margin-top:10px" data-a="ladd">더하기</button></details></div></section>' +
        '<section><h2>앱</h2><div class="card"><div class="li"><div><b>지금 쓰는 BiX</b><div class="sub">알림, 타점, 뉴스는 여기에 그대로 있어요</div></div><a href="../index.html">열기</a></div>' + (dm ? "" : '<div class="li"><div><b>연습으로 보기</b><div class="sub">지어낸 밤으로 화면을 익혀요. 기록은 그대로예요</div></div><button data-a="demo">보기</button></div>') + "</div></section>";
    }
  });
})();
