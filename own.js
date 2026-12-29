/* 내가 진짜로 산 종목 (아이 12/23, 버터 "한 종목 샀거든. 근데 그걸 구매했다고 표시할 수가 없다고")
   앱의 보유·관심 "내 보유"와 같은 기록(mytrades)을 읽고 씀. 그래서 베타에서 적어도 메인 보유에, 메인에서 적어도 베타에 보임. 이 폰에만 저장. 주문은 안 나감
   기록 한 줄 = {id, t, k: "b" 샀음 | "s" 팔았음, s, p 값, q 주 수(없으면 0이나 null)}. 평단 셈은 앱(quote.js book)과 같음 */
(function (g) {
  "use strict";
  var K = "mytrades", memo = { k: null, H: {} };
  function raw() { try { return g.localStorage.getItem(K) || "[]"; } catch (e) { return "[]"; } }
  function load() { try { var a = JSON.parse(raw()); return Array.isArray(a) ? a.filter(Boolean) : []; } catch (e) { return []; } }
  function count(L) {
    var H = {}; L.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (x) {
      var h = H[x.s] || (H[x.s] = { q: 0, c: 0, cq: 0, w: false, pw: null, t: 0 }), p = x.p > 0 ? +x.p : null, q = x.q > 0 ? +x.q : null, n, f;
      if (x.k === "b") { if (!h.q && !h.w) h.t = x.t; if (q) { h.q += q; if (p) { h.c += p * q; h.cq += q; } } else { h.w = true; if (p) h.pw = p; } }
      else { n = q ? Math.min(q, h.q) : h.q; f = h.q > 0 ? n / h.q : 1; h.c -= h.c * f; h.cq -= h.cq * f; h.q -= n; if (h.q <= 1e-9) { h.q = h.c = h.cq = 0; } if (!q || h.q === 0) { h.w = false; h.pw = null; } }
    });
    var o = {}; Object.keys(H).forEach(function (s) { var h = H[s]; if (h.q > 0 || h.w) o[s] = { s: s, avg: h.cq > 0 ? h.c / h.cq : h.pw || 0, q: h.q, t: h.t }; }); return o;
  }
  function all() { var k = raw() + (NO || ""); if (memo.k !== k) { memo = { k: k, H: count(load()) }; var o = nos(); Object.keys(memo.H).forEach(function (s) { if (o[s] && memo.H[s].t <= o[s]) delete memo.H[s]; }); } return memo.H; }
  /* 안 들고 있어요 (와이 12/29, 버터 22:32 "안 들고 있다라고 표시를 해도 보유에 계속 떠"): 산 기록을 지우고 표시를 남김. 레이더가 보낸 보유(hold)도 산 값이 바뀌든 말든 화면에서 뺌. "샀어요"를 새로 적으면 풀림. 이 폰에만 저장, 주문과 한투 잔고는 안 건드림 */
  var NK = "bx:noown", NO = null; try { NO = g.localStorage.getItem(NK); } catch (e) {}
  function nos() { try { var o = JSON.parse(NO); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
  function mark(s, t) { var o = nos(), v; if (t) o[s] = t; else delete o[s]; v = JSON.stringify(o); try { g.localStorage.setItem(NK, v); NO = v; return true; } catch (e) { return false; } }
  function isNo(s) { var t = nos()[s]; return t > 0 && !all()[s]; }
  function clean(L) { (L || []).forEach(function (x) { if (x && x.hold && isNo(x.s)) { x.hold0 = x.hold; delete x.hold; } }); return L; }
  function put(k, s, p, q) { if (!/^[A-Z.]{1,8}$/.test(s)) return false; var L = load(); if (k === "b" && nos()[s]) mark(s, 0); L.push({ id: Date.now(), t: Date.now(), k: k, s: s, p: p > 0 ? +p : null, q: q > 0 ? +q : null }); try { g.localStorage.setItem(K, JSON.stringify(L)); return true; } catch (e) { return false; } }
  var X = { all: all, get: function (s) { return all()[s] || null; }, avg: function (s) { return (all()[s] || {}).avg || 0; }, buy: function (s, p, q) { return put("b", s, p, q); }, /* 산 값을 고침: 아직 하나도 안 판 보유만 */ fix: function (s, p, q) { var h = all()[s], L = load(); if (!h || L.some(function (x) { return x.s === s && x.k === "s" && x.t >= h.t; })) return false; L = L.filter(function (x) { return !(x.s === s && x.t >= h.t); }); L.push({ id: Date.now(), t: h.t, k: "b", s: s, p: +p, q: q > 0 ? +q : null }); try { g.localStorage.setItem(K, JSON.stringify(L)); return true; } catch (e) { return false; } }, /* 산 적 없는 것으로: 지금 들고 있는 것으로 된 기록만 지움(전에 다 판 기록은 둠). 지운 줄을 돌려줌 → back으로 되살림 */ drop: function (s) { var h = all()[s], L = load(), D; if (!h) return []; D = L.filter(function (x) { return x.s === s && x.t >= h.t; }); try { g.localStorage.setItem(K, JSON.stringify(L.filter(function (x) { return D.indexOf(x) < 0; }))); return D; } catch (e) { return []; } }, back: function (D) { try { g.localStorage.setItem(K, JSON.stringify(load().concat(D))); return true; } catch (e) { return false; } }, sell: function (s, p) { return all()[s] ? put("s", s, p, null) : false; }, count: count, isNo: isNo, clean: clean,
    /* 돌려주는 것을 yes에 넣으면 되돌아감 */
    no: function (s) { var D = X.drop(s), ok = mark(s, Date.now()); clean((g.__xD || {}).items); return { s: s, D: D, ok: ok && !all()[s] }; },
    yes: function (u) { mark(u.s, 0); if (u.D.length) X.back(u.D); ((g.__xD || {}).items || []).forEach(function (x) { if (x.s === u.s && x.hold0) { x.hold = x.hold0; delete x.hold0; } }); } };
  /* 레이더 자료가 새로 올 때마다 그리기 전에 뺌 */
  if (g.document) { var xd = g.__xD; clean((xd || {}).items); try { Object.defineProperty(g, "__xD", { configurable: true, enumerable: true, get: function () { return xd; }, set: function (v) { xd = v; try { clean((v || {}).items); } catch (e) {} } }); } catch (e) {} }
  g.BXOW = X; if (typeof module !== "undefined" && module.exports) module.exports = X;
})(typeof window !== "undefined" ? window : globalThis);
