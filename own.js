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
  /* 보유 감시 알림에서도 뺌 (와이 12/30, 버터 15:52 화면과 "지워"): 봇이 보낸 알림 글에서 그 종목 줄만 지우고, 남은 종목이 없으면 알림째 뺌. 다른 보유 종목 줄은 그대로. 폰 푸시와 텔레그램은 봇이 보내는 것이라 못 막음
     풀림(아이 12/29 검수): 레이더에 그 종목이 있는데 보유가 없어지면 표시를 지움 → 그 뒤 새로 사서 오는 보유와 알림은 다시 보임. 그때까지 온 옛 알림(FK의 시각까지)은 계속 숨김 */
  var FK = "bx:nofeed", OF = /^(⬇️ 바닥 깨짐|🎯 팔기|⏰ 정리|💧 2차|💧 물타기|🚫💧)/;
  function fks() { try { var o = JSON.parse(g.localStorage.getItem(FK)); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
  function fk(s, t) { var o = fks(); if (t) o[s] = t; else delete o[s]; try { g.localStorage.setItem(FK, JSON.stringify(o)); } catch (e) {} }
  function has(l, s) { return new RegExp("(^|[^A-Za-z.])" + s.replace(".", "\\.") + "(?![A-Za-z.])").test(l); }
  function cut(tx, N) {
    var own = "", kept = 0, hit = 0, o = [];
    String(tx || "").split("\n").forEach(function (l) { var m = N.filter(function (s) { return has(l, s); })[0]; if (m && !/^\s/.test(l)) { own = "x"; hit++; } else if (!/^\s/.test(l) && /\$\d|평단/.test(l)) { own = "o"; kept++; } if (own !== "x") o.push(l); });
    return !hit ? tx : kept ? o.join("\n") : "";
  }
  function feed(D) {
    var o = nos(), f = fks(), A, B; if (!D || !Array.isArray(D.feed)) return; A = Object.keys(o).filter(isNo); B = Object.keys(f); if (!A.length && !B.length) return;
    D.feed = D.feed.map(function (x) { if (!x || x.c !== "hold" && !OF.test(x.tx || "")) return x; var N = A.concat(B.filter(function (s) { return x.t * 1e3 <= f[s]; })), t = N.length ? cut(x.tx, N) : x.tx; if (t === x.tx) return x; if (!t) return null; var y = {}; Object.keys(x).forEach(function (k) { y[k] = x[k]; }); y.tx = t; if (Array.isArray(x.s)) y.s = x.s.filter(function (s) { return N.indexOf(s) < 0; }); return y; }).filter(Boolean);
  }
  function freed(D) { var L = D && D.items, o = nos(); if (!Array.isArray(L)) return; L.forEach(function (x) { if (x && o[x.s] && !x.hold && !x.hold0) { fk(x.s, Date.now()); mark(x.s, 0); } }); }
  var BETA = /\/bix2\//.test((g.location || {}).pathname || "");   // 베타는 앱 기록을 읽기만 함
  function take(D) { if (!D) return; if (!BETA) freed(D); clean(D.items); feed(D); }
  /* 한 번만: 12/29 나우에서 "안 샀어요, 삭제"를 누른 것과 AMOD(버터 "나 이거 안 샀는데", "지워")를 안 들고 있는 것으로 옮김 */
  function once() { var k = "bx:no1230", d; try { if (g.localStorage.getItem(k)) return; g.localStorage.setItem(k, "1"); d = JSON.parse(g.localStorage.getItem("bx:nowdel")) || {}; } catch (e) { d = d || {}; } Object.keys(d).forEach(function (s) { if (!all()[s] && !nos()[s]) mark(s, Date.now()); }); if (!isNo("AMOD")) { X.drop("AMOD"); mark("AMOD", Date.now()); } }
  function put(k, s, p, q) { if (!/^[A-Z.]{1,8}$/.test(s)) return false; var L = load(); if (k === "b") { if (nos()[s]) mark(s, 0); fk(s, 0); } L.push({ id: Date.now(), t: Date.now(), k: k, s: s, p: p > 0 ? +p : null, q: q > 0 ? +q : null }); try { g.localStorage.setItem(K, JSON.stringify(L)); return true; } catch (e) { return false; } }
  var X = { all: all, get: function (s) { return all()[s] || null; }, avg: function (s) { return (all()[s] || {}).avg || 0; }, buy: function (s, p, q) { return put("b", s, p, q); }, /* 산 값을 고침: 아직 하나도 안 판 보유만 */ fix: function (s, p, q) { var h = all()[s], L = load(); if (!h || L.some(function (x) { return x.s === s && x.k === "s" && x.t >= h.t; })) return false; L = L.filter(function (x) { return !(x.s === s && x.t >= h.t); }); L.push({ id: Date.now(), t: h.t, k: "b", s: s, p: +p, q: q > 0 ? +q : null }); try { g.localStorage.setItem(K, JSON.stringify(L)); return true; } catch (e) { return false; } }, /* 산 적 없는 것으로: 지금 들고 있는 것으로 된 기록만 지움(전에 다 판 기록은 둠). 지운 줄을 돌려줌 → back으로 되살림 */ drop: function (s) { var h = all()[s], L = load(), D; if (!h) return []; D = L.filter(function (x) { return x.s === s && x.t >= h.t; }); try { g.localStorage.setItem(K, JSON.stringify(L.filter(function (x) { return D.indexOf(x) < 0; }))); return D; } catch (e) { return []; } }, back: function (D) { try { g.localStorage.setItem(K, JSON.stringify(load().concat(D))); return true; } catch (e) { return false; } }, sell: function (s, p) { return all()[s] ? put("s", s, p, null) : false; }, count: count, isNo: isNo, clean: clean, cut: cut, take: take,
    /* 돌려주는 것을 yes에 넣으면 되돌아감 */
    no: function (s) { var D = X.drop(s), ok = mark(s, Date.now()); clean((g.__xD || {}).items); feed(g.__xD); return { s: s, D: D, ok: ok && !all()[s] }; },
    yes: function (u) { mark(u.s, 0); if (u.D.length) X.back(u.D); ((g.__xD || {}).items || []).forEach(function (x) { if (x.s === u.s && x.hold0) { x.hold = x.hold0; delete x.hold0; } }); } };
  /* 레이더 자료가 새로 올 때마다 그리기 전에 뺌 */
  if (g.document) { if (!BETA) once(); var xd = g.__xD; try { take(xd); } catch (e) {} try { Object.defineProperty(g, "__xD", { configurable: true, enumerable: true, get: function () { return xd; }, set: function (v) { xd = v; try { take(v); } catch (e) {} } }); } catch (e) {} }
  g.BXOW = X; if (typeof module !== "undefined" && module.exports) module.exports = X;
})(typeof window !== "undefined" ? window : globalThis);
