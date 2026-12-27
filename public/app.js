"use strict";
/* SYNC Vote — standalone client. Mirrors the Muse Space behaviour:
   dashboard landing, card-by-card voting, Results, Me, People;
   Arabic/English toggle (one language per card), RTL in Arabic. */

const STR = {
  en: { home:"Home", vote:"Vote", results:"Results", me:"Me", people:"People", welcome:"Welcome to SYNC 2027 Vote",
    onboardSub:"One screen: your name and email, so your votes are attributable. No password.", name:"Name", email:"Email", start:"Start voting",
    dashboard:"Dashboard", voters:"stakeholders voting", answered:"answered", of:"of", cards:"cards", open:"Open", locked:"Locked",
    startSection:"Open section", continueSection:"Continue", suggest:"Suggest a card", suggestSub:"Pick the section, write your card in one line. It goes live at once for everyone to vote on, with your name on it.",
    section:"Section", cardText:"The card (one line)", shortLine:"Short line (optional)", addCard:"Add the card for everyone",
    suggestedBy:"Suggested by", noView:"No view / not my area", noneAbove:"None of the above", noteTitle:"Note title (max 6 words)",
    noteReason:"Reason", noteText:"Note (optional)", saveNote:"Save note", clearNote:"Clear note",
    prev:"Back", next:"Next", yourAnswer:"Your answer", typeNumber:"Type the number", save:"Save", typeAnswer:"Write your answer…",
    leading:"Leading", noVotes:"No votes on this card yet", votesWord:"votes", resultsFor:"Results", totalVoters:"Total voters",
    myVotes:"My votes", profile:"Profile", organiser:"Organiser", sectionControl:"Section control (organiser)",
    sectionControlSub:"Open or lock each section for everyone. Sections are independent — any order, both ways.",
    peopleSub:"Stakeholders and their progress", notOrganiser:"The full people list is visible to the organiser.",
    unansweredOnly:"Unanswered only", allAnswered:"You have answered every open card in this section.",
    rankHint:"Tap up to three in order: 1st, 2nd, 3rd.", multiHint:"Choose all that apply.", matrixHint:"Pick one price per row.",
    mustHave:"Must have", registerFirst:"Register your name before suggesting a card.", savedToast:"Saved", points:"pts",
    reasons:["","Too big","Too small","Wrong priority","Unclear","Other"], myProgress:"Your progress", liveResults:"Live results for this card" },
  ar: { home:"الرئيسية", vote:"تصويت", results:"النتائج", me:"أنا", people:"الأشخاص", welcome:"أهلاً بك في تصويت SYNC 2027",
    onboardSub:"شاشة واحدة: اسمك وبريدك الإلكتروني، لكي تُنسب أصواتك إليك. بدون كلمة مرور.", name:"الاسم", email:"البريد الإلكتروني", start:"ابدأ التصويت",
    dashboard:"لوحة المتابعة", voters:"من أصحاب المصلحة يصوّتون", answered:"أُجيب عن", of:"من", cards:"بطاقة", open:"مفتوح", locked:"مقفل",
    startSection:"افتح القسم", continueSection:"تابع", suggest:"اقترح بطاقة", suggestSub:"اختر المسار واكتب بطاقتك في سطر واحد. تظهر فوراً للجميع للتصويت عليها، واسمك عليها.",
    section:"المسار", cardText:"البطاقة (سطر واحد)", shortLine:"سطر قصير (اختياري)", addCard:"أضف البطاقة للجميع",
    suggestedBy:"اقترحها", noView:"لا رأي / ليس مجالي", noneAbove:"لا شيء مما سبق", noteTitle:"عنوان الملاحظة (6 كلمات كحد أقصى)",
    noteReason:"السبب", noteText:"ملاحظة (اختياري)", saveNote:"احفظ الملاحظة", clearNote:"امسح الملاحظة",
    prev:"رجوع", next:"التالي", yourAnswer:"إجابتك", typeNumber:"اكتب الرقم", save:"احفظ", typeAnswer:"اكتب إجابتك…",
    leading:"المتصدّر", noVotes:"لا أصوات على هذه البطاقة بعد", votesWord:"صوت", resultsFor:"النتائج", totalVoters:"مجموع المصوّتين",
    myVotes:"أصواتي", profile:"ملفي", organiser:"المنظّم", sectionControl:"التحكم بالأقسام (المنظّم)",
    sectionControlSub:"افتح أو اقفل كل قسم للجميع. الأقسام مستقلة — بأي ترتيب، وبالاتجاهين.",
    peopleSub:"أصحاب المصلحة وتقدّمهم", notOrganiser:"قائمة الأشخاص الكاملة تظهر للمنظّم.",
    unansweredOnly:"غير المُجاب عنها فقط", allAnswered:"أجبت عن كل البطاقات المفتوحة في هذا القسم.",
    rankHint:"اضغط حتى ثلاثة بالترتيب: الأول، الثاني، الثالث.", multiHint:"اختر كل ما ينطبق.", matrixHint:"اختر سعراً واحداً لكل صف.",
    mustHave:"ضروري", registerFirst:"سجّل اسمك قبل اقتراح بطاقة.", savedToast:"حُفظ", points:"نقطة",
    reasons:["","أكبر من اللازم","أصغر من اللازم","أولوية خاطئة","غير واضح","أخرى"], myProgress:"تقدّمك", liveResults:"النتائج المباشرة لهذه البطاقة" },
};
const REASON_KEYS = [null, "too-big", "too-small", "wrong-priority", "unclear", "other"];
const SEG_COLORS = ["#0e7a45", "#2f7fb8", "#c9a227", "#38b6d3", "#0d9488", "#7a5ea8", "#b85c2f"];
const RANK_POINTS = [50, 35, 15];

