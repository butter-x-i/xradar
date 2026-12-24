/* 종목 정보 줄: 모든 판의 모든 종목 카드가 똑같이 쓰는 한 덩어리 (아이, 버터 12/23 "해당 정보들은 다 모든 페이지에 다 들어갈 수 동일하게 들어가도록")
   첫 줄 = 급등 이력(이모티콘과 횟수) · 분야 · 테마 / 둘째 줄 = 오늘 고점과 1주 최저에서 얼마나, 레이더 알림 횟수
   테마가 맞으면 빛남: 본 앱의 '수혜 빛'과 같은 규칙. 이 종목 뉴스(72시간) 제목의 테마가 오늘 순위에 있는 다른 종목 하나 이상과 같을 때. 계약·증자·병합·파산·실적은 테마로 안 셈
   보여 주기만 하고 규칙, 튜터, 가상 장부는 쓰지 않아요 */
(function () {
  "use strict";
  var X = window.BX, S = X.S, T = X.T, DB = null, dbAt = 0, NW = {}, ask = {}, busy = 0, at = 0, EVT = { "📝 계약·제휴": 1, "💰 증자": 1, "🔻 병합": 1, "⚠️ 파산·상폐": 1, "📊 실적": 1 };
  var TW = [['🤖 AI','\\bAI\\b|artificial intelligence|machine learning|data cent|\\bGPU|\\bLLM|agentic'],['⚛️ 양자','quantum'],
 ['₿ 코인','bitcoin|crypto|blockchain|ethereum|\\btoken|digital asset|stablecoin|solana|\\bXRP\\b|\\bBTC\\b|\\bETH\\b'],
 ['💊 바이오','\\bFDA\\b|clinical|\\btrials?\\b|phase (1|2|3|I)|\\bdrug|therap|cancer|oncolog|vaccine|biotech|patients|medical'],
 ['☢️ 원전·우라늄','nuclear|uranium|\\bSMR|reactor'],['🔋 전기차·배터리','\\bEVs?\\b|electric vehicle|batter(y|ies)|lithium|charging'],
 ['🛸 드론·방산','drone|defen[cs]e|military|pentagon|missile'],['🚀 우주','\\bspace\\b|satellite|rocket|lunar|orbit'],['🦾 로봇','robot|humanoid|autonomous'],
 ['💾 반도체','semiconductor|\\bchips?\\b|wafer'],['📡 통신','wireless|telecom|\\b5G\\b|connectivity'],['🇨🇳 중국','china|chinese|hong kong'],
 ['🤝 합병·인수','merger|acquisition|acquire|takeover|buyout|business combination|\\bSPAC'],['📝 계약·제휴','contract|agreement|partnership|collaborat|purchase order|\\baward|\\bdeal\\b|\\bLOI\\b'],
 ['💰 증자','offering|private placement|registered direct|warrants?|\\bATM\\b|financing'],['🔻 병합','reverse (stock )?split|share consolidation'],
 ['⚠️ 파산·상폐','bankrupt|chapter 11|delist|going concern|deficiency|non-?compliance'],['📊 실적','earnings|revenue|quarter|results|guidance|profit'],
 ['🌿 대마','cannabis|marijuana|hemp'],['🥇 금·광산','\\bgold\\b|mining|minerals?|rare earth|copper|silver'],['⚡ 에너지','\\boil\\b|natural gas|\\bLNG\\b|solar|hydrogen|energy|power grid']].map(function (x) { return [x[0], new RegExp(x[1], "i")]; });
  function item(s) { return S.items.filter(function (x) { return x.s === s; })[0]; }
  function load() {                                                                                                     // 분야와 시총: 본 앱 검색이 쓰는 파일 (12/18 값)
    var n = Date.now(); if (DB || n - dbAt < 6e4) return; dbAt = n; fetch("../syms.json?v=20261218").then(function (r) { return r.json(); }).then(function (j) { var o = {}; j.rows.forEach(function (r) { o[r[0]] = { k: r[4] || r[3] || "", m: +r[6] || 0 }; }); DB = o; paint(); }).catch(function () {});
  }
  X.cap = function (s) { return DB && DB[s] ? DB[s].m * 1e6 : 0; };                                                      // 모르면 0
  function dkey() { return new Date(Date.now() - 36e5).toISOString().slice(0, 10); }                                      // 본 앱과 같은 하루 (10시에 바뀜)
  function kept() { try { return JSON.parse(localStorage.getItem("thm:" + dkey()) || "{}").S || {}; } catch (e) { return {}; } }                  // 본 앱이 오늘 모아 둔 순위 종목의 테마
  function themes(s, K) { var o = {}, n = Date.now(); (NW[s] || []).forEach(function (x) { if (n - x.t < 2592e5 && (!x.rt || !x.rt.length || x.rt.indexOf(s) >= 0)) TW.forEach(function (w) { if (w[1].test(x.ti || "")) o[w[0]] = 1; }); }); ((K[s] || {}).th || []).forEach(function (t) { o[t] = 1; }); return Object.keys(o).filter(function (t) { return !EVT[t]; }); }
  function top() { return (S.rank.length ? S.rank : S.items).slice(0, 40).map(function (x) { return x.s; }); }
  X.theme = function (s) { var K = kept(), my = themes(s, K), o = {}; if (!my.length) return []; top().concat(Object.keys(K)).forEach(function (k) { if (k !== s) themes(k, K).forEach(function (t) { o[t] = 1; }); }); return my.filter(function (t) { return o[t]; }); };
  function facts(s) {
    var r = T.by[s], it = item(s) || {}, p = r ? r.last : it.rh, hi = Math.max(r && r.st ? r.st.H : 0, it.hi || 0), w = X.wk ? X.wk(s) : 0, a = it.a || [];
    return "고점 " + (p > 0 && hi > 0 ? X.pct(Math.min(0, p / hi - 1)) : "—") + " · 1주 최저 " + (p > 0 && w > 0 ? X.pct(p / w - 1) : "—") + " · 오늘 알림 " + (it.n || a.length || 0) + "번";
  }
  function html(s, full) {
    var k = DB && DB[s] ? DB[s].k : "", h = X.theme(s), more = full && X.histMore ? X.histMore(s) : "";
    return '<div class="bd1">' + (X.histChip ? X.histChip(s) : "") + (k || h.length ? '<span class="th' + (h.length ? " hot" : "") + '">' + X.esc((k ? k : "") + (h.length ? (k ? " · " : "") + h.slice(0, 2).join(" ") : "")) + "</span>" : "") + '</div><div class="sub">' + facts(s) + "</div>" + (more ? '<div class="sub">' + more + "</div>" : "");
  }
  X.histBox = function (s, full) { return X.demo.on ? "" : '<div class="info hist" data-i="' + X.esc(s) + '"' + (full ? " data-full" : "") + ">" + html(s, full) + "</div>"; };
  function boxes() { return [].slice.call(document.querySelectorAll("main .info[data-i]")); }
  function paint() { boxes().forEach(function (n) { var h = html(n.dataset.i, "full" in n.dataset); if (n.__h !== h) { n.__h = h; n.innerHTML = h; } }); }
  X.infoTick = function () {                                                                                            // 뉴스 제목은 화면에 있는 종목과 순위 앞쪽만, 3초에 하나, 종목마다 30분에 한 번 (본 앱과 같음)
    if (X.demo.on || document.hidden || !S.live || X.at !== "trade" && X.at !== "today") return; load(); var n = Date.now(), s; if (busy || n - at < 3e3) return;
    s = boxes().map(function (b) { return b.dataset.i; }).concat(top().slice(0, 20)).filter(function (k) { return /^[A-Z.]{1,8}$/.test(k) && n - (ask[k] || 0) > 18e5; })[0]; if (!s) return;
    busy = 1; at = n; ask[s] = n; X.xrn("newsY", [s]).then(function (j) { busy = 0; if (j && j.n) { NW[s] = j.n; paint(); } });
  };
  /* 이어 보기: 산 뒤 지금 구간, 볼 것, 지나온 길 (내용은 tutor.js의 relay). 들고 있는 말이 나오는 모든 자리에서 같이 씀 */
  X.relayOf = function (s, own) { return ((T.say || []).filter(function (c) { return c.s === s && !!c.own === !!own; })[0] || {}).relay; };
  X.relay = function (q) {
    if (!q) return "";
    return '<div class="rl"><ol>' + (q.re ? ["손절 쪽", "산 값 아래", "산 값 위", "팔 값 가까이"] : ["손절 쪽", "산 값 아래", "산 값 위", "1차 가까이", "절반 판 뒤"]).map(function (n, i) { return '<li class="' + (i === q.z ? "on" + (i < 1 ? " d" : i > 2 ? " u" : "") : "") + '">' + n + "</li>"; }).join("") + '</ol><p class="s">' + X.esc(q.see) + "</p>" + (q.rec ? '<p class="sub">' + X.esc(q.rec) + "</p>" : "") + '<p class="sub">' + X.esc(q.path.join(" → ")) + "</p></div>";
  };
})();
