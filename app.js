"use strict";
// Global Mum — English for Chloe. All progress lives on the phone (localStorage).
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const DAY = 86400000;
const store = {
  get(k, d) { try { const v = localStorage.getItem("gm." + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("gm." + k, JSON.stringify(v)); } catch {} }
};
const S = Object.assign({ zh: false, voiceA: "", voiceB: "", voiceM: "", voiceF2: "", rate: 0.95 }, store.get("settings", {}));
const saveS = () => store.set("settings", S);
const G = Object.assign({ xp: 0, streak: 0, best: 0, last: "", freezes: 0, days: {}, done: {}, scores: {}, prog: {}, cards: {}, reviews: 0, gym: 0, mistakes: [], doors: {}, card22: "", turns: {}, ach: {}, look: {} }, store.get("game", {}));
const saveG = () => { store.set("game", G); if (typeof schedulePush === "function") schedulePush(); };

// ---------- sync with a private GitHub repo, so Alberto can follow Chloe's progress ----------
// The key (a GitHub token with access to that repo only) stays on the phone, never in the code.
const SYNC = { repo: "albertomirandaordono-maker/global-mum-datos", path: "data/chloe.json" };
const K = Object.assign({ key: "", role: "", lastSync: "", err: "" }, store.get("sync", {}));
const saveK = () => store.set("sync", K);
let syncT = null, syncSha = null, syncBusy = false;
const ghHead = () => ({ Authorization: `Bearer ${K.key}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" });
const ghUrl = () => `https://api.github.com/repos/${SYNC.repo}/contents/${SYNC.path}`;
const b64e = (t) => btoa(unescape(encodeURIComponent(t)));
const b64d = (t) => decodeURIComponent(escape(atob(t.replace(/\s/g, ""))));
async function ghGet() {
  const r = await fetch(ghUrl() + "?t=" + Date.now(), { headers: ghHead(), cache: "no-store" });
  if (r.status === 404) { syncSha = null; return null; }
  if (!r.ok) throw new Error("GitHub " + r.status);
  const j = await r.json(); syncSha = j.sha; return JSON.parse(b64d(j.content));
}
async function pushNow() {
  if (!K.key || K.role !== "chloe" || syncBusy) return;
  syncBusy = true; clearTimeout(syncT);
  try {
    const content = b64e(JSON.stringify({ v: 1, at: new Date().toISOString(), game: G }, null, 1));
    const put = () => fetch(ghUrl(), { method: "PUT", headers: ghHead(), body: JSON.stringify({ message: "Chloe’s progress · " + ymd(), content, ...(syncSha ? { sha: syncSha } : {}) }) });
    let r = await put();
    if (r.status === 409 || r.status === 422) { await ghGet(); r = await put(); }
    if (!r.ok) throw new Error("GitHub " + r.status);
    syncSha = (await r.json()).content.sha; K.lastSync = new Date().toISOString(); K.err = "";
  } catch (e) { K.err = String(e.message || e); }
  finally { syncBusy = false; saveK(); }
}
function schedulePush() { if (!K.key || K.role !== "chloe") return; clearTimeout(syncT); syncT = setTimeout(pushNow, 4000); }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && syncT) pushNow(); });
async function syncStart() {
  if (!K.key || K.role !== "chloe") return;
  try {
    const remote = await ghGet();
    const fresh = !G.xp && !Object.keys(G.done).length;
    if (remote && remote.game && fresh && remote.game.xp > 0) { Object.assign(G, remote.game); store.set("game", G); toast("Progress restored from your backup"); route(); }
    else schedulePush();
  } catch (e) { K.err = String(e.message || e); saveK(); }
}
const M = GM.missions, B = GM.bosses;
const findM = (id) => M.find((m) => m.id === id);

// ---------- dates, streak, XP ----------
const pad = (x) => String(x).padStart(2, "0");
const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayDiff = (a, b) => Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / DAY);
const activeToday = () => G.last === ymd();
const streakNow = () => { if (!G.last) return 0; const gap = dayDiff(G.last, ymd()) - 1; return gap <= G.freezes ? G.streak : 0; };
function activity(xp = 0) {
  const t = ymd();
  if (G.last !== t) {
    const gap = G.last ? dayDiff(G.last, t) - 1 : 0;
    if (G.last && gap <= G.freezes) { G.freezes -= gap; G.streak += 1; } else G.streak = 1;
    if (G.streak % 7 === 0 && G.freezes < 2) { G.freezes++; toast("Nap Time earned: one free day for your streak 😴"); }
    G.last = t; G.best = Math.max(G.best, G.streak);
  }
  G.xp += xp; G.days[t] = (G.days[t] || 0) + xp;
  const h = new Date().getHours();
  if (h >= 21) earn("owl"); if (h < 7) earn("early"); if (h >= 13 && h < 15) earn("nap");
  if (G.streak >= 7) earn("week"); if (G.streak >= 30) earn("unstop");
  if (deck().length >= 50) earn("words"); if (G.gym >= 100) earn("gym");
  saveG(); head();
}
function earn(id) {
  if (G.ach[id]) return; G.ach[id] = ymd(); saveG();
  const a = GM.achievements.find((x) => x.id === id); if (a) setTimeout(() => toast("Achievement unlocked: " + a.t), 900);
}
const rankOf = (xp) => { let i = 0; GM.ranks.forEach((r, j) => { if (xp >= r[0]) i = j; }); return { i, name: GM.ranks[i][1], next: GM.ranks[i + 1] }; };

// ---------- path through Chapter 0 ----------
const PATH = [...M.map((m) => ({ id: m.id, kind: "m", title: m.title, sub: m.sub, day: m.day })), ...B.map((b) => ({ id: b.id, kind: "b", title: b.title, sub: b.sub, day: b.day })), { id: "exam", kind: "x", title: `Chapter exam`, sub: `30 questions · pass with 80% to win the fridge magnet`, day: "Any time" }];
const isDone = (id) => !!G.done[id];
const isOpen = (i) => i === 0 || isDone(PATH[i - 1].id);
const nextStep = () => PATH.find((s) => !isDone(s.id)) || null;
const hrefOf = (s) => s.kind === "m" ? "#m/" + s.id : s.kind === "b" ? "#boss/" + s.id : "#exam";

// ---------- speech ----------
// ---------- voices (iPhone / Apple text-to-speech) ----------
const FEMALE = /samantha|ava|allison|susan|zoe|nicky|joelle|noelle|karen|moira|tessa|serena|kate|stephanie|martha|catherine|fiona|veena|isha|victoria|siri.*(female|voice 2|voice 4)/i;
const MALE = /daniel|tom|evan|nathan|aaron|arthur|oliver|gordon|lee|rishi|alex|malcolm|jamie|siri.*(male|voice 1|voice 3)/i;
const NOVELTY = /eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|bells|boing|bubbles|cellos|wobble|jester|organ|superstar|trinoids|whisper|zarvox|bahh|albert|fred|junior|ralph|kathy|good news|bad news/i;
const ACCENT = { GB: "UK", US: "US", AU: "Australia", IE: "Ireland", IN: "India", ZA: "South Africa", NZ: "New Zealand", SG: "Singapore", DE: "Germany", AT: "Austria", CH: "Switzerland" };
const vQual = (v) => (/premium/i.test(v.name + v.voiceURI) ? 2 : /enhanced/i.test(v.name + v.voiceURI) ? 1 : 0);
const vGender = (v) => (FEMALE.test(v.name) ? "f" : MALE.test(v.name) ? "m" : "");
const vLabel = (v) => `${v.name.replace(/\s*\((premium|enhanced|english.*)\)/ig, "")} · ${ACCENT[(v.lang.split(/[-_]/)[1] || "").toUpperCase()] || v.lang}${vQual(v) === 2 ? " · Premium ★★" : vQual(v) === 1 ? " · Enhanced ★" : ""}`;
const CAST = { Mei: "A", Pablo: "M", Carmen: "F2", Lin: "F2" };
const PITCH = { Lin: 0.94, Carmen: 1.06 };
const TTS = {
  voices: [], de: null, token: 0,
  load() {
    if (!("speechSynthesis" in window)) return;
    const all = speechSynthesis.getVoices();
    const score = (v) => vQual(v) * 30 + (/^en[-_](GB|US)/i.test(v.lang) ? 5 : /^en[-_](IE|AU)/i.test(v.lang) ? 3 : 0) + (v.localService ? 1 : 0) - (NOVELTY.test(v.name) ? 100 : 0);
    this.voices = all.filter((v) => /^en[-_]/i.test(v.lang) && !NOVELTY.test(v.name)).sort((a, b) => score(b) - score(a));
    const de = all.filter((v) => /^de[-_]/i.test(v.lang) && !NOVELTY.test(v.name)).sort((a, b) => vQual(b) - vQual(a) + (/anna|helena|petra|markus/i.test(b.name) ? 1 : 0) - (/anna|helena|petra|markus/i.test(a.name) ? 1 : 0));
    this.de = de[0] || null;
  },
  // Best voice for a role: A = Mei & stories (female), M = men (Pablo), F2 = other women (Carmen, Lin)
  auto(role) {
    const V = this.voices; if (!V.length) return null;
    const fem = V.filter((v) => vGender(v) === "f"), mal = V.filter((v) => vGender(v) === "m");
    if (role === "M") return mal[0] || V.find((v) => v !== this.role("A")) || V[0];
    if (role === "F2") { const a = this.role("A"); return fem.find((v) => v !== a && v.lang !== a.lang) || fem.find((v) => v !== a) || V.find((v) => v !== a) || V[0]; }
    return fem[0] || V[0];
  },
  role(role) { const name = role === "M" ? S.voiceM : role === "F2" ? S.voiceF2 : S.voiceA; return this.voices.find((v) => v.name === name) || this.auto(role); },
  pick(name, i) { return this.voices.find((v) => v.name === name) || this.voices[i] || this.voices[0] || null; },
  stop() { this.token++; try { speechSynthesis.cancel(); } catch {} },
  // iOS cuts long utterances: read sentence by sentence, with short pauses between sentences and longer ones between paragraphs
  chunks(text) {
    const parts = (text.match(/[^.!?…]+[.!?…]+["”’)]*\s*|[^.!?…]+$/g) || [text]).map((t) => t.trim()).filter(Boolean), out = [];
    // keep "Mr. Smith", "a.m." or "No. 5" together with what follows
    parts.forEach((t) => { const prev = out[out.length - 1]; if (prev && /(\b(Mr|Mrs|Ms|Dr|St|No|vs|etc|approx|[a-z])\.|\d\.)$/i.test(prev)) out[out.length - 1] = prev + " " + t; else out.push(t); });
    return out;
  },
  play(items, onItem, onEnd) {
    if (!("speechSynthesis" in window)) { toast("This browser can’t read aloud."); return; }
    if (!this.voices.length) this.load();
    this.stop(); const tk = this.token;
    const q = []; items.forEach((it, k) => this.chunks(it.text).forEach((t, j, arr) => q.push({ ...it, text: t, k, last: j === arr.length - 1 })));
    let i = 0, shown = -1;
    const next = () => {
      if (tk !== this.token) return;
      if (i >= q.length) { onEnd && onEnd(); return; }
      const it = q[i]; if (it.k !== shown) { shown = it.k; onItem && onItem(it.k); }
      const u = new SpeechSynthesisUtterance(it.text);
      const role = it.v === "B" ? "M" : it.v || "A";
      const v = role === "de" ? this.de : this.role(role);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = role === "de" ? "de-DE" : "en-GB";
      u.rate = S.rate * (it.slow ? 0.85 : 1); u.pitch = it.pitch || 1;
      u.onend = () => { i++; setTimeout(next, it.last ? 550 : 140); }; u.onerror = u.onend;
      try { speechSynthesis.resume(); } catch {}
      speechSynthesis.speak(u);
    };
    next();
  }
};
if ("speechSynthesis" in window) { TTS.load(); speechSynthesis.onvoiceschanged = () => TTS.load(); }
// Read-aloud fixes: markers out, Chinese out, symbols the voices read badly spelled out
const clean = (s) => s.replace(/\[[wpg]:([^\]|]+)(\|[^\]]*)?\]/g, "$1").replace(/[㐀-鿿]+/g, "")
  .replace(/\b([ap])\.m\./gi, "$1m").replace(/×\s*(\d)/g, " times $1").replace(/\bSt\. (?=[A-Z])/g, "Saint ").replace(/&/g, " and ").replace(/\be\.g\./g, "for example").replace(/\bi\.e\./g, "that is")
  .replace(/€\s?(\d+(?:[.,]\d+)?)/g, "$1 euros").replace(/(\d)\s?km\b/g, "$1 kilometres").replace(/[–—]/g, ", ").replace(/\s+([,.?!])/g, "$1").replace(/\s{2,}/g, " ");
const say = (text, v) => TTS.play([{ text: clean(text), v }]);
const SPK = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>`;
const PLAY = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>`;
const STOP = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>`;
const BACK = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>`;
const FLAME = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A8435F" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 1 1.5 2 2 3-5z"/></svg>`;
const GEAR = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>`;
const speakBtn = (text, v = "A") => `<button class="speak" data-say="${esc(text)}" data-v="${v}" aria-label="Listen">${SPK}</button>`;
document.addEventListener("click", (e) => { const b = e.target.closest("[data-say]"); if (b) { e.preventDefault(); say(b.dataset.say, b.dataset.v); } });

// ---------- small UI helpers ----------
let toastT;
function toast(msg) {
  let el = $("#toast"); if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; document.body.appendChild(el); }
  el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (el.hidden = true), 2800);
}
function confetti() {
  const c = document.createElement("div"); c.className = "confetti";
  const cols = ["#F2A7B8", "#9ED8BF", "#F8D27A", "#AFD8F0", "#E3D8F5"];
  for (let i = 0; i < 60; i++) { const p = document.createElement("i"); p.style.left = Math.random() * 100 + "%"; p.style.background = cols[i % 5]; p.style.animationDelay = Math.random() * 0.6 + "s"; p.style.transform = `rotate(${Math.random() * 360}deg)`; c.appendChild(p); }
  document.body.appendChild(c); setTimeout(() => c.remove(), 3400);
}
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = (s) => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[.?!,]/g, "").replace(/\s+/g, " ").trim();
const zhOn = () => S.zh;
const Z = (zh) => `<span class="zh tr zl">${esc(zh)}</span>`;
const TZ = { m0: [`认识 Mei`, `在法兰克福的新生活`], m1: [`门边的靴子`, `德国的圣尼古拉节`], m2: [`热红酒和姜饼`, `法兰克福的圣诞市场`], m3: [`三王与彩票`, `西班牙式圣诞`], m4: [`平安夜的苹果`, `中国式圣诞`], m5: [`礼物泛滥`, `四个送礼人，一间小公寓`],
  b1: [`真正的圣诞老人`, `从今天土耳其的一位主教，到荷兰的 Sinterklaas 和可口可乐的圣诞老人。`], b2: [`圣诞视频通话`, `上海的外婆和瓦伦西亚的 Carmen 奶奶在同一个通话里——说英语。`], exam: [`章节考试`, `30 道题 · 达到 80% 赢得冰箱贴`] };
