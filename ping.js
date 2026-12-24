/* 관심 종목 살 값 알람 (아이 12/24, 버터 "내가 그거 관심이었나? … 내가 담으면 해당 종목이 내가 사고자 하는 가격의 닿으면 소리로 알람 올 수 있게 해 줘")
   값은 버터가 적은 것만 씀. 메인과 베타가 같이 씀. 앱이 앞에 켜져 있을 때만 봄(안 보이면 폰이 화면을 멈춤). 돌아오면 비운 사이 닿은 것도 한투 1분봉으로 찾아서 울림
   로빈후드 현재가 3초마다, 한투 1분봉은 한 종목씩 5초마다(데이장에 로빈 값이 없어도 됨). 한 번 울리면 끝, 값을 다시 적으면 다시 봄. 저장 bx:ping, 이 폰에만. 주문은 안 함 */
(function (g, f) { var c = f(); if (typeof module === "object" && module.exports) module.exports = c; else { g.BXPG = c; c.start(); } })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  /* 닿았는지. x = {p 살 값, up 올라와서 닿기를 보는지, t 적은 시각}. 값 하나나 봉 [시각,시,고,저,종] */
  function hit(x, v) { return v > 0 && (x.up ? v >= x.p : v <= x.p); }
  /* 적은 뒤에 시작한 봉만 꼬리로 봄. 적던 그 1분은 적기 전 값이 섞여서 끝난 값만 */
  function hitBar(x, B) { for (var i = 0; i < B.length; i++) { var b = B[i]; if (!(b[4] > 0) || b[0] + 6e4 <= x.t) continue; if (b[0] < x.t ? i === B.length - 1 && hit(x, b[4]) : hit(x, x.up ? b[2] : b[3])) return b; } return null; }
  var KEY = "bx:ping", Q = {}, qAt = 0, kAt = 0, kb = 0, TURN = {}, AC = null, OS = [], VT = [], EX = { 201: ["NAS", "BAQ"], 200: ["NYS", "BAY"], 202: ["AMS", "BAA"] };
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function save(A) { try { localStorage.setItem(KEY, JSON.stringify(A)); return true; } catch (e) { return false; } }
  function px(v) { return v > 0 ? "$" + (v < 1 ? v.toFixed(4).replace(/0{1,2}$/, "") : v.toFixed(2)) : "—"; }
  function hm(t) { return new Date(t + 324e5).toISOString().slice(11, 16); }
  function price(s) { var q = Q[s]; return q && Date.now() - q.t < 6e4 ? q.p : 0; }
  function get(s) { return load()[s] || null; }
  function set(s, p, now) { if (!/^[A-Z.]{1,8}$/.test(s) || !(p > 0) || !isFinite(p)) return false; var A = load(); now = now || price(s); A[s] = { p: p, up: now > 0 ? now < p : null, t: Date.now() }; qAt = 0; unlock(); return save(A); }
  function off(s) { var A = load(); if (A[s]) { delete A[s]; save(A); } var n = document.querySelector('#bxpg [data-pg="' + s + '"]'); if (n) { n.remove(); shut(); } }
  function live() { var A = load(); return Object.keys(A).filter(function (s) { return !A[s].hit; }); }
  function ask(fn, args, f) { if (window.BXAC && BXAC.ask) return BXAC.ask(fn, args, f); if (window.BX && BX.xrn) return BX.xrn(fn, args, 14e3).then(f, function () { f(null); }); f(null); }
  /* 소리: 대장 볼레로와 다른 종소리 두 음, 20초. 종 단추와 따로 (버터가 값을 적은 것이 켠 것) */
  function unlock() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) {} }
  function hush() { OS.forEach(function (o) { try { o.stop(); } catch (e) {} }); VT.forEach(clearTimeout); OS = []; VT = []; try { navigator.vibrate && navigator.vibrate(0); } catch (e) {} }
  function ring(s) {
    hush(); unlock(); try { navigator.vibrate && navigator.vibrate([400, 150, 400, 150, 400, 150, 400]); } catch (e) {}
    try { for (var i = 0; i < 26; i++) { var o = AC.createOscillator(), g = AC.createGain(), a = AC.currentTime + .05 + i * .77; o.type = "triangle"; o.frequency.value = i % 2 ? 988 : 1319; g.gain.setValueAtTime(.001, a); g.gain.linearRampToValueAtTime(.3, a + .02); g.gain.exponentialRampToValueAtTime(.001, a + .72); o.connect(g); g.connect(AC.destination); o.start(a); o.stop(a + .74); OS.push(o); } } catch (e) {}
    [1500, 9000].forEach(function (d) { VT.push(setTimeout(function () { try { if (window.XRN && XRN.speak) XRN.speak("Buy price. " + s.split("").join(" ")); } catch (e) {} }, d)); });
  }
  function shut() { var b = document.getElementById("bxpg"); if (b && !b.children.length) { b.remove(); hush(); } }
  function show(s, x) {
    var b = document.getElementById("bxpg"), r = document.createElement("div"), t = document.createElement("div"), h = document.createElement("b"), m = document.createElement("small"), k = document.createElement("button"); if (!b) { b = document.createElement("div"); b.id = "bxpg"; b.setAttribute("role", "alert"); document.body.appendChild(b); }
    r.className = "pg-r"; r.dataset.pg = s; h.textContent = "🔔 " + s + " 살 값 " + px(x.p) + "에 닿았어요"; m.textContent = hm(x.hit.t) + " " + x.hit.by + " " + px(x.hit.v) + ". 바닥이 안 깨지는지 보고, 급하게 쫓지 않아요"; k.type = "button"; k.textContent = "끄기"; k.onclick = function (e) { e.stopPropagation(); r.remove(); hush(); shut(); };
    t.append(h, m); r.append(t, k); b.append(r);
  }
  function fire(s, v, by, t) { var A = load(), x = A[s]; if (!x || x.hit) return; x.hit = { t: t || Date.now(), v: v, by: by }; save(A); show(s, x); ring(s); }
  function look(s, v, by) { var A = load(), x = A[s]; if (!x || x.hit || !(v > 0)) return; if (x.up == null) { x.up = v < x.p; save(A); } if (hit(x, v)) fire(s, v, by); }
  function code(s, x, day) { var i = ((window.__xD && window.__xD.items) || []).filter(function (o) { return o.s === s; })[0], m = i && /\/info\/(20[012])\//.exec(i.url || ""), n = m ? m[1] : x.ex || [201, 200, 202][(TURN[s] || 0) % 3]; return [n, EX[n][day ? 1 : 0]]; }
  function tick() {
    if (document.hidden) return; var L = live(), n = Date.now(); if (!L.length) return;
    if (n - qAt >= 3e3) { qAt = n; var reg = window.BXE ? BXE.zone(n).k === "reg" : window.BXLD && BXLD.night ? BXLD.night(n).k === "reg" : false;
      for (var i = 0; i < L.length; i += 20) ask("req", ["https://api.robinhood.com/marketdata/quotes/?bounds=24_5&symbols=" + L.slice(i, i + 20).join(",")], function (d) { ((d && d.results) || []).forEach(function (q) { var p = q && q.symbol ? (reg ? +q.last_trade_price : +q.last_non_reg_trade_price || +q.last_extended_hours_trade_price || +q.last_trade_price) : 0; if (p > 0) { Q[q.symbol] = { p: p, t: Date.now() }; look(q.symbol, p, "로빈"); } }); }); }
    var on = false; try { on = !!(window.XRN && XRN.kisOn && XRN.kisOn() && XRN.kisChart1); } catch (e) {} if (!on || kb && n - kb < 2e4 || n - kAt < 5e3) return;
    var s = L.sort(function (a, b) { return (Q["k" + a] || 0) - (Q["k" + b] || 0); })[0], x = get(s), h = new Date(n + 324e5).getUTCHours(), c = code(s, x, h >= 10 && h < 18); Q["k" + s] = kAt = kb = n;
    ask("kisChart1", [c[1], s], function (d) {
      kb = 0; var B = (d && d.b || []).slice().sort(function (a, b) { return a[0] - b[0]; }), l = B[B.length - 1], A = load(), y = A[s], b; if (!l || !y || y.hit) { if (!l) TURN[s] = (TURN[s] || 0) + 1; return; } if (y.ex !== c[0]) { y.ex = c[0]; save(A); }
      if (y.up == null && Date.now() - l[0] < 18e4) { y.up = l[4] < y.p; save(A); } if (y.up == null) return; b = hitBar(y, B); if (b) fire(s, b[0] < y.t ? b[4] : y.up ? b[2] : b[3], "한투", Math.max(b[0], y.t)); });
  }
  function start() {
    if (!window.XRN) return; var c = document.createElement("style"); c.textContent = "#bxpg{position:fixed;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top));z-index:9999;display:grid;gap:8px}#bxpg .pg-r{display:flex;align-items:center;gap:10px;background:#16243C;border:2px solid #F5C451;border-radius:16px;padding:12px;color:#E8EEF8;box-shadow:0 8px 24px rgba(0,0,0,.5)}#bxpg .pg-r div{flex:1;min-width:0}#bxpg b{display:block;font-size:16px;color:#F5C451}#bxpg small{display:block;font-size:12.5px;line-height:1.45;margin-top:3px;color:#C9D3E4}#bxpg button{font:inherit;font-size:15px;font-weight:700;min-height:44px;padding:0 16px;border:0;border-radius:12px;background:#F5C451;color:#0B1628;white-space:nowrap}"; document.head.appendChild(c);
    document.addEventListener("click", function () { if (live().length) unlock(); }, true); document.addEventListener("visibilitychange", function () { if (!document.hidden) { qAt = kAt = 0; } }); setInterval(tick, 1000); tick();
  }
  return { hit: hit, hitBar: hitBar, set: set, off: off, get: get, live: live, price: price, px: px, start: start };
});