const state = {
  lang: localStorage.getItem("sync-lang") || "en",
  respondentId: localStorage.getItem("sync-respondent") || null,
  catalog: null, gateway: { openAreas: [], totalSections: 6 },
  profile: null, isOwner: false,
  ballot: new Map(), results: null, suggested: [],
  view: "home", voteArea: null, voteIdx: 0, unansweredOnly: false,
};

const $ = (sel) => document.querySelector(sel);
const t = (k) => (STR[state.lang] && STR[state.lang][k]) || STR.en[k] || k;
const bi = (txt) => (txt ? (txt[state.lang] || txt.en || "") : "");

async function api(name, args = {}) {
  const res = await fetch(`/api/${name}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(args) });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || "Error");
  return json.data;
}
function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 2200);
}
function esc(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c])); }

function allCards() {
  const base = state.catalog.cards.slice();
  for (const row of state.suggested) {
    base.push({ id: state.catalog.suggestedCardBase + row.id, area: row.area, item: `suggested-${row.area}`,
      form: "gate", q: { en: row.question, ar: row.question },
      note: row.line ? { en: row.line, ar: row.line } : undefined, suggestedBy: row.proposerName });
  }
  return base;
}
function cardById(id) { return allCards().find((c) => c.id === id); }
function cardOptions(card) {
  if (card.form === "gate") {
    const g = state.catalog.gateOptions;
    return [g.must, g.nice, card.notPossible ? g.notPossible : g.notNeeded];
  }
  return card.options || [];
}
function hiddenIds() {
  const hidden = new Set();
  const skips = state.catalog.gateSkips || {};
  for (const [gateId, details] of Object.entries(skips)) {
    const a = state.ballot.get(Number(gateId));
    if (a && a.kind === "option" && a.optionIndex === 2) details.forEach((d) => hidden.add(d));
  }
  const ticket = state.ballot.get(58);
  if (ticket && (ticket.kind === "noview" || (ticket.kind === "option" && ticket.optionIndex === 0))) hidden.add(59);
  return hidden;
}
function visibleCards(areaId) {
  const hidden = hiddenIds();
  return allCards().filter((c) => c.area === areaId && !hidden.has(c.id));
}
function isAnswered(v) { return v && v.kind !== "none"; }
function resultFor(cardId) { return state.results ? state.results.cards.find((r) => r.cardId === cardId) : null; }

/* Donut: segments from a results entry. Returns SVG + legend data. */
function donutData(card, res) {
  if (!res) return null;
  if (card.form === "ranking" && res.rankCounts) {
    const pts = res.rankCounts.map((rc) => rc[0] * 50 + rc[1] * 35 + rc[2] * 15);
    return { values: pts, total: pts.reduce((a, b) => a + b, 0), votes: res.total, unit: "points" };
  }
  if (card.form === "matrix") return null;
  if (res.counts) return { values: res.counts, total: res.counts.reduce((a, b) => a + b, 0), votes: res.total, unit: "votes" };
  return null;
}
function donutSVG(values, size = 84) {
  const total = values.reduce((a, b) => a + b, 0);
  const r = 34, c = 2 * Math.PI * r;
  let off = 0, segs = "";
  if (total <= 0) segs = `<circle cx="42" cy="42" r="${r}" fill="none" stroke="#edf1ee" stroke-width="10"/>`;
  else values.forEach((v, i) => {
    if (!v) return;
    const frac = v / total;
    segs += `<circle cx="42" cy="42" r="${r}" fill="none" stroke="${SEG_COLORS[i % SEG_COLORS.length]}" stroke-width="10" stroke-dasharray="${Math.max(frac * c - 2, 0)} ${c}" stroke-dashoffset="${-off * c}"/>`;
    off += frac;
  });
  return `<svg class="donut" width="${size}" height="${size}" viewBox="0 0 84 84">${segs}</svg>`;
}
function statsBlock(card) {
  const res = resultFor(card.id);
  if (!res) return "";
  const d = donutData(card, res);
  const opts = cardOptions(card);
  let inner = "";
  if (d && d.total > 0) {
    const leadIdx = d.values.indexOf(Math.max(...d.values));
    const leadPct = Math.round((d.values[leadIdx] / d.total) * 100);
    inner = `<div class="donut-wrap">${donutSVG(d.values)}<div class="legend">
      ${opts.map((o, i) => d.values[i] ? `<div><span class="dot" style="background:${SEG_COLORS[i % SEG_COLORS.length]}"></span>${esc(bi(o))}: <b>${d.values[i]}</b> (${Math.round((d.values[i] / d.total) * 100)}%)</div>` : "").join("")}
      <div class="muted">${t("leading")}: ${esc(bi(opts[leadIdx]))} — ${leadPct}% · ${res.total} ${t("votesWord")}${res.noView ? ` · ${res.noView} ${t("noView")}` : ""}</div>
      </div></div>`;
  } else if (card.form === "number" && res.numbers) {
    inner = `<p>${res.numbers.count} · avg <b>${res.numbers.average}</b> · min ${res.numbers.min} · max ${res.numbers.max}</p>`;
  } else if (card.form === "matrix" && res.matrixCounts) {
    inner = `<p class="muted">${res.total} ${t("votesWord")}</p>`;
  } else {
    inner = `<p class="muted">${t("noVotes")}</p>`;
  }
  return `<div class="small"><div class="muted" style="margin-bottom:6px">${t("liveResults")}</div>${inner}</div>`;
}

/* ── Views ─────────────────────────────────────────────────────── */
function render() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
  $("#langToggle").textContent = state.lang === "ar" ? "EN" : "عربي";
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === state.view));
  ({ home: renderHome, vote: renderVote, results: renderResults, me: renderMe, people: renderPeople })[state.view]();
}

function renderHome() {
  const open = new Set(state.gateway.openAreas);
  const hidden = hiddenIds();
  const cards = allCards().filter((c) => !hidden.has(c.id));
  const totalAnswered = cards.filter((c) => open.has(c.area) && isAnswered(state.ballot.get(c.id))).length;
  const totalOpen = cards.filter((c) => open.has(c.area)).length;
  $("#app").innerHTML = `
    <h1>${t("dashboard")}</h1>
    <p class="sub">${state.results ? state.results.voterCount : 0} ${t("voters")} · ${t("myProgress")}: ${totalAnswered} ${t("of")} ${totalOpen} ${t("cards")}</p>
    <div class="area-grid">
    ${state.catalog.areas.map((a) => {
      const ac = cards.filter((c) => c.area === a.id);
      const ans = ac.filter((c) => isAnswered(state.ballot.get(c.id))).length;
      const isOpen = open.has(a.id);
      const pct = ac.length ? Math.round((ans / ac.length) * 100) : 0;
      return `<button class="area-card ${isOpen ? "" : "locked"}" data-area="${a.id}" ${isOpen ? "" : "disabled"}>
        <div class="area-head"><b style="color:${a.color}">${esc(bi(a.name))}</b><span class="chip ${isOpen ? "open" : "locked"}">${isOpen ? t("open") : t("locked")}</span></div>
        <p class="small muted">${esc(bi(a.sub))}</p>
        <div class="donut-wrap">${donutSVG([ans, Math.max(ac.length - ans, 0)], 54)}
        <div class="legend"><div>${ans} ${t("of")} ${ac.length} ${t("answered")} (${pct}%)</div></div></div>
      </button>`;
    }).join("")}
    </div>
    ${suggestFormHTML()}`;
  document.querySelectorAll(".area-card[data-area]").forEach((b) => b.addEventListener("click", () => {
    state.voteArea = b.dataset.area; state.voteIdx = 0; state.view = "vote"; render();
  }));
  bindSuggestForm();
}

function suggestFormHTML() {
  return `<div class="card"><h3>${t("suggest")}</h3><p class="sub small">${t("suggestSub")}</p>
    <label>${t("section")}<select id="sgArea">${state.catalog.areas.map((a) => `<option value="${a.id}">${esc(bi(a.name))}</option>`).join("")}</select></label>
    <label>${t("cardText")}<input id="sgQ" type="text" maxlength="200"></label>
    <label>${t("shortLine")}<input id="sgLine" type="text" maxlength="200"></label>
    <button class="primary" id="sgAdd" type="button">${t("addCard")}</button>
    <p class="error" id="sgErr"></p></div>`;
}
function bindSuggestForm() {
  const btn = $("#sgAdd"); if (!btn) return;
  btn.addEventListener("click", async () => {
    try {
      if (!state.profile) throw new Error(t("registerFirst"));
      const data = await api("suggestcard", { respondentId: state.respondentId, area: $("#sgArea").value, question: $("#sgQ").value, line: $("#sgLine").value });
      toast(`${t("savedToast")} · #${data.cardId}`);
      await refreshData(); render();
    } catch (e) { $("#sgErr").textContent = e.message; }
  });
}