const STEPS_ZH = ["日记", "阅读", "理解问题", "语法", "练习", "单词", "地道表达", "轮到你了"];
const ROUND_ZH = { Listen: "听", Read: "读", Understand: "理解", "Grammar mix": "语法综合", Words: "单词", "The call": "通话" };

// ---------- header & tabs ----------
let ROUTE = "today";
function head(opts) {
  if (opts) head.o = opts; const o = head.o || {};
  const left = o.back ? `<a class="back" href="${o.back}" aria-label="Back">${BACK}</a><div style="flex:1;font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(o.title || "")}</div>`
    : `<div style="flex:1"></div>`;
  document.querySelector("header.top").classList.toggle("flat", !o.back);
  $("#head").innerHTML = `${left}<button class="zhbtn zh ${S.zh ? "on" : ""}" id="zhb" aria-label="Show Chinese translations">中</button>${o.back ? "" : `<a class="iconbtn" href="#settings" aria-label="Settings">${GEAR}</a>`}`;
  $("#zhb").onclick = () => { S.zh = !S.zh; saveS(); document.body.classList.toggle("zhon", S.zh); $("#zhb").classList.toggle("on", S.zh); toast(S.zh ? "中文翻译：开 · Chinese on" : "中文翻译：关 · Chinese off"); };
}
function tabs() {
  const T = [["today", "Today", ICON.today], ["journey", "Journey", ICON.journey], ["practice", "Practice", ICON.practice], ["fridge", "Fridge", ICON.fridge]];
  const on = { today: "today", journey: "journey", chapter: "journey", practice: "practice", cards: "practice", gym: "practice", fridge: "fridge", advent: "today" }[ROUTE] || "";
  $("#tabs").innerHTML = T.map(([k, l, ic]) => `<a href="#${k}" class="${on === k ? "on" : ""}" aria-label="${l}">${ic}<span>${l}</span></a>`).join("");
}

const sv = (d, w = 24) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

// Cartoon icons for the stat tiles (thick outline, flat fills, little faces)
const CART = {
  flame: `<svg width="36" height="36" viewBox="0 0 48 48"><path d="M24 4c3 7 13 11 13 23a13 13 0 0 1-26 0c0-6 3-9 5-12 1 4 3 6 5 6-2-6 0-12 3-17z" fill="#FF8A5B" stroke="#34303F" stroke-width="2.6" stroke-linejoin="round"/><path d="M24 22c2 4 7 6 7 11a7 7 0 0 1-14 0c0-3 2-5 3-6 1 2 2 3 3 3-1-3 0-6 1-8z" fill="#FFD166" stroke="#34303F" stroke-width="2" stroke-linejoin="round"/><circle cx="21.5" cy="34" r="1.4" fill="#34303F"/><circle cx="26.5" cy="34" r="1.4" fill="#34303F"/><path d="M22 37.5q2 1.6 4 0" fill="none" stroke="#34303F" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="17" cy="27" rx="1.6" ry="3" fill="#fff" opacity=".7" transform="rotate(20 17 27)"/></svg>`,
  star: `<svg width="36" height="36" viewBox="0 0 48 48"><path d="M24 4.5l5.6 11.6 12.7 1.8-9.2 8.9 2.2 12.6L24 33.4l-11.3 6 2.2-12.6-9.2-8.9 12.7-1.8z" fill="#FFD84D" stroke="#34303F" stroke-width="2.6" stroke-linejoin="round"/><circle cx="20" cy="23" r="1.6" fill="#34303F"/><circle cx="28" cy="23" r="1.6" fill="#34303F"/><path d="M21 27.5q3 2.6 6 0" fill="none" stroke="#34303F" stroke-width="1.8" stroke-linecap="round"/><circle cx="17" cy="27" r="1.8" fill="#F59AB0" opacity=".8"/><circle cx="31" cy="27" r="1.8" fill="#F59AB0" opacity=".8"/><path d="M16 15l2.5-1" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/></svg>`,
  medal: `<svg width="36" height="36" viewBox="0 0 48 48"><path d="M15 4h8l4 14h-8z" fill="#F2A7B8" stroke="#34303F" stroke-width="2.4" stroke-linejoin="round"/><path d="M33 4h-8l-4 14h8z" fill="#9ED8BF" stroke="#34303F" stroke-width="2.4" stroke-linejoin="round"/><circle cx="24" cy="30" r="13" fill="#FFCF5C" stroke="#34303F" stroke-width="2.6"/><circle cx="24" cy="30" r="8.5" fill="#FFE49A" stroke="#34303F" stroke-width="1.8"/><path d="M24 25l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="#F29E4C" stroke="#34303F" stroke-width="1.3" stroke-linejoin="round"/><path d="M15 26a10 10 0 0 1 4-5" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".8"/></svg>`
};
const ICON = {
  today: sv('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
  journey: sv('<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'),
  practice: sv('<path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11"/>'),
  fridge: sv('<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 10h14M9 5v2M9 13v4"/>'),
  star: sv('<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.4 6.4 20.3l1.1-6.2L3 9.7l6.2-.9z"/>', 26),
  badge: sv('<circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-3 5 3-1.5-8"/>', 26),
  flame: sv('<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 1 1.5 2 2 3-5z"/>', 26)
};
// bottom bar: glass pill that shrinks to icons when scrolling or idle; expands on touch
let navT;
function navMax() { const n = $("nav.tabs"); n.classList.remove("min"); clearTimeout(navT); navT = setTimeout(navMin, 3500); }
function navMin() { $("nav.tabs").classList.add("min"); }
window.addEventListener("scroll", () => { navMin(); }, { passive: true });
document.addEventListener("DOMContentLoaded", () => {});
setTimeout(() => { const n = $("nav.tabs"); n.addEventListener("touchstart", navMax, { passive: true }); n.addEventListener("mouseenter", navMax); }, 0);

// ---------- flashcards ----------
const INTERVAL = [0, 1, 2, 4, 8, 16, 32];
function deck() { const out = []; M.forEach((m) => { if (isDone(m.id)) for (const k in m.vocab) out.push({ k, m: m.id, ...m.vocab[k] }); }); return out; }
const dueCards = () => { const now = Date.now(); return deck().filter((c) => !G.cards[c.k] || G.cards[c.k].d <= now); };

// ---------- Today ----------

// ---------- rank ladder (tap the rank tile) ----------
const RANK_ZH = [`游客`, `访客`, `新来的`, `邻居`, `本地人`, `自己人`, `大使`, `环球妈妈`];
// Mei's outfit for each rank: option A by default, Chloe can switch to B or C
const LOOK_ZH = [[`太阳帽和相机`, `帽子、墨镜和地图`, `渔夫帽和自拍杆`], [`贝雷帽和围巾`, `雨伞和风衣`, `背包和旅行指南`], [`搬家纸箱`, `毛线帽和羽绒服`, `新钥匙`], [`给邻居的蛋糕`, `垃圾分类达人`, `茶和一句 Hallo`], [`巴伐利亚裙`, `椒盐卷饼和苹果酒`, `自行车头盔`], [`圣马丁灯笼`, `幼儿园妈妈`, `热红酒达人`], [`三国旗绶带`, `麦克风`, `挥舞旗帜`], [`皇冠和斗篷`, `超级妈妈`, `手捧世界`]];
const lookOf = (i) => (G.look || {})[i] || 0;
const meiIcon = (i) => GM.mei[i][lookOf(i)].svg;
function openRanks() {
  const r = rankOf(G.xp);
  const rows = GM.ranks.map(([xp, name], i) => {
    const got = i <= r.i;
    const pick = got ? `<label class="rksel"><span class="vh">Outfit for ${esc(name)}</span><select data-look="${i}">${GM.mei[i].map((o, k) => `<option value="${k}" ${k === lookOf(i) ? "selected" : ""}>${o.k} · ${esc(o.t)}${S.zh ? " · " + LOOK_ZH[i][k] : ""}</option>`).join("")}</select></label>` : "";
    return `<div class="rkrow ${got ? "got" : "lk"} ${i === r.i ? "cur" : ""}">
      <span class="rkic">${got ? `<span class="mei">${meiIcon(i)}</span>` : `<span class="lock">🔒 Locked</span>`}</span>
      <span class="rkn"><b>${i + 1}. ${esc(name)}</b>${Z(RANK_ZH[i])}${pick}</span>
      <span class="rkxp">${i === r.i ? "You are here" : xp.toLocaleString("en") + " XP"}</span></div>`;
  }).join("");
  openSheet(`<div><h2>All ranks</h2>${Z("所有等级")}</div><p class="sub">${r.next ? `${r.next[0] - G.xp} XP to ${esc(r.next[1])}.` : "You reached the top rank!"}</p><p class="sub" style="font-size:13px">Pick Mei’s outfit for every rank you have unlocked.</p>${Z("为每个已解锁的等级选择 Mei 的装扮。")}<div class="rklist">${rows}</div>`);
  $$("[data-look]").forEach((sel) => (sel.onchange = () => {
    G.look = G.look || {}; G.look[sel.dataset.look] = +sel.value; saveG();
    const ic = sel.closest(".rkrow").querySelector(".mei"); if (ic) ic.innerHTML = meiIcon(+sel.dataset.look);
    const t = $("#rankt .ic"); if (t) t.innerHTML = meiIcon(rankOf(G.xp).i);
  }));
}
function viewToday() {
  head({}); const h = new Date().getHours();
  const hi = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  const r = rankOf(G.xp), nx = nextStep();
  const t = new Date(); const dec = t.getMonth() === 11 && t.getFullYear() === 2026 ? t.getDate() : (t > new Date(2026, 11, 31) ? 31 : 0);
  const start = Math.min(19, Math.max(12, dec - 3));
  const strip = Array.from({ length: 7 }, (_, i) => start + i).map((n) => `<div class="d7 ${G.doors[n] ? "op" : doorState(n) === "ready" ? "rd" : ""}" style="${giftStyle(n)}"><i></i><em>${n}</em></div>`).join("");
  const readyDoors = Object.keys(GM.advent).filter((n) => doorState(+n) === "ready").length;
  const lastDone = [...M].reverse().find((m) => isDone(m.id));
  const diary = lastDone ? `<div class="diaryt"><div class="kick m">Mei’s diary · ${esc(lastDone.diary.date)}</div><p>“${esc(lastDone.diary.en.split(". ").slice(-3).join(". "))}”</p>${Z(lastDone.diary.zh)}</div>`
    : `<div class="diaryt"><div class="kick m">Meet Mei</div><p>Mei is from Shanghai. Three weeks ago she moved to Frankfurt with her Spanish husband and their two kids. This December she starts a diary in English… and you can read it.</p>${Z("Mei 来自上海。三周前，她和西班牙丈夫、两个孩子搬到了法兰克福。这个十二月，她开始用英语写日记……你可以读到它。")}</div>`;
  let main;
  if (!nx) main = `<div class="card stack s"><div class="kick">Chapter 0 complete</div><h2>You did it! 🎄</h2><p class="sub">The next chapter, “Three Languages, One Home”, is on its way. Meanwhile: flashcards, the Grammar Gym and the Advent calendar.</p><a class="btn" href="#practice">Practise</a></div>`;
  else {
    const m = nx.kind === "m" ? findM(nx.id) : null; const i = PATH.indexOf(nx);
    const label = nx.kind === "m" ? `Mission ${i} of 5` : nx.kind === "b" ? `Weekend boss` : `Final exam`;
    main = `<div class="card stack s"><div class="kick">${i === 0 ? "Start here · Prologue" : "Next · " + label} · ${esc(nx.day)}</div><div><h2 style="font-size:23px">${esc(nx.title)}</h2>${Z(TZ[nx.id][0])}</div><p class="sub">${esc(nx.sub)}</p>${Z(TZ[nx.id][1])}
      ${m ? `<div class="row wrapr"><span class="chip c">Grammar: ${esc(m.gram.title)}</span><span class="chip">${Object.keys(m.vocab).length} new words</span><span class="chip">≈ 25 min</span></div>` : ""}
      <a class="btn" href="${hrefOf(nx)}">${G.prog[nx.id] ? "Continue" : nx.kind === "b" ? "Fight the boss" : nx.kind === "x" ? "Take the exam" : "Start mission"}</a></div>`;
  }
  const due = dueCards().length;
  $("#view").innerHTML = `<div class="stack">
    ${K.key && K.role === "coach" ? `<a class="card row" href="#coach" style="text-decoration:none;color:var(--ink);gap:12px;background:var(--blue-l)"><span style="font-size:26px">👀</span><div style="flex:1"><b>Ver el progreso de Chloe</b><div class="sub" style="font-size:13px">Racha, misiones, puertas y lo que ha escrito</div></div><span>›</span></a>` : ""}
    <div><h1>${hi}, Chloe</h1>${Z(h < 12 ? "早上好，Chloe" : h < 18 ? "下午好，Chloe" : "晚上好，Chloe")}</div>
    <div class="stats3">
      <div class="st f"><span class="ic">${CART.flame}</span><b>${streakNow()}</b><span>day streak</span>${G.freezes ? `<small>😴 ${G.freezes} nap day${G.freezes > 1 ? "s" : ""}</small>` : `<small>${activeToday() ? "done today ✓" : "study today!"}</small>`}</div>
      <div class="st x"><span class="ic">${CART.star}</span><b>${G.xp}</b><span>XP</span><small>+${G.days[ymd()] || 0} today</small></div>
      <div class="st r" id="rankt" role="button"><span class="ic mei">${meiIcon(r.i)}</span><b class="rk">${esc(r.name)}</b><span>rank ${r.i + 1} of 8</span><small>${r.next ? r.next[0] - G.xp + " XP to go" : "top rank"}</small><small class="tapme">See all ranks ›</small></div>
    </div>
    ${r.next ? `<div class="rankbar" id="rankb" role="button"><div class="row" style="justify-content:space-between;font-size:12px;color:var(--mut)"><span>${esc(r.name)}</span><span>Next: <b style="color:var(--ink)">${esc(r.next[1])}</b></span></div><div class="rb"><div style="width:${Math.round(((G.xp - GM.ranks[r.i][0]) / (r.next[0] - GM.ranks[r.i][0])) * 100)}%"></div></div></div>` : ""}
    ${dec ? `<a class="advent" href="#advent">${GARLAND}<div class="row" style="justify-content:space-between"><b class="disp" style="font-size:16px;display:flex;align-items:center;gap:6px">${TREE(22)}Advent calendar</b><span style="font-size:12px;opacity:.9">${readyDoors ? readyDoors + " door" + (readyDoors > 1 ? "s" : "") + " ready to open!" : "Tap to see the doors"}</span></div><div class="doors7">${strip}</div></a>` : ""}
    ${main}
    ${diary}
    <div class="row"><a class="tile" href="#cards"><b>${due} card${due === 1 ? "" : "s"}</b><span>to review</span></a><a class="tile" href="#mistakes"><b>${G.mistakes.length} mistake${G.mistakes.length === 1 ? "" : "s"}</b><span>back in Grammar Gym</span></a></div>
  </div>`;
  [$("#rankt"), $("#rankb")].forEach((e) => e && (e.onclick = openRanks));
}

// ---------- text with highlights ----------
function segHTML(s) {
  let out = "", last = 0;
  for (const x of s.matchAll(/\[([wpg]):([^\]]+)\]/g)) {
    out += esc(s.slice(last, x.index)); const [shown, key] = x[2].split("|");
    out += `<button class="hl ${x[1]}" data-k="${esc((key || shown).toLowerCase())}" data-t="${x[1]}">${esc(shown)}</button>`;
    last = x.index + x[0].length;
  }
  return out + esc(s.slice(last));
}
function openSheet(html) { $("#sheetin").innerHTML = `<div class="grab"></div>${html}<button class="btn ghost" id="shclose">Close</button>`; $("#sheet").classList.add("open"); $("#shclose").onclick = closeSheet; }
function closeSheet() { $("#sheet").classList.remove("open"); }
function wireHL(root, m) {
  root.onclick = (e) => {
    const b = e.target.closest(".hl"); if (!b) return;
    if (b.dataset.t === "g") { openSheet(`<div class="kick">Today’s grammar</div><h2>${esc(m.gram.title)}</h2><p style="margin:0;line-height:1.5">${esc(m.gram.short)}</p><p class="sub">You’ll practise it in step 4.</p>`); return; }
    const v = m.vocab[b.dataset.k]; if (!v) return;
    openSheet(`<div class="row" style="justify-content:space-between"><h2>${esc(b.dataset.k)}</h2>${speakBtn(b.dataset.k)}</div><div class="kick m">${esc(v.pos)}${b.dataset.t === "p" ? " · phrase" : ""}</div><div style="font-size:15px;line-height:1.5">${esc(v.en)}</div><div class="zh" style="color:var(--zh);font-size:15px">${esc(v.zh)}</div><div class="ex" style="font-style:italic;color:var(--mut);font-size:14px">“${esc(v.ex)}”</div><span class="chip g">✓ Goes into your flashcards</span>`);
  };
}

