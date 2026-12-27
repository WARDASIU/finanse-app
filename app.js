"use strict";
/* ============================================================
   Kategorie
   ============================================================ */
const CATS = {
  fuel:       { name: "Paliwo", icon: "⛽" },
  groceries:  { name: "Spożywcze", icon: "🛒" },
  tennis:     { name: "Tenis", icon: "🎾" },
  sport:      { name: "Sport", icon: "🏃" },
  eatout:     { name: "Jedzenie na mieście", icon: "🍔" },
  bills:      { name: "Rachunki i telefon", icon: "🧾" },
  subs:       { name: "Subskrypcje i IT", icon: "💻" },
  car:        { name: "Auto", icon: "🚗" },
  health:     { name: "Zdrowie", icon: "💊" },
  clothes:    { name: "Ubrania", icon: "👕" },
  home:       { name: "Dom i drogeria", icon: "🏠" },
  shopping:   { name: "Zakupy online i elektronika", icon: "📦" },
  fun:        { name: "Rozrywka i wyjazdy", icon: "🎟️" },
  cash:       { name: "Gotówka (bankomat)", icon: "💵" },
  people:     { name: "Przelewy do osób", icon: "👥" },
  gifts:      { name: "Prezenty", icon: "🎁" },
  insurance:  { name: "Ubezpieczenia", icon: "🛡️" },
  bank:       { name: "Opłaty bankowe", icon: "🏦" },
  other:      { name: "Inne", icon: "📌" },
  unknown:    { name: "Do sprawdzenia", icon: "❓" },
  transfer:   { name: "Przelewy własne", icon: "🔁", excluded: true },
  smoke:      { name: "Nie palę → oszczędności", icon: "🚭", excluded: true },
  hold:       { name: "Blokady techniczne", icon: "⏸️", excluded: true },
  inc_salary: { name: "Wynagrodzenie", icon: "💼", income: true },
  inc_invoice:{ name: "Faktury (firma)", icon: "📄", income: true },
  inc_gift:   { name: "Pieniądze w prezencie", icon: "🎉", income: true },
  inc_other:  { name: "Inne wpływy i zwroty", icon: "➕", income: true },
};
// własne kategorie (S.customCats): wydatkowe wpadają przed „Inne”, wpływy na koniec
const BASE_CATS = { ...CATS };
let SPEND_CATS = [];
function applyCustomCats() {
  const cc = S.customCats || {};
  for (const k of Object.keys(CATS)) delete CATS[k];
  for (const [k, v] of Object.entries(BASE_CATS)) {
    if (k === "other") for (const [ck, c] of Object.entries(cc)) if (!c.income) CATS[ck] = { name: c.name, icon: c.icon || "🏷️", custom: true };
    CATS[k] = v;
  }
  for (const [ck, c] of Object.entries(cc)) if (c.income) CATS[ck] = { name: c.name, icon: c.icon || "💰", income: true, custom: true };
  SPEND_CATS = Object.keys(CATS).filter(k => !CATS[k].excluded && !CATS[k].income);
}

/* Reguły: [wzorzec (na tekście bez polskich znaków, WIELKIMI), nazwa sklepu lub null, kategoria]
   Kolejność ma znaczenie: wygrywa pierwsza pasująca. */
