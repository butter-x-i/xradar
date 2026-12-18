/* BiX 반자동 플로팅 창 + 상단 훈련 버튼 · v1 (엑스 12/18)
   버터 12/18 12:22 "반자동버튼 넣어 · 손절 천원이니 매수갯수는 자동" · 12:26 "트레이닝은 상단 별도버튼, 반자동은 플로팅 창 · 내가 보는 페이지 따라오도록"
   버터 결정 12:24: 1건 상한 3만원 · 익절 손절폭 ×2·×3 절반씩 · 손절 매수1호가 지정가 · 가상 1일 → 허락 → 실전
   엑스 결정: 주문마다 패턴 다시 그리기 · 서명(HMAC) 명령만 봇으로 · 한투 키는 공폰에만 · 이 파일은 주문을 직접 내지 않음 */
(function () {
  "use strict";
  if (window.__bixSA) return; window.__bixSA = 1;
  var RISK = 1000, CAP = 30000, TTL = 180;
  var L = { get: function (k, d) { try { var v = localStorage.getItem("bx:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
            set: function (k, v) { try { localStorage.setItem("bx:" + k, JSON.stringify(v)); } catch (e) {} } };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var enc = new TextEncoder();
  function hex(b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, "0"); }).join(""); }
  function sha(s) { return crypto.subtle.digest("SHA-256", enc.encode(s)).then(hex); }
  function hmac(k, s) { return crypto.subtle.importKey("raw", enc.encode(k), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]).then(function (key) { return crypto.subtle.sign("HMAC", key, enc.encode(s)); }).then(hex); }
  var F = ["v", "cmd", "id", "t", "s", "px", "stop", "r1", "r2", "risk", "cap", "ttl"];
  var KEY = L.get("sakey", ""), TOP = null, ST = { mode: "?", pos: [], fx: 1400 }, EV = L.get("saev", []), SYM = "", es = null;
  function topics() { return KEY ? Promise.all([sha(KEY + ":c"), sha(KEY + ":s")]).then(function (a) { return ["xr-sa-" + a[0].slice(0, 20), "xr-sa-" + a[1].slice(0, 20)]; }) : Promise.resolve(null); }

  /* ── 스타일 ── */
  var css = "#saf{position:fixed;right:12px;bottom:96px;z-index:2147483000;font:14px/1.45 -apple-system,'Noto Sans KR',Roboto,sans-serif;color:#fff}" +
    "#saf .fab{width:62px;height:62px;border-radius:50%;border:0;background:#F5C451;color:#0B1628;font-weight:900;font-size:12px;white-space:nowrap;padding:0;letter-spacing:-.5px;box-shadow:0 3px 12px rgba(0,0,0,.5);line-height:1.1}" +
    "#saf .fab small{display:block;font-size:10px;font-weight:700}" +
    "#saf .pn{position:fixed;left:8px;right:8px;bottom:84px;max-height:78vh;overflow:auto;background:#102038;border:1px solid #F5C451;border-radius:16px;padding:12px;box-shadow:0 6px 24px rgba(0,0,0,.6)}" +
    "#saf .hd{display:flex;align-items:center;gap:8px;margin-bottom:6px}#saf .hd b{font-size:16px}#saf .hd .x{margin-left:auto;background:#1A2D4A;border:0;color:#fff;border-radius:10px;padding:5px 11px}" +
    "#saf .md{font-size:12px;border-radius:10px;padding:1px 8px;border:1px solid #7F8DA6;color:#A9B5C9}#saf .md.real{border-color:#FF6B6B;color:#FF6B6B}#saf .md.paper{border-color:#6CB6FF;color:#6CB6FF}" +
    "#saf label{display:block;font-size:12px;color:#A9B5C9;margin:6px 0 2px}#saf input,#saf select{width:100%;box-sizing:border-box;background:#1A2D4A;border:1px solid #24344F;color:#fff;border-radius:10px;padding:9px;font-size:16px}" +
    "#saf .r2{display:grid;grid-template-columns:1fr 1fr;gap:8px}#saf .r3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}" +
    "#saf .calc{background:#0B1628;border-radius:10px;padding:8px 10px;margin-top:8px;font-size:13px;color:#C9D3E3}#saf .calc b{color:#fff}#saf .calc .w{color:#F5C451}" +
    "#saf .go{width:100%;margin-top:10px;border:0;border-radius:12px;padding:12px;font-size:16px;font-weight:800;background:#FF4D4F;color:#fff}#saf .go:disabled{opacity:.35}" +
    "#saf .sb{background:#1A2D4A;border:1px solid #24344F;color:#fff;border-radius:10px;padding:7px 10px;font-size:13px}" +
    "#saf .ps{border-top:1px solid #24344F;padding:8px 0}#saf .ev{font-size:12px;color:#A9B5C9;border-top:1px solid #24344F;margin-top:8px;padding-top:6px;max-height:120px;overflow:auto}" +
    "#saf .hi{color:#7F8DA6;font-size:12px}#saf canvas{display:block;margin:8px auto;width:210px;height:210px;background:#0B1628;border-radius:16px;touch-action:none}" +
    ".row .det>svg,.row .det>svg+.sub{display:none!important}" + /* 13:36 버터 "이 그래프가 중간에 떠 없애": 상세 열면 나오던 예전 선 그래프(노란 점) 숨김 · 아래 1분봉 차트는 그대로 */
    "#bixtr{flex:none;border:1px solid #F5C451!important;background:#16243C;color:#F5C451!important;border-radius:18px;padding:6px 12px;font-size:14px;font-weight:800;text-decoration:none;white-space:nowrap;display:inline-block}" +
    "#bixtr.fx{position:fixed;top:6px;right:96px;z-index:2147483000}#bixsr{flex:none;border:1px solid #6CB6FF!important;background:#16243C;color:#6CB6FF!important;border-radius:18px;padding:6px 12px;font-size:14px;font-weight:800;text-decoration:none;white-space:nowrap;display:inline-block;margin-left:6px}#bixsr.fx{position:fixed;top:6px;right:10px;z-index:2147483000}" +
    "#bxs{position:fixed;inset:0;z-index:2147483100;background:#0B1628;color:#fff;display:flex;flex-direction:column;font:15px/1.45 -apple-system,'Noto Sans KR',Roboto,sans-serif}#bxs .top{display:flex;gap:8px;padding:10px;border-bottom:1px solid #24344F}#bxs input{flex:1;min-width:0;background:#1A2D4A;border:1px solid #24344F;color:#fff;border-radius:12px;padding:10px 12px;font-size:16px}#bxs .cl{background:#1A2D4A;border:0;color:#fff;border-radius:12px;padding:0 14px}#bxs .chips{display:flex;gap:6px;overflow-x:auto;padding:8px 10px}#bxs .chips button{flex:none;border:1px solid #24344F;background:#102038;color:#A9B5C9;border-radius:16px;padding:5px 11px;font-size:13px}#bxs .chips button.on{background:#fff;color:#0B1628}#bxs .cnt{padding:2px 12px;color:#7F8DA6;font-size:12px}#bxs .ls{flex:1;overflow:auto;padding:0 10px 30px}#bxs .it{border-bottom:1px solid #24344F;padding:9px 2px}#bxs .it b{font-size:16px}#bxs .it .n{color:#C9D3E3;font-size:13px}#bxs .it .m{color:#7F8DA6;font-size:12px}#bxs .it .tg{display:inline-block;font-size:11px;border:1px solid #24344F;border-radius:8px;padding:0 6px;margin:2px 3px 0 0;color:#A9B5C9}#bxs .ac{display:flex;gap:6px;margin-top:6px}#bxs .ac button{background:#1A2D4A;border:1px solid #24344F;color:#fff;border-radius:10px;padding:6px 10px;font-size:13px}#bxs .ac .y{border-color:#F5C451;color:#F5C451}";
  var stl = document.createElement("style"); stl.textContent = css; document.head.appendChild(stl);

  /* ── 상단 훈련 버튼 (레이더 화면에서만) ── */
  function topBtn() {
    if (/bix\.html/.test(location.pathname)) return;
    var a = $("#bixtr");
    if (a && !a.classList.contains("fx")) return;
    var row = null, bs = document.querySelectorAll("button, a");
    for (var i = 0; i < bs.length && i < 300; i++) { if (bs[i].id !== "bixtr" && /연구실|항상 받기/.test(bs[i].textContent) && bs[i].textContent.length < 20) { row = bs[i].parentElement; break; } }
    if (!a) { a = document.createElement("a"); a.id = "bixtr"; a.href = "bix.html"; a.textContent = "🎮 훈련"; }
    if (row) { a.className = ""; row.insertBefore(a, row.firstChild); } else if (!a.parentElement) { a.className = "fx"; document.body.appendChild(a); }
    var q = $("#bixsr"); if (!q) { q = document.createElement("a"); q.id = "bixsr"; q.href = "#"; q.textContent = "🔍 검색"; q.onclick = function (e) { e.preventDefault(); search(); }; }
    if (a.nextSibling !== q) a.parentElement.insertBefore(q, a.nextSibling); q.className = a.className;
  }

  /* ── 보고 있는 종목 따라가기 ── */
  function symOf(el) {
    for (var n = el; n && n !== document.body; n = n.parentElement) {
      var s = n.getAttribute && (n.getAttribute("data-s") || n.getAttribute("data-sym"));
      if (s && /^[A-Z.]{1,6}$/.test(s)) return s;
    }
    return null;
  }
  function inView() {
    var best = null, bd = 1e9, cy = innerHeight * 0.4, els = document.querySelectorAll("[data-s],[data-sym]");
    for (var i = 0; i < els.length && i < 400; i++) {
      if (els[i].closest("#saf")) continue;
      var r = els[i].getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight - 60 || r.height < 30) continue;
      var d = Math.abs((r.top + r.bottom) / 2 - cy); if (d < bd) { var s = symOf(els[i]); if (s) { bd = d; best = s; } }
    }
    if (best) return best;
    var t = document.body.innerText.match(/\b([A-Z]{2,5})\b(?=[^\n]{0,40}(보유 중|급등|알림))/); return t ? t[1] : null;
  }
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#saf")) return; var s = symOf(e.target); if (s) { SYM = s; fabTxt(); } }, true);
  var stT = 0; addEventListener("scroll", function () { clearTimeout(stT); stT = setTimeout(function () { if (!open_) { var s = inView(); if (s) { SYM = s; fabTxt(); } } }, 250); }, { passive: true });

  /* ── 패턴 다시 그리기 (주문마다) ── */
  function pattern(cb) {
    var h = L.get("pinh", null), salt = L.get("pins", "");
    if (!h) { cb(false, "먼저 훈련 화면에서 패턴을 만들어 주세요"); return; }
    var box = $("#saf .pat"); box.innerHTML = '<div class="hi" style="text-align:center">주문 확인 · 패턴을 그리세요</div><canvas width="420" height="420"></canvas><button class="sb" style="width:100%">그만</button>';
    var c = $("canvas", box), x = c.getContext("2d"), path = [], dr = false;
    var dots = []; for (var i = 0; i < 9; i++) dots.push({ x: 70 + (i % 3) * 140, y: 70 + Math.floor(i / 3) * 140 });
    function draw() { x.clearRect(0, 0, 420, 420); x.lineWidth = 12; x.strokeStyle = "#6CB6FF"; x.beginPath(); path.forEach(function (i, k) { var d = dots[i]; k ? x.lineTo(d.x, d.y) : x.moveTo(d.x, d.y); }); x.stroke();
      dots.forEach(function (d, i) { x.beginPath(); x.fillStyle = path.indexOf(i) >= 0 ? "#6CB6FF" : "#7F8DA6"; x.arc(d.x, d.y, path.indexOf(i) >= 0 ? 20 : 13, 0, 7); x.fill(); }); }
    function pos(e) { var r = c.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return { x: (t.clientX - r.left) * 420 / r.width, y: (t.clientY - r.top) * 420 / r.height }; }
    function hit(p) { dots.forEach(function (d, i) { if (path.indexOf(i) < 0 && Math.hypot(d.x - p.x, d.y - p.y) < 50) path.push(i); }); }
    function st(e) { e.preventDefault(); dr = true; path = []; hit(pos(e)); draw(); }
    function mv(e) { if (!dr) return; e.preventDefault(); hit(pos(e)); draw(); }
    function en() { if (!dr) return; dr = false; var s = path.join("");
      sha(salt + ":" + s).then(function (v) { if (v === h) { box.innerHTML = ""; cb(true); } else { path = []; draw(); $(".hi", box).textContent = "틀렸어요 · 다시"; } }); }
    c.addEventListener("touchstart", st, { passive: false }); c.addEventListener("touchmove", mv, { passive: false }); c.addEventListener("touchend", en);
    c.addEventListener("mousedown", st); c.addEventListener("mousemove", mv); c.addEventListener("mouseup", en);
    $("button", box).onclick = function () { box.innerHTML = ""; cb(false, "취소함"); }; draw();
  }


  /* ── 앱 열 때 패턴 잠금 (버터 12/18 12:29 "열 때 패턴 · 백그라운드에선 안 잠김") · 이 앱 세션에 한 번 ── */
  function okSess() { try { return sessionStorage.getItem("bxok") === "1"; } catch (e) { return false; } }
  function setOk() { try { sessionStorage.setItem("bxok", "1"); } catch (e) {} }
  function lockScreen() {
    if (okSess() || /bix\.html/.test(location.pathname)) return;
    var ov = document.createElement("div"); ov.id = "bxlock";
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483646;background:#0B1628;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#fff;font:15px -apple-system,'Noto Sans KR',Roboto,sans-serif";
    ov.innerHTML = '<b style="font-size:18px" id="bxlt"></b><div id="bxlm" style="color:#A9B5C9;font-size:14px"></div><canvas width="540" height="540" style="width:270px;height:270px;background:#102038;border-radius:20px;touch-action:none"></canvas>';
    document.body.appendChild(ov);
    var c = ov.querySelector("canvas"), x = c.getContext("2d"), path = [], dr = false, first = null, fails = 0, until = 0;
    var dots = []; for (var i = 0; i < 9; i++) dots.push({ x: 90 + (i % 3) * 180, y: 90 + Math.floor(i / 3) * 180 });
    function msg(t, m) { ov.querySelector("#bxlt").textContent = t; ov.querySelector("#bxlm").textContent = m || ""; }
    msg(L.get("pinh", null) ? "패턴으로 열기" : "패턴 만들기", L.get("pinh", null) ? "" : "처음 한 번 · 점 4개 이상, 두 번 그려요");
    function draw() { x.clearRect(0, 0, 540, 540); x.lineWidth = 14; x.lineCap = "round"; x.strokeStyle = "#6CB6FF"; x.beginPath(); path.forEach(function (i, k) { var d = dots[i]; k ? x.lineTo(d.x, d.y) : x.moveTo(d.x, d.y); }); x.stroke();
      dots.forEach(function (d, i) { x.beginPath(); x.fillStyle = path.indexOf(i) >= 0 ? "#6CB6FF" : "#7F8DA6"; x.arc(d.x, d.y, path.indexOf(i) >= 0 ? 24 : 16, 0, 7); x.fill(); }); }
    function pos(e) { var r = c.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return { x: (t.clientX - r.left) * 540 / r.width, y: (t.clientY - r.top) * 540 / r.height }; }
    function hit(p) { dots.forEach(function (d, i) { if (path.indexOf(i) < 0 && Math.hypot(d.x - p.x, d.y - p.y) < 60) path.push(i); }); }
    function later() { setTimeout(function () { path = []; draw(); }, 400); }
    function done() { setOk(); ov.remove(); }
    function st(e) { e.preventDefault(); if (Date.now() < until) return; dr = true; path = []; hit(pos(e)); draw(); }
    function mv(e) { if (!dr) return; e.preventDefault(); hit(pos(e)); draw(); }
    function en() { if (!dr) return; dr = false; var s = path.join(""), h = L.get("pinh", null);
      if (path.length < 4) { msg(ov.querySelector("#bxlt").textContent, "점 4개 이상이어야 해요"); return later(); }
      if (!h) {
        if (!first) { first = s; msg("한 번 더 그리세요", "확인용"); return later(); }
        if (s !== first) { first = null; msg("패턴 만들기", "두 번이 달라요. 처음부터"); return later(); }
        var salt = String(Math.random()).slice(2) + Date.now(); L.set("pins", salt);
        sha(salt + ":" + s).then(function (v) { L.set("pinh", v); done(); }); return;
      }
      sha(L.get("pins", "") + ":" + s).then(function (v) { if (v === h) done(); else { fails++; msg("패턴으로 열기", "틀렸어요 (" + fails + "/5)"); if (fails >= 5) { fails = 0; until = Date.now() + 30000; msg("패턴으로 열기", "30초 뒤 다시"); } later(); } }); }
    c.addEventListener("touchstart", st, { passive: false }); c.addEventListener("touchmove", mv, { passive: false }); c.addEventListener("touchend", en);
    c.addEventListener("mousedown", st); c.addEventListener("mousemove", mv); addEventListener("mouseup", en); draw();
  }


  /* ── 검색 (버터 12/18 12:51 "티커 또는 회사명, 분야") · syms.json = 로빈후드 종목정보(이름·업종) + 엑스 한글 이름 + 설명에서 뽑은 테마 ── */
  var DB = null;
  function loadDB() { return DB ? Promise.resolve(DB) : fetch((/bix\.html/.test(location.pathname) ? "" : "") + "syms.json?v=20261218").then(function (r) { return r.json(); }).then(function (j) {
      DB = j.rows.map(function (r) { return { s: r[0], n: r[1], ko: r[2], sec: r[3], ind: r[4], tg: r[5], mc: r[6], hay: (r[0] + " " + r[1] + " " + r[2] + " " + r[3] + " " + r[4] + " " + r[5]).toLowerCase() }; }); return DB; }); }
  function mcs(m) { return !m ? "" : m >= 1000 ? "시총 $" + (m / 1000).toFixed(1) + "B" : "시총 $" + (m >= 10 ? Math.round(m) : m.toFixed(1)) + "M"; }
  function search() {
    if ($("#bxs")) return;
    var ov = document.createElement("div"); ov.id = "bxs";
    var CH = ["바이오", "AI", "코인", "반도체", "중국", "방산", "드론", "양자", "우주", "로봇", "전기차", "원자력", "태양광", "의료기기", "부동산", "해운", "게임", "스팩"];
    ov.innerHTML = '<div class="top"><input id="bxq" placeholder="티커 · 회사명 · 한글 이름 · 분야 (예: 바이오 중국)" autocomplete="off" autocapitalize="characters"><button class="cl">닫기</button></div>' +
      '<div class="chips">' + CH.map(function (c) { return "<button>" + c + "</button>"; }).join("") + '</div><div class="chips" id="bxso"><button data-o="m" class="on">관련도순</button><button data-o="sm">시총 작은 순</button><button data-o="lg">시총 큰 순</button></div><div class="cnt" id="bxc">불러오는 중…</div><div class="ls" id="bxl"></div>';
    document.body.appendChild(ov);
    var q = $("#bxq"), ord = "m"; setTimeout(function () { q.focus(); }, 50);
    $(".cl", ov).onclick = function () { ov.remove(); };
    ov.querySelectorAll(".chips")[0].onclick = function (e) { var b = e.target.closest("button"); if (!b) return; var t = q.value.trim().split(/\s+/).filter(Boolean), i = t.indexOf(b.textContent);
      if (i >= 0) t.splice(i, 1); else t.push(b.textContent); q.value = t.join(" "); run(); };
    $("#bxso").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; ord = b.dataset.o; $("#bxso").querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); }); run(); };
    var tm = 0; q.oninput = function () { clearTimeout(tm); tm = setTimeout(run, 150); };
    function run() {
      if (!DB) return;
      var t = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      ov.querySelectorAll(".chips")[0].querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", t.indexOf(b.textContent.toLowerCase()) >= 0); });
      if (!t.length) { $("#bxc").textContent = DB.length.toLocaleString() + "종목 · 티커·회사명·분야를 입력하세요"; $("#bxl").innerHTML = ""; return; }
      var R = [];
      for (var i = 0; i < DB.length; i++) { var d = DB[i], sc = 0, ok = true;
        for (var k = 0; k < t.length; k++) { var w = t[k], sl = d.s.toLowerCase();
          if (sl === w) sc += 100; else if (sl.indexOf(w) === 0) sc += 40; else if (d.n.toLowerCase().indexOf(w) === 0 || d.ko.toLowerCase().indexOf(w) === 0) sc += 30; else if (d.hay.indexOf(w) >= 0) sc += 10; else { ok = false; break; } }
        if (ok) R.push([sc, d]); }
      R.sort(function (a, b) { return ord === "sm" ? (a[1].mc || 1e9) - (b[1].mc || 1e9) : ord === "lg" ? (b[1].mc || 0) - (a[1].mc || 0) : (b[0] - a[0]) || ((a[1].mc || 1e9) - (b[1].mc || 1e9)); });
      $("#bxc").textContent = R.length.toLocaleString() + "종목" + (R.length > 150 ? " · 앞 150개" : "");
      $("#bxl").innerHTML = R.slice(0, 150).map(function (x) { var d = x[1];
        return '<div class="it"><b>' + esc(d.s) + "</b> " + (d.ko ? esc(d.ko) + " · " : "") + '<span class="n">' + esc(d.n) + '</span><div class="m">' + esc([d.sec, d.ind].filter(Boolean).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(" › ")) + (d.mc ? " · " + mcs(d.mc) : "") + "</div>" +
          (d.tg ? "<div>" + d.tg.split(",").map(function (g) { return '<span class="tg">' + esc(g) + "</span>"; }).join("") + "</div>" : "") +
          '<div class="ac"><button class="y" data-a="sa" data-s="' + esc(d.s) + '">⚡ 반자동</button>' + (document.querySelector('.row[data-s="' + d.s + '"]') ? '<button data-a="go" data-s="' + esc(d.s) + '">레이더에서 보기</button>' : "") + "</div></div>"; }).join("");
    }
    $("#bxl").onclick = function (e) { var b = e.target.closest("button[data-a]"); if (!b) return; var s = b.dataset.s; ov.remove();
      if (b.dataset.a === "sa") { SYM = s; open_ = true; root.innerHTML = '<div class="pn"></div>'; body(); listen(); }
      else { var r = document.querySelector('.row[data-s="' + s + '"]'); if (r) { r.scrollIntoView({ block: "center", behavior: "smooth" }); if (!r.querySelector(".det")) r.click(); } } };
    loadDB().then(run).catch(function () { $("#bxc").textContent = "종목 목록을 못 받았어요"; });
  }
  window.bixSearch = search;


  /* ── 타점 탭: 정렬(최신·상승·하락) + 카드마다 ⚡ (버터 12/18 13:02 "타점 다 반영 · 정렬로 솎아보게 · 하락순") ──
     타점 화면은 앱 안 quote.js가 그림 → 그린 뒤에 순서만 바꿈 (등락률 = 카드 오른쪽 % 그대로) */
  var TPO = L.get("tpo", "new"), tpBusy = false;
  function pctOf(card) { var p = card.querySelector(".xtp-p"); if (!p) return null; var t = p.textContent.replace("−", "-").replace(/[^\d.+-]/g, ""); var v = parseFloat(t); return isFinite(v) ? v : null; }
  function tpFix() {
    var box = document.getElementById("xtp"); if (!box || tpBusy) return; tpBusy = true;
    try {
      var ch = box.querySelector(".xtp-c");
      if (ch && !box.querySelector(".bx-tpo")) {
        var bar = document.createElement("div"); bar.className = "xtp-c bx-tpo";
        bar.innerHTML = [["new", "최신순"], ["up", "상승순"], ["down", "하락순"]].map(function (o) { return '<button data-o="' + o[0] + '" class="' + (TPO === o[0] ? "on" : "") + '">' + o[1] + "</button>"; }).join("");
        bar.addEventListener("click", function (e) { var b = e.target.closest("button[data-o]"); if (!b) return; e.stopPropagation(); TPO = b.dataset.o; L.set("tpo", TPO);
          bar.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); }); tpBusy = false; tpFix(); }, true);
        ch.parentNode.insertBefore(bar, ch.nextSibling);
      }
      var cards = Array.prototype.slice.call(box.querySelectorAll(".xtp-r"));
      cards.forEach(function (c, i) { if (c.dataset.bxi == null) c.dataset.bxi = i;
        if (c.dataset.s && !c.querySelector(".bx-sa")) { var n = c.querySelector(".xtp-n"); if (n) { var b = document.createElement("button"); b.className = "bx-sa"; b.textContent = "⚡";
          b.style.cssText = "background:#F5C451;color:#0B1628;border:0;border-radius:6px;font-weight:900;font-size:12px;padding:2px 7px;margin-left:2px";
          b.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); SYM = c.dataset.s; open_ = true; root.innerHTML = '<div class="pn"></div>'; body(); listen(); });
          n.appendChild(b); } } });
      if (cards.length > 1) {
        var par = cards[0].parentNode, sorted = cards.slice().sort(function (a, b) {
          if (TPO === "new") return a.dataset.bxi - b.dataset.bxi;
          var x = pctOf(a), y = pctOf(b); if (x == null && y == null) return a.dataset.bxi - b.dataset.bxi; if (x == null) return 1; if (y == null) return -1;
          return TPO === "up" ? y - x : x - y; });
        var same = sorted.every(function (c, i) { return c === cards[i]; });
        if (!same) { var anchor = cards[cards.length - 1].nextSibling; sorted.forEach(function (c) { par.insertBefore(c, anchor); }); }
      }
    } finally { setTimeout(function () { tpBusy = false; }, 0); }
  }
  var tpObs = null;
  function tpWatch() { var box = document.getElementById("xtp"); if (!box || box.__bx) return; box.__bx = 1;
    /* 13:21 버터 "깜빡거려": 괴리 화면은 앱이 1초마다 통째로 다시 그림 → 정렬 줄을 30ms 늦게 붙여 한 프레임 빠졌다 붙고(화면 들썩), "상승 N등" 칩도 빈칸으로 다시 그려져 깜빡
       → 다시 그린 그 순간(그리기 전) 바로 붙이고, 직전 순위 칩 내용을 기억해 빈칸에 채움 */
    var RK = {};
    tpObs = new MutationObserver(function () {
      if (tpBusy) return;
      box.querySelectorAll(".xrank[data-s]").forEach(function (r) { if (r.innerHTML.trim()) RK[r.dataset.s] = r.innerHTML; });
      tpFix(); tpBusy = true;
      box.querySelectorAll(".xrank[data-s]").forEach(function (r) { if (!r.innerHTML.trim() && RK[r.dataset.s]) r.innerHTML = RK[r.dataset.s]; });
      setTimeout(function () { tpBusy = false; }, 0);
    }); tpObs.observe(box, { childList: true, subtree: true, characterData: true }); tpFix(); }

  /* ── 명령 보내기 ── */
  function sendCmd(m) {
    m.v = "1"; m.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); m.t = String(Math.floor(Date.now() / 1000));
    var s = F.map(function (f) { return m[f] == null ? "" : String(m[f]); }).join("|");
    return Promise.all([topics(), hmac(KEY, s)]).then(function (a) {
      m.sig = a[1]; return fetch("https://ntfy.sh/" + a[0][0], { method: "POST", body: JSON.stringify(m) });
    }).then(function (r) { if (!r.ok) throw new Error("통로 " + r.status); });
  }
  function listen() {
    if (es || !KEY || !window.EventSource) return;
    topics().then(function (t) {
      es = new EventSource("https://ntfy.sh/" + t[1] + "/sse?since=10m");
      es.onmessage = function (e) {
        try { var o = JSON.parse(JSON.parse(e.data).message || "{}"); } catch (x) { return; }
        if (o.type === "state") { ST = o; } else if (o.type === "ev") { EV = EV.concat([o.msg]).slice(-30); L.set("saev", EV); }
        fabTxt(); if (open_) body();
      };
      setTimeout(function () { sendCmd({ cmd: "ping" }).catch(function () {}); }, 800);
    });
  }

  /* ── 화면 ── */
  var root = document.createElement("div"); root.id = "saf"; var open_ = false;
  function fabTxt() { if (!open_) root.innerHTML = '<button class="fab">⚡반자동<small>' + esc(SYM || "종목?") + "</small></button>"; }
  function f4(v) { return v >= 1 ? v.toFixed(2) : v.toFixed(4); }
  function calc() {
    var px = parseFloat($("#sapx").value), sp = parseFloat($("#sast").value), r1 = parseFloat($("#sar1").value), r2 = parseFloat($("#sar2").value), fx = ST.fx || 1400, o = $("#saca"), g = $("#sago");
    if (!(px > 0 && sp > 0 && sp < px)) { o.innerHTML = '<span class="w">매수가와 손절가(매수가보다 낮게)를 넣어 주세요</span>'; g.disabled = true; return; }
    var R = px - sp, w = R / px, q = Math.floor(RISK / (R * fx)), qc = Math.floor(CAP / (px * fx)), cap = q > qc; q = Math.min(q, qc);
    if (w < 0.01 || w > 0.5) { o.innerHTML = '<span class="w">손절폭 ' + (w * 100).toFixed(1) + "% · 1~50%만 돼요</span>"; g.disabled = true; return; }
    if (q < 1) { o.innerHTML = '<span class="w">1주가 상한 3만원보다 비싸요</span>'; g.disabled = true; return; }
    o.innerHTML = "수량 <b>" + q + "주</b> · 약 <b>" + Math.round(q * px * fx).toLocaleString() + "원</b>" + (cap ? ' <span class="w">(3만원 상한에 맞춤)</span>' : "") +
      "<br>손절 −" + (w * 100).toFixed(1) + "% · 잃는 돈 약 <b>" + Math.round(q * R * fx).toLocaleString() + "원</b> (호가가 비면 더)" +
      "<br>익절1 $" + f4(px + R * r1) + " (+" + (w * r1 * 100).toFixed(0) + "%) 절반 · 익절2 $" + f4(px + R * r2) + " (+" + (w * r2 * 100).toFixed(0) + "%) 나머지" +
      '<br><span class="hi">봇이 지금가·환율로 다시 계산 · 3분 안 안 사지면 취소</span>';
    g.disabled = false;
  }
  function body() {
    var pn = $("#saf .pn"); if (!pn) return;
    var md = ST.mode === "real" ? '<span class="md real">실전</span>' : ST.mode === "paper" ? '<span class="md paper">가상</span>' : ST.mode === "off" ? '<span class="md">꺼짐</span>' : '<span class="md">봇 응답 대기</span>';
    var ps = (ST.pos || []).map(function (p) {
      var st = { buy: "매수 대기", hold: "보유", exit: "파는 중" }[p.st] || p.st;
      return '<div class="ps"><b>' + esc(p.s) + "</b> · " + st + " · " + (p.st === "buy" ? p.qty + "주 $" + p.px : (p.left || 0) + "주 평균 $" + (p.avg ? f4(p.avg) : "?")) +
        " · 손절 $" + p.stop + " · 목표 $" + p.tp1 + "/$" + p.tp2 + (p.last ? " · 지금 $" + p.last : "") +
        '<div class="r2" style="margin-top:6px">' + (p.st === "buy" ? '<button class="sb" data-c="cancel" data-s="' + esc(p.s) + '">매수 취소</button>' : '<button class="sb" data-c="sellall" data-s="' + esc(p.s) + '" style="border-color:#FF6B6B;color:#FF6B6B">전량 매도</button>') + "</div></div>";
    }).join("");
    var keyBox = KEY ? "" : '<div class="calc"><b>처음 한 번 · 기기 등록</b><br>텔레그램 봇에 <b>반자동 등록</b>을 보내면 코드가 와요. 여기에 붙여 넣으세요.<input id="sakey" placeholder="32자리 코드" autocomplete="off"><button class="sb" id="sakok" style="width:100%;margin-top:6px">등록</button></div>';
    pn.innerHTML = '<div class="hd"><b>⚡ 반자동</b>' + md + '<button class="x">닫기</button></div>' + keyBox +
      '<div class="r2"><div><label>종목</label><input id="sasy" value="' + esc(SYM) + '" autocapitalize="characters"></div><div><label>잃어도 되는 돈</label><input value="1,000원" disabled></div></div>' +
      '<div class="r2"><div><label>매수가 $ (지정가)</label><input id="sapx" inputmode="decimal"></div><div><label>손절가 $</label><input id="sast" inputmode="decimal"></div></div>' +
      '<div class="r2"><div><label>익절1 (손절폭 ×)</label><select id="sar1"><option>1.5</option><option selected>2</option><option>3</option></select></div><div><label>익절2 (손절폭 ×)</label><select id="sar2"><option>2</option><option selected>3</option><option>4</option><option>5</option></select></div></div>' +
      '<div class="hi" id="sakk"></div><div class="calc" id="saca"></div><button class="go" id="sago" disabled>사기 (패턴 확인)</button><div class="pat"></div>' +
      (ps ? '<div style="margin-top:10px"><b>진행 중</b>' + ps + "</div>" : "") +
      '<div class="ev">' + (EV.length ? EV.slice(-8).reverse().map(esc).join("<br>") : "기록 없음") + "</div>";
    $(".x", pn).onclick = function () { open_ = false; fabTxt(); };
    ["#sapx", "#sast", "#sar1", "#sar2"].forEach(function (k) { $(k).oninput = calc; $(k).onchange = calc; });
    $("#sasy").onchange = function () { SYM = this.value.trim().toUpperCase(); this.value = SYM; hint(); };
    if ($("#sakok")) $("#sakok").onclick = function () { var v = ($("#sakey").value || "").trim(); if (!/^[0-9a-f]{32}$/.test(v)) { alert("코드가 32자리가 아니에요"); return; } KEY = v; L.set("sakey", v); listen(); body(); };
    pn.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { var c = b.dataset.c, s = b.dataset.s;
      if (!confirm(s + (c === "cancel" ? " 매수 취소할까요?" : " 지금 매수1호가로 전량 매도할까요?"))) return;
      sendCmd({ cmd: c, s: s }).then(function () { EV = EV.concat(["→ " + s + " " + (c === "cancel" ? "취소" : "전량 매도") + " 보냄"]); body(); }).catch(function (e) { alert("못 보냄 · " + e.message); }); }; });
    $("#sago").onclick = function () {
      if (!KEY) { alert("먼저 기기 등록"); return; }
      var m = { cmd: "buy", s: ($("#sasy").value || "").trim().toUpperCase(), px: $("#sapx").value.trim(), stop: $("#sast").value.trim(), r1: $("#sar1").value, r2: $("#sar2").value, risk: String(RISK), cap: String(CAP), ttl: String(TTL) };
      if (!/^[A-Z.]{1,6}$/.test(m.s)) { alert("종목을 확인해 주세요"); return; }
      this.disabled = true;
      pattern(function (ok, why) {
        if (!ok) { $("#sago").disabled = false; if (why) alert(why); return; }
        sendCmd(m).then(function () { EV = EV.concat(["→ " + m.s + " $" + m.px + " 손절 $" + m.stop + " 보냄 · 봇 답 기다리는 중"]); L.set("saev", EV); body(); })
          .catch(function (e) { alert("못 보냄 · " + e.message); $("#sago").disabled = false; });
      });
    };
    hint(); calc();
  }
  function hint() {
    var s = ($("#sasy") || {}).value, h = $("#sakk"); if (!s || !h) return;
    fetch("__radar.json?_=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
      var k = (j.kk || {})[s]; if (!k) { h.textContent = "호가 정보 없음 · 가격을 직접 넣어 주세요"; return; }
      var age = Math.round(Date.now() / 1000 - k.t);
      h.innerHTML = (k.mkt === "kakao" ? "한투 데이장" : "미국") + " 호가 매수 $" + k.bid + " / 매도 $" + k.ask + " · 체결 $" + k.px + " · " + age + "초 전";
      if (!$("#sapx").value && k.bid && age < 120) { $("#sapx").value = k.bid; calc(); }
    }).catch(function () { h.textContent = "호가 정보 못 받음 · 가격을 직접 넣어 주세요"; });
  }
  root.addEventListener("click", function (e) {
    if (e.target.closest(".fab")) { if (!SYM) SYM = inView() || ""; open_ = true; root.innerHTML = '<div class="pn"></div>'; body(); listen(); }
  });
  function boot() { lockScreen(); document.body.appendChild(root); fabTxt(); topBtn(); listen();
    new MutationObserver(function () { if (!document.body.contains(root)) document.body.appendChild(root); topBtn(); }).observe(document.body, { childList: true, subtree: false }); setInterval(function () { topBtn(); tpWatch(); }, 1500); }
  if (document.body) boot(); else document.addEventListener("DOMContentLoaded", boot);
})();