// ---------- exercise engine ----------
// list items: grammar exercises {t:gap|pick|type|spot|order}, or {t:"mc", q, o, a} (questions / vocab)
function runQuiz(el, list, { record = false, gym = false, onDone, showCount = true } = {}) {
  let i = 0, right = 0;
  const show = () => {
    if (i >= list.length) { onDone(right, list.length); return; }
    const e = list[i]; let answered = false, sel = [];
    const top = showCount ? `<div class="row" style="justify-content:space-between"><span class="kick m">${esc(labelOf(e))}</span><span class="sub">${i + 1} / ${list.length}</span></div>` : "";
    let body = "";
    if (e.t === "gap") body = `${Z("选择正确的词填空。")}<div class="q">${esc(e.q).replace("___", `<span class="gap" id="gp">&nbsp;</span>`)}</div><div class="${e.o.every((o) => o.length < 16) ? "opts2" : "stack s"}">${e.o.map((o, j) => `<button class="opt" data-j="${j}">${esc(o)}</button>`).join("")}</div>`;
    if (e.t === "pick") body = `<div class="q" style="font-size:17px">Which sentence is correct?</div>${Z("哪个句子是正确的？")}<div class="stack s">${e.o.map((o, j) => `<button class="opt" data-j="${j}">${esc(o)}</button>`).join("")}</div>`;
    if (e.t === "mc") body = `<div class="q" style="font-size:18px">${esc(e.q)}</div>${e.zhq ? Z(e.zhq) : ""}<div class="stack s">${e.o.map((o, j) => `<button class="opt" data-j="${j}">${esc(o)}</button>`).join("")}</div>`;
    if (e.t === "type") body = `${Z("写出括号里动词的正确形式，或缺少的单词。")}<div class="q">${esc(e.q).replace("___", `<span class="gap">&nbsp;?&nbsp;</span>`)}</div><input class="txt" id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the missing words"><button class="btn dark" id="chk">Check</button>`;
    if (e.t === "spot") body = `<div class="q" style="font-size:17px">Tap the wrong word.</div>${Z("点出错误的单词。")}<div class="row wrapr">${e.s.split(" ").map((w, j) => `<button class="tok" data-j="${j}">${esc(w)}</button>`).join("")}</div>`;
    if (e.t === "order") { e._sh = e._sh || shuffleUntilDifferent(e.a.split(" ")); body = `<div class="q" style="font-size:17px">Put the words in order.</div>${Z("把单词排成正确的顺序。")}<div class="ans" id="ans"></div><div class="row wrapr" id="pool">${e._sh.map((w, j) => `<button class="tok" data-j="${j}">${esc(w)}</button>`).join("")}</div><button class="btn dark" id="chk" disabled>Check</button>`; }
    el.innerHTML = `<div class="card stack">${top}${body}<div id="fb"></div><button class="btn" id="nx" hidden>${i + 1 < list.length ? "Next" : "Finish"}</button></div>`;
    const finish = (ok, extra = "") => {
      if (answered) return; answered = true; if (ok) right++;
      const id = e.id;
      if (record && id) { if (!ok && !G.mistakes.includes(id)) G.mistakes.push(id); if (ok && gym) G.mistakes = G.mistakes.filter((x) => x !== id); }
      if (gym) { G.gym++; if (G.gym >= 100) earn("gym"); }
      if (gym || record) saveG();
      const why = e.why ? `<span>${esc(e.why)}</span>${e.zh ? `<span class="zh">${esc(e.zh)}</span>` : ""}` : "";
      $("#fb", el).innerHTML = `<div class="fb ${ok ? "ok" : "no"}"><b>${ok ? "Correct!" : "Not quite."}</b> ${extra}${why ? "<br>" + why : ""}</div>`;
      $("#nx", el).hidden = false; $("#nx", el).onclick = () => { i++; show(); window.scrollTo(0, 0); };
    };
    if (["gap", "pick", "mc"].includes(e.t)) $$(".opt", el).forEach((b) => (b.onclick = () => {
      if (answered) return; const j = +b.dataset.j; const ok = j === e.a;
      $$(".opt", el).forEach((x) => { x.disabled = true; if (+x.dataset.j === e.a) x.classList.add("ok"); });
      if (!ok) b.classList.add("no");
      if (e.t === "gap") { $("#gp", el).textContent = e.o[e.a]; $("#gp", el).style.color = ok ? "var(--pine-d)" : "var(--coral-d)"; }
      finish(ok);
    }));
    if (e.t === "type") {
      const go = () => { const v = $("#ti", el).value; if (!v.trim()) return; const ok = e.a.some((a) => norm(a) === norm(v)); $("#ti", el).disabled = true; $("#chk", el).hidden = true; finish(ok, ok ? "" : `Answer: <b>${esc(e.a[0])}</b>.`); };
      $("#chk", el).onclick = go; $("#ti", el).onkeydown = (k) => { if (k.key === "Enter") go(); };
    }
    if (e.t === "spot") $$(".tok", el).forEach((b) => (b.onclick = () => {
      if (answered) return; const ok = +b.dataset.j === e.w;
      $$(".tok", el).forEach((x) => { if (+x.dataset.j === e.w) x.classList.add("ok"); });
      if (!ok) b.classList.add("no"); finish(ok, `<br>✓ ${esc(e.fix)}`);
    }));
    if (e.t === "order") {
      const pool = $$("#pool .tok", el);
      const paint = () => { $("#ans", el).innerHTML = sel.map((j, k) => `<button class="tok" data-k="${k}">${esc(e._sh[j])}</button>`).join(""); pool.forEach((b) => b.classList.toggle("used", sel.includes(+b.dataset.j))); $("#chk", el).disabled = sel.length !== e._sh.length;
        $$("#ans .tok", el).forEach((b) => (b.onclick = () => { if (answered) return; sel.splice(+b.dataset.k, 1); paint(); })); };
      pool.forEach((b) => (b.onclick = () => { if (answered || sel.includes(+b.dataset.j)) return; sel.push(+b.dataset.j); paint(); }));
      $("#chk", el).onclick = () => { const v = sel.map((j) => e._sh[j]).join(" "); const ok = norm(v) === norm(e.a); $("#chk", el).hidden = true; finish(ok, ok ? "" : `<br>✓ ${esc(e.a)}`); };
    }
  };
  show();
}
const shuffleUntilDifferent = (a) => { let s = shuffle(a), n = 0; while (s.join(" ") === a.join(" ") && n++ < 10) s = shuffle(a); return s; };
const labelOf = (e) => ({ gap: "Fill the gap", pick: "Choose the correct sentence", type: "Write the missing word", spot: "Spot the mistake", order: "Word order", mc: e.kind || "Question" }[e.t]);
const exOf = (m) => m.gram.ex.map((e, j) => ({ ...e, id: m.id + "." + j }));
const exById = (id) => { const [mid, j] = id.split("."); const m = findM(mid); return m && m.gram.ex[+j] ? { ...m.gram.ex[+j], id } : null; };
const qMC = (q, kind = "Comprehension") => ({ t: "mc", q: q.q, zhq: q.zh, o: q.o, a: q.a, kind });
function vocabMC(n, pool) {
  const all = pool || M.flatMap((m) => Object.keys(m.vocab).map((k) => ({ k, ...m.vocab[k] })));
  return shuffle(all).slice(0, n).map((v) => { const wrong = shuffle(all.filter((x) => x.k !== v.k)).slice(0, 3).map((x) => x.k); const o = shuffle([v.k, ...wrong]); return { t: "mc", kind: "Words", q: `Which word or phrase means: “${v.en}”`, o, a: o.indexOf(v.k), why: `${v.k} = ${v.zh}` }; });
}

