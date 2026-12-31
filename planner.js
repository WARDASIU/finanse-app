/* Planowanie: prognoza, ocena wydatków, „co jeśli”, cele, raport. Wzory są w finance.js, tu tylko dane z aplikacji i ekrany.
   Rozróżniamy: dane rzeczywiste („już”), planowane (S.buys), prognozę („do końca”, „ok.”) i scenariusze (nigdzie nie zapisywane). */

const MONTH_ONLY = /^\d{4}-\d{2}$/;
const mName = m => monthName(m) + (m.slice(0, 4) !== String(new Date().getFullYear()) ? " " + m.slice(0, 4) : "");
const MON_GEN = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
const mGen = m => MON_GEN[+m.slice(5, 7) - 1] + (m.slice(0, 4) !== String(new Date().getFullYear()) ? " " + m.slice(0, 4) : "");
const signed = v => (v > 0 ? "+" : v < 0 ? "−" : "") + money(Math.abs(v)).replace("-", "");
const pctTxt = v => String(Math.round(v)).replace("-", "−") + "%";

// model planu; bez ustawionego celu liczymy na zgadniętym przychodzie, żeby prognoza działała od razu
function modelNow(real = 0) {
  if (S.plan) return planModel(S.plan, real);
  const income = planGuess(); return income > 0 ? planModel({ income, goal: 0, start: "0000-00", guess: true }, real) : null;
}
// płatności stałe, które się skończyły (np. spłacony kredyt), nie mogą zawyżać „zwykle”
// liczone na dzień „end”: rata spłacona w lipcu w czerwcu jeszcze obowiązywała
function endedIds(end = dataEnd()) {
  if (endedIds._for !== ENRICHED) { endedIds._for = ENRICHED; endedIds._v = {}; }
  return endedIds._v[end] ||= Fin.ended(ENRICHED.filter(t => t.amount < 0 && isSpend(t) && !t.virtual && t.currency === "PLN" && t.date <= end).map(t => ({ id: t.id, mkey: t.mkey, amount: -t.amount, date: t.date })), end);
}
function oneOffList() {
  if (oneOffList._for === ENRICHED) return oneOffList._v;
  const l = ENRICHED.filter(t => t.amount < 0 && isSpend(t) && !t.virtual && t.currency === "PLN" && !TAX.test(t.mkey) && !["bills", "subs", "insurance", "cash"].includes(t.cat)), ids = Fin.oneOffs(l.map(t => ({ id: t.id, cat: t.cat, mkey: t.mkey, amount: -t.amount })));
  oneOffList._for = ENRICHED;
  return oneOffList._v = l.filter(t => ids.has(t.id));
}

/* ---------- planowane zakupy ---------- */
const buysIn = (m, from = "") => Object.values(S.buys).filter(b => monthKey(b.date) === m && b.date >= from);
const buysLeft = m => Fin.sum(buysIn(m.cur, addDays(m.end, 1)).map(b => b.amt));
function openBuy(id) {
  const b = S.buys[id], today = isoDay(new Date());
  openSheet(b ? "Zmień planowany zakup" : "Planowany zakup", "Uwzględnię go w prognozie. Nic nie zostanie dopisane do wydatków.", `
    <div class="field"><span>Co</span><input class="inp" id="buName" maxlength="40" value="${esc(b?.name || "")}" placeholder="np. Opony, wakacje, laptop" style="width:62%"></div>
    <div class="field"><span>Kwota (zł)</span><input class="inp" id="buAmt" type="number" inputmode="decimal" min="1" value="${b?.amt ?? ""}" style="width:150px"></div>
    <div class="field"><span>Kiedy</span><input class="inp" id="buDate" type="date" min="${today}" value="${b?.date || addMonths(today, 1, 15)}"></div>
    <div style="height:10px"></div><button class="btn" data-p="buysave" data-a="${esc(id || "")}">Zapisz</button>${b ? `<button class="btn ghost" data-p="buydel" data-a="${esc(id)}" style="color:var(--red)">Usuń</button>` : ""}`);
}

/* ---------- prognoza kolejnych miesięcy ---------- */
function outlook(m, n = 12) {
  const cut = endedIds(), until = Fin.shiftMonth(m.cur, n), extra = {}; let inBase = 0;
  // opłaty rzadsze niż co miesiąc stawiamy w ich miesiącu i wyjmujemy ze średniej
  for (const b of upcoming(true)) {
    if (b.off || b.every === 1 || TAX.test(b.id)) continue;
    inBase += Fin.sum(b.pays.filter(t => m.months.includes(monthKey(t.date))).map(t => -t.amount)) / m.months.length;
    for (let d = b.next, i = 0; monthKey(d) <= until && i < 60; d = addMonths(d, b.every, b.day), i++) { if (monthKey(d) > m.cur) extra[monthKey(d)] = (extra[monthKey(d)] || 0) + b.amt; if (!b.every) break; }
  }
  // polisa zapłacona raz w ostatnim roku: zakładamy, że wróci za 12 miesięcy
  const known = new Set(upcoming(true).map(b => b.id.split("|")[0]));
  for (const t of m.list) if (t.cat === "insurance" && t.amount < 0 && !known.has(t.mkey)) {
    const mm = monthKey(t.date), next = Fin.shiftMonth(mm, 12); if (m.months.includes(mm)) inBase -= t.amount / m.months.length;
    if (next > m.cur && next <= until) extra[next] = (extra[next] || 0) - t.amount;
  }
  for (const b of Object.values(S.buys)) if (monthKey(b.date) > m.cur) extra[monthKey(b.date)] = (extra[monthKey(b.date)] || 0) + b.amt;
  const spend = Math.max(0, m.base - inBase), from = Fin.shiftMonth(m.cur, 1), full = new Set(fullMonthsBefore(m.cur, 24)), season = {};
  // sezon: ten sam miesiąc rok wcześniej dostaje 30% wagi, jeśli mamy go w całości
  const tot = mm => Fin.sum(m.list.filter(t => monthKey(t.date) === mm && !cut.has(t.id) && !["insurance"].includes(t.cat)).map(t => -t.amount));
  for (let i = 0; i < n; i++) { const mm = Fin.shiftMonth(from, i), ly = Fin.shiftMonth(mm, -12); if (full.has(ly)) season[mm] = .3 * (tot(ly) - spend); }
  const all = { ...extra }; for (const [k, v] of Object.entries(season)) all[k] = (all[k] || 0) + v;
  const rows = Fin.forecastMonths({ from, n, income: m.income, spend, extra: all }).map(r => ({ ...r, known: extra[r.m] || 0 }));
  const totals = m.months.map(mm => tot(mm));
  return { rows, inBase, total: Fin.sum(rows.map(r => r.saved)), band: Fin.band(totals, n), rel: Fin.reliability(totals), k: totals.length };
}
const monthSave = m => m.income - m.forecast - buysLeft(m);
// do końca okresu planu: odłożone + ten miesiąc + prognoza
function goalOutlook(m) {
  if (!S.plan) return null;
  const months = Fin.planMonths(S.plan), start = m.started ? S.plan.start : m.start, last = Fin.shiftMonth(start, months - 1), done = m.started ? Fin.sum(planDone(m).map(x => x.v)) : 0;
  const left = last < m.cur ? 0 : Fin.monthSpan(m.started ? m.cur : start, last), ahead = Fin.monthSpan(m.cur, last) - 1, o = ahead > 0 ? outlook(m, ahead) : { rows: [], total: 0, band: 0, rel: "low", k: m.months.length };
  const total = done + (m.started && last >= m.cur ? monthSave(m) : 0) + Fin.sum(o.rows.filter(r => r.m >= start).map(r => r.saved));
  return { ...o, start, last, done, left, total, goal: m.goal, miss: m.goal - total, required: Fin.required(m.goal, done, left) };
}
const REL = { low: ["niska", "Mam mało pełnych miesięcy albo wydatki mocno skaczą, więc traktuj to jako rząd wielkości."], mid: ["średnia", "Prognoza będzie dokładniejsza po pełnym roku danych."], high: ["dobra", "Mam ponad rok danych i równe miesiące."] };
const relLine = o => `<p class="tiptext dim">Wiarygodność: <b>${REL[o.rel][0]}</b>, liczę z ${o.k} ${o.k === 1 ? "pełnego miesiąca" : "pełnych miesięcy"}. ${REL[o.rel][1]}</p>`;