function voteCards() {
  let list = visibleCards(state.voteArea);
  if (state.unansweredOnly) list = list.filter((c) => !isAnswered(state.ballot.get(c.id)));
  return list;
}
function renderVote() {
  const open = new Set(state.gateway.openAreas);
  if (!state.voteArea || !open.has(state.voteArea)) {
    $("#app").innerHTML = `<h1>${t("vote")}</h1><div class="area-grid">
      ${state.catalog.areas.map((a) => `<button class="area-card ${open.has(a.id) ? "" : "locked"}" data-area="${a.id}" ${open.has(a.id) ? "" : "disabled"}>
        <div class="area-head"><b style="color:${a.color}">${esc(bi(a.name))}</b><span class="chip ${open.has(a.id) ? "open" : "locked"}">${open.has(a.id) ? t("open") : t("locked")}</span></div>
        <p class="small muted">${esc(bi(a.sub))}</p></button>`).join("")}</div>`;
    document.querySelectorAll(".area-card[data-area]").forEach((b) => b.addEventListener("click", () => { state.voteArea = b.dataset.area; state.voteIdx = 0; render(); }));
    return;
  }
  const list = voteCards();
  const area = state.catalog.areas.find((a) => a.id === state.voteArea);
  if (!list.length) {
    $("#app").innerHTML = `<h1 style="color:${area.color}">${esc(bi(area.name))}</h1><div class="card"><p>${t("allAnswered")}</p>
      <button class="ghost" id="backAreas" type="button">${t("prev")}</button></div>`;
    $("#backAreas").addEventListener("click", () => { state.voteArea = null; render(); });
    return;
  }
  state.voteIdx = Math.min(state.voteIdx, list.length - 1);
  const card = list[state.voteIdx];
  const mine = state.ballot.get(card.id);
  const item = state.catalog.items.find((i) => i.id === card.item);
  $("#app").innerHTML = `
    <div class="filter-row"><button class="ghost" id="backAreas" type="button">← ${t("home")}</button>
      <b style="color:${area.color}">${esc(bi(area.name))}</b><span class="muted small">${state.voteIdx + 1} / ${list.length}</span>
      <label class="small" style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" id="unans" ${state.unansweredOnly ? "checked" : ""}> ${t("unansweredOnly")}</label></div>
    <div class="card">
      <div class="area-head"><span class="chip">${esc(bi(state.catalog.formLabels[card.form]))}</span>${item ? `<span class="small muted">${esc(bi(item.name))}</span>` : ""}</div>
      <h2 style="margin-top:10px">${esc(bi(card.q))}</h2>
      ${card.suggestedBy ? `<span class="chip open">${t("suggestedBy")} ${esc(card.suggestedBy)}</span>` : ""}
      ${card.note ? `<p class="sub">${esc(bi(card.note))}</p>` : ""}
      ${card.hint ? `<p class="small muted">${esc(bi(card.hint))}</p>` : ""}
      <hr style="border:none;border-top:1px solid var(--line);margin:12px 0">
      ${statsBlock(card)}
      <hr style="border:none;border-top:1px solid var(--line);margin:12px 0">
      <div id="answerZone">${answerHTML(card, mine)}</div>
      ${noteHTML(card, mine)}
      <div class="vote-nav">
        <button class="ghost" id="prevBtn" type="button" ${state.voteIdx === 0 ? "disabled" : ""}>${t("prev")}</button>
        <button class="primary" id="nextBtn" type="button" ${state.voteIdx >= list.length - 1 ? "disabled" : ""}>${t("next")}</button>
      </div>
    </div>`;
  $("#backAreas").addEventListener("click", () => { state.voteArea = null; render(); });
  $("#unans").addEventListener("change", (e) => { state.unansweredOnly = e.target.checked; state.voteIdx = 0; render(); });
  $("#prevBtn").addEventListener("click", () => { state.voteIdx--; render(); });
  $("#nextBtn").addEventListener("click", () => { state.voteIdx++; render(); });
  bindAnswer(card);
  bindNote(card);
}