// ---------- missions ----------
const STEPS = ["Diary", "Read", "Questions", "Grammar", "Practice", "Words", "Phrases", "Your turn"];
function viewMission(id) {
  const m = findM(id), i = PATH.findIndex((s) => s.id === id);
  if (!m || !isOpen(i)) { location.hash = "#chapter"; return; }
  let step = Math.min(G.prog[id] || 0, 7);
  const go = (s) => { step = s; G.prog[id] = s; saveG(); TTS.stop(); render(); window.scrollTo(0, 0); };
  const render = () => {
    head({ back: "#chapter", title: (i === 0 ? "Prologue" : "Mission " + i) + " · " + m.title });
    const bar = `<div class="row" style="gap:10px"><div class="bar" style="grid-template-columns:repeat(8,minmax(0,1fr))">${STEPS.map((_, k) => `<div class="${k < step ? "d" : k === step ? "c" : ""}"></div>`).join("")}</div></div>`;
    const kick = `<div><div class="kick">Step ${step + 1} · ${STEPS[step]}</div>${Z(STEPS_ZH[step])}</div>`;
    const nav = (label = "Next", dis = false) => `<button class="btn" id="next" ${dis ? "disabled" : ""}>${label}</button>`;
    let body = "";
    if (step === 0) body = `${kick}<div><h1>${esc(m.title)}</h1>${Z(TZ[id][0])}</div><p class="sub">${esc(m.sub)}</p>${Z(TZ[id][1])}
      <div class="card stack s" style="background:#FFFDF8;border:1.5px dashed #D8CFC0"><div class="row" style="justify-content:space-between"><span class="kick m">Mei’s diary · ${esc(m.diary.date)}</span>${speakBtn(m.diary.en)}</div><p style="margin:0;font-size:17px;line-height:1.65;font-style:italic">${esc(m.diary.en)}</p><p class="ztr zh tr">${esc(m.diary.zh)}</p></div>
      <p class="sub">Tip: tap 中 at the top to see the Chinese translation.</p>${Z("提示：点击顶部的“中”可以显示或隐藏中文翻译。")}${nav("Read the story")}`;
    if (step === 1) body = `${kick}<h1>${esc(m.text.title)}</h1>
      <div class="player"><button class="play" id="pl" aria-label="Play">${PLAY}</button><div style="flex:1;font-size:14px;color:var(--mut)" id="plt">Listen while you read</div></div>
      <div class="stack" id="txt">${m.text.paras.map((p, k) => `<div><p class="para" id="pa${k}">${segHTML(p.en)}</p><p class="ztr zh tr">${esc(p.zh)}</p></div>`).join("")}</div>
      <div class="legend"><span><span style="background:var(--hl);padding:0 4px;border-radius:3px">word</span> new word</span><span><span style="background:var(--ph);padding:0 4px;border-radius:3px">phrase</span> useful phrase</span><span><span style="border-bottom:2px solid var(--coral)">grammar</span> today’s grammar</span></div>
      <p class="sub">Tap any highlighted word to see what it means.</p>${Z("点击高亮的单词或短语，查看意思。")}${nav("I’ve read it")}`;
    if (step === 2) body = `${kick}<div><h1>Did you understand?</h1>${Z("你读懂了吗？")}</div><div id="qz"></div>`;
    if (step === 3) { const g = m.gram; body = `${kick}<h1>${esc(g.title)}</h1><div class="card p12"><p style="margin:0;line-height:1.5">${esc(g.intro.en)}</p><p class="zh" style="margin:6px 0 0;color:var(--zh);font-size:14px;line-height:1.5">${esc(g.intro.zh)}</p></div>
      ${g.points.map((p) => `<div class="point"><h3>${esc(p.h)}</h3><p style="margin:6px 0 0;font-size:15px;line-height:1.5">${esc(p.en)}</p><p class="zh" style="margin:4px 0 0;font-size:14px;color:var(--zh);line-height:1.5">${esc(p.zh)}</p><ul>${p.ex.map((x) => `<li><span>${esc(x)}</span>${speakBtn(x.replace(/\(.*\)/, ""))}</li>`).join("")}</ul></div>`).join("")}
      <div class="trap"><div class="kick">⚠ Chinese trap</div><p>${esc(g.trap.en)}</p><p class="zh">${esc(g.trap.zh)}</p></div>${nav("Start practice · 15 exercises")}`; }
    if (step === 4) body = `${kick}<div id="qz"></div>`;
    if (step === 5) body = `${kick}<div><h1>Your new words</h1>${Z("你的新单词")}</div><p class="sub">These go into your flashcards today. You’ll review them over the next days.</p>${Z("这些单词今天会加入你的单词卡，接下来几天会复习。")}
      ${Object.entries(m.vocab).map(([k, v]) => `<div class="vcard"><div class="row" style="justify-content:space-between"><span class="w">${esc(k)}</span>${speakBtn(k + ". " + v.ex)}</div><span class="kick m">${esc(v.pos)}</span><span style="font-size:15px;line-height:1.45">${esc(v.en)}</span><span class="zh" style="color:var(--zh)">${esc(v.zh)}</span><span class="ex">“${esc(v.ex)}”</span></div>`).join("")}${nav()}`;
    if (step === 6) body = `${kick}<div><h1>Say it like a local</h1>${Z("像本地人一样说")}</div><p class="sub">Three sentences you can use today.</p>${Z("今天就能用上的三句话。")}
      ${m.local.map((l) => `<div class="vcard"><div class="row" style="justify-content:space-between;align-items:flex-start"><span style="font-size:18px;font-weight:600;line-height:1.35">${esc(l.en)}</span>${speakBtn(l.en)}</div><span class="zh" style="color:var(--zh)">${esc(l.zh)}</span><span class="ex">${esc(l.when)}</span></div>`).join("")}
      <div class="card stack s" style="background:var(--blue-l)"><div class="kick" style="color:var(--blue-d)">🇩🇪 Wort des Tages</div><div class="row" style="justify-content:space-between"><b class="disp" style="font-size:22px">${esc(m.wort.de)}</b>${speakBtn(m.wort.de, "de")}</div><span>${esc(m.wort.en)} · <span class="zh">${esc(m.wort.zh)}</span></span><span style="font-size:13px;color:var(--mut)">${esc(m.wort.note)}</span></div>${nav()}`;
    if (step === 7) body = `${kick}<div><h1>Your turn</h1>${Z("轮到你了")}</div><div class="card p12"><p style="margin:0;line-height:1.5">${esc(m.turn.en)}</p><p class="zh" style="margin:6px 0 0;color:var(--zh);font-size:14px">${esc(m.turn.zh)}</p></div>
      <textarea id="tt" placeholder="Write here… (Train and Fire Truck are welcome!)">${esc(G.turns[id] || "")}</textarea>
      <button class="btn ghost" id="model">Show the model answer</button><div id="mod"></div>${nav(isDone(id) ? "Done" : "Finish mission")}`;
    $("#view").innerHTML = `<div class="stack">${bar}${body}</div>`;
    const nx = $("#next"); if (nx) nx.onclick = () => (step < 7 ? go(step + 1) : complete());
    if (step === 1) {
      wireHL($("#txt"), m); let playing = false;
      $("#pl").onclick = () => { if (playing) { TTS.stop(); playing = false; $("#pl").innerHTML = PLAY; $$(".para").forEach((p) => p.classList.remove("now")); return; }
        playing = true; $("#pl").innerHTML = STOP;
        TTS.play(m.text.paras.map((p) => ({ text: clean(p.en) })), (k) => { $$(".para").forEach((p) => p.classList.remove("now")); const el = $("#pa" + k); if (el) { el.classList.add("now"); el.scrollIntoView({ behavior: "smooth", block: "center" }); } },
          () => { playing = false; $("#pl").innerHTML = PLAY; $$(".para").forEach((p) => p.classList.remove("now")); }); };
    }
    if (step === 2) runQuiz($("#qz"), m.qs.map((q) => qMC(q)), { onDone: (r, n) => { $("#qz").innerHTML = `<div class="card stack center"><div class="score">${r}/${n}</div><p class="sub">${r === n ? "Perfect reading!" : "Good — you can read the text again any time."}</p><button class="btn" id="nq">Next: grammar</button></div>`; $("#nq").onclick = () => go(3); } });
    if (step === 4) runQuiz($("#qz"), exOf(m), { record: true, onDone: (r, n) => { G.scores[id] = Math.max(G.scores[id] || 0, Math.round((r / n) * 100)); saveG(); $("#qz").innerHTML = `<div class="card stack center"><div class="kick">Practice finished</div><div class="score">${r}/${n}</div><p class="sub">${r >= 13 ? "Excellent! This grammar is yours." : r >= 9 ? "Good work. Your mistakes are waiting in the Grammar Gym." : "This one is tricky. Read the explanation again and try the Grammar Gym later."}</p><button class="btn" id="nq">Next: new words</button></div>`; $("#nq").onclick = () => go(5); } });
    if (step === 7) {
      $("#tt").oninput = (e) => { G.turns[id] = e.target.value; saveG(); };
      $("#model").onclick = () => { $("#mod").innerHTML = `<div class="card stack s"><div class="kick">Model answer</div><p style="margin:0;line-height:1.55">${esc(m.turn.model)}</p>${speakBtn(m.turn.model)}<div class="kick m" style="margin-top:6px">Check your text</div>${m.turn.check.map((c) => `<label class="row" style="font-size:14px;align-items:flex-start"><input type="checkbox" style="width:20px;height:20px;flex-shrink:0"> ${esc(c)}</label>`).join("")}</div>`; };
    }
  };
  const complete = () => {
    if (!isDone(id)) {
      G.done[id] = ymd(); delete G.prog[id];
      activity(100 + Math.round((G.scores[id] || 0) / 2)); confetti();
      toast(`Mission complete! +${100 + Math.round((G.scores[id] || 0) / 2)} XP · ${Object.keys(m.vocab).length} new flashcards`);
    } else { delete G.prog[id]; saveG(); }
    location.hash = "#today";
  };
  render();
}

// ---------- bosses ----------
function viewBoss(id) {
  const b = B.find((x) => x.id === id), i = PATH.findIndex((s) => s.id === id);
  if (!b || !isOpen(i)) { location.hash = "#chapter"; return; }
  const gramPool = shuffle(M.flatMap(exOf));
  const rounds = id === "b1"
    ? [["Listen", "A story about Saint Nicholas. Listen first — the text is hidden."], ["Read", "A longer article: how Santa got his red coat."], ["Understand", "10 questions about the story and the article."], ["Grammar mix", "10 exercises from all six grammar points."], ["Words", "12 words of the week."]]
    : [["The call", "Listen and choose Mei’s answers."], ["Understand", "6 questions about the call."], ["Grammar mix", "8 exercises from the chapter."], ["Words", "10 words of the week."]];
  let r = -1, got = 0, tot = 0;
  head({ back: "#chapter", title: "Boss · " + b.title });
  const intro = () => {
    $("#view").innerHTML = `<div class="stack"><div class="hero stack s"><div class="kick">${esc(b.day)} · Weekend boss</div><h1 style="font-size:28px">${esc(b.title)}</h1>${Z(TZ[id][0])}<p class="sub">${esc(b.sub)}</p>${Z(TZ[id][1])}<p class="sub">≈ 40 min · win with 80% or more</p></div>
      <div class="kick m">${rounds.length} rounds</div>${rounds.map((x, k) => `<div class="steprow"><span class="num ${k === 0 ? "c" : ""}">${k + 1}</span><div><b style="font-size:15px">${esc(x[0])}</b><div class="sub" style="font-size:13px">${esc(x[1])}</div></div></div>`).join("")}
      ${G.scores[id] ? `<p class="sub center">Best score: ${G.scores[id]}%</p>` : ""}<button class="btn" id="go">Fight the boss</button></div>`;
    $("#go").onclick = () => next(0, 0);
  };
  const next = (a, n) => { got += a; tot += n; r++; window.scrollTo(0, 0); TTS.stop(); if (r >= rounds.length) return finish(); roundHead(); play(); };
  const roundHead = () => { $("#view").innerHTML = `<div class="stack"><div class="row" style="justify-content:space-between"><span class="kick">Round ${r + 1} of ${rounds.length} · ${esc(rounds[r][0])} <span class="zh tr" style="display:inline">${ROUND_ZH[rounds[r][0]]}</span></span><span class="sub">${tot ? Math.round((got / tot) * 100) + "% so far" : ""}</span></div><div id="rd" class="stack"></div></div>`; head.onzh = null; };
  const textBlock = (t, hidden) => `<div class="player"><button class="play" id="pl">${PLAY}</button><div style="flex:1;font-size:14px;color:var(--mut)">${esc(t.title)}</div></div>
    ${hidden ? `<button class="btn ghost" id="show">Show the text</button>` : ""}<div class="stack" id="tx" ${hidden ? "hidden" : ""}>${t.paras.map((p, k) => `<div><p class="para" id="pa${k}">${esc(p.en)}</p><p class="ztr zh tr">${esc(p.zh)}</p></div>`).join("")}</div>`;
  const wirePlay = (t) => { let on = false; $("#pl").onclick = () => { if (on) { TTS.stop(); on = false; $("#pl").innerHTML = PLAY; return; } on = true; $("#pl").innerHTML = STOP; TTS.play(t.paras.map((p) => ({ text: clean(p.en) })), (k) => { $$(".para").forEach((p) => p.classList.remove("now")); const el = $("#pa" + k); if (el) el.classList.add("now"); }, () => { on = false; $("#pl").innerHTML = PLAY; }); }; const s = $("#show"); if (s) s.onclick = () => { $("#tx").hidden = false; s.remove(); }; };
  const quiz = (list) => runQuiz($("#rd"), list, { onDone: (a, n) => next(a, n) });
  const play = () => {
    const name = rounds[r][0], rd = $("#rd");
    if (name === "Listen" || name === "Read") {
      const t = name === "Listen" ? b.listen : b.read;
      rd.innerHTML = `${textBlock(t, name === "Listen")}<button class="btn" id="nr">${name === "Listen" ? "Next: read" : "Next: questions"}</button>`;
      wirePlay(t); head.onzh = () => { roundHead(); play(); };
      $("#nr").onclick = () => next(0, 0);
    }
    if (name === "Understand") quiz(b.qs.map((q) => qMC(q)));
    if (name === "Grammar mix") quiz(gramPool.slice(0, id === "b1" ? 10 : 8));
    if (name === "Words") quiz(vocabMC(id === "b1" ? 12 : 10));
    if (name === "The call") call();
  };
  const call = () => {
    const rd = $("#rd"); let k = 0, a = 0, n = 0;
    const NAMES = { Mei: "Mei (you)", Lin: "Grandma Lin 外婆", Carmen: "Abuela Carmen", Pablo: "Pablo" };
    rd.innerHTML = `<div class="card p12"><p style="margin:0;line-height:1.5">${esc(b.intro.en)}</p><p class="zh" style="margin:6px 0 0;color:var(--zh);font-size:14px">${esc(b.intro.zh)}</p></div><div id="chat" class="stack s"></div><div id="turn"></div>`;
    const bubble = (who, text, zh) => `<div style="display:flex;flex-direction:column;align-items:${who === "Mei" ? "flex-end" : "flex-start"}"><span class="sub" style="font-size:11px">${esc(NAMES[who])}</span><div style="max-width:85%;background:${who === "Mei" ? "var(--pine)" : "#fff"};color:var(--ink);border-radius:16px;padding:10px 12px;font-size:15px;line-height:1.45">${esc(text)}${zh ? `<div class="zh tr" style="font-size:13px;opacity:.8;margin-top:4px">${esc(zh)}</div>` : ""}</div></div>`;
    const step = () => {
      const L = b.call[k]; if (!L) { $("#turn").innerHTML = `<div class="fb ok">Call finished · ${a}/${n} best answers</div><button class="btn" id="nr" style="margin-top:10px">Next round</button>`; $("#nr").onclick = () => next(a, n); return; }
      if (L.who !== "Mei") { $("#chat").insertAdjacentHTML("beforeend", bubble(L.who, L.en, L.zh)); TTS.play([{ text: clean(L.en), v: CAST[L.who] || "M", pitch: PITCH[L.who] }], null, () => {}); k++; $("#turn").innerHTML = `<button class="btn dark" id="cont">Continue</button>`; $("#cont").onclick = step; $("#turn").scrollIntoView({ block: "end", behavior: "smooth" }); return; }
      $("#turn").innerHTML = `<div class="kick">Your turn — choose the best answer</div><div class="stack s" style="margin-top:8px">${L.o.map((o, j) => `<button class="opt" data-j="${j}">${esc(o)}</button>`).join("")}</div><div id="cfb"></div>`;
      $("#turn").scrollIntoView({ block: "end", behavior: "smooth" });
      $$("#turn .opt").forEach((btn) => (btn.onclick = () => {
        const j = +btn.dataset.j, ok = j === L.a; n++; if (ok) a++;
        $$("#turn .opt").forEach((x) => { x.disabled = true; if (+x.dataset.j === L.a) x.classList.add("ok"); }); if (!ok) btn.classList.add("no");
        $("#cfb").innerHTML = `<div class="fb ${ok ? "ok" : "no"}" style="margin-top:8px">${ok ? "Perfect." : "Better:"} ${esc(L.why)}</div><button class="btn" id="said" style="margin-top:8px">Say it</button>`;
        $("#said").onclick = () => { $("#chat").insertAdjacentHTML("beforeend", bubble("Mei", L.o[L.a])); TTS.play([{ text: clean(L.o[L.a]), v: "A" }]); k++; step(); };
      }));
    };
    step();
  };
  const finish = () => {
    const pct = Math.round((got / tot) * 100), win = pct >= 80;
    G.scores[id] = Math.max(G.scores[id] || 0, pct);
    if (win && !isDone(id)) { G.done[id] = ymd(); earn("boss"); activity(300); confetti(); } else activity(win ? 40 : 20);
    $("#view").innerHTML = `<div class="stack center"><div class="kick">${win ? "Boss defeated!" : "So close!"}</div><div class="score">${pct}%</div><p class="sub">${got} of ${tot} correct. ${win ? "+300 XP — and an Advent door is waiting for you." : "You need 80% to win. Have a look at the Grammar Gym and try again — the questions change every time."}</p>
      <a class="btn" href="${win ? "#today" : "#boss/" + id}" id="again">${win ? "Back to Today" : "Try again"}</a></div>`;
    if (!win) $("#again").onclick = (e) => { e.preventDefault(); viewBoss(id); };
  };
  intro();
}

