/* 튜터의 마쯔가 방식 (아이 12/24, 버터 "튜터의 모든 매매 스타일에 마츠가 방식 … 전부 반영"). 규칙과 출처: butter-team 연구/마쯔가_튜터/규칙.md
   ① 두 번째 바닥 받기(모든 장) ② 음전배팅(데이장, 크게 쏜 것만). 버터 12/24 "튜터는 마츠가의 분신이고 마츠가처럼 생각하고 … 경험대로 이야기한다" → life = 마쯔가 체결 256줄에서 나온 경험 한 줄. 끝난 1분봉 [분, 시, 고, 저, 종, 거래량]을 하나씩. 보기만: 주문·소리·봇은 안 건드림
   say = 안 들고 있을 때 한마디, own = 들고 있을 때 파는 법 */
(function (g, f) { if (typeof module === "object" && module.exports) module.exports = f(); else g.BXMZ = f(); })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var K = { drop: .3, reb: .1, lim: 1.02, tp: .98, sl: .99, spike: .9, val: 5e4 };
  /* ① 두 번째 바닥. o = {from, to 사는 시간, out 정리, touch 얼마나 더 아래까지 거래돼야 산 것인지} → {T 매매들, now 지금 상태} */
  function second(A, pc, o) {
    var H = pc, Hm = -1, L = 1 / 0, Lm = 0, B = 0, Bm = 0, T = [], p = null, i, b, z = o.touch || 1, armed, lim;
    for (i = 0; i < A.length; i++) {
      b = A[i];
      if (p) {
        if (b[3] <= p.stop) { p.x = Math.min(b[1], p.stop); p.why = "sl"; } else if (b[2] >= p.tp) { p.x = Math.max(b[1], p.tp); p.why = "tp"; } else if (b[0] >= o.out) { p.x = b[4]; p.why = "time"; }
        if (p.why) { p.m2 = b[0]; p = null; }
      } else {
        lim = L * K.lim; armed = L <= H * (1 - K.drop) && B >= L * (1 + K.reb);
        if (armed && b[2] <= H && b[0] >= o.from && b[0] < o.to && b[3] <= lim * z && A[i - 1][4] > lim) {
          p = { m: b[0], i: i, e: Math.min(b[1], lim), L: L, Lm: Lm, B: B, Bm: Bm, H: H, tp: B * K.tp, stop: L * K.sl, n: T.length + 1 }; T.push(p); B = 0;
          if (b[3] <= p.stop) { p.x = Math.min(p.e, p.stop); p.why = "sl"; p.m2 = b[0]; p = null; }
        }
      }
      if (b[2] > H) { H = b[2]; Hm = b[0]; L = 1 / 0; B = 0; }
      if (b[3] < L) { L = b[3]; Lm = b[0]; B = 0; } else if (b[2] > B && b[0] > Lm) { B = b[2]; Bm = b[0]; }
    }
    b = A[A.length - 1]; return { T: T, open: p, H: H, Hm: Hm, L: L, Lm: Lm, B: B, Bm: Bm, last: b ? b[4] : 0, m: b ? b[0] : 0, pc: pc, dep: L < 1 / 0 ? 1 - L / H : 0, armed: L <= H * (1 - K.drop) && B >= L * (1 + K.reb), lim: L * K.lim, tp: B * K.tp, stop: L * K.sl };
  }
  /* ② 음전배팅. A의 분은 10:00 = 0, now도 같음. 시험과 같게 5분봉으로 묶어서 봄: 11:30까지 전날 종가 +90% 넘게 쏘고, 10:40~13:00에 전날 종가 아래에서 끝난 첫 5분봉, 그때까지 거래대금 5만 달러 넘음. 신호 다음 봉 시가 */
  function fade(A, pc, now) {
    var Q = [], H = 0, Hm = 0, V = 0, i, b, q;
    for (i = 0; i < A.length; i++) { b = A[i]; if (b[0] < 0 || b[0] >= 480) continue; q = Q[Q.length - 1]; if (!q || q[0] !== Math.floor(b[0] / 5) * 5) Q.push([Math.floor(b[0] / 5) * 5, b[1], b[2], b[3], b[4], b[5] || 0]); else { q[2] = Math.max(q[2], b[2]); q[3] = Math.min(q[3], b[3]); q[4] = b[4]; q[5] += b[5] || 0; } }
    for (i = 0; i < Q.length; i++) {
      q = Q[i]; if (q[0] + 5 > now) break; if (q[0] <= 90 && q[2] > H) { H = q[2]; Hm = q[0]; } V += q[5] * q[4];
      if (q[0] >= 40 && q[0] <= 180 && H >= pc * (1 + K.spike) && q[4] < pc && V >= K.val) return { k: "sig", i: i, m: q[0], c: q[4], H: H, Hm: Hm, V: V };
    }
    return { k: H >= pc * (1 + K.spike) && now <= 185 ? (V >= K.val ? "hold" : "thin") : "no", H: H, Hm: Hm, V: V };
  }
  /* 성적: 비용 3% 뺌. 걸어 둔 값에 닿으면 산 것으로 셈 (1% 더 내려와야 산 것으로 치면 더 나쁨) */
  var REC = { day: "시험 101번 중 16% 이김, 평균 −3.1%", pre: "시험 262번 중 23% 이김, 평균 −2.7%", reg: "시험 890번 중 27% 이김, 평균 −1.9%", aft: "시험 280번 중 22% 이김, 평균 −2.5%", fade: "시험 12번 중 7번 이김, 평균 +7.0%. 10번은 규칙을 만든 날이라 아직 못 믿어요" }, N = { buy: "사지 말고 보기", wait: "볼 값 있음", watch: "관망해요" }, LATE = 3;
  function fm(p) { return !(p > 0) ? "-" : p >= 1 ? "$" + p.toFixed(2) : "$" + p.toFixed(4); }
  function pc_(v) { return (v >= 0 ? "+" : "−") + Math.abs(v * 100).toFixed(1) + "%"; }
  /* 마쯔가 경험: butter-team 자료/마쯔가 체결 256줄(12/10~12/21)과 본인 글 */
  var LIFE = {
    fade: "12/24 티즈를 이렇게 0.088에 받아 0.15에 다 팔았어요",
    quiet: "조용한 데서 먼저 사서 보통 2분 만에 팔았어요. 산 걸 보고 따라 산 쪽은 15분 뒤 평균 −7.4%였어요",
    day: "5분 안에 판 것은 평균 +11%, 더 끈 것은 +3%였어요. 안 가면 오래 안 끌어요",
    high: "너무 높으면 안 타요. 내려오고 거래량이 줄 때 다시 봐요",
    knife: "허브를 세 번 나눠 받다가 −27%쯤 물렸어요. 한 번만 받아요",
    pre: "프리장은 어려워했어요. CDT를 6분 만에 −18%에 잘랐어요",
    reg: "매도벽이 두꺼우면 조금만 먹고 바로 물러났어요",
    aft: "확실한 종목이 아니면 애프터는 안 했어요"
  };
  function vol(b) { return (b.length > 7 ? b[7] : b[5]) || 0; }   // 데이장 봉은 engine.js가 거래량을 여덟째 칸에 줌
  /* 어느 규칙이 말하든 마쯔가 경험 한 줄을 붙임 */
  function live(c, x) {
    var d = x.k === "day", v = 0, i, l;
    for (i = x.A.length - 1; d && i >= 0 && x.A[i][0] >= x.now - 30; i--) v += vol(x.A[i]) * x.A[i][4];
    l = c.life || (d && v < 1000 && x.A.some(vol) ? "quiet" : c.high ? "high" : c.v === "wait" ? "knife" : x.k);
    if (l && LIFE[l]) c.past = "마쯔가 경험: " + LIFE[l] + (c.past ? ". " + c.past : ""); return c;
  }
  function say(x) { return live(say0(x), x); }
  /* 데이장 음전배팅 자리일 때만 (버터 12/24 21시 되돌린 뒤 튜터가 쓰는 마쯔가 규칙은 이것 하나). 아니면 null */
  function fadeSay(x) { if (x.k !== "day") return null; var c = say0(x); return c.life === "fade" ? c : null; }
  /* x = {A 끝난 1분봉, pc 전날 종가, k 장(day·pre·reg·aft), now 지금 분, c 본장 끝 분, t 분을 시각 글자로} */
  function say0(x) {
    var t = x.t, d = x.k === "day", BAD = "증자·워런트·상폐 소식으로 빠진 종목이면 넘겨요", rec = REC[x.k], r, p, past, j, q;
    function o(k, a, b, nx, box) { return { v: k, n: N[k], a: a, b: b, nx: nx || "", box: box || null, past: past || "" }; }
    var aft = x.k === "aft", ae = x.c === 960 ? 1200 : 1020;   // 애프터도 같은 규칙으로 말함 (버터 12/24 "모든 장에서 대응할 수 있도록")
    r = second(x.A, x.pc, d ? { from: -240, to: 210, out: 230 } : aft ? { from: x.c, to: ae - 30, out: ae - 10 } : { from: 240, to: x.c - 30, out: x.c - 10 });
    past = r.T.length ? "오늘 두 번째 바닥: " + r.T.slice(-3).map(function (q) { return t(q.m) + " " + fm(q.e) + (q.why === "tp" ? " 반등 " + pc_(q.x / q.e - 1) : q.why === "sl" ? " 바닥 깨짐" : q.why ? " 시간 정리" : " 진행 중"); }).join(", ") : "";
    p = r.open;
    if (d) { j = fade(x.A.map(function (b) { return [b[0] + 240, b[1], b[8] || b[2], b[3], b[4], vol(b)]; }), x.pc, x.now + 240); var n = x.now + 240;
      if (j.k === "sig" && n - j.m <= 10) { q = o("buy", fm(j.c * 1.03) + "에서 연습 중이에요. 음전배팅 자리예요", fm(j.c * 1.2) + "에 전부 팔고, 안 오면 데이장 끝에 정리해요", REC.fade + ". 손절 없이 잰 규칙이라 크게 물릴 수 있어요. " + BAD, [["연습 값", fm(j.c * 1.03) + "까지", t(j.m - 240 + 10) + "까지만"], ["전부 팔 값", fm(j.c * 1.2), "+20%"], ["쏜 고점", fm(j.H), t(j.Hm - 240)]]); q.life = "fade"; return q; }
      if (j.k === "sig" && !(p && x.now - p.m <= LATE + 1)) { q = o("watch", "음전배팅 자리는 지나갔어요. 쫓아가지 않아요", t(j.m - 240 + 5) + "에 " + fm(j.c) + "에서 나왔던 자리예요", "샀다면 " + fm(j.c * 1.2) + "에 전부 팔아요", [["지금", fm(r.last), pc_(r.last / j.c - 1)], ["전부 팔 값", fm(j.c * 1.2), "+20%"]]); q.life = "fade"; return q; }
      if (j.k === "hold" && !p) { q = o("wait", fm(x.pc) + " 아래로 내려오면 봐요", "전날 종가보다 " + Math.round((j.H / x.pc - 1) * 100) + "% 쐈어요. 전날 종가 아래로 내려오는 게 음전배팅 자리예요", REC.fade + ". " + BAD, [["전날 종가", fm(x.pc), "이 아래에서만"], ["쏜 고점", fm(j.H), t(j.Hm - 240)], ["지금", fm(r.last), pc_(r.last / x.pc - 1)]]); q.life = "fade"; return q; } }
    if (p && x.now - p.m <= LATE + 1) return o("buy", fm(p.e) + "에서 연습 중이에요. 두 번째 바닥이에요", "손절 " + fm(p.stop) + " · 팔 값 " + fm(p.tp), rec + ". " + BAD, [["연습 값", fm(p.e), t(p.m + 1 + LATE) + "까지만"], ["손절", fm(p.stop), "바닥이 깨지면"], ["팔 값", fm(p.tp), "첫 반등 고가 앞"]]);
    if (p) return o("watch", "이번 자리는 지나갔어요. 쫓아가지 않아요", t(p.m) + "에 " + fm(p.e) + "에서 나왔던 자리예요", fm(p.stop) + "가 깨지면 새 바닥부터 다시 봐요", [["지금", fm(r.last), pc_(r.last / p.e - 1)], ["손절", fm(p.stop), ""], ["팔 값", fm(p.tp), ""]]);
    var top = r.H > x.pc ? "고점 " : "전날 종가 ";
    if (r.dep < K.drop) { q = o("watch", r.H >= x.pc * 1.3 ? "이미 떴어요. " + fm(r.H * (1 - K.drop)) + "까지 빠지면 봐요" : fm(r.H * (1 - K.drop)) + "까지 빠지면 봐요", top + fm(r.H) + "에서 " + Math.max(0, Math.round(r.dep * 100)) + "%만 빠졌어요", fm(r.H * (1 - K.drop)) + "까지 던지는 물량이 나오면 그때부터 바닥을 봐요", [["지금", fm(r.last), ""], ["다시 볼 값", fm(r.H * (1 - K.drop)), "아래"], [top.trim(), fm(r.H), pc_(r.last / r.H - 1)]]); q.high = r.H >= x.pc * 1.3; return q; }
    if (!r.armed) return o("wait", fm(r.L * (1 + K.reb)) + "까지 튄 뒤에 봐요", "바닥 " + fm(r.L) + ". " + fm(r.L * (1 + K.reb)) + "까지 튀었다 내려오는지 봐요", "튄 뒤 같은 바닥으로 다시 내려올 때가 자리예요", [["첫 바닥", fm(r.L), t(r.Lm)], ["첫 반등", fm(r.L * (1 + K.reb)), "넘어야 해요"], ["지금", fm(r.last), pc_(r.last / r.L - 1)]]);
    return o("wait", fm(r.lim) + "에 오면 봐요", "첫 바닥 " + fm(r.L) + ", 첫 반등 " + fm(r.B) + ". 다시 내려와 안 깨지면 두 번째 바닥이에요", rec + ". " + BAD, [["연습 값", fm(r.lim), pc_(r.lim / r.last - 1)], ["손절", fm(r.stop), "바닥이 깨지면"], ["팔 값", fm(r.tp), "첫 반등 고가 앞"]]);
  }
  /* 오늘 거래가 없거나 장이 쉬는 날에도 볼 값을 말함. p = 마지막 값, w = 다음 장 글자 */
  function next(p, w) { return { v: "watch", n: N.watch, a: fm(p * (1 - K.drop)) + "까지 빠지면 봐요", b: "마지막 값 " + fm(p) + "에서 30% 빠진 값이에요", nx: w || "", box: [["마지막 값", fm(p), ""], ["다시 볼 값", fm(p * (1 - K.drop)), "아래"], ["그 뒤 바닥", "20분", "안 깨져야 봐요"]], past: "" }; }
  /* 들고 있을 때. o = {g 지금 수익, hi 가장 높았던 수익, pre 프리장인지, ds 데이장인지, day 산 지 며칠(24시간=1)} → 할 말이 있을 때만 */
  function own(o) {
    if (o.g >= .3) return { k: "half", a: "여기서 거의 다 팔아요", b: "30% 올랐어요. 남길 것은 20%까지만이에요", t: "지금 5분의 4를 팔아요. 5분의 1만 남겨요" };
    if (o.g >= .2 && o.pre) return { k: "half", a: "프리장에 쐈어요. 바로 팔아요", b: "프리장에 크게 쏘면 미루지 않고 바로 팔아요", t: "지금 전부 팔아요" };
    if (o.hi >= .2 && o.hi - o.g >= .1 && o.g > 0) return { k: "half", a: "남은 것도 팔아요", b: "가장 높았던 " + pc_(o.hi) + "에서 10%p 넘게 내려왔어요", t: "남은 주식을 지금 전부 팔아요" };
    if (o.g >= .2 && o.ds) return { k: "half", a: "데이장 20%예요. 전부 팔아요", b: "마쯔가는 데이장에서 욕심 없이 짧게 먹고 나와요", t: "지금 전부 팔아요" };
    if (o.g >= .2) return { k: "half", a: "3분의 1씩 나눠 팔아요", b: "20~30%가 나눠 파는 구간이에요. 한 번에 다 팔지 않아요", t: "지금 3분의 1을 팔아요. 나머지는 30%까지 나눠 팔아요" };
    if (o.g <= -.1) return { k: "near", a: "10% 밀렸어요. 버려요", b: "마쯔가도 디코이를 −10%에 버렸어요. 더 사서 평균을 낮추지 않아요", t: "지금 전부 팔아요. 더 사지 않아요" };
    if (o.ds && o.day * 1440 >= 5 && o.day * 1440 < 60 && o.g < .03) return { k: "near", a: "5분 넘게 안 가요. 나올 준비를 해요", b: "마쯔가는 5분 안에 판 것이 +11%, 더 끈 것은 +3%였어요. 우리 매매로 시험한 규칙은 아니에요", t: "더 사지 않아요. 계속 안 오르면 팔고 나와요" };
    if (o.day >= 1 && o.g < .1) return { k: "near", a: "하루가 지났어요. 정리해요", b: "하루 지나도 안 오르면 빈손으로 돌아가요", t: "지금 전부 팔아서 정리해요" };
    return null;
  }
  return { K: K, REC: REC, second: second, fade: fade, LIFE: LIFE, next: next, say: say, live: live, fadeSay: fadeSay, own: own };
});
