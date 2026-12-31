/* Księga: salda kont, portfel gotówkowy, przelewy konto ↔ gotówka, poprawki, kosz, przeniesienie starszych danych.
   Zasady:
   - S.txns trzyma wpisy z banku dokładnie takie, jakie przyszły. Poprawki użytkownika leżą osobno w S.edits,
     a usunięte wpisy w S.trash, więc ponowny import pliku niczego nie cofa ani nie dubluje.
   - Salda nigdy nie są zapisywane jako „bieżące”: zawsze liczymy je od punktu odniesienia (saldo z banku, stan portfela) i ruchów po nim.
   - Wypłata z bankomatu to jeden wpis kategorii „cashmove”: zmniejsza konto, zwiększa portfel, nie jest wydatkiem. */

/* ---------- przeniesienie danych do wersji 2 ---------- */
function migrate() {
  const today = isoDay(new Date());
  if ((S.v || 1) < 2) {
    // kopia sprzed zmiany zostaje w telefonie na wypadek problemów
    if (Object.keys(S.txns).length) try { localStorage.setItem(KEY + ".przed-v2", JSON.stringify({ ...S, notifLog: [] })); } catch { /* brak miejsca: trudno, dane i tak nie są kasowane */ }
    for (const t of Object.values(S.txns)) if (t.src === "manual" && !t.pay) t.pay = t.cash || t.account === "Gotówka" ? "cash" : "bank";
    S.v = 2;
  }
  // Portfel startuje od początku miesiąca (na początku miesiąca: poprzedniego). Wcześniejsze wypłaty nie wchodzą
  // do portfela, bo tych pieniędzy już nie ma. Wydatkiem też nie są: liczą się tylko opisane płatności gotówką.
  S.cash ||= { since: monthKey(addDays(today, -14)) + "-01", open: 0 };
  if (!Object.keys(S.bal).length) updateBalances(Object.values(S.txns));
  if (!S.fixN) { // 2.2: znak i nazwa we wpisach z powiadomień; kopia sprzed naprawy zostaje w telefonie
    if (Object.values(S.txns).some(t => t.src === "notif")) try { localStorage.setItem(KEY + ".przed-2.2", JSON.stringify({ ...S, receipts: undefined, notifLog: [] })); } catch { /* brak miejsca */ }
    migrate.fixed = fixNotifs(); S.fixN = 1;
  }
  for (const [id, x] of Object.entries(S.trash)) if (x.t.src && x.t.src !== "pdf" && Date.now() - x.at > 90 * 864e5) delete S.trash[id];
  save();
}

/* ---------- salda kont ---------- */
function updateBalances(txns) {
  const by = {}; for (const t of txns) if (t.src !== "manual" && t.src !== "notif" && t.currency === "PLN") (by[t.account] ||= []).push({ date: t.date, amount: t.amount, balance: amountOf(t.balance) ?? NaN });
  for (const [acc, l] of Object.entries(by)) { const b = Fin.lastBalance(l); if (b && !(S.bal[acc]?.date > b.date)) S.bal[acc] = b; }
}
function bankAccounts() {
  const n = {}; for (const t of Object.values(S.txns)) n[t.account] = (n[t.account] || 0) + 1;
  const list = Object.entries(S.bal).map(([name, b]) => ({ name, b, type: accType(name), n: n[name] || 0, later: [] }));
  if (!list.length) return [];
  // powiadomienia i wpisy ręczne nie znają numeru konta: idą na główne konto swojego rodzaju
  const main = type => list.filter(a => a.type === type).sort((x, y) => y.n - x.n)[0] || list[0];
  for (const t of ENRICHED) if (!t.virtual && t.currency === "PLN" && (t.src === "notif" || t.src === "manual" && t.pay !== "cash")) (t.acc && list.find(a => norm(a.name) === norm(t.acc)) || main(t.accType)).later.push({ date: t.date, amount: t.amount, at: t.notifTime || t.created || 0 });
  return list.map(a => ({ ...a, amount: Fin.accountBalance(a.b, a.later) }));
}
const bankTotal = () => { const l = bankAccounts(); return l.length ? Fin.r2(Fin.sum(l.map(a => a.amount))) : null; };

