/* 튜터의 마쯔가 방식 (아이 12/24, 버터 "튜터의 모든 매매 스타일에 마츠가 방식 … 전부 반영"). 규칙과 출처: butter-team 연구/마쯔가_튜터/규칙.md
   ① 두 번째 바닥 받기(모든 장) ② 데이 종배(데이장). 끝난 1분봉 [분, 시, 고, 저, 종, 거래량]을 하나씩. 보기만: 주문·소리·봇은 안 건드림
   say = 안 들고 있을 때 한마디, own = 들고 있을 때 파는 법 */
(function (g, f) { if (typeof module === "object" && module.exports) module.exports = f(); else g.BXMZ = f(); })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var K = { drop: .3, reb: .1, lim: 1.02, tp: .98, sl: .99, spike: .2, hold: 10 };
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
  /* ② 데이 종배. A의 분은 10:00 = 0. 신호 다음 봉 시가 */
  function jong(A, pc) {
    var H = 0, Hm = 0, L = 1 / 0, Lm = 0, i, b;
    for (i = 0; i < A.length; i++) {
      b = A[i]; if (b[0] <= 90 && b[2] > H) { H = b[2]; Hm = b[0]; L = 1 / 0; } if (b[0] > 90 && b[2] > H) return { H: b[2], k: "over" };
      if (H < pc * (1 + K.spike) || b[0] <= Hm) continue; if (b[4] >= pc) { L = 1 / 0; continue; } if (b[3] < L) { L = b[3]; Lm = b[0]; }
      if (b[0] - Lm >= K.hold) return { k: "sig", i: i, m: b[0], c: b[4], H: H, Hm: Hm, L: L, stop: L * K.sl };
    }
    return { k: H < pc * (1 + K.spike) ? "no" : L < 1 / 0 ? "hold" : "above", H: H, Hm: Hm, L: L, Lm: Lm };
  }
  /* 성적: 비용 3% 뺌. 걸어 둔 값에 닿으면 산 것으로 셈 (1% 더 내려와야 산 것으로 치면 더 나쁨) */
  var REC = { day: "시험 101번 중 16% 이김, 평균 −3.1%", pre: "시험 262번 중 23% 이김, 평균 −2.7%", reg: "시험 890번 중 27% 이김, 평균 −1.9%", jong: "시험 57번 중 11번 이김, 평균 −3.1%" }, N = { buy: "모의 신호", wait: "기다려요", watch: "관망해요" }, LATE = 3;
  function fm(p) { return !(p > 0) ? "-" : p >= 1 ? "$" + p.toFixed(2) : "$" + p.toFixed(4); }
  function pc_(v) { return (v >= 0 ? "+" : "−") + Math.abs(v * 100).toFixed(1) + "%"; }
  /* x = {A 끝난 1분봉, pc 전날 종가, k 장(day·pre·reg·aft), now 지금 분, c 본장 끝 분, t 분을 시각 글자로} */
  function say(x) {
    var t = x.t, d = x.k === "day", BAD = "증자·워런트·상폐 소식으로 빠진 종목이면 넘겨요", rec = REC[x.k], r, p, past, j;
    function o(k, a, b, nx, box) { return { v: k, n: N[k], a: a, b: b, nx: nx || "", box: box || null, past: past || "" }; }
    if (x.k === "aft") return o("watch", "애프터는 신호를 껐어요", "마쯔가도 확실한 종목이 아니면 애프터는 안 해요", "데이장부터 다시 봐요");
    r = second(x.A, x.pc, d ? { from: -240, to: 210, out: 230 } : { from: 240, to: x.c - 30, out: x.c - 10 });
    past = r.T.length ? "오늘 두 번째 바닥: " + r.T.slice(-3).map(function (q) { return t(q.m) + " " + fm(q.e) + (q.why === "tp" ? " 반등 " + pc_(q.x / q.e - 1) : q.why === "sl" ? " 바닥 깨짐" : q.why ? " 시간 정리" : " 진행 중"); }).join(", ") : "";
    p = r.open;
    if (p && x.now - p.m <= LATE + 1) return o("buy", fm(p.e) + "까지만 봐요. 두 번째 바닥이에요", "손절 " + fm(p.stop) + " · 팔 값 " + fm(p.tp), rec + ". " + BAD, [["모의로 걸 값", fm(p.e), t(p.m + 1 + LATE) + "까지만"], ["손절", fm(p.stop), "바닥이 깨지면"], ["팔 값", fm(p.tp), "첫 반등 고가 앞"]]);
    if (d) { j = jong(x.A.map(function (b) { return [b[0] + 240, b[1], b[2], b[3], b[4]]; }), x.pc);
      if (j.k === "sig" && x.now + 240 - j.m <= 6 && r.last > j.stop) return o("buy", fm(j.c * 1.03) + "까지만 봐요. 데이 종배 자리예요", "손절 " + fm(j.stop) + " · " + fm(j.c * 1.2) + "부터 나눠 팔아요", REC.jong + ". " + BAD, [["모의로 살 값", fm(j.c * 1.03) + "까지", t(j.m - 240 + 6) + "까지만"], ["손절", fm(j.stop), "버틴 바닥 아래"], ["나눠 팔기", fm(j.c * 1.2), "그다음 " + fm(j.c * 1.3)]]);
      if (!p && j.k === "hold" && x.now + 240 - j.Lm < K.hold + 5) return o("wait", t(j.Lm - 240 + K.hold) + "까지 안 흐르는지 봐요", "크게 쏜 뒤 전날 종가 " + fm(x.pc) + " 아래로 내려왔어요. 10분 버티면 데이 종배 자리예요", REC.jong + ". " + BAD, [["버틴 바닥", fm(j.L), "안 깨져야 해요"], ["전날 종가", fm(x.pc), "이 아래에서만"], ["쏜 고점", fm(j.H), ""]]); }
    if (p) return o("watch", "이번 자리는 지나갔어요. 쫓아가지 않아요", t(p.m) + "에 " + fm(p.e) + "에서 나왔던 자리예요", fm(p.stop) + "가 깨지면 새 바닥부터 다시 봐요", [["지금", fm(r.last), pc_(r.last / p.e - 1)], ["손절", fm(p.stop), ""], ["팔 값", fm(p.tp), ""]]);
    var top = r.H > x.pc ? "고점 " : "전날 종가 ";
    if (r.dep < K.drop) return o("watch", r.H >= x.pc * 1.3 ? "이미 떴어요. 늦었으니 안 쫓아요" : "아직 덜 빠졌어요", top + fm(r.H) + "에서 " + Math.max(0, Math.round(r.dep * 100)) + "%만 빠졌어요", fm(r.H * (1 - K.drop)) + "까지 던지는 물량이 나오면 그때부터 바닥을 봐요", [["지금", fm(r.last), ""], ["다시 볼 값", fm(r.H * (1 - K.drop)), "아래"], [top.trim(), fm(r.H), pc_(r.last / r.H - 1)]]);
    if (!r.armed) return o("wait", "첫 바닥은 보내요", "바닥 " + fm(r.L) + ". " + fm(r.L * (1 + K.reb)) + "까지 한 번 튀는지 봐요", "튄 뒤 같은 바닥으로 다시 내려올 때가 자리예요", [["첫 바닥", fm(r.L), t(r.Lm)], ["첫 반등", fm(r.L * (1 + K.reb)), "넘어야 해요"], ["지금", fm(r.last), pc_(r.last / r.L - 1)]]);
    if (d ? x.now >= 210 : x.now >= x.c - 30) return o("watch", "오늘은 새로 안 사요", "장이 끝나 가요. 들고 있는 것만 정리해요", "다음 장에서 바닥을 다시 봐요");
    return o("wait", fm(r.lim) + "에 올 때까지 기다려요", "첫 바닥 " + fm(r.L) + ", 첫 반등 " + fm(r.B) + ". 다시 내려와 안 깨지면 두 번째 바닥이에요", rec + ". " + BAD, [["모의로 걸 값", fm(r.lim), pc_(r.lim / r.last - 1)], ["손절", fm(r.stop), "바닥이 깨지면"], ["팔 값", fm(r.tp), "첫 반등 고가 앞"]]);
  }
  /* 들고 있을 때. o = {g 지금 수익, hi 가장 높았던 수익, pre 프리장인지, day 산 지 며칠(24시간=1)} → 할 말이 있을 때만 */
  function own(o) {
    if (o.g >= .3) return { k: "half", a: "여기서 거의 다 팔아요", b: "30% 올랐어요. 남길 것은 20%까지만이에요" };
    if (o.g >= .2 && o.pre) return { k: "half", a: "프리장에 쐈어요. 바로 팔아요", b: "프리장에 크게 쏘면 미루지 않고 바로 팔아요" };
    if (o.hi >= .2 && o.hi - o.g >= .1 && o.g > 0) return { k: "half", a: "남은 것도 팔아요", b: "가장 높았던 " + pc_(o.hi) + "에서 10%p 넘게 내려왔어요" };
    if (o.g >= .2) return { k: "half", a: "3분의 1씩 나눠 팔아요", b: "20~30%가 나눠 파는 구간이에요. 한 번에 다 팔지 않아요" };
    if (o.day >= 1 && o.g < .1) return { k: "near", a: "하루가 지났어요. 정리해요", b: "하루 지나도 안 오르면 빈손으로 돌아가요" };
    return null;
  }
  return { K: K, REC: REC, second: second, jong: jong, say: say, own: own };
});