const RULES = [
  [/TENIS4U/, "tenis4u", "tennis"],
  [/STREFATENISA/, "Strefa Tenisa", "tennis"],
  [/MARTES SPORT/, "Martes Sport", "sport"],
  [/DECATHLON/, "Decathlon", "sport"],
  [/KFD\.PL/, "KFD (suplementy)", "sport"],
  [/RAJSKI MYJN|MYJNIA/, "Myjnia", "car"],
  [/AUTO-?SERWIS|JANCARZ|WULKANIZ|INTER CARS|AUTO CZESCI/, null, "car"],
  [/MOYA/, "Moya", "fuel"],
  [/ORLEN/, "Orlen", "fuel"],
  [/\bMOL\b/, "MOL", "fuel"],
  [/(^|[ "])BP[- ]/, "BP", "fuel"],
  [/CIRCLE K|(^|[ "])\d+ CK /, "Circle K", "fuel"],
  [/SHELL/, "Shell", "fuel"],
  [/AMIC|LOTOS/, null, "fuel"],
  [/STACJA PALIW/, "Stacja paliw", "fuel"],
  [/BIEDRONKA/, "Biedronka", "groceries"],
  [/SZUBRYT/, "Mięsny Szubryt", "groceries"],
  [/RAJSKI SUPERMARKET/, "Rajski Supermarket", "groceries"],
  [/ZABKA/, "Żabka", "groceries"],
  [/LIDL/, "Lidl", "groceries"],
  [/KAUFLAND/, "Kaufland", "groceries"],
  [/LOKIETEK/, "Supermarket Łokietek", "groceries"],
  [/MIJAX/, "Sklep Mijax", "groceries"],
  [/MARKET FIRMOWY/, "Market Firmowy", "groceries"],
  [/MARKET ZAJDA/, "Market Zajda", "groceries"],
  [/\bDINO\b|STOKROTKA|LEWIATAN|CARREFOUR|AUCHAN|NETTO|DELIKATESY|PIEKARNIA|CUKIERNIA|SPOLEM/, null, "groceries"],
  [/MCDONALD/, "McDonald's", "eatout"],
  [/\bKFC\b/, "KFC", "eatout"],
  [/KEBAB|PIZZ|BURGER|BISTRO|BOBA|RESTAURAC|KARCZMA|KAWIARN|CAFE|SUSHI|ZAPIEKANK|GASTRO|BAR MLECZNY/, null, "eatout"],
  [/TAURON/, "Tauron (prąd)", "bills"],
  [/ENEA/, "Enea", "bills"],
  [/\bPGE\b|PGNIG|WODOCIAG/, null, "bills"],
  [/ORANGE/, "Orange", "bills"],
  [/T-MOBILE/, "T-Mobile", "bills"],
  [/POLSAT/, "Cyfrowy Polsat", "bills"],
  [/ANTHROPIC|CLAUDE/, "Claude (Anthropic)", "subs"],
  [/SPOTIFY/, "Spotify", "subs"],
  [/CLOUDFLARE/, "Cloudflare", "subs"],
  [/OVH/, "OVH", "subs"],
  [/NETFLIX|YOUTUBE|GOOGLE|OPENAI|GITHUB|APPLE\.COM/, null, "subs"],
  [/STEAM/, "Steam", "fun"],
  [/EBILET/, "eBilet", "fun"],
  [/BESKIDZKI RAJ/, "Beskidzki Raj", "fun"],
  [/HOTEL|KINO|CINEMA|HELIOS|MULTIKINO|BOOKING/, null, "fun"],
  [/APTEKA|\bDOZ\b/, "Apteka", "health"],
  [/MEDI CONCEPT|PRZYCHODNIA|LUX ?MED|MEDICOVER|STOMAT|DENT/, null, "health"],
  [/NEW YORKER/, "New Yorker", "clothes"],
  [/PRIMARK/, "Primark", "clothes"],
  [/MEDICINE/, "Medicine", "clothes"],
  [/GARNITEX/, "Garnitex", "clothes"],
  [/RESERVED|SINSAY|CROPP|MOHITO|H&M|\bCCC\b|ZALANDO|\b4F\b/, null, "clothes"],
  [/ROSSMANN/, "Rossmann", "home"],
  [/HEBE/, "Hebe", "home"],
  [/NOTINO/, "Notino", "home"],
  [/ACTION/, "Action", "home"],
  [/PEPCO/, "Pepco", "home"],
  [/OGRODNICZ/, null, "home"],
  [/CASTORAMA|LEROY|\bOBI\b|\bPSB\b|IKEA|JYSK/, null, "home"],
  [/ALLEGRO/, "Allegro", "shopping"],
  [/MOREL/, "Morele", "shopping"],
  [/EURO\.COM|RTV EURO/, "RTV Euro AGD", "shopping"],
  [/OLX/, "OLX", "shopping"],
  [/X-KOM|MEDIA ?EXPERT|MEDIA ?MARKT|AMAZON|TEMU|ALIEXPRESS|SHEIN/, null, "shopping"],
  [/WARTA|HESTIA|\bPZU\b|ALLIANZ|GENERALI|LINK4|COMPENSA/, null, "insurance"],
  [/URZAD SKARBOWY/, "Urząd Skarbowy (podatek)", "bills"],
  [/\bZUS\b/, "ZUS (składki)", "bills"],
  [/ZAWOJANKA/, "Karczma Zawojanka", "eatout"],
  [/BRAVIDA|BALCER/, "Pizzeria (T. Balcer)", "eatout"],
  [/POCZTA POLSKA|INPOST/, null, "other"],
  [/INMEDIO|RELAY|KIOSK/, null, "other"],
  [/KRAKOW\.PL/, "krakow.pl (opłaty)", "other"],
];
/* Przelewy do i od osób: kategoria ze słów w tytule (np. „ZA JEDZENIE”, „Kort”) */
const PURPOSE_RULES = [
  [/KORT|TENIS|HALA/, "tennis"],
  [/JEDZENIE|PIZZ|OBIAD|KOLACJ|SNIADANI|KEBAB|BURGER|RESTAURAC|KARCZM/, "eatout"],
  [/ZAKUPY|BIEDRONK|LIDL|SPOZYWK/, "groceries"],
  [/PALIWO|BENZYN|TANKOW|DIESEL/, "fuel"],
  [/PREZENT|URODZIN|IMIENIN|SWIETA|SLUB|WESELE/, "gifts"],
  [/BILET|KONCERT|KINO|WYJAZD|NOCLEG|HOTEL|IMPREZ/, "fun"],
  [/CZYNSZ|PRAD|RACHUN|INTERNET|MEDIA/, "bills"],
  [/SILOWNI|KARNET|TRENING|MULTISPORT/, "sport"],
];
function purposeOf(title) {
  return title
    .replace(/Przelew na telefon( BLIK)?/gi, "")
    .replace(/\+?48[\dx*]{6,}\.?/gi, "")
    .replace(/Dla .*? Od .*$/i, "")
    .replace(/^PRZELEW( SRODKOW| ŚRODKÓW)?$/i, "")
    .replace(/\s+/g, " ").trim();
}

const GATEWAY = /PAYPRO|PAYU|AUTOPAY|PAYNOW|NUVEI|PRZELEWY24|DOTPAY|TPAY|BLUE MEDIA|ESPAGO|STRIPE/;

/* ============================================================
   Stan + zapis w telefonie
   ============================================================ */
const KEY = "fh.v1";
/* Aplikacja na iPhone'a (katalog ios/): okno natywne wstrzykuje window.FHNative i trzyma dane w pliku,
   bo iOS potrafi wyczyścić localStorage. W przeglądarce i na Androidzie NATIVE = null. */
const nativePort = window.FHNative && window.webkit?.messageHandlers?.finanse;
const NATIVE = nativePort ? msg => nativePort.postMessage(msg) : null;
const IOS = !!NATIVE || /iPhone|iPad|iPod/.test(navigator.userAgent);
const DEFAULT_STATE = { txns: {}, accounts: {}, owner: "", merchantCat: {}, txCat: {}, notes: {}, splits: {}, merchantName: {}, tennis: { rate: 100, summer: 80, ms: 15 }, customCats: {}, startDate: "2026-09-01" };
let S = load();
S.tennis = Object.assign({ rate: 100, summer: 80, ms: 15 }, S.tennis);
S.notes ||= {}; S.splits ||= {}; S.merchantName ||= {};
S.customCats ||= {};
if (S.bank) { delete S.bank; save(); } // połączenie z bankiem zostało usunięte (razem z hasłem)
applyCustomCats();
const ui = { view: "overview", month: null, acc: "all", catDetail: null, q: "", lf: "all" };

function load() {
  try { return Object.assign(structuredClone(DEFAULT_STATE), JSON.parse((NATIVE ? window.FHNative.state : localStorage.getItem(KEY)) || "{}")); }
  catch { return structuredClone(DEFAULT_STATE); }
}
function save() {
  if (NATIVE) { NATIVE({ type: "save", json: JSON.stringify(S) }); return; } // o błędzie zapisu informuje okno natywne
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast("Nie udało się zapisać w pamięci przeglądarki"); }
}

/* ============================================================
   Narzędzia
   ============================================================ */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = s => String(s || "").replace(/ł/g, "l").replace(/Ł/g, "L").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/\s+/g, " ").trim();
const fmt0 = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN", maximumFractionDigits: 0 });
const fmt2 = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN", minimumFractionDigits: 2 });
const money = (v, dec) => (dec ? fmt2 : fmt0).format(v);
const MONTHS = ["styczeń","luty","marzec","kwiecień","maj","czerwiec","lipiec","sierpień","wrzesień","październik","listopad","grudzień"];
const MON_SHORT = ["sty","lut","mar","kwi","maj","cze","lip","sie","wrz","paź","lis","gru"];
const monthKey = d => d.slice(0, 7);
const monthName = k => MONTHS[+k.slice(5, 7) - 1];
const daysIn = k => new Date(+k.slice(0, 4), +k.slice(5, 7), 0).getDate();
function dayLabel(d) {
  const dt = new Date(d + "T12:00:00");
  return dt.toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" });
}
function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
function titleCase(s) {
  return s.toLowerCase().replace(/(^|[\s\-("])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
}
function plural(n, one, few, many) { const d = n % 10, h = n % 100; return n === 1 ? one : (d >= 2 && d <= 4 && (h < 10 || h >= 20)) ? few : many; }
function toast(msg, undo) {
  const t = $("#toast");
  toast._undo = undo || null;
  t.innerHTML = esc(msg) + (undo ? ' <button data-act="undo">Cofnij</button>' : "");
  t.classList.toggle("undo", !!undo); t.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(() => { t.classList.remove("show", "undo"); toast._undo = null; }, undo ? 5000 : 2600);
}
const buzz = () => { if (NATIVE) { NATIVE({ type: "haptic" }); return; } try { navigator.vibrate && navigator.vibrate(12); } catch {} };

/* ============================================================
   Parser CSV z ING
   ============================================================ */
function splitLine(line) {
  const out = []; let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; }
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ";") { out.push(cur); cur = ""; }
    else cur += c;
  }
  out.push(cur);
  return out;
}
const clean = s => String(s || "").replace(/^'+|'+$/g, "").trim();
const amountOf = s => { s = clean(s).replace(/\s/g, "").replace(",", "."); return s === "" ? null : parseFloat(s); };

async function decodeFile(file) {
  const buf = await file.arrayBuffer();
  try { return new TextDecoder("utf-8", { fatal: true }).decode(buf); }
  catch { return new TextDecoder("windows-1250").decode(buf); }
}

function parseING(text) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  const res = { owner: "", accounts: [], range: null, txns: [] };
  let mode = null, headerIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    const f = splitLine(lines[i]);
    const first = (f[0] || "").trim();
    if (headerIdx >= 0) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(first)) continue;
      const booked = amountOf(f[8]);
      const blocked = amountOf(f[10]);
      const pending = booked === null;
      const amount = pending ? blocked : booked;
      if (amount === null || isNaN(amount)) continue;
      const t = {
        date: first,
        bookDate: clean(f[1]),
        contractor: clean(f[2]).replace(/\s+/g, " "),
        rawContractor: clean(f[2]),
        title: clean(f[3]).replace(/\s+/g, " "),
        cpAccount: clean(f[4]).replace(/\D/g, ""),
        details: clean(f[6]),
        txnNo: clean(f[7]),
        amount,
        currency: clean(pending ? f[11] : f[9]) || "PLN",
        account: clean(f[14]),
        balance: clean(f[15]),
        pending,
      };
      // ten sam nr transakcji występuje po obu stronach przelewu własnego, więc dokładamy konto i kwotę
      t.id = t.txnNo ? "n" + t.txnNo + "|" + hash(t.account + "|" + t.amount) : "h" + hash([t.date, t.amount, t.contractor, t.title, t.account, t.balance].join("|"));
      res.txns.push(t);
      continue;
    }
    if (first === "Dane Użytkownika:" || first === "Dane Uzytkownika:") { const n = splitLine(lines[i + 1] || "")[0] || ""; res.owner = n.split(",")[0].trim(); continue; }
    if (first === "Wybrane rachunki:") { mode = "acc"; continue; }
    if (mode === "acc") {
      if (!first) { mode = null; continue; }
      res.accounts.push({ name: first.replace(/\s*\([A-Z]{3}\)\s*$/, "").trim(), number: (f[2] || "").replace(/\D/g, "") });
      continue;
    }
    if (first === "Zakres dat:") { const m = (f[1] || "").match(/(\d{4}-\d{2}-\d{2})\s*-\s*(\d{4}-\d{2}-\d{2})/); if (m) res.range = [m[1], m[2]]; continue; }
    if (first === "Data transakcji") { headerIdx = i; continue; }
  }
  if (headerIdx < 0) throw new Error("To nie wygląda na eksport historii z ING (brak nagłówka „Data transakcji”).");
  return res;
}

function importParsed(p) {
  if (p.owner) S.owner = p.owner;
  for (const a of p.accounts) {
    if (!S.accounts[a.name]) S.accounts[a.name] = { number: a.number, type: /FIRM|VAT/i.test(a.name) ? "business" : "personal" };
  }
  const accNames = new Set(p.txns.map(t => t.account));
  const dates = p.txns.map(t => t.date).sort();
  const range = p.range || [dates[0], dates[dates.length - 1]];
  // Transakcje oczekujące z poprzednich importów zastępujemy nowymi danymi z tego samego zakresu
  const before = new Set(Object.keys(S.txns));
  let removed = 0;
  for (const [id, t] of Object.entries(S.txns)) {
    if (t.pending && accNames.has(t.account) && t.date >= range[0] && t.date <= range[1]) { delete S.txns[id]; removed++; }
  }
  let added = 0;
  for (const t of p.txns) { if (!before.has(t.id)) added++; S.txns[t.id] = t; }
  dedupeBank();
  save();
  return { added, total: p.txns.length };
}

/* ============================================================
   Kategoryzacja
   ============================================================ */
function ownNumbers() { return new Set(Object.values(S.accounts).map(a => a.number).filter(Boolean)); }

function domainFrom(title) {
  const m = title.match(/(?:https?:\/\/)?((?:[a-z0-9-]+\.)+(?:pl|com|net|eu|org|io))/i);
  if (!m) return null;
  return m[1].toLowerCase().replace(/^(www|app|moj|my|m|pay|sklep)\./, "");
}

function classify(t) {
  if (t.src === "manual") {
    const merchant = t.contractor || "Wydatek";
    return { merchant, mkey: "RECZNIE " + norm(merchant), cat: S.txCat[t.id] || (t.amount > 0 ? "inc_other" : "other"), ruleCat: "other", purpose: "", person: false, note: (S.notes || {})[t.id] || "" };
  }
  const own = classify._own || (classify._own = ownNumbers());
  const owner = norm(S.owner);
  const nc = norm(t.contractor), nt = norm(t.title);
  const gateway = GATEWAY.test(nc);
  const dom = gateway ? domainFrom(t.title) : null;
  const hay = nc + " | " + nt + (dom ? " | " + dom.toUpperCase() : "");

  let firstChunk = (t.rawContractor.split(/\s{2,}/)[0] || "").trim();
  if (firstChunk.length < 3) firstChunk = t.contractor.replace(/\b\d{4,}\b/g, "").replace(/\s+/g, " ");
  let merchant = dom || titleCase(firstChunk) || "—";
  let cat = null, purpose = "", person = false;
  const isTransfer = !gateway && (/PRZELEW NA TELEFON/.test(nt) || /^(PRZELEW|P\.BLIK)/.test(norm(t.details)));
  const purposeCat = () => { const pn = norm(purpose); for (const [re, c] of PURPOSE_RULES) if (re.test(pn)) return c; return null; };

  if (/NIE PALENIE/.test(nt)) { cat = "smoke"; merchant = "Nie palę"; }
  else if (/PRZELEW WLASNY/.test(nt) || (t.cpAccount && own.has(t.cpAccount)) || (owner && nc.startsWith(owner))) { cat = "transfer"; merchant = "Przelew własny"; }
  else if (/BLOKADA POD TRANS|ZWOLNIENIE BLOKADY/.test(nt)) { cat = "hold"; merchant = "Blokada BLIK"; }
  else if (/NALICZONE ODSETKI|PODATEK OD ODSET/.test(nt)) { cat = t.amount > 0 ? "inc_other" : "bank"; merchant = "Odsetki ING"; }
  else if (t.amount > 0 && /WYNAGRODZENIE|PREMIA|WYROWNANIE WYN/.test(nt)) cat = "inc_salary";
  else if (t.amount > 0 && /FAKTURA/.test(nt)) cat = "inc_invoice";
  else if (isTransfer && !RULES.some(([re]) => re.test(hay))) {
    // przelew do/od osoby: kategoria z tytułu, inaczej „Przelewy do osób” / „Inne wpływy”
    person = true;
    merchant = titleCase(firstChunk);
    purpose = purposeOf(t.title);
    cat = purposeCat() || (t.amount > 0 ? "inc_other" : "people");
  }
  else if (t.amount > 0 && !/ZWROT/.test(nt)) cat = "inc_other";
  else if (/PROWIZJA|OPLATA ZA/.test(nt)) { cat = "bank"; merchant = "Prowizja / opłata"; }
  else if (/WYPLATA GOTOWKI/.test(nt)) { cat = "cash"; merchant = "Bankomat " + titleCase((t.rawContractor.split(/\s{2,}/)[0] || "").replace(/\d+/g, "").trim()); }

  if (!cat) {
    for (const [re, name, c] of RULES) {
      if (re.test(hay)) { cat = c; if (name) merchant = name; break; }
    }
  }
  if (!cat && t.amount > 0) cat = "inc_other"; // zwrot z nieznanego sklepu
  if (!cat) cat = "unknown";

  const mkey = norm(merchant);
  if (S.merchantName[mkey]) merchant = S.merchantName[mkey];
  const ruleCat = cat;
  // Dla przelewów do osób zapamiętana kategoria osoby działa tylko, gdy tytuł nic nie mówi
  if (S.merchantCat[mkey] && !(person && purposeCat())) cat = S.merchantCat[mkey];
  if (S.txCat[t.id]) cat = S.txCat[t.id];
  if (!CATS[cat]) cat = t.amount > 0 ? "inc_other" : "unknown"; // np. usunięta własna kategoria
  return { merchant, mkey, cat, ruleCat, purpose, person, note: (S.notes || {})[t.id] || "" };
}

let ENRICHED = [];
function enrich() {
  classify._own = null;
  const base = Object.values(S.txns)
    .filter(t => t.date >= S.startDate)
    .map(t => Object.assign({}, t, classify(t), { accType: accType(t.account) }));
  const out = [];
  for (const t of base) {
    const parts = S.splits[t.id];
    if (parts && parts.length && t.amount < 0) {
      const used = parts.reduce((s, p) => s + p.amt, 0);
      out.push(Object.assign({}, t, { amount: +(t.amount + used).toFixed(2), splitParent: true }));
      parts.forEach((p, i) => out.push(Object.assign({}, t, { id: t.id + "#" + i, parentId: t.id, amount: -p.amt, cat: p.cat, part: true })));
    } else out.push(t);
    // wydatek z gotówki: pieniądze zostały już policzone przy wypłacie z bankomatu, więc przesuwamy je z „Gotówki” do właściwej kategorii
    if (t.src === "manual" && t.cash && t.amount < 0)
      out.push(Object.assign({}, t, { id: t.id + "~", parentId: t.id, amount: -t.amount, cat: "cash", merchant: "Rozliczona gotówka", mkey: "ROZLICZONA GOTOWKA", virtual: true, note: "→ " + t.merchant }));
  }
  ENRICHED = out.sort((a, b) => b.date.localeCompare(a.date) || a.amount - b.amount);
}
function accType(name) {
  for (const [n, a] of Object.entries(S.accounts)) if (n === name || name.startsWith(n) || n.startsWith(name)) return a.type;
  return /FIRM|VAT/i.test(name) ? "business" : "personal";
}

/* ============================================================
   Obliczenia
   ============================================================ */
function filtered(opts = {}) {
  return ENRICHED.filter(t =>
    (ui.acc === "all" || t.accType === ui.acc) &&
    (opts.allMonths || !ui.month || monthKey(t.date) === ui.month) &&
    t.currency === "PLN");
}
function isSpend(t) { return SPEND_CATS.includes(t.cat); }
function spendOf(list) { return list.filter(isSpend).reduce((s, t) => s - t.amount, 0); }
function incomeOf(list) { return list.filter(t => CATS[t.cat]?.income).reduce((s, t) => s + t.amount, 0); }
function allMonths() {
  const set = new Set(ENRICHED.map(t => monthKey(t.date)));
  return [...set].sort();
}
/* Tenis: z kwoty zgadujemy godziny i liczbę kart Multisport.
   kwota = godziny × stawka − karty × rabat, np. 185 = 2 h × 100 − 1 × 15 */
function tennisRate(date) {
  const m = +String(date || "").slice(5, 7);
  const winter = !m || m >= 11 || m <= 3; // hala: listopad–marzec
  return winter ? S.tennis.rate : (S.tennis.summer ?? S.tennis.rate);
}
function tennisSession(amount, date) {
  const rate = tennisRate(date), ms = S.tennis.ms;
  let best = null;
  for (let h = 0.5; h <= 5; h += 0.5) for (let k = 0; k <= 4; k++) {
    const diff = Math.abs(h * rate - k * ms - amount);
    if (!best || diff < best.diff - 0.01 || (Math.abs(diff - best.diff) < 0.01 && k < best.k)) best = { h, k, diff };
  }
  return best && best.diff <= 1 ? best : { h: amount / rate, k: 0, diff: 0, guess: true };
}
function tennisLabel(amount, date) {
  const s = tennisSession(amount, date);
  if (s.guess) return "ok. " + s.h.toFixed(1).replace(".", ",") + " h";
  return s.h.toString().replace(".", ",") + " h" + (s.k ? " · Multisport ×" + s.k : "");
}
function tennisStats(list) {
  const pays = list.filter(t => t.cat === "tennis" && t.amount < 0);
  const back = list.filter(t => t.cat === "tennis" && t.amount > 0);
  let hours = 0, cards = 0;
  for (const t of pays) { const s = tennisSession(-t.amount, t.date); hours += s.h; cards += s.k; }
  const paid = pays.reduce((s, t) => s - t.amount, 0);
  const returned = back.reduce((s, t) => s + t.amount, 0);
  return { n: pays.length, hours, cards, saved: cards * S.tennis.ms, paid, returned, net: paid - returned, perHour: hours ? (paid - returned) / hours : 0 };
}

/* Stałe opłaty: ten sam odbiorca w większości miesięcy (rachunki, abonamenty, ubezpieczenia) */
function fixedCosts() {
  const months = allMonths();
  const need = Math.min(3, months.length);
  const by = {};
  for (const t of ENRICHED) {
    if (!["bills", "subs", "insurance"].includes(t.cat) || t.amount >= 0 || t.currency !== "PLN") continue;
    if (ui.acc !== "all" && t.accType !== ui.acc) continue;
    const m = (by[t.mkey] ||= { name: t.merchant, cat: t.cat, months: new Set(), sum: 0, n: 0 });
    m.months.add(monthKey(t.date)); m.sum -= t.amount; m.n++;
  }
  return Object.values(by).filter(m => m.months.size >= need)
    .map(m => ({ ...m, monthly: m.sum / m.months.size })).sort((a, b) => b.monthly - a.monthly);
}

function lastDate() { return ENRICHED.reduce((m, t) => t.date > m ? t.date : m, ""); }

/* ============================================================
   Renderowanie
   ============================================================ */
function render() {
  enrich();
  const months = allMonths();
  if (ui.month && !months.includes(ui.month)) ui.month = null;
  if (ui.month === null && months.length && !render._init) { ui.month = months[months.length - 1]; render._init = true; }

  // miesiące
  $("#months").innerHTML = months.map(m =>
    `<button class="chip" data-month="${m}" aria-pressed="${ui.month === m}">${monthName(m)}${m.slice(0,4) !== String(new Date().getFullYear()) ? " " + m.slice(0,4) : ""}</button>`).join("")
    + (months.length ? `<button class="chip" data-month="" aria-pressed="${!ui.month}">Od ${new Date(S.startDate).toLocaleDateString("pl-PL",{day:"numeric",month:"short"})}</button>` : "");
  document.querySelectorAll(".seg button").forEach(b => b.setAttribute("aria-pressed", b.dataset.acc === ui.acc));
  document.querySelectorAll("nav.tabs button").forEach(b => b.dataset.view === ui.view ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  $("header").classList.toggle("hidden", ui.view === "settings" || !ENRICHED.length);

  const unknownCount = new Set(ENRICHED.filter(t => t.cat === "unknown").map(t => t.mkey)).size;
  const badge = $("#badge"); badge.textContent = unknownCount; badge.classList.toggle("hidden", !unknownCount);

  const main = $("#main");
  if (!ENRICHED.length && ui.view !== "settings") { main.innerHTML = welcome(); return; }
  if (ui.view === "overview") main.innerHTML = ui.catDetail ? catDetailView(ui.catDetail) : overview();
  else if (ui.view === "list") main.innerHTML = listView();
  else if (ui.view === "inbox") main.innerHTML = inboxView();
  else main.innerHTML = settingsView();
}

function welcome() {
  return `<div style="height:20px"></div>
  <div class="card">
    <h1 style="margin:0 0 6px;font-size:24px">Na co idą Twoje pieniądze?</h1>
    <p class="note" style="margin:0 0 14px">Wczytaj historię z ING, a aplikacja sama rozpisze wydatki na paliwo, tenis, zakupy, rachunki i resztę. Dane zostają wyłącznie w tym telefonie.</p>
    <button class="btn" data-act="import">Wczytaj plik CSV z ING</button>
    ${installEvt ? '<button class="btn ghost" data-act="install">📲 Zainstaluj jako aplikację</button>' : ""}
    <ol class="steps">
      <li>Moje ING → <b>Historia</b> → wybierz konta i zakres dat</li>
      <li><b>Pobierz</b> → format <b>CSV</b></li>
      <li>Wybierz tutaj pobrany plik (możesz kilka naraz: osobiste i firmowe)${IOS && !NATIVE ? "" : " albo w Plikach stuknij <b>Udostępnij → Finanse</b>"}</li>
    </ol>
    <p class="note" style="margin:12px 0 0">Możesz też zacząć bez pliku: wpisuj wydatki przyciskiem <b>+</b>.</p>
  </div>`;
}

function overview() {
  const list = filtered();
  const spend = spendOf(list);
  const income = incomeOf(list);
  const months = allMonths();
  const ld = lastDate();
  const isPartial = ui.month && ui.month === monthKey(ld) && +ld.slice(8, 10) < daysIn(ui.month);

  // średnia z pełnych miesięcy (bez wybranego i bez niepełnego bieżącego)
  const fullMonths = months.filter(m => m !== ui.month && !(m === monthKey(ld) && +ld.slice(8,10) < daysIn(m)));
  const all = filtered({ allMonths: true });
  const avg = fullMonths.length ? fullMonths.reduce((s, m) => s + spendOf(all.filter(t => monthKey(t.date) === m)), 0) / fullMonths.length : null;

  let sub = [];
  if (ui.month) {
    if (isPartial) {
      const day = +ld.slice(8, 10);
      sub.push(`do ${day} ${MON_SHORT[+ui.month.slice(5,7)-1]}`);
      sub.push(`prognoza na cały miesiąc: <b class="num">${money(spend / day * daysIn(ui.month))}</b>`);
    }
    if (avg) {
      const base = isPartial ? avg * (+ld.slice(8,10) / daysIn(ui.month)) : avg;
      const d = (spend - base) / base * 100;
      sub.push(`${isPartial ? "w tym tempie" : "vs średnia"}: <b class="num">${d > 0 ? "+" : ""}${d.toFixed(0)}%</b> (średnio ${money(avg)}/mies.)`);
    }
  } else {
    const n = Math.max(1, (new Date(ld) - new Date(S.startDate)) / 864e5 + 1) / 30.44;
    sub.push(`${n.toFixed(1).replace(".", ",")} mies. · średnio <b class="num">${money(spend / n)}</b>/mies.`);
  }

  // kategorie
  const byCat = {};
  for (const t of list.filter(isSpend)) { (byCat[t.cat] ||= { sum: 0, n: 0, m: new Set() }); byCat[t.cat].sum -= t.amount; byCat[t.cat].n++; byCat[t.cat].m.add(t.mkey); }
  const cats = Object.entries(byCat).filter(([, v]) => v.sum > 0.005).sort((a, b) => b[1].sum - a[1].sum);
  const maxCat = cats.length ? cats[0][1].sum : 1;

  // trend
  const trend = months.map(m => ({ m, v: spendOf(all.filter(t => monthKey(t.date) === m)), partial: m === monthKey(ld) && +ld.slice(8,10) < daysIn(m) }));
  const maxT = Math.max(1, ...trend.map(x => x.v));

  // nie palę
  const smoke = ENRICHED.filter(t => t.cat === "smoke" && t.amount < 0);
  const smokeSum = smoke.reduce((s, t) => s - t.amount, 0);
  const smokeFirst = smoke.map(t => t.date).sort()[0];
  const smokeDays = smokeFirst ? Math.round((new Date(ld) - new Date(smokeFirst)) / 864e5) + 1 : 0;

  const unknown = byCat.unknown;
  const tennis = byCat.tennis;

  return `
  ${unknown ? `<button class="banner" data-go="inbox">❓ <b>${unknown.m.size}</b> ${plural(unknown.m.size, "sklep czeka", "sklepy czekają", "sklepów czeka")} na kategorię (${money(unknown.sum)}). Stuknij, żeby przypisać.</button>` : ""}
  <div class="card">
    <div class="hero-label">Wydatki · ${ui.month ? monthName(ui.month) : "cały okres"}</div>
    <div class="hero num">${money(spend)}</div>
    <div class="hero-sub">${sub.map(s => `<span>${s}</span>`).join("")}</div>
  </div>

  <div class="row2">
    <div class="card">
      <div class="mini-label">Wpływy</div>
      <div class="mini-val num">${money(income)}</div>
      <div class="mini-sub">${income ? `zostaje ${money(income - spend)}` : "brak w tym okresie"}</div>
    </div>
    <div class="card">
      <div class="mini-label">🚭 Nie palę</div>
      <div class="mini-val num">${money(smokeSum)}</div>
      <div class="mini-sub">${smoke.length ? `${smokeDays} dni · odłożone na oszczędnościowe` : "brak przelewów „ZA NIE PALENIE”"}</div>
    </div>
  </div>

  ${trend.length > 1 ? `<div class="card">
    <h2>Miesiąc do miesiąca</h2>
    <div class="trend" role="group" aria-label="Wydatki w kolejnych miesiącach">
      ${trend.map(x => `<button class="tcol" data-month="${x.m}" aria-pressed="${ui.month === x.m}" title="${monthName(x.m)}: ${money(x.v)}${x.partial ? " (miesiąc w toku)" : ""}">
        <span class="tval num">${money(x.v)}</span>
        <span class="tbar${x.partial ? " partial" : ""}" style="height:${Math.max(2, x.v / maxT * 100)}%"></span>
        <span class="tlab">${MON_SHORT[+x.m.slice(5,7)-1]}${x.partial ? "*" : ""}</span>
      </button>`).join("")}
    </div>
    ${trend.some(x => x.partial) ? `<div class="mini-sub" style="margin-top:8px">* miesiąc w toku (dane do ${ld.slice(8,10)}.${ld.slice(5,7)})</div>` : ""}
  </div>` : ""}

  <div class="card">
    <h2>Na co poszło</h2>
    ${cats.length ? cats.map(([k, v]) => `
      <button class="cat" data-cat="${k}">
        <span class="ico">${CATS[k].icon}</span>
        <span class="cat-name">${CATS[k].name}</span>
        <span class="cat-amt num">${money(v.sum)}</span>
        <span class="cat-meta"><span class="track"><span class="fill" style="width:${(v.sum / maxCat * 100).toFixed(1)}%"></span></span>
        <span class="cat-sub num">${(v.sum / spend * 100).toFixed(0)}% · ${v.n} ${plural(v.n, "płatność", "płatności", "płatności")}</span></span>
      </button>`).join("") : `<div class="empty">Brak wydatków w tym okresie.</div>`}
  </div>
  ${tennis ? tennisCard(list) : ""}
  ${fixedCard()}
  `;
}

function tennisCard(list) {
  const s = tennisStats(list);
  if (!s.n) return "";
  const hrs = h => (Math.round(h * 2) / 2).toString().replace(".", ",") + " h";
  return `<div class="card" data-cat="tennis" style="cursor:pointer">
    <h2>🎾 Tenis</h2>
    <div class="row2" style="margin:0;gap:8px 12px">
      <div><div class="mini-label">Na korcie</div><div class="mini-val num">${hrs(s.hours)}</div><div class="mini-sub">${s.n} ${plural(s.n, "rezerwacja", "rezerwacje", "rezerwacji")}</div></div>
      <div><div class="mini-label">Realnie za godzinę</div><div class="mini-val num">${money(s.perHour)}</div><div class="mini-sub">hala ${money(S.tennis.rate)}/h, lato ${money(S.tennis.summer ?? S.tennis.rate)}/h</div></div>
      <div><div class="mini-label">Multisport</div><div class="mini-val num">${s.cards}×</div><div class="mini-sub">zaoszczędzone ${money(s.saved)}</div></div>
      <div><div class="mini-label">Oddali znajomi</div><div class="mini-val num">${money(s.returned)}</div><div class="mini-sub">przelewy z „kort” w tytule</div></div>
    </div>
  </div>`;
}

function fixedCard() {
  const fc = fixedCosts();
  if (!fc.length) return "";
  const total = fc.reduce((s, m) => s + m.monthly, 0);
  return `<div class="card">
    <h2>Stałe opłaty · ok. ${money(total)}/mies.</h2>
    ${fc.map(m => `<div class="field" style="padding:8px 0"><span>${CATS[m.cat].icon} ${esc(m.name)}</span><span class="num" style="font-weight:600">${money(m.monthly)}<span class="mini-sub">/mies.</span></span></div>`).join("")}
    <div class="mini-sub" style="margin-top:6px">Odbiorcy, którzy pojawiają się prawie co miesiąc. Średnia z miesięcy, w których była płatność.</div>
  </div>`;
}

function catDetailView(cat) {
  const list = filtered().filter(t => t.cat === cat);
  const total = list.reduce((s, t) => s - t.amount, 0);
  const byM = {};
  for (const t of list) { (byM[t.mkey] ||= { name: t.merchant, sum: 0, n: 0 }); byM[t.mkey].sum -= t.amount; byM[t.mkey].n++; }
  const ms = Object.values(byM).sort((a, b) => b.sum - a.sum);
  const max = ms.length ? ms[0].sum : 1;
  return `
  <button class="back" data-act="back">‹ Wszystkie kategorie</button>
  <div class="card">
    <div class="hero-label">${CATS[cat].icon} ${CATS[cat].name} · ${ui.month ? monthName(ui.month) : "cały okres"}</div>
    <div class="hero num">${money(total)}</div>
    <div class="hero-sub"><span>${list.length} płatności · średnio ${money(list.length ? total / list.length : 0, true)}</span></div>
  </div>
  ${cat === "tennis" ? tennisCard(list) : ""}
  <div class="card">
    <h2>Gdzie</h2>
    ${ms.map(m => `
      <button class="cat link" data-merchant="${esc(m.name)}">
        <span class="ico" style="font-size:13px;font-weight:700">${esc(m.name.slice(0, 2).toUpperCase())}</span>
        <span class="cat-name">${esc(m.name)}</span>
        <span class="cat-amt num">${money(m.sum)}</span>
        <span class="cat-meta"><span class="track"><span class="fill" style="width:${(m.sum / max * 100).toFixed(1)}%"></span></span>
        <span class="cat-sub num">${m.n}× · śr. ${money(m.sum / m.n)}</span></span>
      </button>`).join("")}
  </div>
  <h2 style="font-size:13px;color:var(--text-2);text-transform:uppercase;letter-spacing:.04em;margin:18px 4px 0">Płatności</h2>
  ${txList(list)}`;
}

function txList(list) {
  if (!list.length) return `<div class="empty">Nic tu nie ma.</div>`;
  const groups = {};
  for (const t of list) (groups[t.date] ||= []).push(t);
  return Object.entries(groups).map(([d, ts]) => `
    <div class="day">${dayLabel(d)}</div>
    <div class="txgroup">${ts.map(t => `
      <button class="tx" data-tx="${esc(t.parentId || t.id)}">
        <span class="ico">${CATS[t.cat].icon}</span>
        <span class="tx-name">${esc(t.merchant)}${t.pending ? `<span class="tag">oczekuje</span>` : ""}${t.accType === "business" ? `<span class="tag">firma</span>` : ""}${t.src === "manual" ? `<span class="tag">${t.cash ? "gotówka" : "ręcznie"}</span>` : ""}${t.part ? `<span class="tag">część</span>` : ""}${t.splitParent ? `<span class="tag">podzielona</span>` : ""}</span>
        <span class="tx-amt num ${t.amount > 0 ? "plus" : ""}">${t.amount > 0 ? "+" : "−"}${money(Math.abs(t.amount), true).replace("-", "")}</span>
        <span class="tx-meta">${t.note ? `✏️ ${esc(t.note)} · ` : ""}${esc(CATS[t.cat].name)}${t.cat === "tennis" && t.amount < 0 ? ` · ${tennisLabel(-t.amount, t.date)}` : ""} · ${t.person ? (t.purpose ? `„${esc(t.purpose)}”` : "bez tytułu") : esc(t.title.replace(/Nr karty \S+/, "").replace(/Płatność kartą \d{2}\.\d{2}\.\d{4}/, "Karta").replace(/Nr transakcji \d+/, "").replace(/Płatność BLIK \d{2}\.\d{2}\.\d{4}/, "BLIK").replace(/(https?:\/\/)?(www\.)?[a-z0-9.-]+\.(pl|com|net|eu)\S*/i, "").trim().slice(0, 70))}</span>
      </button>`).join("")}</div>`).join("");
}

function listView() {
  const q = norm(ui.q);
  let list = filtered().filter(t => !t.virtual);
  const LF = { all: ["Wszystko", () => true], spend: ["Wydatki", t => isSpend(t) && t.amount < 0], income: ["Wpływy", t => t.amount > 0 && !CATS[t.cat].excluded], manual: ["Dodane ręcznie", t => t.src === "manual"], unknown: ["❓ Bez kategorii", t => t.cat === "unknown"] };
  list = list.filter(LF[ui.lf]?.[1] || LF.all[1]);
  if (q) list = list.filter(t => norm(t.merchant + " " + t.contractor + " " + t.title + " " + CATS[t.cat].name + " " + t.note).includes(q));
  const spend = spendOf(list);
  return `<input class="search" type="search" placeholder="Szukaj: sklep, tytuł, kategoria, notatka…" value="${esc(ui.q)}" id="q">
  <div class="lf">${Object.entries(LF).map(([k, [n]]) => `<button class="chip" data-lf="${k}" aria-pressed="${ui.lf === k}">${n}</button>`).join("")}</div>
  <div class="note" style="margin:0 4px">${list.length} ${plural(list.length, "transakcja", "transakcje", "transakcji")} · wydatki ${money(spend, true)}</div>
  ${txList(list)}<div style="height:12px"></div>`;
}

function inboxView() {
  const unknown = ENRICHED.filter(t => t.cat === "unknown");
  const byM = {};
  for (const t of unknown) { (byM[t.mkey] ||= { key: t.mkey, name: t.merchant, sum: 0, n: 0, ex: t }); byM[t.mkey].sum -= t.amount; byM[t.mkey].n++; }
  const ms = Object.values(byM).sort((a, b) => b.sum - a.sum);
  const quick = ["groceries", "eatout", "fun", "sport", "car", "home", "health", "shopping", "people", "other"];
  if (!ms.length) return `<div class="card empty" style="margin-top:12px">✅ Wszystko ma kategorię.<br><span class="note">Nowe, nieznane sklepy pojawią się tutaj po kolejnym imporcie.</span></div>`;
  return `<p class="note" style="margin:4px 4px 10px">Tych sklepów nie rozpoznałem. Stuknij nazwę, żeby zobaczyć konkretną transakcję, albo od razu wybierz kategorię: każda kolejna płatność w tym miejscu przypisze się sama.</p>
  <div class="card">${ms.map(m => `
    <div class="ibx">
      <button class="ibx-tap" data-ibx="${esc(m.key)}" aria-expanded="${ui.ibxOpen === m.key}">
        <div class="ibx-head"><span class="ibx-name">${esc(m.name)}</span><span class="num" style="font-weight:600">${money(m.sum, true)}</span></div>
        <div class="ibx-meta">${m.n}× · ostatnio ${m.ex.date.slice(8,10)}.${m.ex.date.slice(5,7)} · ${m.n === 1 ? "stuknij, żeby otworzyć transakcję" : (ui.ibxOpen === m.key ? "stuknij, żeby zwinąć" : "stuknij, żeby zobaczyć transakcje")}</div>
      </button>
      ${ui.ibxOpen === m.key ? `<div class="ibx-list">${txList(unknown.filter(t => t.mkey === m.key))}</div>` : ""}
      <div class="choices">${quick.map(c => `<button class="choice" data-assign="${esc(m.key)}" data-c="${c}">${CATS[c].icon} ${CATS[c].name}</button>`).join("")}
        <button class="choice" data-tx="${esc(m.ex.id)}">Inna…</button></div>
    </div>`).join("")}</div>`;
}

function installCard() {
  const standalone = matchMedia("(display-mode: standalone)").matches;
  if (standalone || NATIVE) return "";
  return `<div class="card">
    <h2>Aplikacja na telefonie</h2>
    ${installEvt
      ? '<button class="btn" data-act="install">📲 Zainstaluj aplikację „Finanse”</button>'
      : IOS ? '<p class="note" style="margin:0">W Safari: <b>Udostępnij</b> → <b>Do ekranu początkowego</b> → <b>Dodaj</b>. Potem otwieraj ikonę „Finanse”: ma osobną pamięć, więc dane wczytaj dopiero w niej.</p>'
      : '<p class="note" style="margin:0">W Chrome: menu ⋮ → <b>Dodaj do ekranu głównego</b> → <b>Zainstaluj</b>. Potem otwieraj ikonę „Finanse”.</p>'}
  </div>`;
}

/* ============================================================
   Duplikaty: te same płatności z różnych źródeł (CSV, starsze dane z banku)
   ============================================================ */
function accNumber(name) {
  for (const [n, a] of Object.entries(S.accounts)) if (n === name || name.startsWith(n) || n.startsWith(name)) return a.number || "";
  return "";
}
// Ta sama transakcja z CSV i z banku: zostawiamy CSV (pełniejszy opis)
function dedupeBank() {
  const pool = {};
  for (const t of Object.values(S.txns)) if (t.src !== "bank") (pool[t.amount.toFixed(2)] ||= []).push({ date: t.date, acc: accNumber(t.account) });
  const near = (a, b) => Math.abs(Date.parse(a) - Date.parse(b)) <= 3 * 864e5;
  for (const [id, t] of Object.entries(S.txns)) {
    if (t.src !== "bank") continue;
    const list = pool[t.amount.toFixed(2)]; if (!list) continue;
    const acc = accNumber(t.account);
    let i = list.findIndex(x => near(x.date, t.date) && acc && x.acc === acc);
    if (i < 0 && !acc) i = list.findIndex(x => near(x.date, t.date));
    if (i >= 0) { list.splice(i, 1); delete S.txns[id]; }
  }
}

/* ============================================================
   Własne kategorie
   ============================================================ */
const CAT_ICONS = ["🏷️", "🐶", "👶", "🎓", "📚", "🎮", "✈️", "🚬", "🍺", "💇", "🧘", "🛠️", "🏍️", "🎣", "💰", "🎉", "🧧", "💸"];
let NC = null;
function openNewCat(ctx) {
  NC = Object.assign({ income: false, icon: "🏷️" }, ctx);
  if (ctx.from === "qa") NC.income = qaState().plus;
  openSheet("Nowa kategoria", "Pojawi się wszędzie przy wyborze kategorii.", `
    <div class="seg" style="margin:4px 0 12px"><button data-nckind="0" aria-pressed="${!NC.income}">Wydatek</button><button data-nckind="1" aria-pressed="${NC.income}">Wpływ</button></div>
    <input class="search" id="ncName" placeholder="${NC.income ? "np. Sprzedaż na OLX" : "np. Pies, Dziecko, Kursy"}" maxlength="40" autocomplete="off">
    <div class="chips-wrap" id="ncIcons">${CAT_ICONS.map(i => `<button class="choice" data-ncicon="${i}" aria-pressed="${NC.icon === i}">${i}</button>`).join("")}</div>
    <button class="btn" data-act="ncSave">Dodaj kategorię</button>`);
  focusField("#ncName");
}
function saveNewCat() {
  const name = ($("#ncName")?.value || "").trim().slice(0, 40);
  if (!name) { toast("Wpisz nazwę kategorii"); return; }
  const dup = Object.entries(CATS).find(([, c]) => norm(c.name) === norm(name));
  const id = dup ? dup[0] : "u" + Date.now().toString(36);
  if (!dup) { S.customCats[id] = { name, icon: NC.icon, income: NC.income }; applyCustomCats(); }
  save(); buzz();
  const ctx = NC; NC = null;
  if (ctx.from === "qa" && QA) { QA.catManual = id; QA.kind = CATS[id].income ? "in" : "out"; reopenAdd(); }
  else if (ctx.from === "tx" && S.txns[ctx.id]) { S.txCat[ctx.id] = id; render._dirty = true; openTx(ctx.id); }
  else { closeSheet(); render(); }
  toast(dup ? `Już jest: ${CATS[id].icon} ${CATS[id].name}` : `Nowa kategoria: ${CATS[id].icon} ${name}`);
}
function deleteCustomCat(id) {
  const c = S.customCats[id]; if (!c) return;
  const fb = c.income ? "inc_other" : "other";
  const snap = JSON.stringify({ cc: S.customCats, tc: S.txCat, mc: S.merchantCat, sp: S.splits });
  delete S.customCats[id];
  for (const m of [S.txCat, S.merchantCat]) for (const k of Object.keys(m)) if (m[k] === id) m[k] = fb;
  for (const ps of Object.values(S.splits)) for (const p of ps) if (p.cat === id) p.cat = fb;
  applyCustomCats(); save(); render();
  toast(`Usunięta: ${c.name} (wpisy przeszły do „${CATS[fb].name}”)`, () => { const o = JSON.parse(snap); S.customCats = o.cc; S.txCat = o.tc; S.merchantCat = o.mc; S.splits = o.sp; applyCustomCats(); save(); render(); });
}
function customCatsCard() {
  const cc = Object.entries(S.customCats);
  return `<div class="card">
    <h2>Twoje kategorie</h2>
    ${cc.length ? cc.map(([id, c]) => `<div class="field"><span>${c.icon} ${esc(c.name)} <span class="mini-sub">${c.income ? "wpływ" : "wydatek"}</span></span><button class="xs" data-catdel="${id}" aria-label="Usuń kategorię ${esc(c.name)}">×</button></div>`).join("")
      : '<p class="note" style="margin:0 0 10px">Brakuje Ci jakiejś kategorii? Dodaj własną, np. „Pies” albo wpływ „Sprzedaż na OLX”.</p>'}
    <button class="btn ghost" data-newcat="settings">＋ Nowa kategoria</button>
  </div>`;
}

function settingsView() {
  const accs = Object.entries(S.accounts);
  const n = Object.keys(S.txns).length;
  const ld = Object.values(S.txns).reduce((m, t) => t.date > m ? t.date : m, "");
  return `<div style="height:16px"></div>
  ${installCard()}
  <div class="card">
    <h2>Import z ING</h2>
    <p class="note" style="margin:0 0 12px">${n ? `W telefonie: <b>${n}</b> transakcji, najnowsza z ${ld}.` : "Brak danych."} Kolejne pliki możesz wczytywać spokojnie: duplikaty są pomijane, a transakcje „oczekujące” zastępowane zaksięgowanymi.</p>
    <button class="btn" data-act="import">Wczytaj plik CSV z ING</button>
  </div>
  ${customCatsCard()}
  <div class="card">
    <h2>Ustawienia</h2>
    <div class="field"><span>Licz wydatki od</span><input type="date" id="startDate" value="${S.startDate}"></div>
    <div class="field"><span>🎾 Hala (lis–mar), zł/h</span><input type="number" inputmode="decimal" id="tRate" value="${S.tennis.rate}" style="width:90px;font:inherit;padding:6px 8px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--text)"></div>
    <div class="field"><span>🎾 Sezon letni (kwi–paź), zł/h</span><input type="number" inputmode="decimal" id="tSummer" value="${S.tennis.summer ?? 80}" style="width:90px;font:inherit;padding:6px 8px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--text)"></div>
    <div class="field"><span>🎾 Rabat za kartę Multisport</span><input type="number" inputmode="decimal" id="tMs" value="${S.tennis.ms}" style="width:90px;font:inherit;padding:6px 8px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--text)"></div>
    ${accs.map(([name, a]) => `<div class="field"><span style="font-size:14px">${esc(name)}</span>
      <span class="seg"><button data-acctype="${esc(name)}" data-t="personal" aria-pressed="${a.type === "personal"}">Osobiste</button><button data-acctype="${esc(name)}" data-t="business" aria-pressed="${a.type === "business"}">Firma</button></span></div>`).join("")}
  </div>
  <div class="card">
    <h2>Twoje reguły</h2>
    <p class="note" style="margin:0 0 8px">${Object.keys(S.merchantCat).length} zapamiętanych sklepów, ${Object.keys(S.txCat).length} ręcznie zmienionych transakcji, ${Object.keys(S.notes || {}).length} notatek.</p>
    <button class="btn ghost" data-act="export">${NATIVE ? "Zapisz kopię zapasową" : "Skopiuj kopię zapasową"}</button>
    <button class="btn ghost" data-act="restore">Przywróć z kopii</button>
    <button class="btn ghost" data-act="wipe" style="color:#d33">Usuń wszystkie dane z telefonu</button>
  </div>
  <p class="note" style="text-align:center;margin:12px 0 20px">Dane są tylko w pamięci tego telefonu i nigdzie nie są wysyłane.${NATIVE ? " Jedyny wyjątek: kopia iCloud telefonu, jeśli masz ją włączoną." : ""}</p>`;
}

/* ============================================================
   Arkusz: zmiana kategorii transakcji
   ============================================================ */
function openTx(id) {
  const raw = S.txns[id];
  if (!raw) return;
  const t = ENRICHED.find(x => x.id === id) || Object.assign({}, raw, classify(raw));
  const manual = raw.src === "manual";
  const cats = Object.keys(CATS);
  const same = manual ? 1 : ENRICHED.filter(x => x.mkey === t.mkey && !x.part && !x.virtual).length;
  const parts = S.splits[id] || [];
  const rest = raw.amount + parts.reduce((s, p) => s + p.amt, 0);
  const amtTxt = `<span class="num" style="font-weight:600;color:var(--text)">${raw.amount > 0 ? "+" : "−"}${money(Math.abs(raw.amount), true).replace("-", "")}</span> · ${dayLabel(raw.date)}`;
  openSheet(esc(t.merchant), amtTxt, `
    <div class="field" style="padding-top:0"><span>Nazwa</span><input class="inp" id="mName" data-id="${esc(id)}" value="${esc(t.merchant)}" style="width:60%"></div>
    ${manual ? `
    <div class="field"><span>Kwota (zł)</span><input class="inp" id="mAmt" data-id="${esc(id)}" type="number" inputmode="decimal" step="0.01" value="${Math.abs(raw.amount)}" style="width:120px"></div>
    <div class="field"><span>Data</span><input class="inp" id="mDate" data-id="${esc(id)}" type="date" value="${raw.date}"></div>
    ${raw.amount < 0 ? `<label class="check" style="margin:6px 0 10px"><input type="checkbox" id="mCash" data-id="${esc(id)}" ${raw.cash ? "checked" : ""}> Zapłacone gotówką z bankomatu (nie liczę drugi raz)</label>` : ""}` : ""}
    <textarea id="noteText" data-id="${esc(id)}" rows="2" placeholder="${t.cat === "cash" ? "Na co poszła ta gotówka? Albo dodaj wydatek przyciskiem +" : "Notatka (opcjonalnie)"}" style="width:100%;font:inherit;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--text);margin:6px 0 10px">${esc(t.note)}</textarea>
    ${same > 1 ? `<label class="check"><input type="checkbox" id="applyAll" ${!t.person ? "checked" : ""}> Zastosuj do wszystkich z „${esc(t.merchant)}” (${same})</label>` : ""}
    <div class="catgrid">${cats.map(c => `<button class="catbtn" data-setcat="${c}" data-id="${esc(id)}" aria-pressed="${t.cat === c}"><span>${CATS[c].icon}</span><span>${esc(CATS[c].name)}</span></button>`).join("")}<button class="catbtn" data-newcat="tx" data-id="${esc(id)}"><span>＋</span><span>Nowa kategoria</span></button></div>
    ${!manual && raw.amount < 0 ? `
    <details class="split" ${parts.length ? "open" : ""}><summary>✂️ Podziel na części${parts.length ? ` (${parts.length + 1})` : " (np. zakupy + drogeria)"}</summary>
      ${parts.map((p, i) => `<div class="field"><span>${CATS[p.cat].icon} ${CATS[p.cat].name}</span><span class="num">${money(p.amt, true)}<button class="xs" data-splitdel="${i}" data-id="${esc(id)}" aria-label="Usuń część">×</button></span></div>`).join("")}
      <div class="field"><span>${CATS[t.cat].icon} Reszta: ${CATS[t.cat].name}</span><b class="num">${money(-rest, true)}</b></div>
      <div class="qa-row" style="margin:6px 0 10px"><input class="inp" id="spAmt" type="number" inputmode="decimal" step="0.01" placeholder="kwota części">
        <select class="inp" id="spCat">${SPEND_CATS.filter(c => c !== "unknown").map(c => `<option value="${c}">${CATS[c].icon} ${CATS[c].name}</option>`).join("")}</select></div>
      <button class="btn ghost" data-act="splitAdd" data-id="${esc(id)}" style="margin-bottom:10px">Odetnij tę część</button>
    </details>` : ""}
    <div class="kv">
      ${manual ? `<span>Wpisane</span><b>${esc(raw.title)}</b>` : `
      <span>Kontrahent</span><b>${esc(raw.contractor)}</b>
      <span>Tytuł</span><b>${esc(raw.title)}</b>`}
      ${t.cat === "tennis" && raw.amount < 0 ? `<span>Tenis</span><b>${tennisLabel(-raw.amount, raw.date)} (cennik ${money(tennisRate(raw.date))}/h)</b>` : ""}
      ${manual ? "" : `<span>Konto</span><b>${esc(raw.account)}${raw.pending ? " · oczekuje na zaksięgowanie" : ""}</b>`}
    </div>
    <div style="height:14px"></div>
    <button class="btn ghost" data-act="close">Gotowe</button>
    ${manual ? `<button class="btn ghost" data-act="delTx" data-id="${esc(id)}" style="color:#d33">Usuń ten wpis</button>` : ""}`);
}

/* ============================================================
   Szybkie dodawanie: „tenis 500 gotówką”, „pizza 64 wczoraj”, „+60 Bartek za kort”
   ============================================================ */
const QUICK_KW = [
  [/TENIS|KORT|SPARING/, "tennis"],
  [/PALIW|BENZYN|TANKOW|DIESEL|\bROPA\b|\bLPG\b|ORLEN|\bBP\b|SHELL|MOYA|CIRCLE K/, "fuel"],
  [/OBIAD|PIZZ|KEBAB|RESTAURAC|JEDZENIE|KNAJP|\bKAWA|KAWIARN|KARCZM|BURGER|LUNCH|SUSHI|MCDONALD|\bKFC\b|\bLODY|SNIADANI|KOLACJ|ZAPIEKAN/, "eatout"],
  [/ZAKUP|SPOZYW|BIEDR|LIDL|ZABK|KAUFLAND|AUCHAN|CARREFOUR|\bDINO\b|NETTO|STOKROTK|WARZYW|PIEKARN|MIESN|\bTARG/, "groceries"],
  [/SILOWN|BASEN|SQUASH|PADEL|ROWER|NARTY|SKIPASS|KARNET|TRENING|BADMINTON|PILK|SPORT/, "sport"],
  [/MECHANIK|MYJNI|OPON|WARSZTAT|PARKING|PARKOMAT|AUTOSTRAD|PRZEGLAD|\bOLEJ|WULKANIZ|\bAUTO\b/, "car"],
  [/LEKARZ|APTEK|\bLEKI|DENTYST|FIZJO|MASAZ|OKULIST|BADANI/, "health"],
  [/UBRAN|\bBUTY|KURTK|SPODNI|KOSZUL|BLUZ|SKARPET/, "clothes"],
  [/DROGERI|ROSSMANN|HEBE|CHEMI|MEBL|CASTORAM|LEROY|\bOBI\b|IKEA|NARZEDZ|FRYZJER|BARBER/, "home"],
  [/KINO|KONCERT|BILET|WYJAZD|HOTEL|NOCLEG|PIWO|\bBAR\b|IMPREZ|\bKLUB|TEATR|\bGRY\b|WAKACJ|BOWLING|URLOP/, "fun"],
  [/PREZENT|URODZIN|IMIENIN|SLUB|WESEL|KWIAT/, "gifts"],
  [/RACHUN|\bPRAD|\bGAZ\b|CZYNSZ|PODATEK|\bZUS\b|\bWODA|SMIECI|TELEFON|INTERNET/, "bills"],
  [/ABONAMENT|SUBSKRYP|NETFLIX|SPOTIFY|YOUTUBE/, "subs"],
  [/UBEZPIECZ|POLISA|\bOC\b/, "insurance"],
  [/ALLEGRO|AMAZON|ELEKTRON|\bTEMU\b|ZALANDO|MEDIA EXPERT|\bRTV/, "shopping"],
  [/^DLA |POZYCZ|ODDALEM|ODDALAM/, "people"],
];
const isoDay = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
function parseQuick(text) {
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  const drop = new Array(tokens.length).fill(false);
  let amount = null, date = null, cash = null, plus = /^\s*\+/.test(text);
  const DAYS = ["NIEDZIEL", "PONIEDZIAL", "WTOR", "SROD", "CZWART", "PIAT", "SOBOT"];
  tokens.forEach((w, i) => {
    const n = norm(w).replace(/[,;!?]+$/, "");
    let m;
    if ((m = n.match(/^(\d{1,2})[.\/](\d{1,2})(?:[.\/](\d{2,4}))?$/))) {
      const y = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : today.getFullYear();
      date = `${y}-${String(m[2]).padStart(2, "0")}-${String(m[1]).padStart(2, "0")}`; drop[i] = true;
    }
    else if (amount === null && (m = n.match(/^([+-]?)(\d+(?:[.,]\d{1,2})?)(ZL|PLN|ZLOTYCH|ZLOTE|K)?$/))) {
      amount = parseFloat(m[2].replace(",", ".")) * (m[3] === "K" ? 1000 : 1); if (m[1] === "+") plus = true; drop[i] = true;
    }
    else if (/^(ZL|PLN|ZLOTYCH|ZLOTE|ZLOTY)$/.test(n)) drop[i] = true;
    else if (/^(DZIS|DZISIAJ)$/.test(n)) { date = isoDay(today); drop[i] = true; }
    else if (n === "WCZORAJ") { date = isoDay(new Date(today - 864e5)); drop[i] = true; }
    else if (n === "PRZEDWCZORAJ") { date = isoDay(new Date(today - 2 * 864e5)); drop[i] = true; }
    else if (DAYS.some(d => n.startsWith(d)) && n.length >= 4) {
      const want = DAYS.findIndex(d => n.startsWith(d)); const back = (today.getDay() - want + 7) % 7;
      date = isoDay(new Date(today - back * 864e5)); drop[i] = true;
    }
    else if (/^(GOTOW|CASH|KESZ)/.test(n)) { cash = true; drop[i] = true; }
    else if (/^(KART|BLIK|PRZELEW)/.test(n)) { cash = false; drop[i] = true; }
  });
  // „za gotówkę”, „w sobotę”: przyimek przed usuniętym słowem też wylatuje
  tokens.forEach((w, i) => { if (/^(ZA|W|WE|NA|PRZEZ)$/.test(norm(w)) && (drop[i + 1] || i === tokens.length - 1)) drop[i] = true; });
  const desc = tokens.filter((_, i) => !drop[i]).join(" ").replace(/^[+\-–,\s]+|[,\s]+$/g, "");
  const hay = norm(desc);
  if (/^(DOSTAL|WPLYW|ODDAL|ODDALA|ZWROT OD|PRZYCHOD|SPRZEDAL|SPRZEDAZ|ZAROBIL|WYGRAL)/.test(hay) || / ODDAL(A)? /.test(" " + hay + " ")
    || /(^| )OD (MAMY|TATY|BABCI|DZIADKA|RODZICOW|BRATA|SIOSTRY|SZEFA)( |$)|W PREZENCIE|NA URODZINY OD/.test(hay)) plus = true;
  let cat = null;
  for (const [re, c] of QUICK_KW) if (re.test(hay)) { cat = c; break; }
  if (!cat) for (const [re, , c] of RULES) if (re.test(hay)) { cat = c; break; }
  const spendCat = cat && !CATS[cat]?.income ? cat : null;
  if (plus && !CATS[cat]?.income && (!cat || cat === "people" || cat === "gifts")) cat = incomeGuess(desc);
  if (!cat) cat = "other";
  return { amount, date: date || isoDay(today), cash: cash ?? !plus, cashWord: cash === true, plus, cat, spendCat, desc: desc ? desc[0].toUpperCase() + desc.slice(1) : "" };
}

function incomeGuess(desc) {
  const h = norm(desc || "");
  if (/PREZENT|URODZIN|IMIENIN|SWIET|GWIAZDK|OD MAMY|OD TATY|OD BABCI|OD DZIADK|OD RODZIC|KOPERT/.test(h)) return "inc_gift";
  if (/WYPLAT|PENSJ|PREMI/.test(h)) return "inc_salary";
  if (/FAKTUR|ZLECENI/.test(h)) return "inc_invoice";
  for (const [k, c] of Object.entries(S.customCats)) if (c.income && h.includes(norm(c.name))) return k;
  return "inc_other";
}
let QA = null;
function recentManual() {
  const seen = new Set(), out = [];
  for (const t of Object.values(S.txns).filter(t => t.src === "manual").sort((a, b) => (b.created || 0) - (a.created || 0))) {
    const k = norm(t.contractor); if (seen.has(k)) continue; seen.add(k); out.push(t); if (out.length >= 6) break;
  }
  return out;
}
function reopenAdd() { const keep = QA; openAdd(); QA = keep; const i = $("#qaText"); if (i) i.value = QA.text; updateQa(); }
function openAdd() {
  QA = { text: "", catManual: null, dateManual: null, cashManual: null, kind: null };
  const rec = recentManual();
  openSheet("Dodaj wydatek", "Napisz jak do kumpla, resztę zgadnę.", `
    <div class="seg" style="margin:2px 0 10px" id="qaKind"><button data-qakind="out" aria-pressed="true">Wydatek</button><button data-qakind="in" aria-pressed="false">Wpływ</button></div>
    <input class="search qa-input" id="qaText" placeholder="np. tenis 500 gotówką" autocomplete="off" enterkeyhint="done">
    ${rec.length ? `<div class="chips-wrap" id="qaRecent">${rec.map(t => `<button class="choice" data-qfill="${esc(t.contractor)}">${CATS[S.txCat[t.id] || "other"].icon} ${esc(t.contractor)}</button>`).join("")}</div>` : ""}
    <div id="qaPreview"></div>`);
  updateQa();
  focusField("#qaText");
}
function qaState() {
  const p = parseQuick(QA.text);
  const plus = QA.kind ? QA.kind === "in" : p.plus;
  let cat = QA.catManual || p.cat;
  if (plus !== !!CATS[cat]?.income) cat = plus ? incomeGuess(p.desc) : (p.spendCat || "other");
  return Object.assign(p, { plus, cat, date: QA.dateManual || p.date, cash: QA.cashManual ?? (plus ? p.cashWord : p.cash) });
}
function updateQa() {
  const box = $("#qaPreview"); if (!box) return;
  const q = qaState();
  const own = Object.keys(S.customCats).filter(k => !!CATS[k]?.income === q.plus);
  const pick = q.plus ? ["inc_gift", "inc_other", "inc_salary", "inc_invoice", ...own] : ["tennis", "eatout", "groceries", "fuel", "sport", "fun", "car", "home", "health", "clothes", "gifts", "people", "bills", ...own, "other"];
  if (!pick.includes(q.cat)) pick.unshift(q.cat);
  document.querySelectorAll("#qaKind button").forEach(b => b.setAttribute("aria-pressed", String((b.dataset.qakind === "in") === q.plus)));
  const h = $("#sheet h3"); if (h) h.textContent = q.plus ? "Dodaj wpływ" : "Dodaj wydatek";
  box.innerHTML = `
    <div class="qa-amt num ${q.plus ? "plus" : ""}">${q.amount ? (q.plus ? "+" : "−") + money(q.amount, q.amount % 1 !== 0) : "— zł"}</div>
    <div class="qa-desc">${CATS[q.cat].icon} ${esc(q.desc || CATS[q.cat].name)} · ${dayLabel(q.date)}${q.cash ? " · 💵 gotówka" : ""}</div>
    <div class="chips-wrap">${pick.map(c => `<button class="choice" data-qacat="${c}" aria-pressed="${q.cat === c}">${CATS[c].icon} ${esc(CATS[c].name)}</button>`).join("")}<button class="choice" data-newcat="qa">＋ Własna</button></div>
    <div class="qa-row"><input class="inp" type="date" id="qaDate" value="${q.date}">
      <label class="check" style="padding:8px 10px"><input type="checkbox" id="qaCash" ${q.cash ? "checked" : ""}> ${q.plus ? "Do ręki (gotówka)" : "Gotówką"}</label></div>
    <button class="btn" data-act="qaGo" ${q.amount ? "" : "disabled style=\"opacity:.45\""}>Dodaj${q.amount ? " " + money(q.amount, q.amount % 1 !== 0) : ""}</button>
    <div class="qa-hint">${q.plus ? "Wpływ doliczę do „Wpływy” na przeglądzie. Np. „200 od mamy w prezencie” albo „150 za OLX”." : q.cash ? "Gotówka z bankomatu jest już policzona, więc tę kwotę przesunę z „Gotówki” do kategorii " + esc(CATS[q.cat].name) + "." : "Wpływ: przełącz na górze albo zacznij od „+”."} Rozumiem też: wczoraj, w sobotę, 14.12.</div>`;
}
function addManual() {
  const q = qaState();
  if (!q.amount) { toast("Wpisz kwotę, np. tenis 500"); return; }
  const id = "m" + Date.now().toString(36);
  S.txns[id] = { id, src: "manual", created: Date.now(), date: q.date, bookDate: q.date, contractor: q.desc || CATS[q.cat].name, rawContractor: q.desc || CATS[q.cat].name, title: QA.text.trim(), cpAccount: "", details: "RĘCZNIE", txnNo: "", amount: q.plus ? q.amount : -q.amount, currency: "PLN", account: q.cash ? "Gotówka" : "Wpisane ręcznie", balance: "", pending: false, cash: q.cash && !q.plus };
  S.txCat[id] = q.cat;
  if (q.date < S.startDate) toast("Uwaga: data przed początkiem liczenia (" + S.startDate + ")");
  save(); buzz();
  render._dirty = true; closeSheet();
  toast(`Dodane: ${CATS[q.cat].icon} ${q.desc || CATS[q.cat].name} ${q.plus ? "+" : ""}${money(q.amount, q.amount % 1 !== 0)}`, () => { delete S.txns[id]; delete S.txCat[id]; save(); render(); });
}

function openSheet(title, sub, body) {
  $("#sheet").innerHTML = `<div class="grab"></div>
    <div class="sheet-head"><div><h3>${title}</h3>${sub ? `<div class="sub" style="margin:0">${sub}</div>` : ""}</div>
    <button class="xbtn" data-act="close" aria-label="Zamknij">×</button></div>
    <div style="height:8px"></div>${body}`;
  const wasOpen = $("#sheet").classList.contains("open");
  $("#sheet").classList.add("open"); $("#scrim").classList.add("open");
  $("#sheet").scrollTop = 0;
  if (!wasOpen) pushLayer("sheet");
}
// iOS pokazuje klawiaturę tylko, gdy focus() pada od razu w obsłudze stuknięcia
function focusField(sel) { if (IOS) $(sel)?.focus({ preventScroll: true }); else setTimeout(() => $(sel)?.focus(), 250); }
function closeSheetNow() { $("#sheet").classList.remove("open"); $("#scrim").classList.remove("open"); if (render._dirty) { render._dirty = false; render(); } }
function closeSheet() { if ($("#sheet").classList.contains("open")) popLayer(); }

/* Nawigacja warstwami: przycisk „wstecz” w Androidzie zamyka okienko,
   potem wraca z kategorii do przeglądu, potem z innej zakładki do przeglądu */
function pushLayer(kind) { history.pushState({ layer: kind }, ""); }
function popLayer() { if (history.state && history.state.layer) history.back(); else applyBack(); }
function applyBack() {
  if ($("#sheet").classList.contains("open")) closeSheetNow();
  else if (ui.catDetail) { ui.catDetail = null; render(); }
  else if (ui.view !== "overview") { ui.view = "overview"; render(); scrollTo(0, 0); }
}
addEventListener("popstate", applyBack);
addEventListener("keydown", e => { if (e.key === "Escape") popLayer(); else if (e.key === "Enter" && e.target.id === "qaText") { e.preventDefault(); addManual(); } else if (e.key === "Enter" && e.target.id === "ncName") { e.preventDefault(); saveNewCat(); } });
function goView(v) {
  if (v === ui.view && !ui.catDetail) return;
  if (v === "overview") { popLayer(); return; }
  if (ui.view === "overview" && !ui.catDetail) pushLayer("tab");
  else if (history.state && history.state.layer) history.replaceState({ layer: "tab" }, "");
  ui.view = v; ui.catDetail = null; ui.ibxOpen = null; render(); scrollTo(0, 0);
}

/* ============================================================
   Zdarzenia
   ============================================================ */
document.addEventListener("click", e => {
  const el = e.target.closest("button, [data-tx], [data-cat]");
  if (!el) return;
  const d = el.dataset;
  if (d.acc) { ui.acc = d.acc; ui.catDetail = null; render(); }
  else if (d.month !== undefined) { ui.month = d.month || null; render(); }
  else if (d.act === "close") closeSheet();
  else if (d.act === "undo") { const u = toast._undo; $("#toast").classList.remove("show", "undo"); toast._undo = null; if (u) { u(); toast("Cofnięte"); } }
  else if (d.act === "add") openAdd();
  else if (d.qacat) { QA.catManual = d.qacat; updateQa(); }
  else if (d.qfill !== undefined) { const i = $("#qaText"); i.value = d.qfill + " "; QA.text = i.value; QA.catManual = null; updateQa(); i.focus(); }
  else if (d.act === "qaGo") addManual();
  else if (d.lf) { ui.lf = d.lf; render(); }
  else if (d.splitdel !== undefined) { S.splits[d.id].splice(+d.splitdel, 1); if (!S.splits[d.id].length) delete S.splits[d.id]; save(); render(); openTx(d.id); }
  else if (d.act === "splitAdd") {
    const amt = Math.round(parseFloat(String($("#spAmt").value).replace(",", ".")) * 100) / 100, raw = S.txns[d.id];
    const used = (S.splits[d.id] || []).reduce((s, p) => s + p.amt, 0);
    if (!(amt > 0) || amt >= -raw.amount - used + 0.001) { toast("Część musi być mniejsza niż reszta (" + money(-raw.amount - used, true) + ")"); return; }
    (S.splits[d.id] ||= []).push({ amt, cat: $("#spCat").value }); save(); buzz(); render(); openTx(d.id);
    toast(`Odcięte: ${CATS[$("#spCat")?.value || "other"]?.icon || ""} ${money(amt, true)}`);
  }
  else if (d.act === "delTx") {
    if (el.dataset.armed) { const keep = S.txns[d.id], cat = S.txCat[d.id]; delete S.txns[d.id]; delete S.txCat[d.id]; save(); render._dirty = true; closeSheet(); toast("Wpis usunięty", () => { S.txns[d.id] = keep; if (cat) S.txCat[d.id] = cat; save(); render(); }); }
    else { el.dataset.armed = "1"; el.textContent = "Na pewno? Stuknij jeszcze raz"; setTimeout(() => { if (el.isConnected) { delete el.dataset.armed; el.textContent = "Usuń ten wpis"; } }, 4000); }
  }
  else if (d.qakind) { QA.kind = d.qakind; QA.catManual = null; QA.cashManual = null; updateQa(); }
  else if (d.newcat) openNewCat({ from: d.newcat, id: d.id });
  else if (d.nckind !== undefined) { NC.income = d.nckind === "1"; el.parentNode.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === el))); $("#ncName").placeholder = NC.income ? "np. Sprzedaż na OLX" : "np. Pies, Dziecko, Kursy"; }
  else if (d.ncicon) { NC.icon = d.ncicon; document.querySelectorAll("#ncIcons button").forEach(b => b.setAttribute("aria-pressed", String(b === el))); }
  else if (d.act === "ncSave") saveNewCat();
  else if (d.catdel) deleteCustomCat(d.catdel);
  else if (d.view) goView(d.view);
  else if (d.go) goView(d.go);
  else if (d.cat) { if (!ui.catDetail) pushLayer("detail"); ui.catDetail = d.cat; render(); scrollTo(0, 0); }
  else if (d.merchant) { ui.q = d.merchant; goView("list"); }
  else if (d.ibx) {
    const items = ENRICHED.filter(t => t.cat === "unknown" && t.mkey === d.ibx);
    if (items.length === 1) openTx(items[0].id);
    else { ui.ibxOpen = ui.ibxOpen === d.ibx ? null : d.ibx; render(); }
  }
  else if (d.tx) openTx(d.tx);
  else if (d.assign) {
    const prev = S.merchantCat[d.assign];
    S.merchantCat[d.assign] = d.c; save(); buzz();
    toast(`Zapamiętane: ${CATS[d.c].icon} ${CATS[d.c].name}`, () => { if (prev) S.merchantCat[d.assign] = prev; else delete S.merchantCat[d.assign]; save(); render(); }); render();
  }
  else if (d.setcat) {
    render._dirty = false;
    const t = ENRICHED.find(x => x.id === d.id) || Object.assign({}, S.txns[d.id], classify(S.txns[d.id]));
    const snap = { mc: { ...S.merchantCat }, tc: { ...S.txCat } };
    if ($("#applyAll")?.checked) {
      S.merchantCat[t.mkey] = d.setcat;
      for (const x of ENRICHED) if (x.mkey === t.mkey) delete S.txCat[x.id];
    } else S.txCat[t.id] = d.setcat;
    save(); buzz(); closeSheet(); toast(`${CATS[d.setcat].icon} ${CATS[d.setcat].name}`, () => { S.merchantCat = snap.mc; S.txCat = snap.tc; save(); render(); }); render();
  }
  else if (d.acctype) { S.accounts[d.acctype].type = d.t; save(); render(); }
  else if (d.act === "import") $("#file").click();
  else if (d.act === "back") popLayer();
  else if (d.act === "export") {
    if (NATIVE) { NATIVE({ type: "share", name: `finanse-kopia-${isoDay(new Date())}.json`, text: JSON.stringify(S) }); return; }
    // W ramce Claude pobieranie plików jest zablokowane, więc kopiujemy do schowka
    navigator.clipboard.writeText(JSON.stringify(S)).then(() => toast("Kopia skopiowana do schowka. Wklej ją np. do notatki."), () => {
      const blob = new Blob([JSON.stringify(S)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "finanse-kopia.json"; a.click();
    });
  }
  else if (d.act === "restore") {
    openSheet("Przywróć z kopii", "Wklej skopiowaną wcześniej kopię zapasową albo wybierz plik .json.", `
      <textarea id="restoreText" rows="6" style="width:100%;font:13px monospace;padding:10px;border-radius:12px;border:1px solid var(--line);background:var(--surface-2);color:var(--text)"></textarea>
      <div style="height:10px"></div>
      <button class="btn" data-act="restoreGo">Przywróć</button>
      <button class="btn ghost" data-act="restoreFile">Wybierz plik</button>`);
  }
  else if (d.act === "restoreFile") $("#backupFile").click();
  else if (d.act === "restoreGo") {
    try { restoreFrom($("#restoreText").value); closeSheet(); } catch { toast("To nie jest poprawna kopia"); }
  }
  else if (d.act === "wipe") {
    if (el.dataset.armed) { S = structuredClone(DEFAULT_STATE); save(); render._init = false; render(); toast("Dane usunięte"); }
    else { el.dataset.armed = "1"; el.textContent = "Na pewno? Stuknij ponownie, żeby usunąć"; setTimeout(() => { if (el.isConnected) { delete el.dataset.armed; el.textContent = "Usuń wszystkie dane z telefonu"; } }, 4000); }
  }
});
$("#scrim").addEventListener("click", closeSheet);
// przeciągnięcie okienka w dół też je zamyka
{ let y0 = null; const sh = $("#sheet");
  sh.addEventListener("touchstart", e => { y0 = sh.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
  sh.addEventListener("touchend", e => { if (y0 !== null && e.changedTouches[0].clientY - y0 > 90) closeSheet(); y0 = null; }); }
document.addEventListener("input", e => {
  if (e.target.id === "qaText") { QA.text = e.target.value; updateQa(); return; }
  if (e.target.id === "noteText") {
    const v = e.target.value.trim(); S.notes ||= {}; S.splits ||= {}; S.merchantName ||= {};
    if (v) S.notes[e.target.dataset.id] = v; else delete S.notes[e.target.dataset.id];
    save(); render._dirty = true; return;
  }
  if (e.target.id === "q") { ui.q = e.target.value; const pos = e.target.selectionStart; render(); const q = $("#q"); q.focus(); q.setSelectionRange(pos, pos); }
});
document.addEventListener("change", e => {
  const id = e.target.dataset.id, raw = id && S.txns[id];
  if (e.target.id === "qaDate") { QA.dateManual = e.target.value; updateQa(); return; }
  if (e.target.id === "qaCash") { QA.cashManual = e.target.checked; updateQa(); return; }
  if (e.target.id === "mName" && raw) {
    const v = e.target.value.trim();
    if (raw.src === "manual") { if (v) raw.contractor = raw.rawContractor = v; }
    else { const k = norm(classify(Object.assign({}, raw, { _noName: 1 })).mkey); if (v && v !== k) S.merchantName[k] = v; else delete S.merchantName[k]; }
    save(); render._dirty = true; $("#sheet h3").textContent = v || "—"; toast("Nazwa zmieniona"); return;
  }
  if (e.target.id === "mAmt" && raw) { const v = Math.abs(parseFloat(String(e.target.value).replace(",", "."))); if (v > 0) { raw.amount = raw.amount > 0 ? v : -v; save(); render._dirty = true; toast("Kwota zmieniona"); } return; }
  if (e.target.id === "mDate" && raw && e.target.value) { raw.date = raw.bookDate = e.target.value; save(); render._dirty = true; toast("Data zmieniona"); return; }
  if (e.target.id === "mCash" && raw) { raw.cash = e.target.checked; raw.account = raw.cash ? "Gotówka" : "Wpisane ręcznie"; save(); render._dirty = true; return; }
  const tk = { tRate: "rate", tSummer: "summer", tMs: "ms" }[e.target.id];
  if (tk && e.target.value !== "" && +e.target.value >= 0) { S.tennis[tk] = +e.target.value; save(); toast("Zapisane"); }
  if (e.target.id === "startDate" && e.target.value) { S.startDate = e.target.value; save(); render(); toast("Zakres zmieniony"); }
});
$("#file").addEventListener("change", e => {
  const files = [...e.target.files]; e.target.value = "";
  importFiles(files);
});
async function importFiles(files) {
  let added = 0, total = 0;
  for (const f of files) {
    try { const r = importParsed(parseING(await decodeFile(f))); added += r.added; total += r.total; }
    catch (err) { toast(`${f.name}: ${err.message}`); return; }
  }
  render._init = false; ui.view = "overview"; ui.catDetail = null; render();
  toast(`Wczytano ${total} transakcji (${added} nowych)`);
}
$("#backupFile").addEventListener("change", async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try { restoreFrom(await f.text()); closeSheet(); } catch { toast("To nie jest poprawny plik kopii"); }
});

function restoreFrom(txt) {
  const o = JSON.parse(txt);
  if (!o || typeof o.txns !== "object") throw new Error("bad");
  S = Object.assign(structuredClone(DEFAULT_STATE), o); delete S.bank; S.customCats ||= {}; applyCustomCats(); save(); render._init = false; render(); toast("Przywrócono kopię");
}

/* API do testów i przyszłej automatyzacji */
window.FH = { importText: txt => { const r = importParsed(parseING(txt)); render._init = false; render(); return r; }, state: () => S, enriched: () => ENRICHED, render: () => render() };

/* ============================================================
   Aplikacja na telefonie: instalacja, offline, „Udostępnij”
   ============================================================ */
let installEvt = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; render(); });
addEventListener("appinstalled", () => { installEvt = null; toast("Zainstalowano. Ikona „Finanse” jest na telefonie."); render(); });
document.addEventListener("click", async e => {
  if (!e.target.closest('[data-act="install"]') || !installEvt) return;
  installEvt.prompt(); await installEvt.userChoice; installEvt = null; render();
});