// ---------- exam ----------
function viewExam() {
  const i = PATH.findIndex((s) => s.id === "exam");
  if (!isOpen(i)) { location.hash = "#chapter"; return; }
  head({ back: "#chapter", title: "Chapter 0 exam" });
  const start = () => {
    const list = [...shuffle(M.flatMap(exOf)).slice(0, 12), ...vocabMC(10), ...shuffle(M.flatMap((m) => m.qs.map((q) => qMC(q, "Comprehension · " + m.title)))).slice(0, 8)];
    $("#view").innerHTML = `<div class="stack"><div class="kick">Chapter 0 exam</div><div id="qz"></div></div>`;
    runQuiz($("#qz"), shuffle(list), { onDone: (r, n) => {
      const pct = Math.round((r / n) * 100), win = pct >= 80;
      G.scores.exam = Math.max(G.scores.exam || 0, pct);
      if (win && !isDone("exam")) { G.done.exam = ymd(); earn("ch0"); activity(200); confetti(); } else activity(20);
      if (pct === 100) earn("tiger");
      $("#view").innerHTML = `<div class="stack center"><div class="kick">${win ? "Chapter 0 complete!" : "Not yet"}</div><div class="score">${pct}%</div><p class="sub">${win ? "You won the Christmas fridge magnet! 🎄" : "You need 80%. Every attempt has new questions."}</p><a class="btn" href="${win ? "#fridge" : "#exam"}" id="ag">${win ? "See your fridge" : "Try again"}</a></div>`;
      if (!win) $("#ag").onclick = (e) => { e.preventDefault(); viewExam(); };
    } });
  };
  $("#view").innerHTML = `<div class="stack"><div class="hero stack s"><div class="kick">Final exam</div><h1>Christmas ×4</h1><p class="sub">30 questions: 12 grammar, 10 words and 8 about the texts. Pass with 80% to complete the chapter and win the fridge magnet. You can repeat it as often as you like.</p></div>${G.scores.exam ? `<p class="sub center">Best score: ${G.scores.exam}%</p>` : ""}<button class="btn" id="go">Start the exam</button></div>`;
  $("#go").onclick = start;
}

// ---------- chapter & journey ----------
// Chinese subtitles for the Journey and Practice menus
const JZH = { "CHAPTER 0 · RIGHT NOW": "第 0 章 · 现在", "ACT I · HOME": "第一幕 · 家", "ACT II · MUM LIFE AROUND THE WORLD": "第二幕 · 世界各地的妈妈生活", "ACT III · DEUTSCHLAND DEEP DIVE": "第三幕 · 深入了解德国", "ACT IV · GLOBAL FAMILY": "第四幕 · 环球家庭",
  0: "圣诞节 ×4", 1: "三种语言，一个家", 2: "虎妈 vs 西班牙妈妈 vs 德国妈妈", 3: "欢迎！在德国的第一周", 4: "在异国出生", 5: "儿科医生：健康与看病", 6: "幼儿园、学校和入学糖果筒", 7: "饭桌上的较量", 8: "海外职场妈妈", 9: "德国制造", 10: "德国节日的一年", 11: "不成文的规矩", 12: "德国的故事", 13: "周末探险", 14: "根：让中文延续下去", 15: "¡Olé! 西班牙的一面", 16: "环球妈妈" };
const GZH = { m0: "一般现在时 vs 现在进行时", m1: "一般过去时：规则与不规则动词", m2: "much、many、some、any、a few、a little", m3: "现在完成时 vs 一般过去时", m4: "冠词：a、an、the 或不用冠词", m5: "比较级、最高级、too 和 enough" };
const RANK_ZH_BY = { Visitor: "访客", Newcomer: "新来的", Neighbour: "邻居", Local: "本地人", Insider: "自己人", Ambassador: "大使", "Global Mum": "环球妈妈" };

function viewChapter() {
  head({ back: "#journey", title: "Chapter 0 · Christmas ×4" });
  const done = PATH.filter((s) => isDone(s.id)).length;
  $("#view").innerHTML = `<div class="stack"><div><div class="kick">Chapter 0 · ${done}/${PATH.length} done</div><h1>${esc(GM.chapter.title)}</h1>${Z("圣诞节 ×4")}<p class="sub">${esc(GM.chapter.sub)}. One mission a day, bosses at the weekend.</p>${Z("Mei 在法兰克福的第一个圣诞节。每天一个任务，周末挑战大怪兽。")}</div>
    <div class="stack s">${PATH.map((s, k) => { const op = isOpen(k), d = isDone(s.id); return `<a class="steprow ${op ? "" : "lock"}" href="${op ? hrefOf(s) : "#chapter"}"><span class="num ${d ? "d" : op ? "c" : ""}">${d ? "✓" : s.kind === "b" ? "★" : s.kind === "x" ? "✎" : k}</span><div style="flex:1"><b style="font-size:15px">${esc(s.title)}</b>${Z(TZ[s.id][0])}<div class="sub" style="font-size:13px">${esc(s.day)}${s.kind === "m" ? " · " + esc(findM(s.id).gram.title) : ""}${G.scores[s.id] ? " · " + G.scores[s.id] + "%" : ""}</div></div>${op ? "" : "🔒"}</a>`; }).join("")}</div></div>`;
}
function viewJourney() {
  head({});
  const done = PATH.filter((s) => isDone(s.id)).length;
  $("#view").innerHTML = `<div class="stack"><div><div class="kick">Your journey · 17 stages</div><h1>From Shanghai to Frankfurt</h1>${Z("你的旅程 · 17 个阶段 · 从上海到法兰克福")}</div>
    <div style="position:relative" class="stack s" ><div class="jline"></div>${GM.journey.map((j) => j.act ? `<div class="jact">${esc(j.act)}${Z(JZH[j.act])}</div>` :
      `<a class="jrow" href="${j.n === 0 ? "#chapter" : "#journey"}" ${j.n === 0 ? "" : `data-soon="1"`}><span class="dot ${j.n === 0 ? (isDone("exam") ? "d" : "c") : ""}">${j.n}</span><span style="flex:1;font-size:15px;${j.n === 0 ? "font-weight:600;color:var(--ink)" : ""}">${esc(j.t)}${Z(JZH[j.n])}</span>${j.n === 0 ? `<span class="chip c">${done}/${PATH.length}</span>` : rankAt(j.n)}</a>`).join("")}</div></div>`;
  $$("[data-soon]").forEach((a) => (a.onclick = (e) => { e.preventDefault(); toast(S.zh ? "即将推出——先完成第 0 章！· Coming soon" : "Coming soon — finish Chapter 0 first!"); }));
}
const RANK_AT = { 2: "Visitor", 4: "Newcomer", 6: "Neighbour", 8: "Local", 10: "Insider", 12: "Ambassador", 16: "Global Mum" };
const rankAt = (n) => (RANK_AT[n] ? `<span class="chip">${RANK_AT[n]}<span class="zh tr" style="display:inline"> · ${RANK_ZH_BY[RANK_AT[n]]}</span></span>` : "");

// ---------- practice: flashcards & grammar gym ----------
function viewPractice() {
  head({}); const due = dueCards().length, d = deck().length;
  const pts = M.filter((m) => isDone(m.id) || G.prog[m.id] >= 4);
  $("#view").innerHTML = `<div class="stack"><div><h1>Practice</h1>${Z("练习")}</div>
    <a class="card stack s" href="#cards" style="text-decoration:none;color:var(--ink)"><div class="kick">Flashcards</div><h2>${due} to review</h2>${Z(`单词卡 · ${due} 张待复习`)}<p class="sub">${d} words and phrases in your deck. ${G.reviews} reviews so far.</p>${Z(`卡组里有 ${d} 个单词和短语，已复习 ${G.reviews} 次。`)}</a>
    <a class="card stack s" href="#mistakes" style="text-decoration:none;color:var(--ink)"><div class="kick">Your mistakes</div><h2>${G.mistakes.length} to fix</h2>${Z(`你的错题 · ${G.mistakes.length} 道待改正`)}<p class="sub">Exercises you got wrong come back here until you get them right.</p>${Z("做错的题会回到这里，直到你答对为止。")}</a>
    <div><div class="kick m">Grammar Gym · ${G.gym} exercises done</div>${Z(`语法健身房 · 已完成 ${G.gym} 道练习`)}</div>
    ${pts.length ? `<a class="btn dark" href="#gym/mix">Mixed practice · 10 exercises<span class="zh tr" style="display:inline"> · 混合练习</span></a>` : `<p class="sub">Grammar points appear here after the practice step of each mission.</p>${Z("完成每个任务的练习步骤后，语法点会出现在这里。")}`}
    ${pts.map((m) => `<a class="steprow" href="#gym/${m.id}"><span class="num g" style="background:var(--pine-l);color:var(--pine-d)">${PATH.findIndex((s) => s.id === m.id) || "P"}</span><div style="flex:1"><b style="font-size:15px">${esc(m.gram.title)}</b>${Z(GZH[m.id])}<div class="sub" style="font-size:13px">10 random exercises<span class="zh tr" style="display:inline"> · 随机 10 道题</span>${G.scores[m.id] ? " · first try " + G.scores[m.id] + "%" : ""}</div></div></a>`).join("")}</div>`;
}
function viewGym(which) {
  head({ back: "#practice", title: "Grammar Gym" });
  let list, title;
  if (which === "mistakes") { list = G.mistakes.map(exById).filter(Boolean); title = "Your mistakes"; if (!list.length) { $("#view").innerHTML = `<div class="stack center"><h1>No mistakes to fix 🎉</h1><p class="sub">Wrong answers from missions and practice will appear here.</p><a class="btn" href="#practice">Back</a></div>`; return; } list = shuffle(list).slice(0, 15); }
  else if (which === "mix") { list = shuffle(M.filter((m) => isDone(m.id) || G.prog[m.id] >= 4).flatMap(exOf)).slice(0, 10); title = "Mixed practice"; }
  else { const m = findM(which); list = shuffle(exOf(m)).slice(0, 10); title = m.gram.title; }
  list = list.map((e) => ({ ...e, _sh: undefined }));
  $("#view").innerHTML = `<div class="stack"><div class="kick">${esc(title)}</div><div id="qz"></div></div>`;
  runQuiz($("#qz"), list, { record: true, gym: true, onDone: (r, n) => { activity(r * 2); $("#view").innerHTML = `<div class="stack center"><div class="kick">Workout done</div><div class="score">${r}/${n}</div><p class="sub">+${r * 2} XP${G.mistakes.length ? ` · ${G.mistakes.length} mistake${G.mistakes.length > 1 ? "s" : ""} left to fix` : ""}</p><a class="btn" href="#practice">Back to practice</a></div>`; } });
}
function viewCards() {
  head({ back: "#practice", title: "Flashcards" });
  let q = shuffle(dueCards()).slice(0, 20), flipped = false, n = 0;
  const render = () => {
    if (!q.length) { $("#view").innerHTML = `<div class="stack center"><h1>${n ? "All done for now!" : deck().length ? "Nothing to review 🎉" : "No cards yet"}</h1><p class="sub">${deck().length ? "Come back tomorrow for the next round." : "Finish the Prologue and its words go into your deck."}</p><a class="btn" href="#today">Back to Today</a></div>`; return; }
    const c = q[0];
    $("#view").innerHTML = `<div class="stack"><div class="row" style="justify-content:space-between"><span class="kick">Flashcards</span><span class="sub">${q.length} left</span></div>
      <button class="flash" id="fc"><span class="kick m">${esc(c.pos)}</span><span class="w">${esc(c.k)}</span>${flipped ? `<span style="font-size:16px;line-height:1.5">${esc(c.en)}</span><span class="zh" style="font-size:17px;color:var(--zh)">${esc(c.zh)}</span><span style="font-style:italic;color:var(--mut)">“${esc(c.ex)}”</span>` : `<span class="sub">Do you remember what it means? Tap to see.</span>`}</button>
      <div class="row">${speakBtn(c.k + (flipped ? ". " + c.ex : ""))}<span class="sub">Listen</span></div>
      ${flipped ? `<div class="grid2"><button class="btn ghost" id="again">Again</button><button class="btn pine" id="good">Got it</button></div>` : `<button class="btn dark" id="flip">Show meaning</button>`}</div>`;
    const flip = () => { flipped = true; render(); };
    $("#fc").onclick = flip; const f = $("#flip"); if (f) f.onclick = flip;
    const grade = (ok) => {
      const st = G.cards[c.k] || { b: 0, d: 0 };
      if (ok) { st.b = Math.min(6, st.b + 1); st.d = new Date(ymd() + "T04:00").getTime() + INTERVAL[st.b] * DAY; q.shift(); }
      else { st.b = 0; st.d = 0; q.push(q.shift()); }
      G.cards[c.k] = st; G.reviews++; n++; flipped = false; activity(ok ? 1 : 0); render();
    };
    const a = $("#again"); if (a) { a.onclick = () => grade(false); $("#good").onclick = () => grade(true); }
  };
  render();
}