/* ---------- portfel ---------- */
const isCashPay = t => t.src === "manual" && t.pay === "cash";
// ruchy portfela: wydatki i wpływy gotówką oraz wypłaty/wpłaty widoczne na koncie (tam ze znakiem przeciwnym)
function cashMoves() {
  return ENRICHED.filter(t => !t.virtual && t.currency === "PLN" && t.date >= S.cash.since && (isCashPay(t) || t.cat === "cashmove")).map(t => ({ t, date: t.date, delta: isCashPay(t) ? t.amount : -t.amount }));
}
const walletNow = () => Fin.walletBalance(S.cash, cashMoves());
function countCash(actual) {
  const diff = Fin.r2(actual - walletNow()), today = isoDay(new Date());
  S.cash.counted = today;
  if (Math.abs(diff) < .01) { save(); return null; }
  // brakuje: ktoś to wydał, więc to wydatek bez opisu; jest więcej: korekta, ale nie zarobek
  return addEntry({ amount: Math.abs(diff), plus: diff > 0, cat: diff < 0 ? "cash" : "cashmove", date: today, pay: "cash", desc: diff < 0 ? "Gotówka bez opisu" : "Korekta gotówki", text: "Przeliczona gotówka", adj: true });
}

/* ---------- dodawanie ---------- */
const PAY = { cash: ["Gotówka", "Gotówka"], bank: ["Konto", "Wpisane ręcznie"], biz: ["Konto firmowe", "Wpisane ręcznie (firma)"] };
const hasBiz = () => Object.values(S.accounts).some(a => a.type === "business");
function addEntry(q) {
  const id = "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name = q.desc || CATS[q.cat].name;
  S.txns[id] = { id, src: "manual", created: Date.now(), date: q.date, bookDate: q.date, contractor: name, rawContractor: name, title: (q.text || "").trim(), cpAccount: "", details: "RĘCZNIE", txnNo: "",
    amount: Fin.r2(q.plus ? q.amount : -q.amount), currency: "PLN", account: PAY[q.pay][1], balance: "", pending: false, pay: q.pay, ...(q.adj ? { adj: true } : {}) };
  S.txCat[id] = q.cat; save(); return id;
}
// podobny wpis, który już jest: chroni przed policzeniem tej samej płatności dwa razy
function similarTx(q) {
  if (!q.amount) return null;
  const a = q.plus ? q.amount : -q.amount, days = q.pay === "cash" ? 0 : 1;
  return ENRICHED.find(t => !t.virtual && !t.part && Math.abs(t.amount - a) < .005 && Math.abs(daysBetween(t.date, q.date) - 1) <= days && isCashPay(t) === (q.pay === "cash") && (q.pay !== "cash" || t.cat === q.cat)) || null;
}

/* ---------- poprawki ---------- */
function editTx(id, patch) {
  const raw = S.txns[id]; if (!raw) return "Nie ma takiego wpisu";
  if (patch.amount !== undefined) {
    if (!Number.isFinite(patch.amount) || !patch.amount) return "Kwota musi być większa od zera";
    if (Fin.sum((S.splits[id] || []).map(p => p.amt)) >= Math.abs(patch.amount)) return "Kwota jest mniejsza niż odcięte części. Najpierw usuń podział.";
  }
  if (patch.date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(patch.date)) return "Nieprawidłowa data";
  if (patch.pay) patch = { ...patch, account: PAY[patch.pay][1] };
  if (raw.src === "manual") Object.assign(raw, patch, patch.date ? { bookDate: patch.date } : {});
  else {
    const e = { ...S.edits[id], ...patch }; for (const k of Object.keys(e)) if (e[k] === raw[k]) delete e[k];
    if (Object.keys(e).length) S.edits[id] = e; else delete S.edits[id];
  }
  save(); return "";
}
const effTx = id => S.txns[id] && { ...S.txns[id], ...S.edits[id] };

