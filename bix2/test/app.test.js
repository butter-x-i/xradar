/* BiX 2 화면 시험: 앱과 같은 조건(가짜 XRN 통로 + 가짜 레이더 자료 + 정해 둔 시각)에서 눌러 보며 확인
   돌리기: node bix2/test/app.test.js   (playwright가 있는 곳에서) · 종목과 값은 모두 지어낸 것 */
"use strict";
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto");
const ROOT = path.join(__dirname, "../.."), E = require("../engine.js"), KST = s => Date.parse(s.replace(" ", "T") + ":00+09:00");
/* 연습 자료의 봉을 그대로 빌려 '진짜처럼' 씀 (이름만 다섯 글자 아래로) */
function night() {
  const w = { addEventListener() {}, document: { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] }, localStorage: { getItem: () => null, setItem() {} }, setInterval, clearInterval, setTimeout, clearTimeout, console, location: {} }; w.window = w.self = w; vm.createContext(w);
  for (const f of ["engine.js", "core.js", "demo.js"]) vm.runInContext(fs.readFileSync(path.join(ROOT, "bix2", f), "utf8"), w); w.BX.demo.start(); const o = {}; for (const x of w.BX.demo.list) o[x.s.slice(0, 4)] = { pc: x.pc, b: Object.values(w.BX.S.raw[x.s].m).map(b => [b.t, +b.o.toFixed(4), +b.h.toFixed(4), +b.l.toFixed(4), +b.c.toFixed(4), b.v]) }; return o;
}
const BARS = night(), PIN = [0, 3, 6, 7, 8], SALT = "ab12", HASH = crypto.createHash("sha256").update(SALT + ":" + PIN.join("")).digest("hex");
function radar(now, o = {}) {
  const names = o.names || Object.keys(BARS).filter(s => s !== "MAND"), items = names.map((s, i) => { const B = BARS[s].b.filter(b => b[0] + 6e4 <= now), l = B[B.length - 1] || [0, 1, 1, 1, 1]; return { s, n: 2, x: "나스닥", url: "https://stock.kakaopaysec.com/stock/info/201/" + s + "/X?public=true", pc: BARS[s].pc, rh: l[4], hi: Math.max(...B.map(b => b[2]), 0), rh0: BARS[s].pc * 1.2, a: [{ t: now / 1e3 - 900 - i * 60, k: "12", g: "급등 초기", px: BARS[s].pc * 1.2 }], sp: [], hold: i === 5 ? { avg: 6, q: 3 } : null }; });
  return { v: 2, upd: Math.floor((now - (o.stale || 3e4)) / 1e3), zone: "REG", items: items.concat(o.more || []), at: { mode: "off", pnl: 0, log: [] }, ai: { mode: "off", pnl: 0, log: [] }, kk: {}, feed: [], sa: "sa" in o ? o.sa : { type: "state", mode: "paper", pnl: 0, fx: 1470, pos: [], log: [], tlog: [], tdl: [] } };
}
function stub(a) {                                                                                                     // 앱이 넣어 주는 통로 흉내
  const say = (id, v) => Promise.resolve().then(() => window.__xr(id, JSON.stringify(v))), f = v => String(v); window.CALLS = [];
  const log = (n, r) => function () { window.CALLS.push([n].concat([].slice.call(arguments))); return r; };
  window.XRN = {
    copy: log("copy"), kakao2: log("kakao2"), shareAI: log("shareAI"), saveFile: log("saveFile"), aiPick: log("aiPick"), kisSetup: log("kisSetup"), aiLabel: () => "", kisOn: () => a.kis,
    kisRank(id) { if (!/^c[0-9]{1,9}$/.test(id)) throw Error("번호표"); say(id, { t: Date.now(), r: Object.keys(a.bars).map(s => { const l = a.bars[s].b.filter(b => b[0] <= Date.now()).pop(); return { s, ex: "NAS", rate: (l[4] / a.bars[s].pc - 1) * 100, last: l[4] }; }).sort((x, y) => y.rate - x.rate) }); },
    req(id, u) {
      if (!/^c[0-9]{1,9}$/.test(id) || !/^https:\/\/api\.robinhood\.com\/marketdata\//.test(u)) throw Error("앱이 막는 요청 " + u); window.CALLS.push(["req", u]); const S = /symbols=([^&]+)/.exec(u)[1].split(","), n = Date.now();
      if (u.indexOf("quotes") > 0) return say(id, { results: S.map(s => { const b = a.bars[s] && a.bars[s].b.filter(b => b[0] <= n).pop(); return b ? { symbol: s, bid_price: f(b[4] * .994), ask_price: f(b[4] * 1.005), last_trade_price: f(b[4]), last_extended_hours_trade_price: null } : null; }) });
      const span = /span=(\w+)/.exec(u)[1]; if (S.length > 20) throw Error("한 번에 20종목 넘음"); say(id, { results: S.map(s => a.bars[s] ? { symbol: s, previous_close_price: f(a.bars[s].pc), historicals: a.bars[s].b.filter(b => b[0] <= n && (span !== "hour" || b[0] > n - 36e5)).map(b => ({ begins_at: new Date(b[0]).toISOString().replace(".000", ""), open_price: f(b[1]), high_price: f(b[2]), low_price: f(b[3]), close_price: f(b[4]), volume: b[5], interpolated: false })).concat([{ begins_at: new Date(n).toISOString(), open_price: "99", high_price: "99", low_price: "99", close_price: "99", volume: 0, interpolated: true }]) } : null) });
    }
  };
  for (const k in a.ls || {}) localStorage.getItem(k) === null && localStorage.setItem(k, a.ls[k]); if (a.ok) sessionStorage.setItem("bxok", "1");
}
let port, br, bad = 0; const out = [];
function ok(name, v, note) { if (!v) bad++; out.push((v ? "  좋음  " : "✗ 틀림  ") + name + (v || note === undefined ? "" : " → " + JSON.stringify(note))); }
async function open(at, o = {}) {
  const c = await br.newContext({ viewport: { width: o.w || 400, height: 860 }, hasTouch: true }), p = await c.newPage(); p.setDefaultTimeout(4000); p.errs = []; p.tg = []; p.now = KST(at); p.o = o; p.on("pageerror", e => p.errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/Failed to load/.test(m.text())) p.errs.push(m.text()); });
  await p.clock.install({ time: p.now }); await p.addInitScript(stub, { bars: BARS, kis: o.kis !== false, ls: o.ls, ok: o.ok });
  await p.route("**/__radar.json*", async r => o.off ? r.fulfill({ status: 404, body: "" }) : r.fulfill({ contentType: "application/json", body: JSON.stringify({ files: { "radar.json": { content: JSON.stringify(radar(await p.evaluate(() => Date.now()).catch(() => p.now), p.o)) } } }) }));
  await p.route("https://t.me/**", r => { p.tg.push(r.request().url()); r.fulfill({ status: 204, body: "" }); });
  await p.goto(`http://127.0.0.1:${port}/bix2/index.html${o.hash || ""}`); await p.waitForFunction(() => document.querySelector("main").innerHTML.length > 50); await p.waitForTimeout(150); return p;
}
const txt = (p, s) => p.evaluate(s => [...document.querySelectorAll(s)].map(e => e.innerText).join(" | "), s || "main"), T = p => p.evaluate(() => ({ book: BX.T.book.map(t => [t.s, t.m, t.why, t.skip || "", t.won || 0]), sig: BX.T.sig.map(s => [s.s, s.why]), one: BX.T.board.one, firm: BX.T.board.firm, n: BX.T.rows.length }));
async function draw(p, path) { const b = await p.locator("#dlg canvas").boundingBox(), at = i => [b.x + (90 + (i % 3) * 160) / 500 * b.width, b.y + (90 + Math.floor(i / 3) * 160) / 500 * b.height]; await p.mouse.move(...at(path[0])); await p.mouse.down(); for (const i of path.slice(1)) await p.mouse.move(...at(i), { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(120); }
const pins = { "bx:pinh": JSON.stringify(HASH), "bx:pins": JSON.stringify(SALT) };

const TEST = {
  async "살 자리와 알림 눌러 열기"() {
    const p = await open("2026-12-22 00:56"), h = await txt(p, "h1"); ok("연습 자료가 아님", await p.locator("#demo").isHidden()); ok("오늘 방 첫 줄이 살 자리", /KIMC, 지금 살 자리예요/.test(h), h);
    const t = await T(p); ok("레이더에 없는 종목도 한투 순위로 대장판에 있음", (await p.evaluate(() => BX.T.rows.map(r => r.s))).includes("MAND")); ok("1등과 굳기", t.one === "KIMC" && t.firm === 3, t);
    /* MainActivity.jump()가 넣는 스크립트와 같은 순서 */
    await p.evaluate(() => { var s = "GIMB", nav = document.querySelector('nav button[data-v="alert"]'); if (nav && !nav.classList.contains("on")) nav.click(); var t = document.querySelector('button[data-t="all"]'); if (t && !t.classList.contains("on")) t.click(); var r = document.querySelector('.row[data-s="' + s + '"]'); if (!r.querySelector(".det")) r.click(); setTimeout(function () { var r2 = document.querySelector('.row[data-s="' + s + '"]'), a = r2.querySelector(".det a"), u = a && a.getAttribute("href"); if (u && /^https:/.test(u)) XRN.kakao2(s, u); }, 400); });
    await p.clock.runFor(500); const k = (await p.evaluate(() => CALLS)).filter(c => c[0] === "kakao2")[0]; ok("앱 알림을 누르면 종목이 펼쳐지고 카카오로 감", k && k[1] === "GIMB" && /^https:\/\/stock\.kakaopaysec\.com\/stock\/info\/201\/GIMB\//.test(k[2]), k);
    ok("알림용 숨은 단추(타점·뉴스)", await p.evaluate(() => !!document.querySelector("#nav button[data-pg=tp]") && !!document.querySelector("#nav button[data-pg=news]")));
    await p.click('button[data-t="sig"]'); await p.click('[data-a="paper"]'); const m = await p.evaluate(() => JSON.parse(localStorage.getItem("bx2:mine"))); ok("가상으로 사기: 살 수 있는 값으로, 앱 안에만", m && m.length === 1 && m[0].s === "KIMC" && m[0].q >= 1 && m[0].risk <= 1000 && p.tg.length === 0 && !(await p.evaluate(() => CALLS)).some(c => c[0] === "copy"), m);
    await p.click('[data-a="real"]'); ok("진짜 주문은 시험 전에는 잠김", /아직 잠겨 있어요/.test(await txt(p, "#dlg")) && p.tg.length === 0); await p.keyboard.press("Escape");
    await p.click('button[data-t="hold"]'); ok("들고 있는 것에 내 가상 매매가 보임", /내가 누른 가상 매매/.test(await txt(p))); await p.click('[data-a="msell"]'); const m2 = await p.evaluate(() => JSON.parse(localStorage.getItem("bx2:mine"))); ok("지금 팔기: 살 때와 팔 때 값 차이만큼 손해로 적힘", m2[0].done === 1 && m2[0].why === "me" && m2[0].won < 0 && m2[0].won > -200, m2);
    ok("지금 앱의 기록(bx:)은 안 건드림", await p.evaluate(() => Object.keys(localStorage).every(k => k.indexOf("bx2:") === 0)), await p.evaluate(() => Object.keys(localStorage))); ok("오류 없음", !p.errs.length, p.errs); await p.context().close();
  },
  async "직접 주문과 패턴"() {
    const p = await open("2026-12-22 01:20", { ls: pins, ok: 1, hash: "#trade" }); await p.click('button[data-t="form"]'); await p.fill("#fs", "kimc"); await p.fill("#fp", "1.503"); ok("손절 값이 없으면 못 보냄", await p.isDisabled("#fg")); await p.fill("#ft", "1.6"); ok("손절이 더 높으면 못 보냄", await p.isDisabled("#fg")); await p.fill("#ft", "1.299"); ok("맞게 넣으면 보낼 수 있음", await p.isEnabled("#fg"));
    await p.click("#fg"); await draw(p, [0, 1, 2, 5]); ok("틀린 패턴은 안 됨", /틀렸어요/.test(await txt(p, "#dlg")) && !p.tg.length); await draw(p, PIN); await p.waitForTimeout(100);
    const sa = fs.readFileSync(path.join(ROOT, "sa.js"), "utf8"), i = sa.indexOf("function cmdText(m)"), cmd = vm.runInNewContext("(" + sa.slice(i, sa.indexOf("function sendCmd", i)).trim() + ")"), want = cmd({ cmd: "buy", s: "KIMC", px: 1.51, stop: 1.29 }), got = p.tg.length ? new URL(p.tg[0]).searchParams.get("text") : ""; ok("문장이 지금 앱과 글자까지 같음", got === want, { got, want });
    ok("복사도 해 둠", (await p.evaluate(() => CALLS)).some(c => c[0] === "copy" && c[1] === want)); await p.click('button[data-t="form"]').catch(() => {}); await p.fill("#fs", "KIMC"); await p.fill("#fp", "1.503"); await p.fill("#ft", "1.299"); await p.click("#fg"); ok("같은 주문을 또 보내면 먼저 물음", /방금 만든 주문이에요/.test(await txt(p, "#dlg")) && p.tg.length === 1); await p.click("[data-dlg='0']");
    p.o.sa = { mode: "paper", fx: 1470, pos: [{ s: "KIMC", st: "buy", px: 1.51, stop: 1.29, qty: 3, t: (p.now + 20e3) / 1e3 }], log: ["01:20:20 🧪가상 사기 KIMC"], tlog: [], tdl: [] }; await p.clock.runFor(95e3); await p.waitForTimeout(200); await p.clock.runFor(1000); const od = await p.evaluate(() => BX.get("orders", [])); ok("봇이 받은 것을 확인해 줌", od[0].st === "ok", od);
    ok("오류 없음", !p.errs.length, p.errs); await p.context().close();
  },
  async "패턴 잠금"() { const p = await open("2026-12-22 01:20", { ls: pins }); ok("열기 전에는 내용이 안 보임", await p.locator("main").evaluate(e => getComputedStyle(e).visibility) === "hidden"); await draw(p, PIN); ok("맞으면 열림", await p.locator("main").evaluate(e => getComputedStyle(e).visibility) === "visible" && await p.evaluate(() => sessionStorage.getItem("bxok")) === "1"); await p.context().close(); },
  async "봇이 멈췄을 때"() { const p = await open("2026-12-22 00:56", { stale: 25 * 6e4 }), h = await txt(p, "h1"); ok("봇 폰을 보라고 먼저 말함", /봇 폰을 봐 주세요/.test(h), h); await p.context().close(); },
  async "늦게 열어도 같은 답, 아침 채점"() {
    const a = await open("2026-12-22 00:40"); for (let i = 0; i < 14; i++) { await a.clock.runFor(6e5); await a.waitForTimeout(40); } await a.clock.runFor(2e4); await a.waitForTimeout(80); const b = await open("2026-12-22 03:00"), A = await T(a), B = await T(b); ok("00:40부터 켜 둔 것과 03:00에 처음 연 것의 장부가 같음", JSON.stringify(A.book) === JSON.stringify(B.book) && A.book.length >= 3, { A, B });
    await a.context().close(); await b.context().close(); const c = await open("2026-12-22 06:10"), N = await c.evaluate(() => BX.get("nights", {})), n = N["2026-12-21"]; ok("05:55 뒤에 열면 그 밤이 채점됨", !!n && n.trades.length >= 3 && n.cov >= 3, N);
    const full = E.night(Object.keys(BARS).map(s => { const t = E.play(E.bars(BARS[s].b.map(b => ({ t: b[0], o: b[1], h: b[2], l: b[3], c: b[4], v: b[5] })), "2026-12-21"), BARS[s].pc, E.RH, "2026-12-21"); if (t) t.s = s; return t; }).filter(Boolean), 1470, E.RH); ok("엔진을 따로 돌린 답과 원까지 같음", n && JSON.stringify(n.trades.map(t => [t.s, t.m, t.won, t.skip])) === JSON.stringify(full.map(t => [t.s, t.m, t.won || 0, t.skip || ""])), n && n.trades);
    const h = await txt(c, "h1"); ok("아침 첫 줄", /오늘 밤은 끝났어요/.test(h), h); await c.context().close(); const d = await open("2026-12-22 14:00"), s = await txt(d); ok("낮에는 지난밤 결과를 보여 줌", /지난밤 가상 자동매매/.test(s) && /12\/21 밤/.test(s) && /사는 시간까지 10시간/.test(s), s.slice(0, 200)); await d.context().close();
  },
  async "쉬는 날과 일찍 닫는 날"() {
    const a = await open("2026-12-25 20:00"), s = await txt(a, ".hero"); ok("성탄절은 쉬는 시간", /쉬는 시간/.test(s) && /12\/28\(월\) 10:00/.test(s) && /12\/29\(화\) 00:00/.test(s), s); await a.context().close();
    const b = await open("2026-12-24 23:50"), u = await txt(b, ".hero"); ok("12/24 밤은 01:30까지만", /사는 시간까지 10분/.test(u) && /00:00~01:30/.test(u) && /03:00에 일찍 닫아요/.test(u), u); await b.context().close();
    const c = await open("2027-07-01 22:50"), v = await txt(c, ".hero"); ok("서머타임에는 한 시간 이르게", /23:00~03:30/.test(v), v); await c.context().close();
  },
  async "망가진 자료와 나쁜 글자"() {
    const x = "<img src=x onerror=window.HACK=1>", p = await open("2026-12-22 00:56", { sa: null, more: [{ s: x, a: [] }, { s: "ZZZ" }, { s: "QQQQ", pc: null, rh: null, a: [{ t: 1, g: x }], hold: null }], ls: { "bx2:notes": JSON.stringify([{ id: "1", t: 1, title: x, body: x, tag: x }]), "bx2:links": JSON.stringify([{ id: "1", n: x, u: "https://a.b/" + x }]), "bx2:orders": JSON.stringify([{ id: "1", t: 1, kind: "buy", s: "A", text: x, st: "no", msg: x }]) } });
    for (const r of ["today", "trade", "lab", "book", "link"]) { await p.click(`nav button[data-room=${r}]`); const s = await txt(p); if (/그리다 멈췄어요/.test(s)) ok(r + " 방이 멈춤", false, s.slice(0, 200)); } await p.click("nav button[data-room=trade]"); for (const t of ["sig", "hold", "form", "all"]) await p.click(`button[data-t=${t}]`); await p.waitForTimeout(100); ok("글자가 코드로 바뀌지 않음", !(await p.evaluate(() => window.HACK || document.querySelector("main img")))); ok("오류 없음", !p.errs.length, p.errs); await p.context().close();
  },
  async "좁은 폰에서"() {
    const p = await open("2026-12-22 00:56", { w: 360, ls: { "bx2:notes": JSON.stringify([{ id: "1", t: 1, title: "시험", body: "", tag: "주식" }]) } }), L = []; const see = async n => { const r = await p.evaluate(() => { const o = []; if (document.documentElement.scrollWidth > innerWidth) o.push("옆으로 넘침 " + document.documentElement.scrollWidth); document.querySelectorAll("main *,header *,nav *").forEach(e => { const r = e.getBoundingClientRect(); if (!r.width) return; const f = parseFloat(getComputedStyle(e).fontSize); if (e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && f < 12) o.push("작은 글자 " + f + " " + e.textContent.slice(0, 20)); if (/^(BUTTON|A|INPUT)$/.test(e.tagName) && r.height < 40) o.push("작은 단추 " + Math.round(r.height) + " " + e.textContent.slice(0, 20)); if (r.right > innerWidth + 1 && !e.closest(".chips")) o.push("화면 밖 " + e.className + " " + e.textContent.slice(0, 20)); }); return o; }); r.forEach(x => L.push(n + ": " + x)); };
    for (const r of ["today", "lab", "book", "link", "trade"]) { await p.click(`nav button[data-room=${r}]`); await see(r); } await p.click(".row"); await see("펼친 종목"); for (const t of ["sig", "hold", "form"]) { await p.click(`button[data-t=${t}]`); await see(t); } ok("360 폭에서 넘치거나 작은 것 없음", !L.length, L); await p.context().close();
  },
  async "연구·기록·연결 눌러 보기"() {
    const p = await open("2026-12-22 03:00", { hash: "#lab" }); await p.fill("#ls", "kimc"); await p.click("[data-a=labgo]"); await p.waitForTimeout(150); let s = await txt(p); ok("종목 넣어 보기", /KIMC/.test(s) && /로 사서/.test(s), s.slice(0, 300)); await p.fill("#ls", "NOPE"); await p.click("[data-a=labgo]"); await p.waitForTimeout(150); ok("없는 종목은 없다고 말함", /1분 시세가 없어요/.test(await txt(p)));
    await p.click("[data-a=nnew]"); await p.fill("#nt", "시험 노트"); await p.fill("#nb", "내용"); await p.clock.runFor(35e3); ok("쓰는 동안 화면이 안 지워짐", await p.inputValue("#nb") === "내용"); await p.click("[data-a=nsave]"); ok("노트 저장", /시험 노트/.test(await txt(p)));
    await p.click("nav button[data-room=link]"); await p.click('[data-k="kis"]'); await p.waitForTimeout(100); await p.click('[data-k="rh"]'); await p.waitForTimeout(100); s = await txt(p); ok("한투 시험 단추", /순위 8종목을 받았어요/.test(s), s.slice(0, 300)); await p.fill("#kn", "메모장"); await p.fill("#ku", "javascript:alert(1)"); await p.click("[data-a=ladd]"); ok("이상한 주소는 안 받음", !(await p.evaluate(() => BX.get("links", []).length))); await p.fill("#ku", "https://example.com/a"); await p.click("[data-a=ladd]"); ok("바로가기 더하기", /메모장/.test(await txt(p)));
    await p.click('[data-a=mode][data-w="엑스"]'); ok("실전 단추는 없음", !/실전으로 바꾸기/.test(await txt(p, "#dlg")) && !(await p.locator("#dlg button", { hasText: "실전" }).count())); await p.keyboard.press("Escape"); await p.click("[data-a=realok]"); ok("시험 전에는 못 엶", /아직 열 수 없어요/.test(await txt(p, "#dlg"))); await p.keyboard.press("Escape");
    await p.click("[data-a=stopall]"); await p.click("[data-dlg='0']"); await p.waitForTimeout(80); ok("모두 멈추기는 패턴 없이 '끔'", p.tg.length === 1 && new URL(p.tg[0]).searchParams.get("text") === "끔", p.tg); await p.click("nav button[data-room=book]"); await p.click("[data-a=save]"); const f = (await p.evaluate(() => CALLS)).filter(c => c[0] === "saveFile")[0], j = f && JSON.parse(Buffer.from(f[3], "base64").toString("utf8")); ok("백업 파일", j && j.app === "BiX2" && j.data.notes[0].title === "시험 노트", f);
    const q = await open("2026-12-22 03:00", { hash: "#book" }); await q.setInputFiles("#bk", { name: "b.json", mimeType: "application/json", buffer: Buffer.from(f[3], "base64") }); await q.waitForTimeout(150); ok("백업 되돌리기", (await q.evaluate(() => BX.get("notes", []))).length === 1); ok("오류 없음", !p.errs.length && !q.errs.length, p.errs.concat(q.errs)); await p.context().close(); await q.context().close();
  },
  async "앱 밖에서는 연습 자료"() {
    const p = await open("2026-12-22 15:00", { off: 1 }); ok("연습 자료라고 크게 씀", await p.locator("#demo").isVisible() && /지어낸 종목/.test(await txt(p, "#demo"))); await p.click("[data-a=play]"); for (let i = 0; i < 12; i++) { await p.clock.runFor(5000); } const h = await txt(p, "h1"); ok("밤을 끝까지 돌림", /오늘 밤은 끝났어요/.test(h), h); await p.click("nav button[data-room=trade]"); await p.click("button[data-t=form]"); await p.fill("#fs", "KIMCHI"); await p.fill("#fp", "1.5"); await p.fill("#ft", "1.3"); await p.click("#fg"); await p.waitForTimeout(60); ok("연습에서는 텔레그램을 안 엶", !p.tg.length && /연습이라 보내지 않았어요/.test(await txt(p, "#dlg")));
    const k = await p.evaluate(() => Object.keys(localStorage)); ok("폰에 기록을 안 남김", k.every(x => x === "bx2:room"), k); ok("오류 없음", !p.errs.length, p.errs); await p.context().close();
  }
};
http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css" }[path.extname(f)] || "text/plain" }); r.end(b); }); }).listen(0, async function () {
  port = this.address().port; br = await chromium.launch(); const only = process.argv[2], L = Object.keys(TEST).filter(k => !only || k.includes(only)), W = [];
  for (let i = 0; i < 4; i++) W.push((async () => { while (L.length) { const k = L.shift(); try { const n = out.length; await TEST[k](); } catch (e) { ok(k + " · 시험이 멈춤", false, String(e.message).split("\n").slice(0, 3).join(" ")); } out.push("— " + k); } })()); await Promise.all(W);
  console.log(out.filter(x => !x.startsWith("—")).sort().join("\n")); console.log(bad ? `틀린 것 ${bad}개` : `모두 좋음 (${out.filter(x => !x.startsWith("—")).length}가지)`); await br.close(); this.close(); process.exit(bad ? 1 : 0);
});