function answerHTML(card, mine) {
  const opts = cardOptions(card);
  if (card.form === "gate" || ["preference", "target", "threshold", "expectation"].includes(card.form)) {
    return opts.map((o, i) => `<button class="opt ${card.form === "gate" ? "gate-" + i : ""} ${mine && mine.kind === "option" && mine.optionIndex === i ? "selected" : ""}" data-opt="${i}" type="button">${esc(bi(o))}</button>`).join("")
      + `<button class="opt ${mine && mine.kind === "noview" ? "selected" : ""}" data-noview="1" type="button">${t("noView")}</button>`;
  }
  if (card.form === "multi") {
    const sel = mine && mine.kind === "multi" ? mine.selections || [] : [];
    return `<p class="small muted">${t("multiHint")}</p>` + opts.map((o, i) => `<button class="opt ${sel.includes(i) ? "selected" : ""}" data-multi="${i}" type="button">${sel.includes(i) ? "☑" : "☐"} ${esc(bi(o))}</button>`).join("")
      + `<button class="opt ${mine && mine.kind === "noview" ? "selected" : ""}" data-noview="1" type="button">${t("noView")}</button>`;
  }
  if (card.form === "ranking") {
    const rank = mine && mine.kind === "ranking" ? mine.ranking || [] : [];
    return `<p class="small muted">${t("rankHint")}</p>` + opts.map((o, i) => {
      const pos = rank.indexOf(i);
      return `<button class="opt ${pos >= 0 ? "selected" : ""}" data-rank="${i}" type="button">${pos >= 0 ? `<span class="rank-badge">${pos + 1}</span>` : ""}${esc(bi(o))}</button>`;
    }).join("") + `<button class="opt ${mine && mine.kind === "noview" ? "selected" : ""}" data-noview="1" type="button">${t("noView")}</button>`;
  }
  if (card.form === "number") {
    const unit = card.unit === "usd" ? "$" : card.unit === "usdMonth" ? "$ / month" : "";
    return `<label>${t("typeNumber")} ${unit}<input type="number" id="numInput" min="1" value="${mine && mine.kind === "number" ? mine.numberValue : ""}"></label>
      <button class="primary" id="numSave" type="button">${t("save")}</button>`;
  }
  if (card.form === "open" || card.form === "commitment") {
    return `<textarea id="textInput" rows="4" placeholder="${t("typeAnswer")}">${mine && mine.kind === "text" ? esc(mine.textValue) : ""}</textarea>
      <button class="primary" id="textSave" type="button">${t("save")}</button>`;
  }
  if (card.form === "matrix") {
    const picks = mine && mine.kind === "matrix" ? mine.matrix || [] : [];
    return `<p class="small muted">${t("matrixHint")}</p><div style="overflow-x:auto"><table class="matrix"><tr><th></th>${card.matrixCols.map((c) => `<th>$${c}</th>`).join("")}</tr>
      ${card.matrixRows.map((row, ri) => `<tr><td style="text-align:start">${esc(bi(row))}</td>${card.matrixCols.map((c, ci) => `<td class="pick ${picks[ri] === ci ? "picked" : ""}" data-mrow="${ri}" data-mcol="${ci}">${picks[ri] === ci ? "●" : ""}</td>`).join("")}</tr>`).join("")}
      </table></div>`;
  }
  return "";
}

