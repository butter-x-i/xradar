/* 튜터의 마쯔가 방식 (아이 12/24, 버터 "튜터의 모든 매매 스타일에 마츠가 방식 … 전부 반영"). 규칙과 출처: butter-team 연구/마쯔가_튜터/규칙.md
   ① 두 번째 바닥 받기(모든 장) ② 음전배팅(데이장, 크게 쏜 것만). 버터 12/24 "튜터는 마츠가의 분신이고 마츠가처럼 생각하고 … 경험대로 이야기한다" → life = 마쯔가 체결 256줄에서 나온 경험 한 줄. 끝난 1분봉 [분, 시, 고, 저, 종, 거래량]을 하나씩. 보기만: 주문·소리·봇은 안 건드림
   say = 안 들고 있을 때 한마디, own = 들고 있을 때 파는 법 */
(function (g, f) { if (typeof module === "object" && module.exports) module.exports = f(); else g.BXMZ = f(); })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var BOOK = "책자 방식이고 숫자는 우리가 정했어요. ", K = { drop: .3, reb: .1, lim: 1.02, tp: .98, sl: .99, spike: .8, hold: 15, val: 5e4 };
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
  /* ② 음전배팅. A의 분은 10:00 = 0, now도 같음. 버터 12/28 00:17 "80%로 해 … 15분으로 하고" (원래: +90% 넘게 쏨, 전날 종가 아래에서 끝난 첫 5분봉에서 바로)
     11:35까지 전날 종가 +80% 넘게 쏘고, 10:40~13:05에 전날 종가 아래에서 15분 넘게 새 저점이 없는 첫 1분봉, 그때까지 거래대금 5만 달러 넘음. 마쯔가는 몇 %라고 말한 적이 없고 버티기는 "10분이상"이라고 씀. 80%와 15분은 버터가 정함
     red = 전날 종가 아래로 내려온 뒤인지, held = 새 저점 없이 버틴 분 */
  function fade(A, pc, now) {
    var H = 0, Hm = 0, V = 0, L = 0, Lm = 0, u = -1, i, b, big;
    for (i = 0; i < A.length; i++) {
      b = A[i]; if (b[0] < 0 || b[0] >= 480) continue; if (b[0] + 1 > now) break;
      if (b[0] < 95 && b[2] > H) { H = b[2]; Hm = b[0]; L = 0; } if (!L || b[3] < L) { L = b[3]; Lm = b[0]; } V += (b[5] || 0) * b[4];
      u = b[4] < pc ? (u < 0 ? b[0] : u) : -1; big = H > pc * (1 + K.spike);
      if (b[0] >= 40 && b[0] < 185 && big && u >= 0 && b[0] - Math.max(u, Lm) >= K.hold && V >= K.val) return { k: "sig", i: i, m: b[0], c: b[4], H: H, Hm: Hm, V: V, L: L, Lm: Lm };
    }
    return { k: H > pc * (1 + K.spike) && now <= 185 ? (V >= K.val ? "hold" : "thin") : "no", H: H, Hm: Hm, V: V, L: L, Lm: Lm, red: u >= 0, held: u < 0 ? 0 : Math.max(0, now - 1 - Math.max(u, Lm)) };
  }
  /* 성적: 비용 3% 뺌. 걸어 둔 값에 닿으면 산 것으로 셈 (1% 더 내려와야 산 것으로 치면 더 나쁨) */
  var REC = { day: "시험 101번 중 16% 이김, 평균 −3.1%", pre: "시험 262번 중 23% 이김, 평균 −2.7%", reg: "시험 890번 중 27% 이김, 평균 −1.9%", aft: "시험 280번 중 22% 이김, 평균 −2.5%", fade: "80%와 15분은 버터가 정한 새 기준이에요. 지난 7일 6번 평균 +5.8%, 처음 본 날 12/28은 2번 다 짐" }, N = { buy: "사지 말고 보기", wait: "볼 값 있음", watch: "관망해요" }, LATE = 3;
  function fm(p) { return !(p > 0) ? "-" : p >= 1 ? "$" + p.toFixed(2) : "$" + p.toFixed(4); }
  function pc_(v) { return (v >= 0 ? "+" : "−") + Math.abs(v * 100).toFixed(1) + "%"; }
  /* 마쯔가 경험: butter-team 자료/마쯔가 체결 256줄(12/10~12/21)과 본인 글 */
  var LIFE = {
    fade: "12/24 티즈는 0.088에 들고 있다가 0.15에 다 팔았어요. 그는 15분을 채우기 전에 샀어요",
    quiet: "조용한 데서 먼저 사서 보통 2분 만에 팔았어요. 산 걸 보고 따라 산 쪽은 15분 뒤 평균 −7.4%였어요",
    day: "짧게 칠 때 이긴 것은 보통 2분, 진 것은 6분 만에 팔았어요",
    high: "너무 높으면 안 타요. 내려오고 거래량이 줄 때 다시 봐요",
    knife: "허브를 나눠 받다가 −27%쯤 물린 적이 있어요. 버릴 값을 먼저 적어요",
    pre: "프리장은 어려워했어요. CDT를 6분 만에 −18%에 잘랐어요",
    reg: "매도벽이 두꺼우면 조금만 먹고 바로 물러났어요",
    aft: "10/18에는 애프터를 관망만 한다고 썼어요. 12/16 아침에는 사기도 했어요"
  };
  function vol(b) { return (b.length > 7 ? b[7] : b[5]) || 0; }   // 데이장 봉은 engine.js가 거래량을 여덟째 칸에 줌
  function say(x) {
    var c = say0(x), d = x.k === "day", b = x.A[x.A.length - 1], v = 0, i, l;
    for (i = x.A.length - 1; d && i >= 0 && x.A[i][0] >= x.now - 30; i--) v += vol(x.A[i]) * x.A[i][4];
    l = c.life || (d && v < 1000 && x.A.some(vol) ? "quiet" : c.high ? "high" : c.v === "wait" ? "knife" : x.k);
    if (l && LIFE[l]) c.past = "마쯔가 경험: " + LIFE[l] + (c.past ? ". " + c.past : ""); return c;
  }
  /* x = {A 끝난 1분봉, pc 전날 종가, k 장(day·pre·reg·aft), now 지금 분, c 본장 끝 분, t 분을 시각 글자로} */
  function say0(x) {
    var t = x.t, d = x.k === "day", rec = REC[x.k], r, p, past, j, q;
    function o(k, a, b, nx, box) { return { v: k, n: N[k], a: a, b: b, nx: nx || "", box: box || null, past: past || "" }; }
    var aft = x.k === "aft", ae = x.c === 960 ? 1200 : 1020;   // 애프터도 같은 규칙으로 말함 (버터 12/24 "모든 장에서 대응할 수 있도록")
    r = second(x.A, x.pc, d ? { from: -240, to: 210, out: 230 } : aft ? { from: x.c, to: ae - 30, out: ae - 10 } : { from: 240, to: x.c - 30, out: x.c - 10 });
    past = r.T.length ? "오늘 두 번째 바닥: " + r.T.slice(-3).map(function (q) { return t(q.m) + " " + fm(q.e) + (q.why === "tp" ? " 반등 " + pc_(q.x / q.e - 1) : q.why === "sl" ? " 바닥 깨짐" : q.why ? " 시간 정리" : " 진행 중"); }).join(", ") : "";
    p = r.open;
    if (d) { j = fade(x.A.map(function (b) { return [b[0] + 240, b[1], b[8] || b[2], b[3], b[4], vol(b)]; }), x.pc, x.now + 240); var n = x.now + 240;
      /* 신호 뒤에 버틴 저점이 먼저 깨졌으면 버리는 말로 바뀜 (아이 검수 12/28). +20%에 먼저 닿았으면 이미 판 것으로 봄 */
      if (j.k === "sig") { var z = null, y, B = x.A; for (y = j.i + 1; y < B.length && !z; y++) { if (B[y][3] < j.L) z = B[y]; else if (y > j.i + 1 && (B[y][8] || B[y][2]) >= j.c * 1.2) break; } if (z && p && x.now - p.m <= LATE + 1) j.k = "no"; else if (z) { q = o("watch", "버틴 저점이 깨졌어요. 사지 않아요", t(z[0]) + "에 " + fm(j.L) + " 아래로 내려갔어요. 샀다면 버려요", "마쯔가도 “저점 깨지면 전 포지션 정리”라고 썼어요 (11/9)", [["깨진 저점", fm(j.L), t(z[0])], ["지금", fm(r.last), pc_(r.last / j.c - 1)]]); q.life = "fade"; return q; } }
      if (j.k === "sig" && n - j.m <= 10) { q = o("buy", fm(j.c * 1.03) + "에서 연습 중이에요. 음전배팅 자리예요", fm(j.c * 1.2) + "에 전부 팔고, 안 튀고 안 흐르면 본장까지 봐요", REC.fade + ". 버릴 값을 먼저 정해요", [["연습 값", fm(j.c * 1.03) + "까지", t(j.m - 240 + 11) + "까지만"], ["버틴 저점", fm(j.L), "깨지면 버려요"], ["전부 팔 값", fm(j.c * 1.2), "+20%"], ["쏜 고점", fm(j.H), t(j.Hm - 240)]]); q.life = "fade"; return q; }
      if (j.k === "sig" && !(p && x.now - p.m <= LATE + 1)) { q = o("watch", "음전배팅 자리는 지나갔어요. 쫓아가지 않아요", t(j.m - 240 + 1) + "에 " + fm(j.c) + "에서 나왔던 자리예요", "샀다면 " + fm(j.c * 1.2) + "에 전부 팔아요", [["지금", fm(r.last), pc_(r.last / j.c - 1)], ["전부 팔 값", fm(j.c * 1.2), "+20%"]]); q.life = "fade"; return q; }
      if (j.k === "hold" && !p) { if (j.red) q = o("wait", "꺼진 뒤 " + j.held + "분째예요. 15분 넘게 버티는지 봐요", "전날 종가보다 " + Math.round((j.H / x.pc - 1) * 100) + "% 쏘고 전날 종가 아래로 내려왔어요. 새 저점이 나오면 다시 세요", REC.fade, [["전날 종가", fm(x.pc), "이 아래에서만"], ["버틴 저점", fm(j.L), t(j.Lm - 240)], ["지금", fm(r.last), pc_(r.last / x.pc - 1)]]); else q = o("wait", fm(x.pc) + " 아래로 내려오면 봐요", "전날 종가보다 " + Math.round((j.H / x.pc - 1) * 100) + "% 쐈어요. 전날 종가 아래로 내려오는 게 음전배팅 자리예요", REC.fade, [["전날 종가", fm(x.pc), "이 아래에서만"], ["쏜 고점", fm(j.H), t(j.Hm - 240)], ["지금", fm(r.last), pc_(r.last / x.pc - 1)]]); q.life = "fade"; return q; } }
    if (p && x.now - p.m <= LATE + 1) return o("buy", fm(p.e) + "에서 연습 중이에요. 두 번째 바닥이에요 (책자 방식)", "손절 " + fm(p.stop) + " · 팔 값 " + fm(p.tp), BOOK + rec, [["연습 값", fm(p.e), t(p.m + 1 + LATE) + "까지만"], ["손절", fm(p.stop), "바닥이 깨지면"], ["팔 값", fm(p.tp), "첫 반등 고가 앞"]]);
    if (p) return o("watch", "이번 자리는 지나갔어요. 쫓아가지 않아요", t(p.m) + "에 " + fm(p.e) + "에서 나왔던 자리예요", fm(p.stop) + "가 깨지면 새 바닥부터 다시 봐요", [["지금", fm(r.last), pc_(r.last / p.e - 1)], ["손절", fm(p.stop), ""], ["팔 값", fm(p.tp), ""]]);
    var top = r.H > x.pc ? "고점 " : "전날 종가 ";
    if (r.dep < K.drop) { q = o("watch", r.H >= x.pc * 1.3 ? "이미 떴어요. " + fm(r.H * (1 - K.drop)) + "까지 빠지면 봐요" : fm(r.H * (1 - K.drop)) + "까지 빠지면 봐요", top + fm(r.H) + "에서 " + Math.max(0, Math.round(r.dep * 100)) + "%만 빠졌어요", fm(r.H * (1 - K.drop)) + "까지 던지는 물량이 나오면 그때부터 바닥을 봐요", [["지금", fm(r.last), ""], ["다시 볼 값", fm(r.H * (1 - K.drop)), "아래"], [top.trim(), fm(r.H), pc_(r.last / r.H - 1)]]); q.high = r.H >= x.pc * 1.3; return q; }
    if (!r.armed) return o("wait", fm(r.L * (1 + K.reb)) + "까지 튄 뒤에 봐요", "바닥 " + fm(r.L) + ". " + fm(r.L * (1 + K.reb)) + "까지 튀었다 내려오는지 봐요", "튄 뒤 같은 바닥으로 다시 내려올 때가 자리예요", [["첫 바닥", fm(r.L), t(r.Lm)], ["첫 반등", fm(r.L * (1 + K.reb)), "넘어야 해요"], ["지금", fm(r.last), pc_(r.last / r.L - 1)]]);
    return o("wait", fm(r.lim) + "에 오면 봐요", "첫 바닥 " + fm(r.L) + ", 첫 반등 " + fm(r.B) + ". 다시 내려와 안 깨지면 두 번째 바닥이에요", BOOK + rec, [["연습 값", fm(r.lim), pc_(r.lim / r.last - 1)], ["손절", fm(r.stop), "바닥이 깨지면"], ["팔 값", fm(r.tp), "첫 반등 고가 앞"]]);
  }
  /* 오늘 거래가 없거나 장이 쉬는 날에도 볼 값을 말함. p = 마지막 값, w = 다음 장 글자 */
  function next(p, w) { return { v: "watch", n: N.watch, a: fm(p * (1 - K.drop)) + "까지 빠지면 봐요", b: "마지막 값 " + fm(p) + "에서 30% 빠진 값이에요", nx: w || "", box: [["마지막 값", fm(p), ""], ["다시 볼 값", fm(p * (1 - K.drop)), "아래"], ["그 뒤 반등", fm(p * (1 - K.drop) * (1 + K.reb)), "넘고 되돌아올 때"]], past: "" }; }
  /* 들고 있을 때 (와이 12/27: 그의 글과 다시 맞춤. red = 전날 값 아래에서 산 것이면 짧게 치는 말을 안 함). o = {g 지금 수익, hi 가장 높았던 수익, pre 프리장인지, ds 데이장인지, day 산 지 며칠(24시간=1)} → 할 말이 있을 때만 */
  function own(o) {
    if (o.g >= .3) return { k: "half", a: "30% 올랐어요. 전부 팔아요", b: "마쯔가는 20~30%에서 전량 정리한다고 썼어요", t: "지금 전부 팔아요" };
    if (o.g >= .2 && o.pre) return { k: "half", a: "프리장에 쐈어요. 바로 팔아요", b: "프리장에 크게 쏘면 미루지 않고 바로 팔아요", t: "지금 전부 팔아요" };
    if (o.hi >= .2 && o.hi - o.g >= .1 && o.g > 0) return { k: "half", a: "남은 것도 팔아요", b: "가장 높았던 " + pc_(o.hi) + "에서 10%p 넘게 내려왔어요", t: "남은 주식을 지금 전부 팔아요" };
    if (o.g >= .2 && o.ds) return { k: "half", a: "데이장 20%예요. 전부 팔아요", b: "마쯔가는 20~30%에서 전량 정리한다고 썼어요. 그보다 먼저 판 것도 많아요", t: "지금 전부 팔아요" };
    if (o.g >= .2) return { k: "half", a: "20% 올랐어요. 전부 팔아요", b: "마쯔가는 20~30%에서 전량 정리한다고 썼어요. 그보다 먼저 판 것도 많아요", t: "지금 전부 팔아요" };
    if (o.g <= -.1) return { k: "near", a: "10% 밀렸어요. 버릴 값부터 봐요", b: "마쯔가는 디코이를 −10%에 버렸어요. 모으는 종목은 평균 근처나 아래에서만 더 샀어요", t: "버릴 값이 깨졌으면 전부 팔아요. 더 산다면 남겨 둔 돈으로 평균 아래에서만이에요" };
    if (o.ds && !o.red && o.day * 1440 >= 5 && o.day * 1440 < 60 && o.g < .03) return { k: "near", a: "아직 안 튀었어요. 나올지 정해요", b: "짧게 치는 매매라면, 마쯔가는 이긴 것을 보통 2분, 진 것을 6분에 팔았어요", t: "짧게 칠 거였으면 팔고 나와요. 본장까지 볼 종목이면 버릴 값만 지켜요" };
    if (o.day >= 1 && o.g < .1) return { k: "near", a: "하루가 지났어요. 계속 들지 정해요", b: "마쯔가는 12/26에 “수면매매하지 않기”라고 썼어요. 모으는 종목은 며칠 들고 간 적도 있어요", t: "버릴 값이 깨졌으면 전부 팔아요. 안 깨졌으면 들고 잘지 정해요" };
    return null;
  }
  return { K: K, REC: REC, second: second, fade: fade, LIFE: LIFE, next: next, say: say, own: own };
});
