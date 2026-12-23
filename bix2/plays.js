/* BiX 베타 · 다른 판들의 규칙: 투매판, 바닥판, 5🧡판 (아이 12/23, 버터 "대장판 말고 다른 판들도 넣어 달라… 대장판처럼 세세하게 매매법을 가이드")
   화면과 모의시험(butter-team 연구/판별_모의시험.mjs)이 이 파일 하나를 같이 써요. 봉 모양은 engine.js와 같아요.
   유형의 뜻은 트레이닝룸의 유형별 매매 순서에서 가져왔어요. 끝난 봉만 보고, 주문은 여기서 내지 않아요. */
(function (g, f) { if (typeof module === "object" && module.exports) module.exports = f(require("./engine.js")); else g.BXP = f(g.BXE); })(typeof self !== "undefined" ? self : this, function (E) {
  "use strict";
  var PL = {
    tm: { id: "tm", name: "투매", fall: .20, win: 30, up: .05, near: .03, brk: .03, life: 60, far: .10 },          // 30분 안 급락 · 첫 반등 · 두 번째 바닥이 첫 바닥에서 얼마 안 · 깨짐 · 몇 분 안에 · 바닥에서 이만큼 넘게 오르면 안 쫓음
    bd: { id: "bd", name: "바닥", near: .04, max: .10, dry: .5, hold: 10, far: .04 },                             // 1주 최저에서 얼마 안 · 오늘 이만큼 넘게 오른 종목은 뺌 · 거래가 앞 2시간의 절반 밑 · 바닥 지킨 분
    lo: { id: "lo", name: "5🧡", near: .04, hold: 30, far: .04, deep: .60 }                                       // 1주 최저를 찍음 · 거기서 얼마 안 · 새 저점 없이 버틴 분 · 25일 평균보다 이만큼 넘게 빠졌으면 뺌 (버터 12/23)
  };
  function turn(a, b) { return !!a && b[4] > b[1] && b[4] > a[2]; }                                                // 오르는 봉이 앞 봉의 꼭대기를 넘음
  function cash(A, i, m0, m1) { var s = 0; for (; i >= 0 && A[i][0] >= m0; i--) if (A[i][0] < m1) s += A[i][4] * A[i][5]; return s; }
  /* 한 종목의 봉을 하나씩 따라감. c = {wk: 오늘 전 5거래일의 최저가, pc: 전날 종가, ma: 오늘 전 25거래일 종가 평균(모르면 0, 그때는 안 뺌)}
     → {step 0~4, L 바닥, Lm 바닥이 나온 분, H, L1, sigs: [{m, c, L, H}], why} · step 4 = 지금 돌아섬 */
  function scan(id, A, c, h) {
    var P = PL[id], o = { id: id, step: 0, L: 0, Lm: 0, H: 0, L1: 0, B: 0, sigs: [], why: "", i: -1 }, st = 0, i, j, t0 = 0, day = Infinity, dm = 0, top = 0, on = false;
    for (i = 0; i < A.length; i++) {
      var b = A[i], a = A[i - 1], m = b[0], sig = false; o.why = "";
      if (b[3] < day) { day = b[3]; dm = m; } if (b[2] > top) top = b[2];
      if (id === "tm") {
        if (st > 0 && m - t0 > P.life && st < 4) st = 0; if (st > 1 && b[2] >= o.H) st = 0;
        if (st === 4) st = b[3] < o.L * (1 - P.brk) ? 0 : m - o.sm > 10 ? 0 : 4;
        if (st < 1) { var w = 0; for (j = i - 1; j >= 0 && A[j][0] >= m - P.win; j--) if (A[j][2] > w) w = A[j][2]; if (w && b[3] <= w * (1 - P.fall)) { st = 1; o.H = w; o.L1 = b[3]; o.Lm = t0 = m; o.B = 0; } }
        else if (st === 1) { if (b[3] < o.L1) { o.L1 = b[3]; o.Lm = t0 = m; } else if (b[2] >= o.L1 * (1 + P.up)) { st = 2; o.B = b[2]; } }
        else if (st === 2 || st === 3) {
          if (b[3] < o.L1 * (1 - P.brk)) { st = 1; o.L1 = b[3]; o.Lm = t0 = m; }
          else if (st === 2) { if (b[2] > o.B) o.B = b[2]; if (b[3] <= o.L1 * (1 + P.near)) { st = 3; o.L = b[3]; o.Lm = m; } }
          else if (b[3] < o.L) { o.L = b[3]; o.Lm = m; }
          else if (turn(a, b) && b[4] <= o.L * (1 + P.far)) { st = 4; sig = true; }
        }
        if (st === 1) o.L = o.L1; o.step = st;
      } else {
        o.H = top; o.L = day; o.Lm = dm; var near, s = 0, held = m - dm >= P.hold;
        if (!(c.wk > 0)) { o.why = "wk"; o.step = 0; continue; }
        if (P.deep && c.ma > 0 && b[4] < c.ma * (1 - P.deep)) { o.why = "deep"; o.step = 0; continue; }
        near = b[4] <= (id === "lo" ? day : Math.min(c.wk, day)) * (1 + P.near) && b[4] >= Math.min(c.wk, day);
        if (id === "lo") { if (day <= c.wk) s = 1; if (s && near) s = 2; if (s === 2 && held) s = 3; }
        else { if (c.pc > 0 && top / c.pc - 1 > P.max) o.why = "up"; else { if (near) s = 1; var x = cash(A, i, m - 30, m + 1) / 30, y = cash(A, i, m - 150, m - 30) / 120; if (s && y > 0 && x < y * P.dry) s = 2; if (s === 2 && held) s = 3; } }
        if (s === 3 && turn(a, b) && b[4] <= day * (1 + P.far)) { s = 4; if (!on) sig = true; } on = s === 4 || on && s >= 2; o.step = s;
      }
      if (sig) { o.sm = m; if (!h || m >= h.mFrom && m < h.mTo) o.sigs.push({ m: m, c: b[4], L: o.L, H: o.H, i: i }); }
    }
    return o;
  }
  return { PL: PL, scan: scan, turn: turn };
});