async function cast(payload) {
  try {
    await api("castvote", { respondentId: state.respondentId, ...payload });
    await refreshData();
    render();
  } catch (e) { toast(e.message); }
}
function bindAnswer(card) {
  document.querySelectorAll("[data-opt]").forEach((b) => b.addEventListener("click", () => cast({ cardId: card.id, kind: "option", optionIndex: Number(b.dataset.opt) })));
  document.querySelectorAll("[data-noview]").forEach((b) => b.addEventListener("click", () => cast({ cardId: card.id, kind: "noview" })));
  document.querySelectorAll("[data-multi]").forEach((b) => b.addEventListener("click", () => {
    const mine = state.ballot.get(card.id);
    const sel = new Set(mine && mine.kind === "multi" ? mine.selections || [] : []);
    const i = Number(b.dataset.multi);
    sel.has(i) ? sel.delete(i) : sel.add(i);
    cast({ cardId: card.id, kind: "multi", selections: [...sel] });
  }));
  document.querySelectorAll("[data-rank]").forEach((b) => b.addEventListener("click", () => {
    const mine = state.ballot.get(card.id);
    let rank = mine && mine.kind === "ranking" ? [...(mine.ranking || [])] : [];
    const i = Number(b.dataset.rank);
    if (rank.includes(i)) rank = rank.filter((x) => x !== i);
    else if (rank.length < 3) rank.push(i);
    cast({ cardId: card.id, kind: "ranking", ranking: rank });
  }));
  const numSave = $("#numSave");
  if (numSave) numSave.addEventListener("click", () => {
    const v = Number($("#numInput").value);
    if (v > 0) cast({ cardId: card.id, kind: "number", numberValue: v });
  });
  const textSave = $("#textSave");
  if (textSave) textSave.addEventListener("click", () => {
    const v = $("#textInput").value.trim();
    if (v) cast({ cardId: card.id, kind: "text", textValue: v });
  });
  document.querySelectorAll("[data-mrow]").forEach((td) => td.addEventListener("click", () => {
    const mine = state.ballot.get(card.id);
    const picks = card.matrixRows.map((_, ri) => (mine && mine.kind === "matrix" && mine.matrix ? mine.matrix[ri] ?? null : null));
    const ri = Number(td.dataset.mrow), ci = Number(td.dataset.mcol);
    picks[ri] = picks[ri] === ci ? null : ci;
    cast({ cardId: card.id, kind: "matrix", matrix: picks });
  }));
}

