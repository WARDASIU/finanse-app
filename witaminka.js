/* Wersja „Witaminka”: osobne dane, własne kategorie i budżet miesiąca jako tabela Budżet / Faktyczne / Różnica.
   Wybór wersji: localStorage "fh.ver" ("w" albo brak). Każda wersja ma swoje klucze danych (patrz KEY w app.js), więc przełączanie niczego nie miesza.
   S.wgrp = { kategoria: grupa } dla kategorii dodanych z tabeli; grupy: m = co miesiąc, o = okazje (kwota tylko na dany miesiąc), n = nieplanowane */
const VERKEY = "fh.ver", WIT = (() => { try { return localStorage.getItem(VERKEY) === "w"; } catch { return false; } })(), KSUF = WIT ? ".w" : "";
const WGRP = { m: "Co miesiąc", o: "Okazje i jednorazowe", n: "Nieplanowane" }, WHIDE = { "t:invest": 1, "t:oki": 1, "t:games": 1 }; // na start ukryte, włącza się w Wygląd i pulpity
const WICON = {
  cig: '<path d="M3 15h13v3H3zM19 15v3M21 15v3M17 11c0-2 2-2 2-4M20.5 11c0-1 .5-1 .5-3"/>',
  pump: '<path d="M8 10h8v11H8zM10 10V7h4v3M12 7V4h4"/>',
  polish: '<path d="M10 3h4v7h-4zM8 10h8l1 9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/>',
  bus: '<rect x="5" y="4" width="14" height="14" rx="2"/><path d="M5 12h14M8 18v2M16 18v2M8.5 15h.01M15.5 15h.01"/>',
  envelope: '<rect x="3" y="6" width="18" height="13" rx="1.5"/><path d="M3.5 7.5L12 13l8.5-5.5"/>',
  gem: '<circle cx="12" cy="15" r="6"/><path d="M9 3h6l2 3-5 3-5-3z"/>',
  rings: '<circle cx="9" cy="13" r="5.5"/><circle cx="15" cy="13" r="5.5"/>',
  brush: '<path d="M14 4l6 6-7 4-3-3zM10 11l3 3-5 6c-2 1-4 0-4-1s2-1 2-3z"/>',
};
const WCATS = {
  groceries: { name: "Jedzenie", icon: "basket", grp: "m" }, cigs: { name: "Papierosy", icon: "cig", grp: "m" }, cosm: { name: "Chemia/Kosmetyki", icon: "pump", grp: "m" },
  eatout: { name: "Wyjścia ze znajomymi", icon: "fork", grp: "m" }, rent: { name: "Czynsz", icon: "home", grp: "m" }, nails: { name: "Paznokcie", icon: "polish", grp: "m" },
  transport: { name: "Transport", icon: "bus", grp: "m" }, sport: { name: "Treningi", icon: "run", grp: "m" },
  envelope: { name: "Koperta na wesele", icon: "envelope", grp: "o" }, jewel: { name: "Biżuteria", icon: "gem", grp: "o" }, tailor: { name: "Krawiec", icon: "scissors", grp: "o" },
  ringi: { name: "Ringi", icon: "rings", grp: "o" }, makeup: { name: "Makijaż i fryzura na wesele", icon: "brush", grp: "o" }, thesis: { name: "Wydruk pracy magisterskiej", icon: "book", grp: "o" },
  health: { name: "Leki", icon: "pill", grp: "n" }, gifts: { name: "Prezent", icon: "gift", grp: "n" }, parents: { name: "Rodzice", icon: "people", grp: "n" }, clothes: { name: "Odzież", icon: "shirt", grp: "n" },
};
const WINC = { inc_salary: { name: "Wynagrodzenie", icon: "briefcase", income: true }, inc_side: { name: "Praca dorywcza", icon: "wrench", income: true }, inc_other: { name: "Inne wpływy", icon: "plus", income: true } };
// kategorie z wersji „Paweł”, których tu nie ma na liście: dokąd idą ich wpisy (można je przywrócić w Ustawienia → Kategorie)
const WGONE = { fuel: "transport", car: "transport", tennis: "sport", fun: "eatout", home: "cosm", bills: "other", subs: "other", shopping: "other", people: "other", insurance: "other", bank: "other", loan: "other", inc_invoice: "inc_side", inc_gift: "inc_other" };
// słowa z tytułów przelewów i szybkiego dodawania; mają pierwszeństwo przed wspólnymi regułami
const WWORDS = [
  [/CZYNSZ|WYNAJEM/, "rent"], [/PAPIEROS|E-?PAPIEROS|SZLUG|FAJKI|LIQUID|TYTON|TRAFIKA|\bIQOS|\bVAPE/, "cigs"], [/PAZNOK|PAZNOKC|MANICUR|PEDICUR|HYBRYD/, "nails"],
  [/KOPERT/, "envelope"], [/BIZUTER|KOLCZYK|NASZYJNIK|BRANSOLET|APART\b|PANDORA|YES BIZ/, "jewel"], [/KRAWC|KRAWIEC/, "tailor"], [/\bRINGI/, "ringi"], [/MAKIJAZ|FRYZUR|FRYZJER/, "makeup"], [/WYDRUK|MAGISTER|OPRAWA PRACY/, "thesis"],
  [/BILET MIES|AUTOBUS|TRAMWAJ|POCIAG|\bPKP\b|\bPKS\b|\bMPK\b|\bZTM\b|TAXI|TAKSOW|TRANSPORT|JAKDOJADE|\bUBER(?!.{0,2}EATS)|\bBOLT(?!.{0,2}FOOD)|KOLEJE|FLIXBUS/, "transport"],
  [/KOSMETYK|\bCHEMIA|DROGERI|SZAMPON/, "cosm"], [/\bLEKI\b/, "health"], [/ODZIEZ/, "clothes"], [/TRENING|SILOWN|KARNET/, "sport"],
];
const WQUICK = [...WWORDS, [/JEDZENI/, "groceries"], [/RODZIC|\bMAMY\b|\bMAMIE\b|\bTATY\b|\bTACIE\b/, "parents"], [/ZNAJOM|PIWO|IMPREZ/, "eatout"], [/DORYWCZ|KORKI|KOREPETYC/, "inc_side"]];
function witState() {
  const start = "2026-01", env = Object.fromEntries(Object.keys(WCATS).map(c => [c, 0]));
  return { who: "w", goneCats: { ...WGONE }, wgrp: {}, bud: { start, v: [{ from: start, income: 0, save: 0, reserve: 0, slack: 0, buffer: 0, cut: {}, env }], mv: {}, carry: {}, seen: {} } };
}
if (WIT) {
  Object.assign(UI0, { theme: "sliwka", start: "budget", last: "budget", alert: 0, push: 0, wv: 1, hide: { tips: 1, savings: 1, ...WHIDE } });
  delete SECS.tennis;
  SECS.year = "Mój cel i plan roku";
}
// starsza Witaminka miała skróty zawsze ukryte: raz je odsłaniamy, resztę układu zostawiamy
function witUi(u) { if (u && !u.wv) { u.hide = { ...u.hide, ...WHIDE }; delete u.hide.menu; u.wv = 1; } return u; }
// cel i skróty na pulpicie Budżet i na pustym przeglądzie, żeby były pod ręką także bez wpisów
const witMenu = () => { const m = S.ui.hide.menu ? "" : planMenu(); return `<section class="sec"><div class="sec-h"><h2>Ekrany</h2><button class="link" data-p="page" data-v="looks">Dostosuj</button></div>${m || '<p class="mini-sub">Wszystkie skróty są ukryte.</p>'}</section>`; };
const witGoal = () => S.ui.hide.year ? "" : yearStrip();
function witStrip() { const d = witData(budNow()); return `<button class="moneystrip" data-p="desk" data-v="budget"><span><span class="k">${d.plan ? d.diff < 0 ? "Ponad budżet" : "W budżecie zostało" : "Budżet"}</span><span class="v ${d.plan && d.diff < 0 ? "bad" : ""}">${d.plan ? money(Math.abs(d.diff)) : "Wpisz kwoty"}</span></span><span></span>${svg("chevR")}</button>`; }
// kategorie i reguły: woła app.js, zanim cokolwiek policzy
function witCats(base) {
  const o = {}; Object.assign(ICON, WICON); Object.assign(o, WCATS);
  for (const [k, c] of Object.entries(base)) if (!c.income && !o[k]) o[k] = c;
  Object.assign(o, WINC); for (const [k, c] of Object.entries(base)) if (!o[k]) o[k] = c;
  return o;
}