/* ---------- kosz ---------- */
const SIDE = ["txCat", "notes", "splits", "edits"];
function trashTx(id, later) {
  const t = S.txns[id]; if (!t) return;
  S.trash[id] = { t, at: Date.now(), side: Object.fromEntries(SIDE.filter(k => S[k][id] !== undefined).map(k => [k, S[k][id]])) };
  delete S.txns[id]; for (const k of SIDE) delete S[k][id]; if (!later) save();
}
function restoreTx(id, later) {
  const x = S.trash[id]; if (!x) return;
  S.txns[id] = x.t; for (const [k, v] of Object.entries(x.side)) S[k][id] = v; delete S.trash[id]; if (!later) save();
}
function trashMany(ids) {
  ids = ids.filter(id => S.txns[id]); for (const id of ids) trashTx(id, 1); save();
  toast(ids.length === 1 ? "Wpis w koszu" : `W koszu: ${ids.length} ${plural(ids.length, "wpis", "wpisy", "wpisów")}`, () => { for (const id of ids) restoreTx(id, 1); save(); render(); });
}

/* ---------- zaznaczanie kilku wpisów w Historii ---------- */
// ui.sel = null albo Set z id; przytrzymanie wpisu albo przycisk „Zaznacz”, „wstecz” kończy
function selStart(id) { if (ui.sel) return; ui.sel = new Set(id ? [id] : []); pushLayer("sel"); render(); if (id) buzz(); }
function selToggle(id) {
  ui.sel.has(id) ? ui.sel.delete(id) : ui.sel.add(id);
  document.querySelectorAll('#main [data-p="selrow"]').forEach(b => { if (b.dataset.a === id) b.setAttribute("aria-pressed", String(ui.sel.has(id))); }); selBar();
}
function selBar() {
  const b = $("#selbar"), l = ui.sel ? [...ui.sel].filter(id => S.txns[id]) : []; b.classList.toggle("hidden", !ui.sel); $("nav.tabs").style.visibility = $(".fab").style.visibility = ui.sel ? "hidden" : ""; if (!ui.sel) { b.innerHTML = ""; return; }
  b.innerHTML = `<div class="inner"><button class="xbtn" data-p="selend" aria-label="Zakończ zaznaczanie">${svg("close")}</button><span class="n" role="status">${l.length ? `${l.length} ${plural(l.length, "wpis", "wpisy", "wpisów")}<small>razem ${money(Fin.sum(l.map(id => effTx(id).amount)), true)}</small>` : "Stuknij wpisy do usunięcia"}</span><button class="btn" data-p="seldel" ${l.length ? "" : "disabled"}>${svg("trash")}Usuń</button></div>`;
}
{ let timer = 0, x = 0, y = 0, held = false; const stop = () => clearTimeout(timer);
  const row = e => ui.view === "list" && !ui.page && !ui.catDetail && !ui.sel && e.target.closest?.("#main [data-tx]");
  document.addEventListener("pointerdown", e => { held = false; stop(); const r = row(e); if (!r) return; x = e.clientX; y = e.clientY; timer = setTimeout(() => { held = true; selStart(r.dataset.tx); }, 480); });
  document.addEventListener("pointermove", e => { if (Math.hypot(e.clientX - x, e.clientY - y) > 10) stop(); });
  for (const n of ["pointerup", "pointercancel"]) document.addEventListener(n, stop);
  document.addEventListener("scroll", stop, { passive: true });
  document.addEventListener("contextmenu", e => { if (row(e) || held) e.preventDefault(); });
  // puszczenie palca po przytrzymaniu nie może od razu odznaczyć wpisu
  document.addEventListener("click", e => { if (held) { held = false; e.stopPropagation(); e.preventDefault(); } }, true); }

/* ---------- łączenie wpisów ręcznych z bankiem ---------- */
const closeDay = (a, b, n) => Math.abs(Date.parse(a) - Date.parse(b)) <= n * 864e5;
const manualBank = () => Object.values(S.txns).filter(t => t.src === "manual" && t.pay !== "cash" && !t.noMerge);
// wypłata wpisana ręcznie, która potem przyszła z banku: zostaje ta z banku, jedna za jedną
function matchMoves() {
  const used = new Set(); let n = 0;
  for (const m of manualBank().filter(t => ["cashmove", "oki"].includes(S.txCat[t.id]))) {
    const b = Object.values(S.txns).filter(t => t.src !== "manual" && !used.has(t.id) && Math.abs(t.amount - m.amount) < .005 && closeDay(t.date, m.date, 3) && (S.txCat[m.id] === "oki" ? ["oki"] : ["cash", "cashmove"]).includes(classify(t).cat)).sort((x, y) => Math.abs(Date.parse(x.date) - Date.parse(m.date)) - Math.abs(Date.parse(y.date) - Date.parse(m.date)))[0];
    if (b) { used.add(b.id); trashTx(m.id); n++; }
  }
  return n;
}
// pozostałe wpisy „z konta”: ta sama kwota w banku do 3 dni; decyduje użytkownik
function manualPairs() {
  const used = new Set(), out = [];
  for (const m of manualBank()) {
    const b = Object.values(S.txns).find(t => t.src !== "manual" && !used.has(t.id) && Math.abs(t.amount - m.amount) < .005 && closeDay(t.date, m.date, 3));
    if (b) { used.add(b.id); out.push([m, b]); }
  }
  return out;
}
function joinManual(mid, bid) {
  for (const k of ["txCat", "notes"]) if (S[k][mid] !== undefined && S[k][bid] === undefined) S[k][bid] = S[k][mid];
  trashTx(mid);
}