function forecastView() {
  const m = modelNow(); if (!m || m.few) return needData();
  const fixed = m.cats.filter(x => FIXEDCAT.includes(x.c)), flex = m.cats.filter(x => !FIXEDCAT.includes(x.c)), s = (l, k) => Fin.sum(l.map(x => x[k])), buys = buysLeft(m), save = monthSave(m), sf = safeToday(m);
  const got = Fin.sum(ENRICHED.filter(t => monthKey(t.date) === m.cur && ["inc_salary", "inc_invoice"].includes(t.cat)).map(t => t.amount)), rest = Math.max(0, m.income - got) - (m.forecast - m.spent) - buys;
  const o = outlook(m), g = goalOutlook(m), eoy = m.cur.slice(5) === "12" ? 0 : Fin.sum(o.rows.filter(r => r.m.slice(0, 4) === m.cur.slice(0, 4)).map(r => r.saved)), have = liquid(), known = bankTotal() !== null;
  const tr = (n, a, b, c, cl = "") => `<tr class="${cl}"><th scope="row">${n}</th><td>${a}</td><td>${b}</td><td>${c}</td></tr>`, f = v => fmtNum(v);
  return `${backBtn()}<div class="card"><h2>${mName(m.cur).replace(/^./, c => c.toUpperCase())}</h2>
    <table class="tbl"><thead><tr><th></th><th>już</th><th>do końca</th><th>razem</th></tr></thead><tbody>
    ${tr("Przychód na rękę", "", "", f(m.income))}${tr("Wydatki stałe", f(s(fixed, "now")), f(s(fixed, "proj") - s(fixed, "now")), f(s(fixed, "proj")))}${tr("Wydatki zmienne", f(s(flex, "now")), f(s(flex, "proj") - s(flex, "now")), f(s(flex, "proj")))}
    ${buys ? tr("Planowane zakupy", "", f(buys), f(buys)) : ""}${tr("Odłożysz", "", "", `<span class="${save < m.need ? "bad" : ""}">${f(save)}</span>`, "total")}</tbody></table>
    <p class="tiptext dim" style="margin-top:8px">„Już” to prawdziwe wydatki, „do końca” to prognoza.${m.guess ? " Przychód zgaduję z wpływów, ustaw go w planie." : ""}</p>
    ${S.plan && m.started ? `<div class="field"><span>Możesz jeszcze wydać w tym miesiącu</span><b class="num ${sf.room <= 0 ? "bad" : ""}">${money(Math.max(0, sf.room))}</b></div>` : ""}
    ${known ? `<div class="field"><span>Pieniądze na koniec miesiąca</span><b class="num">ok. ${money(have + rest)}</b></div>` : ""}</div>
  ${g ? `<div class="card"><h2>Cel: ${money(g.goal)} do końca ${mGen(g.last)}</h2><div class="limit" style="cursor:default"><span class="n">Prognoza</span><span class="a">ok. ${money(g.total)}</span><span class="track"><i class="${g.miss > 0 ? "bad" : ""}" style="width:${Math.max(0, Math.min(100, g.total / g.goal * 100)).toFixed(1)}%"></i></span></div>
    <p class="tiptext">${g.miss > 0 ? `Przy obecnych wydatkach zabraknie ok. <b>${money(g.miss)}</b>.` : `Przy obecnych wydatkach cel się domyka, z zapasem ok. ${money(-g.miss)}.`} ${g.left ? `Od teraz potrzeba <b>${money(g.required)}</b> miesięcznie.` : "Okres planu się skończył, ustaw nowy cel."}</p>
    ${g.miss > 0 ? `<div class="two"><button class="btn" data-p="page" data-v="sim">Sprawdź, co zmienić</button><button class="btn ghost" data-act="planEdit">Zmień cel</button></div>` : ""}</div>` : `<div class="card"><h2>Cel</h2><p class="tiptext dim">Ustaw cel, a porównam z nim prognozę.</p><button class="btn" data-act="planEdit">Ustaw cel</button></div>`}
  <div class="card"><h2>Następne 12 miesięcy</h2><div class="hero-num" style="font-size:32px;line-height:40px">ok. ${money(Math.round(o.total / 100) * 100)}</div>
    <p class="tiptext">Tyle odłożysz przy obecnym stylu życia. Najczęściej wynik mieści się między ${money(Math.round((o.total - o.band) / 1000) * 1000)} a ${money(Math.round((o.total + o.band) / 1000) * 1000)}.</p>${relLine(o)}
    ${known ? `${eoy || m.cur.slice(5) === "12" ? `<div class="field"><span>Pieniądze 31 grudnia</span><b class="num">ok. ${money(have + rest + eoy)}</b></div>` : ""}<div class="field"><span>Pieniądze za 12 miesięcy</span><b class="num">ok. ${money(have + rest + o.total)}</b></div>` : ""}
    <p class="tiptext dim" style="margin-top:8px">${lifestyle(m, o)}</p>
    <details class="split"><summary>Miesiąc po miesiącu</summary><table class="tbl"><thead><tr><th></th><th>wydatki</th><th>odłożysz</th><th>razem</th></tr></thead><tbody>${o.rows.map(r => tr(MON_SHORT[+r.m.slice(5, 7) - 1] + " " + r.m.slice(2, 4) + (r.known ? " *" : ""), f(r.spend), f(r.saved), f(r.cum))).join("")}</tbody></table><p class="mini-sub">* w tym miesiącu wypada opłata raz na kwartał lub rok albo planowany zakup</p></details></div>
  <div class="card"><h2>Planowane większe zakupy</h2>${Object.entries(S.buys).filter(([, b]) => b.date > m.end).sort((a, b) => a[1].date.localeCompare(b[1].date)).map(([id, b]) => `<button class="bill" data-p="buy" data-a="${esc(id)}"><span class="ico">${svg("box")}</span><span class="n">${esc(b.name)}</span><span class="a">${money(b.amt)}</span><span class="meta">${dayLabel(b.date)}</span></button>`).join("") || '<p class="tiptext dim">Dopisz wakacje, opony czy laptop, żeby prognoza o nich wiedziała.</p>'}
    <button class="btn ghost" data-p="buy" data-a="" style="margin-top:10px">${svg("plus")}Dodaj zakup</button></div>
  ${longCard(m, have)}`;
}
function lifestyle(m, o) {
  const left = m.income - m.base, c = spendChange(), inc = incomeChange();
  return `${left <= 0 ? "Wydajesz tyle, ile zarabiasz, albo więcej. Tego nie da się długo utrzymać." : left < m.income * .1 ? `Zostaje Ci ${pctTxt(left / m.income * 100)} przychodu. To mało na nieprzewidziane wydatki.` : `Zostaje Ci ok. ${pctTxt(left / m.income * 100)} przychodu, więc obecny styl życia jest do utrzymania.`}${c && inc ? ` W ostatnich 3 miesiącach wydatki zmieniły się o ${pctTxt(c.pct)}, a przychody o ${pctTxt(inc.pct)}.` : ""}`;
}
const seriesOf = (f, n = 6) => fullMonthsBefore(monthKey(dataEnd()), n).map(m => Fin.sum(ENRICHED.filter(t => t.currency === "PLN" && monthKey(t.date) === m && f(t)).map(t => Math.abs(t.amount) * (isSpend(t) ? -Math.sign(t.amount) : Math.sign(t.amount)))));
const spendChange = () => { const cut = endedIds(); return Fin.change(seriesOf(t => isSpend(t) && !TAX.test(t.mkey) && !cut.has(t.id))); };
const incomeChange = () => Fin.change(seriesOf(t => ["inc_salary", "inc_invoice"].includes(t.cat)));
const needData = () => `${backBtn()}<div class="empty">Potrzebuję co najmniej trzech pełnych miesięcy historii i znanego przychodu. Wczytaj starszy plik z banku albo ustaw przychód w planie.<button class="btn" data-act="planEdit" style="margin-top:14px">Ustaw przychód i cel</button></div>`;