/* ---------- tabela budżetu ---------- */
const wgrp = c => S.wgrp?.[c] || BASE_CATS[c]?.grp || (FIXENV.includes(c) ? "m" : "n");
const wnum = v => { v = Fin.r2(v) || 0; return fmtNum(v, v % 1 !== 0).replace("-", "−"); };
function witData(mo = budMonth()) {
  const b = Fin.budgetAt(S.bud, mo) || { env: {} }, sums = {}, inc = {};
  for (const t of budList(mo)) sums[t.cat] = (sums[t.cat] || 0) - t.amount;
  for (const t of ENRICHED) if (t.currency === "PLN" && monthKey(t.date) === mo && CATS[t.cat]?.income) inc[t.cat] = (inc[t.cat] || 0) + t.amount;
  const rows = SPEND_CATS.map(c => { const plan = Fin.r2(b.env[c] || 0), real = Fin.r2(sums[c] || 0); return { c, g: wgrp(c), plan, real, diff: Fin.r2(plan - real) }; }).filter(x => !["other", "cash", "unknown"].includes(x.c) || x.plan || x.real);
  const incs = Object.keys(CATS).filter(c => CATS[c].income).map(c => ({ c, v: Fin.r2(inc[c] || 0) })).filter(x => x.v || x.c !== "inc_other");
  const s = k => Fin.r2(Fin.sum(rows.map(x => x[k])));
  return { mo, rows, incs, income: Fin.r2(Fin.sum(incs.map(x => x.v))), plan: s("plan"), real: s("real"), diff: s("diff") };
}
function witDesk() {
  const d = witData(), rest = Fin.r2(d.income - d.real), cell = (id, v, bad) => `<td data-cell="${id}" class="${bad ? "bad" : ""}">${wnum(v)}</td>`;
  const row = x => `<tr class="g-${x.g}"><th scope="row"><button data-p="${x.c === "unknown" ? "witinbox" : "env"}" data-v="${x.c}">${esc(CATS[x.c].name).replace("/", "/<wbr>")}</button></th><td>${x.c === "unknown" ? "" : `<input class="inp" data-wit="${x.c}" type="number" inputmode="decimal" step="any" min="0" value="${x.plan || ""}" placeholder="0" aria-label="Budżet: ${esc(CATS[x.c].name)}">`}</td>${cell("r-" + x.c, x.real)}${cell("d-" + x.c, x.diff, x.diff < 0)}</tr>`;
  const group = g => { const l = d.rows.filter(x => x.g === g); return `<tr class="gh g-${g}"><th scope="colgroup" colspan="4">${WGRP[g]}</th></tr>${l.map(row).join("")}<tr class="ga"><td colspan="4"><button class="link" data-newcat="wit" data-id="${g}">${svg("plus")}Dodaj kategorię</button></td></tr>`; };
  return `<section class="sec hero">${guilloche()}<div class="lbl" style="position:relative">Przychody minus wydatki, ${MONTHS[+d.mo.slice(5, 7) - 1]}</div><div class="big ${rest < 0 ? "bad" : ""}">${fmtNum(rest).replace("-", "−")}<small>zł</small></div>
    <div class="incline"><span>Budżet <b data-cell="plan2">${wnum(d.plan)}</b></span><span>Wydane <b>${wnum(d.real)}</b></span></div></section>
  ${witGoal()}
  <section class="sec"><div class="sec-h"><h2>Przychody</h2><button class="link" data-p="witinc" data-v="inc_salary">Dodaj wpływ</button></div>
    ${d.incs.map(x => `<button class="payrow" data-p="witinc" data-v="${x.c}" aria-label="Dodaj: ${esc(CATS[x.c].name)}"><span>${esc(CATS[x.c].name)}</span><span class="num">${wnum(x.v)} zł</span></button>`).join("")}${slim("<b>Łącznie</b>", `<b>${wnum(d.income)} zł</b>`)}</section>
  <section class="sec"><div class="sec-h"><h2>Podsumowanie wg kategorii</h2></div><p class="mini-sub" style="margin:0 0 8px">Wpisz budżet w pierwszej kolumnie. Stuknij nazwę, żeby zobaczyć płatności.</p>
    <table class="tbl wit"><thead><tr><th>Kategoria</th><th>Budżet</th><th>Faktyczne</th><th>Różnica</th></tr></thead><tbody>${Object.keys(WGRP).map(group).join("")}
    <tr class="total"><th scope="row">Łącznie</th>${cell("plan", d.plan)}${cell("real", d.real)}${cell("diff", d.diff, d.diff < 0)}</tr></tbody></table>
    <p class="mini-sub">Kwoty „${WGRP.m}” przechodzą na kolejne miesiące. Pozostałe dotyczą tylko tego miesiąca.</p>
    <button class="btn ghost" data-p="page" data-v="catman">Usuń kategorie albo przywróć</button></section>
  ${witMenu()}
  ${ENRICHED.length ? "" : `<div class="card"><h2>Skąd wziąć wydatki</h2><p class="tiptext">Wpisuj je przyciskiem + albo wczytaj historię z ING.</p><button class="btn ghost" data-act="import">Wczytaj plik z ING</button></div>`}`;
}
// kwota na stałe (co miesiąc) zmienia budżet od tego miesiąca; jednorazowa i w minionym miesiącu działa tylko w nim
function witSet(c, v, mo = budMonth()) {
  S.bud = structuredClone(S.bud); const B = S.bud, one = x => x.f === "free" && x.t === c || x.t === "free" && x.f === c;
  B.mv[mo] = (B.mv[mo] || []).filter(x => !one(x));
  if (wgrp(c) !== "m" || mo < calMonth()) { const a = Fin.r2(v - (Fin.budgetAt(B, mo).env[c] || 0)); if (a) B.mv[mo].push(a > 0 ? { f: "free", t: c, a } : { f: c, t: "free", a: -a }); }
  else {
    const old = Fin.budgetAt({ v: B.v }, mo).env[c] || 0, shift = Fin.budgetAt(B, mo).moved[c] || 0, base = Math.max(0, Fin.r2(v - shift));
    if (!B.v.some(x => x.from === mo)) { const { moved, free, ...n } = Fin.budgetAt({ v: B.v }, mo); B.v.push({ ...n, from: mo }); B.v.sort((x, y) => x.from.localeCompare(y.from)); }
    for (const x of B.v) if (x.from === mo || x.from > mo && (x.env[c] || 0) === old) x.env[c] = base; // miesiące ustawione inaczej zostają
  }
  if (!B.mv[mo].length) delete B.mv[mo];
}
document.addEventListener("change", e => {
  const c = e.target.dataset?.wit; if (!c) return; const v = parseFloat(String(e.target.value).replace(",", "."));
  witSet(c, v > 0 ? Fin.r2(v) : 0); save();
  // bez przerysowania, żeby nie zgubić pola, w którym jest już kursor
  const d = witData(), put = (id, n, bad) => { const el = document.querySelector(`[data-cell="${id}"]`); if (el) { el.textContent = wnum(n); el.classList.toggle("bad", !!bad); } };
  for (const x of d.rows) put("d-" + x.c, x.diff, x.diff < 0); put("plan", d.plan); put("plan2", d.plan); put("diff", d.diff, d.diff < 0);
});