async function importShared() {
  if (!new URLSearchParams(location.search).has("share") || !("caches" in self)) return;
  history.replaceState(null, "", location.pathname);
  const cache = await caches.open("share-inbox");
  let added = 0, total = 0;
  for (const req of await cache.keys()) {
    const res = await cache.match(req);
    const name = decodeURIComponent(res.headers.get("x-name") || "plik.csv");
    try { const r = importParsed(parseING(await decodeFile(new Blob([await res.arrayBuffer()])))); added += r.added; total += r.total; }
    catch (err) { toast(`${name}: ${err.message}`); }
    await cache.delete(req);
  }
  if (total) { render._init = false; ui.view = "overview"; render(); toast(`Wczytano ${total} transakcji (${added} nowych)`); }
}

if ("serviceWorker" in navigator && location.protocol === "https:" || location.hostname === "127.0.0.1" || location.hostname === "localhost") {
  navigator.serviceWorker?.register("sw.js").catch(() => {}); // w ramce Claude jest zablokowany, i dobrze
}

render();
importShared();

/* ============================================================
   iPhone: klawiatura i okno natywne
   ============================================================ */
// klawiatura iOS zasłania dół strony zamiast ją zmniejszyć, więc podnosimy okienko nad nią
if (IOS && window.visualViewport) {
  const vv = window.visualViewport;
  const fit = () => {
    const kb = vv.scale > 1.01 ? 0 : Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop));
    document.documentElement.style.setProperty("--kb", (kb > 80 ? kb : 0) + "px");
  };
  vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit);
}
// wywoływane z ios/Finanse/WebViewController.swift, gdy ktoś otworzy CSV w aplikacji
function receiveFiles(files) {
  importFiles(files.map(f => new File([Uint8Array.from(atob(f.b64), c => c.charCodeAt(0))], f.name)));
}
if (NATIVE) NATIVE({ type: "ready" });