/* wiele lat: założenia wpisuje użytkownik, zysk z inwestycji domyślnie 0 */
function longCard(m, have) {
  const L = ui.long ||= { years: 5, save: Math.max(0, Math.round((S.plan ? m.need : m.income - m.base) / 50) * 50), raise: 0, infl: 0, ret: 0, buy: 0, by: 1 };
  const inp = (k, n, step) => `<div class="field"><span>${n}</span><input class="inp" data-long="${k}" type="number" inputmode="decimal" step="${step}" value="${L[k]}" style="width:110px"></div>`;
  return `<div class="card"><h2>Za kilka lat</h2><div class="seg" id="loYears">${[2, 3, 5, 10].map(y => `<button data-p="years" data-v="${y}" aria-pressed="${L.years === y}">${y === 5 || y === 10 ? y + " lat" : y + " lata"}</button>`).join("")}</div>
    ${inp("save", "Odkładam miesięcznie (zł)", 50)}<div id="longOut">${longOut(m, have)}</div>
    <details class="split"><summary>Założenia: podwyżki, ceny, zysk, duży zakup</summary>${inp("raise", "Podwyżka co rok (%)", .5)}${inp("infl", "Wzrost cen co rok (%)", .5)}${inp("ret", "Zysk z inwestycji co rok (%)", .5)}${inp("buy", "Duży zakup (zł)", 1000)}${inp("by", "W którym roku", 1)}
    <p class="mini-sub" style="padding-bottom:10px">Zysk jest ustawiony na 0, bo nikt go nie gwarantuje. Wpisz własne założenie, jeśli chcesz zobaczyć wariant.</p></details></div>`;
}
function longOut(m, have) {
  const L = ui.long, r = Fin.longTerm({ start: have, income: m.income, spend: m.income - L.save, years: L.years, raise: L.raise, infl: L.infl, ret: L.ret, buys: L.buy > 0 ? [{ year: L.by, amount: L.buy }] : [] }), e = r[r.length - 1], max = Math.max(1, ...r.map(x => x.total));
  return `<div class="hero-num ${e.total < 0 ? "bad" : ""}" style="font-size:32px;line-height:40px">${money(Math.round(e.total))}</div><p class="tiptext">Razem z tym, co masz pod ręką dziś (${money(have)}).${L.infl > 0 ? ` W dzisiejszych cenach to ok. ${money(Math.round(e.real / 100) * 100)}.` : ""}</p>
    <div class="years">${r.map(x => `<span><b class="num">${Math.round(x.total / 1000)}</b><i style="height:${Math.max(2, x.total / max * 64).toFixed(0)}px"></i>rok ${x.y}</span>`).join("")}</div><p class="mini-sub">tys. zł na koniec roku; scenariusz, nie prognoza</p>`;
}