// ---------- Advent calendar ----------
const ADVENT_DONE = {
  12: () => isDone("m0"), 13: () => isDone("m1"), 14: () => isDone("m2"), 15: () => isDone("m3"), 16: () => isDone("m4"), 17: () => isDone("m5"),
  18: () => G.gym >= 15, 19: () => isDone("b1"), 20: () => isDone("b2"),
  21: () => Object.keys(G.days).some((d) => d >= "2026-12-21"), 22: () => (G.card22 || "").trim().split(/\s+/).filter(Boolean).length >= 15,
  23: () => G.reviews >= 50, 24: () => Object.keys(G.days).some((d) => d >= "2026-12-24"),
  25: () => Object.keys(G.days).some((d) => d >= "2026-12-25")
};
function doorState(n) {
  if (G.doors[n]) return "open";
  if (ymd() < `2026-12-${pad(n)}`) return "date";
  return ADVENT_DONE[n] && ADVENT_DONE[n]() ? "ready" : "task";
}
let advSel = null;
// ---------- Christmas decorations (cartoon, pastel) ----------
const BULBS = ["#F2A7B8", "#9ED8BF", "#FFD84D", "#AFD8F0", "#CDB4E8"];
const GARLAND = (() => { let b = ""; for (let i = 0; i < 9; i++) { const x = 20 + i * 40, y = 14 + (i % 2 ? 7 : 4); b += `<g class="bulb" style="animation-delay:${(i % 3) * 0.5}s"><rect x="${x - 3}" y="${y - 4}" width="6" height="5" rx="1" fill="#6B6472"/><ellipse cx="${x}" cy="${y + 7}" rx="5.5" ry="8" fill="${BULBS[i % 5]}" stroke="#34303F" stroke-width="1.8"/><ellipse cx="${x - 2}" cy="${y + 4}" rx="1.4" ry="2.6" fill="#fff" opacity=".8"/></g>`; } return `<svg class="garland" viewBox="0 0 360 40" aria-hidden="true"><path d="M0 8 Q20 22 40 12 T80 12 T120 12 T160 12 T200 12 T240 12 T280 12 T320 12 T360 8" fill="none" stroke="#2E7559" stroke-width="2.4"/><path d="M0 8 Q20 22 40 12 T80 12 T120 12 T160 12 T200 12 T240 12 T280 12 T320 12 T360 8" fill="none" stroke="#9ED8BF" stroke-width="1" stroke-dasharray="3 5"/>${b}</svg>`; })();
const TREE = (w = 64) => `<svg width="${w}" height="${w * 1.15}" viewBox="0 0 64 74" aria-hidden="true"><rect x="27" y="60" width="10" height="11" rx="2" fill="#B9835A" stroke="#34303F" stroke-width="2"/><path d="M32 8 L50 30 H42 L56 46 H46 L60 62 H4 L18 46 H8 L22 30 H14 Z" fill="#9ED8BF" stroke="#34303F" stroke-width="2.2" stroke-linejoin="round"/><path d="M18 40 Q32 46 46 38 M12 56 Q32 62 52 54" stroke="#FFD84D" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="26" cy="34" r="3" fill="#F2A7B8" stroke="#34303F" stroke-width="1.4"/><circle cx="40" cy="48" r="3" fill="#AFD8F0" stroke="#34303F" stroke-width="1.4"/><circle cx="22" cy="52" r="3" fill="#F2A7B8" stroke="#34303F" stroke-width="1.4"/><circle cx="44" cy="30" r="2.4" fill="#fff" stroke="#34303F" stroke-width="1.4"/><path d="M32 0 l2.6 5.4 5.9.8 -4.3 4.1 1 5.8 -5.2 -2.8 -5.2 2.8 1 -5.8 -4.3 -4.1 5.9 -.8z" fill="#FFD84D" stroke="#34303F" stroke-width="1.6" stroke-linejoin="round" class="twinkle"/></svg>`;
const BOW = `<svg class="bow" viewBox="0 0 32 18" aria-hidden="true"><path d="M16 9 Q6 -2 3 5 Q1 12 16 9 Q26 -2 29 5 Q31 12 16 9 Z" fill="var(--rb)" stroke="#34303F" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 10 L10 17 M18 10 L22 17" stroke="#34303F" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="9" r="3" fill="var(--rb)" stroke="#34303F" stroke-width="1.6"/></svg>`;
const STAR_OPEN = `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.2 6.8.9-5 4.7 1.3 6.7L12 17.3 5.9 20.5l1.3-6.7-5-4.7 6.8-.9z" fill="#FFF7D6" stroke="#34303F" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
const SCENE = `<svg class="scene" viewBox="0 0 360 96" aria-hidden="true">
<path d="M0 70 Q60 50 120 64 Q190 80 250 60 Q310 44 360 62 V96 H0 Z" fill="#fff" stroke="#34303F" stroke-width="2"/>
<g transform="translate(18 18) scale(.78)"><rect x="27" y="60" width="10" height="11" fill="#B9835A" stroke="#34303F" stroke-width="2"/><path d="M32 8 L50 30 H42 L56 46 H46 L60 62 H4 L18 46 H8 L22 30 H14 Z" fill="#9ED8BF" stroke="#34303F" stroke-width="2.4" stroke-linejoin="round"/><circle cx="26" cy="34" r="3" fill="#F2A7B8"/><circle cx="40" cy="48" r="3" fill="#AFD8F0"/><circle cx="22" cy="52" r="3" fill="#FFD84D"/><path d="M32 0 l2.6 5.4 5.9.8 -4.3 4.1 1 5.8 -5.2 -2.8 -5.2 2.8 1 -5.8 -4.3 -4.1 5.9 -.8z" fill="#FFD84D" stroke="#34303F" stroke-width="1.6"/></g>
<g transform="translate(78 58)"><rect width="22" height="18" rx="2" fill="#F2A7B8" stroke="#34303F" stroke-width="2"/><path d="M11 0 V18 M0 8 H22" stroke="#fff" stroke-width="3"/><rect x="26" y="6" width="16" height="12" rx="2" fill="#AFD8F0" stroke="#34303F" stroke-width="2"/><path d="M34 6 V18" stroke="#FFD84D" stroke-width="3"/></g>
<g transform="translate(196 22)"><path d="M6 30 L30 8 L54 30 Z" fill="#E8B07A" stroke="#34303F" stroke-width="2.2" stroke-linejoin="round"/><path d="M6 30 Q12 25 18 30 Q24 25 30 30 Q36 25 42 30 Q48 25 54 30" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><rect x="10" y="30" width="40" height="30" fill="#D99A62" stroke="#34303F" stroke-width="2.2"/><rect x="24" y="42" width="12" height="18" rx="5" fill="#F2A7B8" stroke="#34303F" stroke-width="1.8"/><rect x="14" y="35" width="8" height="8" fill="#FFE49A" stroke="#34303F" stroke-width="1.6"/><rect x="38" y="35" width="8" height="8" fill="#FFE49A" stroke="#34303F" stroke-width="1.6"/><path d="M10 31 Q14 34 18 31 Q22 34 26 31 Q30 34 34 31 Q38 34 42 31 Q46 34 50 31" fill="none" stroke="#fff" stroke-width="2"/></g>
<g transform="translate(290 20)"><circle cx="20" cy="50" r="17" fill="#fff" stroke="#34303F" stroke-width="2.2"/><circle cx="20" cy="22" r="12" fill="#fff" stroke="#34303F" stroke-width="2.2"/><circle cx="16" cy="20" r="1.6" fill="#34303F"/><circle cx="24" cy="20" r="1.6" fill="#34303F"/><path d="M20 24 l8 2 -8 1 z" fill="#FF9F5A" stroke="#34303F" stroke-width="1"/><path d="M9 31 Q20 37 31 31 L32 36 Q20 41 8 36 Z" fill="#F2A7B8" stroke="#34303F" stroke-width="1.8"/><path d="M26 36 L29 46 L33 45 L30 35" fill="#F2A7B8" stroke="#34303F" stroke-width="1.6"/><path d="M9 12 H31 L28 2 H12 Z" fill="#34303F"/><rect x="7" y="11" width="26" height="4" rx="2" fill="#34303F"/><circle cx="20" cy="46" r="1.6" fill="#34303F"/><circle cx="20" cy="54" r="1.6" fill="#34303F"/><path d="M4 44 L-6 36 M36 44 L46 38" stroke="#8A6A4A" stroke-width="2.2" stroke-linecap="round"/></g>
<g fill="#fff" stroke="#AFD8F0" stroke-width="1"><circle cx="150" cy="30" r="2.5"/><circle cx="268" cy="14" r="2"/><circle cx="120" cy="10" r="2"/><circle cx="178" cy="54" r="1.8"/></g></svg>`;
const HOLLY = `<svg width="38" height="30" viewBox="0 0 38 30" aria-hidden="true"><path d="M18 16 Q10 2 2 8 Q6 12 4 16 Q10 14 12 20 Q14 15 18 16 Z" fill="#9ED8BF" stroke="#34303F" stroke-width="1.8" stroke-linejoin="round"/><path d="M20 16 Q28 2 36 8 Q32 12 34 16 Q28 14 26 20 Q24 15 20 16 Z" fill="#9ED8BF" stroke="#34303F" stroke-width="1.8" stroke-linejoin="round"/><circle cx="16" cy="19" r="3.4" fill="#E8574A" stroke="#34303F" stroke-width="1.5"/><circle cx="22" cy="19" r="3.4" fill="#E8574A" stroke="#34303F" stroke-width="1.5"/><circle cx="19" cy="24" r="3.4" fill="#E8574A" stroke="#34303F" stroke-width="1.5"/></svg>`;
const FIGS = `<svg class="figs" viewBox="0 0 360 130" role="img" aria-label="The Nativity: baby Jesus in the manger with Mary and Joseph, the star of Bethlehem and the Three Kings bringing gifts"><path d="M0 104 Q90 96 180 104 T360 102 V130 H0 Z" fill="#F4E6CC" stroke="#34303F" stroke-width="2"/><path d="M14 104 L78 40 L142 104" fill="none" stroke="#B9835A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 104 V70 M134 104 V70" stroke="#B9835A" stroke-width="4"/>
<g transform="translate(40 58)"><path d="M-14 46 Q-16 20 0 12 Q16 20 14 46 Z" fill="#AFD8F0" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="0" cy="8" r="13" fill="none" stroke="#FFD84D" stroke-width="2"/><path d="M-10 10 Q0 -8 10 10 L9 18 Q0 12 -9 18 Z" fill="#AFD8F0" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="0" cy="9" r="7.5" fill="#F6D2B8" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M-6 6 Q0 1 6 6" fill="none" stroke="#6B4532" stroke-width="2"/><path d="M-3 9 Q-2 10 -1 9 M1 9 Q2 10 3 9" stroke="#34303F" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M-2 12.5 Q0 14 2 12.5" stroke="#34303F" stroke-width="1.2" fill="none"/></g>
<g transform="translate(116 52)"><path d="M-14 52 L-10 18 Q0 12 10 18 L14 52 Z" fill="#D9A66B" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M17 -2 Q20 -8 16 -10 Q12 -10 13 -4 L13 52" fill="none" stroke="#8A6A4A" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="8" r="8.5" fill="#F6D2B8" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M-7 10 Q0 24 7 10 Q0 14 -7 10 Z" fill="#6B4532" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M-8 4 Q0 -6 8 4 Q0 0 -8 4 Z" fill="#9ED8BF" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="-3" cy="7" r="1.2" fill="#34303F"/><circle cx="3" cy="7" r="1.2" fill="#34303F"/></g>
<g transform="translate(78 82)"><path d="M-20 20 L-12 32 M20 20 L12 32 M-12 20 L-20 32 M12 20 L20 32" stroke="#8A6A4A" stroke-width="3" stroke-linecap="round"/><path d="M-24 4 H24 L18 22 H-18 Z" fill="#C99258" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M-24 4 L-20 -1 L-16 4 L-12 -2 L-8 4 L-4 -1 L0 4 L4 -2 L8 4 L12 -1 L16 4 L20 -2 L24 4" fill="#FFE49A" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="-10" cy="-4" r="9" fill="none" stroke="#FFD84D" stroke-width="2"/><ellipse cx="3" cy="-4" rx="13" ry="6.5" fill="#fff" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M-1 -9 Q3 -4 -1 1 M5 -10 Q9 -4 5 2" stroke="#E3D8F5" stroke-width="1.6" fill="none"/><circle cx="-10" cy="-5" r="5.5" fill="#F6D2B8" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M-12 -5 h1 M-9 -5 h1" stroke="#34303F" stroke-width="1.3" stroke-linecap="round"/></g><path d="M78 2 l3.4 7.6 8.2 .9 -6.1 5.6 1.7 8.1 -7.2 -4.1 -7.2 4.1 1.7 -8.1 -6.1 -5.6 8.2 -.9z" fill="#FFD84D" stroke="#34303F" stroke-width="1.8" stroke-linejoin="round" class="twinkle2"/><path d="M84 18 L118 40 M80 22 L100 44" stroke="#FFD84D" stroke-width="2" stroke-linecap="round" opacity=".8"/><g transform="translate(238 40)"><path d="M-13 62 L-9 24 Q0 17 9 24 L13 62 Z" fill="#CDB4E8" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M-2 22 L-4 62 M2 22 L4 62" stroke="#FFD84D" stroke-width="3"/><circle cx="0" cy="13" r="9" fill="#F6D2B8" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M-7 15 Q0 30 7 15 Q0 19 -7 15 Z" fill="#fff" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="-3" cy="12" r="1.3" fill="#34303F"/><circle cx="3" cy="12" r="1.3" fill="#34303F"/><path d="M-8 6 L-9 -4 L-4 1 L0 -6 L4 1 L9 -4 L8 6 Z" fill="#FFD84D" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="0" cy="-1" r="1.4" fill="#E8574A"/><rect x="-24" y="30" width="13" height="11" rx="2" fill="#FFD84D" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M-17.5 30 V41" stroke="#E8574A" stroke-width="2"/></g><g transform="translate(282 40)"><path d="M-13 62 L-9 24 Q0 17 9 24 L13 62 Z" fill="#9ED8BF" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M-2 22 L-4 62 M2 22 L4 62" stroke="#AFD8F0" stroke-width="3"/><circle cx="0" cy="13" r="9" fill="#D9A27A" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M-7 15 Q0 30 7 15 Q0 19 -7 15 Z" fill="#6B4532" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="-3" cy="12" r="1.3" fill="#34303F"/><circle cx="3" cy="12" r="1.3" fill="#34303F"/><path d="M-8 6 L-9 -4 L-4 1 L0 -6 L4 1 L9 -4 L8 6 Z" fill="#FFD84D" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="0" cy="-1" r="1.4" fill="#E8574A"/><path d="M-24 42 Q-25 32 -20 30 H-14 Q-10 32 -11 42 Z" fill="#AFD8F0" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><rect x="-21" y="26" width="7" height="4" rx="1" fill="#CDB4E8" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></g><g transform="translate(326 40)"><path d="M-13 62 L-9 24 Q0 17 9 24 L13 62 Z" fill="#F2A7B8" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M-2 22 L-4 62 M2 22 L4 62" stroke="#FFD84D" stroke-width="3"/><circle cx="0" cy="13" r="9" fill="#8D5A3B" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="-3" cy="12" r="1.3" fill="#34303F"/><circle cx="3" cy="12" r="1.3" fill="#34303F"/><path d="M-3 17 Q0 19.5 3 17" fill="none" stroke="#34303F" stroke-width="1.4" stroke-linecap="round"/><path d="M-8 6 L-9 -4 L-4 1 L0 -6 L4 1 L9 -4 L8 6 Z" fill="#FFD84D" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="0" cy="-1" r="1.4" fill="#E8574A"/><rect x="-23" y="31" width="12" height="11" rx="5" fill="#F2A7B8" stroke="#34303F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M-21 31 Q-17 25 -13 31" fill="none" stroke="#34303F" stroke-width="1.6"/></g></svg>`;
const BIGSTAR = `<svg class="bigstar" width="64" height="64" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3l5.6 12.4 13.4 1.5-10 9.1 2.8 13.3L24 32.6 12.2 39.3 15 26 5 16.9l13.4-1.5z" fill="#FFD84D" stroke="#34303F" stroke-width="2.2" stroke-linejoin="round"/><path d="M18 15 l3 -2" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`;
const GIFT = [["#F2A7B8", "#fff"], ["#9ED8BF", "#F2A7B8"], ["#AFD8F0", "#FFD84D"], ["#FFD84D", "#E98A9C"], ["#CDB4E8", "#fff"]];
const giftStyle = (n) => `--gc:${GIFT[n % 5][0]};--rb:${GIFT[n % 5][1]}`;
function viewAdvent() {
  head({ back: "#today", title: "Advent calendar" });
  const t = ymd(); if (advSel === null) { const ready = Object.keys(GM.advent).find((n) => doorState(+n) === "ready"); advSel = ready ? +ready : Math.min(24, Math.max(12, t.slice(0, 7) === "2026-12" ? +t.slice(8) : 12)); }
  const LBL = { open: "opened", ready: "open me!", task: "to do", date: "" };
  const doors = Object.keys(GM.advent).map(Number).map((n) => { const s = doorState(n); return `<button class="door gift ${n >= 24 ? "big" : ""} ${n === 25 ? "xmas" : ""} ${s === "open" ? "op" : s === "ready" ? "rd" : s === "task" ? "task" : "later"} ${advSel === n ? "sel" : ""}" style="${giftStyle(n)}" data-n="${n}" aria-label="Door ${n}">${s === "open" ? "" : BOW}<b>${s === "open" ? STAR_OPEN : ""}${n}</b>${n === 24 ? `<span class="eve">Christmas Eve\nHeiligabend</span>` : n === 25 ? `<span class="eve">Christmas Day\nNavidad</span>` : ""}<span>${LBL[s]}</span></button>`; }).join("");
  const n = advSel, d = GM.advent[n], s = doorState(n);
  const status = { open: ["Opened", "chip g"], ready: ["Ready to open", "chip c"], task: ["Do the task first", "chip"], date: ["Opens on " + n + " December", "chip"] }[s];
  let extra = "";
  if (d.kind === "card" && s !== "date") extra = `<label class="f" for="c22">Your Christmas message (in English, 15 words or more)</label><textarea id="c22" placeholder="Dear …, Merry Christmas! …">${esc(G.card22 || "")}</textarea>`;
  let treat = "";
  if (s === "open") {
    if (d.kind === "colour") treat = COLOUR;
    else treat = `<div class="xtreat ${d.kind === "nativity" ? "nat" : ""}">${GARLAND}<div class="paper">${d.kind === "nativity" ? BIGSTAR : ""}<div class="treat">${esc(d.treat)}</div>${d.zh ? `<div class="zh tr zl treat">${esc(d.zh)}</div>` : ""}</div>${FIGS}</div>${["song", "letter", "nativity"].includes(d.kind) ? `<button class="btn ghost sm" data-say="${esc(d.treat.split("\n\n(")[0].split("\n\nWords for today")[0])}" data-v="A">${SPK} Listen</button>` : ""}${d.kind === "frame" ? `<a class="btn ghost sm" href="#fridge">See your fridge</a>` : ""}`;
  }
  $("#view").innerHTML = `<div class="stack"><div class="adv">${GARLAND}<div class="advhead"><div><div class="kick" style="color:var(--blue-d)">Chapter 0 · Christmas ×4</div><h1>Advent calendar</h1>${Z("圣诞倒数日历")}<p class="sub" style="color:var(--mut);margin-top:4px">One small achievement behind every door, from 12 to 25 December. Each one hides a little treat.</p>${Z("从 12 月 12 日到 25 日，每扇门后都有一个小成就和一份小惊喜。")}</div>${TREE(64)}</div><div class="doors">${doors}</div>${SCENE}</div>
    <div class="card stack s xcard"><span class="holly">${HOLLY}</span><div class="row" style="justify-content:space-between"><span class="kick">Door ${n} · ${n} Dec</span><span class="${status[1]}">${status[0]}</span></div><h2>${esc(d.t)}</h2><p style="margin:0;font-size:15px;line-height:1.5"><b>How to open it:</b> ${esc(d.how)}</p>${extra}
    ${s === "ready" ? `<button class="btn" id="opn">Open door ${n}</button>` : ""}${treat}</div></div>`;
  $$(".door").forEach((b) => (b.onclick = () => { advSel = +b.dataset.n; viewAdvent(); }));
  const c = $("#c22"); if (c) c.oninput = (e) => { G.card22 = e.target.value; saveG(); const was = s; if (was === "task" && doorState(22) === "ready") viewAdvent(); };
  const o = $("#opn"); if (o) o.onclick = () => { G.doors[n] = ymd(); activity(20); confetti(); toast(`Door ${n}: ${d.t} · +20 XP`); viewAdvent(); };
}
const COLOUR = `<svg viewBox="0 0 300 360" style="width:100%;background:#fff;border-radius:12px" role="img" aria-label="Colouring page: a Christmas tree with presents and a fire engine" fill="none" stroke="#1F2433" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path d="M150 30 l14 28 30 4 -22 21 5 30 -27 -14 -27 14 5 -30 -22 -21 30 -4z"/>
<path d="M150 70 L95 150 H120 L70 225 H100 L50 300 H250 L200 225 H230 L180 150 H205 Z"/><rect x="135" y="300" width="30" height="30"/>
<circle cx="120" cy="190" r="9"/><circle cx="175" cy="170" r="9"/><circle cx="150" cy="250" r="9"/><circle cx="95" cy="270" r="9"/><circle cx="205" cy="265" r="9"/>
<rect x="20" y="300" width="50" height="40"/><path d="M45 300v40M20 320h50"/><rect x="230" y="290" width="55" height="50"/><path d="M257 290v50M230 315h55"/>
<rect x="80" y="320" width="70" height="26" rx="4"/><rect x="150" y="326" width="28" height="20" rx="3"/><circle cx="98" cy="348" r="8"/><circle cx="165" cy="348" r="8"/><path d="M85 316l55-14"/></svg>
<p class="sub">Take a screenshot to print it — or let Train colour it on paper.</p>`;

// ---------- fridge & achievements ----------
function viewFridge() {
  head({}); const r = rankOf(G.xp);
  const won = isDone("exam");
  const mags = `<div class="mag ${won ? "on" : ""}">${won ? `<svg width="40" height="40" viewBox="0 0 40 40" role="img" aria-label="Christmas tree magnet"><path d="M20 4 L32 22 H26 L34 32 H6 L14 22 H8 Z" fill="#E3B04B"/><rect x="17" y="32" width="6" height="5" fill="#C64A2F"/></svg>` : "0"}</div>` + Array.from({ length: 16 }, (_, i) => `<div class="mag">${i + 1}</div>`).join("");
  $("#view").innerHTML = `<div class="stack"><div><div class="kick">Rank ${r.i + 1} · ${esc(r.name)}</div><h1>Your fridge</h1><p class="sub">${r.next ? `${r.next[0] - G.xp} XP to ${esc(r.next[1])}` : "Top rank reached!"}</p></div>
    <div class="fridge ${G.doors[20] ? "gold" : ""} stack s"><div class="row" style="justify-content:flex-end"><div style="width:8px;height:56px;border-radius:4px;background:#B9C0CB"></div></div><div class="mags">${mags}</div><div class="center" style="font-size:12px;color:#4B5263">One magnet per stage · ${won ? 1 : 0} of 17</div></div>
    <div class="kick m">Mum achievements · ${Object.keys(G.ach).length} of ${GM.achievements.length}</div>
    <div class="grid2">${GM.achievements.map((a) => `<div class="ach ${G.ach[a.id] ? "on" : ""}"><b>${esc(a.t)}</b><span>${esc(a.d)}</span></div>`).join("")}</div>
    <div class="grid3"><div class="stat"><b>${G.best}</b><span>best streak</span></div><div class="stat"><b>${deck().length}</b><span>words</span></div><div class="stat"><b>${Object.keys(G.doors).length}</b><span>doors open</span></div></div></div>`;
}

// ---------- settings ----------

// ---------- Alberto's view: Chloe's progress (read from the private repo) ----------
const agoES = (iso) => { if (!iso) return "nunca"; const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 1 ? "ahora mismo" : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} días`; };
const fmtES = (d) => d ? new Date(d + "T12:00:00").toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" }) : "";
async function viewCoach() {
  head({ back: "#today", title: "Progreso de Chloe" });
  if (!K.key) { $("#view").innerHTML = `<div class="stack"><h1>Progreso de Chloe</h1><p class="sub">Primero pon la clave en Settings → Progress sync.</p><a class="btn" href="#settings">Ir a Settings</a></div>`; return; }
  const cached = store.get("coach", null);
  const draw = (data, note) => {
    if (!data) { $("#view").innerHTML = `<div class="stack"><h1>Progreso de Chloe</h1><p class="sub">${note || "Todavía no hay datos: Chloe tiene que abrir la app con la clave puesta en su móvil."}</p><button class="btn ghost" id="refresh">Actualizar</button></div>`; $("#refresh").onclick = viewCoach; return; }
    const g = Object.assign({ xp: 0, streak: 0, best: 0, days: {}, done: {}, scores: {}, prog: {}, cards: {}, reviews: 0, gym: 0, mistakes: [], doors: {}, turns: {}, ach: {}, look: {} }, data.game);
    const r = rankOf(g.xp), streak = g.last === ymd() || g.last === ymd(new Date(Date.now() - 864e5)) ? g.streak : 0;
    const icon = GM.mei[r.i][(g.look || {})[r.i] || 0].svg;
    const days = Array.from({ length: 14 }, (_, k) => { const d = ymd(new Date(Date.now() - (13 - k) * 864e5)); return [d, g.days[d] || 0]; });
    const mx = Math.max(20, ...days.map((d) => d[1]));
    const bars = days.map(([d, x]) => `<div class="cb"><div style="height:${Math.round((x / mx) * 100)}%" class="${x ? "on" : ""}" title="${d}: ${x} XP"></div><span>${"LMXJVSD"[(new Date(d + "T12:00:00").getDay() + 6) % 7]}</span></div>`).join("");
    const path = PATH.map((st, k) => { const done = g.done[st.id], pr = g.prog[st.id], sc = g.scores[st.id]; return `<div class="crow"><span class="num ${done ? "d" : pr ? "c" : ""}">${done ? "✓" : st.kind === "b" ? "★" : st.kind === "x" ? "✎" : k}</span><div style="flex:1;min-width:0"><b>${esc(st.title)}</b><div class="sub" style="font-size:12.5px">${done ? "Hecho " + fmtES(done) : pr ? `En curso · paso ${pr + 1} de 8` : "Sin empezar"}${sc ? ` · ${sc}%` : ""}</div></div></div>`; }).join("");
    const doors = Object.keys(GM.advent).map((n) => `<span class="cd ${g.doors[n] ? "on" : ""}">${n}</span>`).join("");
    const writings = M.filter((m) => (g.turns[m.id] || "").trim()).map((m) => `<div class="cw"><div class="kick">${esc(m.title)}</div><p>${esc(g.turns[m.id])}</p></div>`).join("") + ((g.card22 || "").trim() ? `<div class="cw"><div class="kick">Felicitación de Navidad (puerta 22)</div><p>${esc(g.card22)}</p></div>` : "");
    $("#view").innerHTML = `<div class="stack">
      <div class="row" style="justify-content:space-between;align-items:flex-end"><div><h1>Progreso de Chloe</h1><p class="sub" style="font-size:13px">Última vez que guardó: ${agoES(data.at)}${note ? " · " + note : ""}</p></div><button class="speak" id="refresh" aria-label="Actualizar">↻</button></div>
      <div class="stats3"><div class="st f"><b>${streak}</b><span>días seguidos</span><small>récord ${g.best}</small></div><div class="st x"><b>${g.xp}</b><span>XP</span><small>+${g.days[ymd()] || 0} hoy</small></div><div class="st r"><span class="ic mei">${icon}</span><b class="rk">${esc(r.name)}</b><span>rango ${r.i + 1} de 8</span></div></div>
      <div class="card stack s"><div class="kick">Últimos 14 días (XP)</div><div class="cbars">${bars}</div><p class="sub" style="font-size:13px">Última actividad: ${g.last ? fmtES(g.last) : "todavía ninguna"}</p></div>
      <div class="card stack s"><div class="kick">Capítulo 0 · ${PATH.filter((st) => g.done[st.id]).length}/${PATH.length} hechos</div>${path}</div>
      <div class="card stack s"><div class="kick">Calendario de Adviento · ${Object.keys(g.doors).length} puertas abiertas</div><div class="cdoors">${doors}</div></div>
      <div class="card stack s"><div class="kick">Práctica</div><div class="grid3"><div class="stat"><b>${Object.keys(g.cards).length}</b><span>palabras en flashcards</span></div><div class="stat"><b>${g.reviews}</b><span>repasos</span></div><div class="stat"><b>${g.gym}</b><span>ejercicios en el gym</span></div></div><p class="sub" style="font-size:13px">${g.mistakes.length} errores pendientes de corregir · ${Object.keys(g.ach).length} logros</p></div>
      ${writings ? `<div class="card stack s"><div class="kick">Lo que ha escrito (Your turn)</div>${writings}</div>` : ""}</div>`;
    $("#refresh").onclick = viewCoach;
  };
  if (cached) draw(cached, "actualizando…"); else $("#view").innerHTML = `<p class="sub center">Cargando…</p>`;
  try { const d = await ghGet(); if (d) store.set("coach", d); if (location.hash.startsWith("#coach")) draw(d); }
  catch (e) { if (location.hash.startsWith("#coach")) draw(cached, `sin conexión con GitHub (${esc(e.message)})`); }
}
function viewSettings() {
  head({ back: "#today", title: "Settings" }); TTS.load();
  const V = TTS.voices, best = V.length ? Math.max(...V.map(vQual)) : 0;
  const opts = (role) => { const cur = TTS.role(role); return [[2, "Premium ★★"], [1, "Enhanced ★"], [0, "Standard"]].map(([q, lab]) => { const g = V.filter((v) => vQual(v) === q); return g.length ? `<optgroup label="${lab}">${g.map((v) => `<option value="${esc(v.name)}" ${cur && v.name === cur.name ? "selected" : ""}>${esc(vLabel(v))}</option>`).join("")}</optgroup>` : ""; }).join(""); };
  const ROLES = [["A", "Mei & the stories", "Mei 和故事", "Hi, I’m Mei. Today Nico put his boots by the door, and Bao is finally asleep."], ["M", "Pablo & other men", "Pablo 和其他男性", "Hola! I’m Pablo. Don’t worry, I’ll build the cupboard tonight."], ["F2", "Carmen, Lin & other women", "Carmen、Lin 和其他女性", "Merry Christmas, darling! Are the children eating well?"]];
  $("#view").innerHTML = `<div class="stack"><h1>Settings</h1>
    <div class="card stack s"><div class="kick">Voices</div>${Z("声音")}
      <p class="sub">${V.length} English voices found on this phone${best === 2 ? " · Premium voices ready ★★" : best === 1 ? " · Enhanced voices ready ★" : ""}.</p>
      ${best < 2 ? `<div class="trap stack s" style="padding:14px"><b>Make the voices sound natural (5 minutes, free)</b>${Z("让声音更自然（5 分钟，免费）")}
        <ol style="margin:4px 0 0 18px;padding:0;font-size:14px;line-height:1.55"><li>Open iPhone <b>Settings → Accessibility → Read & Speak</b> (on older iPhones: <b>Spoken Content</b>).</li><li>Tap <b>Voices → English</b>.</li><li>Download <b>Ava (Premium)</b> or <b>Zoe (Premium)</b> for Mei, and <b>Evan (Enhanced)</b> or <b>Nathan (Enhanced)</b> for Pablo. A UK voice like <b>Serena (Premium)</b> is lovely for the other women.</li><li>For German words: <b>Voices → German → Anna (Enhanced)</b>.</li><li>Close Global Mum completely and open it again: the new voices are picked automatically.</li></ol>
        ${Z("打开 iPhone 设置 → 辅助功能 → 朗读与讲话（旧版本：朗读内容）→ 声音 → 英语，下载 Ava 或 Zoe（高级）给 Mei，Evan 或 Nathan（增强）给 Pablo。德语选 Anna（增强）。然后完全关闭并重新打开 Global Mum。")}</div>` : ""}
      ${V.length ? ROLES.map(([r, lab, zh, line]) => `<div class="stack s" style="gap:6px"><label class="f" for="v${r}">${lab}<span class="zh tr" style="display:inline"> · ${zh}</span></label><div class="row" style="gap:8px"><select id="v${r}" data-role="${r}" style="flex:1;min-width:0">${opts(r)}</select><button class="speak" data-say="${esc(line)}" data-v="${r}" aria-label="Test this voice">${SPK}</button></div></div>`).join("") : `<p class="sub">No voices yet: wait a second and open Settings again.</p>`}
      <p class="sub" style="font-size:13px">German words use: <b>${TTS.de ? esc(vLabel(TTS.de)) : "no German voice on this phone"}</b></p>
      <label class="f">Speed</label><div class="row wrapr">${[0.8, 0.9, 0.95, 1, 1.1].map((r) => `<button class="tok ${S.rate === r ? "ok" : ""}" data-r="${r}">${r}×</button>`).join("")}</div>
      <button class="btn ghost" data-say="Hello Chloe! Welcome to Global Mum. Let's learn some English together." data-v="A">${SPK} Test the voice</button></div>
    <div class="card stack s"><div class="kick">Progress sync</div>${Z("进度同步")}
      <p class="sub">Saves your progress online in a private place, so it is never lost and Alberto can cheer you on.</p>${Z("把你的进度保存在一个私密的地方，不会丢失，Alberto 也能看到并为你加油。")}
      <label class="f" for="skey">Key</label><input id="skey" type="password" autocomplete="off" placeholder="github_pat_…" value="${esc(K.key)}">
      <label class="f">This phone is…</label><div class="row wrapr"><button class="tok ${K.role === "chloe" ? "ok" : ""}" data-role2="chloe">Chloe’s phone</button><button class="tok ${K.role === "coach" ? "ok" : ""}" data-role2="coach">Alberto’s phone</button></div>
      <button class="btn ghost" id="ssave">Save and test</button>
      <p class="sub" id="sstat" style="font-size:13px">${K.key ? (K.err ? "⚠️ " + esc(K.err) : K.role === "chloe" ? "Last saved: " + (K.lastSync ? new Date(K.lastSync).toLocaleString() : "not yet") : K.role === "coach" ? "Ready to follow Chloe’s progress." : "") : "Not connected."}</p>
      ${K.key && K.role === "coach" ? `<a class="btn" href="#coach">Ver el progreso de Chloe</a>` : ""}</div>
    <div class="card stack s"><div class="kick">Backup</div><p class="sub">Your progress lives only on this phone. Copy the backup code and keep it somewhere safe (for example, send it to yourself).</p>
      <button class="btn ghost" id="exp">Copy backup code</button><textarea id="imp" placeholder="Paste a backup code here to restore it"></textarea><button class="btn ghost" id="impb">Restore from code</button></div>
    <p class="sub center">Global Mum · made with love for Chloe</p></div>`;
  $$("[data-role]").forEach((sel) => (sel.onchange = () => { S[{ A: "voiceA", M: "voiceM", F2: "voiceF2" }[sel.dataset.role]] = sel.value; saveS(); const b = sel.parentNode.querySelector("[data-say]"); if (b) say(b.dataset.say, sel.dataset.role); }));
  $$("[data-r]").forEach((b) => (b.onclick = () => { S.rate = +b.dataset.r; saveS(); viewSettings(); }));
  $("#exp").onclick = async () => { const code = btoa(unescape(encodeURIComponent(JSON.stringify(G)))); try { await navigator.clipboard.writeText(code); toast("Backup code copied"); } catch { $("#imp").value = code; toast("Copy the code from the box below"); } };
  $$("[data-role2]").forEach((b) => (b.onclick = () => { K.role = b.dataset.role2; $$("[data-role2]").forEach((x) => x.classList.toggle("ok", x === b)); }));
  $("#ssave").onclick = async () => {
    K.key = $("#skey").value.trim(); K.err = ""; saveK();
    if (!K.key) { $("#sstat").textContent = "Not connected."; return; }
    if (!K.role) { $("#sstat").textContent = "Choose whose phone this is."; return; }
    $("#sstat").textContent = "Testing…";
    try {
      const r = await fetch(`https://api.github.com/repos/${SYNC.repo}`, { headers: ghHead(), cache: "no-store" });
      if (r.status === 401) throw new Error("the key is not valid");
      if (r.status === 404 || r.status === 403) throw new Error("the key cannot open the repository " + SYNC.repo);
      if (!r.ok) throw new Error("GitHub " + r.status);
      await ghGet();
      if (K.role === "chloe") { await pushNow(); if (K.err) throw new Error(K.err); toast("Connected · progress saved"); }
      else toast("Connected");
      viewSettings();
    } catch (e) { K.err = String(e.message || e); saveK(); $("#sstat").textContent = "⚠️ " + K.err; }
  };
  $("#impb").onclick = () => { try { const d = JSON.parse(decodeURIComponent(escape(atob($("#imp").value.trim())))); if (typeof d.xp !== "number") throw 0; if (!confirm("Replace the progress on this phone with the backup?")) return; Object.assign(G, d); saveG(); toast("Progress restored"); location.hash = "#today"; } catch { toast("That code doesn’t look right"); } };
}