function noteHTML(card, mine) {
  if (["open", "commitment", "number", "matrix"].includes(card.form)) return "";
  return `<details style="margin-top:14px"><summary class="small" style="cursor:pointer;font-weight:600">${t("noneAbove")} · ${t("noteTitle")}</summary>
    <div style="margin-top:8px">
      <label>${t("noteTitle")}<input type="text" id="noteTitle" maxlength="80" value="${mine ? esc(mine.noteTitle || "") : ""}"></label>
      <label>${t("noteReason")}<select id="noteReason">${t("reasons").map((r, i) => `<option value="${i}" ${mine && REASON_KEYS[i] === mine.noteReason ? "selected" : ""}>${esc(r)}</option>`).join("")}</select></label>
      <label>${t("noteText")}<input type="text" id="noteText" maxlength="200" value="${mine ? esc(mine.noteText || "") : ""}"></label>
      <button class="ghost" id="noteSave" type="button">${t("saveNote")}</button>
      <button class="ghost" id="noteClear" type="button">${t("clearNote")}</button>
    </div></details>`;
}
function bindNote(card) {
  const save = $("#noteSave"); if (!save) return;
  save.addEventListener("click", async () => {
    try {
      await api("setnote", { respondentId: state.respondentId, cardId: card.id, title: $("#noteTitle").value, reason: REASON_KEYS[Number($("#noteReason").value)], text: $("#noteText").value });
      toast(t("savedToast")); await refreshData(); render();
    } catch (e) { toast(e.message); }
  });
  $("#noteClear").addEventListener("click", async () => {
    try {
      await api("setnote", { respondentId: state.respondentId, cardId: card.id, title: "", reason: null, text: "" });
      toast(t("savedToast")); await refreshData(); render();
    } catch (e) { toast(e.message); }
  });
}