/* ---------- ocena kategorii ---------- */
const STATUS = { ok: ["W normie", "check", "good"], raised: ["Podwyższony", "chevR", "warn"], review: ["Warto przeanalizować", "question", "warn"], threat: ["Zagraża celowi", "flag", "bad"] };
const statusTag = s => `<span class="status ${STATUS[s][2]}">${svg(STATUS[s][1])}${STATUS[s][0]}</span>`;
// kategoria ze wspólnej puli „rzadsze zakupy” oceniana osobno
function catOf(m, c) {
  const x = m.cats.find(y => y.c === c); if (x) return x;
  const l = m.list.filter(t => t.cat0 === c && !endedIds().has(t.id)), v = m.months.map(mm => Math.max(0, Fin.sum(l.filter(t => monthKey(t.date) === mm).map(t => -t.amount)))), now = Math.max(0, Fin.sum(l.filter(t => monthKey(t.date) === m.cur).map(t => -t.amount))), base = Fin.mean(v);
  return { c, hist: v, base, best: Math.min(...v), can: S.keep[c] ? 0 : base * (FLEXI[c] ?? .4), now, proj: now + Fin.median(v) * m.left / m.len, keep: !!S.keep[c], target: null };
}
function judge(m, c) {
  const x = catOf(m, c), ones = oneOffList().filter(t => monthKey(t.date) === m.cur && (c === "rare" ? m.rare.includes(t.cat) : t.cat === c));
  return { ...x, ones, ...Fin.assess({ ...x, oneOff: Fin.sum(ones.map(t => -t.amount)) }, { income: m.income, need: m.need, saving: m.income - m.base }) };
}
// gdzie najłatwiej uciąć: realna kwota, z większą wagą dla wydatków, bez których da się obyć (FLEXI); „ważne” mają can = 0
const ease = x => x.can * (.5 + (FLEXI[x.c] ?? .4));
const bestCuts = m => m.cats.filter(x => x.can >= 30 && !["unknown", "cash"].includes(x.c)).sort((a, b) => ease(b) - ease(a));
function judgeText(m, c) {
  const x = judge(m, c), saving = m.income - m.base, n = planName(c), out = [];
  out.push(`Zwykle ${money(x.base)} miesięcznie, czyli ${pctTxt(x.share * 100)} przychodu.${x.now ? ` W tym miesiącu już ${money(x.now)}.` : ""}`);
  if (x.oneOff > 0) out.push(`Wyżej niż zwykle przez jednorazowy wydatek: ${x.ones.map(t => `${esc(t.merchant)} ${money(-t.amount)}`).slice(0, 2).join(", ")}. Nie traktuję tego jako nowej normy.`);
  if (x.up) out.push(`Idzie na ok. ${money(x.proj)}, o ${money(x.regular)} więcej niż zwykle, i to nie przez jeden zakup.`);
  if (m.guess) out.push("Ustaw cel, a ocenię, czy ten wydatek mu nie przeszkadza.");
  else if (!x.gap) out.push(`Stać Cię na to. Przy zwykłych wydatkach odkładasz ${money(saving)} miesięcznie, a cel wymaga ${money(m.need)}. Nie musisz tu ciąć.`);
  else {
    out.push(`Do celu brakuje ${money(x.gap)} miesięcznie.`);
    const alt = bestCuts(m).filter(y => y.c !== c && !(y.c === "rare" && m.rare.includes(c)))[0];
    if (x.keep) out.push("Oznaczyłeś to jako ważne, więc szukam oszczędności gdzie indziej.");
    else if (x.can < 30) out.push("Tu prawie nie ma z czego uciąć. Lepiej szukać gdzie indziej.");
    else if (x.can >= x.gap) out.push(`Mógłbyś zamknąć całą lukę tutaj, ale wygodniej rozłożyć ją na kilka kategorii.`);
    else out.push(`Realnie da się tu uciąć ok. ${money(x.can)}. To ${pctTxt(x.can / x.gap * 100)} luki.`);
    if (alt && ease(alt) > ease(x) * 1.1) out.push(`Łatwiej zacząć od: ${esc(planName(alt.c))}, tam jest ok. ${money(alt.can)} do ucięcia.`);
  }
  return { x, lines: out, steps: Fin.cutSteps(x.base).map(s => ({ s, year: s * 12, total: (saving + s) * 12 })), name: n };
}
function judgeCard(c) {
  const m = modelNow(); if (!m || m.few || c === "unknown" || c === "bank") return "";
  const { x, lines, steps } = judgeText(m, c); if (x.base < 20 && x.now < 20) return "";
  return `<div class="card"><div class="sec-h"><h2>Czy to dużo?</h2>${m.guess ? "" : statusTag(x.status)}</div>${lines.map((l, i) => `<p class="tiptext ${i ? "dim" : ""}">${l}</p>`).join("")}
    ${steps.length ? `<table class="tbl"><thead><tr><th>Wydając mniej o</th><th>w rok więcej o</th><th>odłożysz w rok</th></tr></thead><tbody>${steps.map(s => `<tr><th scope="row">${money(s.s)} mies.</th><td>${money(s.year)}</td><td>${money(Math.round(s.total / 100) * 100)}</td></tr>`).join("")}</tbody></table>` : ""}
    <div class="two"><button class="btn" data-p="sim1" data-v="${c}">Co jeśli?</button><button class="btn ghost" data-p="keep" data-v="${c}">${S.keep[c] ? "Można tu ciąć" : "Ważne, nie tnij"}</button></div></div>`;
}

/* ---------- „Co jeśli?” ---------- */
// scenariusz żyje tylko na ekranie, niczego nie zapisuje
// kategorie i kwoty są prawdziwe: średnia z n ostatnich pełnych miesięcy
const simReset = () => ({ set: {}, inc: 0, buy: 0, months: 12, n: ui.sim?.n || 3 });
const simModel = () => modelNow(ui.sim?.n || 3);
const simCats = m => m.cats.filter(x => x.base >= 5);
function simRun(m, over = {}) {
  const s = { ...ui.sim, ...over }, o = outlook(m);
  return Fin.scenario({ income: m.income, cats: m.cats, set: s.set, incomePct: s.inc, buy: s.buy, months: s.months, extra: (m.income - m.base) * 12 - o.total });
}
function simView() {
  ui.sim ||= simReset();
  const m = simModel(); if (!m || m.few) return needData();
  const n = ui.sim.n, k = m.months.length, l = simCats(m), big = l.filter((x, i) => i < 8 || x.base >= 50), small = l.slice(big.length);
  const row = x => { const v = Math.round(ui.sim.set[x.c] ?? x.base), hi = Math.max(...x.hist), step = x.base < 100 ? 5 : 10, max = Math.ceil(Math.max(x.base * 1.5, hi, v, x.base + 100) / 50) * 50; return `<div class="simrow"><label for="sim-${x.c}">${esc(planName(x.c))}<small>${Math.round(x.best) === Math.round(hi) ? "co miesiąc tyle samo" : `w miesiącu od ${fmtNum(x.best)} do ${money(hi)}`}</small></label><output id="simv-${x.c}">${simVal(m, x, v)}</output><input type="range" id="sim-${x.c}" data-sim="${x.c}" min="0" max="${max}" step="${step}" value="${v}"></div>`; };
  const lv = Fin.levels(m.cats), cmp = [["Tak jak teraz", lv.now], ["Umiarkowanie", lv.mid], ["Mocno", lv.max]].map(([n, set], i) => ({ n, i, r: simRun(m, { set, inc: 0, buy: 0, months: 12 }) }));
  return `${backBtn()}<div class="card simtop" id="simOut">${simOut(m)}</div>
  <div class="card"><h2>Trzy gotowe scenariusze</h2><table class="tbl"><thead><tr><th></th><th>miesięcznie</th><th>w rok</th>${m.need ? "<th>cel</th>" : ""}</tr></thead><tbody>${cmp.map(x => `<tr><th scope="row"><button class="link" data-p="simset" data-v="${x.i}">${x.n}</button></th><td>${fmtNum(x.r.monthly)}</td><td>${fmtNum(x.r.total)}</td>${m.need ? `<td>${pctTxt(x.r.total / (m.need * 12) * 100)}</td>` : ""}</tr>`).join("")}</tbody></table><p class="mini-sub" style="margin-top:8px">„Mocno” to tyle, ile realnie da się uciąć, sądząc po rodzaju wydatku i Twoich najtańszych miesiącach. „Umiarkowanie” to połowa. Stuknij nazwę, żeby ustawić suwaki.</p></div>
  <div class="card"><h2>Twoje wydatki</h2><p class="tiptext dim" style="margin:0 0 10px">Średnia miesięczna z okresu ${mName(m.months[0])} – ${mName(m.months[k - 1])}, razem ${money(m.base)}.${k < n ? ` Mam tylko ${k} ${plural(k, "pełny miesiąc", "pełne miesiące", "pełnych miesięcy")}.` : ""} Bez spłaconych rat, ZUS i podatków.</p>
    <div class="seg" style="margin-bottom:10px" role="group" aria-label="Z ilu miesięcy liczyć">${[[3, "3 miesiące"], [6, "6 miesięcy"], [12, "12 miesięcy"]].map(([v, t]) => `<button data-p="simn" data-v="${v}" aria-pressed="${n === v}">${t}</button>`).join("")}</div>
    ${big.map(row).join("")}${small.length ? `<details class="split"><summary>Drobne kategorie (${small.length})</summary>${small.map(row).join("")}</details>` : ""}</div>
  <div class="card"><h2>Inne zmiany</h2>
    <div class="field"><span>Przychód wyższy o (%)</span><input class="inp" data-simf="inc" type="number" inputmode="decimal" value="${ui.sim.inc || ""}" placeholder="0" style="width:110px"></div>
    <div class="field"><span>Jednorazowy zakup (zł)</span><input class="inp" data-simf="buy" type="number" inputmode="decimal" min="0" value="${ui.sim.buy || ""}" placeholder="0" style="width:110px"></div>
    <div class="field"><span>Zmiany trwają (miesięcy)</span><input class="inp" data-simf="months" type="number" inputmode="numeric" min="1" max="12" value="${ui.sim.months}" style="width:110px"></div>
    <div class="field"><span>Chcę odkładać więcej o (zł)</span><span style="display:flex;gap:8px"><input class="inp" id="simMore" type="number" inputmode="numeric" min="0" placeholder="500" style="width:86px"><button class="btn ghost" data-p="simmore" style="width:auto;min-height:40px;padding:8px 12px">Rozłóż</button></span></div>
    <button class="btn ghost" data-p="simreset" style="margin-top:8px">Zacznij od nowa</button></div>`;
}
const simVal = (m, x, v) => { const d = v - Math.round(x.base), a = ticket(m, x.c), k = a > 15 && d < 0 ? Math.round(-d / a) : 0; return `${money(v)}${Math.abs(d) >= 5 ? ` <span class="${d > 0 ? "bad" : "good"}">${signed(d)}</span>${k ? `<small>ok. ${k} ${plural(k, "płatność", "płatności", "płatności")} mniej</small>` : ""}` : ""}`; };
function simOut(m) {
  const r = simRun(m), goal = m.need * 12, ch = Math.abs(r.diffTotal) >= 1, end = liquid() + r.total;
  return `<div class="stats"><div><div class="k">Odłożysz miesięcznie</div><div class="v">${money(r.monthly)}</div></div><div><div class="k">W rok</div><div class="v ${goal && r.total < goal ? "bad" : ""}">${money(r.total)}</div></div></div>
    ${goal ? `<div class="limit" style="cursor:default;border:0;padding-bottom:4px"><span class="n">Cel ${money(goal)}</span><span class="a">${pctTxt(r.total / goal * 100)}</span><span class="track"><i style="width:${Math.max(0, Math.min(100, r.total / goal * 100)).toFixed(1)}%"></i></span></div>` : ""}
    <p class="tiptext dim" style="margin:6px 0 0">${ch ? `Wobec obecnego stylu życia: ${signed(r.diffMonth)} miesięcznie, ${signed(r.diffTotal)} w rok.` : "Przesuń suwak, żeby zobaczyć różnicę."}${bankTotal() !== null ? ` Pieniądze za rok: ok. ${money(Math.round(end / 100) * 100)}.` : ""}</p>`;
}