/* ---------- czy liczby się zgadzają ---------- */
const anomalies = () => keep("anomalies", anomalies0);
function anomalies0() {
  const out = [], w = walletNow();
  if (w < -.005) out.push({ id: "wallet", title: "Gotówka na minusie", val: money(w, true), text: "Wydatków gotówką jest więcej niż wypłat. Pewnie brakuje wypłaty z bankomatu albo stan portfela był inny.", btn: "Przelicz gotówkę", p: "count" });
  const by = {}; for (const t of [...Object.values(S.txns), ...Object.values(S.trash).map(x => x.t)]) if (t.src !== "manual" && t.src !== "notif" && t.currency === "PLN") (by[t.account] ||= []).push({ date: t.date, amount: t.amount, balance: amountOf(t.balance) ?? NaN });
  for (const [acc, l] of Object.entries(by)) { const g = Fin.balanceGap(l), id = "gap:" + acc + ":" + g; if (Math.abs(g) >= .01 && !S.okAnom?.[id]) out.push({ id, title: `${acc}: saldo się nie zgadza`, val: money(g, true), text: "Saldo z banku różni się od sumy wczytanych operacji. Najczęściej między plikami brakuje kilku dni. Wczytaj historię z całego okresu jednym plikiem.", btn: "Wczytaj plik", act: "import", hide: true }); }
  // przelew na własne konto bez drugiej strony, choć historia tamtego konta sięga tego dnia
  const span = {}; for (const t of Object.values(S.txns)) { const k = accNumber(t.account); if (k) { const s = span[k] ||= [t.date, t.date]; if (t.date < s[0]) s[0] = t.date; if (t.date > s[1]) s[1] = t.date; } }
  for (const t of ENRICHED) if (t.cat === "transfer" && !t.src && span[t.cpAccount] && t.date > span[t.cpAccount][0] && t.date < span[t.cpAccount][1] && !S.okAnom?.["tr:" + t.id] && !ENRICHED.some(u => u.id !== t.id && Math.abs(u.amount + t.amount) < .005 && accNumber(u.account) === t.cpAccount && closeDay(u.date, t.date, 3)))
    out.push({ id: "tr:" + t.id, title: "Przelew własny bez pary", val: money(t.amount, true), text: `${dayLabel(t.date)}: na drugim koncie nie widzę tej kwoty. Sprawdź, czy to na pewno przelew między Twoimi kontami.`, btn: "Otwórz wpis", tx: t.id, hide: true });
  return out;
}
function checkCard() {
  const pairs = manualPairs(), an = anomalies();
  return `${pairs.length ? `<div class="card"><h2>Wpisane ręcznie i z banku?</h2>${pairs.map(([m, b]) => `<div class="dup"><div class="ibx-head"><span class="ibx-name">${esc(m.contractor)} i ${esc(classify(b).merchant)}</span><span class="num" style="font-weight:600">2 × ${money(Math.abs(m.amount), true)}</span></div>
      <div class="ibx-meta">${dayLabel(m.date)} wpisane przez Ciebie, ${dayLabel(b.date)} z banku</div><div class="two"><button class="btn" data-p="join" data-a="${esc(m.id)}" data-b="${esc(b.id)}">To jedna płatność</button><button class="btn ghost" data-p="notjoin" data-a="${esc(m.id)}">Nie, to dwie</button></div></div>`).join("")}</div>` : ""}
  ${an.length ? `<div class="card"><h2>Liczby do sprawdzenia</h2>${an.slice(0, 6).map(x => `<div class="dup"><div class="ibx-head"><span class="ibx-name">${esc(x.title)}</span><span class="num" style="font-weight:600">${x.val}</span></div><p class="tiptext dim">${esc(x.text)}</p>
      <div class="${x.hide ? "two" : ""}"><button class="btn" ${x.p ? `data-p="${x.p}"` : x.act ? `data-act="${x.act}"` : `data-tx="${esc(x.tx)}"`}>${x.btn}</button>${x.hide ? `<button class="btn ghost" data-p="okanom" data-a="${esc(x.id)}">Jest dobrze</button>` : ""}</div></div>`).join("")}</div>` : ""}`;
}