function describeVote(card, v) {
  if (!v || v.kind === "none") return "—";
  const opts = cardOptions(card);
  if (v.kind === "option") return bi(opts[v.optionIndex]) || "";
  if (v.kind === "noview") return t("noView");
  if (v.kind === "multi") return (v.selections || []).map((i) => bi(opts[i])).join(" · ");
  if (v.kind === "ranking") return (v.ranking || []).map((item, pos) => `${pos + 1}. ${bi(opts[item])}`).join(" · ");
  if (v.kind === "number") return String(v.numberValue);
  if (v.kind === "text") return v.textValue;
  if (v.kind === "matrix") return (v.matrix || []).map((c, ri) => c === null ? null : `${bi(card.matrixRows[ri])}: $${card.matrixCols[c]}`).filter(Boolean).join(" · ");
  return "";
}

function renderResults() {
  const open = new Set(state.gateway.openAreas);
  $("#app").innerHTML = `<h1>${t("results")}</h1><p class="sub">${t("totalVoters")}: ${state.results ? state.results.voterCount : 0}</p>` +
    state.catalog.areas.filter((a) => open.has(a.id)).map((a) => `
      <h2 style="color:${a.color};margin-top:20px">${esc(bi(a.name))}</h2>
      ${visibleCards(a.id).map((card) => {
        const res = resultFor(card.id);
        return `<div class="card"><div class="small muted">${esc(bi(card.q))}${card.suggestedBy ? ` · ${t("suggestedBy")} ${esc(card.suggestedBy)}` : ""}</div>${statsBlock(card) || `<p class="muted small">${t("noVotes")}</p>`}
        ${res && res.texts && res.texts.length ? `<div>${res.texts.map((x) => `<div class="result-row"><span>${esc(x)}</span></div>`).join("")}</div>` : ""}
        ${res && card.form === "matrix" && res.matrixCounts ? `<div style="overflow-x:auto"><table class="matrix"><tr><th></th>${card.matrixCols.map((c) => `<th>$${c}</th>`).join("")}</tr>${card.matrixRows.map((row, ri) => `<tr><td style="text-align:start">${esc(bi(row))}</td>${res.matrixCounts[ri].map((n) => `<td>${n || ""}</td>`).join("")}</tr>`).join("")}</table></div>` : ""}
        </div>`;
      }).join("")}`).join("");
}