/* ---------- cele ---------- */
const GOALK = [["Poduszka finansowa", "shield"], ["Samochód", "car"], ["Mieszkanie", "home"], ["Inny cel", "flag"]];
function goalsView() {
  const m = modelNow(), ok = m && !m.few, pace = ok ? m.income - m.base : 0, planned = ok && S.plan ? Math.max(pace, m.income - m.planned) : pace, from = ok ? Fin.shiftMonth(m.cur, 1) : monthKey(isoDay(new Date()));
  const l = Fin.goalDates(S.goals, pace, from), p = Fin.goalDates(S.goals, planned, from), g = ok ? goalOutlook(m) : null;
  return `${backBtn()}${g ? `<div class="card"><h2>${money(g.goal)} do końca ${mGen(g.last)}</h2>${goalBar(g, m)}<button class="btn ghost" data-act="planEdit" style="margin-top:6px">Zmień kwotę lub termin</button></div>` : `<div class="card"><h2>Cel roczny</h2><p class="tiptext dim">Zacznij od tego, ile chcesz odłożyć w rok.</p><button class="btn" data-act="planEdit">Ustaw cel</button></div>`}
  <div class="card"><h2>Na co odkładasz</h2>${l.map((x, i) => `<button class="limit" data-p="goal" data-a="${i}"><span class="n">${esc(x.name)}</span><span class="a">${money(x.saved || 0)} z ${money(x.amount)}</span><span class="track"><i style="width:${x.pct.toFixed(1)}%"></i></span><span class="meta ${x.late ? "bad" : ""}">${pctTxt(x.pct)}${!x.left ? ", gotowe" : x.date ? `, przy obecnym tempie: ${mName(x.date)}${p[i].date && p[i].date < x.date ? `, z planem: ${mName(p[i].date)}` : ""}` : ", przy obecnym tempie nic nie odkładasz"}${x.late ? `. Termin ${mName(x.by)} wymaga ${money(x.need)} miesięcznie` : ""}</span></button>`).join("") || '<p class="tiptext dim">Dodaj poduszkę finansową, samochód albo inny większy zakup.</p>'}
    ${l.length > 1 ? '<p class="mini-sub" style="margin-top:8px">Pieniądze idą po kolei, od góry. Drugi cel rusza, gdy pierwszy jest gotowy.</p>' : ""}<button class="btn ghost" data-p="goal" data-a="" style="margin-top:10px">${svg("plus")}Dodaj cel</button></div>`;
}
function goalBar(g, m) {
  const now = g.done + (m.started && g.last >= m.cur ? Math.max(0, monthSave(m)) : 0), marks = [.25, .5, .75, 1].map(q => { let c = g.done + (m.started ? monthSave(m) : 0); if (c >= g.goal * q) return [q, m.cur]; for (const r of g.rows) if (r.m >= g.start) { c += r.saved; if (c >= g.goal * q) return [q, r.m]; } return [q, null]; });
  return `<div class="limit" style="cursor:default;border:0"><span class="n">${m.started ? "Odłożone, razem z tym miesiącem" : `Start ${shortDate(g.start + "-01")}`}</span><span class="a">${money(now)}</span><span class="track"><i style="width:${Math.max(0, Math.min(100, now / g.goal * 100)).toFixed(1)}%"></i></span></div>
    <p class="tiptext dim">Na koniec: ok. ${money(Math.round(g.total / 100) * 100)}. ${g.left ? `Potrzeba ${money(g.required)} miesięcznie.` : ""}</p>${marks.map(([q, d]) => `<div class="field slim"><span>${pctTxt(q * 100)}: ${money(g.goal * q)}</span><span class="num">${d ? mName(d) : "poza terminem"}</span></div>`).join("")}`;
}
function openGoal(i) {
  const g = i === "" ? null : S.goals[+i], m = modelNow(), cushion = m && !m.few ? Math.round((S.plan ? m.planned : m.base) * 3 / 1000) * 1000 : 15000;
  openSheet(g ? "Zmień cel" : "Nowy cel", "", `${g ? "" : `<div class="chips-wrap">${GOALK.map(([n, ic]) => `<button class="choice" data-p="goalkind" data-v="${n}" data-a="${n === "Poduszka finansowa" ? cushion : ""}">${svg(ic)}${n}</button>`).join("")}</div>`}
    <div class="field"><span>Nazwa</span><input class="inp" id="goName" maxlength="40" value="${esc(g?.name || "")}" placeholder="np. Samochód" style="width:62%"></div>
    <div class="field"><span>Kwota (zł)</span><input class="inp" id="goAmt" type="number" inputmode="numeric" min="1" value="${g?.amount ?? ""}" style="width:140px"></div>
    <div class="field"><span>Już odłożone (zł)</span><input class="inp" id="goSaved" type="number" inputmode="numeric" min="0" value="${g?.saved || ""}" placeholder="0" style="width:140px"></div>
    <div class="field"><span>Termin (niekonieczny)</span><input class="inp" id="goBy" type="month" value="${g?.by || ""}" style="width:160px"></div>
    <div style="height:10px"></div><button class="btn" data-p="goalsave" data-a="${i}">Zapisz</button>${g ? `${+i ? `<button class="btn ghost" data-p="goalup" data-a="${i}">Przesuń wyżej</button>` : ""}<button class="btn ghost" data-p="goaldel" data-a="${i}" style="color:var(--red)">Usuń cel</button>` : ""}`);
}

