/* BiX 반자동 플로팅 창 + 상단 훈련 버튼 · v1 (엑스 12/18)
   버터 12/18 12:22 "반자동버튼 넣어 · 손절 천원이니 매수갯수는 자동" · 12:26 "트레이닝은 상단 별도버튼, 반자동은 플로팅 창 · 내가 보는 페이지 따라오도록"
   버터 결정 12:24: 1건 상한 3만원 · 익절 손절폭 ×2·×3 절반씩 · 손절 매수1호가 지정가 · 가상 1일 → 허락 → 실전
   엑스 결정: 주문마다 패턴 다시 그리기 · 서명(HMAC) 명령만 봇으로 · 한투 키는 공폰에만 · 이 파일은 주문을 직접 내지 않음 */
(function () {
  "use strict";
  if (window.__bixSA) return; window.__bixSA = 1;
  var L = { get: function (k, d) { try { var v = localStorage.getItem("bx:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
            set: function (k, v) { try { localStorage.setItem("bx:" + k, JSON.stringify(v)); } catch (e) {} } };
  var RISK = L.get("risk", 1000), CAP = L.get("cap", 30000), TTL = 180;  /* 12/20 버터: 1회 투자금·손절 한도 고르기 (둘 다 지킴: 적은 쪽 수량) */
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
    "#saf .fab{width:58px;height:58px;border-radius:50%;border:0;background:#F5C451;color:#0B1628;font-weight:900;font-size:20px;white-space:nowrap;padding:0;letter-spacing:-.5px;opacity:.92;box-shadow:0 3px 12px rgba(0,0,0,.5);line-height:1.1}" +
    "#saf .fab small{display:block;font-size:10px;font-weight:700}" +
    "#saf .pn{position:fixed;left:4px;right:4px;top:0;bottom:auto;max-height:60vh;overflow:auto;padding:6px 8px!important;border-radius:0 0 14px 14px!important;background:#102038;border:1px solid #F5C451;border-radius:16px;padding:12px;box-shadow:0 6px 24px rgba(0,0,0,.6)}" +
    "#saf .hd{display:flex;align-items:center;gap:6px;margin-bottom:4px}#saf .hd b{font-size:14px}#saf .hd .x{padding:3px 10px!important;font-size:12px}#saf .md{font-size:11px!important}#saf .r3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}#saf .tys{display:flex;gap:5px;margin:2px 0 4px}#saf .tys button{flex:1;background:#16243C;border:1px solid #26385A;color:#E8EEF8;border-radius:10px;padding:5px 0;font-size:13px;font-weight:800}#saf .tys button.on{background:#F5C451;color:#0B1628;border-color:#F5C451}#saf .pn.tr{border-color:#6CB6FF}#saf .pss{margin-top:6px;font-size:12.5px}#saf .ps .sb{padding:2px 8px;font-size:12px;margin-left:4px}#saf .hd .x{margin-left:auto;background:#1A2D4A;border:0;color:#fff;border-radius:10px;padding:5px 11px}" +
    "#saf .md{font-size:12px;border-radius:10px;padding:1px 8px;border:1px solid #7F8DA6;color:#A9B5C9}#saf .md.real{border-color:#FF6B6B;color:#FF6B6B}#saf .md.paper{border-color:#6CB6FF;color:#6CB6FF}" +
    "#saf label{display:block;font-size:10.5px;color:#A9B5C9;margin:2px 0 0}#saf input,#saf select{width:100%;box-sizing:border-box;background:#1A2D4A;border:1px solid #24344F;color:#fff;border-radius:8px;padding:4px 6px;font-size:14px}#saf .tys button{padding:3px 0!important;font-size:12px!important}#saf .hi{font-size:11px!important}" +
    "#saf .r2{display:grid;grid-template-columns:1fr 1fr;gap:8px}#saf .r3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}" +
    "#saf .calc{background:#0B1628;border-radius:8px;padding:4px 7px;margin-top:4px;font-size:11.5px;line-height:1.35;color:#C9D3E3}#saf .calc b{color:#fff}#saf .calc .w{color:#F5C451}" +
    "#saf .go{width:100%;margin-top:4px;border:0;border-radius:10px;padding:7px;font-size:14px;font-weight:800;background:#FF4D4F;color:#fff}#saf .go:disabled{opacity:.35}" +
    "#saf .sb{background:#1A2D4A;border:1px solid #24344F;color:#fff;border-radius:10px;padding:7px 10px;font-size:13px}" +
    "#saf .ps{border-top:1px solid #24344F;padding:8px 0}#saf .ev{font-size:12px;color:#A9B5C9;border-top:1px solid #24344F;margin-top:8px;padding-top:6px;max-height:120px;overflow:auto}" +
    "#saf .hi{color:#7F8DA6;font-size:12px}#saf canvas{display:block;margin:8px auto;width:210px;height:210px;background:#0B1628;border-radius:16px;touch-action:none}" +
    ".row .det>svg,.row .det>svg+.sub{display:none!important}" + /* 13:36 버터 "이 그래프가 중간에 떠 없애": 상세 열면 나오던 예전 선 그래프(노란 점) 숨김 · 아래 1분봉 차트는 그대로 */
    "#bixtr,#bixsr{text-decoration:none;white-space:nowrap;flex:none}#bixtr{margin-left:6px}#bixsr{margin-left:6px}" +
    "#bxtt{display:flex;align-items:center;gap:6px;font-size:12.5px;color:#C9D3E3;padding:4px 10px;background:#0E1A2E;border-bottom:1px solid #24344F;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#bxtt b{color:#F5C451}#bxtt .d{color:#F5C451}#bxtt .tx{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}#bxtt .inb{flex:none;border:1px solid #26385A;background:#16243C;color:#E8EEF8!important;border-radius:14px;padding:2px 8px;font-size:12px;font-weight:700;text-decoration:none;margin-left:4px}#bxtt .q{flex:none;width:20px;height:20px;border-radius:50%;background:#1A2D4A;border:1px solid #6CB6FF;color:#6CB6FF;font-weight:900;text-align:center;line-height:18px;font-size:12px}" +
    ".bxpop{position:fixed;inset:0;z-index:2147483200;background:rgba(0,0,0,.55);display:flex;align-items:flex-end}.bxpop .in{background:#102038;width:100%;border-radius:16px 16px 0 0;padding:14px 16px 22px;color:#fff;font:14px/1.5 -apple-system,'Noto Sans KR',Roboto,sans-serif}.bxpop ul{margin:8px 0;padding-left:18px}.bxpop li{margin:3px 0}.bxpop .hi{color:#A9B5C9;font-size:12px}.bxpop .sb{width:100%;margin-top:10px;background:#1A2D4A;border:1px solid #24344F;color:#fff;border-radius:10px;padding:9px}" +
    ".bxwhy{font-size:12.5px;color:#C9D3E3;background:#0E1A2E;border-radius:10px;padding:7px 9px;margin:6px 0}.bxwhy b{color:#F5C451}.bxwhy .bxnw{margin-top:4px;color:#A9B5C9}.bxwhy .bxnw div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#xtp .xth-r[data-bxs]{cursor:pointer}" +
    ".bxa{background:#102038;border:1px solid #F5C451;border-radius:14px;padding:10px 12px;margin:8px 0;color:#fff;font-size:14px}.bxa .r{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #24344F}.bxa .r .v{margin-left:auto;color:#C9D3E3;font-size:13px}.bxa .q{width:22px;height:22px;border-radius:50%;border:1px solid #6CB6FF;color:#6CB6FF;text-align:center;line-height:20px;font-size:12px;flex:none}.bxa .mdr{color:#FF6B6B}.bxa .mdp{color:#6CB6FF}.bxa .mdo{color:#7F8DA6}.bxa .p{padding:6px 0;font-size:13px}.bxa .p .sb{background:#1A2D4A;border:1px solid #FF6B6B;color:#FF6B6B;border-radius:8px;padding:3px 8px;margin-left:6px;font-size:12px}.bxa .hi{color:#7F8DA6;font-size:12px;margin-top:4px}" +
    "body.bx-fs #bixtr,body.bx-fs #bixsr{display:none!important}body.bx-fs #saf{right:auto;left:8px;bottom:8px}body.bx-fs #saf .fab{width:40px;height:40px;font-size:0}body.bx-fs #saf .fab:before{content:'⚡';font-size:18px}body.bx-fs #saf .fab small{display:none}" +
    ".bx-z{background:#F5C451;color:#0B1628;border:0;border-radius:6px;font-size:11px;font-weight:900;padding:0 5px;margin-left:4px;line-height:1.5;vertical-align:middle}.bx-tk{cursor:copy}#bxtt .bx-tz{background:#F5C451;color:#0B1628!important;border-color:#F5C451}" +
    ".xlc .bx-au,.xlc .bx-in,.xlc .bx-zz{color:#F5C451!important;border-color:#F5C451!important}.xlc .bx-au.on{background:#F5C451!important;color:#0B1628!important}" +
    "#bxan{position:fixed;inset:0;z-index:2147483300;background:#0B1628;color:#fff;font:14px/1.45 -apple-system,'Noto Sans KR',Roboto,sans-serif;display:flex;flex-direction:column}#bxan .hd{display:flex;align-items:center;gap:8px;padding:10px}#bxan .hd .x{margin-left:auto;background:#1A2D4A;border:0;color:#fff;border-radius:10px;padding:6px 12px}#bxan .iv button{background:#16243C;border:1px solid #24344F;color:#A9B5C9;border-radius:14px;padding:4px 10px;margin-right:4px}#bxan .iv button.on{background:#fff;color:#0B1628}#bxan canvas{width:100%;display:block}#bxan .sm{padding:8px 12px;font-size:13px}#bxan .hi{padding:0 12px 12px;color:#7F8DA6;font-size:11.5px}#bxan .ly{display:flex;gap:5px;overflow-x:auto;padding:3px 10px 6px}#bxan .ly button{flex:none;background:#16243C;border:1px solid #24344F;color:#7F8DA6;border-radius:12px;padding:3px 9px;font-size:12px;line-height:1.4}#bxan .vd{font-size:14px;margin-bottom:2px}#bxan details{margin-top:4px;color:#A9B5C9}#bxan summary{color:#6CB6FF}#bxan .ly button.on{border-color:#F5C451;color:#F5C451}#bxan .sm{max-height:34vh;overflow:auto;line-height:1.5}" +
    /* 14:58 버터 "줄이 너무 많아": 시간 칸·그래프 칸 좁히고 글씨 줄임 */
    "main#main .row{grid-template-columns:40px minmax(0,1fr) auto!important;gap:6px!important;padding:8px 8px!important}main#main .row>.t{font-size:12.5px!important;line-height:1.25}main#main .row>.t small{font-size:10px!important}" +
    "main#main .row>div:nth-child(2){font-size:12.5px!important;line-height:1.35!important}main#main .row>div:nth-child(2) *{line-height:1.35}main#main .row .nm{font-size:15.5px!important}" +
    "main#main .row .r svg,main#main .row .r canvas{max-width:72px!important}main#main .row .r .badge{font-size:12.5px!important;padding:1px 5px!important}main#main .row .r .sub{font-size:10.5px!important}" +
    ".bx-kk{position:absolute;right:62px;top:8px;z-index:3;background:rgba(11,22,40,.88);border:1px solid #3DDC97;color:#3DDC97;border-radius:8px;padding:1px 6px;font-size:10.5px;font-weight:800;pointer-events:none}.bx-kk i{font-style:normal;color:#A9B5C9;font-weight:400}" +
    /* 20:00 버터 손글씨 "여백 낭비": 알림 기록·정렬·🔍 한 줄 · 아래 탭 낮게 */
    "header{display:flex!important;flex-wrap:wrap;align-items:center;column-gap:6px}header>h1,header>#lead,header>#bxtt{flex:0 0 100%}header>#tabs,header>#sorts{flex:none!important;padding:2px 0!important;margin:0!important;overflow:visible!important}header>#tabs .xh-tab{padding:3px 10px!important;font-size:12.5px!important}" +
    "header .xsort{font-size:12.5px!important;gap:4px!important}header .xsort select{padding:3px 22px 3px 8px!important;font-size:13px!important;min-height:0!important;height:auto!important}#sorts .bx-sr{flex:none;border:1px solid #26385A;background:#16243C;color:#E8EEF8;border-radius:14px;padding:3px 9px;font-size:12.5px;font-weight:700;margin-left:4px}" +
    "header>#lead{margin:2px 0 0!important}nav#nav button{padding:7px 0!important;font-size:12px!important;white-space:nowrap;letter-spacing:-.3px}nav#nav{padding-bottom:0!important}main#main{padding-bottom:52px!important}" +
    "nav#nav .bx-trn{color:#F5C451!important}" +
    ".xnml{flex-wrap:wrap!important;row-gap:2px}.xnml>.xsec{flex:none!important;max-width:none!important;font-size:10px!important}.row .xgrd{font-size:11px}" +
    "#bixtr.fx{position:fixed;top:6px;right:96px;z-index:2147483000}#bixtr.fx,#bixsr.fx{background:#16243C;color:#E8EEF8;border:1px solid #26385A;border-radius:18px;padding:6px 12px;font-size:14px;font-weight:700}#bixsr.fx{position:fixed;top:6px;right:10px;z-index:2147483000}" +
    "#bxs{position:fixed;inset:0;z-index:2147483100;background:#0B1628;color:#fff;display:flex;flex-direction:column;font:15px/1.45 -apple-system,'Noto Sans KR',Roboto,sans-serif}#bxs .top{display:flex;gap:8px;padding:10px;border-bottom:1px solid #24344F}#bxs input{flex:1;min-width:0;background:#1A2D4A;border:1px solid #24344F;color:#fff;border-radius:12px;padding:10px 12px;font-size:16px}#bxs .cl{background:#1A2D4A;border:0;color:#fff;border-radius:12px;padding:0 14px}#bxs .chips{display:flex;gap:6px;overflow-x:auto;padding:8px 10px}#bxs .chips button{flex:none;border:1px solid #24344F;background:#102038;color:#A9B5C9;border-radius:16px;padding:5px 11px;font-size:13px}#bxs .chips button.on{background:#fff;color:#0B1628}#bxs .cnt{padding:2px 12px;color:#7F8DA6;font-size:12px}#bxs .ls{flex:1;overflow:auto;padding:0 10px 30px}#bxs .it{border-bottom:1px solid #24344F;padding:9px 2px}#bxs .it b{font-size:16px}#bxs .it .n{color:#C9D3E3;font-size:13px}#bxs .it .m{color:#7F8DA6;font-size:12px}#bxs .it .tg{display:inline-block;font-size:11px;border:1px solid #24344F;border-radius:8px;padding:0 6px;margin:2px 3px 0 0;color:#A9B5C9}#bxs .it{cursor:pointer}#bxs [hidden]{display:none}#bxs #bxsg{flex:none}#bxs #bxsg .sg{border-color:#F5C451;color:#E8EEF8;font-size:16px;font-weight:700;padding:8px 14px}#bxs #bxsg .sg b{color:#F5C451}#bxs .cnt .rx{float:right;border:0;background:none;color:#A9B5C9;font-size:12px;padding:4px 2px}#bxs .ac{display:flex;gap:6px;margin-top:6px}#bxs .ac button{background:#1A2D4A;border:1px solid #24344F;color:#fff;border-radius:10px;padding:6px 10px;font-size:13px}#bxs .ac .y{border-color:#F5C451;color:#F5C451}";
  /* BiX 베타 화면에서는 차트 도구(지표·자동 선·VWAP·RSI)만 씀. 메인의 모양과 단추는 안 넣음 (아이 12/23) */
  var BETA = /\/bix2\/(index\.html)?$/.test(location.pathname); if (BETA) css = (css.match(/[^{}]+\{[^{}]*\}/g) || []).filter(function (r) { return /^\s*(\.xlc|\.bx-kk|\.bxpop)/.test(r); }).join("");
  var stl = document.createElement("style"); stl.textContent = css; document.head.appendChild(stl);

  /* ── 상단 훈련 버튼 (레이더 화면에서만) ── */
  /* ── 상단 버튼: 연구실 칩과 같은 모양으로, 그 옆에 (버터 13:56 "디자인 통일" · 13:55 "트레이닝으로") ── */
  /* 15:02 캡처: 버튼이 시간표 줄을 가림 → "항상 받기"·"시험 알림"과 같은 줄에 있는 연구실만 찾음 */
  function chipOf() { var bs = document.querySelectorAll("button, a"); for (var i = 0; i < bs.length && i < 400; i++) { var b = bs[i]; if (b.id && /^bix/.test(b.id)) continue; var t = b.textContent.trim();
      if (/연구실/.test(t) && t.length < 12 && b.parentNode && /항상 받기|시험 알림/.test(b.parentNode.textContent) && b.getBoundingClientRect().height > 0) return b; } return null; }
  function styleLike(el, ref) {
    var cs = getComputedStyle(ref); ["padding", "borderRadius", "fontSize", "fontWeight", "lineHeight", "background", "color", "border", "fontFamily", "margin"].forEach(function (p) { try { el.style[p] = cs[p]; } catch (e) {} });
    el.style.textDecoration = "none"; el.style.cursor = "pointer"; el.style.boxSizing = "border-box"; el.style.display = "inline-flex"; el.style.alignItems = "center"; el.style.whiteSpace = "nowrap"; el.style.flex = "none"; el.style.height = ref.offsetHeight + "px"; }
  /* 20:00 버터: 위 🎮 트레이닝 버튼 없앰(아래 노란 버튼과 헷갈림) → 맨 아래 탭 "트레이닝룸" · 🔍 검색은 정렬 줄 끝으로 */
  function topBtn() {
    if (document.getElementById("bxhead")) return;
    ["#bixtr", "#bixsr"].forEach(function (k) { var e = $(k); if (e) e.remove(); });
    var so = document.getElementById("sorts"); if (so && !so.querySelector(".bx-sr")) { var q = document.createElement("button"); q.type = "button"; q.className = "bx-sr"; q.textContent = "🔍 검색"; q.addEventListener("click", function (e) { e.stopPropagation(); search(); }); so.appendChild(q); }
    var nv = document.getElementById("nav"); if (nv && !nv.querySelector(".bx-trn")) { var t = document.createElement("button"); t.className = "bx-trn"; t.textContent = "트레이닝룸"; t.addEventListener("click", function (e) { e.stopPropagation(); location.href = "bix.html"; }); nv.appendChild(t); }
  }


  function ttZ() { var o = document.querySelector("#bxtt .bx-tz"); if (o) o.remove(); return; /* 19:25 버터 "맨 위 오른쪽 번개 삭제" */ var tt = $("#bxtt"); if (!tt) return; var z = tt.querySelector(".bx-tz"); if (!z) { z = document.createElement("a"); z.href = "#"; z.className = "inb bx-tz"; z.textContent = "⚡";
      z.onclick = function (e) { e.preventDefault(); openSA(SYM || inView() || ""); }; } if (tt.lastChild !== z) tt.appendChild(z); }
  /* ── 맨 위 시간표 한 줄 + ? (버터 13:51) · 모든 화면 ── */
  var SL = [[700, 930, "① 복기·고르기", "후보 10개 · 그래프 유형 붙이기", 930, "어제 알림·마쯔가 매매 복기 · 1주 최저 근처·거래 마른 종목 고르기 · 이미 오른 종목은 빼기"],
    [930, 1000, "② 준비", "3~5개로 줄이고 유형·가격 정하기", 955, "종목마다 유형(바닥·투매·5🧡)과 바닥가 적기 · 09~10시는 장 없음 · 10시 개장 전 걸어 둘 가격만 정하기"],
    [1000, 1100, "③ 개장 관망", "지정가만 · 쫓지 않기", null, "급등은 쫓지 않기 · 정한 가격에 지정가만 · 10:00~10:10은 호가 비고 가격 튐 · 손절가 먼저 확인"],
    [1100, 1330, "④ 줍기", "바닥·투매 두 번째 바닥만", 1330, "쫓지 않기 · 지정가만 · 1분 거래대금 ≥ 내 금액×10 · 손절 = 바닥 −3% · 13:30 넘으면 새로 안 사기"],
    [1330, 1630, "⑤ 팔기 집중", "알림 뜨면 1~3분 안 나눠 팔기", 1630, "만두·엑스 알림 = 사람 몰리는 때 = 팔 때 · 알림 뒤 새로 사지 않기 · ⅓씩 나눠 · 매수1호가에 바로"],
    [1630, 1800, "⑥ 정리·트레이닝", "남은 것 정리 · 트레이닝 1시간", 1750, "평단 아래 종목은 데이장 안에 정리 · 뉴스 좋은 것만 프리로 · 트레이닝 기록 보기"],
    [1800, 1820, "⑦ 프리 개장", "평단 아래면 정리", null, "18:00~18:20은 가격 튐 · 투매는 두 번째 바닥만 · 쫓지 않기"],
    [1820, 2130, "⑧ 프리 팔기", "오를 때 ⅓씩", 2130, "오를 때 나눠 팔기 · 프리장은 오래 들수록 떨어지는 경향 · 새로 사면 작게"],
    [2130, 2230, "⑨ 관망", "전환 후보 2~3개만", 2230, "본장 넘어갈 후보만 고르기 · 새로 사지 않기"],
    [2230, 2340, "⑩ 전환 구간", "22:30~23:30 줍기 · 23:30~23:40 팔기 (가설)", 2340, "아직 검증 안 된 방법 · 금액 작게 · 23:40까지 다 팔기"],
    /* 버터 12/22 19:42 "늦게 자는건 상관없어" → 00:30에 끝내던 것을 타점 시간(00:00~04:30, 정리 05:50)에 맞춤 */
    [2340, 2400, "⑪ 본장 팔기", "전부터 든 것 팔기", 2400, "오를 때 나눠 팔기 · 00:00에 전부터 든 것은 모두 정리 · 새로 사지 않기"],
    [2400, 2830, "⑫ 타점만", "연습 신호만 보기", 2830, "새 밤에서 손해라 모의로만 봐요 · 없는 날은 없음"],
    [2830, 2950, "⑬ 팔기만", "새로 사지 않기", 2950, "들고 있는 것만 타점대로 팔기 · 05:50에 남은 것 모두 정리"]];
  /* 버터 12/22 19:43 "장별 특성도 간략히" · 숫자는 지난 27밤 1분봉(butter-team 연구/장별_특성.mjs). 크게 움직인 종목만 모은 자료라 방향(오른다·내린다)은 안 적음 */
  /* 버터 12/23 01:26 "이 내용들 시간표에 요약해서 넣어줘. 물음표에는 각 장 특성을 분석하고 팁을 넣어" · 꽂음 숫자: butter-team 연구/시간표칸_급락.py, 본장_급락_시간대.mjs, 데이장_급락_시간대.py */
  /* 버터 12/23 "기회와 위험 박스로 나누고 각 장마다 표시 최근 한달간 경향 계산 넣고" → [이름, 특성, 경향 제목, 경향, 기회, 위험] · 숫자: 연구/한달_경향.py, 반등과_저가.mjs, 저가매집.mjs, 빅스2_전략/README.md */
  var ZT = { 700: ["애프터 06:00~10:00", "장이 끝난 뒤라 뒤로 갈수록 조용해져요. 급하게 꽂는 건 절반이 06:00~07:00에 나와요.",
      "최근 한 달 (11/23~12/21, 20일)", ["보통 종목은 처음 값과 끝 값이 거의 같았어요(0.0%). 최근 1주는 −0.3%예요", "10% 넘게 오른 적 있는 종목 11%, 10% 넘게 빠진 적 있는 종목 8%", "꽂음 하루 26번. 12월 첫 주 34번에서 최근 1주 22번으로 줄었어요"],
      ["꽂은 뒤 30분 안에 열에 여섯은 5% 넘게 반등했어요. 06:00~08:00이 더 잘 나왔어요", "값은 08:00~10:00이 하루 중 가장 쌌어요(7일 기록). 다만 이때 모아서 24시간 안에 +10%에 파는 건 평균 −2%였어요"],
      ["06시 뒤 주문은 증권사에 연장 신청을 해야 돼요", "꽂은 자리에서 사서 장 끝까지 들면 본전쯤이라, 비용을 빼면 손해예요"]],
    1000: ["데이장 10:00~18:00", "거래가 아주 얇고, 로빈후드와 한투 가격이 달라요. 꽂는 건 10:00~13:00에 절반이 나오고, 13:00~15:00에 조용했다가 15:00부터 다시 늘어요.",
      "최근 7일치만 (12/03~12/11) · 한 달 자료가 아직 없어요", ["보통 종목은 거의 안 움직였어요(0.0%)", "10% 넘게 오른 적 있는 종목 19%, 10% 넘게 빠진 적 있는 종목 12%", "꽂음 하루 19번. 꽂은 뒤 18:00에 올라 있던 건 앞 3일 54%에서 뒤 4일 28%로 나빠졌어요"],
      ["꽂은 뒤 30분 안에 셋 중 둘은 5% 넘게, 절반은 10% 넘게 반등했어요. 들고 있다면 그때가 팔 기회예요", "그날 평균보다 2~3% 비싼 때예요. 모으기보다 팔기에 나았어요", "꽂은 자리 중에는 16:30~18:00이 가장 나았어요. +15%에 팔면 평균 +2.0%였는데, 31번뿐이라 아직 지켜보는 중이에요"],
      ["한투 가격만 보고 지정가로만 주문해요", "10:00~12:00와 15:00~16:00에 꽂은 건 63번 중 14번만 18:00에 올라 있었어요", "몇 주만 팔려도 값이 뚝 떨어져요. 거래대금을 먼저 봐요"]],
    1800: ["프리장 18:00~23:30", "거래가 뜸해요. 18:20~21:30에는 5분에 한 번꼴이었어요. 꽂는 건 18:00~18:20에 가장 몰려요.",
      "최근 한 달 (11/23~12/22, 21일)", ["보통 종목은 −0.5%. 21일 중 14일이 내리는 쪽이었어요. 최근 1주는 −0.2%로 덜 빠졌어요", "10% 넘게 오른 적 있는 종목 15%, 10% 넘게 빠진 적 있는 종목 14%. 오른 쪽은 11월 말 20%에서 최근 1주 13%로 줄었어요", "꽂음 하루 53번. 12월 첫 주 66번에서 최근 1주 44번으로 줄었어요"],
      ["크게 오른 종목 셋 중 하나는 그날 최고가가 프리장에서 나왔어요. 들고 있다면 오를 때 나눠 팔아요", "꽂은 뒤 30분 안에 절반 넘게(56%) 5% 넘는 반등이 나왔어요", "꽂은 자리는 21:30 뒤가 나았어요. 55%가 23:30에 올라 있었어요"],
      ["18:00~21:30에 꽂은 걸 사면 셋 중 하나만 23:30에 올라 있었어요", "이미 20% 넘게 오른 걸 따라 사면 손해가 컸어요"]],
    2340: ["본장 23:30~06:00", "거래가 가장 많아요. 23:30~23:40은 1분에 2.2%씩 출렁이고(18:20~21:30의 8배), 00:00~00:30은 1.1%, 00:30~04:30은 0.6%로 가라앉아요. 꽂는 건 절반이 23:30~01:00에 나와요.",
      "최근 한 달 (11/23~12/21, 20일)", ["보통 종목은 −0.4%. 20일 중 11일이 내리는 쪽이었어요. 12/08~12/14가 −1.6%로 가장 나빴고, 최근 1주는 0.0%로 돌아왔어요", "10% 넘게 오른 적 있는 종목 23%, 10% 넘게 빠진 적 있는 종목 20%. 네 장 중 가장 크게 움직여요", "꽂음 하룻밤 94번. 11월 말 77번에서 최근 1주 94번으로 늘었어요"],
      ["만든 밤에서 가장 나았던 자리: 30% 넘게 오른 종목이 고점에서 30% 넘게 눌린 뒤, 바닥을 지키다 고개 들 때예요. 00:00~04:30에 만든 27밤 102번 중 58% 이김, 평균 +6.4% · 새 사흘 밤 10번 중 30%, 평균 −4.4%. 그래서 모의로만 봐요", "꽂은 뒤 30분 안에 열에 여섯은 5% 넘게 반등했어요", "저가 매집은 01:00~04:30이 데이·프리보다 나았어요(7일 기록). 고점에서 30% 넘게 빠진 종목 넷 중 셋이 24시간 안에 +10%를 찍었어요. 하지만 못 오른 하나가 크게 빠져서, +10%에 팔아도 평균은 본전이었어요"],
      ["23:30~00:00에 꽂은 건 30분 안에 보통 9% 더 빠졌어요. 사지 않고 팔기만 해요", "꽂았다고 바로 사지 말고 00:00부터 연습 신호만 봐요", "04:30부터는 거래가 줄어 새로 안 사고, 05:50에 꼭 정리해요"]] };
  /* 칸마다 한 줄: 꽂은 횟수 · 30분 안에 5% 넘게 반등한 비율 · 꽂은 자리에서 사서 그 장이 끝날 때(본장은 05:50) 올라 있던 횟수 */
  var PLG = { 700: "1시간에 5~8번 · 반등 58% · 끝까지 들면 반쯤 올랐어요", 930: "09:00~10:00에 하루 2번쯤이에요", 1000: "하루 4번 · 반등 71% · 끝까지 들면 28번 중 5번 올랐어요", 1100: "하루 6번 · 반등 61% · 끝까지 들면 44번 중 18번 올랐어요", 1330: "하루 5번 · 반등 74% · 끝까지 들면 34번 중 9번 올랐어요", 1630: "하루 4번 · 반등 68% · 끝까지 들면 31번 중 18번 올랐어요",
    1800: "20분에 6번 · 반등 57% · 끝까지 들면 126번 중 35번 올랐어요", 1820: "하루 25번 · 반등 55% · 끝까지 들면 셋 중 하나만 올랐어요", 2130: "하루 12번 · 반등 56% · 끝까지 들면 반쯤 올랐어요", 2230: "23:30 전 11번 · 반등 59% · 끝까지 들면 열에 여섯 / 23:30부터 10분에 9번 · 반등 66% · 끝까지 들면 열에 넷 올랐어요", 2340: "20분에 9번 · 반등 68% · 끝까지 들면 반쯤 올랐어요",
    2400: "하룻밤 53번 · 반등 66% · 끝까지 들면 반쯤 올랐어요", 2830: "하룻밤 8번 · 반등 67% · 05:50까지 들면 열에 여섯 올랐어요" };
  function kHM() { var d = new Date(Date.now() + 9 * 3600e3); return d.getUTCHours() * 100 + d.getUTCMinutes(); }
  function slotNow() { var h = kHM(); if (h < 700) h += 2400; for (var i = 0; i < SL.length; i++) if (h >= SL[i][0] && h < SL[i][1]) return SL[i]; return null; }
  function minsTo(to) { var h = kHM(); if (h < 700) h += 2400; return (Math.floor(to / 100) * 60 + to % 100) - (Math.floor(h / 100) * 60 + h % 100); }
  function hm4(v) { v = v % 2400; return String(Math.floor(v / 100)).padStart(2, "0") + ":" + String(v % 100).padStart(2, "0"); }
  function ttBar() {
    var host = document.querySelector("#bxhead") || document.querySelector("header"); if (!host) return;
    var b = $("#bxtt"); if (!b) { b = document.createElement("div"); b.id = "bxtt"; b.innerHTML = '<span class="tx"></span><span class="q">?</span>'; host.insertBefore(b, host.firstChild);
      b.addEventListener("click", function (e) { if (!e.target.closest("a,button")) ttHelp(); }); }
    else if (b.parentNode !== host || host.firstChild !== b) host.insertBefore(b, host.firstChild);
    var s = slotNow(), m = s && s[4] ? minsTo(s[4]) : null;
    var h = s ? '<b>' + s[2] + '</b> · ' + s[3] + (m != null && m >= 0 ? ' · <span class="d">' + hm4(s[4]) + "까지 " + m + "분</span>" : "") : "<b>쉬는 시간</b> · 07:00 복기부터";
    var tx = b.querySelector(".tx"); if (tx && tx.__h !== h) { tx.innerHTML = h; tx.__h = h; }
    ttZ();
  }
  function ttHelp() {
    /* 버터 12/22 19:33 "물음표 누르면 풀시간표 다 나오게": 지금 칸 하나 → 하루 전체. 지금 칸은 노랗게, 열면 그 자리가 보임 */
    var s = slotNow(), ov = document.createElement("div"); ov.className = "bxpop"; var st = "padding:9px 10px;margin:0 -10px;border-bottom:1px solid #24344F;border-left:4px solid ";
    ov.innerHTML = '<div class="in bxtt-all" style="max-height:84%;box-sizing:border-box;display:flex;flex-direction:column;padding-bottom:12px"><b style="font-size:16px">하루 시간표</b><div class="hi">공통: 지정가만 · 알림 뒤 새로 사지 않기 · 손절 먼저 · 하루 계획 밖 종목 금지</div><div class="bxls" style="overflow-y:auto;overscroll-behavior:contain;margin-top:8px;padding:0 10px;position:relative">' +
      SL.concat([[2950, 3100, "쉬는 시간", "매매 안 함", null, "07:00 복기부터 다시"]]).map(function (r) { var on = s ? r === s : r[0] === 2950, z = ZT[r[0]]; return (z ? '<div class="bxzt" style="margin:12px 0 4px;padding:9px 11px;border-radius:10px;background:#16243C;font-size:13px;color:#C9D3E3"><b style="display:block;font-size:14px;color:#6CB6FF">' + z[0] + "</b>" + esc(z[1]) + '<div class="bxtip">' + [["📊 " + z[2], "#C9D3E3", "#101B2E", "#2B3D5E", z[3], "bxtr"], ["💰 기회", "#FF8A8C", "#2C1A26", "#7A3A48", z[4], "bxgo"], ["⚠️ 위험", "#7DB8FF", "#12253F", "#2F5C96", z[5], "bxno"]].map(function (g) { return '<div class="' + g[5] + '" style="margin-top:8px;padding:8px 10px;border-radius:9px;background:' + g[2] + ";border:1px solid " + g[3] + '"><b style="color:' + g[1] + '">' + esc(g[0]) + '</b><ul style="margin:3px 0 0;padding-left:16px">' + g[4].map(function (t) { return '<li style="margin:3px 0">' + esc(t) + "</li>"; }).join("") + "</ul></div>"; }).join("") + "</div></div>" : "") + '<div class="bxsl' + (on ? " on" : "") + '" style="' + st + (on ? "#F5C451;background:#1E2C45" : "transparent") + '"><div style="color:' + (on ? "#F5C451" : "#A9B5C9") + ';font-size:13px">' + hm4(r[0]) + "~" + hm4(r[1]) + (on ? " · 지금" : "") + "</div><b>" + esc(r[2]) + "</b> · " + esc(r[3]) + '<div style="color:#C9D3E3;font-size:13px">' + esc(r[5]) + "</div>" + (PLG[r[0]] ? '<div class="bxpt" style="color:#8FB8F0;font-size:13px;margin-top:3px">📉 꽂음 ' + esc(PLG[r[0]]) + "</div>" : "") + "</div>"; }).join("") + '<div class="bxpn" style="color:#8A9AB3;font-size:12px;margin:12px 0 6px">📉 꽂음 = 30분 안에 고점에서 15% 넘게 빠진 것. 반등 = 그 뒤 30분 안에 한 번이라도 5% 넘게 오른 비율. 가장 높은 순간이라 그 값에 다 팔린다는 뜻은 아니에요. "끝까지"는 장 끝, 본장은 05:50이에요. 보통 종목 = 줄 세웠을 때 한가운데 종목. 팁의 평균은 비용을 뺀 값이고, 오른 횟수는 안 뺐어요. 자료: 한 달 경향은 많이 움직였던 864종목(야후), 본장 칸은 27밤(야후), 데이장은 7일(로빈후드)이에요. 한투 값과 다를 수 있고, 앞으로도 그렇다는 뜻은 아니에요.</div>' +
      '</div><button class="sb" style="flex:none">닫기</button></div>';
    ov.onclick = function (e) { if (e.target === ov || e.target.closest("button")) ov.remove(); }; document.body.appendChild(ov);
    var ls = ov.querySelector(".bxls"), on_ = ov.querySelector(".bxsl.on"); if (on_) ls.scrollTop = Math.max(0, on_.offsetTop - 60);
  }
  function popRules(title, lines) { var ov = document.createElement("div"); ov.className = "bxpop"; ov.innerHTML = '<div class="in"><b>' + esc(title) + '</b><ul>' + lines.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><button class="sb">닫기</button></div>';
    ov.onclick = function (e) { if (e.target === ov || e.target.closest("button")) ov.remove(); }; document.body.appendChild(ov); }
  window.bixRules = popRules;


  /* ── 아래 탭 "알림" → "메인" (버터 13:58) · index.html 줄은 그대로 두고 글자만 ── */
  function navFix() { var b = document.querySelector('nav button[data-v="alert"]'); if (b && b.textContent.trim() === "알림") b.textContent = "메인"; }

  /* ── 메인의 그 종목으로 가기 ── */
  function goMain(s) {
    var ov = $("#bxs"); if (ov) ov.remove();
    var nb = document.querySelector('nav button[data-v="alert"]'); if (nb) nb.click();
    var sel = document.getElementById("xsortSel"); if (sel && !/^o:/.test(sel.value) && sel.value !== "t:all") { sel.value = "t:all"; sel.dispatchEvent(new Event("change")); }
    (function go(n) { var r = document.querySelector('.row[data-s="' + s + '"]'); if (!r) { var D = window.__xD, no = D && D.items && !D.items.some(function (x) { return x.s === s; });   /* 버터 12/22 19:10: 알림이 없던 종목은 메인에 칸을 만들어 감 (index.html의 __xGuest). 그것도 안 되면 전처럼 지표 */
        if (window.__xGuest && (no && n > 0 || n >= 20) && window.__xGuest(s)) return setTimeout(function () { go(20); }, 50);
        if (n < 20) return setTimeout(function () { go(n + 1); }, 200); toast(s + " 종목을 못 열었어요"); return; }
      if (!r.querySelector(".det")) r.click();
      setTimeout(function () { var r2 = document.querySelector('.row[data-s="' + s + '"]'), h = document.querySelector("header"); if (r2) window.scrollTo({ top: r2.getBoundingClientRect().top + scrollY - (h ? h.offsetHeight : 0) - 8, behavior: "smooth" }); }, 350); })(0);
  }
  window.bixGoMain = goMain;

  /* ── 뉴스·공시 탭: 테마를 맨 앞·기본으로 · 테마 카드에 왜 몰렸나+근거 뉴스 · 종목 누르면 메인으로 (버터 13:57·13:59) ── */
  var wasNews = false;
  function newsFix() {
    var box = document.getElementById("xtp"); if (!box || box.style.display === "none") { wasNews = false; return; }
    var th = box.querySelector('.xtp-c button[data-tp="theme"]');
    if (!th) { wasNews = false; return; }
    if (th.parentNode.firstElementChild !== th) th.parentNode.insertBefore(th, th.parentNode.firstElementChild);
    if (!wasNews) { wasNews = true; if (!th.classList.contains("on")) { th.click(); return; } }
    box.querySelectorAll(".xth-c").forEach(function (c) {
      if (c.querySelector(".bxwhy")) return; var hd = c.querySelector(".xth-h"); if (!hd) return;
      var R = []; c.querySelectorAll(".xth-r").forEach(function (r) { var st = (r.querySelector(".xth-s") || {}).textContent || "", m = st.match(/([A-Z][A-Z.]{0,7})/), p = st.match(/([+−-])\s*([\d.]+)%/), t = ((r.querySelector(".xth-t") || {}).textContent || "").trim();
        if (m) { r.dataset.bxs = m[1]; R.push({ s: m[1], p: p ? (p[1] === "+" ? 1 : -1) * parseFloat(p[2]) : null, t: /뉴스 없음/.test(t) ? "" : t }); } });
      if (!R.length) return;
      var ps = R.filter(function (x) { return x.p != null; }), av = ps.length ? ps.reduce(function (a, x) { return a + x.p; }, 0) / ps.length : null, lead = ps.slice().sort(function (a, b) { return b.p - a.p; })[0];
      var nw = []; R.forEach(function (x) { if (x.t && nw.indexOf(x.t) < 0) nw.push(x.t); });
      var name = hd.firstChild && hd.firstChild.textContent ? hd.firstChild.textContent.trim() : "";
      var w = document.createElement("div"); w.className = "bxwhy";
      w.innerHTML = "<div><b>왜 몰렸나</b> · " + (nw.length ? R.length + "종목이 같은 '" + esc(name) + "' 관련 뉴스로 묶임" : "관련 뉴스 없이 같은 때 올라 묶임 · 수급만 몰림") +
        (av != null ? " · 평균 " + (av >= 0 ? "+" : "−") + Math.abs(av).toFixed(1) + "%" : "") + (lead ? " · 대장 " + esc(lead.s) + " " + (lead.p >= 0 ? "+" : "−") + Math.abs(lead.p).toFixed(1) + "%" : "") + "</div>" +
        (nw.length ? "<div class='bxnw'><b>근거 뉴스</b>" + nw.slice(0, 3).map(function (t) { return "<div>· " + esc(t) + "</div>"; }).join("") + "</div>" : "<div class='bxnw'>근거 뉴스 없음</div>");
      hd.after(w);
    });
  }
  document.addEventListener("click", function (e) { var r = e.target.closest && e.target.closest("#xtp .xth-r[data-bxs]"); if (!r) return; e.stopPropagation(); e.preventDefault(); goMain(r.dataset.bxs); }, true);

  /* ── 자동매매 탭: 엑스·아이·반자동 한눈에 + ? 규칙 (버터 14:00·14:01) ── */
  var RULES = {
    x: ["지금 꺼짐 · 실전 잠금 (버터 12/18 '돈을 맡기긴 어렵다')", "마지막 규칙(12/16~): 🥟 튐 알림 뒤 지정가 매수 → 고점 −2%p·3분·−3% 손절", "결과: 12/14~17 46건 26승 20패 · −3,098원 · 출발 저점 줍기 대신 추격이 된 것이 원인"],
    ai: ["아이 전략 v3 · 지금 꺼짐 (12/18 08:00 종료)", "본장(23:35~05:50): 오늘 고가 +30% 넘은 종목이 고가×0.70에 처음 닿으면 1칸 3,333원 지정가 · 최대 3칸", "익절 +20% · 손절 −30% · 05:50 전부 정리", "애프터(06:05~08:00): 애프터 고점×0.70 · +10% 익절 · −8% 손절 · 15분·08:00 정리", "하루 손실 −1,000원이면 그날 멈춤"],
    sa: ["버터가 종목·매수가·손절가를 정하면 봇이 한투에 지정가로 사고팖", "수량 = 1,000원 ÷ (매수가−손절가) · 1건 최대 3만 원", "익절: 손절폭 ×2(바꿀 수 있음)에서 절반, ×3에서 나머지", "손절: 손절가 닿으면 매수1호가 지정가 · 10초 안 안 팔리면 −3%씩", "3분 안 안 사지면 취소 · 동시 2종목 · 지금가 +10% 넘는 매수가 거절", "주문마다 패턴 확인 · 서명된 명령만 · 한투 키는 공폰에만"]
  };
  function autoFix() {
    var nb = document.querySelector("nav button.on"), main = document.getElementById("main");
    if (!nb || nb.dataset.v !== "auto" || !main || main.style.display === "none") return;
    var D = window.__xD || {}, at = D.at || {}, ai = D.ai || {};
    var md = function (m) { return m === "real" ? '<b class="mdr">실전</b>' : m === "paper" ? '<b class="mdp">가상</b>' : m === "off" ? '<b class="mdo">꺼짐</b>' : '<b class="mdo">확인 중</b>'; };
    var won = function (v) { return v == null ? "-" : (v >= 0 ? "+" : "") + Math.round(v).toLocaleString() + "원"; };
    var sp = (ST.pos || []).filter(function (p) { return !p.train; });
    var h = '<div class="bxa"><div class="r"><span>🤖 엑스</span>' + md(at.mode) + '<span class="v">누적 ' + won(at.cum) + '</span><b class="q" data-r="x">?</b></div>' +
      '<div class="r"><span>🤖 아이</span>' + md(ai.mode) + '<span class="v">누적 ' + won(ai.cum) + '</span><b class="q" data-r="ai">?</b></div>' +
      '<div class="r"><span>⚡ 반자동</span>' + md(ST.mode) + '<span class="v">누적 ' + won(ST.pnl) + '</span><b class="q" data-r="sa">?</b></div>' +
      (sp.length ? sp.map(function (p) { return '<div class="p"><b>' + esc(p.s) + "</b> " + ({ buy: "매수 대기", hold: "보유", exit: "파는 중" }[p.st] || p.st) + " · " + (p.st === "buy" ? p.qty + "주 $" + p.px : (p.left || 0) + "주") + " · 손절 $" + p.stop +
        ' <button class="sb" data-c="' + (p.st === "buy" ? "cancel" : "sellall") + '" data-s="' + esc(p.s) + '">' + (p.st === "buy" ? "매수 취소" : "전량 매도") + "</button></div>"; }).join("") : '<div class="hi">반자동 진행 중인 종목 없음 · ⚡ 버튼으로 시작</div>') +
      '<div class="hi">' + (EV.length ? esc(EV[EV.length - 1]) : "") + "</div></div>";
    var w = document.getElementById("bxauto"); if (!w) { w = document.createElement("div"); w.id = "bxauto"; }
    if (main.firstChild !== w) main.insertBefore(w, main.firstChild);
    if (w.__h !== h) { w.innerHTML = h; w.__h = h; }
  }
  document.addEventListener("click", function (e) {
    var q = e.target.closest && e.target.closest("#bxauto .q"); if (q) { popRules({ x: "🤖 엑스 매매 규칙", ai: "🤖 아이 매매 규칙", sa: "⚡ 반자동 규칙" }[q.dataset.r], RULES[q.dataset.r]); return; }
    var b = e.target.closest && e.target.closest("#bxauto button[data-c]"); if (!b) return; var c = b.dataset.c, s = b.dataset.s;
    if (!confirm(s + (c === "cancel" ? " 매수 취소할까요?" : " 지금 매수1호가로 전량 매도할까요?"))) return;
    sendCmd({ cmd: c, s: s }).then(function () { toast("텔레그램에서 전송을 눌러 주세요"); });
  });

  /* ── 차트 크게 볼 때: 위 버튼 숨기고 ⚡ 작게 · 📐 분석(자동 그리기·VWAP·RSI) 버튼 (버터 14:21) ── */
  function fsFix() {
    var fs = document.querySelector(".xlc.xlc-fs"); document.body.classList.toggle("bx-fs", !!fs);
    /* 14:42 버터 "그리기 제대로 안 됨 · 지표 안 보여": 앱 차트의 ✏️ 그리기 바로 옆에 🤖 자동 · 📐 지표 버튼 (크게·작게 둘 다) */
    document.querySelectorAll(".xlc").forEach(function (n) {
      var xb = n.querySelector(".xdb"); if (!xb || n.querySelector(".bx-au")) return;
      var s = (n.querySelector(".fsn") || {}).textContent || ""; s = s.trim();
      if (!s) { var row = n.closest("[data-s]"); s = row ? row.dataset.s : ""; }
      [["bx-au", "🤖 자동"], ["bx-in", "📐 지표"], ["bx-zz", "⚡"], ["bx-lq", "? 선"]].forEach(function (d, k) {
        var b = document.createElement("button"); b.type = "button"; b.className = "xdb " + d[0]; b.textContent = d[1];
        b.style.left = (xb.offsetLeft + (xb.offsetWidth + 6) * (k + 1)) + "px";
        b.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); var sy = s || SYM; if (!sy) return toast("종목을 못 찾았어요");
          if (k === 0) autoDraw(sy, b); else if (k === 1) { if (window.__bxPick) window.__bxPick.toggle(n, sy); else analyze(sy); } else if (k === 3) lineHelp(); else openSA(sy); });
        xb.parentNode.insertBefore(b, xb.nextSibling === null ? null : xb.nextSibling); });
    });
    document.querySelectorAll(".xlc").forEach(function (n) { var xb = n.querySelector(".xdb:not(.bx-au):not(.bx-in):not(.bx-zz)"), au = n.querySelector(".bx-au"), ib = n.querySelector(".bx-in"), zz = n.querySelector(".bx-zz"); if (!xb || !au || !ib || !xb.offsetWidth) return;
      au.style.top = ib.style.top = xb.offsetTop + "px"; au.style.left = (xb.offsetLeft + xb.offsetWidth + 6) + "px"; ib.style.left = (xb.offsetLeft + xb.offsetWidth + 6 + au.offsetWidth + 6) + "px";
      if (zz) { zz.style.top = xb.offsetTop + "px"; zz.style.left = (xb.offsetLeft + xb.offsetWidth + 6 + au.offsetWidth + 6 + ib.offsetWidth + 6) + "px"; zz.style.display = n.classList.contains("xlc-fs") ? "" : "none"; }
      var lq = n.querySelector(".bx-lq"); if (lq && zz) { lq.style.top = xb.offsetTop + "px"; lq.style.left = (zz.offsetLeft + zz.offsetWidth + 6) + "px"; lq.style.display = zz.style.display; } });
  }
  /* 15:07 버터: 데이장엔 차트 빨간 가격표 = 로빈 24시간 시장 가격 → 차트에 "한투 $x" 표를 따로 붙임 (봇 한투 소켓 가격 · radar.json kk) */
  var KK = { t: 0, d: {} };
  function kkFix() {
    var C = document.querySelectorAll(".xlc"); if (!C.length) return;
    if (!dayNow()) { C.forEach(function (n) { var b = n.querySelector(".bx-kk"); if (b) b.remove(); }); return; }
    if (Date.now() - KK.t > 8000) { KK.t = Date.now(); fetch("__radar.json?_=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) { KK.d = j.kk || {}; }).catch(function () {}); }
    C.forEach(function (n) { var s = ((n.querySelector(".fsn") || {}).textContent || "").trim(); if (!s) { var rw = n.closest("[data-s]"); s = rw ? rw.dataset.s : ""; } var k = KK.d[s];
      var b = n.querySelector(".bx-kk"); if (!k || k.mkt !== "kakao") { if (b) b.remove(); return; }
      if (!b) { b = document.createElement("div"); b.className = "bx-kk"; n.appendChild(b); }
      var age = Math.max(0, Math.round(Date.now() / 1000 - k.t)), t = "한투 " + (k.px >= 1 ? "$" + (+k.px).toFixed(2) : "$" + (+k.px).toFixed(4)) + " <i>" + age + "초 전 · 빨간 표는 로빈</i>"; if (b.__t !== t) { b.innerHTML = t; b.__t = t; } });
  }
  /* 🤖 자동: 앱 그리기 저장소(xdraw:종목)에 선을 넣으면 앱 차트가 직접 그림 · 내가 그린 선은 그대로 · 다시 누르면 자동 선만 지움 */
  function autoDraw(s, btn) {
    var K = "xdraw:" + s, cur = []; try { cur = JSON.parse(localStorage.getItem(K) || "[]"); } catch (e) {}
    var mine = cur.filter(function (d) { return !d.au; });
    if (cur.length !== mine.length) { localStorage.setItem(K, JSON.stringify(mine)); btn.classList.remove("on"); toast("자동 선을 지웠어요"); return; }
    toast("계산 중…");
    getBars(s, "minute", function (H) {
      if (H.length < 20) return toast("봉이 부족해서 못 그렸어요 · " + (XERR || "봉 " + H.length + "개"));
      if (H.length > 480) H = H.slice(-480);
      var A = calcPro(H), n = H.length, out = [], hp = function (p, nm) { if (p > 0 && !out.some(function (o) { return o.k === "h" && Math.abs(o.p - p) <= p * 0.004; })) out.push({ k: "h", p: p, au: 1, nm: nm }); };
      hp(A.hod, "오늘 고가"); hp(A.lod, "오늘 저가"); if (A.prevS) { hp(A.prevS.h, "직전 장 고가"); hp(A.prevS.l, "직전 장 저가"); }
      if (A.dz) { hp(A.dz.h, "수요 구역"); hp(A.dz.l, "수요 바닥"); } if (A.sz) { hp(A.sz.l, "공급 구역"); }
      if (A.fib) { var dd = A.fib.b - A.fib.a; hp(A.fib.b - dd * 0.5, "되돌림 50%"); hp(A.fib.b - dd * 0.618, "되돌림 61.8%"); }
      [[A.up, "u"], [A.dn, "d"]].forEach(function (q) { var T = q[0]; if (T) out.push({ k: "t", a: [H[T.i0].t, T.p0], b: [H[n - 1].t, T.p0 + T.k * (n - 1 - T.i0)], au: 1, nm: q[1] }); });
      localStorage.setItem(K, JSON.stringify(mine.concat(out).slice(-30))); btn.classList.add("on");
      toast("🤖 선 " + out.length + "개 · 선마다 이름표 · ? 누르면 읽는 법 · 다시 누르면 지움");
    });
  }



  /* ── 📐 자동 그리기 + VWAP + RSI(14) · 앱 차트 위에 따로 여는 분석 화면 (앱 차트 코드는 앱 안이라 직접 못 그림) ── */
  var XQ = {}, XN = 0, XERR = "";
  /* 17:31 "봉을 못 받았어요": 앱 안 코드 여러 개가 window.__xr 을 덮어써서 내 응답이 버려졌을 수 있음
     → __xr 자리를 붙잡아 두고(누가 새로 넣어도 감쌈) bx로 시작하는 응답만 내가 받음 · 실패하면 이유를 화면에 */
  (function () { var inner = window.__xr;
    function wrap(id, txt) { if (typeof id === "string" && XQ[id]) { var f = XQ[id]; delete XQ[id]; if (f) { var d = null; try { d = typeof txt === "string" ? (txt ? JSON.parse(txt) : null) : txt; } catch (e) { XERR = "응답 형식 다름: " + String(txt).slice(0, 60); } if (!d && !XERR) XERR = "빈 응답"; f(d); } return; }
      /* 로빈후드에 없는 종목을 메인에 펼치면 답에 빈 칸(null)이 섞이고, 앱 안 코드가 거기서 멈춰 다른 종목 값까지 안 바뀜 → 빈 칸만 빼고 넘김 (펼친 동안만) */
      if (window.__xGuestOn && window.__xGuestOn() && typeof txt === "string" && /"results":\s*\[/.test(txt) && /[\[,]\s*null\s*[,\]]/.test(txt)) try { var o = JSON.parse(txt); o.results = o.results.filter(Boolean); txt = JSON.stringify(o); return inner && inner.call(this, id, txt); } catch (e) { if (o) throw e; }
      if (typeof inner === "function") return inner.apply(this, arguments); }
    try { Object.defineProperty(window, "__xr", { configurable: true, get: function () { return wrap; }, set: function (v) { if (v !== wrap) inner = v; } }); } catch (e) { window.__xr = wrap; } })();
  function xrq(u, cb) {
    XERR = ""; if (!(window.XRN && XRN.req)) { XERR = "앱 통로(XRN.req) 없음"; cb(null); return; }
    /* 19:25 영상: "12초 동안 응답 없음" → 앱은 'c+숫자' 모양 번호만 답하는 것으로 보임 · 앱 안 코드와 같은 번호표(__kn)로 받음 */
    var id = "c" + (window.__kn = (window.__kn || 900000) + 1); XQ[id] = cb; try { XRN.req(id, u); } catch (e) { delete XQ[id]; XERR = "통로 오류: " + e.message; cb(null); return; }
    setTimeout(function () { if (XQ[id]) { delete XQ[id]; XERR = "12초 동안 응답 없음"; cb(null); } }, 12000);
  }

  /* 15:00 버터 "봉이 부족" → 앱과 같은 주소(historicals/종목/) · 데이장(10~18시) 구간은 앱처럼 한투 1분봉으로 채움 */
  function dayNow() { var h = kHM(); return h >= 1000 && h < 1800; }
  function exOf(s) { var e = document.querySelector('[data-u*="/info/"][data-s="' + s + '"]') || document.querySelector('[data-u*="/' + s + '/"]'); var m = e && /\/info\/(\d{3})\//.exec(e.dataset.u || ""); return m ? ({ "201": "BAQ", "200": "BAY", "202": "BAA" })[m[1]] || "BAQ" : "BAQ"; }
  function getBars(s, iv, cb) {
    xrq("https://api.robinhood.com/marketdata/historicals/" + s + "/?interval=" + iv + "&span=day&bounds=24_7", function (d) {
      var r = d && (d.historicals ? d : d.results && d.results[0]), pc = r && r.previous_close_price ? +r.previous_close_price : null;
      /* 19:46 "오늘 프리장 봉이 거의 없음": 거래 없는 분(빈 봉)도 이어 붙여 시간 축을 지금까지 채움 · 1분봉은 최근 8시간만 */
      var H = (r && r.historicals || []).map(function (x) { return { t: Date.parse(x.begins_at), o: +x.open_price, h: +x.high_price, l: +x.low_price, c: +x.close_price, v: x.interpolated ? 0 : (+x.volume || 0), ip: !!x.interpolated }; }).filter(function (b) { return b.c > 0; });
      if (iv === "minute") { var cut = Date.now() - 8 * 3600e3; var H2 = H.filter(function (b) { return b.t >= cut; }); if (H2.filter(function (b) { return !b.ip; }).length >= 5) H = H2; }
      if (!(dayNow() && window.XRN && XRN.kisChart)) return cb(H, pc, false);
      var id = "c" + (window.__kn = (window.__kn || 900000) + 1), done = false; XQ[id] = function (j) { if (done) return; done = true; var K = (j && j.b || []).map(function (x) { return { t: x[0], o: +x[1], h: +x[2], l: +x[3], c: +x[4], v: +x[5] || 0 }; }).filter(function (b) { return b.c > 0; });
        if (!K.length) return cb(H, pc, false);
        if (iv === "5minute") { var A = [], cu = null; K.forEach(function (b) { var k = Math.floor(b.t / 300000) * 300000; if (!cu || cu.t !== k) { cu = { t: k, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v }; A.push(cu); } else { cu.h = Math.max(cu.h, b.h); cu.l = Math.min(cu.l, b.l); cu.c = b.c; cu.v += b.v; } }); K = A; }
        var k0 = K[0].t, seen = {}; K.forEach(function (b) { seen[b.t] = 1; });
        var M = H.filter(function (b) { var km = (Math.floor(b.t / 60000) + 540) % 1440; return b.t < k0 && !(km >= 600 && km < 1080) && !seen[b.t]; }).concat(K).sort(function (a, b) { return a.t - b.t; });
        cb(M, pc, true); };
      try { XRN.kisChart(id, exOf(s), s, 1); } catch (e) { delete XQ[id]; cb(H, pc, false); }
      setTimeout(function () { if (!done) { done = true; delete XQ[id]; cb(H, pc, false); } }, 8000);
    });
  }

  /* 14:33 버터 "전문 트레이더들 차트 그리기 방식으로": 단타 트레이더가 실제로 긋는 순서대로
     ① 핵심 가격(오늘 고가·저가, 직전 장 고가·저가, 전날 고가·종가) ② VWAP와 ±1·2σ 밴드 ③ 라운드 넘버($0.05·$0.10·$0.50·$1)
     ④ 마지막 상승 파동의 피보나치 되돌림(38.2·50·61.8%) ⑤ 수요·공급 구역(급등·급락이 시작된 좁은 받침 구간을 상자로)
     ⑥ 추세선(종가가 한 번도 안 깬 저점끼리·고점끼리) ⑦ 매물대(POC·가치영역 70%) ⑧ 이평 5·20·60·120 · 층마다 켜고 끔 */
  var LAY = L.get("anlay2", { key: 1, vw: 1, rd: 0, fib: 0, zone: 1, tr: 1, vp: 0, ma: 1 }); if (LAY.pre == null) LAY.pre = 1; LAY.vw = 0;  /* 22:19 버터: VWAP·RSI는 메인 차트에 늘 · 📐는 특수 지표만 */
  var LAYN = [["pre", "선매수"], ["key", "핵심가격"], ["zone", "수요·공급"], ["tr", "추세선"], ["fib", "피보"], ["rd", "라운드"], ["vp", "매물대"], ["ma", "이평"]];
  function analyze(s) {
    if (!s) return; if (window.__bxPick) return window.__bxPick.go(s);   /* 버터 12/22 19:26: 따로 열지 않고 차트 위에서 고름 (pick.js) */
    var ov = document.createElement("div"); ov.id = "bxan";
    ov.innerHTML = '<div class="hd"><b>📐 ' + esc(s) + '</b><span class="iv"><button data-i="minute" class="on">1분</button><button data-i="5minute">5분</button></span><button class="x">닫기</button></div>' +
      '<div class="ly">' + LAYN.map(function (l) { return '<button data-l="' + l[0] + '" class="' + (LAY[l[0]] ? "on" : "") + '">' + l[1] + "</button>"; }).join("") + '</div><canvas></canvas><div class="sm">불러오는 중…</div>' +
      '<div class="hi">트레이더들이 손으로 긋는 선을 과거 봉으로 계산해 그은 거예요. 미래 예측이 아니고, 로빈후드 시세라 데이장엔 한투 가격과 다를 수 있어요.</div>';
    document.body.appendChild(ov); $(".x", ov).onclick = function () { ov.remove(); };
    var iv = "minute", H = null, Dd = null, pc = null;
    ov.querySelector(".iv").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; iv = b.dataset.i; ov.querySelectorAll(".iv button").forEach(function (x) { x.classList.toggle("on", x === b); }); load(); };
    ov.querySelector(".ly").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; LAY[b.dataset.l] = LAY[b.dataset.l] ? 0 : 1; L.set("anlay2", LAY); b.classList.toggle("on", !!LAY[b.dataset.l]); if (H) draw(ov, H, pc, Dd); };
    function load() { $(".sm", ov).textContent = "불러오는 중…";
      getBars(s, iv, function (B, p0, kis) { if (!B.length) { $(".sm", ov).textContent = "봉을 못 받았어요 · " + (XERR || "봉 0개"); return; } H = B.length > 480 ? B.slice(-480) : B; pc = p0; ov.__kis = kis; draw(ov, H, pc, Dd);
        if (!Dd) xrq("https://api.robinhood.com/marketdata/historicals/" + s + "/?interval=day&span=month&bounds=regular", function (d2) {
          var r2 = d2 && (d2.historicals ? d2 : d2.results && d2.results[0]), hh = (r2 && r2.historicals || []).filter(function (x) { return !x.interpolated; }); if (hh.length >= 2) { var y = hh[hh.length - 2]; Dd = { h: +y.high_price, l: +y.low_price, c: +y.close_price }; draw(ov, H, pc, Dd); } }); }); }
    load();
  }
  function zoneOf(t) { var h = new Date(t + 9 * 3600e3), m = h.getUTCHours() * 100 + h.getUTCMinutes(); return m >= 1000 && m < 1800 ? "데이" : m >= 1800 && m < 2330 ? "프리" : m >= 600 && m < 1000 ? "애프터" : "본장"; }
  function calcPro(H) {
    var n = H.length, last = H[n - 1].c, sw = [];
    for (var i = 2; i < n - 2; i++) { var x = H[i];
      if (x.h >= H[i - 1].h && x.h >= H[i - 2].h && x.h > H[i + 1].h && x.h >= H[i + 2].h) sw.push({ i: i, p: x.h, k: "h" });
      if (x.l <= H[i - 1].l && x.l <= H[i - 2].l && x.l < H[i + 1].l && x.l <= H[i + 2].l) sw.push({ i: i, p: x.l, k: "l" }); }
    /* ① 핵심 가격: 장별 고가·저가 */
    var S = [], cz = null; H.forEach(function (b, i) { var z = zoneOf(b.t); if (!cz || cz.z !== z) { cz = { z: z, h: b.h, l: b.l, i0: i }; S.push(cz); } cz.h = Math.max(cz.h, b.h); cz.l = Math.min(cz.l, b.l); });
    var hod = Math.max.apply(null, H.map(function (b) { return b.h; })), lod = Math.min.apply(null, H.map(function (b) { return b.l; }));
    var curS = S[S.length - 1], prevS = S.length > 1 ? S[S.length - 2] : null;
    /* ② VWAP·밴드 (지금 장 시작부터) */
    var vw = [], b1 = [], pv = 0, vv = 0, pv2 = 0; H.forEach(function (b, i) { if (i === curS.i0) { pv = 0; vv = 0; pv2 = 0; } var tp = (b.h + b.l + b.c) / 3; pv += tp * b.v; vv += b.v; pv2 += tp * tp * b.v; var m = vv ? pv / vv : tp, sd = vv ? Math.sqrt(Math.max(0, pv2 / vv - m * m)) : 0; vw.push(i >= curS.i0 ? m : null); b1.push(i >= curS.i0 ? sd : null); });
    /* ③ 라운드 넘버 */
    var stp = last < 0.2 ? 0.01 : last < 1 ? 0.05 : last < 5 ? 0.5 : last < 20 ? 1 : 5, rd = []; for (var k = -3; k <= 3; k++) { var v = (Math.round(last / stp) + k) * stp; if (v > 0) rd.push(+v.toFixed(4)); }
    /* ④ 피보: 마지막 큰 상승 파동 (최저 → 그 뒤 최고) */
    var lo_i = 0; H.forEach(function (b, i) { if (b.l < H[lo_i].l) lo_i = i; }); var hi_i = lo_i; for (var j = lo_i; j < n; j++) if (H[j].h > H[hi_i].h) hi_i = j;
    var fib = hi_i > lo_i && H[hi_i].h > H[lo_i].l * 1.1 ? { a: H[lo_i].l, b: H[hi_i].h, i0: lo_i, i1: hi_i } : null;
    /* ⑤ 수요·공급 구역: 좁은 받침(2~6봉) 뒤 큰 봉이 3개 안에 몸통 합 ≥ 평균 범위×4 */
    var rg = H.map(function (b) { return b.h - b.l; }), ar = rg.reduce(function (a, v) { return a + v; }, 0) / n || 1, Z = [];
    for (var e = 3; e < n - 3; e++) { var mv = H[e + 3].c - H[e].c; if (Math.abs(mv) < ar * 4) continue; var s0 = Math.max(0, e - 3), zh = -1e9, zl = 1e9;
      for (var q = s0; q <= e; q++) { zh = Math.max(zh, mv > 0 ? Math.max(H[q].o, H[q].c) : H[q].h); zl = Math.min(zl, mv > 0 ? H[q].l : Math.min(H[q].o, H[q].c)); }
      if ((zh - zl) > ar * 3) continue; var z = { t: mv > 0 ? "d" : "s", h: zh, l: zl, i: s0, br: false };
      for (var w = e + 4; w < n; w++) { if ((z.t === "d" && H[w].c < z.l) || (z.t === "s" && H[w].c > z.h)) { z.br = true; break; } }
      if (!z.br && !Z.some(function (y) { return y.t === z.t && Math.abs(y.l - z.l) < ar; })) Z.push(z); e += 3; }
    var dz = Z.filter(function (z) { return z.t === "d" && z.h <= last * 1.01; }).sort(function (a, b) { return b.h - a.h; })[0], sz = Z.filter(function (z) { return z.t === "s" && z.l >= last * 0.99; }).sort(function (a, b) { return a.l - b.l; })[0];
    /* ⑥ 추세선: 종가가 한 번도 안 깬, 가장 많이 닿는 두 저점(상승)·두 고점(하락) */
    function tline(kind) { var P = sw.filter(function (q) { return q.k === kind && q.i > n * 0.3; }), best = null;
      for (var a = 0; a < P.length; a++) for (var b = a + 1; b < P.length; b++) { var A = P[a], B = P[b]; if (B.i - A.i < Math.max(12, n * 0.12)) continue; var sl = (B.p - A.p) / (B.i - A.i); if (kind === "l" ? sl <= 0 : sl >= 0) continue;
        var endv = A.p + sl * (n - 1 - A.i); if (kind === "h" ? endv < lod : endv > hod) continue;  /* 22:20 버터 TKLF: 10분 간격 두 점으로 거의 수직선 → 두 점은 충분히 떨어지고, 지금 자리에서 오늘 고가·저가 밖으로 나가는 가파른 선은 안 그림 */
        var ok = true, tc = 0; for (var t = A.i; t < n; t++) { var lv = A.p + sl * (t - A.i); if (kind === "l" ? H[t].c < lv * 0.995 : H[t].c > lv * 1.005) { ok = false; break; } if (Math.abs((kind === "l" ? H[t].l : H[t].h) - lv) <= lv * 0.004) tc++; }
        if (ok && (!best || tc > best.tc)) best = { i0: A.i, p0: A.p, k: sl, tc: tc }; } return best; }
    /* ⑦ 매물대: 가치영역 70% */
    var lo = lod, hi = hod, B = 30, vb = new Array(B).fill(0), st = (hi - lo) / B || 1; H.forEach(function (b) { vb[Math.min(B - 1, Math.max(0, Math.floor(((b.h + b.l + b.c) / 3 - lo) / st)))] += b.v; });
    var pk = vb.indexOf(Math.max.apply(null, vb)), tot = vb.reduce(function (a, v) { return a + v; }, 0), a1 = pk, a2 = pk, acc = vb[pk];
    while (acc < tot * 0.7 && (a1 > 0 || a2 < B - 1)) { var up = a2 < B - 1 ? vb[a2 + 1] : -1, dn = a1 > 0 ? vb[a1 - 1] : -1; if (up >= dn) { a2++; acc += up; } else { a1--; acc += dn; } }
    /* 이평 */
    var ma = {}; [5, 20, 60, 120].forEach(function (p) { var sm = 0, o = []; H.forEach(function (b, i) { sm += b.c; if (i >= p) sm -= H[i - p].c; o.push(i >= p - 1 ? sm / p : null); }); ma[p] = o; });
    /* RSI */
    var rsi = [], g = 0, ls = 0; for (var i2 = 0; i2 < n; i2++) { if (i2 === 0) { rsi.push(null); continue; } var ch = H[i2].c - H[i2 - 1].c, u = Math.max(ch, 0), dd = Math.max(-ch, 0);
      if (i2 <= 14) { g += u; ls += dd; if (i2 === 14) { g /= 14; ls /= 14; rsi.push(ls ? 100 - 100 / (1 + g / ls) : 100); } else rsi.push(null); } else { g = (g * 13 + u) / 14; ls = (ls * 13 + dd) / 14; rsi.push(ls ? 100 - 100 / (1 + g / ls) : 100); } }
    /* 14:56 버터 "선매수 상황도": 조용한 바닥(30봉 가격 폭 4% 안·거래량 평소 절반 이하)에서 갑자기 큰 매수 체결(그 30봉 평균 거래량 5배↑)인데 가격은 거의 안 움직임(몸통 2% 안·양봉) = 누가 받쳐서 사 모음 */
    var pre = [], vAll = H.map(function (b) { return b.v; }).slice().sort(function (a, b) { return a - b; }), vMed = vAll[Math.floor(vAll.length / 2)] || 0;
    for (var p = 30; p < n; p++) { var W = H.slice(p - 30, p), wh = Math.max.apply(null, W.map(function (b) { return b.h; })), wl = Math.min.apply(null, W.map(function (b) { return b.l; })), wv = W.reduce(function (a, b) { return a + b.v; }, 0) / 30, b = H[p];
      if (wl > 0 && wh / wl - 1 <= 0.04 && wv <= Math.max(vMed, 1) * 0.5 && b.v >= Math.max(wv * 5, 1) && b.c >= b.o && Math.abs(b.c / b.o - 1) <= 0.02 && b.v * b.c >= 300) {
        var nx = H.slice(p + 1, p + 16), mx = nx.length ? Math.max.apply(null, nx.map(function (q) { return q.h; })) : null;
        if (!pre.length || p - pre[pre.length - 1].i > 10) pre.push({ i: p, t: b.t, amt: b.v * b.c, px: b.c, up15: mx ? mx / b.c - 1 : null }); } }
    return { pre: pre, last: last, hod: hod, lod: lod, curS: curS, prevS: prevS, vw: vw, sd: b1, rd: rd, fib: fib, dz: dz, sz: sz, up: tline("l"), dn: tline("h"), poc: lo + st * (pk + 0.5), vah: lo + st * (a2 + 1), val: lo + st * a1, ma: ma, rsi: rsi };
  }
  window.__bxCalc = { calcPro: calcPro, xrq: xrq };
  function draw(ov, H, pc, Dd) {
    var cv = $("canvas", ov), W = cv.clientWidth || 360, Ht = Math.max(320, innerHeight - 260), dpr = devicePixelRatio || 1; cv.width = W * dpr; cv.height = Ht * dpr; cv.style.height = Ht + "px";
    var x = cv.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, Ht);
    /* 19:54 버터 "거래량 봉 절반 · 구분선 진하게": 가격 62% · 거래량 10% · RSI 16% */
    var A = calcPro(H), n = H.length, pr = 96, mh = Ht * 0.80, vT = mh + 6, vB = Ht * 0.97, rh = 0, rt = Ht;
    var lo = A.lod, hi = A.hod, pad = (hi - lo) * 0.06 || hi * 0.02; lo -= pad; hi += pad;
    var X = function (i) { return (i + 0.5) * (W - pr) / n; }, Y = function (p) { return 6 + (hi - p) / (hi - lo) * (mh - 12); }, bw = Math.max(1, (W - pr) / n * 0.7);
    var fmt = function (p) { return p >= 1 ? "$" + p.toFixed(2) : "$" + p.toFixed(4); }, LY = [];
    function lab(p, c, t) { if (p < lo || p > hi) return; var y = Y(p) + 4; for (var k = 0; k < 14; k++) { if (!LY.some(function (v) { return Math.abs(v - y) < 12; })) break; y += (y > mh / 2 ? -12 : 12); } LY.push(y); x.fillStyle = c; x.font = "bold 10px sans-serif"; x.fillText(t, W - pr + 3, y); }
    function hl(p, c, t, dash, w) { if (p == null || p < lo || p > hi) return; x.strokeStyle = c; x.setLineDash(dash || []); x.lineWidth = w || 1.1; x.beginPath(); x.moveTo(0, Y(p)); x.lineTo(W - pr, Y(p)); x.stroke(); x.setLineDash([]); if (t) lab(p, c, t); }
    function box(z, c) { var y1 = Y(z.h), y2 = Y(z.l); x.fillStyle = c; x.fillRect(X(z.i), y1, W - pr - X(z.i), Math.max(3, y2 - y1)); }
    var notes = [];
    if (LAY.vp) { x.fillStyle = "rgba(245,196,81,.08)"; x.fillRect(0, Y(A.vah), W - pr, Y(A.val) - Y(A.vah)); hl(A.poc, "#F5C451", "POC " + fmt(A.poc), [1, 0], 1.4); notes.push("매물대 중심 " + fmt(A.poc)); }
    if (LAY.zone) { if (A.dz) { box(A.dz, "rgba(61,220,151,.16)"); lab((A.dz.h + A.dz.l) / 2, "#3DDC97", "수요 " + fmt(A.dz.l) + "~"); notes.push("<span style='color:#3DDC97'>수요 구역 " + fmt(A.dz.l) + "~" + fmt(A.dz.h) + "</span> (급등이 시작된 받침 · 다시 오면 사는 자리 후보)"); }
      if (A.sz) { box(A.sz, "rgba(255,107,107,.16)"); lab((A.sz.h + A.sz.l) / 2, "#FF6B6B", "공급 " + fmt(A.sz.l) + "~"); notes.push("<span style='color:#FF6B6B'>공급 구역 " + fmt(A.sz.l) + "~" + fmt(A.sz.h) + "</span> (급락이 시작된 자리 · 팔 자리 후보)"); } }
    if (LAY.rd) A.rd.forEach(function (v) { hl(v, "rgba(169,181,201,.35)", fmt(v), [2, 5]); });
    if (LAY.fib && A.fib) { var F = A.fib, d = F.b - F.a; [[0.382, "38.2"], [0.5, "50"], [0.618, "61.8"]].forEach(function (f) { hl(F.b - d * f[0], "#C084FC", "피보 " + f[1] + "% " + fmt(F.b - d * f[0]), [4, 3]); }); notes.push("<span style='color:#C084FC'>피보 50~61.8% " + fmt(F.b - d * 0.618) + "~" + fmt(F.b - d * 0.5) + "</span> (상승 파동 되돌림 · 눌림목 후보)"); }
    if (LAY.key) { hl(A.hod, "#FF4D4F", "고가 " + fmt(A.hod), [6, 3], 1.3); hl(A.lod, "#4D8DFF", "저가 " + fmt(A.lod), [6, 3], 1.3);
      if (A.prevS) { hl(A.prevS.h, "rgba(255,77,79,.6)", A.prevS.z + " 고가", [2, 3]); hl(A.prevS.l, "rgba(77,141,255,.6)", A.prevS.z + " 저가", [2, 3]); }
      if (Dd) { hl(Dd.h, "#94A3B8", "전날 고가 " + fmt(Dd.h), [8, 4]); } if (pc) hl(pc, "#7F8DA6", "전날 종가 " + fmt(pc), [2, 3]);
      notes.push("<span style='color:#FF4D4F'>고가 " + fmt(A.hod) + "</span> · <span style='color:#4D8DFF'>저가 " + fmt(A.lod) + "</span>" + (A.prevS ? " · 직전 " + A.prevS.z + " " + fmt(A.prevS.l) + "~" + fmt(A.prevS.h) : "")); }
    H.forEach(function (b, i) { var u = b.c >= b.o; x.strokeStyle = x.fillStyle = u ? "#FF4D4F" : "#4D8DFF"; x.beginPath(); x.moveTo(X(i), Y(b.h)); x.lineTo(X(i), Y(b.l)); x.stroke(); var y1 = Y(Math.max(b.o, b.c)), y2 = Y(Math.min(b.o, b.c)); x.fillRect(X(i) - bw / 2, y1, bw, Math.max(1, y2 - y1)); });
    x.strokeStyle = "rgba(203,213,225,.25)"; x.setLineDash([2, 2]); H.forEach(function (b, i) { if (i && zoneOf(b.t) !== zoneOf(H[i - 1].t)) { x.beginPath(); x.moveTo(X(i), 0); x.lineTo(X(i), mh); x.stroke(); var lx_ = X(i); if (lx_ - (draw.__lx || -99) > 44) { x.fillStyle = "#7F8DA6"; x.font = "10px sans-serif"; x.fillText(zoneOf(b.t), lx_ + 2, mh - 4); draw.__lx = lx_; } } }); x.setLineDash([]); draw.__lx = -99;
    function path(arr, c, w, dash) { x.strokeStyle = c; x.lineWidth = w; x.setLineDash(dash || []); x.beginPath(); var s0 = false; arr.forEach(function (v, i) { if (v == null) return; s0 ? x.lineTo(X(i), Y(v)) : x.moveTo(X(i), Y(v)); s0 = true; }); x.stroke(); x.setLineDash([]); }
    if (LAY.vw) { path(A.vw, "#38BDF8", 1.8); [1, 2].forEach(function (k) { path(A.vw.map(function (v, i) { return v == null ? null : v + k * A.sd[i]; }), "rgba(56,189,248,.35)", 1, [3, 3]); path(A.vw.map(function (v, i) { return v == null ? null : v - k * A.sd[i]; }), "rgba(56,189,248,.35)", 1, [3, 3]); });
      var vl = A.vw[n - 1]; lab(vl, "#38BDF8", "VWAP " + fmt(vl)); notes.push("<span style='color:#38BDF8'>VWAP " + fmt(vl) + "</span> " + (A.last >= vl ? "위 → 사는 사람 우위" : "아래 → 파는 사람 우위")); }
    if (LAY.ma) [[5, "#FDE68A"], [20, "#FB923C"], [60, "#34D399"], [120, "#E879F9"]].forEach(function (m) { path(A.ma[m[0]], m[1], 1.1); });
    if (LAY.tr) { [["up", "#A78BFA", "상승 추세선"], ["dn", "#F472B6", "하락 추세선"]].forEach(function (q) { var T = A[q[0]]; if (!T) return; x.strokeStyle = q[1]; x.lineWidth = 1.6; x.beginPath(); x.moveTo(X(T.i0), Y(T.p0)); x.lineTo(X(n - 1), Y(T.p0 + T.k * (n - 1 - T.i0))); x.stroke();
      var now_ = T.p0 + T.k * (n - 1 - T.i0); lab(now_, q[1], q[2].slice(0, 2) + " " + fmt(now_)); notes.push("<span style='color:" + q[1] + "'>" + q[2] + " 지금 " + fmt(now_) + "</span> (" + T.tc + "번 닿음 · " + (q[0] === "up" ? "깨지면 정리" : "뚫으면 돌파") + ")"); }); }
    x.strokeStyle = "#fff"; x.lineWidth = 1; x.setLineDash([1, 2]); x.beginPath(); x.moveTo(X(n - 1), Y(A.last)); x.lineTo(W - pr, Y(A.last)); x.stroke(); x.setLineDash([]); x.fillStyle = "#fff"; x.beginPath(); x.moveTo(W - pr, Y(A.last)); x.lineTo(W - pr - 6, Y(A.last) - 4); x.lineTo(W - pr - 6, Y(A.last) + 4); x.fill();
    (function () { var y = Y(A.last) + 4; for (var k = 0; k < 8; k++) { if (!LY.some(function (v) { return Math.abs(v - y) < 11; })) break; y -= 11; } LY.push(y); x.fillStyle = "#fff"; x.font = "bold 11px sans-serif"; x.fillText("지금 " + fmt(A.last), W - pr + 3, y); })();
    var vm_ = Math.max.apply(null, H.map(function (b) { return b.v; })) || 1; H.forEach(function (b, i) { if (!b.v) return; var hh = b.v / vm_ * (vB - vT); x.fillStyle = b.c >= b.o ? "rgba(255,77,79,.7)" : "rgba(77,141,255,.7)"; x.fillRect(X(i) - bw / 2, vB - hh, bw, hh); });
    x.strokeStyle = "#A9B5C9"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(0, mh + 2); x.lineTo(W - pr, mh + 2); x.stroke(); x.lineWidth = 1; x.fillStyle = "#7F8DA6"; x.font = "10px sans-serif"; x.fillText("거래량", W - pr + 3, vB - 2);
    if (rh) { x.strokeStyle = "#24344F"; x.strokeRect(0, rt, W - pr, rh); [30, 70].forEach(function (v) { var yy = rt + (100 - v) / 100 * rh; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(0, yy); x.lineTo(W - pr, yy); x.stroke(); x.setLineDash([]); x.fillStyle = "#7F8DA6"; x.font = "10px sans-serif"; x.fillText(v, W - pr + 3, yy + 3); });
    x.strokeStyle = "#F472B6"; x.lineWidth = 1.3; x.beginPath(); var s1 = false; A.rsi.forEach(function (v, i) { if (v == null) return; var yy = rt + (100 - v) / 100 * rh; s1 ? x.lineTo(X(i), yy) : x.moveTo(X(i), yy); s1 = true; }); x.stroke();
    x.fillStyle = "#F472B6"; x.font = "bold 11px sans-serif"; x.fillText("RSI", 4, rt + 12); }
    if (LAY.pre) { A.pre.forEach(function (q) { var px_ = X(q.i), py = Y(H[q.i].l) + 12; x.fillStyle = "#FACC15"; x.beginPath(); x.moveTo(px_, py - 7); x.lineTo(px_ + 5, py); x.lineTo(px_, py + 7); x.lineTo(px_ - 5, py); x.closePath(); x.fill(); });
      if (A.pre.length) notes.unshift("<span style='color:#FACC15'>◆ 선매수? " + A.pre.slice(-3).map(function (q) { var d = new Date(q.t + 9 * 3600e3); return String(d.getUTCHours()).padStart(2, "0") + ":" + String(d.getUTCMinutes()).padStart(2, "0") + " $" + Math.round(q.amt).toLocaleString() + "어치 " + fmt(q.px) + (q.up15 != null ? " → 15분 안 최고 " + (q.up15 >= 0 ? "+" : "") + (q.up15 * 100).toFixed(0) + "%" : ""); }).join(" · ") + "</span> (조용한 바닥에 큰 매수인데 가격은 그대로)");
      else notes.unshift("<span style='color:#7F8DA6'>◆ 선매수 흔적 없음</span>"); }
    if (ov.__kis) notes.push("<span style='color:#3DDC97'>데이장 구간은 한투 1분봉</span>");
    var rs = A.rsi[n - 1]; if (rh) notes.push("<span style='color:#F472B6'>RSI " + (rs == null ? "-" : rs.toFixed(0)) + "</span> " + (rs == null ? "" : rs >= 70 ? "과열" : rs <= 30 ? "과매도" : "보통"));
    /* 19:47 버터 "그래프는 좋은데 해석을 못 한다" → 맨 위 한 줄 판정 · 자세한 건 접기 */
    var L0 = A.last, up_ = [A.hod, A.sz && A.sz.l, A.dn && A.dn.p0 + A.dn.k * (n - 1 - A.dn.i0), A.prevS && A.prevS.h].filter(function (v) { return v && v > L0 * 1.002; }),
      dn_ = [A.fib && A.fib.b - (A.fib.b - A.fib.a) * 0.5, A.fib && A.fib.b - (A.fib.b - A.fib.a) * 0.618, A.dz && A.dz.h, A.vw[n - 1], A.lod, A.prevS && A.prevS.l, A.up && A.up.p0 + A.up.k * (n - 1 - A.up.i0)].filter(function (v) { return v && v < L0 * 0.998; });
    var ra = up_.length ? Math.min.apply(null, up_) : null, sb = dn_.length ? Math.max.apply(null, dn_) : null, uP = ra ? ra / L0 - 1 : null, dP = sb ? 1 - sb / L0 : null;
    var vd = uP == null ? "위에 막힐 자리 없음 (오늘 최고가 근처)" : dP == null ? "아래 받칠 자리 없음 (오늘 최저가 근처) · 조심" : uP >= dP * 2 ? "<b style='color:#3DDC97'>살 만한 자리</b> · 위 +" + (uP * 100).toFixed(1) + "% / 아래 −" + (dP * 100).toFixed(1) + "%" : dP >= uP * 2 ? "<b style='color:#FF6B6B'>사기 불리 · 기다리기</b> · 위 +" + (uP * 100).toFixed(1) + "% 벽 / 아래 −" + (dP * 100).toFixed(1) + "% 받침" : "<b style='color:#F5C451'>애매 · 관망</b> · 위 +" + (uP * 100).toFixed(1) + "% / 아래 −" + (dP * 100).toFixed(1) + "%";
    var rec = A.pre.filter(function (q) { return H[n - 1].t - q.t <= 30 * 60e3; });
    var real_ = H.filter(function (b) { return !b.ip; }).length;
    var top = "<div class='vd'>📍 " + vd + "</div>" +
      (sb ? "<div>🟢 살 자리: " + fmt(sb) + " 근처 눌림" + (ra ? " · 또는 " + fmt(ra) + " 뚫고 올라선 뒤" : "") + "</div>" : "") +
      (ra ? "<div>🔴 들고 있으면: " + fmt(ra) + " 근처 나눠 팔기" + (sb ? " · 손절 " + fmt(sb * 0.97) : "") + "</div>" : "") +
      "<div>◆ " + (real_ < 40 ? "선매수: 판정할 봉 부족" : rec.length ? "<b style='color:#FACC15'>선매수 흔적 " + rec.map(function (q) { var d = new Date(q.t + 9 * 3600e3); return String(d.getUTCHours()).padStart(2, "0") + ":" + String(d.getUTCMinutes()).padStart(2, "0") + " $" + Math.round(q.amt).toLocaleString(); }).join(", ") + " · 누가 받치는 중</b>" : "선매수 없음 (최근 30분)") + "</div>";
    $(".sm", ov).innerHTML = top + "<details><summary>자세히 · 지금 " + fmt(A.last) + "</summary>" + notes.join("<br>") + "</details>";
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
    c.style.width = c.style.height = "min(56vw,230px)"; c.style.display = "block"; c.style.margin = "4px auto";   /* 23:34 버터 "패턴 잘림": 작게 + 패널 길이 풀기 */
    var pn_ = $("#saf .pn"); if (pn_) { pn_.style.maxHeight = "96vh"; setTimeout(function () { try { box.scrollIntoView({ block: "end" }); } catch (e) {} }, 50); }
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
      '<div class="chips">' + CH.map(function (c) { return "<button>" + c + "</button>"; }).join("") + '</div><div class="chips" id="bxso"><button data-o="m" class="on">관련도순</button><button data-o="sm">시총 작은 순</button><button data-o="lg">시총 큰 순</button></div><div class="chips" id="bxsg" hidden></div><div class="cnt" id="bxc">불러오는 중…</div><div class="ls" id="bxl"></div>';
    document.body.appendChild(ov);
    /* 버터 12/23 "검색하면은 바로 눌러서 메인으로 · 최근에 검색한 항목 · 몇 자만 쳐도 티커 추천" */
    var q = $("#bxq"), ord = "m", RC = function () { return L.get("srch", []); }, pickS = function (s) { L.set("srch", [s].concat(RC().filter(function (x) { return x !== s; })).slice(0, 20)); };
    $("#bxsg").onclick = function (e) { var b = e.target.closest("button[data-s]"); if (b) { pickS(b.dataset.s); goMain(b.dataset.s); } };
    setTimeout(function () { q.focus(); }, 50);
    $(".cl", ov).onclick = function () { ov.remove(); };
    ov.querySelectorAll(".chips")[0].onclick = function (e) { var b = e.target.closest("button"); if (!b) return; var t = q.value.trim().split(/\s+/).filter(Boolean), i = t.indexOf(b.textContent);
      if (i >= 0) t.splice(i, 1); else t.push(b.textContent); q.value = t.join(" "); run(); };
    $("#bxso").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; ord = b.dataset.o; $("#bxso").querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); }); run(); };
    var tm = 0; q.oninput = function () { clearTimeout(tm); tm = setTimeout(run, 60); };
    q.onkeydown = function (e) { var b = e.key === "Enter" && $("#bxsg button[data-s]"); if (b) b.click(); };
    function run() {
      if (!DB) return;
      var t = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean), sg = $("#bxsg");
      ov.querySelectorAll(".chips")[0].querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", t.indexOf(b.textContent.toLowerCase()) >= 0); });
      sg.hidden = true; if (!t.length) { var rc = RC(), by = {}; DB.forEach(function (d) { by[d.s] = d; }); $("#bxc").innerHTML = rc.length ? '최근 검색한 종목 <button class="rx" data-a="rx">모두 지우기</button>' : DB.length.toLocaleString() + "종목 · 티커·회사명·분야를 입력하세요"; $("#bxl").innerHTML = rc.map(function (s) { return item(by[s] || { s: s, n: "", ko: "", tg: "" }); }).join(""); return; }
      var R = [];
      for (var i = 0; i < DB.length; i++) { var d = DB[i], sc = 0, ok = true;
        for (var k = 0; k < t.length; k++) { var w = t[k], sl = d.s.toLowerCase();
          if (sl === w) sc += 100; else if (sl.indexOf(w) === 0) sc += 40; else if (d.n.toLowerCase().indexOf(w) === 0 || d.ko.toLowerCase().indexOf(w) === 0) sc += 30; else if (d.hay.indexOf(w) >= 0) sc += 10; else { ok = false; break; } }
        if (ok) R.push([sc, d]); }
      var en = !R.length && t.length === 1 && eng(q.value.trim()); if (en) { q.value = en.toUpperCase(); return run(); }                  /* 한글 자판으로 친 영어(ㅏㅑㅇㅋ)면 영어로 바꿔 다시 */
      R.sort(function (a, b) { return ord === "sm" ? (a[1].mc || 1e9) - (b[1].mc || 1e9) : ord === "lg" ? (b[1].mc || 0) - (a[1].mc || 0) : (b[0] - a[0]) || ((a[1].mc || 1e9) - (b[1].mc || 1e9)); });
      var w0 = t.length === 1 && /^[a-z.]{1,8}$/.test(t[0]) ? t[0].toUpperCase() : "", SG = w0 ? R.filter(function (x) { return x[1].s.indexOf(w0) === 0; }).slice(0, 12).map(function (x) { return x[1].s; }) : [];
      if (w0 && SG.indexOf(w0) < 0 && !R.length) SG.push(w0); sg.hidden = !SG.length; sg.innerHTML = SG.map(function (s) { return '<button class="sg" data-s="' + esc(s) + '"><b>' + esc(s.slice(0, w0.length)) + "</b>" + esc(s.slice(w0.length)) + "</button>"; }).join(""); sg.scrollLeft = 0;
      $("#bxc").textContent = R.length.toLocaleString() + "종목" + (R.length > 150 ? " · 앞 150개" : "");
      $("#bxl").innerHTML = R.slice(0, 150).map(function (x) { return item(x[1]); }).join(""); $("#bxl").scrollTop = 0;
    }
    function item(d) {
        return '<div class="it" data-s="' + esc(d.s) + '"><b>' + esc(d.s) + "</b> " + (d.ko ? esc(d.ko) + " · " : "") + '<span class="n">' + esc(d.n) + '</span><div class="m">' + esc([d.sec, d.ind].filter(Boolean).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(" › ")) + (d.mc ? " · " + mcs(d.mc) : "") + "</div>" +
          (d.tg ? "<div>" + d.tg.split(",").map(function (g) { return '<span class="tg">' + esc(g) + "</span>"; }).join("") + "</div>" : "") +
          '<div class="ac"><button class="y" data-a="sa" data-s="' + esc(d.s) + '">⚡ 반자동</button>' + '<button data-a="go" data-s="' + esc(d.s) + '">메인에서 보기</button></div></div>';
    }
    $("#bxc").onclick = function (e) { if (e.target.closest("[data-a=rx]")) { L.set("srch", []); run(); } };
    $("#bxl").onclick = function (e) { var b = e.target.closest("button[data-a]"), c = b || e.target.closest(".it[data-s]"); if (!c) return; var s = c.dataset.s; pickS(s);
      if (b && b.dataset.a === "sa") { ov.remove(); openSA(s); } else goMain(s); };
    loadDB().then(run).catch(function () { $("#bxc").textContent = "종목 목록을 못 받았어요"; });
  }
  /* 두벌식 자판으로 잘못 친 영어를 되돌림 */
  function eng(v) { if (!/^[ㄱ-ㅎㅏ-ㅣ가-힣]{1,8}$/.test(v)) return ""; var C = "r R s e E f a q Q t T d w W c z x v g".split(" "), V = "k o i O j p u P h hk ho hl y n nj np nl b m ml l".split(" "), F = " r R rt s sw sg e f fr fa fq ft fx fv fg a q qt t T d w c z x v g".split(" "), J = {}; "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ".split("").forEach(function (c, i) { J[c] = C[i]; }); "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ".split("").forEach(function (c, i) { J[c] = V[i]; }); "ㄳㄵㄶㄺㄻㄼㄽㄾㄿㅀㅄ".split("").forEach(function (c, i) { J[c] = "rt sw sg fr fa fq ft fx fv fg qt".split(" ")[i]; });
    return v.split("").map(function (c) { var n = c.charCodeAt(0) - 44032; return n >= 0 ? C[Math.floor(n / 588)] + V[Math.floor(n % 588 / 28)] + F[n % 28] : J[c] || ""; }).join("").toLowerCase(); }
  window.bixSearch = search;
  var SUBS = [];
  window.bixOn = function (f) { SUBS.push(f); listen(); };
  window.bixST = function () { return ST; };
  window.bixHasKey = function () { return true; };
  window.bixSend = function (m, needPat) { return sendCmd(m); };
  window.bixRecent = function () { return L.get("recent", []); };
  var PRE = null;
  window.bixSAOpen = function (p) { PRE = p || null; if (p && p.s) { SYM = p.s; remember(p.s); } open_ = true; root.innerHTML = '<div class="pn"></div>'; body(); listen(); };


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
      var tb_ = box.querySelector(".bx-tpo"); if (tb_) tb_.style.display = cards.length > 1 ? "" : "none";
      cards.forEach(function (c, i) { if (c.dataset.bxi == null) c.dataset.bxi = i;
        if (c.dataset.s && !c.querySelector(".bx-sa")) { var n = c.querySelector(".xtp-n"); if (n) { var b = document.createElement("button"); b.className = "bx-sa"; b.textContent = "⚡";
          b.style.cssText = "background:#F5C451;color:#0B1628;border:0;border-radius:6px;font-weight:900;font-size:12px;padding:2px 7px;margin-left:2px";
          b.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); openSA(c.dataset.s); });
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
      tpFix(); cpFix(); newsFix(); tpBusy = true;
      box.querySelectorAll(".xrank[data-s]").forEach(function (r) { if (!r.innerHTML.trim() && RK[r.dataset.s]) r.innerHTML = RK[r.dataset.s]; });
      setTimeout(function () { tpBusy = false; }, 0);
    }); tpObs.observe(box, { childList: true, subtree: true, characterData: true }); tpFix(); }


  /* ── 티커 복사 (버터 12/18 13:49 "티커는 외우기보다 복사해서 붙여넣기") · 복사하면 최근 목록(bx:recent)에도 남아 훈련 화면에서 한 번에 고름 ── */
  function toast(m) { var d = document.createElement("div"); d.textContent = m; d.style.cssText = "position:fixed;left:50%;bottom:150px;transform:translateX(-50%);background:#fff;color:#0B1628;padding:9px 16px;border-radius:20px;z-index:2147483600;font:700 14px sans-serif"; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1500); }
  function remember(s) { var r = L.get("recent", []).filter(function (x) { return x !== s; }); r.unshift(s); L.set("recent", r.slice(0, 10)); }
  function copySym(s) {
    remember(s);
    var done = function () { toast("📋 " + s + " 복사됨"); };
    try { navigator.clipboard.writeText(s).then(done, fb); } catch (e) { fb(); }
    function fb() { var t = document.createElement("textarea"); t.value = s; t.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) {} t.remove(); done(); }
  }
  window.bixCopy = copySym;
  function cpBtn(s) { var b = document.createElement("button"); b.className = "bx-cp"; b.textContent = "📋"; b.title = s + " 복사";
    b.style.cssText = "background:#1A2D4A;color:#fff;border:1px solid #24344F;border-radius:6px;font-size:12px;padding:1px 6px;margin-left:3px;line-height:1.4";
    b.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); copySym(s); }); return b; }
  /* 17:15 버터 "티커를 누르면 복사 · 복사 아이콘은 삭제" · 17:30 "떠다니는 동그라미 없애" → 티커 옆 작은 ⚡ (메인·보유·타점) */
  function openSA(s) { MODE = "sa"; if (s) { SYM = s; remember(s); } open_ = true; root.innerHTML = '<div class="pn"></div>'; body(); listen(); }
  window.bixFab = function () { fabTxt(); };
  function openTR(s) { MODE = "tr"; if (s) { SYM = s; remember(s); } open_ = true; root.innerHTML = '<div class="pn"></div>'; body(); listen(); }
  window.bixOpenTR = openTR;
  window.bixOpenSA = openSA;
  function zBtn(s) { var b = document.createElement("button"); b.className = "bx-z"; b.textContent = "⚡"; b.title = s + " 반자동";
    b.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); openSA(s); }); return b; }
  /* 19:26 영상: 괴리 카드는 이름과 카카오 아이콘이 한 묶음 → 아이콘·링크·버튼을 누른 건 그대로 앱에 넘김 (카카오 가기 막혔던 것) */
  function tapCopy(el, s) { if (el.__bxc) return; el.__bxc = 1; el.classList.add("bx-tk"); el.addEventListener("click", function (e) {
      var t = e.target; if (t !== el && t.closest && t.closest("a,button,img,svg,[data-u],[data-k],.xk,.kk,.kakao")) return;
      if (t !== el && t.nodeType === 1 && !/^[A-Z.\s]*$/.test((t.textContent || "").trim())) return;
      e.stopPropagation(); e.preventDefault(); copySym(s); }); }
  function inBtn(s, k) { var b = document.createElement("button"); b.className = "bx-z" + (k ? " bx-an2" : ""); b.textContent = k ? "📐" : "⚡"; b.title = s + (k ? " 지표" : " 반자동");
    b.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); if (k) analyze(s); else openSA(s); }); return b; }
  function cpFix() {
    document.querySelectorAll(".bx-cp").forEach(function (b) { b.remove(); });
    document.querySelectorAll(".row[data-s]").forEach(function (r) { var nm = r.querySelector(".nm"); if (!nm) return; tapCopy(nm, r.dataset.s);
      if (!r.querySelector(".bx-z")) { var z = zBtn(r.dataset.s), w = nm.parentNode; if (w && w.classList.contains("xnml")) w.insertBefore(z, nm.nextSibling); else nm.after(z); } });
    /* 19:26 버터 "다른 페이지도 메인 기능 다" → 타점·괴리 카드에도 ⚡ 반자동 · 📐 지표 · 괴리 카드 빈 곳 = 메인의 그 종목 (없으면 📐) */
    document.querySelectorAll(".xtp-r[data-s]").forEach(function (c) { var n = c.querySelector(".xtp-nm"); if (n) tapCopy(n, c.dataset.s);
      var nn = c.querySelector(".xtp-n"); if (nn && !nn.querySelector(".bx-an2")) nn.appendChild(inBtn(c.dataset.s, 1)); });
    document.querySelectorAll(".xgr[data-g]").forEach(function (c) { var s = c.dataset.g, n = c.querySelector(".n"); if (!n) return; tapCopy(n, s);
      if (!n.querySelector(".bx-z")) { n.appendChild(inBtn(s, 0)); n.appendChild(inBtn(s, 1)); }
      if (!c.__bxg) { c.__bxg = 1; c.addEventListener("click", function (e) { if (e.target.closest("a,button,[data-u],.n")) return; goMain(s); }); } });
  }



  /* 17:32 버터 "이 화면에서 뒤로 가면 앱이 꺼짐 · 홈으로 가야지": 지표·검색·반자동 창·안내창을 열 때 뒤로 가기 한 칸을 만들어
     뒤로 가기 = 그 창만 닫기 · 닫기 버튼으로 닫으면 만든 칸도 조용히 지움 */
  var OVS = [], skipPop = 0;
  function isOv(n) { return n.nodeType === 1 && (n.id === "bxan" || n.id === "bxs" || n.id === "bxlock" || (n.classList && (n.classList.contains("bxpop") || (n.classList.contains("pn") && n.parentNode && n.parentNode.id === "saf")))); }
  function ovAdded(n) { if (n.id === "bxlock") return; OVS.push(n); try { history.pushState({ bxov: OVS.length }, ""); } catch (e) {} }
  function ovGone(n) { var i = OVS.indexOf(n); if (i < 0) return; OVS.splice(i, 1); if (n.__byBack) return; skipPop++; try { history.back(); } catch (e) { skipPop--; } }
  new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (isOv(n)) ovAdded(n); }); m.removedNodes.forEach(function (n) { if (isOv(n)) ovGone(n); }); }); }).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("popstate", function () {
    if (skipPop) { skipPop--; return; }
    var top = OVS[OVS.length - 1];
    if (top) { top.__byBack = 1; if (top.classList.contains("pn")) open_ = false; top.remove(); return; }
    if (open_) { open_ = false; fabTxt(); }
  });


  /* 19:54·19:57 버터 "거래량 봉 높이 절반 · 거래량과 그래프 사이 구분선 진하게": 앱 차트는 앱 안 코드가 그려서
     그리는 순간을 가로채 거래량 막대(투명도 .75로 그리는 막대)만 절반 높이로 · '거래량' 글자를 쓸 때 경계선을 진하게 한 줄 */
  /* 22:19·22:21 버터 "VWAP·RSI는 지표 안 눌러도 메인 그래프에 작게 · 선마다 무슨 선인지": 앱 차트가 다 그린 직후('거래량' 글자 쓸 때)
     앱이 남겨 둔 눈금(n.__m)으로 ① VWAP 선(지금 장 시작부터, 주황) ② 거래량 칸 위쪽 절반에 RSI(14) 띠 ③ 자동 선마다 이름표 */
  var VWC = {};
  function vwapOf(s) { var B = window.__lcBars ? window.__lcBars(s) : null; if (!B || !B.length) return null;
    var c = VWC[s]; if (c && c.n === B.length && c.t === B[B.length - 1].t && c.c === B[B.length - 1].c) return c;
    var T = [], V = [], pv = 0, vv = 0, z = null; B.forEach(function (b) { var zz = zoneOf(b.t); if (zz !== z) { z = zz; pv = 0; vv = 0; } var v = b.v || 0; pv += (b.h + b.l + b.c) / 3 * v; vv += v; T.push(b.t); V.push(vv > 0 ? pv / vv : null); });
    return VWC[s] = { n: B.length, t: B[B.length - 1].t, c: B[B.length - 1].c, T: T, V: V, B: B }; }
  function rsiOf(C) { var r = [], g = 0, l = 0; for (var i = 0; i < C.length; i++) { if (!i) { r.push(null); continue; } var ch = C[i] - C[i - 1], u = Math.max(ch, 0), d = Math.max(-ch, 0);
      if (i <= 14) { g += u; l += d; if (i === 14) { g /= 14; l /= 14; r.push(l ? 100 - 100 / (1 + g / l) : 100); } else r.push(null); } else { g = (g * 13 + u) / 14; l = (l * 13 + d) / 14; r.push(l ? 100 - 100 / (1 + g / l) : 100); } } return r; }
  function ovl(g, n) {
    var m = n && n.__m; if (!m || !m.N) return; var s = ((n.querySelector(".fsn") || {}).textContent || "").trim(); if (!s) { var rw = n.closest("[data-s]"); s = rw ? rw.dataset.s : ""; } if (!s) return;
    var vis = m.vis, N = m.N, W = m.W, R = m.R, T = m.T, PB = m.PB, hi = m.hi, lo = m.lo, CW = m.CW, H = g.canvas.height / (window.devicePixelRatio || 1);
    var X = function (i) { return 2 + (i + 0.5) * CW; }, Y = function (v) { return T + (hi - v) / (hi - lo) * (PB - T); }, VT = PB + 8, VB = H - 16;
    var dtb = N > 1 ? (vis[N - 1].t - vis[0].t) / (N - 1) : 60000; if (dtb > 6 * 3600e3) return;   /* 일·주·월 봉엔 안 그림 */
    var fm = function (p) { return p >= 1 ? "$" + p.toFixed(2) : "$" + p.toFixed(4); }, LY = [];
    function tag(y, txt, col) { if (y < T + 6 || y > PB - 4) return; for (var k = 0; k < 10 && LY.some(function (v) { return Math.abs(v - y) < 13; }); k++) y += y > (T + PB) / 2 ? -13 : 13; LY.push(y);
      g.font = "bold 10px sans-serif"; g.textBaseline = "middle"; var tw = g.measureText(txt).width, x0 = W - R - tw - 10; g.fillStyle = "rgba(11,22,40,.82)"; g.fillRect(x0 - 3, y - 7, tw + 8, 14); g.fillStyle = col; g.fillText(txt, x0 + 1, y); }
    /* ① VWAP */
    var VW = vwapOf(s), vwNow = null;
    if (VW) { var j = 0, pts = []; for (var i = 0; i < N; i++) { var te = vis[i].t + dtb - 1; while (j + 1 < VW.T.length && VW.T[j + 1] <= te) j++; if (VW.T[j] <= te && VW.V[j] != null) pts.push([X(i), Y(VW.V[j])]); else pts.push(null); if (i === N - 1 && VW.T[j] <= te) vwNow = VW.V[j]; }
      g.setLineDash([]); g.strokeStyle = "rgba(251,146,60,.9)"; g.lineWidth = 1.4; g.beginPath(); var on = false; pts.forEach(function (p) { if (!p || p[1] < T || p[1] > PB) { on = false; return; } on ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); on = true; }); g.stroke(); g.lineWidth = 1; }
    /* ② RSI(14): 거래량 칸 위쪽 절반 (거래량 막대는 아래 절반) */
    var C = vis.map(function (b) { return b.c; }), pre = [];
    if (VW && dtb < 90000) { var k0 = VW.T.indexOf(vis[0].t); if (k0 > 0) pre = VW.B.slice(Math.max(0, k0 - 40), k0).map(function (b) { return b.c; }); }
    var RS = rsiOf(pre.concat(C)).slice(pre.length), rt = VT + 3, rb = VT + (VB - VT) / 2 - 2, ry = function (v) { return rt + (100 - v) / 100 * (rb - rt); };
    if (rb - rt > 12) { g.strokeStyle = "rgba(169,181,201,.25)"; g.setLineDash([2, 3]); [30, 70].forEach(function (v) { g.beginPath(); g.moveTo(0, ry(v)); g.lineTo(W - R, ry(v)); g.stroke(); }); g.setLineDash([]);
      g.strokeStyle = "#F472B6"; g.lineWidth = 1.2; g.beginPath(); var o2 = false; RS.forEach(function (v, i) { if (v == null) return; o2 ? g.lineTo(X(i), ry(v)) : g.moveTo(X(i), ry(v)); o2 = true; }); g.stroke(); g.lineWidth = 1;
      var rl = RS[N - 1]; g.font = "bold 10px sans-serif"; g.textBaseline = "top"; g.fillStyle = rl == null ? "#7F8DA6" : rl >= 70 ? "#FF6B6B" : rl <= 30 ? "#38BDF8" : "#F472B6";
      g.fillText("RSI " + (rl == null ? "-" : Math.round(rl)) + (rl == null ? "" : rl >= 70 ? " 과열" : rl <= 30 ? " 과매도" : ""), 4, rt - 1); }
    /* ③ 이름표: 자동 선 + VWAP */
    var last = vis[N - 1].c, DR = []; try { DR = JSON.parse(localStorage.getItem("xdraw:" + s) || "[]"); } catch (e) {}
    var t0 = vis[0].t, TX = function (t) { return X((t - t0) / dtb); };
    DR.forEach(function (d) { if (!d.au) return;
      if (d.k === "h") { var up = d.p > last; tag(Y(d.p), (d.nm ? d.nm + " · " : "") + (up ? "저항 · 뚫으면 ↑" : "지지 · 깨지면 ↓"), "#22D3EE"); }
      else if (d.k === "t") { var x1 = TX(d.a[0]), y1 = Y(d.a[1]), x2 = TX(d.b[0]), y2 = Y(d.b[1]); if (x2 === x1) return; var ye = y1 + (y2 - y1) / (x2 - x1) * (W - R - x1), upL = d.nm ? d.nm === "u" : y2 < y1;
        tag(ye, upL ? "상승 추세선 · 깨지면 손절" : "하락 추세선 · 뚫으면 돌파", "#F472B6"); } });
    if (vwNow != null) tag(Y(vwNow), "VWAP " + fm(vwNow) + (last >= vwNow ? " · 위(사는 쪽)" : " · 아래(파는 쪽)"), "#FB923C");
    if (window.__bxPick) try { window.__bxPick.draw(g, s, { vis: vis, N: N, W: W, R: R, T: T, PB: PB, hi: hi, lo: lo, X: X, Y: Y, dtb: dtb, tag: tag }); } catch (e) { window.__bxPickErr = e.message; }
  }
  function lineHelp() { popRules("차트 선 읽는 법", [
    "하늘색 가로선 = 여러 번 멈춘 가격. 지금가보다 위면 저항(막히기 쉬움 · 뚫으면 다음 선까지), 아래면 지지(받치기 쉬움 · 깨지면 다음 선까지)",
    "분홍 올라가는 선 = 상승 추세선(저점 두 개를 이음). 위에 있으면 상승 살아 있음 · 아래로 봉 마감하면 손절",
    "분홍 내려가는 선 = 하락 추세선(고점 두 개를 이음). 아래면 하락 중 · 위로 봉 마감하면 반등 시작",
    "두 분홍선이 좁아지면 곧 한쪽으로 터짐 → 터지는 쪽을 따라감",
    "주황 선 = VWAP(오늘 이 장의 평균 매수 단가). 위에 있으면 사는 쪽 우위 · 아래면 파는 쪽 우위",
    "거래량 칸 위 분홍 띠 = RSI. 70 넘으면 과열(추격 조심) · 30 밑이면 과매도",
    "회색 점선 = 전날 종가 · 선 끝 이름표에 할 일이 적혀 있음"]); }
  (function () { var P = CanvasRenderingContext2D.prototype, fr = P.fillRect, ft = P.fillText;
    function inX(c) { try { return c.canvas && c.canvas.closest && c.canvas.closest(".xlc"); } catch (e) { return null; } }
    P.fillRect = function (x, y, w, h) { if (Math.abs(this.globalAlpha - 0.75) < 0.001 && h > 0 && inX(this)) { return fr.call(this, x, y + h / 2, w, h / 2); } return fr.apply(this, arguments); };
    P.fillText = function (t, x, y) { var r = ft.apply(this, arguments);
      if (t === "거래량" && inX(this)) { try { var dpr = window.devicePixelRatio || 1, H = this.canvas.height / dpr, W = this.canvas.width / dpr, yy = Math.round(H * 0.72) + 4;
        this.save(); this.setLineDash([]); this.strokeStyle = "#A9B5C9"; this.lineWidth = 1.5; this.beginPath(); this.moveTo(0, yy); this.lineTo(W - 56, yy); this.stroke(); this.restore(); } catch (e) {}
        try { this.save(); ovl(this, inX(this)); } catch (e) {} finally { this.restore(); } }
      return r; };
  })();

  /* ── 명령 보내기 ── */
  /* 23:40 버터 "ntfy 불안 · 앱 버튼 누르면 텔레그램 봇으로": 주문 문장을 텔레그램 봇 대화창에 채워서 열고, 버터가 전송 → 봇은 버터 대화방 명령만 받음 (ntfy 안 씀) */
  var TGBOT = "MyClaudystock3_bot";
  /* 12/20 버터 "트레이닝은 그 시점에 사고팔아 수익률만": 앱 안에서만 · 살 땐 매도호가, 팔 땐 매수호가 (실제처럼) · 봇·텔레그램 안 씀 */
  function qget(s, cb) { xrq("https://api.robinhood.com/marketdata/quotes/?bounds=24_5&symbols=" + s, function (d) { var q = d && d.results && d.results[0]; if (!q) return cb(null);
      var l = +q.last_non_reg_trade_price || +q.last_extended_hours_trade_price || +q.last_trade_price; QT[s] = { b: +q.bid_price || l, a: +q.ask_price || l, l: l, t: Date.now() }; cb(QT[s]); }); }
  function trBuy(m, go) { qget(m.s, function (q) { go.disabled = false; if (!q || !(q.a > 0)) { alert("호가를 못 받았어요 · 장이 쉬는 시간일 수 있어요"); return; }
      var fx = ST.fx || 1400, stop = +m.stop, R = q.a - stop, n = Math.min(Math.floor(CAP / (q.a * fx)), stop > 0 && R > 0 ? Math.floor(RISK / (R * fx)) : 1e9);
      if (n < 1) { alert("수량이 0주예요 · 투자금이나 손절 한도를 늘려 주세요"); return; }
      var P = L.get("trpos", []), o = P.find(function (x) { return x.s === m.s; });
      if (o) { o.buy = (o.buy * o.qty + q.a * n) / (o.qty + n); o.qty += n; o.stop = stop || o.stop; }   /* 같은 종목 또 사면 추매로 합산 */
      else P.push({ s: m.s, ty: TTY, buy: q.a, qty: n, stop: stop, tp1: +m.px + (+m.px - stop) * (+m.r1 || 2), t0: Date.now(), last: q.b });
      L.set("trpos", P); L.set("tev", L.get("tev", []).concat([new Date().toTimeString().slice(0, 5) + " 🎮 " + m.s + " " + n + "주 $" + q.a + "(매도호가)" + (o ? " 추매" : "")]).slice(-30));
      toast("가상 매수 " + m.s + " " + n + "주 $" + q.a); body(); }); }
  function trSell(s) { qget(s, function (q) { var P = L.get("trpos", []), o = P.find(function (x) { return x.s === s; }); if (!o) return; if (!q || !(q.b > 0)) { alert("호가를 못 받았어요"); return; }
      var fx = ST.fx || 1400, won = Math.round((q.b - o.buy) * o.qty * fx), pct = (q.b / o.buy - 1) * 100, TR = L.get("trades", []);
      TR.push({ type: "tdone", id: "app" + Date.now(), s: s, ty: o.ty, buy: o.buy, sell: q.b, qty: o.qty, won: won, pct: Math.round(pct * 10) / 10, ts: Math.round(o.t0 / 1000), te: Math.round(Date.now() / 1000), why: "직접 팖", cost: Math.round(o.buy * o.qty * fx) });
      L.set("trades", TR.slice(-500)); L.set("trpos", P.filter(function (x) { return x.s !== s; }));
      L.set("tev", L.get("tev", []).concat([new Date().toTimeString().slice(0, 5) + " 🎮 " + s + " 팖 $" + q.b + "(매수호가) " + (won >= 0 ? "+" : "") + won.toLocaleString() + "원 " + pct.toFixed(1) + "%"]).slice(-30));
      toast(s + " 가상 매도 " + (won >= 0 ? "+" : "") + won.toLocaleString() + "원"); SUBS.forEach(function (f) { try { f(TR[TR.length - 1]); } catch (e) {} }); body(); }); }
  function trList() { return L.get("trpos", []).map(function (o) { var q = QT[o.s], b = q ? q.b : o.last, fx = ST.fx || 1400, pct = b ? (b / o.buy - 1) * 100 : 0, won = b ? Math.round((b - o.buy) * o.qty * fx) : 0, hit = o.stop && b && b <= o.stop;
      return '<div class="ps"><b>' + esc(o.s) + "</b> " + esc(o.ty || "") + " · " + o.qty + "주 평단 $" + (+o.buy).toPrecision(4) + " · 지금 $" + (b || "-") + ' <b style="color:' + (won >= 0 ? "#FF6B6B" : "#4D8DFF") + '">' + (won >= 0 ? "+" : "") + won.toLocaleString() + "원 " + pct.toFixed(1) + "%</b>" + (hit ? ' <b style="color:#F5C451">손절가 닿음</b>' : "") +
        ' <button class="sb" data-tsell="' + esc(o.s) + '">팔기</button></div>'; }).join(""); }
  setInterval(function () { if (!open_ || MODE !== "tr") return; var P = L.get("trpos", []); if (!P.length) return; var n = 0; P.forEach(function (o) { qget(o.s, function () { if (++n < P.length) return; var box = document.querySelector("#saf .pn .pss"); if (!box) return; box.innerHTML = "<b>진행 중</b>" + trList(); box.querySelectorAll("[data-tsell]").forEach(function (b) { b.onclick = function () { trSell(b.dataset.tsell); }; }); }); }); }, 8000);
  function cmdText(m) { var tr = m.cmd === "tbuy" || /^t(sellall|cancel)$/.test(m.cmd), hd = tr ? "트레이닝 " : "";  /* 23:43 버터 "반자동이라고 쓸 필요 없잖아" */
    if (m.cmd === "buy" || m.cmd === "tbuy") return hd + "사기 " + m.s + " " + m.px + " 손절 " + m.stop + (tr ? " 유형 " + (m.ty || "바닥") : "") + " 익절 " + (m.r1 || 2) + " " + (m.r2 || 3) + (tr ? " 시간 " + (m.ttl || 600) : " 위험 " + (m.risk || 1000) + " 한도 " + (m.cap || 30000) + " 시간 " + (m.ttl || 180));
    return hd + (/sellall/.test(m.cmd) ? "팔기 " : "취소 ") + m.s; }
  function sendCmd(m) {
    if (m.cmd === "ping") { poll(); return Promise.resolve(); }
    var t = cmdText(m); try { navigator.clipboard && navigator.clipboard.writeText(t); } catch (e) {}
    location.href = "https://t.me/" + TGBOT + "?text=" + encodeURIComponent(t);
    return Promise.resolve(t);
  }
  /* 봇 상태·기록은 레이더 자료(sa)로 10초마다 받음 */
  var PT = 0;
  function poll() { fetch("__radar.json?_=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) { var a = j && j.sa; if (!a) return;
      if (!ST.t || (a.t || 0) >= (ST.t || 0)) ST = a; EV = (a.log || []).slice(-30); L.set("saev", EV); L.set("tev", (a.tlog || []).slice(-30));
      var TR = L.get("trades", []), nw = []; (a.tdl || []).forEach(function (o) { if (!TR.some(function (x) { return x.id === o.id; })) { TR.push(o); nw.push(o); } }); if (nw.length) L.set("trades", TR.slice(-500));
      fabTxt(); if (open_) body(); nw.concat([a]).forEach(function (o) { SUBS.forEach(function (f) { try { f(o); } catch (er) {} }); }); }).catch(function () {}); }
  function listen() {
    if (!PT) { PT = setInterval(poll, 10000); poll(); } return;
    if (es || !KEY || !window.EventSource) return;
    topics().then(function (t) {
      /* 12시간 치를 받되 같은 메시지는 한 번만 (앱을 다시 열 때 기록이 겹치던 것) · 트레이닝 결과(tdone)는 폰에 쌓음 */
      var SEEN = L.get("saseen", []), sset = {}; SEEN.forEach(function (k) { sset[k] = 1; });
      es = new EventSource("https://ntfy.sh/" + t[1] + "/sse?since=12h");
      es.onmessage = function (e) {
        try { var m0 = JSON.parse(e.data), o = JSON.parse(m0.message || "{}"); } catch (x) { return; }
        if (o.type === "state") { if (!ST.t || (o.t || 0) >= (ST.t || 0)) ST = o; }
        else { if (sset[m0.id]) return; sset[m0.id] = 1; SEEN.push(m0.id); if (SEEN.length > 600) SEEN = SEEN.slice(-400); L.set("saseen", SEEN);
          if (o.type === "ev") { EV = EV.concat([o.msg]).slice(-30); L.set("saev", EV); }
          else if (o.type === "tev") { var TE = L.get("tev", []).concat([o.msg]).slice(-30); L.set("tev", TE); }
          else if (o.type === "tdone") { var TR = L.get("trades", []); if (!TR.some(function (x) { return x.id === o.id; })) { TR.push(o); L.set("trades", TR.slice(-500)); } } }
        fabTxt(); if (open_) body(); SUBS.forEach(function (f) { try { f(o); } catch (er) {} });
      };
      setTimeout(function () { sendCmd({ cmd: "ping" }).catch(function () {}); }, 800);
    });
  }

  /* ── 화면 ── */
  var root = document.createElement("div"); root.id = "saf"; var open_ = false;
  /* 17:30 반자동 동그라미 없앰 → 19:29 버터 "노란 버튼을 트레이닝으로" · 메인 화면에만 */
  /* 버터 12/29 "노란색 트레이닝 버튼을 나우라는 이름으로 해서 … 지금 당장 봐야 되는 거 그 내용으로": 글자와 누름은 fast.js가 정함(__nowFab). 트레이닝 창은 트레이닝룸 탭의 단추(index.html#tr)로 엶 */
  var T00 = Date.now();
  function fabTxt() { if (open_) return; var h = document.getElementById("bxhead") ? "" : window.__nowFab ? window.__nowFab() : Date.now() - T00 < 2e4 ? '<button class="fab">나우<small>준비 중</small></button>' : '<button class="fab">🎮<small>트레이닝</small></button>'; if (root.innerHTML !== h) root.innerHTML = h; }
  function f4(v) { return v >= 1 ? v.toFixed(2) : v.toFixed(4); }
  function calc() {
    var px = parseFloat($("#sapx").value), sp = parseFloat($("#sast").value), r1 = parseFloat($("#sar1").value), r2 = parseFloat($("#sar2").value), fx = ST.fx || 1400, o = $("#saca"), g = $("#sago");
    if (!(px > 0 && sp > 0 && sp < px)) { o.innerHTML = '<span class="w">매수가와 손절가(매수가보다 낮게)를 넣어 주세요</span>'; g.disabled = true; return; }
    var R = px - sp, w = R / px, q = Math.floor(RISK / (R * fx)), qc = Math.floor(CAP / (px * fx)), cap = q > qc; q = Math.min(q, qc);
    if (w < 0.01 || w > 0.5) { o.innerHTML = '<span class="w">손절폭 ' + (w * 100).toFixed(1) + "% · 1~50%만 돼요</span>"; g.disabled = true; return; }
    if (q < 1) { o.innerHTML = '<span class="w">1주가 투자금보다 비싸거나 손절 한도가 너무 작아요</span>'; g.disabled = true; return; }
    o.innerHTML = "<b>" + q + "주</b> · 약 <b>" + Math.round(q * px * fx).toLocaleString() + "원</b>" + (cap ? '<span class="w">(투자금 ' + CAP / 10000 + '만까지)</span>' : '<span class="w">(손절 한도 ' + RISK.toLocaleString() + '원에 맞춤)</span>') + " · 손절 −" + (w * 100).toFixed(1) + "% (<b>−" + Math.round(q * R * fx).toLocaleString() + "원</b>)" +
      "<br>익절 $" + f4(px + R * r1) + " (+" + (w * r1 * 100).toFixed(0) + "%) 절반 · $" + f4(px + R * r2) + " (+" + (w * r2 * 100).toFixed(0) + "%) 나머지 · " + (MODE === "tr" ? "10분" : "3분") + " 안 미체결 취소";
    g.disabled = false;
  }
  /* 19:29 버터 "트레이닝은 메인 하단 노란 버튼으로" · 19:23 "창 너무 커 · 위쪽에 바짝 · 현재가로" → 한 창을 두 가지로: ⚡ 반자동(실제 주문) / 🎮 트레이닝(가상) */
  var MODE = "sa", TTY = L.get("tty", "바닥");
  var TY = { "바닥": { d: "1주 최저·매물대 하단", base: "바닥가", buy: 1.01, stop: 0.97, r1: 2, r2: 3 }, "투매": { d: "급락 뒤 두 번째 바닥", base: "두 번째 바닥", buy: 1.01, stop: 0.97, r1: 1.5, r2: 3 },
    "5🧡": { d: "1주 최저 +4% 안", base: "1주 최저가", buy: 1.02, stop: 0.95, r1: 3, r2: 5 }, "돌파": { d: "알림 1분 안 · 2주 뒤 권장", base: "돌파봉 저가", buy: null, stop: 0.98, r1: 1.5, r2: 2 } };
  window.bixTY = TY;
  function tk(p, up) { var u = p < 1 ? 10000 : 100; return (up ? Math.ceil(p * u - 1e-9) : Math.floor(p * u + 1e-9)) / u; }
  function opt(vals, sel) { return vals.map(function (v) { return "<option" + (String(v) === String(sel) ? " selected" : "") + ">" + v + "</option>"; }).join(""); }
  function body() {
    var pn = $("#saf .pn"); if (!pn) return; var tr = MODE === "tr", C = TY[TTY];
    var md = tr ? '<span class="md paper">가상 · 주문 없음</span>' : ST.mode === "real" ? '<span class="md real">실전</span>' : ST.mode === "paper" ? '<span class="md paper">가상</span>' : ST.mode === "off" ? '<span class="md">꺼짐</span>' : (ST.t ? '<span class="md">?</span>' : '<span class="md">불러오는 중</span>');
    var ps = (ST.pos || []).filter(function (p) { return !!p.train === tr; }).map(function (p) {
      var st = { buy: "매수 대기", hold: "보유", exit: "파는 중" }[p.st] || p.st, c = tr ? (p.st === "buy" ? "tcancel" : "tsellall") : (p.st === "buy" ? "cancel" : "sellall");
      return '<div class="ps"><b>' + esc(p.s) + "</b> " + (p.ty ? esc(p.ty) + " " : "") + st + " · " + (p.st === "buy" ? p.qty + "주 $" + p.px : (p.left || 0) + "주") + " · 손절 $" + p.stop + " · 목표 $" + p.tp1 + "/$" + p.tp2 + (p.last ? " · 지금 $" + p.last : "") +
        ' <button class="sb" data-c="' + c + '" data-s="' + esc(p.s) + '">' + (p.st === "buy" ? "취소" : "지금 팔기") + "</button></div>"; }).join("");
    var keyBox = 1 ? "" : '<div class="calc"><b>처음 한 번 · 기기 등록</b> 텔레그램 봇에 <b>반자동 등록</b> → 받은 코드 붙여 넣기<div class="r2" style="grid-template-columns:1fr auto;margin-top:4px"><input id="sakey" placeholder="32자리 코드" autocomplete="off"><button class="sb" id="sakok">등록</button></div></div>';
    if (tr) ps = trList();
    var evs = tr ? L.get("tev", []) : EV;
    pn.className = "pn " + (tr ? "tr" : "sa");
    pn.innerHTML = '<div class="hd"><b>' + (tr ? "🎮 트레이닝" : "⚡ 반자동") + "</b>" + md + '<button class="x">닫기</button></div>' + keyBox +
      (tr ? '<div class="tys">' + Object.keys(TY).map(function (k) { return '<button data-t="' + k + '" class="' + (k === TTY ? "on" : "") + '">' + k + "</button>"; }).join("") + "</div>" : "") +
      '<div class="r3"><div><label>종목</label><input id="sasy" value="' + esc(SYM) + '" autocapitalize="characters"></div>' +
      (tr ? '<div><label>' + esc(C.base) + ' $</label><input id="sabp" inputmode="decimal"></div>' : "") +
      '<div><label>매수가 $</label><input id="sapx" inputmode="decimal"></div>' + (tr ? "" : '<div><label>손절가 $</label><input id="sast" inputmode="decimal"></div>') + "</div>" +
      (tr ? '<div class="r3"><div><label>손절가 $</label><input id="sast" inputmode="decimal"></div>' : '<div class="r3">') +
      '<div><label>투자금</label><select id="sacap">' + [30000, 50000, 70000, 100000].map(function (v) { return '<option value="' + v + '"' + (v === CAP ? " selected" : "") + ">" + v / 10000 + "만</option>"; }).join("") + '</select></div>' +
      '<div><label>손절 한도</label><select id="sarisk">' + [1000, 2000, 3000, 5000].map(function (v) { return '<option value="' + v + '"' + (v === RISK ? " selected" : "") + ">" + v.toLocaleString() + "원</option>"; }).join("") + '</select></div>' +
      '<div><label>익절 ×</label><select id="sarr">' + [[1.5, 3], [2, 3], [2, 4], [3, 5], [1.5, 2]].map(function (p) { var sel = tr ? (p[0] === C.r1 && p[1] === C.r2) : (p[0] === 2 && p[1] === 3); return '<option value="' + p[0] + "," + p[1] + '"' + (sel ? " selected" : "") + ">×" + p[0] + "·×" + p[1] + "</option>"; }).join("") + '</select><input type="hidden" id="sar1"><input type="hidden" id="sar2"></div>' + (tr ? "" : "<div></div>") + "</div>" +
      '<div class="hi" id="sakk"></div><div class="calc" id="saca"></div><button class="go" id="sago" disabled>' + (tr ? "🎮 가상으로 사기" : "⚡ 사기 (패턴 확인)") + '</button><div class="pat"></div>' +
      (ps ? '<div class="pss"><b>진행 중</b>' + ps + "</div>" : "") + (evs.length ? '<div class="ev">' + evs.slice(-4).reverse().map(esc).join("<br>") + "</div>" : "");
    $(".x", pn).onclick = function () { open_ = false; fabTxt(); };
    $("#sacap").onchange = function () { CAP = +this.value; L.set("cap", CAP); calc(); }; $("#sarisk").onchange = function () { RISK = +this.value; L.set("risk", RISK); calc(); };
    var rr = function () { var v = $("#sarr").value.split(","); $("#sar1").value = v[0]; $("#sar2").value = v[1]; calc(); }; $("#sarr").onchange = rr; rr();
    ["#sapx", "#sast"].forEach(function (k) { $(k).oninput = calc; $(k).onchange = calc; });
    if (tr) { $("#sabp").oninput = function () { var b = parseFloat(this.value); if (b > 0) { if (C.buy) $("#sapx").value = tk(b * C.buy, true); $("#sast").value = tk(b * C.stop); } calc(); };
      pn.querySelector(".tys").onclick = function (e) { var b = e.target.closest("button[data-t]"); if (!b) return; TTY = b.dataset.t; L.set("tty", TTY); var sy = $("#sasy").value; body(); $("#sasy").value = sy; var c2 = TY[TTY]; toast(TTY + " · " + c2.d + (c2.buy ? " · 매수 +" + Math.round((c2.buy - 1) * 100) + "% · 손절 −" + Math.round((1 - c2.stop) * 100) + "%" : " · 매수 = 매도1호가")); }; }
    $("#sasy").onchange = function () { SYM = this.value.trim().toUpperCase(); this.value = SYM; hint(); };
    if ($("#sakok")) $("#sakok").onclick = function () { var v = ($("#sakey").value || "").trim(); if (!/^[0-9a-f]{32}$/.test(v)) { alert("코드가 32자리가 아니에요"); return; } KEY = v; L.set("sakey", v); listen(); body(); };
    pn.querySelectorAll("[data-tsell]").forEach(function (b) { b.onclick = function () { trSell(b.dataset.tsell); }; });
    pn.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { var c = b.dataset.c, s = b.dataset.s;
      if (!confirm(s + (/cancel/.test(c) ? " 매수 취소할까요?" : (tr ? " 지금 가상으로 팔까요?" : " 지금 매수1호가로 전량 매도할까요?")))) return;
      sendCmd({ cmd: c, s: s }).then(function () { toast("텔레그램에서 전송을 눌러 주세요"); }); }; });
    $("#sago").onclick = function () {
      var m = { cmd: tr ? "tbuy" : "buy", s: ($("#sasy").value || "").trim().toUpperCase(), px: $("#sapx").value.trim(), stop: $("#sast").value.trim(), r1: $("#sar1").value, r2: $("#sar2").value, risk: String(RISK), cap: String(CAP), ttl: String(tr ? 600 : TTL) };
      if (tr) m.ty = TTY;
      if (!/^[A-Z.]{1,6}$/.test(m.s)) { alert("종목을 확인해 주세요"); return; }
      var go = this; go.disabled = true;
      var send = function () { sendCmd(m).then(function () { var line = "→ " + m.s + (tr ? " " + TTY : "") + " $" + m.px + " 손절 $" + m.stop + " 보냄"; if (tr) L.set("tev", L.get("tev", []).concat([line]).slice(-30)); else { EV = EV.concat([line]); L.set("saev", EV); } toast("텔레그램에서 전송을 눌러 주세요"); go.disabled = false; body(); })
        .catch(function (e) { alert("못 보냄 · " + e.message); go.disabled = false; }); };
      if (tr) { trBuy(m, go); return; } pattern(function (ok, why) { if (!ok) { go.disabled = false; if (why) alert(why); return; } send(); });
    };
    if (PRE) { $("#sapx").value = PRE.px || ""; $("#sast").value = PRE.stop || ""; if (PRE.r1) $("#sar1").value = String(PRE.r1); if (PRE.r2) $("#sar2").value = String(PRE.r2); PRE = null; }
    hint(); calc();
  }
  /* 봇 한투 가격이 없는 종목: 앱과 같은 통로로 로빈후드 현재가 · 데이장엔 한투와 다를 수 있다고 표시 */
  function rhPx(s, h) {
    xrq("https://api.robinhood.com/marketdata/quotes/?bounds=24_5&symbols=" + s, function (d) {
      var q = d && d.results && d.results[0]; if (!q) { h.textContent = "현재가를 못 받았어요 · 직접 넣어 주세요"; return; }
      var l = +q.last_non_reg_trade_price || +q.last_extended_hours_trade_price || +q.last_trade_price;
      if (q.venue_last_non_reg_trade_time && q.venue_last_trade_time && Date.parse(q.venue_last_trade_time) > Date.parse(q.venue_last_non_reg_trade_time)) l = +q.last_trade_price || l;
      if (!l) { h.textContent = "현재가를 못 받았어요 · 직접 넣어 주세요"; return; }
      var bd = +q.bid_price, ak = +q.ask_price, spr = bd > 0 && ak > 0 ? (ak - bd) / ak : 0; QT[s] = { b: bd, a: ak, l: l, t: Date.now() };
      h.innerHTML = "로빈 현재가 $" + l + " · 매수 $" + (bd || "-") + " / 매도 $" + (ak || "-") + (dayNow() ? " <b style='color:#F5C451'>· 데이장이라 한투 가격과 다를 수 있어요</b>" : "") +
        (spr > 0.05 ? "<br><b style='color:#FF6B6B'>⚠️ 호가 차이 " + (spr * 100).toFixed(1) + "% · 사자마자 그만큼 손해로 시작</b>" : "");   /* 12/18 버터 EJH */
      var ip = $("#sapx"); if (ip && !ip.value) { ip.value = MODE === "tr" && ak ? ak : l; }
      var sp = $("#sast"); if (sp && !sp.value && +ip.value > 0) { sp.value = tk(+ip.value * (MODE === "tr" && TY[TTY] && TY[TTY].stop && !TY[TTY].buy ? TY[TTY].stop : 0.85)); sp.title = "자동 · 고쳐도 돼요"; }  /* 12/18 버터 "손절가 자동": 기본 −15% · 유형 규칙이 있으면 그 값 */
      calc(); });
  }
  var QT = {};
  window.bixRhPx = function (s, el, set) { rhPx(s, el || document.createElement('div')); };
  function hint() {
    var s = ($("#sasy") || {}).value, h = $("#sakk"); if (!s || !h) return;
    fetch("__radar.json?_=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
      var k = (j.kk || {})[s]; if (!k) { rhPx(s, h); return; }
      var age = Math.round(Date.now() / 1000 - k.t);
      h.innerHTML = (k.mkt === "kakao" ? "한투 데이장" : "미국") + " 호가 매수 $" + k.bid + " / 매도 $" + k.ask + " · 체결 $" + k.px + " · " + age + "초 전";
      if (!$("#sapx").value && k.px && age < 120) { $("#sapx").value = k.px; calc(); }   /* 15:45 버터 "현재가로 나오게" */
    }).catch(function () { h.textContent = "호가 정보 못 받음 · 가격을 직접 넣어 주세요"; });
  }
  root.addEventListener("click", function (e) {
    if (e.target.closest(".fab") && !window.__nowFab && Date.now() - T00 < 2e4 && !document.body.classList.contains("bx-fs")) return;   // 켜진 직후에 나우를 눌러도 트레이닝으로 안 감 (버터 12/29)
    if (e.target.closest(".fab")) openTR(inView() || SYM || "");
  });
  function boot() { if (BETA) { setInterval(function () { fsFix(); kkFix(); }, 500); return; } lockScreen(); navFix(); ttBar(); document.body.appendChild(root); fabTxt(); topBtn(); listen();
    new MutationObserver(function () { if (!document.body.contains(root)) document.body.appendChild(root); topBtn(); }).observe(document.body, { childList: true, subtree: false }); setInterval(function () { topBtn(); tpWatch(); cpFix(); navFix(); ttBar(); autoFix(); fsFix(); newsFix(); kkFix(); }, 1000); }
  if (!BETA && location.hash === "#tr") setTimeout(function () { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} openTR(inView() || SYM || ""); }, 1500);
  if (document.body) boot(); else document.addEventListener("DOMContentLoaded", boot);
})();