function renderMe() {
  const answered = allCards().filter((c) => isAnswered(state.ballot.get(c.id)));
  $("#app").innerHTML = `
    <div class="card"><h3>${t("profile")}</h3>
      <p><b>${esc(state.profile ? state.profile.name : "")}</b> · ${esc(state.profile ? state.profile.email : "")} ${state.isOwner ? `<span class="chip open">${t("organiser")}</span>` : ""}</p></div>
    ${state.isOwner ? `<div class="card"><h3>${t("sectionControl")}</h3><p class="sub small">${t("sectionControlSub")}</p>
      ${state.catalog.areas.map((a) => `<div class="toggle-row"><span><b style="color:${a.color}">${esc(bi(a.name))}</b></span>
        <label class="switch"><input type="checkbox" data-toggle-area="${a.id}" ${state.gateway.openAreas.includes(a.id) ? "checked" : ""}><span class="slider"></span></label></div>`).join("")}</div>` : ""}
    <div class="card"><h3>${t("myVotes")} (${answered.length})</h3>
      ${answered.map((c) => `<div class="result-row"><span>${esc(bi(c.q))}</span><b>${esc(describeVote(c, state.ballot.get(c.id)))}</b></div>`).join("") || `<p class="muted">—</p>`}</div>
    ${suggestFormHTML()}`;
  document.querySelectorAll("[data-toggle-area]").forEach((el) => el.addEventListener("change", async () => {
    try {
      state.gateway = await api("setsectionopen", { respondentId: state.respondentId, area: el.dataset.toggleArea, open: el.checked });
      await refreshData(); render();
    } catch (e) { toast(e.message); el.checked = !el.checked; }
  }));
  bindSuggestForm();
}

async function renderPeople() {
  $("#app").innerHTML = `<h1>${t("people")}</h1><p class="sub">${t("peopleSub")}</p><div id="peopleBody"><p class="muted">…</p></div>`;
  const body = $("#peopleBody");
  if (!body) return;
  if (!state.isOwner) { body.innerHTML = `<div class="card"><p>${t("notOrganiser")}</p><p class="muted">${t("totalVoters")}: ${state.results ? state.results.voterCount : 0}</p></div>`; return; }
  try {
    const data = await api("getowneroverview", { respondentId: state.respondentId });
    const total = allCards().length;
    body.innerHTML = data.respondents.map((p) => `<div class="card"><b>${esc(p.name)}</b> · ${esc(p.email)}
      <div class="progressbar" style="margin:8px 0"><div style="width:${total ? Math.round((p.answered / total) * 100) : 0}%"></div></div>
      <span class="small muted">${p.answered} ${t("of")} ${total} ${t("answered")}</span>
      ${p.votes.filter((v) => v.kind !== "none").map((v) => { const c = cardById(v.cardId); return c ? `<div class="result-row"><span>${esc(bi(c.q))}</span><b>${esc(describeVote(c, v))}</b></div>` : ""; }).join("")}
      </div>`).join("") || `<div class="card"><p class="muted">—</p></div>`;
  } catch (e) { body.innerHTML = `<div class="card"><p class="error">${esc(e.message)}</p></div>`; }
}

/* ── Boot ──────────────────────────────────────────────────────── */
async function refreshData() {
  const [gw, res, sg] = await Promise.all([api("getgateway"), api("getresults"), api("getsuggestedcards")]);
  state.gateway = gw; state.results = res; state.suggested = sg.cards;
  const ballot = await api("getmyballot", { respondentId: state.respondentId });
  state.ballot = new Map(ballot.votes.map((v) => [v.cardId, v]));
  const prof = await api("getmyprofile", { respondentId: state.respondentId });
  state.profile = prof.profile; state.isOwner = prof.isOwner;
}
async function boot() {
  state.catalog = await api("getcatalog");
  if (!state.respondentId) {
    const cred = await api("issuerespondentcredential");
    state.respondentId = cred.respondentId;
    localStorage.setItem("sync-respondent", state.respondentId);
  }
  await refreshData();
  if (!state.profile) $("#onboarding").classList.remove("hidden");
  render();
}
$("#obSave").addEventListener("click", async () => {
  try {
    await api("registerprofile", { respondentId: state.respondentId, name: $("#obName").value, email: $("#obEmail").value });
    $("#onboarding").classList.add("hidden");
    await refreshData(); render();
  } catch (e) { $("#obError").textContent = e.message; }
});
$("#langToggle").addEventListener("click", () => {
  state.lang = state.lang === "ar" ? "en" : "ar";
  localStorage.setItem("sync-lang", state.lang);
  render();
});
$("#brand").addEventListener("click", () => { state.view = "home"; render(); });
document.querySelectorAll(".nav-btn").forEach((b) => b.addEventListener("click", () => { state.view = b.dataset.view; if (state.view === "vote") state.voteArea = null; render(); }));
boot().catch((e) => { $("#app").innerHTML = `<p class="error">${esc(e.message)}</p>`; });