/* ---------- raport ---------- */
function reportData(n) {
  const end = dataEnd(), cur = monthKey(end), full = fullMonthsBefore(cur, 24), ms = full.slice(-n), prev = full.slice(-2 * n, -n), ones = new Set(oneOffList().map(t => t.id)), pln = ENRICHED.filter(t => t.currency === "PLN");
  const by = m => { const l = pln.filter(t => monthKey(t.date) === m); return { m, spend: spendOf(l), income: incomeOf(l) }; }, rows = ms.map(by), cats = l => { const o = {}; for (const t of pln) if (l.includes(monthKey(t.date)) && isSpend(t)) o[t.cat] = (o[t.cat] || 0) - t.amount; return o; };
  const a = cats(ms), b = cats(prev), inMs = pln.filter(t => ms.includes(monthKey(t.date)) && isSpend(t));
  return { ms, prev, rows, cats: Object.entries(a).filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]).map(([c, v]) => ({ c, v: v / ms.length, d: prev.length === n ? v / n - (b[c] || 0) / n : null })), one: Fin.sum(inMs.filter(t => ones.has(t.id)).map(t => -t.amount)), regular: Fin.sum(inMs.filter(t => ["bills", "subs", "insurance"].includes(t.cat)).map(t => -t.amount)), spend: Fin.sum(rows.map(r => r.spend)), income: Fin.sum(rows.map(r => r.income)), before: prev.length === n ? Fin.sum(prev.map(by).map(r => r.spend)) : null };
}
function reportView() {
  const n = ui.rep || 3, r = reportData(n); if (!r.rows.length) return `${backBtn()}<div class="empty">Raport pojawi się po pierwszym pełnym miesiącu.</div>`;
  const s = [...r.rows].sort((a, b) => a.spend - b.spend), net = r.income - r.spend, max = Math.max(1, ...r.rows.map(x => Math.max(x.spend, x.income)));
  return `${backBtn()}<div class="seg" style="margin-bottom:12px">${[[3, "3 miesiące"], [6, "6 miesięcy"], [12, "12 miesięcy"]].map(([k, t]) => `<button data-p="rep" data-v="${k}" aria-pressed="${n === k}">${t}</button>`).join("")}</div>
  <div class="card"><h2>${mName(r.ms[0])} – ${mName(r.ms[r.ms.length - 1])}</h2>${r.ms.length < n ? `<p class="tiptext dim">Mam ${r.ms.length} ${plural(r.ms.length, "pełny miesiąc", "pełne miesiące", "pełnych miesięcy")}.</p>` : ""}
    <div class="stats"><div><div class="k">Wpływy</div><div class="v">${money(r.income)}</div></div><div><div class="k">Wydatki</div><div class="v">${money(r.spend)}</div></div></div>
    <p class="tiptext" style="margin-top:10px">Oszczędności netto: <b class="num ${net < 0 ? "bad" : ""}">${money(net)}</b>, średnio ${money(net / r.ms.length)} miesięcznie.</p>
    ${r.before !== null ? `<p class="tiptext dim">Wydatki ${r.spend > r.before ? "wyższe" : "niższe"} o ${money(Math.abs(r.spend - r.before))} (${pctTxt(Math.abs(r.spend - r.before) / r.before * 100)}) niż w poprzednich ${n} miesiącach.</p>` : ""}</div>
  <div class="card"><h2>Miesiące</h2><table class="tbl"><thead><tr><th></th><th>wpływy</th><th>wydatki</th><th>zostało</th></tr></thead><tbody>${r.rows.map(x => `<tr><th scope="row"><button class="link" data-p="gomonth" data-v="${x.m}">${MON_SHORT[+x.m.slice(5, 7) - 1]} ${x.m.slice(2, 4)}</button></th><td>${fmtNum(x.income)}</td><td>${fmtNum(x.spend)}</td><td class="${x.income < x.spend ? "bad" : ""}">${fmtNum(x.income - x.spend)}</td></tr>`).join("")}</tbody></table>
    ${s.length > 1 ? `<p class="tiptext dim" style="margin-top:8px">Najtańszy: ${mName(s[0].m)} (${money(s[0].spend)}). Najdroższy: ${mName(s[s.length - 1].m)} (${money(s[s.length - 1].spend)}).</p>` : ""}</div>
  <div class="card"><h2>Kategorie, średnio miesięcznie</h2>${r.cats.slice(0, 8).map(x => `<div class="field slim"><span>${esc(CATS[x.c].name)}</span><span class="num">${money(x.v)}${x.d !== null && Math.abs(x.d) >= 10 ? ` <span class="${x.d > 0 ? "bad" : "good"}">${signed(x.d)}</span>` : ""}</span></div>`).join("")}</div>
  <div class="card"><h2>Rodzaje wydatków</h2><div class="field slim"><span>Stałe: rachunki, subskrypcje, ubezpieczenia</span><span class="num">${money(r.regular)}</span></div><div class="field slim"><span>Jednorazowe, większe</span><span class="num">${money(r.one)}</span></div><div class="field slim"><span>Codzienne i pozostałe</span><span class="num">${money(r.spend - r.regular - r.one)}</span></div></div>`;
}