/* ---------- ekrany: portfel, majątek, kosz ---------- */
const backBtn = () => `<button class="back" data-act="back">${svg("chevL")}Wróć</button>`;
function cashView() {
  const w = walletNow(); let run = w;
  const rows = cashMoves().sort((a, b) => b.date.localeCompare(a.date) || (b.t.created || 0) - (a.t.created || 0)).map(x => { const r = { ...x, after: run }; run = Fin.r2(run - x.delta); return r; });
  const kind = x => x.t.adj ? "przeliczenie" : x.t.cat === "cashmove" ? (x.delta > 0 ? "wypłata z konta" : "wpłata na konto") : CATS[x.t.cat].name;
  return `${backBtn()}<div class="card"><div class="hero-label">${ico("cash")}Gotówka w portfelu</div><div class="hero-num ${w < 0 ? "bad" : ""}">${money(w, w % 1 !== 0)}</div>
    <p class="tiptext dim">${S.cash.counted ? `Ostatnio przeliczona ${shortDate(S.cash.counted)}.` : `Liczę wypłaty i wydatki od ${shortDate(S.cash.since)}. Przelicz portfel raz, żeby zacząć od prawdziwej kwoty.`}</p>
    <button class="btn" data-p="count">Przelicz gotówkę</button><div class="two" style="margin-top:8px"><button class="btn ghost" data-p="addcash">Dodaj wydatek</button><button class="btn ghost" data-p="addmove">Wypłata / wpłata</button></div></div>
  <div class="sec-h" style="margin-top:18px"><h2>Historia</h2><span class="lbl">stan po operacji</span></div>
  ${rows.length ? `<div class="txgroup">${rows.map(x => `<button class="tx" data-tx="${esc(x.t.parentId || x.t.id)}">${ico(x.t.cat === "cashmove" ? "cash" : x.t.cat)}<span class="tx-name">${esc(x.t.cat === "cashmove" && !x.t.adj ? (x.delta > 0 ? "Wypłata z bankomatu" : "Wpłata na konto") : x.t.merchant)}</span><span class="tx-amt num ${x.delta > 0 ? "plus" : ""}">${x.delta > 0 ? "+" : "−"}${money(Math.abs(x.delta), true)}</span><span class="tx-meta" style="display:flex;justify-content:space-between"><span>${dayLabel(x.date)} · ${esc(kind(x))}</span><span class="num">${money(x.after, true)}</span></span></button>`).join("")}</div>` : '<div class="empty">Nie ma jeszcze ruchów gotówki.</div>'}
  <p class="note" style="margin:12px 0">Wypłata z bankomatu nie jest wydatkiem: pieniądze tylko zmieniają miejsce. Wydatkiem jest dopiero płatność gotówką. Portfel liczę od ${shortDate(S.cash.since)}, starszych wypłat w nim nie ma.</p>`;
}
function openCount() {
  const w = walletNow();
  openSheet("Przelicz gotówkę", `Według wpisów powinno być ${money(w, true)}.`, `
    <div class="field"><span>Ile masz naprawdę (zł)</span><input class="inp" id="cashAmt" type="number" inputmode="decimal" step="0.01" min="0" placeholder="0" style="width:140px"></div>
    <p class="tiptext dim" id="cashOut" style="min-height:44px;margin-top:8px">Wpisz kwotę z portfela, a wyrównam różnicę.</p><button class="btn" data-p="countsave">Zapisz stan</button>`);
}
const KIND = { save: ["Oszczędności", "coins"], invest: ["Inwestycje", "chart"], other: ["Inne (auto, sprzęt)", "box"], debt: ["Zobowiązanie", "receipt"] };
const assetSum = k => Fin.sum(Object.values(S.assets).filter(a => k.includes(a.kind)).map(a => a.amount));
// pieniądze pod ręką: konta, gotówka i oszczędności (bez inwestycji i rzeczy)
// minus rezerwa na VAT, ZUS i podatek, bo te pieniądze tylko przechodzą przez konto
const liquid = () => Fin.r2((bankTotal() || 0) + walletNow() + assetSum(["save"]) + okiSum("save") - bizReserve());
const netWorth = () => Fin.r2(liquid() + (xtbTwice() ? 0 : xtbSum()) + okiSum("invest") + assetSum(["invest", "other"]) - assetSum(["debt"]));
function wealthView() {
  const acc = bankAccounts(), w = walletNow(), as = Object.entries(S.assets);
  const row = (attr, i, n, a, meta) => `<button class="bill" ${attr}>${`<span class="ico">${svg(i)}</span>`}<span class="n">${esc(n)}</span><span class="a ${a < 0 ? "bad" : ""}">${money(a, true)}</span><span class="meta">${meta}</span></button>`;
  return `${backBtn()}<div class="card"><div class="hero-label">Wartość netto</div><div class="hero-num ${netWorth() < 0 ? "bad" : ""}">${money(netWorth())}</div><p class="tiptext dim">Wszystko, co masz, minus to, co jesteś winien. Pod ręką (konta, gotówka, oszczędności${bizReserve() ? ", bez rezerwy firmowej" : ""}): <b class="num">${money(liquid())}</b>.</p></div>
  <div class="card"><h2>Konta i gotówka</h2>${acc.map(a => row(`data-p="bal" data-a="${esc(a.name)}"`, "bank", a.name, a.amount, `saldo z ${a.b.user ? "Twojego wpisu" : "banku"} ${shortDate(a.b.date)}${Math.abs(a.amount - a.b.amount) > .004 ? `, potem ${money(a.amount - a.b.amount, true)}` : ""}`)).join("")}
    ${acc.length ? "" : `<button class="btn ghost" data-p="bal" data-a="Konto">Podaj stan konta</button>`}
    ${row('data-p="page" data-v="cash"', "cash", "Gotówka", w, S.cash.counted ? `przeliczona ${shortDate(S.cash.counted)}` : "jeszcze nieprzeliczona")}
    ${hasBiz() ? row('data-p="page" data-v="biz"', "briefcase", "Rezerwa firmowa", -bizReserve(), "ZUS i podatki do zapłaty") : ""}</div>
  ${S.xtb.at ? `<div class="card"><h2>Inwestycje</h2>${row('data-p="page" data-v="xtb"', "chart", "XTB", xtbSum(), xtbTwice() ? "wpisane też ręcznie, tu nie liczę" : "z bieżących kursów")}</div>` : ""}
  <div class="card"><h2>OKI</h2>${Object.entries(S.oki).map(([id, a]) => row(`data-p="okiedit" data-a="${esc(id)}"`, "sprout", a.name, okiNow(id).v, OKIKIND[a.kind])).join("")}<button class="btn ghost" data-p="page" data-v="oki">${Object.keys(S.oki).length ? "Limity i podatek" : "Osobiste Konto Inwestycyjne"}</button></div>
  <div class="card"><h2>Reszta majątku i długi</h2>${as.map(([id, a]) => row(`data-p="asset" data-a="${esc(id)}"`, KIND[a.kind][1], a.name, a.kind === "debt" ? -a.amount : a.amount, `${KIND[a.kind][0]} · stan z ${shortDate(a.date)}`)).join("") || '<p class="tiptext dim">Dopisz konto oszczędnościowe w innym banku, lokaty, inwestycje, auto albo kredyt. Kwoty aktualizujesz sam.</p>'}
    <button class="btn ghost" data-p="asset" data-a="" style="margin-top:10px">${svg("plus")}Dodaj</button></div>`;
}
function openAsset(id) {
  const a = S.assets[id] || { name: "", kind: "save", amount: "" };
  openSheet(id ? "Zmień pozycję" : "Dodaj do majątku", "", `<div class="seg wrapseg" id="asKind">${Object.entries(KIND).map(([k, [n]]) => `<button data-p="press" data-v="${k}" aria-pressed="${a.kind === k}">${n}</button>`).join("")}</div>
    <div class="field"><span>Nazwa</span><input class="inp" id="asName" maxlength="40" value="${esc(a.name)}" placeholder="np. Konto oszczędnościowe" style="width:62%"></div>
    <div class="field"><span>Kwota dziś (zł)</span><input class="inp" id="asAmt" type="number" inputmode="decimal" step="0.01" min="0" value="${a.amount}" style="width:150px"></div>
    <div style="height:10px"></div><button class="btn" data-p="assetsave" data-a="${esc(id || "")}">Zapisz</button>${id ? `<button class="btn ghost" data-p="assetdel" data-a="${esc(id)}" style="color:var(--red)">Usuń</button>` : ""}`);
}
function openBalance(name) {
  const a = bankAccounts().find(x => x.name === name);
  openSheet(esc(name), a ? `Według aplikacji: ${money(a.amount, true)}` : "Podaj, ile jest teraz na koncie.", `
    <div class="field"><span>Prawdziwy stan teraz (zł)</span><input class="inp" id="balAmt" type="number" inputmode="decimal" step="0.01" value="${a ? a.amount : ""}" style="width:150px"></div>
    <p class="note" style="margin:8px 0 14px">Zmieni się tylko saldo. Wydatki i statystyki zostają bez zmian. Kolejny plik z banku poprawi saldo sam.</p><button class="btn" data-p="balsave" data-a="${esc(name)}">Zapisz stan</button>`);
}
function trashView() {
  const l = Object.entries(S.trash).sort((a, b) => b[1].at - a[1].at);
  return `${backBtn()}<div class="card"><h2>Kosz</h2>${l.length ? l.slice(0, 100).map(([id, x]) => `<div class="bill">${ico(x.side.txCat || "other")}<span class="n">${esc(x.side.edits?.contractor || x.t.contractor || "Wpis")}</span><span class="a">${money(x.side.edits?.amount ?? x.t.amount, true)}</span><span class="meta">${dayLabel(x.t.date)}</span><button class="link" data-p="untrash" data-a="${esc(id)}">Przywróć</button></div>`).join("") : '<p class="tiptext dim">Kosz jest pusty.</p>'}
    <div class="mini-sub" style="margin-top:8px">Wpisy z kosza nie liczą się nigdzie i nie wrócą przy kolejnym imporcie. Ręczne i z powiadomień znikają stąd po 90 dniach.</div></div>`;
}