/* ---------- przełącznik wersji ---------- */
const verCard = () => `<div class="card"><h2>Wersja aplikacji</h2><div class="seg">${[["p", "Paweł"], ["w", "Witaminka"]].map(([v, n]) => `<button data-p="ver" data-v="${v}" aria-pressed="${(v === "w") === WIT}">${n}</button>`).join("")}</div><p class="mini-sub" style="margin-top:8px">Każda wersja ma swoje kategorie, budżet, kolory i osobne wpisy.</p></div>`;
function verGo(v) { save(); try { if (v === "w") localStorage.setItem(VERKEY, "w"); else localStorage.removeItem(VERKEY); } catch { toast("Nie udało się przełączyć"); return; } history.scrollRestoration = "manual"; scrollTo(0, 0); location.reload(); }
Object.assign(ACT, {
  // spalanie i cena litra dla kosztu tras
  carput: () => { const use = numOf("#caU"), price = numOf("#caP"); if (!(use > 0 && use < 50) || !(price > 0 && price < 50)) { toast("Podaj spalanie i cenę litra"); return; } S.car = { use, price }; save(); render(); toast("Zapisane"); },
  ver: d => {
    if ((d.v === "w") === WIT) return;
    if (d.v === "w" && localStorage.getItem("fh.v1.w") === null && Object.keys(S.txns).length) { openSheet("Wersja Witaminka", "Zaczyna z własnymi kategoriami i pustym budżetem", `<button class="btn" data-p="verdo" data-v="new">Zacznij bez wpisów</button><button class="btn ghost" data-p="verdo" data-v="copy">Skopiuj tam moje wpisy</button><p class="tiptext dim">Wersja Paweł zostaje bez zmian. Wrócisz do niej tym samym przełącznikiem.</p>`); return; }
    verGo(d.v);
  },
  verdo: d => {
    if (d.v === "copy") { const o = { v: S.v, ...witState() }; for (const k of ["txns", "accounts", "owner", "merchantCat", "txCat", "notes", "splits", "merchantName", "customCats", "startDate", "cash", "bal", "edits", "trash"]) o[k] = S[k]; for (const [c, to] of Object.entries(S.goneCats)) if (!WCATS[c] && !WINC[c]) o.goneCats[c] ||= to; try { localStorage.setItem("fh.v1.w", JSON.stringify(o)); } catch { toast("Za mało miejsca na kopię"); return; } }
    verGo("w");
  },
  witinc: d => { openAdd(); QA.kind = "in"; QA.catManual = d.v; updateQa(); }, witinbox: () => goView("inbox"),
});