/* ---------- podpowiedzi asystenta (dokładane do tips()) ---------- */
function plannerTips() {
  const out = moneyTips(), m = modelNow(); if (!m || m.few) return out;
  const g = goalOutlook(m), best = bestCuts(m).slice(0, 3);
  if (g && g.left && g.miss > 500 && best.length) out.push({ id: "goal", cat: "cash", icon: "flag", rank: 1e6, title: "Do celu zabraknie", val: `ok. ${money(Math.round(g.miss / 100) * 100)}`, sub: `Największy potencjał: ${best.map(x => planName(x.c).toLowerCase()).join(", ")}`,
    why: [`Przy obecnych wydatkach do końca ${mGen(g.last)} odłożysz ok. ${money(Math.round(g.total / 100) * 100)} z ${money(g.goal)}.`, ...best.map(x => `${esc(planName(x.c))}: zwykle ${money(x.base)}, realnie do ucięcia ${money(x.can)} miesięcznie, czyli ${money(x.can * 12)} w rok.`)], todo: `Nie musisz ograniczać wszystkiego. Te ${best.length === 1 ? "kategoria daje" : "kategorie dają"} razem do ${money(Fin.sum(best.map(x => x.can)))} miesięcznie. Sprawdź suwakami, na co się zgadzasz.`, page: "sim" });
  for (const t of oneOffList().filter(t => monthKey(t.date) === m.cur).slice(0, 1)) out.push({ id: "one:" + t.id, cat: t.cat, goCat: t.cat, rank: 2, title: `Jednorazowy wydatek: ${esc(t.merchant)}`, val: money(-t.amount), sub: "Nie traktuję go jako nowej normy", why: [`To co najmniej 4 razy więcej niż typowa płatność w kategorii ${esc(CATS[t.cat].name)}, a w tym miejscu płacisz rzadko.`], todo: "Nic nie musisz robić. Jeśli taki koszt wraca co roku, dopisz go w Prognozie jako planowany zakup, żeby nie zaskoczył." });
  const c = spendChange(), i = incomeChange();
  if (c && i && c.pct > 8 && c.pct > i.pct + 5) out.push({ id: "growth:" + m.cur, cat: "other", icon: "chart", rank: c.diff, title: "Wydatki rosną szybciej niż przychody", val: signed(c.diff), sub: `wydatki ${pctTxt(c.pct)}, przychody ${pctTxt(i.pct)}`, why: [`Średnia z 3 ostatnich pełnych miesięcy: ${money(c.now)}. Z 3 wcześniejszych: ${money(c.before)}.`], todo: "Zajrzyj do raportu, które kategorie urosły najbardziej.", page: "report" });
  const w = walletNow(), last = S.cash.counted || S.cash.since;
  if (w >= 300 && daysBetween(last, isoDay(new Date())) > 15) out.push({ id: "cash:" + monthKey(last), cat: "cash", rank: 3, title: "Przelicz gotówkę", val: money(w), sub: "Tyle powinno być w portfelu", why: [`Od ${shortDate(last)} nikt nie sprawdził, czy w portfelu jest tyle, ile wynika z wpisów.`], todo: "Policz pieniądze i wpisz kwotę. Jeśli czegoś brakuje, dopiszę różnicę jako wydatek bez opisu.", page: "cash" });
  return out;
}

/* ---------- wejścia na przeglądzie ---------- */
const PAGES = { plan: () => planView(), forecast: forecastView, sim: simView, goals: goalsView, wealth: wealthView, cash: cashView, report: reportView, trash: trashView };
// trzy kwoty na pulpicie: konto, oszczędności i gotówka. Konto firmowe osobno, żeby pieniądze na podatek nie wyglądały na wolne
function moneyParts() {
  const l = bankAccounts(), sum = x => x.length ? Fin.r2(Fin.sum(x.map(a => a.amount))) : null, isSave = a => saveAcc(a.name), save = l.filter(isSave), other = assetSum(["save"]) + okiSum("save");
  return { acc: sum(l.filter(a => a.type !== "business" && !isSave(a))), save: save.length || other ? Fin.r2((sum(save) || 0) + other) : null, biz: sum(l.filter(a => a.type === "business")), cash: walletNow() };
}
function moneyStrip() {
  const m = moneyParts(), row = (attr, n, v, sub = "") => `<button class="payrow" ${attr}><span>${n}${sub ? `<span class="mini-sub" style="display:block">${sub}</span>` : ""}</span><span class="num ${v < 0 ? "bad" : ""}" style="font-weight:600">${v === null ? "podaj stan" : money(v)}</span></button>`, all = 'data-p="page" data-v="wealth"';
  return `<section class="sec money3">${row(m.acc === null ? 'data-p="bal" data-a="Konto"' : all, "Konto", m.acc)}${row(m.save === null ? 'data-p="asset" data-a=""' : all, "Oszczędności", m.save)}${row('data-p="page" data-v="cash"', "Gotówka", m.cash)}${m.biz === null ? "" : row(all, "Konto firmowe", m.biz, bizReserve() >= 1 ? `w tym ${money(bizReserve())} na ZUS i podatki` : "")}</section>`;
}
const TOOLS = () => [["year", "coins", "Plan roku"], ...(WIT ? [["split", "swap", "Podział"]] : []), ["wait", "pause", "Poczekaj"], ["forecast", "chart", "Prognoza"], ["sim", "sliders", "Co jeśli?"], ["goals", "flag", "Cele"], ["invest", "eye", "Rynek"], ["cash", "cash", "Gotówka"], ["report", "doc", "Raport"], ["receipts", "basket", "Paragony"], ["games", "tennis", "Gry"], ["drives", "car", "Trasy"], ["presets", "sliders", "Budżety"], ["dates", "bell", "Terminy"], ...(smokeInfo() ? [["smoke", "nosmoke", "Nie palę"]] : []), ["oki", "sprout", "OKI"], ...(hasBiz() ? [["biz", "briefcase", "Firma"]] : [])];
function planMenu() { const l = TOOLS().filter(([v]) => !S.ui.hide["t:" + v]); return l.length ? `<div class="menu">${l.map(([v, i, n]) => `<button data-p="page" data-v="${v}">${svg(i)}${n}</button>`).join("")}</div>` : ""; }
function openPage(v) {
  if (v === "budget") { if ($("#sheet").classList.contains("open")) closeSheet(); setDesk("budget"); return; }
  // z otwartego okienka: ekran zajmuje jego miejsce w historii, żeby „wstecz” nie miał pustego kroku
  if ($("#sheet").classList.contains("open")) { closeSheetNow(); history.replaceState({ layer: "page" }, ""); } else pushLayer("page");
  (ui.stack ||= []).push(ui.page); ui.page = v; render(true); scrollTo(0, 0); }