/* ---------- filtr listy ---------- */
const payOf = t => isCashPay(t) ? "cash" : t.accType === "business" ? "biz" : "bank";
const filterCount = () => (ui.f.cat ? 1 : 0) + (ui.f.pay ? 1 : 0) + (ui.range ? 1 : 0);
function openFilter() {
  const r = ui.range || { from: ui.month ? ui.month + "-01" : firstDate(), to: ui.month ? ui.month + "-" + daysIn(ui.month) : dataEnd() };
  openSheet("Filtry", "", `<div class="field"><span>Kategoria</span><select class="inp" id="fCat" style="width:58%"><option value="">Wszystkie</option>${Object.keys(CATS).map(c => `<option value="${c}" ${ui.f.cat === c ? "selected" : ""}>${esc(CATS[c].name)}</option>`).join("")}</select></div>
    <h4 class="sh">Zapłacone</h4><div class="seg" id="fPay">${[["", "Wszystko"], ["bank", "Konto"], ["cash", "Gotówka"], ...(hasBiz() ? [["biz", "Firma"]] : [])].map(([k, n]) => `<button data-p="press" data-v="${k}" aria-pressed="${(ui.f.pay || "") === k}">${n}</button>`).join("")}</div>
    <h4 class="sh">Daty</h4><div class="range"><label>Od<input class="inp" type="date" id="fFrom" value="${r.from}"></label><label>Do<input class="inp" type="date" id="fTo" value="${r.to}"></label></div>
    <button class="btn" data-p="filter">Pokaż</button><button class="btn ghost" data-p="filteroff">Wyczyść filtry</button>`);
}
