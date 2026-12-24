/* 방 4 · 기록: 졸업 시험, 쌓인 손익 그림, 밤마다 기록, 백업 */
(function () {
  "use strict";
  var X = window.BX, E = X.E, T = X.T, S = X.S, WHY = { sl: "손절", tp: "2차까지 익절", time: "시간 끝", me: "직접 팔기" }, SKIP = { night: "하룻밤 한도", open: "이미 2종목", qty: "한 주가 비쌈" };
  function gates(x) {
    return x.g.map(function (g) {
      var v = g.id === "n" || g.id === "nights" ? g.got + "/" + g.need + g.u : g.id === "luck" ? (x.s.n < 30 ? "30건부터 봐요" : g.ok ? "좋아요" : "아직이에요") : x.s.nights ? "가장 나쁜 밤 " + X.won(g.got) : "아직 없어요", w = g.id === "n" || g.id === "nights" ? g.got / g.need : g.id === "luck" ? Math.min(1, x.s.n / 30) * (g.ok ? 1 : .6) : g.ok ? 1 : 0;
      return '<div class="li" style="display:block"><div style="display:flex;gap:10px"><b style="flex:1">' + g.t + '</b><span class="' + (g.ok ? "e" : "s") + '">' + v + '</span></div><div class="gauge" style="margin-bottom:0"><i class="' + (g.ok ? "e" : "g") + '" style="width:' + Math.min(100, w * 100).toFixed(0) + '%"></i></div></div>';
    }).join("");
  }
  function curve() {
    var el = document.getElementById("cv"); if (!el) return; var c = [0].concat(X.exam().s.curve), W = el.clientWidth || 340, H = 150, lo = Math.min.apply(0, c), hi = Math.max.apply(0, c), x = function (i) { return i / Math.max(1, c.length - 1) * (W - 78) + 2; }, y = function (v) { return 14 + (hi - v) / (hi - lo || 1) * (H - 28); }, z = c[c.length - 1], col = z >= 0 ? "#FF5F61" : "#66A0FF";
    el.setAttribute("viewBox", "0 0 " + W + " " + H); el.innerHTML = '<line x1="0" x2="' + (W - 76) + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="#8C9BB4" stroke-dasharray="3 4"/><polyline fill="none" stroke="' + col + '" stroke-width="2.5" stroke-linejoin="round" points="' + c.map(function (v, i) { return x(i).toFixed(1) + "," + y(v).toFixed(1); }).join(" ") + '"/><circle cx="' + x(c.length - 1) + '" cy="' + y(z) + '" r="5" fill="' + col + '"/><text x="' + (W - 68) + '" y="' + (y(z) + 4) + '" fill="' + col + '" font-weight="700">' + X.won(z) + "</text>" + (Math.abs(y(0) - y(z)) > 16 ? '<text x="' + (W - 68) + '" y="' + (y(0) + 4) + '" fill="#8C9BB4">0원</text>' : "");
  }
  X.act.save = function () {
    var o = { app: "BiX2", v: 1, at: Date.now(), data: {} }; ["nights", "mates", "mine", "notes", "links", "orders", "realok"].forEach(function (k) { var v = X.get(k, null); if (v !== null) o.data[k] = v; }); var t = JSON.stringify(o), name = "BiX2_백업_" + E.kst(Date.now()).d + ".json";
    if (X.demo.on) return X.toast("연습 자료는 백업하지 않아요"); try { if (window.XRN && XRN.saveFile) { XRN.saveFile(name, "application/json", X.b64(t)); return X.toast("다운로드 폴더에 저장해요"); } } catch (e) {} X.copy(t).then(function (y) { X.toast(y ? "백업 글을 복사했어요" : "저장이 안 됐어요"); });
  };
  /* 되돌리기: 있는 기록은 지우지 않고 없는 것만 채움 */
  X.act.load = function () { document.getElementById("bk").click(); };
  document.addEventListener("change", function (e) {
    if (e.target.id !== "bk" || !e.target.files[0]) return; var r = new FileReader(); r.onload = function () {
      try {
        var o = JSON.parse(r.result), n = 0, N, k; if (o.app !== "BiX2") throw 0; N = X.get("nights", {}); for (k in o.data.nights || {}) if (!N[k]) { N[k] = o.data.nights[k]; n++; } X.set("nights", N); var MT = X.get("mates", {}); for (k in o.data.mates || {}) if (!MT[k]) { MT[k] = o.data.mates[k]; n++; } X.set("mates", MT);
        ["mine", "notes", "links"].forEach(function (q) { var L = X.get(q, []), has = {}; L.forEach(function (x) { has[x.id] = 1; }); (o.data[q] || []).forEach(function (x) { if (!has[x.id]) { L.push(x); n++; } }); X.set(q, L); }); X.toast(n + "개를 되돌렸어요"); X.draw();
      } catch (z) { X.toast("BiX 백업 파일이 아니에요"); }
    }; r.readAsText(e.target.files[0]);
  });
  X.act.report = function () { var x = X.exam(), N = X.get("nights", {}), t = "BiX 가상 자동매매 기록 (규칙: " + X.P.name + ")\n" + x.s.n + "건, 합계 " + X.won(x.s.sum) + ", 이긴 비율 " + Math.round(x.s.win * 100) + "%, 가장 나쁜 밤 " + X.won(x.s.worst) + "\n\n" + Object.keys(N).sort().map(function (d) { return X.nite(d) + ": " + (N[d].trades.filter(function (q) { return !q.skip; }).map(function (q) { return q.s + " " + X.mt(q.m, d) + "→" + X.mt(q.m2, d) + " " + WHY[q.why] + " " + X.won(q.won); }).join(", ") || "안 삼"); }).join("\n") + "\n\n이 기록에서 고칠 점을 쉬운 말로 알려 주세요."; X.ai(t); };

  X.room({
    id: "book", name: "기록", icon: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 9h6M9 13h6"/>',
    draw: function () {
      var x = X.exam(), N = X.get("nights", {}), D = Object.keys(N).sort().reverse(), mine = X.mine().filter(function (o) { return o.done; }), h = "";
      h += '<section style="margin-top:12px"><h2>졸업 시험</h2><div class="card"><b>' + (x.pass ? "네 가지를 모두 넘었어요" : "넷을 다 넘어야 진짜 주문을 열 수 있어요") + '</b><div style="margin-top:12px">' + gates(x) + "</div></div></section>";
      h += '<section><h2>가상 자동매매 손익 <small>' + "산 밤 " + x.s.nights + "번</small></h2><div class='card'>" + (x.s.n ? '<div class="three"><div><small>합계</small><div style="font-size:19px;font-weight:800" class="' + X.cls(x.s.sum) + '">' + X.won(x.s.sum) + '</div></div><div><small>이긴 비율</small><div style="font-size:19px;font-weight:800">' + Math.round(x.s.win * 100) + '%</div></div><div><small>한 건 평균</small><div style="font-size:19px;font-weight:800" class="' + X.cls(x.s.avg) + '">' + X.won(x.s.avg) + '</div></div></div><svg id="cv" style="display:block;width:100%;height:150px;margin-top:10px;font-size:12px" role="img" aria-label="쌓인 손익 그림"></svg>' : '<p class="s">아직 끝난 밤이 없어요. ' + (S.hb ? "봇이 밤새 적은 기록이 아침에 여기로 와요." : "앱을 아침 10시 전에 한 번 열면 지난밤을 채점해요.") + "</p>") + "</div></section>";
      if (D.length) h += "<section><h2>밤마다</h2><div class='card'>" + D.slice(0, 40).map(function (d) { var L = N[d].trades, u = L.filter(function (t) { return !t.skip; }), w = u.reduce(function (a, t) { return a + t.won; }, 0); return '<div class="li" style="align-items:flex-start"><div><b>' + X.nite(d) + "</b>" + (u.length ? u.map(function (t) { return '<div class="sub">' + X.esc(t.s) + (t.led ? " 대장" : "") + " · " + X.mt(t.m, d) + "→" + X.mt(t.m2, d) + " " + WHY[t.why] + " " + X.won(t.won) + "</div>"; }).join("") : '<div class="sub">연습 신호가 없었어요</div>') + (L.length > u.length ? '<div class="sub m">건너뜀: ' + L.filter(function (t) { return t.skip; }).map(function (t) { return X.esc(t.s) + " (" + SKIP[t.skip] + ")"; }).join(", ") + "</div>" : "") + '</div><b class="' + X.cls(w) + '">' + (u.length ? X.won(w) : "") + "</b></div>"; }).join("") + "</div></section>";
      if (mine.length) h += "<section><h2>내가 누른 가상 매매 <small>" + mine.length + "건</small></h2><div class='card'>" + mine.slice(-30).reverse().map(function (o) { return '<div class="li"><div><b>' + X.esc(o.s) + '</b><div class="sub">' + X.nite(o.d) + " " + X.mt(o.m, o.d) + "→" + X.mt(o.m2, o.d) + " " + WHY[o.why] + '</div></div><b class="' + X.cls(o.won) + '">' + X.won(o.won) + "</b></div>"; }).join("") + "</div></section>";
      return h + '<section><h2>보내기와 백업</h2><button class="go b" data-a="report">기록을 AI에게 보내기</button><div class="two" style="margin-top:8px"><button class="go b" data-a="save">백업 저장</button><button class="go b" data-a="load">백업 되돌리기</button></div><input type="file" id="bk" accept=".json,application/json" hidden></section>';
    },
    after: curve
  });
  addEventListener("resize", curve);
})();