/* ---------- zdarzenia tych ekranów ---------- */
const numOf = id => parseFloat(String($(id).value).replace(",", "."));
const done = msg => { save(); closeSheet(); render(); if (msg) toast(msg); };
const ACT = {
  page: d => openPage(d.v),
  press: (d, el) => el.parentNode.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === el))),
  count: () => openCount(), addcash: () => { openAdd(); QA.pay = "cash"; updateQa(); }, addmove: () => { openAdd(); QA.kind = "move"; updateQa(); },
  countsave: () => { const v = numOf("#cashAmt"); if (!(v >= 0)) { toast("Wpisz kwotę z portfela"); return; } const id = countCash(v); done(); toast(id ? "Stan gotówki wyrównany" : "Zgadza się co do grosza", id ? () => { trashTx(id); render(); } : null); },
  bal: d => openBalance(d.a),
  balsave: d => { const v = numOf("#balAmt"); if (!Number.isFinite(v)) { toast("Wpisz kwotę"); return; } S.bal[d.a] = { date: isoDay(new Date()), amount: Fin.r2(v), at: Date.now(), user: true }; done("Stan konta zapisany"); },
  asset: d => openAsset(d.a),
  assetsave: d => { const name = $("#asName").value.trim(), v = numOf("#asAmt"); if (!name || !(v >= 0)) { toast("Podaj nazwę i kwotę"); return; } S.assets[d.a || "a" + Date.now().toString(36)] = { name, amount: Fin.r2(v), kind: $("#asKind [aria-pressed=true]").dataset.v, date: isoDay(new Date()) }; done("Zapisane"); },
  assetdel: d => { const x = S.assets[d.a]; delete S.assets[d.a]; done(); toast("Usunięte", () => { S.assets[d.a] = x; save(); render(); }); },
  selstart: () => selStart(), selend: () => popLayer(), selrow: d => selToggle(d.a), seldel: () => { trashMany([...ui.sel]); popLayer(); },
  untrash: d => { restoreTx(d.a); render(); toast("Wpis przywrócony"); },
  join: d => { joinManual(d.a, d.b); render(); toast("Zostaje wpis z banku", () => { restoreTx(d.a); render(); }); },
  notjoin: d => { S.txns[d.a].noMerge = 1; save(); render(); }, okanom: d => { (S.okAnom ||= {})[d.a] = 1; save(); render(); },
  filteropen: () => openFilter(),
  filter: () => { ui.f = { cat: $("#fCat").value, pay: $("#fPay [aria-pressed=true]").dataset.v }; let a = $("#fFrom").value, b = $("#fTo").value; if (a && b) { if (a > b) [a, b] = [b, a]; if (!(ui.month && a === ui.month + "-01" && b === ui.month + "-" + daysIn(ui.month))) { ui.month = null; ui.range = { from: a, to: b }; } } ui.day = null; closeSheet(); render(); },
  filteroff: () => { ui.f = {}; if (ui.range) { ui.range = null; ui.month = monthKey(lastDate()); } closeSheet(); render(); },
  buy: d => openBuy(d.a),
  buysave: d => { const name = $("#buName").value.trim(), amt = numOf("#buAmt"), date = $("#buDate").value; if (!name || !(amt > 0) || !date) { toast("Podaj nazwę, kwotę i datę"); return; } S.buys[d.a || "b" + Date.now().toString(36)] = { name, amt: Fin.r2(amt), date }; done("Uwzględnione w prognozie"); },
  buydel: d => { const x = S.buys[d.a]; delete S.buys[d.a]; done(); toast("Usunięte", () => { S.buys[d.a] = x; save(); render(); }); },
  years: d => { ui.long.years = +d.v; render(); },
  keep: d => { if (S.keep[d.v]) delete S.keep[d.v]; else S.keep[d.v] = 1; save(); render(); toast(S.keep[d.v] ? "Nie będę tu szukać oszczędności" : "Znów szukam tu oszczędności"); },
  sim1: d => { ui.sim = simReset(); openPage("sim"); const el = $("#sim-" + d.v); if (el?.scrollIntoView) { const h = el.closest("details"); if (h) h.open = true; el.closest(".simrow").scrollIntoView({ block: "center" }); } },
  simn: d => { ui.sim.n = +d.v; render(); },
  simset: d => { const m = simModel(), lv = Fin.levels(m.cats); ui.sim = { ...simReset(), set: [lv.now, lv.mid, lv.max][+d.v] }; render(); scrollTo(0, 0); },
  simmore: () => { const m = simModel(), v = numOf("#simMore"), pool = Fin.sum(m.cats.map(x => x.can)); if (!(v > 0)) { toast("Wpisz kwotę"); return; } const k = Math.min(1, v / Math.max(1, pool)); ui.sim.set = Object.fromEntries(m.cats.map(x => [x.c, x.base - x.can * k])); render(); scrollTo(0, 0); toast(v > pool ? `Realnie da się uciąć ${money(pool)}, tyle ustawiłem` : "Rozłożone na kategorie"); },
  simreset: () => { ui.sim = simReset(); render(); scrollTo(0, 0); },
  goal: d => openGoal(d.a), goalkind: d => { $("#goName").value = d.v === "Inny cel" ? "" : d.v; if (d.a) $("#goAmt").value = d.a; $(d.a ? "#goSaved" : "#goAmt").focus(); },
  goalsave: d => { const name = $("#goName").value.trim(), amount = numOf("#goAmt"), saved = numOf("#goSaved") || 0, by = $("#goBy").value; if (!name || !(amount > 0) || saved < 0) { toast("Podaj nazwę i kwotę"); return; } const g = { name, amount, saved, by: MONTH_ONLY.test(by) ? by : "" }; if (d.a === "") S.goals.push(g); else S.goals[+d.a] = g; done("Cel zapisany"); },
  goaldel: d => { const g = S.goals.splice(+d.a, 1)[0]; done(); toast("Cel usunięty", () => { S.goals.splice(+d.a, 0, g); save(); render(); }); },
  goalup: d => { const i = +d.a; [S.goals[i - 1], S.goals[i]] = [S.goals[i], S.goals[i - 1]]; done(); },
  rep: d => { ui.rep = +d.v; render(); }, gomonth: d => { ui.page = false; ui.stack = []; ui.month = d.v; ui.range = null; render(); scrollTo(0, 0); },
  pay: (d, el) => { const e = editTx(d.a, { pay: d.v }); if (e) { toast(e); return; } render._dirty = true; ACT.press(d, el); const w = walletNow(); toast(d.v === "cash" && w < 0 ? `W portfelu brakuje ${money(-w, true)}. Przelicz gotówkę albo wybierz konto.` : "Zmienione"); },
  qapay: d => { QA.pay = d.v; updateQa(); }, qadir: d => { QA.dir = d.v; updateQa(); },
  unedit: d => { delete S.edits[d.a]; save(); render(); openTx(d.a); toast("Przywrócone dane z banku"); },
};
document.addEventListener("click", e => { const el = e.target.closest("[data-p]"); if (el && ACT[el.dataset.p]) ACT[el.dataset.p](el.dataset, el); });
document.addEventListener("input", e => {
  const d = e.target.dataset || {}, m = d.sim || d.simf ? simModel() : d.long ? modelNow() : null;
  if (d.sim) { const x = m.cats.find(y => y.c === d.sim), v = +e.target.value; if (Math.abs(v - x.base) < +e.target.step) delete ui.sim.set[d.sim]; else ui.sim.set[d.sim] = v; $("#simv-" + d.sim).innerHTML = simVal(m, x, v); $("#simOut").innerHTML = simOut(m); }
  else if (d.simf) { const v = parseFloat(e.target.value) || 0; ui.sim[d.simf] = d.simf === "months" ? Math.min(12, Math.max(1, Math.round(v) || 12)) : d.simf === "buy" ? Math.max(0, v) : Math.max(-100, v); $("#simOut").innerHTML = simOut(m); }
  else if (d.long) { ui.long[d.long] = d.long === "by" ? Math.max(1, Math.round(+e.target.value) || 1) : parseFloat(e.target.value) || 0; $("#longOut").innerHTML = longOut(m, liquid()); }
  else if (e.target.id === "cashAmt") { const v = parseFloat(e.target.value), x = v - walletNow(); $("#cashOut").textContent = !(v >= 0) ? "Wpisz kwotę z portfela, a wyrównam różnicę." : Math.abs(x) < .01 ? "Zgadza się." : x < 0 ? `Brakuje ${money(-x, true)}. Dopiszę to jako wydatek „Gotówka bez opisu”. Potem możesz zmienić kategorię.` : `Jest o ${money(x, true)} więcej. Dopiszę korektę, nie zarobek.`; }
});