// ---------- advent intro (2 s snow transition) ----------
const INTRO_IMG = new Image(); INTRO_IMG.src = "advent-intro.jpg";
function adventIntro() {
  document.querySelector(".aintro")?.remove();
  const flakes = Array.from({ length: 46 }, () => {
    const sz = 3 + Math.random() * 6, x = Math.random() * 100, d = 1.6 + Math.random() * 1.8, del = -Math.random() * 2.2, sw = (Math.random() * 30 - 15).toFixed(0);
    return `<i style="left:${x.toFixed(1)}%;width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px;animation-duration:${d.toFixed(2)}s;animation-delay:${del.toFixed(2)}s;--sw:${sw}px;opacity:${(.55 + Math.random() * .45).toFixed(2)}"></i>`;
  }).join("");
  const el = document.createElement("div");
  el.className = "aintro"; el.setAttribute("aria-label", "Opening your calendar");
  el.innerHTML = `<div class="aibox"><img src="advent-intro.jpg" alt=""><div class="aibar"><b></b></div></div><div class="snow">${flakes}</div>`;
  document.body.appendChild(el);
  let gone = false;
  const close = () => { if (gone) return; gone = true; el.classList.add("out"); setTimeout(() => el.remove(), 450); };
  el.addEventListener("click", close);
  setTimeout(close, 2000);
}

// ---------- router ----------
function route() {
  TTS.stop(); closeSheet(); head.onzh = null;
  const [name, arg] = location.hash.replace(/^#/, "").split("/");
  const prev = ROUTE; ROUTE = name || "today";
  if (ROUTE === "advent" && prev !== "advent") adventIntro();
  const V = { today: viewToday, journey: viewJourney, chapter: viewChapter, m: () => viewMission(arg), boss: () => viewBoss(arg), exam: viewExam, practice: viewPractice, gym: () => viewGym(arg), mistakes: () => viewGym("mistakes"), cards: viewCards, advent: () => { viewAdvent(); }, fridge: viewFridge, settings: viewSettings, coach: viewCoach };
  (V[ROUTE] || viewToday)(); tabs(); window.scrollTo(0, 0); navMax();
}
window.addEventListener("hashchange", () => { if (!location.hash.startsWith("#advent")) advSel = null; route(); });
document.body.classList.toggle("zhon", S.zh);
route(); syncStart();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
  let reloaded = false; navigator.serviceWorker.addEventListener("controllerchange", () => { if (reloaded || !navigator.serviceWorker.controller) return; reloaded = true; location.reload(); });
}
