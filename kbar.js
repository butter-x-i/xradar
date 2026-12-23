/* 한투 1분봉 한 줄 서기 (아이 12/23) · 데이장(10:00~18:00)은 로빈후드 1분봉에 거래가 안 들어 있어 한투로 받음
   한 번에 한 종목, 같은 종목은 1분에 한 번. 대장 감지(lead.js)와 바닥 반등순(floor.js)이 같이 씀. 읽기만 하고 주문은 안 씀 */
(function () {
  "use strict";
  if (!window.XRN || window.BXKB) return; var B = {}, AT = {}, X = {}, W = {}, busy = 0, EX = { 200: "BAY", 201: "BAQ", 202: "BAA" };
  function on() { try { return !!(XRN.kisOn && XRN.kisOn() && XRN.kisChart1 && window.BXAC && BXAC.ask); } catch (e) { return false; } }
  function where() { ((window.__xD && window.__xD.items) || []).forEach(function (i) { var m = /\/info\/(20[012])\//.exec(i.url || ""); if (m) X[i.s] = EX[m[1]]; }); }
  function next() {
    if (busy || !on() || document.hidden) return; var n = Date.now(), k = Object.keys(W), L = []; k.forEach(function (w) { if (n - W[w].t > 5e3) return; W[w].L.forEach(function (s) { if (L.indexOf(s) < 0) L.push(s); }); }); where();
    L = L.filter(function (s) { return X[s] && n - (AT[s] || 0) >= 6e4; }).sort(function (a, b) { return (AT[a] || 0) - (AT[b] || 0); }); if (!L.length) return; var s = L[0]; busy = 1; AT[s] = n;
    BXAC.ask("kisChart1", [X[s], s], function (d) { busy = 0; if (d && d.b && d.b.length) { var o = B[s] || (B[s] = { m: {}, t: 0 }); d.b.forEach(function (b) { if (b[4] > 0) o.m[b[0]] = b; }); o.t = Date.now(); Object.keys(o.m).forEach(function (t) { if (n - t > 864e5) delete o.m[t]; }); } else AT[s] = n - 45e3; });                                              // 실패하면 15초 뒤 다시
  }
  setInterval(next, 1000);
  /* want(이름, [종목]): 5초 안에 다시 부르지 않으면 그 줄은 멈춤 · bars(종목): [[시각ms, 시, 고, 저, 종, 거래량]…] 시간순 · tried(종목): 한 번이라도 물어봤는지 */
  window.BXKB = { on: on, want: function (w, L) { W[w] = { t: Date.now(), L: L }; }, bars: function (s) { var o = B[s]; return o ? Object.keys(o.m).map(Number).sort(function (a, b) { return a - b; }).map(function (t) { return o.m[t]; }) : []; }, at: function (s) { return B[s] ? B[s].t : 0; }, tried: function (s) { where(); return !X[s] || (AT[s] || 0) > 0 && !(busy && Date.now() - AT[s] < 1500); } };
})();
