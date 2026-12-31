"use strict";
/* ============================================================
   Kategorie
   ============================================================ */
const CATS = {
  fuel:       { name: "Paliwo", icon: "fuel" },
  groceries:  { name: "Spożywcze", icon: "basket" },
  tennis:     { name: "Tenis", icon: "tennis" },
  sport:      { name: "Sport", icon: "run" },
  eatout:     { name: "Jedzenie na mieście", icon: "fork" },
  bills:      { name: "Rachunki i telefon", icon: "receipt" },
  subs:       { name: "Subskrypcje i IT", icon: "screen" },
  car:        { name: "Auto", icon: "car" },
  health:     { name: "Zdrowie", icon: "pill" },
  clothes:    { name: "Ubrania", icon: "shirt" },
  home:       { name: "Dom i drogeria", icon: "home" },
  shopping:   { name: "Zakupy online i elektronika", icon: "box" },
  fun:        { name: "Rozrywka i wyjazdy", icon: "ticket" },
  loan:       { name: "Raty kredytu", icon: "bank" },
  cash:       { name: "Gotówka bez opisu", icon: "cash" },
  people:     { name: "Przelewy do osób", icon: "people" },
  gifts:      { name: "Prezenty", icon: "gift" },
  insurance:  { name: "Ubezpieczenia", icon: "shield" },
  bank:       { name: "Opłaty bankowe", icon: "bank" },
  other:      { name: "Inne", icon: "pin" },
  unknown:    { name: "Do sprawdzenia", icon: "question" },
  cashmove:   { name: "Konto ↔ gotówka", icon: "cash", excluded: true },
  oki:        { name: "OKI: wpłata / wypłata", icon: "sprout", excluded: true },
  invest:     { name: "Inwestycje: wpłata / wypłata", icon: "chart", excluded: true },
  transfer:   { name: "Przelewy własne", icon: "swap", excluded: true },
  smoke:      { name: "Nie palę → oszczędności", icon: "nosmoke", excluded: true },
  hold:       { name: "Blokady techniczne", icon: "pause", excluded: true },
  inc_salary: { name: "Wynagrodzenie", icon: "briefcase", income: true },
  inc_invoice:{ name: "Faktury (firma)", icon: "doc", income: true },
  inc_gift:   { name: "Pieniądze w prezencie", icon: "gift", income: true },
  inc_other:  { name: "Inne wpływy i zwroty", icon: "plus", income: true },
};
const ICON = {
  chart: '<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  sprout: '<path d="M12 21v-9M12 12.5c0-4-2.8-6.5-7.5-6.5 0 4.2 2.8 6.5 7.5 6.5zM12 10c0-3.8 2.7-6 7.5-6 0 4-2.7 6-7.5 6z"/>',
  wallet: '<path d="M4 7a2 2 0 0 1 2-2h11v3M4 7v11a2 2 0 0 0 2 2h14V8H6a2 2 0 0 1-2-1zM16.5 14h.01"/>',
  flag: '<path d="M6 21V4M6 5h11l-2.5 3.5L17 12H6"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  fuel: '<path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M15 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3M8 7h4"/>',
  basket: '<path d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8zM9 8V6a3 3 0 0 1 6 0v2"/>',
  tennis: '<circle cx="12" cy="12" r="8.5"/><path d="M5.6 6.4c3.2 2.2 3.2 9 0 11.2M18.4 6.4c-3.2 2.2-3.2 9 0 11.2"/>',
  run: '<circle cx="14.5" cy="4.5" r="1.8"/><path d="M6 20l3.5-5.5 3 2.5V21M7 10.5l3.5-3 3.5 1.5 2 3h3M10.5 7.5l-1 7"/>',
  fork: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 0-3 2-3 5s1 4 3 4v9"/>',
  receipt: '<path d="M7 3h10v18l-2-1.5-2 1.5-2-1.5L9 21l-2-1.5zM10 8h4M10 12h4M10 16h2"/>',
  screen: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>',
  car: '<path d="M4 17v-5l2.2-5.2A1.5 1.5 0 0 1 7.6 6h8.8a1.5 1.5 0 0 1 1.4.8L20 12v5zM4 12h16M7 17v2M17 17v2M7.5 14.5h1M15.5 14.5h1"/>',
  pill: '<path d="M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7zM7 7l7 7"/>',
  shirt: '<path d="M8 3L3 6l2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
  home: '<path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
  box: '<path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5zM3 7.5L12 12l9-4.5M12 12v9"/>',
  ticket: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM14 7v2M14 11v2M14 15v2"/>',
  cash: '<rect x="2.5" y="6" width="19" height="12" rx="1.5"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9.5v5M18 9.5v5"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.5a3 3 0 0 1 0 5.5M18 14.5c1.8.8 3 2.9 3 5.5"/>',
  gift: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-1-3-5-4-5-1.5S10 8 12 8zM12 8c1-3 5-4 5-1.5S14 8 12 8z"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/>',
  bank: '<path d="M3 9l9-5 9 5M5 9v9M10 9v9M14 9v9M19 9v9M3 20h18"/>',
  pin: '<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.9.7c0 1.7-2.4 2.1-2.4 3.8M12 17h.01"/>',
  swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
  nosmoke: '<path d="M3 15h13v3H3zM19 15v3M21 15v3M17 8c0-2 2-2 2-4M4 4l16 16"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="1.5"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
  doc: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8zM7.5 7.5h.01"/>',
  paw: '<circle cx="6.5" cy="10" r="1.8"/><circle cx="17.5" cy="10" r="1.8"/><circle cx="9.5" cy="5.5" r="1.8"/><circle cx="14.5" cy="5.5" r="1.8"/><path d="M12 12c-3 0-5 3.5-5 5.5S9 20.5 12 19.5s5 .5 5-2S15 12 12 12z"/>',
  baby: '<circle cx="12" cy="9" r="5"/><path d="M10 9h.01M14 9h.01M10.5 11.3c.8.6 2.2.6 3 0M7 21c0-2.8 2.2-5 5-5s5 2.2 5 5"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5M22 9v6"/>',
  book: '<path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/>',
  game: '<rect x="2.5" y="7" width="19" height="10" rx="5"/><path d="M7 10v4M5 12h4M15.5 11h.01M17.5 13h.01"/>',
  plane: '<path d="M21 4L3 11l7 2 2 7zM10 13l11-9"/>',
  beer: '<path d="M6 8h10v12H6zM16 10h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2M6 8a3 3 0 0 1 5-2.2A3 3 0 0 1 16 8M9.5 11v6M12.5 11v6"/>',
  scissors: '<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L20 18M8 15.5L20 6"/>',
  wrench: '<path d="M15 4a5 5 0 0 0-4.6 6.9L4 17.3V20h2.7l6.4-6.4A5 5 0 0 0 20 9l-3 1-2-2 1-3z"/>',
  coins: '<ellipse cx="9" cy="7" rx="6" ry="2.5"/><path d="M3 7v5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V7M9 14.5V17c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-5c0-1.4-2.7-2.5-6-2.5"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  chevL: '<path d="M15 5l-7 7 7 7"/>',
  chevR: '<path d="M9 5l7 7-7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  pencil: '<path d="M4 20l4-1 11-11-3-3L5 16z"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
};
const svg = (name, extra = "") => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"${extra}>${ICON[name] || ICON.tag}</svg>`;
const ico = cat => `<span class="ico">${svg(CATS[cat]?.icon)}</span>`;
// własne kategorie (S.customCats): wydatkowe wpadają przed „Inne”, wpływy na koniec
const BASE_CATS = WIT ? witCats(CATS) : { ...CATS };
let SPEND_CATS = [], SPENDS = new Set();
// S.goneCats = { usunięta wbudowana: dokąd idą jej wpisy }. Usunięta zostaje w CATS jako niewyliczalna: znika z list, ale nazwa i ikona dalej działają
const KEEPCATS = ["unknown", "other", "cash", "inc_other"];
const hasCat = c => Object.prototype.propertyIsEnumerable.call(CATS, c);
const liveCat = c => { for (let i = 0; i < 40 && S.goneCats[c]; i++) c = S.goneCats[c]; return c; };
function applyCustomCats() {
  const cc = S.customCats || {};
  for (const k of Reflect.ownKeys(CATS)) delete CATS[k];
  for (const [k, v] of Object.entries(BASE_CATS)) {
    if (k === "other") for (const [ck, c] of Object.entries(cc)) if (!c.income) CATS[ck] = { name: c.name, icon: ICON[c.icon] ? c.icon : "tag", custom: true };
    CATS[k] = v;
  }
  for (const [ck, c] of Object.entries(cc)) if (c.income) CATS[ck] = { name: c.name, icon: ICON[c.icon] ? c.icon : "coins", income: true, custom: true };
  for (const k of Object.keys(S.goneCats)) if (BASE_CATS[k]) Object.defineProperty(CATS, k, { value: BASE_CATS[k], enumerable: false, configurable: true });
  SPEND_CATS = Object.keys(CATS).filter(k => !CATS[k].excluded && !CATS[k].income); SPENDS = new Set(SPEND_CATS);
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

const GATEWAY = /KRAJOWY INTEGRATOR PLATNOSCI|PAYPRO|PAYU|AUTOPAY|PAYNOW|NUVEI|PRZELEWY24|DOTPAY|TPAY|BLUE MEDIA|ESPAGO|STRIPE/;

/* ============================================================
   Stan + zapis w telefonie
   ============================================================ */
const KEY = "fh.v1" + KSUF, KEYR = "fh.r" + KSUF;
let SAVES = 0, SPLIT = false;
const DEFAULT_STATE = { txns: {}, accounts: {}, owner: "", merchantCat: {}, txCat: {}, notes: {}, splits: {}, merchantName: {}, tennis: { rate: 100, summer: 80, ms: 15 }, customCats: {}, goneCats: {}, startDate: "2026-09-01",
  v: 2, cash: null, bal: {}, edits: {}, trash: {}, assets: {}, goals: [], buys: {}, keep: {}, catView: { sort: "desc", ref: "usual" },
  oki: {}, okiMap: {}, biz: null, slack: 6, more: {}, needs: {}, car: null, split: null, bud: null, ui: UI0, tpl: null, watch: {}, dca: 0, receipts: {}, foodCat: {},
  net: { quotes: 1, at: 0, try: 0, tennis: 0, bied: { on: 0, at: 0, try: 0, st: "", drop: {} } }, quotes: {}, xtb: { at: null, acc: {} }, games: {}, gameLog: [], year: null, trip: null, wait: {}, owed: {}, asked: {}, dates: {}, held: {}, srcMain: "wallet", walletAt: 0, presets: {}, routes: {}, routeN: {}, drives: {} }; // opis pól: README, „Model danych”
if (WIT) { Object.assign(DEFAULT_STATE, witState()); PURPOSE_RULES.unshift(...WWORDS); RULES.unshift(...WWORDS.map(([re, c]) => [re, null, c])); }
let S = load();
S.tennis = Object.assign({ rate: 100, summer: 80, ms: 15 }, S.tennis);
S.notes ||= {}; S.splits ||= {}; S.merchantName ||= {};
S.customCats ||= {}; S.goneCats ||= {};
if (S.bank) { delete S.bank; save(); } // połączenie z bankiem zostało usunięte (razem z hasłem)
applyCustomCats();
let SEEN_BEFORE = S.lastSeen || 0;
addEventListener("visibilitychange", () => { if (document.hidden) { S.lastSeen = Date.now(); save(true); } else SEEN_BEFORE = S.lastSeen || 0; });
const MON_LOC = ["styczniu","lutym","marcu","kwietniu","maju","czerwcu","lipcu","sierpniu","wrześniu","październiku","listopadzie","grudniu"];
const ui = { view: "overview", month: null, range: null, acc: "all", day: null, catDetail: null, q: "", lf: "all", f: {}, page: false, stack: [], sim: null, catShow: "all", dash: S.ui.start === "last" ? S.ui.last : S.ui.start, bm: null };

function load() {
  try {
    const raw = localStorage.getItem(KEY); if (!raw) return structuredClone(DEFAULT_STATE);
    const s = withDefaults(JSON.parse(raw)), r = localStorage.getItem(KEYR); if (r) { s.receipts = JSON.parse(r); SPLIT = true; } return s;
  }
  catch { return structuredClone(DEFAULT_STATE); }
}
function withDefaults(o) { if (WIT) witUi(o.ui); const s = Object.assign(structuredClone(DEFAULT_STATE), o, { v: o.v || 1 }); s.ui = { ...structuredClone(UI0), ...s.ui }; return s; }
// paragony mają osobny klucz: przy codziennych zakupach to setki kB, których nie ma sensu przepisywać po każdym stuknięciu
// SAVES mówi, czy dane zmieniły się od ostatniego liczenia; save(true) to zapis samego wyglądu
function save(look) {
  if (!look) SAVES++; const r = S.receipts;
  try { if (!SPLIT) saveReceipts(); if (SPLIT) S.receipts = undefined; localStorage.setItem(KEY, JSON.stringify(S)); }
  catch { toast("Nie udało się zapisać w pamięci telefonu"); } finally { S.receipts = r; }
}
function saveReceipts() { SAVES++; try { localStorage.setItem(KEYR, JSON.stringify(S.receipts)); SPLIT = true; } catch { toast("Nie udało się zapisać paragonów"); } }

/* ============================================================
   Narzędzia
   ============================================================ */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const NORMS = new Map(), RULED = new Map();
function norm(s) { // te same teksty wracają przy każdym liczeniu, więc wynik zapamiętujemy
  s = String(s || ""); let v = NORMS.get(s); if (v === undefined) { if (NORMS.size > 3e4) NORMS.clear(); NORMS.set(s, v = norm1(s)); } return v;
}
const norm1 = s => s.replace(/ł/g, "l").replace(/Ł/g, "L").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/\s+/g, " ").trim();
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
function nearDay(d) {
  const today = isoDay(new Date());
  return d === today ? "dzisiaj" : d === addDays(today, -1) ? "wczoraj" : dayLabel(d);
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
const buzz = () => { try { navigator.vibrate && navigator.vibrate(12); } catch {} };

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

/* ============================================================
   Wyciągi i historia z ING w PDF (pdf.js w paczce aplikacji, bez internetu)
   ============================================================ */
const PDF_DATE = /^(\d{2})[.\-\/](\d{2})[.\-\/](\d{4})$|^(\d{4})-(\d{2})-(\d{2})$/;
const PDF_AMT = /^([+\-−–]?)\s?(\d{1,3}(?:[ \u00a0]\d{3})+|\d+)(?:,(\d{2}))?(\s?(?:PLN|zł|EUR|USD))?$/;
const isoDate = s => { const m = s.match(PDF_DATE); return m ? (m[4] ? `${m[4]}-${m[5]}-${m[6]}` : `${m[3]}-${m[2]}-${m[1]}`) : null; };
const pdfAmt = s => { const m = s.replace(/\u00a0/g, " ").trim().match(PDF_AMT); return m && (m[3] || m[4]) ? (m[1] && m[1] !== "+" ? -1 : 1) * parseFloat(m[2].replace(/ /g, "") + "." + (m[3] || "00")) : null; };
let pdfjs = null;
async function pdfRows(bytes) {
  // parser w głównym wątku: osobny Worker w WebView nie przechodzi przez lokalne pliki aplikacji
  if (!pdfjs) { await import("./vendor/pdf.worker.min.mjs"); pdfjs = await import("./vendor/pdf.min.mjs"); }
  const doc = await pdfjs.getDocument({ data: bytes, isEvalSupported: false, disableFontFace: true, useSystemFonts: false, stopAtErrors: false }).promise;
  const rows = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const width = page.getViewport({ scale: 1 }).width;
    const items = (await page.getTextContent()).items.filter(i => i.str && i.str.trim());
    // łączymy kawałki tekstu w wiersze po wysokości, a w wierszu w komórki po odstępach
    const lines = [];
    for (const it of items) {
      const x = it.transform[4], y = it.transform[5], h = Math.abs(it.transform[3]) || 8;
      let ln = lines.find(l => Math.abs(l.y - y) < Math.min(l.h, h) * 0.5);
      if (!ln) lines.push(ln = { y, h, items: [] });
      ln.items.push({ x, w: it.width || 0, str: it.str });
    }
    lines.sort((a, b) => b.y - a.y);
    for (const ln of lines) {
      ln.items.sort((a, b) => a.x - b.x);
      const cells = [];
      for (const it of ln.items) {
        const last = cells[cells.length - 1];
        if (last && it.x - (last.x + last.w) < Math.max(3, ln.h * 0.6)) { last.str += (it.x - (last.x + last.w) > 0.8 ? " " : "") + it.str; last.w = it.x + it.w - last.x; }
        else cells.push({ x: it.x, w: it.w, str: it.str });
      }
      rows.push({ page: p, width, y: ln.y, h: ln.h, cells: cells.map(c => ({ x: c.x / width, str: c.str.replace(/\s+/g, " ").trim() })).filter(c => c.str) });
    }
  }
  return rows;
}
const PDF_SKIP = /^(SALDO (POCZATKOWE|KONCOWE|OTWARCIA|ZAMKNIECIA|PO|DOSTEPNE)|SUMA|RAZEM|STRONA \d|DATA (TRANSAKCJI|KSIEGOWANIA)|LICZBA|OBROTY|WYCIAG|ZESTAWIENIE)/;
function parsePdfING(rows) {
  const all = rows.map(r => r.cells.map(c => c.str).join("  ")).join("\n");
  const res = { owner: "", accounts: [], range: null, txns: [] };
  // numer rachunku z nagłówka: dopasowujemy do konta z CSV, inaczej nowe konto „ING …1234”
  const nums = [...new Set((all.match(/\b\d{2}(?: ?\d{4}){6}\b/g) || []).map(n => n.replace(/ /g, "")))];
  const own = Object.entries(S.accounts).find(([, a]) => a.number && nums.includes(a.number));
  const accName = own ? own[0] : nums.length ? "ING …" + nums[0].slice(-4) : "Z PDF";
  if (!own) res.accounts.push({ name: accName, number: nums[0] || "" });
  const rng = all.match(/(\d{2}[.\-]\d{2}[.\-]\d{4}|\d{4}-\d{2}-\d{2})\s*[-–]\s*(\d{2}[.\-]\d{2}[.\-]\d{4}|\d{4}-\d{2}-\d{2})/);
  if (rng) res.range = [isoDate(rng[1]), isoDate(rng[2])];
  // transakcja zaczyna się wierszem z datą w pierwszej kolumnie i trwa do następnej daty
  const blocks = [];
  for (const r of rows) {
    if (!r.cells.length || PDF_SKIP.test(norm(r.cells.map(c => c.str).join(" ")))) continue;
    const d = r.cells[0] && isoDate(r.cells[0].str.split(" ")[0]);
    const hasAmt = r.cells.some(c => c.x > 0.45 && pdfAmt(c.str) !== null);
    const last = blocks[blocks.length - 1];
    // druga data pod spodem (księgowania) bez kwoty to dalszy ciąg tej samej transakcji
    if (d && r.cells[0].x < 0.3 && (hasAmt || !last || !last.amt || last.rows[0].page !== r.page)) blocks.push({ date: d, rows: [r], amt: hasAmt });
    else {
      // dalsze linie tej samej transakcji: ta sama strona i tuż pod spodem (stopka strony odpada)
      const prev = last && last.rows[last.rows.length - 1];
      if (!prev || prev.page !== r.page || prev.y - r.y > Math.max(prev.h, r.h) * 2.6) continue;
      last.rows.push(r); if (hasAmt) last.amt = true;
    }
  }
  const seen = {};
  for (const b of blocks) {
    const cells = b.rows.flatMap((r, ri) => r.cells.map(c => ({ ...c, ri })));
    const amts = cells.filter(c => c.x > 0.45 && pdfAmt(c.str) !== null);
    if (!amts.length) continue;
    const amtRow = amts.filter(c => c.ri === amts[0].ri).sort((a, c) => a.x - c.x);
    const amount = pdfAmt(amtRow[0].str), balance = amtRow.length > 1 ? amtRow[amtRow.length - 1].str : "";
    if (!amount) continue;
    const dates = cells.map(c => c.str.split(" ").map(isoDate).filter(Boolean)).flat();
    const text = cells.filter(c => c.x < amtRow[0].x && pdfAmt(c.str) === null).map(c => ({ ...c, str: c.str.split(" ").filter(w => !isoDate(w)).join(" ") })).filter(c => c.str);
    // kontrahent i tytuł w osobnych kolumnach (wyciąg) albo jeden pod drugim (historia)
    const colX = text[0]?.x ?? 0, inCol = c => Math.abs(c.x - colX) < 0.03;
    const oneCol = text.every(inCol);
    const who = oneCol ? text.filter(c => c.ri === text[0].ri) : text.filter(inCol);
    const first = who.map(c => c.str).join(" ");
    const rest = text.filter(c => !who.includes(c)).map(c => c.str).join(" ");
    if (PDF_SKIP.test(norm(first))) continue;
    const txnNo = (rest.match(/\b(?:NR TRANSAKCJI|NUMER TRANSAKCJI)[: ]*(\S+)/i) || [])[1] || "";
    const t = {
      src: "pdf", date: b.date, bookDate: dates[1] || b.date,
      contractor: first.replace(/\s+/g, " "), rawContractor: first,
      title: rest.replace(/\s+/g, " "), cpAccount: ((first + " " + rest).match(/\b\d{2}(?: ?\d{4}){6}\b/) || [""])[0].replace(/ /g, ""),
      details: /BLIK/i.test(first + rest) ? "P.BLIK" : /PRZELEW/i.test(first + rest) ? "PRZELEW" : "", txnNo,
      amount, currency: "PLN", account: accName, balance, pending: false,
    };
    const key = [t.date, t.amount, t.contractor, t.title, t.balance].join("|");
    seen[key] = (seen[key] || 0) + 1;
    t.id = "p" + hash(key + "|" + seen[key]);
    res.txns.push(t);
  }
  if (!res.txns.length) throw new Error("Nie znalazłem transakcji w tym PDF. Wyślij plik do poprawki odczytu albo użyj CSV.");
  return res;
}
async function importFile(name, blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) return { added: 0, total: 0, msg: await importXtb(name, bytes), page: "xtb" };
  const txt = /\.(json|csv|txt)$/i.test(name) || bytes[0] === 0x7b ? new TextDecoder().decode(bytes).replace(/^\uFEFF/, "") : "";
  if (txt.trimStart()[0] === "{" || txt.trimStart()[0] === "[") {
    let o; try { o = JSON.parse(txt); } catch { throw new Error("Nie umiem odczytać tego pliku"); }
    const r = parseReceiptJson(o); if (!r) throw new Error(o?.txns ? "To kopia zapasowa. Wczytaj ją przez „Przywróć z kopii”" : "To nie jest e-paragon"); return { added: 0, total: 0, msg: addReceipt(r), page: "receipts" };
  }
  const q = txt && parseQuotes(txt, name); if (q) return { added: 0, total: 0, msg: addQuotes(q), page: "invest" };
  const isPdf = bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46; // %PDF
  if (isPdf) {
    const rows = await pdfRows(bytes), lines = rows.map(r => r.cells.map(c => c.str).join(" "));
    if (lines.some(l => /PARAGON|SUMA PLN/.test(norm(l)))) { const r = parseReceiptText(lines); if (!r) throw new Error("Nie umiem odczytać tego paragonu. Spróbuj pliku JSON"); return { added: 0, total: 0, msg: addReceipt(r), page: "receipts" }; }
    return importParsed(parsePdfING(rows));
  }
  return importParsed(parseING(await decodeFile(new Blob([bytes]))));
}
function afterImport(added, total, last) {
  if (!total && last) { if (ui.page === last.page) render(); else { closeSheet(); openPage(last.page); } toast(last.msg); return; }
  render._init = false; ui.view = "overview"; ui.catDetail = null; render(); toast(`Wczytano ${total} transakcji (${added} nowych)`); checkOver();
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
  const gone = [];
  for (const [id, t] of Object.entries(S.txns)) {
    if (t.pending && accNames.has(t.account) && t.date >= range[0] && t.date <= range[1]) { gone.push(t); delete S.txns[id]; }
  }
  let added = 0;
  for (const t of p.txns) { if (S.trash[t.id]) continue; if (!before.has(t.id)) added++; S.txns[t.id] = t; }
  // zaksięgowana wersja „oczekującej” ma czasem inny identyfikator: kategoria, notatka i poprawki (albo usunięcie) idą za nią
  const waiting = gone.filter(t => !S.txns[t.id]).concat(Object.values(S.trash).map(x => x.t).filter(t => t.pending && accNames.has(t.account) && !p.txns.some(x => x.id === t.id)));
  for (const o of waiting) {
    const n = p.txns.find(t => !before.has(t.id) && S.txns[t.id] && !t._was && t.account === o.account && t.amount === o.amount && t.date === o.date); if (!n) continue;
    n._was = 1;
    if (S.trash[o.id]) { trashTx(n.id); S.trash[n.id].side = S.trash[o.id].side; delete S.trash[o.id]; }
    else for (const k of SIDE) if (S[k][o.id] !== undefined) { S[k][n.id] ??= S[k][o.id]; delete S[k][o.id]; }
  }
  for (const t of p.txns) delete t._was;
  updateBalances(p.txns);
  dedupeBank(); matchMoves();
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

function ruleOf(hay) { let r = RULED.get(hay); if (r === undefined) { if (RULED.size > 2e4) RULED.clear(); RULED.set(hay, r = RULES.find(([re]) => re.test(hay)) || null); } return r; }
function classify(t) {
  if (t.src === "manual") {
    const merchant = t.contractor || "Wydatek";
    return { merchant, mkey: "RECZNIE " + norm(merchant), cat: liveCat(S.txCat[t.id] || (t.amount > 0 ? "inc_other" : "other")), ruleCat: "other", purpose: "", person: false, note: (S.notes || {})[t.id] || "" };
  }
  // to, co wynika z samego opisu operacji, liczymy raz; Twoje zmiany kategorii i nazw nakładamy za każdym razem
  let b = RAW.get(t); if (!b || b.o !== S.owner || b.d !== t.date || b.a !== t.amount || b.c !== t.contractor || b.r !== t.rawContractor || b.t !== t.title || b.x !== t.details || b.n !== t.cpAccount || b.p !== t.pair || b.ac !== t.acc || b.own !== ownKey()) RAW.set(t, b = { ...describe(t), o: S.owner, d: t.date, a: t.amount, c: t.contractor, r: t.rawContractor, t: t.title, x: t.details, n: t.cpAccount, p: t.pair, ac: t.acc, own: ownKey() });
  let { merchant, cat } = b; const { mkey, purpose, person } = b;
  if (S.merchantName[mkey]) merchant = S.merchantName[mkey];
  const ruleCat = cat;
  // Dla przelewów do osób zapamiętana kategoria osoby działa tylko, gdy tytuł nic nie mówi
  if (S.merchantCat[mkey] && mkey !== "—" && !(person && b.said)) cat = S.merchantCat[mkey];
  if (S.txCat[t.id]) cat = S.txCat[t.id];
  cat = liveCat(cat);
  // wypłata i wpłata gotówki to przesunięcie własnych pieniędzy, nie wydatek; wydatkiem jest dopiero płatność gotówką
  if (cat === "cash") cat = "cashmove";
  if (!CATS[cat]) cat = t.amount > 0 ? "inc_other" : "unknown"; // np. usunięta własna kategoria
  return { merchant, mkey, cat, ruleCat, purpose, person, note: (S.notes || {})[t.id] || "" };
}
const RAW = new WeakMap();
const ownNow = () => classify._own || (classify._own = ownNumbers()), ownKey = () => { const o = ownNow(); return o._key ??= [...o].join(); };
// przelew na własne oszczędności poznajemy po nazwie konta albo tytule; Kasa Oszczędności (PKO, SKOK) to nazwa banku, a odsetki to zarobek
const toSavings = s => /\bOSZCZEDNOSC|\bOSZCZED\.|SMART SAVER/.test(s) && !/KAS\w* OSZCZ|ODSET|PODATEK/.test(s);
function describe(t) {
  const own = ownNow();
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
  else if (t.date >= "2027-01-01" && isTransfer && /\bOKI\b|OSOBISTE KONTO INWESTYC/.test(nc + " " + nt)) { cat = "oki"; merchant = titleCase(firstChunk) || "OKI"; }
  else if (/\bXTB\b|X-TRADE BROKERS/.test(nc + " " + nt)) { cat = "invest"; merchant = "XTB"; }
  else if (t.src === "notif" && (t.pair || /PRZELEW WEWNETRZN|MIEDZY (WLASNYMI|TWOIMI|SWOIMI)|NA WLASNE KONTO/.test(nt) || /OSZCZ/.test(norm(t.acc)) && !/ODSET|PODATEK/.test(nt))) { cat = "transfer"; merchant = "Przelew własny"; }
  else if (/PRZELEW WLASNY/.test(nt) || (t.cpAccount && own.has(t.cpAccount)) || (owner && nc.startsWith(owner))) { cat = "transfer"; merchant = "Przelew własny"; }
  else if (isTransfer && toSavings(nc + " | " + nt) && !(t.amount > 0 && /WYNAGRODZENIE|FAKTURA/.test(nt))) { cat = "transfer"; merchant = "Przelew własny"; }
  else if (/BLOKADA POD TRANS|ZWOLNIENIE BLOKADY/.test(nt)) { cat = "hold"; merchant = "Blokada BLIK"; }
  else if (/NALICZONE ODSETKI|PODATEK OD ODSET/.test(nt)) { cat = t.amount > 0 ? "inc_other" : "bank"; merchant = "Odsetki ING"; }
  else if (t.amount < 0 && /\bRATA KREDYTU|SPLATA (RATY |KREDYTU)/.test(nt)) { cat = "loan"; merchant = "Rata kredytu"; }
  else if (t.amount > 0 && /PLAN EMERYTALNY|\bPPK\b/.test(nc + " " + nt)) { cat = "inc_other"; merchant = "Zwrot z PPK"; }
  else if (t.amount > 0 && /WYNAGRODZENIE|PREMIA|WYROWNANIE WYN/.test(nt)) cat = "inc_salary";
  else if (t.amount > 0 && /FAKTURA/.test(nt)) cat = "inc_invoice";
  else if (t.amount < 0 && (/WYPLATA GOTOWKI|WYPLATA Z BANKOMATU/.test(nt) || norm(t.details) === "WYPLATA GOTOWKI")) { cat = "cash"; merchant = "Bankomat " + titleCase((t.rawContractor.split(/\s{2,}/)[0] || "").replace(/\d+/g, "").trim()); }
  else if (t.amount > 0 && (/WPLATA GOTOWK|WPLATOMAT/.test(nt) || norm(t.details) === "WPLATA GOTOWKI")) { cat = "cash"; merchant = "Wpłata gotówki"; }
  else if (isTransfer && !ruleOf(hay)) {
    // przelew do/od osoby: kategoria z tytułu, inaczej „Przelewy do osób” / „Inne wpływy”
    person = true;
    merchant = titleCase(firstChunk) || "—";
    purpose = purposeOf(t.title);
    cat = purposeCat() || (t.amount > 0 ? "inc_other" : "people");
  }
  else if (t.amount > 0 && !/ZWROT/.test(nt)) cat = "inc_other";
  else if (/PROWIZJA|OPLATA ZA/.test(nt)) { cat = "bank"; merchant = "Prowizja / opłata"; }

  if (!cat) {
    const r = ruleOf(hay); if (r) { cat = r[2]; if (r[1]) merchant = r[1]; }
  }
  if (!cat && t.amount > 0) cat = "inc_other"; // zwrot z nieznanego sklepu
  if (!cat) cat = "unknown";

  const mkey = norm(merchant); if (mkey === "—" && t.src === "notif" && ingFlow(t)) merchant = cap1(t.title.split(" · ")[0]); // bez nazwy, ale wiadomo, co to było
  return { merchant, mkey, cat, purpose, person, said: person && !!purposeCat() };
}

const ingFlow = t => Object.values(t.texts || {}).some(s => FLOW_RE.test(s));

let ENRICHED = [];
function enrich() {
  classify._own = null; const types = {}, typeOf = a => types[a] ??= accType(a);
  const base = Object.values(S.txns)
    .map(t => { const e = S.edits[t.id], x = e ? { ...t, ...e, edited: true } : t; return Object.assign({}, x, classify(x), { accType: typeOf(x.account) }); });
  if (!WIT) hintNotifs(base);
  const out = [];
  for (const t of base) {
    const parts = S.splits[t.id];
    if (parts && parts.length && t.amount < 0) {
      const used = parts.reduce((s, p) => s + p.amt, 0);
      out.push(Object.assign({}, t, { amount: +(t.amount + used).toFixed(2), splitParent: true }));
      parts.forEach((p, i) => out.push(Object.assign({}, t, { id: t.id + "#" + i, parentId: t.id, amount: -p.amt, cat: liveCat(p.cat), part: true })));
    } else out.push(t);
  }
  ENRICHED = out.sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : a.amount - b.amount);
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
    (opts.allMonths || (ui.range ? t.date >= ui.range.from && t.date <= ui.range.to : !ui.month || monthKey(t.date) === ui.month)) &&
    t.currency === "PLN");
}
function isSpend(t) { return SPENDS.has(t.cat); }
function spendOf(list) { return list.filter(isSpend).reduce((s, t) => s - t.amount, 0); }
function incomeOf(list) { return list.filter(t => CATS[t.cat]?.income).reduce((s, t) => s + t.amount, 0); }
// wynik ważny do następnej zmiany danych: ten sam rachunek potrzebny jest kilku sekcjom naraz
const kept = new Map();
function keep(name, f) { const day = isoDay(new Date()), x = kept.get(name); if (x && x.e === ENRICHED && x.s === SAVES && x.day === day) return x.v; const v = f(); kept.set(name, { e: ENRICHED, s: SAVES, day, v }); return v; }
const groupMonths = l => { const o = {}; for (const t of l) (o[monthKey(t.date)] ||= []).push(t); return o; };
const allMonths = () => [...keep("months", allMonths0)];
function allMonths0() {
  const set = new Set(ENRICHED.map(t => monthKey(t.date))); if (set.size) set.add(monthKey(dataEnd())); // nowy miesiąc od razu, z zerem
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
  const months = allMonths().filter(m => !S.startDate || m >= monthKey(S.startDate));
  if (months.length < 2) return [];
  const need = Math.min(3, months.length);
  const by = {};
  for (const t of ENRICHED) {
    if (!["bills", "subs", "insurance", "loan"].includes(t.cat) || !counted(t) || t.amount >= 0 || t.currency !== "PLN") continue;
    if (ui.acc !== "all" && t.accType !== ui.acc) continue;
    const m = (by[t.mkey] ||= { key: t.mkey, name: t.merchant, cat: t.cat, last: t.date, months: new Set(), sum: 0, n: 0 });
    m.months.add(monthKey(t.date)); m.sum -= t.amount; m.n++;
  }
  return Object.values(by).filter(m => m.months.size >= need)
    .map(m => ({ ...m, monthly: m.sum / m.months.size })).sort((a, b) => b.monthly - a.monthly);
}

const firstDate = () => ENRICHED.reduce((m, t) => !m || t.date < m ? t.date : m, "");
// dokąd sięgają dane: z włączonymi powiadomieniami do dziś, z samych plików do ostatniej transakcji
function dataEnd() {
  const ld = lastDate(), today = isoDay(new Date());
  return NATIVE && NATIVE.hasAccess() && today > ld ? today : ld;
}
// „Średnie licz od”: starsza historia jest do przeglądania, ale nie zaburza zwykłego miesiąca ani „Do sprawdzenia”
const counted = t => !S.startDate || t.date >= S.startDate;
const shortDate = d => `${+d.slice(8, 10)} ${MON_SHORT[+d.slice(5, 7) - 1]}`;
const addDays = (d, n) => { const x = new Date(d + "T12:00:00"); x.setDate(x.getDate() + n); return isoDay(x); };
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5) + 1;
function periodName() {
  if (!ui.range) return ui.month ? monthName(ui.month) : "cały okres";
  const { from, to } = ui.range, y = String(new Date().getFullYear());
  const yr = d => d.slice(0, 4) !== y ? " " + d.slice(0, 4) : "";
  return from === to ? shortDate(from) + yr(from) : `${shortDate(from)}${yr(from)} – ${shortDate(to)}${yr(to)}`;
}
function openPeriod() {
  const ms = allMonths(), end = dataEnd(), y = String(new Date().getFullYear());
  const r = ui.range || S.lastRange || { from: ui.month ? ui.month + "-01" : firstDate(), to: end };
  const preset = [["7 dni", addDays(end, -6)], ["30 dni", addDays(end, -29)], ["90 dni", addDays(end, -89)], ["Ten rok", end.slice(0, 4) + "-01-01"]];
  openSheet("Okres", "Miesiąc, szybki wybór albo własne daty.", `
    <div class="mlist">${ms.slice().reverse().slice(0, 12).map(m => `<button class="chip" data-month="${m}" aria-pressed="${!ui.range && ui.month === m}">${monthName(m).replace(/^./, c => c.toUpperCase())}${m.slice(0, 4) !== y ? " " + m.slice(0, 4) : ""}</button>`).join("")}</div>
    <h4 class="sh">Ostatnio</h4>
    <div class="mlist four">${preset.map(([n, from]) => `<button class="chip" data-range="${from}|${end}" aria-pressed="${!!ui.range && ui.range.from === from && ui.range.to === end}">${n}</button>`).join("")}</div>
    <h4 class="sh">Własny zakres</h4>
    <div class="range"><label>Od<input class="inp" type="date" id="rFrom" value="${r.from}"></label><label>Do<input class="inp" type="date" id="rTo" value="${r.to}"></label></div>
    <button class="btn" data-act="rangeGo">Pokaż ten zakres</button>
    <button class="btn ghost" data-month="">Cały okres, od ${shortDate(firstDate())} ${firstDate().slice(0, 4)}</button>`);
}
function setRange(from, to) { ui.month = null; ui.range = { from, to }; ui.catDetail = null; closeSheet(); render(); scrollTo(0, 0); }
function lastDate() { return ENRICHED.reduce((m, t) => t.date > m ? t.date : m, ""); }

/* ============================================================
   Renderowanie
   ============================================================ */
// nav: samo przejście między ekranami; gdy dane się nie zmieniły, nie liczymy ich od nowa
function render(nav) {
  if (nav !== true || enrich._at !== SAVES) { enrich(); enrich._at = SAVES; }
  const months = allMonths();
  if (ui.month && !months.includes(ui.month)) ui.month = null;
  if (months.length && !render._init) { ui.range = null; ui.month = months[months.length - 1]; render._init = true; }

  // miesiące
  const mi = ui.month ? months.indexOf(ui.month) : months.length;
  const yr = ui.month && ui.month.slice(0, 4) !== String(new Date().getFullYear()) ? " " + ui.month.slice(0, 4) : "";
  const shiftable = !!ui.range, fd = firstDate(), le = dataEnd();
  $("#month").innerHTML = months.length ? `<button class="mstep" data-mstep="-1" aria-label="Poprzedni okres" ${(shiftable ? ui.range.from <= fd : mi <= 0) ? "disabled" : ""}>${svg("chevL")}</button>
    <button class="mlabel" data-act="months" aria-label="Zmień okres, teraz: ${periodName()}">${ui.range ? periodName() : ui.month ? monthName(ui.month).replace(/^./, c => c.toUpperCase()) + yr : "Cały okres"}</button>
    <button class="mstep" data-mstep="1" aria-label="Następny okres" ${(shiftable ? ui.range.to >= le : !ui.month) ? "disabled" : ""}>${svg("chevR")}</button>` : "";
  const desk = ui.view === "overview" && (WIT || ENRICHED.length > 0) && !ui.catDetail, bud = desk && ui.dash === "budget";
  if (bud) { const b = budMonth(), first = S.bud?.start || b; $("#month").innerHTML = !S.bud ? "" : `<button class="mstep" data-p="bmstep" data-v="-1" aria-label="Poprzedni miesiąc" ${b <= first ? "disabled" : ""}>${svg("chevL")}</button><span class="mlabel still">${cap1(monthName(b))}${b.slice(0, 4) !== String(new Date().getFullYear()) ? `<small>${b.slice(0, 4)}</small>` : ""}</span><button class="mstep" data-p="bmstep" data-v="1" aria-label="Następny miesiąc" ${b > budNow() ? "disabled" : ""}>${svg("chevR")}</button>`; }
  $("#title").classList.toggle("sr", desk); $("#desk").classList.toggle("hidden", !desk); document.querySelectorAll("#desk button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === ui.dash)));
  $("#accs").classList.toggle("hidden", bud || !Object.values(S.accounts).some(a => a.type === "business"));
  document.querySelectorAll(".seg button[data-acc]").forEach(b => b.setAttribute("aria-pressed", b.dataset.acc === ui.acc));
  document.querySelectorAll("nav.tabs button[data-view]").forEach(b => b.dataset.view === ui.view ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  applyTheme();
  $("header").classList.toggle("hidden", ui.view === "settings" || !WIT && !ENRICHED.length || ui.page && !ui.catDetail);

  const unknownCount = new Set(ENRICHED.filter(t => t.cat === "unknown" && counted(t)).map(inboxKey)).size;
  const todo = unknownCount + heldNow().length + ownAsk().length + suspects().length + manualPairs().length + anomalies().length;
  const badge = $("#badge"); badge.textContent = todo; badge.classList.toggle("hidden", !todo);

  syncReminders(); syncWatch(); selBar();
  const main = $("#main");
  if (!ENRICHED.length && ui.view !== "settings" && !(WIT && ui.view === "overview" && (ui.page || ui.dash === "budget"))) { main.innerHTML = welcome() + (WIT ? witGoal() + witMenu() : ""); return; }
  if (ui.page && !ui.catDetail) main.innerHTML = PAGES[ui.page]();
  else if (ui.view === "overview") main.innerHTML = ui.catDetail ? catDetailView(ui.catDetail) : ui.dash === "budget" ? budgetDesk() : overviewNow(nav === true);
  else if (ui.view === "list") main.innerHTML = listView();
  else if (ui.view === "inbox") main.innerHTML = inboxView();
  else main.innerHTML = settingsView();
  watchMore();
}

function welcome() {
  return `<div style="height:20px"></div>
  <div class="card">
    <h1 style="margin:0 0 6px;font-size:24px">Na co idą Twoje pieniądze?</h1>
    <p class="note" style="margin:0 0 14px">Wczytaj historię z ING, a aplikacja sama rozpisze wydatki na ${WIT ? "jedzenie, kosmetyki, transport" : "paliwo, tenis, zakupy, rachunki"} i resztę. Dane zostają wyłącznie w tym telefonie.</p>
    <button class="btn" data-act="import">Wczytaj plik z ING (CSV lub PDF)</button>
    ${installEvt ? '<button class="btn ghost" data-act="install">Zainstaluj jako aplikację</button>' : ""}
    <ol class="steps">
      <li>Moje ING → <b>Historia</b> → wybierz konta i zakres dat</li>
      <li><b>Pobierz</b> → format <b>CSV</b> (najdokładniejszy) albo PDF, np. wyciąg miesięczny</li>
      <li>Wybierz tutaj pobrany plik (możesz kilka naraz: osobiste i firmowe)${IOS ? "" : " albo w Plikach stuknij <b>Udostępnij → Finanse</b>"}</li>
    </ol>
    <p class="note" style="margin:12px 0 0">Możesz też zacząć bez pliku: wpisuj wydatki przyciskiem <b>+</b>${NATIVE ? ", a płatności z powiadomień ING i Portfela Google dopiszą się same (zakładka Ustawienia)" : ""}.</p>
    ${NATIVE && !NATIVE.hasAccess() ? '<button class="btn ghost" data-act="notifAccess" style="margin-top:10px">Włącz płatności z powiadomień</button>' : ""}
  </div>`;
}

function guilloche() {
  const w = "M0 36 C15 20 30 20 45 36 S75 52 90 36 S120 20 135 36 S165 52 180 36 S210 20 225 36 S255 52 270 36 S300 20 315 36 S345 52 360 36 S390 20 405 36 S435 52 450 36 S480 20 495 36 S525 52 540 36 S570 20 585 36";
  let paths = "";
  for (let i = -4; i <= 4; i++) paths += `<path d="${w}" transform="translate(0 ${i * 7})"/><path d="${w}" transform="translate(-45 ${i * 7 + 3.5})"/>`;
  return `<svg class="guill" viewBox="0 0 560 72" preserveAspectRatio="xMinYMid slice" aria-hidden="true">${paths}</svg>`;
}
const WD = ["nd", "pn", "wt", "śr", "cz", "pt", "sb"];
const fmtNum = (v, dec) => money(v, dec).replace(/\s?zł$/, "");
const CATSORT = { desc: "Od największej kwoty", asc: "Od najmniejszej kwoty", up: "Największy wzrost", down: "Największy spadek", name: "Alfabetycznie" };
const CATSHOW = { all: "Wszystkie", less: "Taniej", more: "Drożej" };
// różnice do 20 zł to szum, tak samo jak przy kolorach na liście; kategoria bez wydatków zostaje tylko wtedy, gdy to jest oszczędność
function pickCats(rows, sort, show) {
  const by = { desc: (a, b) => b.v - a.v, asc: (a, b) => a.v - b.v, up: (a, b) => b.d - a.d, down: (a, b) => a.d - b.d, name: (a, b) => CATS[a.k].name.localeCompare(CATS[b.k].name, "pl") };
  const cmp = rows.some(x => x.d === null) && (sort === "up" || sort === "down") ? by.desc : by[sort] || by.desc;
  return rows.filter(x => show === "less" ? x.d < -20 : show === "more" ? x.d > 20 : x.v > .005 || sort === "down" && x.d < -20).sort((a, b) => cmp(a, b) || b.v - a.v);
}
// powrót na przegląd bez zmian w danych: gotowy ekran zamiast liczenia od nowa
function overviewNow(nav) {
  const key = JSON.stringify([SAVES, ui.month, ui.range, ui.acc, ui.catShow, SEEN_BEFORE, isoDay(new Date())]);
  if (!nav || overviewNow._k !== key || overviewNow._e !== ENRICHED) { overviewNow._v = overview(); overviewNow._k = key; overviewNow._e = ENRICHED; } return overviewNow._v;
}
function overview() {
  const list = filtered();
  const spend = spendOf(list);
  const income = incomeOf(list);
  const months = allMonths();
  const ld = dataEnd(), fd = firstDate();
  const all = filtered({ allMonths: true });
  const day = +ld.slice(8, 10);
  const isPartial = !!ui.month && ui.month === monthKey(ld) && day < daysIn(ui.month);
  const share = isPartial ? day / daysIn(ui.month) : 1;
  // „zwykły miesiąc” = średnia z pełnych miesięcy (bez oglądanego i bez bieżącego niepełnego)
  const fullMonths = months.filter(m => m !== ui.month && !(m === monthKey(ld) && day < daysIn(m)) && (!S.startDate || m + "-01" >= S.startDate) && !(m === monthKey(fd) && +fd.slice(8, 10) > 3));
  const byM = groupMonths(all), spends = {}, monthSpend = m => spends[m] ??= spendOf(byM[m] || []);
  const avg = fullMonths.length ? fullMonths.reduce((s, m) => s + monthSpend(m), 0) / fullMonths.length : null;

  // kategorie: ten okres i zwykły poziom (przeskalowany do dnia miesiąca)
  const catSum = (ls) => { const o = {}; for (const t of ls) if (isSpend(t)) { (o[t.cat] ||= { sum: 0, n: 0, m: new Set() }); o[t.cat].sum -= t.amount; o[t.cat].n++; o[t.cat].m.add(t.mkey); } return o; };
  const byCat = catSum(list);
  const usual = {};
  if (ui.month && fullMonths.length) for (const m of fullMonths) for (const [k, v] of Object.entries(catSum(byM[m] || []))) usual[k] = (usual[k] || 0) + v.sum / fullMonths.length * share;
  // z czym porównać kategorie: zwykły miesiąc albo poprzedni; w miesiącu w toku poprzedni liczymy do tego samego dnia
  const prevM = ui.month && Fin.shiftMonth(ui.month, -1), hasPrev = !!prevM && months.includes(prevM) && !(prevM === monthKey(fd) && +fd.slice(8, 10) > 3), hasUsual = Object.keys(usual).length > 0;
  const refBy = hasPrev && (S.catView.ref === "prev" || !hasUsual) ? "prev" : hasUsual ? "usual" : "";
  const ref = refBy === "prev" ? Object.fromEntries(Object.entries(catSum((byM[prevM] || []).filter(t => (!isPartial || +t.date.slice(8, 10) <= day)))).map(([k, v]) => [k, v.sum])) : usual;
  const catRows = pickCats([...new Set([...Object.keys(byCat), ...(refBy ? Object.keys(ref) : [])])].filter(k => k !== "unknown").map(k => ({ k, v: byCat[k]?.sum || 0, n: byCat[k]?.n || 0, d: refBy ? (byCat[k]?.sum || 0) - (ref[k] || 0) : null })), S.catView.sort, refBy ? ui.catShow : "all");
  const savings = ui.month && fullMonths.length ? Object.keys(usual).map(k => ({ k, d: (byCat[k]?.sum || 0) - usual[k] })).filter(x => x.d < -20 && x.k !== "unknown" && x.k !== "cash" && !(isPartial && ["bills", "subs", "insurance"].includes(x.k))).sort((a, b) => a.d - b.d).slice(0, 3) : [];

  // ostatnie 7 dni do ostatniej daty w danych
  const end = new Date(ld + "T12:00:00");
  const week = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(end); d.setDate(end.getDate() - i); const iso = isoDay(d); week.push({ iso, wd: WD[d.getDay()], v: spendOf(all.filter(t => t.date === iso)) }); }
  const weekSum = week.reduce((s, x) => s + x.v, 0);
  const dailyRef = avg ? avg / 30.44 : null;

  const maxCat = Math.max(1, ...catRows.map(x => x.v));
  const pxPerZl = 56 / Math.max(1, ...week.map(x => x.v), dailyRef || 0);
  // tydzień ma sens tylko przy najnowszym miesiącu, nie przy starszym ani przy własnym zakresie
  const showWeek = !ui.range && (!ui.month || ui.month === monthKey(ld));
  const weekH = Math.max(28, Math.round(Math.max(...week.map(x => x.v), dailyRef || 0) * pxPerZl) + 4);

  const recent = list.filter(t => !t.virtual && !t.part && !CATS[t.cat]?.excluded).sort((a, b) => b.date.localeCompare(a.date) || (b.notifTime || b.created || 0) - (a.notifTime || a.created || 0)).slice(0, S.ui.recent);
  const isNew = t => t.src === "notif" && (t.notifTime || 0) > SEEN_BEFORE;

  const dupes = suspects();
  const smoke = ENRICHED.filter(t => t.cat === "smoke" && t.amount < 0);
  const smokeSum = smoke.reduce((s, t) => s - t.amount, 0);
  const smokeFirst = smoke.map(t => t.date).sort()[0];
  const smokeDays = smokeFirst ? Math.round((new Date(ld) - new Date(smokeFirst)) / 864e5) + 1 : 0;

  const unknown = byCat.unknown || catSum(list.filter(t => t.cat === "unknown")).unknown;
  const pct = avg ? (spend - avg * share) / (avg * share) * 100 : null;
  const trend = months.filter(m => !S.startDate || m >= monthKey(S.startDate)).slice(-8).map(m => ({ m, v: monthSpend(m), partial: m === monthKey(ld) && day < daysIn(m) }));
  const maxT = Math.max(1, ...trend.map(x => x.v));
  const period = ui.month ? monthName(ui.month).replace(/^./, c => c.toLowerCase()) : null;
  const nMonths = Math.max(1, daysBetween(fd, ld) / 30.44);
  const rangeDays = ui.range ? Math.max(1, daysBetween(ui.range.from, ui.range.to < ld ? ui.range.to : ld)) : 0;

  const sec = {
    budget: () => budStrip(), year: () => showWeek ? yearStrip() : "", strip: () => showWeek ? moneyStrip() : "",
    week: () => `${showWeek ? `<section class="sec">
    <div class="sec-h"><h2>Ostatni tydzień <em>· ${+week[0].iso.slice(8, 10)}–${day} ${MON_SHORT[+ld.slice(5, 7) - 1]}</em></h2><span class="tot">${money(weekSum)}</span></div>
    <div class="week" style="height:${weekH}px" role="group" aria-label="Wydatki w ostatnich 7 dniach">
      ${dailyRef ? `<div class="ref" style="bottom:${Math.round(dailyRef * pxPerZl)}px"></div>` : ""}
      ${week.map((x, i) => `<button class="wd${i === 6 ? " today" : ""}" data-day="${x.iso}" aria-label="${dayLabel(x.iso)}: ${money(x.v)}, pokaż transakcje"><i class="${x.v < 0.5 ? "z" : ""}" style="height:${Math.round(x.v * pxPerZl)}px"></i></button>`).join("")}
    </div>
    <div class="days">${week.map(x => `<button data-day="${x.iso}" tabindex="-1">${x.wd}<b>${x.v >= 0.5 ? fmtNum(x.v) : "·"}</b></button>`).join("")}</div>
    ${dailyRef ? `<div class="reflab"><i></i>zwykle ${money(dailyRef)} dziennie</div>` : ""}
  </section>` : ""}`,
    split: () => showWeek ? splitCard() : "", plan: () => showWeek && !(S.bud && yearOn()) ? planCard() : "", menu: () => planMenu(), soon: () => showWeek ? soonCard() : "", tips: () => showWeek ? tipsCard() : "",
    savings: () => `${savings.length ? `<section class="sec">
    <div class="sec-h"><h2>Taniej niż zwykle</h2></div>
    <div class="chips">${savings.map(x => `<button class="chip" data-cat="${x.k}">${esc(CATS[x.k].name)} <span class="m">−${fmtNum(-x.d)} zł</span></button>`).join("")}</div>
  </section>` : ""}`,
    recent: () => `<div class="colh"><div class="sec-h"><h2>Ostatnie wpisy</h2><button class="link" data-go="list">Wszystkie</button></div><div class="cols"><span></span><span class="c">kwota</span><span class="c">saldo</span></div></div>
  ${recent.length ? recent.map(t => {
    const bal = amountOf(t.balance);
    return `<button class="entry cols${isNew(t) ? " fresh" : ""}" data-tx="${esc(t.parentId || t.id)}">
      <span class="n">${esc(t.merchant)}</span><span class="a ${t.amount > 0 ? "plus" : ""}">${t.amount > 0 ? "+" : "−"}${fmtNum(Math.abs(t.amount), true)}</span><span class="s">${bal !== null && !isNaN(bal) ? fmtNum(bal, true) : ""}</span>
      <span class="meta">${esc(CATS[t.cat].name)} · ${nearDay(t.date)}${t.notifTime ? " " + clock(t) : ""}${t.accType === "business" ? " · firma" : ""}${isCashPay(t) ? " · gotówka" : ""}</span>
      ${isNew(t) ? `<span class="stamp">NOWE</span>` : ""}
    </button>`;
  }).join("") : `<div class="empty">Brak wpisów w tym okresie.</div>`}`,
    cats: () => `<div class="colh" style="margin-top:8px"><div class="sec-h"><h2>Kategorie</h2>${refBy ? `<span class="c">${refBy === "prev" ? `wobec ${MON_GEN[+prevM.slice(5, 7) - 1]}${isPartial ? `, do ${day} dnia` : ""}` : "wobec zwykle"}</span>` : ""}</div>
    ${refBy ? `<div class="seg" role="group" aria-label="Które kategorie">${Object.entries(CATSHOW).map(([k, n]) => `<button data-catshow="${k}" aria-pressed="${ui.catShow === k}">${n}</button>`).join("")}</div>` : ""}
    <div class="catctl"><select class="inp" id="catSort" aria-label="Kolejność kategorii">${Object.entries(CATSORT).filter(([k]) => refBy || !/^(up|down)$/.test(k)).map(([k, n]) => `<option value="${k}" ${S.catView.sort === k ? "selected" : ""}>${n}</option>`).join("")}</select>${hasPrev && hasUsual ? `<select class="inp" id="catRef" aria-label="Z czym porównać"><option value="usual">Wobec zwykle</option><option value="prev" ${refBy === "prev" ? "selected" : ""}>Wobec ${MON_GEN[+prevM.slice(5, 7) - 1]}</option></select>` : ""}</div></div>
  ${catRows.length ? catRows.map(({ k, v: sum, n, d }) => {
    const v = { sum, n };
    return `<button class="cat" data-cat="${k}">
      ${ico(k)}
      <span><span class="n" style="display:block">${esc(CATS[k].name)}</span><span class="bar" style="display:block;width:${Math.max(2, v.sum / maxCat * 100).toFixed(1)}%"></span></span>
      <span class="s">${money(v.sum)}</span>
      <span class="d ${d === null ? "" : d > 20 ? "bad" : d < -20 ? "good" : ""}">${d === null ? `${v.n}×` : `${d > 0 ? "+" : "−"}${fmtNum(Math.abs(d))}`}</span>
    </button>`;
  }).join("") : `<div class="empty">${ui.catShow === "less" && refBy ? "Żadna kategoria nie wyszła taniej." : ui.catShow === "more" && refBy ? "Żadna kategoria nie wyszła drożej." : "Brak wydatków w tym okresie."}</div>`}`,
    trend: () => `${trend.length > 1 ? `<section class="sec" style="border-top:1px solid var(--line);margin-top:12px">
    <div class="sec-h"><h2>Miesiąc do miesiąca</h2>${avg ? `<span class="lbl">zwykle ${money(avg)}</span>` : ""}</div>
    <div class="trend" role="group" aria-label="Wydatki w kolejnych miesiącach">
      ${trend.map(x => `<button class="tcol" data-month="${x.m}" aria-pressed="${ui.month === x.m}" aria-label="${monthName(x.m)}: ${money(x.v)}${x.partial ? " (miesiąc w toku)" : ""}">
        <span class="tval num">${money(x.v)}</span>
        <span class="tbar${x.partial ? " partial" : ""}" style="height:${Math.max(2, x.v / maxT * 100)}%"></span>
      </button>`).join("")}
    </div>
    <div class="tlabs">${trend.map(x => `<span class="tlab">${MON_SHORT[+x.m.slice(5, 7) - 1]}${x.partial ? "*" : ""}</span>`).join("")}</div>
  </section>` : ""}`,
    tennis: () => byCat.tennis ? tennisCard(list) : "", fixed: () => fixedCard(),
    smoke: () => `${smoke.length ? `<button class="moneystrip" data-p="page" data-v="smoke"><span><span class="k">Nie palę</span><span class="v">${smokeDays} dni</span></span><span><span class="k">Odłożone</span><span class="v">${money(smokeSum)}</span></span>${svg("chevR")}</button>` : ""}`,
  };
  return `
  ${unknown ? `<button class="banner" data-go="inbox"><span class="q">${svg("question")}</span><span><b>${unknown.m.size}</b> ${plural(unknown.m.size, "sklep czeka", "sklepy czekają", "sklepów czeka")} na kategorię · <span class="num">${money(unknown.sum)}</span></span>${svg("chevR")}</button>` : ""}
  ${heldNow().length ? `<button class="banner" data-go="inbox"><span class="q">${svg("question")}</span><span>Tylko z ING, bez Portfela: <b>${heldNow().length}</b>. Dodać?</span>${svg("chevR")}</button>` : ""}
  ${dupes.length ? `<button class="banner" data-go="inbox"><span class="q">${svg("question")}</span><span>${dupes.length === 1 ? "Płatność wygląda" : `<b>${dupes.length}</b> płatności wyglądają`} na podwójną · <span class="num">${money(-dupes[0][0].amount, true)}</span></span>${svg("chevR")}</button>` : ""}
  <section class="sec hero">
    ${guilloche()}
    <div class="lbl" style="position:relative">${period ? `Wydane w ${MON_LOC[+ui.month.slice(5, 7) - 1]}${isPartial ? ` · do ${day} ${MON_SHORT[+ui.month.slice(5, 7) - 1]}` : ""}` : ui.range ? `Wydane ${periodName()}` : `Wydane od ${shortDate(fd)} ${fd.slice(0, 4)}`}</div>
    <div class="big">${fmtNum(spend)}<small>zł</small></div>
    <div class="stats">
      ${ui.month ? (isPartial ? `<div><div class="k">Prognoza na koniec miesiąca</div><div class="v">${money(project(all.filter(isSpend), ld)?.total ?? spend / share)}</div></div>` : `<div><div class="k">Zwykły miesiąc</div><div class="v">${avg ? money(avg) : "—"}</div></div>`)
        : ui.range ? `<div><div class="k">Średnio dziennie</div><div class="v">${money(spend / rangeDays)}</div></div>` : `<div><div class="k">Średnio miesięcznie</div><div class="v">${money(spend / nMonths)}</div></div>`}
      ${pct !== null && ui.month ? `<div><div class="k">${isPartial ? "Wobec zwykłego tempa" : "Wobec zwykłego miesiąca"}</div><div class="v ${pct > 0 ? "bad" : "good"}">${pct > 0 ? "+" : "−"}${Math.abs(pct).toFixed(0)}%<span>${pct > 0 ? "więcej" : "mniej"}</span></div></div>` : `<div><div class="k">Wpływy</div><div class="v">${money(income)}</div></div>`}
    </div>
    ${income && (pct !== null && ui.month) ? `<div class="incline"><span>Wpływy <b>${money(income)}</b></span><span>Zostaje <b class="${income - spend < 0 ? "bad" : ""}">${money(income - spend)}</b></span></div>` : ""}
  </section>

  ${yearAsk()}${monthSummary()}${backupCard()}
  ${secOrder().filter(k => !S.ui.hide[k]).map(k => sec[k]()).join("")}
  `;
}

/* Podpowiedzi: liczone w telefonie z ostatnich 90 dni. Każda ma liczby, z których wynika, i jedną rzecz do zrobienia. */
const FLEX = c => ["groceries", "eatout", "fun", "shopping", "clothes", "home", "sport", "tennis", "fuel", "gifts", "other"].includes(c) || CATS[c]?.custom;
const TELECOM = /ORANGE|T-MOBILE|POLSAT|^PLAY|^PLUS|NETIA|VECTRA|\bUPC\b|INEA|\bNJU\b|HEYAH|CANAL/;
const sumOut = l => l.reduce((s, t) => s - t.amount, 0);
const times = n => `${n} ${n === 1 ? "raz" : "razy"}`;
function monthStats() {
  const end = dataEnd(), cur = monthKey(end), fd = firstDate(), day = +end.slice(8, 10);
  const full = allMonths().filter(m => m < cur && (!S.startDate || m + "-01" >= S.startDate) && !(m === monthKey(fd) && +fd.slice(8, 10) > 3)).slice(-6);
  const all = groupMonths(filtered({ allMonths: true }).filter(isSpend)), by = m => { const o = {}; for (const t of all[m] || []) o[t.cat] = (o[t.cat] || 0) - t.amount; return o; };
  const usual = {};
  for (const m of full) for (const [k, v] of Object.entries(by(m))) usual[k] = (usual[k] || 0) + v / full.length;
  return { end, cur, full, usual, now: by(cur), day, len: daysIn(cur), left: daysIn(cur) - day };
}
function tips() {
  const end = dataEnd(); if (!end) return [];
  const from = [addDays(end, -89), S.startDate || "", firstDate()].sort().pop(), days = daysBetween(from, end);
  if (days < 21) return [];
  const per = 30.44 / days, out = [], ms = monthStats();
  const list = filtered({ allMonths: true }).filter(t => t.date >= from && t.date <= end && isSpend(t) && !t.virtual && t.amount < 0);
  const span = `${shortDate(from)} – ${shortDate(end)}`;

  // 1. kategoria ponad zwykły poziom w tym miesiącu
  if (ms.full.length >= 2) for (const c of Object.keys(ms.now).filter(FLEX)) {
    const usual = ms.usual[c] || 0, now = ms.now[c], over = now - usual * ms.day / ms.len;
    if (S.limits?.[c] || usual < 50 || over < 60 || now < usual * ms.day / ms.len * 1.2) continue;
    const top = list.filter(t => t.cat === c && monthKey(t.date) === ms.cur).sort((x, y) => x.amount - y.amount)[0];
    const room = usual - now;
    out.push({ id: "over:" + c + ":" + ms.cur, cat: c, goCat: c, limit: c, rank: over,
      title: `${CATS[c].name}: więcej niż zwykle`, val: "+" + money(over), sub: room > 0 && ms.left ? `Do zwykłego poziomu zostało ${money(room)}` : `Zwykły miesiąc już przekroczony`,
      why: [`Od 1 do ${ms.day} ${MON_SHORT[+ms.cur.slice(5, 7) - 1]}: ${money(now)}. Zwykle o tej porze: ${money(usual * ms.day / ms.len)}, a w całym miesiącu ${money(usual)}.`,
        top ? `Największa płatność: ${esc(top.merchant)}, ${money(-top.amount)}.` : ""],
      todo: room > 0 && ms.left && room / ms.left < 10 ? `Zostało ${money(room)} na ${ms.left} ${ms.left === 1 ? "dzień" : "dni"}. Jeśli możesz, zrób tu przerwę do końca miesiąca.` : room > 0 && ms.left ? `Do końca miesiąca trzymaj się ok. ${money(room / ms.left)} dziennie, a skończysz na zwykłym poziomie.` : top && -top.amount > now * .5 ? "To głównie jeden większy zakup. Jeśli był jednorazowy, nic nie musisz zmieniać. Następny taki lepiej odłożyć na kolejny miesiąc." : "To, co może poczekać, odłóż na kolejny miesiąc. Limit pokaże Ci na bieżąco, ile zostało." });
  }
  // 2. drobne zakupy spożywcze
  const food = list.filter(t => t.cat === "groceries"), small = food.filter(t => t.amount > -30);
  if (small.length * per >= 5) {
    const s = sumOut(small) * per, shops = {}; for (const t of small) shops[t.merchant] = (shops[t.merchant] || 0) + 1;
    const top = Object.entries(shops).sort((x, y) => y[1] - x[1])[0];
    out.push({ id: "small", cat: "groceries", goCat: "groceries", rank: s / 2, title: "Dużo drobnych zakupów spożywczych", val: `do ${money(s / 2)}/mies.`, sub: `${Math.round(small.length * per)}× w miesiącu poniżej 30 zł`,
      why: [`${span}: zakupy spożywcze ${times(food.length)}, z tego ${times(small.length)} poniżej 30 zł. To ok. ${money(s)} miesięcznie.`, `Najczęściej: ${esc(top[0])}, ${times(top[1])}.`],
      todo: `Zrób dwa większe zakupy w tygodniu z listą, zamiast wpadać po drobiazgi. Jeśli połowa tych wizyt odpadnie, zostanie Ci ok. ${money(s / 2)} miesięcznie.` });
  }
  // 3. jedzenie na mieście
  const eat = list.filter(t => t.cat === "eatout"), perM = eat.length * per;
  if (perM >= 4) {
    const avg = sumOut(eat) / eat.length, k = perM >= 8 ? 4 : 2;
    out.push({ id: "eatout", cat: "eatout", goCat: "eatout", limit: "eatout", rank: avg * k, title: "Jedzenie na mieście", val: `do ${money(avg * k)}/mies.`, sub: `ok. ${Math.round(perM)}× w miesiącu, średnio ${money(avg)}`,
      why: [`${span}: ${eat.length} płatności, razem ${money(sumOut(eat))}.`], todo: `${k === 4 ? "Jedno wyjście w tygodniu mniej" : "Dwa wyjścia w miesiącu mniej"} to ok. ${money(avg * k)} miesięcznie, czyli ${money(avg * k * 12)} rocznie.` });
  }
  // 4. kilka umów na telefon, internet i TV
  const bills = upcoming(true).filter(b => !b.off && !b.own && (ui.acc === "all" || b.pays[0].accType === ui.acc)), tel = bills.filter(b => b.cat === "bills" && TELECOM.test(norm(b.name)));
  if (tel.length >= 2) {
    const s = tel.reduce((x, b) => x + b.amt / b.every, 0);
    out.push({ id: "tel", cat: "bills", goBills: 1, rank: s * .2, title: `${tel.length} umowy na telefon, internet i TV`.replace(/^([5-9]|\d\d) umowy/, "$1 umów"), val: money(s) + "/mies.", sub: `${money(s * 12)} rocznie`,
      why: tel.map(b => `${esc(b.name)}: ${about(b)}, ostatnio ${shortDate(b.last)}`), todo: `Sprawdź, kiedy kończą się umowy, i zapytaj operatorów o cenę za wszystko razem. Każde 10% mniej to ${money(s * 1.2)} rocznie.` });
  }
  // 5. subskrypcje i podwyżki
  const subs = bills.filter(b => b.cat === "subs"), sy = subs.reduce((x, b) => x + b.amt / b.every * 12, 0);
  if (sy >= 300) out.push({ id: "subs", cat: "subs", goCat: "subs", rank: sy / 60, title: "Subskrypcje w skali roku", val: money(sy) + "/rok", sub: subs.map(b => esc(b.name)).slice(0, 3).join(", "),
    why: subs.map(b => `${esc(b.name)}: ${money(b.amt / b.every)} miesięcznie, ${money(b.amt / b.every * 12)} rocznie`), todo: "Zrezygnuj z tych, których nie było Ci potrzeba w ostatnim miesiącu. Do większości można wrócić w każdej chwili." });
  for (const b of bills) {
    if (!(b.cat === "subs" || TELECOM.test(norm(b.name))) || b.pays.length < 7) continue;
    const old = medianOf(b.pays.slice(3).filter(t => t.date >= addDays(end, -400)).slice(-3).map(t => -t.amount)), now = medianOf(b.pays.slice(0, 3).map(t => -t.amount));
    if (now - old >= 5 && now > old * 1.1) out.push({ id: "up:" + b.id, cat: b.cat, goBill: b.id, rank: now - old, title: `${esc(b.name)} podrożał`.replace(/^(.*) podrożał$/, "$1: wyższa cena"), val: "+" + money(now - old) + "/mies.", sub: `było ${money(old)}, jest ${money(now)}`,
      why: [`Porównuję trzy ostatnie płatności z najstarszymi z ostatniego roku.`], todo: "Sprawdź, czy skończyła się promocja, i zapytaj o nową ofertę albo tańszy plan." });
  }
  // 6. opłaty bankowe
  const fee = list.filter(t => t.cat === "bank"), fs = sumOut(fee);
  if (fs >= 15) out.push({ id: "bank", cat: "bank", goCat: "bank", rank: fs * per, title: "Opłaty bankowe", val: `do ${money(fs * per)}/mies.`, sub: `${times(fee.length)} od ${shortDate(from)}, razem ${money(fs)}`,
    why: fee.slice(0, 5).map(t => `${shortDate(t.date)}: ${money(-t.amount, true)}`), todo: "Sprawdź w tabeli opłat ING, za co są naliczane. Opłatę za kartę czy konto często można wyzerować, spełniając prosty warunek, np. liczbę płatności kartą." });
  out.push(...plannerTips());

  const cut = addDays(isoDay(new Date()), -60);
  const l = out.filter(t => !(S.tipOff?.[t.id] > cut)).sort((x, y) => y.rank - x.rank);
  // najwyżej dwie „więcej niż zwykle”, żeby nie przykryły rad, które działają co miesiąc
  const over = l.filter(t => t.id.startsWith("over:") && !(S.plan && planModel()?.started)).slice(0, 2), rest = l.filter(t => !t.id.startsWith("over:"));
  const goal = rest.filter(t => t.id === "goal"), others = rest.filter(t => t.id !== "goal"); // cel zawsze pierwszy
  return [...goal, ...over.slice(0, 1), ...others.slice(0, 2), ...over.slice(1), ...others.slice(2)];
}
const tipRow = t => `<button class="bill tip" data-tip="${esc(t.id)}">${t.icon ? `<span class="ico">${svg(t.icon)}</span>` : ico(t.cat)}<span class="n">${t.title}</span><span class="a">${t.val}</span><span class="meta">${t.sub}</span></button>`;
function limitRow([c, lim], ms) {
  const now = Math.max(0, ms.now[c] || 0), rest = lim - now;
  return `<button class="limit" data-limit="${c}"><span class="n">${esc(CATS[c].name)}</span><span class="a">${money(now)} z ${money(lim)}</span>
    <span class="track"><i class="${rest < 0 ? "bad" : ""}" style="width:${Math.min(100, now / lim * 100).toFixed(1)}%"></i></span>
    <span class="meta${rest < 0 ? " bad" : ""}">${rest < 0 ? `Przekroczony o ${money(-rest)}` : ms.left ? `Zostało ${money(rest)}, czyli ${money(rest / ms.left)} dziennie` : `Zostało ${money(rest)}`}</span></button>`;
}
function tipsCard() {
  const l = tips(), lim = Object.entries(S.bud ? {} : S.limits || {}).filter(([c]) => CATS[c]), ms = lim.length ? monthStats() : null;
  return `${lim.length && !S.plan ? `<section class="sec"><div class="sec-h"><h2>Twoje limity</h2></div>${lim.map(x => limitRow(x, ms)).join("")}</section>` : ""}
  ${l.length ? `<section class="sec"><div class="sec-h"><h2>Gdzie możesz oszczędzić</h2>${l.length > 3 ? `<button class="link" data-act="tips">Wszystkie (${l.length})</button>` : ""}</div>${l.slice(0, 3).map(tipRow).join("")}</section>` : ""}`;
}
function openTips() { openSheet("Gdzie możesz oszczędzić", "Policzone z Twoich płatności z ostatnich 3 miesięcy", tips().map(tipRow).join("") || '<div class="empty">Na razie nie mam podpowiedzi.</div>'); }
function openTip(id) {
  const t = tips().find(x => x.id === id); if (!t) return;
  openSheet(t.title, `<span class="num">${t.val}</span>`, `
    <h4 class="sh" style="margin-top:4px">Co zrobić</h4><p class="tiptext">${t.todo}</p>
    <h4 class="sh">Skąd to wiem</h4>${t.why.filter(Boolean).map(w => `<p class="tiptext dim">${w}</p>`).join("")}
    <div style="height:14px"></div>
    ${t.limit ? `<button class="btn" data-limit="${t.limit}">${S.limits?.[t.limit] ? "Zmień limit" : "Ustaw miesięczny limit"}</button>` : ""}
    ${t.page ? `<button class="btn" data-p="page" data-v="${t.page}">${{ sim: "Sprawdź suwakami", invest: "Otwórz obserwowane", report: "Otwórz raport", cash: "Otwórz portfel", biz: "Otwórz rezerwę", oki: "Otwórz OKI" }[t.page]}</button>` : ""}
    ${t.goCat ? `<button class="btn ghost" data-tipcat="${t.goCat}" data-cur="${t.id.startsWith("over:") ? 1 : ""}">Pokaż te płatności</button>` : t.goBill ? `<button class="btn ghost" data-bill="${esc(t.goBill)}">Pokaż płatności</button>` : ""}
    <button class="btn ghost" data-tipoff="${esc(id)}">To mnie nie dotyczy, ukryj</button>`);
}
function openLimit(c) {
  if (S.bud) { ui.bm = null; openEnv(envKey(Fin.budgetAt(S.bud, budNow()).env, c)); return; }
  const ms = monthStats(), u = ms.usual[c] || 0, cur = S.limits?.[c];
  openSheet(`Limit: ${esc(CATS[c].name)}`, `${u ? `Zwykły miesiąc: ${money(u)}. ` : ""}W tym miesiącu: ${money(Math.max(0, ms.now[c] || 0))}.`, `
    <div class="field"><span>Miesięcznie (zł)</span><input class="inp" id="limAmt" type="number" inputmode="numeric" min="1" value="${cur || Math.max(10, Math.round((u || ms.now[c] || 100) / 10) * 10)}" style="width:130px"></div>
    <p class="note" style="margin:8px 0 14px">Na ekranie głównym zobaczysz, ile zostało i ile to dziennie.</p>
    <button class="btn" data-limsave="${c}">Zapisz limit</button>
    ${cur ? `<button class="btn ghost" data-limdel="${c}" style="color:var(--red)">Usuń limit</button>` : ""}`);
}

/* ============================================================
   Plan oszczędzania
   1. Ile trzeba odkładać: cel roczny / 12. Reszta przychodu to budżet miesiąca.
   2. Zwykły miesiąc: średnia kategorii z pełnych miesięcy. Brakującą kwotę rozdzielamy na kategorie według tego,
      ile da się z nich uciąć (FLEXI) i co już się kiedyś udało (najlepszy miesiąc). Rachunków prawie nie ruszamy.
   3. Prognoza miesiąca: wydane + mediana kategorii z 6 miesięcy na pozostałe dni. Na historii myli się wyraźnie
      mniej niż „wydane / część miesiąca”, bo jeden duży zakup nie mnoży się przez resztę miesiąca.
   ============================================================ */
const FLEXI = { eatout: .5, shopping: .6, fun: .5, clothes: .6, home: .4, gifts: .3, other: .4, cash: .5, people: .4, sport: .4, tennis: .25, groceries: .2, fuel: .15, car: .2, subs: .3, bills: .1, unknown: .4, health: 0, insurance: 0, bank: 0, loan: 0 };
// rzadkie, większe zakupy mają wspólną pulę: jedne buty w miesiącu to nie „przekroczony sport”
const RARE = ["shopping", "clothes", "home", "sport", "gifts", "car", "other", "fun"];
FLEXI.rare = .5;
const planName = c => c === "rare" ? "Rzadsze zakupy" : CATS[c].name;
const planIco = c => c === "rare" ? `<span class="ico">${svg("box")}</span>` : ico(c);
const FIXEDCAT = ["bills", "subs", "loan"];
const TAX = /^(ZUS|URZAD SKARBOWY)/; // przychód w planie jest „na rękę”, więc ZUS i podatek firmy nie są w nim wydatkiem
const sumBy = (list, m) => { const o = {}; for (const t of list) if (monthKey(t.date) === m) o[t.cat] = (o[t.cat] || 0) - t.amount; return o; };
function fullMonthsBefore(cur, n) { const fd = firstDate(); return allMonths().filter(m => m < cur && !(m === monthKey(fd) && +fd.slice(8, 10) > 3)).slice(-n); }
// prognoza na koniec miesiąca, osobno dla każdej kategorii
function project(list, end) {
  const cut = endedIds(end); list = list.filter(t => !cut.has(t.id));
  const cur = monthKey(end), len = daysIn(cur), hist = fullMonthsBefore(cur, 6).map(m => sumBy(list, m)), now = sumBy(list.filter(t => t.date <= end), cur);
  return Fin.forecastMonth(hist, now, +end.slice(8, 10), len, FIXEDCAT);
}
// real = n: „Co jeśli?” liczy z n ostatnich pełnych miesięcy i z prawdziwych kategorii, bez worka „Rzadsze zakupy”
function planModel(P = S.plan, real = 0) {
  if (!P) return null;
  // ten sam wynik czytają budżet, przegląd i podpowiedzi, więc liczymy go raz na zmianę danych albo ustawień
  const key = JSON.stringify([P, real, S.limits, S.keep, S.more, S.needs, S.car, S.slack, S.buys, S.ownBills, S.billOff, S.startDate, S.bud, isoDay(new Date())]);
  if (planModel._for !== ENRICHED) { planModel._for = ENRICHED; planModel._v = {}; }
  return planModel._v[key] ||= buildPlan(P, real);
}
function buildPlan(P, real) {
  const end = dataEnd(); if (!end) return null;
  const cur = monthKey(end), cut = endedIds();
  let list = ENRICHED.filter(t => t.currency === "PLN" && isSpend(t) && !TAX.test(t.mkey) && !cut.has(t.id));
  let months = fullMonthsBefore(cur, 6); const fresh = months.filter(m => !S.startDate || m + "-01" >= S.startDate);
  if (real) months = fullMonthsBefore(cur, real); else if (fresh.length >= 3) months = fresh;
  if (months.length < 3) return { few: true };
  // ułożony budżet jest nadrzędny: plan, „na dziś” i podpowiedzi liczą z tych samych kwot co pulpit Budżet
  const bv = !real && !P.raw && !P.guess && S.plan && P.goal === S.plan.goal && S.bud && !WIT ? Fin.budgetAt(S.bud, cur < S.bud.start ? S.bud.start : cur) : null, wv = WIT && !real && S.bud ? Fin.budgetAt(S.bud, cur < S.bud.start ? S.bud.start : cur) : null, lim = c => bv ? bv.env[c] ?? 0 : P.fix?.[c] ?? (wv?.env[c] || S.limits?.[c]); // w Witaminka puste pole tabeli to brak limitu, a nie zero
  const often = c => list.filter(t => t.cat === c && t.amount < 0 && months.includes(monthKey(t.date))).length / months.length >= 3;
  const rare = real ? [] : bv ? rareIn(bv.env) : RARE.filter(hasCat).concat(Object.keys(CATS).filter(c => CATS[c].custom && !CATS[c].income)).filter(c => !lim(c) && !S.needs[c]?.length && !often(c));
  list = list.map(t => rare.includes(t.cat) ? { ...t, cat: "rare", cat0: t.cat } : t);
  const hist = months.map(m => sumBy(list, m)), now = sumBy(list, cur), proj = project(list, end).cats, need = P.goal / Fin.planMonths(P);
  // „nie tnij” dla kategorii ze wspólnej puli chroni jej część, resztę puli można ciąć
  const names = [...new Set([...hist.flatMap(h => Object.keys(h)), ...Object.keys(now), ...(real ? [] : Object.keys(bv?.env || { ...S.limits, ...S.needs, ...P.fix }))])].filter(c => c === "rare" || CATS[c]);
  const inputs = names.map(c => {
    const v = hist.map(h => Math.max(0, h[c] || 0)), safe = c === "rare" ? rare.filter(r => S.keep[r]) : [], all = Fin.sum(v);
    const part = safe.length && all ? Math.min(1, Fin.sum(list.filter(t => t.cat0 && safe.includes(t.cat0) && months.includes(monthKey(t.date))).map(t => -t.amount)) / all) : 0;
    return { c, hist: v, flex: (FLEXI[c] ?? .4) * (1 - part), own: real ? S.limits?.[c] : lim(c), need: needOf(c), more: !!S.more[c], keep: !!S.keep[c] || part > .99, now: Math.max(0, now[c] || 0), proj: Math.max(0, proj[c] || 0) };
  });
  // opłaty raz w roku i planowane zakupy odkładamy po trochu, dlatego schodzą z puli przed podziałem na kategorie
  const usual = Fin.sum(inputs.map(x => Fin.mean(x.hist))), reserve = bv ? bv.reserve + bv.buffer : real || !P.goal ? 0 : yearlyShare({ cur, list, months, base: usual, income: P.income }), budget = P.income - need - reserve;
  let { cats, gap, slack, short, extra } = Fin.budget({ cats: inputs, pool: budget, slack: real || !P.goal ? 0 : Math.max(0, budget) * S.slack / 100 });
  if (bv) { slack = bv.slack; const free = budget - slack - Fin.sum(cats.map(x => x.target)); short = Math.max(0, -free); extra = Math.max(0, free); }
  // najtańsze miesiące różnych kategorii nie wypadają naraz: razem da się uciąć tyle, co typowo w kategoriach albo co w najtańszym całym miesiącu
  if (real) {
    const r = cats.filter(x => x.can > 0), v = months.map((_, i) => Fin.sum(r.map(x => x.hist[i]))), p = Fin.sum(r.map(x => x.can));
    const cap = Math.max(Fin.sum(r.map(x => x.base * x.flex)), Fin.mean(v) - Math.min(...v)); if (p > cap) for (const x of r) x.can *= cap / p;
  }
  for (const x of cats) { x.bestM = months[x.hist.indexOf(x.best)]; x.risk = x.proj - x.target; }
  const base = Fin.sum(cats.map(x => x.base)), plan = Fin.sum(cats.map(x => x.target)) + slack + reserve, forecast = Fin.sum(cats.map(x => x.proj)), len = daysIn(cur), left = len - +end.slice(8, 10);
  return { ...P, rare, end, cur, left, len, months, need, budget, reserve, slack, extra: P.goal ? extra : 0, base, gap, short: P.goal ? short : 0, planned: plan, cats: cats.sort((a, b) => b.base - a.base), forecast, spent: Fin.sum(cats.map(x => x.now)), started: cur >= P.start, list };
}
const ticket = (m, c) => { const v = m.list.filter(t => t.cat === c && t.amount < 0 && t.date >= addDays(m.end, -120)).map(t => -t.amount); return v.length ? medianOf(v) : 0; };
// co konkretnie zrobić z kategorią do końca miesiąca
function planAdvice(m, x) {
  const room = x.target - x.now, a = ticket(m, x.c);
  if (room <= 0) return `Plan przekroczony o ${money(-room)}. ${x.c === "cash" ? "Wpisuj wydatki gotówką pod +, wtedy trafią do właściwych kategorii." : FIXEDCAT.includes(x.c) ? "Sprawdź, który rachunek był wyższy." : "To, co nie jest pilne, przełóż na kolejny miesiąc."}`;
  if (!m.left) return `Zostało ${money(room)}.`;
  const k = a ? Math.floor(room / a) : 0;
  if (a && !k) return `Zostało ${money(room)}, mniej niż jedna zwykła płatność (${money(a)}).`;
  return a > 25 && k <= 8 ? `Zostało ${money(room)}, czyli ${times(k)} po ${money(a)}.` : `Zostało ${money(room)}, czyli ${money(room / m.left)} dziennie.`;
}
// czy płacisz częściej, czy drożej niż zwykle (ten sam kawałek miesiąca)
function planCause(m, x) {
  const day = +m.end.slice(8, 10), part = mm => m.list.filter(t => t.cat === x.c && t.amount < 0 && monthKey(t.date) === mm && +t.date.slice(8, 10) <= day);
  const now = part(m.cur), old = m.months.map(part), n0 = old.reduce((a, l) => a + l.length, 0) / old.length, s0 = old.reduce((a, l) => a + sumOut(l), 0) / old.length;
  if (!now.length || n0 < 1) return "";
  const a0 = s0 / n0, a1 = sumOut(now) / now.length, dn = (now.length - n0) * a0, da = (a1 - a0) * now.length;
  if (Math.abs(dn) + Math.abs(da) < 40) return "Do tego dnia płacisz tu tak jak zwykle.";
  const n0t = String(Math.round(n0 * 10) / 10).replace(".", ",");
  return `Do tego dnia: ${times(now.length)} po ok. ${money(a1)}. Zwykle ${n0t}× po ${money(a0)}. ${Math.abs(dn) >= Math.abs(da) ? (dn > 0 ? "Główny powód: częściej." : "Pomaga to, że rzadziej.") : (da > 0 ? "Główny powód: drożej za jednym razem." : "Pomaga to, że taniej za jednym razem.")}`;
}
const planWatch = m => m.cats.filter(x => x.risk > 20 && x.c !== "unknown").sort((a, b) => b.risk - a.risk);
function payday() { const d = ENRICHED.filter(t => t.cat === "inc_salary" && t.amount > 2000).slice(0, 6).map(t => +t.date.slice(8, 10)); return d.length >= 3 ? medianOf(d) : 0; }
const watchRow = (m, x) => `<button class="bill tip" data-plancat="${x.c}">${planIco(x.c)}<span class="n">${esc(planName(x.c))}</span><span class="a bad">+${money(x.risk)}</span><span class="meta">${planAdvice(m, x)}</span></button>`;
function planCard() {
  if (!S.plan) return fullMonthsBefore(monthKey(dataEnd()), 6).length < 3 ? "" : `<section class="sec"><div class="sec-h"><h2>Plan oszczędzania</h2></div><p class="tiptext dim">Podaj, ile chcesz odłożyć w rok. Policzę, ile możesz wydawać w każdej kategorii i czego pilnować.</p><button class="btn" data-act="planEdit">Ustaw cel</button></section>`;
  const m = planModel(); if (!m || m.few) return "";
  const head = `<div class="sec-h"><h2>Plan: ${money(m.goal)} ${m.by ? "do " + mGen(m.by) : "rocznie"}</h2><button class="link" data-act="plan">Szczegóły</button></div>`;
  if (!m.started) return `<section class="sec">${head}<p class="tiptext">Start ${shortDate(m.start + "-01")}. Budżet na miesiąc: <b>${money(m.planned)}</b>, teraz wydajesz średnio ${money(m.base)}.</p></section>`;
  const save = monthSave(m), w = planWatch(m), ok = save >= m.need, sf = safeToday(m), g = goalOutlook(m);
  return `<section class="sec">${head}
    <div class="stats" style="margin:0 0 6px"><div><div class="k">Odłożysz w tym miesiącu</div><div class="v ${ok ? "good" : "bad"}">${money(save)}</div></div><div><div class="k">Potrzeba</div><div class="v">${money(m.need)}</div></div></div>
    <button class="limit" data-p="page" data-v="forecast"><span class="n">Prognoza do końca planu</span><span class="a">ok. ${money(Math.round(g.total / 100) * 100)}</span><span class="track"><i class="${g.miss > 0 ? "bad" : ""}" style="width:${Math.max(0, Math.min(100, g.total / g.goal * 100)).toFixed(1)}%"></i></span></button>
    <p class="tiptext">${sf.room <= 0 ? `Budżet miesiąca jest przekroczony o ${money(-sf.room)}. Do końca miesiąca kupuj tylko to, co konieczne.` : sf.day <= 0 ? `Na dziś już wystarczy. Do końca miesiąca zostało ${money(sf.room)}.` : `Dziś możesz jeszcze wydać <b>${money(sf.day)}</b>. Do końca miesiąca: ${money(sf.room)}.`}</p>
    ${w.length ? `<h4 class="sh">Pilnuj teraz</h4>${w.slice(0, 3).map(x => watchRow(m, x)).join("")}` : '<p class="tiptext dim">Wszystkie kategorie mieszczą się w planie.</p>'}</section>`;
}
// od startu planu: przychód z planu minus prawdziwe wydatki w zamkniętych miesiącach
function planDone(m) { return allMonths().filter(x => x >= m.start && x < m.cur).map(x => ({ m: x, v: m.income - Object.values(sumBy(m.list, x)).reduce((a, b) => a + b, 0) })); }
function planView() {
  const m = planModel(); if (!m || m.few) return `<button class="back" data-act="back">${svg("chevL")}Przegląd</button><div class="empty">Plan potrzebuje trzech pełnych miesięcy historii.</div>`;
  const possible = (m.income - m.planned) * 12, now = (m.income - m.base) * 12, done = planDone(m), dsum = done.reduce((a, x) => a + x.v, 0), pd = payday(), order = planOrder(m);
  const cuts = m.cats.filter(x => x.cut >= 20).sort((a, b) => b.cut - a.cut), w = m.started ? planWatch(m) : [];
  const yearGoal = m.need * 12, max = Math.max(yearGoal, possible, now, 1), bar = (n, v, cl) => `<div class="limit" style="cursor:default"><span class="n">${n}</span><span class="a">${money(v)}</span><span class="track"><i class="${cl}" style="width:${Math.max(0, v / max * 100).toFixed(1)}%"></i></span></div>`;
  return `<button class="back" data-act="back">${svg("chevL")}Przegląd</button>
  <div class="card"><h2>W rok odłożysz</h2>
    ${bar("Tak jak teraz", now, "dimbar")}${bar("Z planem", possible, "")}${bar(m.by ? "Cel w przeliczeniu na rok" : "Cel", yearGoal, "goalbar")}
    <p class="tiptext" style="margin-top:10px">${m.short > 15 ? `Samym oszczędzaniem do celu brakuje ${money(m.short)} miesięcznie, nawet przy mocnych cięciach. Tę część musi dać wyższy przychód albo dłuższy termin.` : m.gap > 0 ? `Cel jest do zrobienia: trzeba wydawać o ${money(m.base - m.planned)} miesięcznie mniej niż zwykle.` : "Przy zwykłych wydatkach cel już się mieści."}</p>
    ${m.started ? `<button class="btn" data-act="afford">Czy mnie stać?</button>` : ""}<button class="btn ghost" data-act="planEdit">Zmień cel albo przychód</button></div>
  ${done.length ? `<div class="card"><h2>Od startu: ${money(dsum)}</h2>${done.slice(-6).reverse().map(x => `<div class="field"><span>${monthName(x.m)}</span><b class="num ${x.v >= m.need ? "" : "bad"}">${money(x.v)}</b></div>`).join("")}<div class="mini-sub" style="margin-top:8px">Przychód z planu minus wydatki. Sprawdź, czy tyle naprawdę leży na koncie oszczędnościowym.</div></div>` : ""}
  ${w.length ? `<div class="card"><h2>Pilnuj teraz</h2>${w.slice(0, 5).map(x => watchRow(m, x)).join("")}</div>` : ""}
  <div class="card"><h2>Co zrobić</h2><ol class="steps">
    <li><b>Odkładaj zaraz po wypłacie.</b> <button class="link" data-p="page" data-v="split">Podziel wypłatę</button> albo ustaw zlecenie stałe na ${money(order)}${pd ? `, np. ${Math.min(28, pd + 1)}. dnia miesiąca (wypłata przychodzi zwykle ok. ${pd}.)` : " dzień po wypłacie"}. Wydajesz wtedy to, co zostało, a nie odwrotnie.${NATIVE && !S.remind?.on ? ` <button class="link" data-remind="on">Przypominaj mi</button>` : ""}</li>
    ${cuts.length ? `<li><b>Zacznij od największych cięć:</b> ${cuts.slice(0, 3).map(x => `${esc(planName(x.c).toLowerCase())} −${money(x.cut)}`).join(", ")} miesięcznie.</li>` : ""}
    <li><b>Najpierw poduszka, potem inwestowanie.</b> Częsta zasada to 3–6 miesięcy wydatków na koncie, z którego możesz wypłacić od ręki: u Ciebie ${money(Math.round(m.planned * 3 / 1000) * 1000)}–${money(Math.round(m.planned * 6 / 1000) * 1000)}.</li></ol></div>
  <div class="card"><h2>Budżet: ${money(m.planned)} miesięcznie</h2><p class="tiptext">Kwoty na kategorie, przesunięcia i kalkulator.</p><button class="btn ghost" data-p="page" data-v="budget">Otwórz budżet</button><div class="mini-sub" style="margin-top:8px">ZUS i podatek firmy pomijam, bo przychód jest na rękę.</div></div>`;
}
function openPlanCat(c) {
  const m = planModel(), x = m?.cats?.find(y => y.c === c); if (!x) return;
  const cause = planCause(m, x);
  const parts = c === "rare" ? m.rare.map(r => [r, m.list.filter(t => t.cat0 === r && monthKey(t.date) === m.cur).reduce((a, t) => a - t.amount, 0)]).filter(p => p[1] > 0).sort((a, b) => b[1] - a[1]) : [];
  openSheet(esc(planName(c)), `Maksymalnie ${money(x.target)} miesięcznie, zwykle ${money(x.base)}`, `
    <p class="tiptext" style="margin-top:6px">${planAdvice(m, x)}</p>
    ${m.left ? `<p class="tiptext dim">Jeśli reszta miesiąca będzie typowa, skończysz na ok. ${money(x.proj)}.</p>` : ""}
    ${cause ? `<p class="tiptext dim">${cause}</p>` : ""}
    ${c === "unknown" ? "" : `<h4 class="sh" style="display:flex;justify-content:space-between;align-items:center">Czy to dużo?${statusTag(judge(m, c).status)}</h4>${judgeText(m, c).lines.map(l => `<p class="tiptext dim">${l}</p>`).join("")}`}
    ${x.base > 50 ? `<p class="tiptext dim">Najoszczędniejszy miesiąc: ${monthName(x.bestM)}, ${money(x.best)}.</p>` : ""}
    ${c === "rare" ? `<p class="tiptext dim">Wspólna pula na: ${m.rare.map(r => esc(CATS[r].name.toLowerCase())).join(", ")}.</p>${parts.map(([r, v]) => `<button class="payrow" data-tipcat="${r}" data-cur="1"><span>${esc(CATS[r].name)}</span><span class="num">${money(v)}</span></button>`).join("")}`
      : `${S.bud ? "" : budgetTools(m, x)}<div style="height:10px"></div><button class="btn" data-limit="${c}">${S.bud ? "Zmień kwotę w budżecie" : x.own ? "Zmień swój limit" : "Ustaw własną kwotę"}</button>
    <button class="btn ghost" data-p="sim1" data-v="${c}">Co jeśli?</button>
    <button class="btn ghost" data-tipcat="${c}" data-cur="1">Pokaż płatności</button>`}`);
}
function planGuess() { const cur = monthKey(dataEnd()), v = fullMonthsBefore(cur, 3).map(m => ENRICHED.filter(t => monthKey(t.date) === m && (["inc_salary", "inc_invoice"].includes(t.cat) || t.amount < 0 && TAX.test(t.mkey))).reduce((a, t) => a + t.amount, 0)); return v.length ? Math.round(medianOf(v) / 100) * 100 : 0; }
function planPreview() {
  const el = $("#plOut"); if (!el) return;
  const income = parseFloat($("#plInc").value), goal = parseFloat($("#plGoal").value), by = $("#plBy").value, start = planStart(), n = Fin.planMonths({ start, by });
  document.querySelectorAll("[data-plgoal]").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.plgoal === goal)));
  const m = income > 0 && goal > 0 ? planModel({ income, goal, start, by }) : null;
  el.textContent = !m || m.few ? "" : by && by < start ? "Termin musi być późniejszy niż start planu." : goal >= income * n ? "Cel jest wyższy niż cały przychód w tym czasie." : `Trzeba odkładać ${money(m.need)} miesięcznie. Na życie zostaje ${money(m.budget)}, a zwykle wydajesz ${money(m.base)}. ${m.short > 15 ? `Realnie do odłożenia: ok. ${money((income - m.planned) * 12)} rocznie.` : "To jest do zrobienia."}`;
}
// ile można wydać dziś, żeby zmieścić się w planie: pula bez rachunków i subskrypcji, równo na pozostałe dni
function safeToday(m) {
  const flex = m.cats.filter(x => !FIXEDCAT.includes(x.c)), fixedOver = Fin.sum(m.cats.filter(x => FIXEDCAT.includes(x.c)).map(x => Math.max(0, x.now - x.target)));
  const room = flex.reduce((a, x) => a + x.target - x.now, 0) + m.slack - fixedOver - buysLeft(m); // luz pokrywa przekroczenia, także rachunków
  const today = m.list.filter(t => t.date === m.end && !FIXEDCAT.includes(t.cat)).reduce((a, t) => a - t.amount, 0);
  return { room, day: (room + today) / (m.left + 1) - today };
}
const planOrder = m => Math.max(0, Math.floor(Math.min(m.need, m.income - m.planned) / 50) * 50);
function planReminders() {
  const m = planModel(), pd = payday(); if (!m || m.few || !pd || !planOrder(m)) return [];
  const today = isoDay(new Date()), out = [];
  for (let i = 0; i < 4; i++) {
    const d = addMonths(today, i, Math.min(28, pd + 1));
    if (d >= today && monthKey(d) >= m.start) out.push({ id: "plan|" + d, at: new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10), 9).getTime(), title: `Odłóż ${money(planOrder(m))} na swój cel`, text: "Wypłata powinna już być na koncie. Otwórz aplikację i podziel ją: podatki, rachunki, cel i życie." });
  }
  return out;
}
/* „Czy mnie stać?”: co dany zakup robi z planem */
function openAfford(m = planModel()) {
  openSheet("Czy mnie stać?", "Sprawdź większy zakup, zanim zapłacisz.", `
    <div class="field"><span>Co</span><input class="inp" id="afName" maxlength="40" placeholder="np. słuchawki" style="width:62%"></div><div class="field"><span>Cena (zł)</span><input class="inp" id="afAmt" type="number" inputmode="decimal" min="1" placeholder="np. 600" style="width:130px"></div>
    <div id="afOut" style="min-height:120px;padding-top:10px"><p class="tiptext dim">Wpisz cenę, a policzę, co zostanie w planie.</p></div><button class="btn ghost" data-p="waitaf">Zapisz i poczekaj 7 dni</button>`);
}
function affordText(price, m = planModel()) {
  const x = m.cats.find(y => y.c === "rare"), room = x ? x.target - x.now : 0, r = safeToday(m), days = Math.max(1, Math.round(price / (m.need / 30.44)));
  const month = MON_LOC[+m.cur.slice(5, 7) - 1], fits = price <= room, stretch = !fits && price <= r.room, wait = x?.target ? Math.ceil((price - Math.max(0, room)) / x.target) : 0;
  return [fits ? `Tak, mieści się w puli na rzadsze zakupy. Po zakupie zostanie w niej ${money(room - price)}.`
    : stretch ? `Tylko kosztem innych wydatków. W puli na rzadsze zakupy masz w ${month} ${money(Math.max(0, room))}, więc ${money(price - Math.max(0, room))} trzeba uciąć gdzie indziej.`
    : `Nie w ${month}. Ten zakup przekroczy budżet miesiąca${r.room > 0 ? ` o ${money(price - r.room)}` : ", który już jest wyczerpany"}.`,
    `Ta kwota to ${days} ${days === 1 ? "dzień" : "dni"} odkładania na Twój cel.`,
    !fits && wait > 0 && wait <= 12 ? `Bez ruszania reszty planu uzbierasz na to z puli w ok. ${wait} ${plural(wait, "miesiąc", "miesiące", "miesięcy")}.` : ""];
}
function affordPreview() {
  const v = parseFloat($("#afAmt").value); if (!(v > 0)) return;
  const [a, ...rest] = affordText(v); $("#afOut").innerHTML = `<p class="tiptext"><b>${a}</b></p>${rest.filter(Boolean).map(t => `<p class="tiptext dim">${t}</p>`).join("")}`;
}
document.addEventListener("input", e => { if (e.target.id === "afAmt") affordPreview(); });
/* Podsumowanie poprzedniego miesiąca, przez pierwsze 10 dni nowego */
function monthSummary(today = isoDay(new Date())) {
  const pm = monthKey(addMonths(today, -1, 1)), last = pm + "-" + daysIn(pm);
  if (+today.slice(8, 10) > 10 || S.sumOff === pm || lastDate() < addDays(last, -1)) return "";
  const list = ENRICHED.filter(t => t.currency === "PLN" && isSpend(t)), prev = fullMonthsBefore(pm, 6); if (prev.length < 3) return "";
  const now = sumBy(list, pm), hist = prev.map(m => sumBy(list, m)), total = o => Object.values(o).reduce((a, b) => a + b, 0), usual = medianOf(hist.map(total)), sum = total(now);
  const diff = SPEND_CATS.filter(c => c !== "unknown").map(c => ({ c, d: (now[c] || 0) - medianOf(hist.map(h => h[c] || 0)) })).sort((a, b) => a.d - b.d), good = diff[0], bad = diff[diff.length - 1];
  const P = S.plan && pm >= S.plan.start ? S.plan : null, saved = P ? P.income - total(sumBy(list.filter(t => !TAX.test(t.mkey)), pm)) : 0;
  return `<section class="sec"><div class="sec-h"><h2>Podsumowanie: ${monthName(pm)}</h2><span class="tot">${money(sum)}</span></div>
    <p class="tiptext">${Math.abs(sum - usual) < 50 ? "Wydatki takie jak zwykle." : `To o ${money(Math.abs(sum - usual))} ${sum > usual ? "więcej" : "mniej"} niż w zwykłym miesiącu.`}${P ? ` Odłożone: <b class="${saved >= P.goal / Fin.planMonths(P) ? "" : "bad"}">${money(saved)}</b> z ${money(P.goal / Fin.planMonths(P))}.` : ""}</p>
    ${good.d < -20 ? `<p class="tiptext dim">Najlepiej poszło: ${esc(CATS[good.c].name)}, ${money(-good.d)} mniej.</p>` : ""}${bad.d > 20 ? `<p class="tiptext dim">Najbardziej wzrosło: ${esc(CATS[bad.c].name)}, ${money(bad.d)} więcej.</p>` : ""}
    <div class="two"><button class="btn ghost" data-month="${pm}">Zobacz miesiąc</button><button class="btn ghost" data-sumoff="${pm}">Schowaj</button></div></section>`;
}
/* Dane są tylko w telefonie: raz w miesiącu przypominamy o kopii */
function backupCard() {
  if (!NATIVE || ENRICHED.length < 30) return "";
  const t = Date.now(), last = S.lastBackup || 0;
  if (t - last < 30 * 864e5 || t < (S.backupLater || 0)) return "";
  return `<section class="sec"><div class="sec-h"><h2>Zapisz kopię danych</h2></div><p class="tiptext dim">${last ? `Ostatnia kopia: ${shortDate(isoDay(new Date(last)))}.` : "Nie masz jeszcze kopii."} Wszystko jest tylko w tym telefonie, więc bez niej zgubienie go oznacza utratę historii.</p>
    <div class="two"><button class="btn" data-act="export">Zapisz kopię</button><button class="btn ghost" data-act="backupLater">Za tydzień</button></div></section>`;
}
function openPlanEdit() {
  const P = S.plan || { income: planGuess(), goal: 50000 };
  openSheet("Cel oszczędzania", "Możesz go zmienić w każdej chwili.", `
    <div class="field"><span>Przychód na rękę, miesięcznie</span><input class="inp" id="plInc" type="number" inputmode="numeric" value="${P.income || ""}" style="width:120px"></div>
    <p class="note" style="margin:4px 0 8px">${WIT ? "Wypłata i stałe dorywcze razem." : "Etat i firma razem, po ZUS i podatkach. Bez VAT z faktur."}</p>
    <div class="field"><span>Ile odłożyć</span><input class="inp" id="plGoal" type="number" inputmode="numeric" value="${P.goal}" style="width:120px"></div>
    <div class="seg" style="margin:8px 0">${[30000, 50000, 60000, 75000].map(g => `<button data-plgoal="${g}">${g / 1000} tys.</button>`).join("")}</div>
    <div class="field"><span>Do kiedy (puste: w 12 miesięcy)</span><input class="inp" id="plBy" type="month" value="${P.by || ""}" style="width:160px"></div>
    <p class="tiptext" id="plOut" style="min-height:66px;margin:12px 0"></p>
    <button class="btn" data-act="planSave">Zapisz plan</button>
    ${S.plan ? '<button class="btn ghost" data-act="planDel" style="color:var(--red)">Usuń plan</button>' : ""}`);
  planPreview();
}
document.addEventListener("input", e => { if (["plInc", "plGoal", "plBy"].includes(e.target.id)) planPreview(); });
// po połowie miesiąca plan rusza od następnego: tego już nie da się uczciwie ocenić
function planStart() { const today = isoDay(new Date()); return S.plan?.start || (+today.slice(8, 10) > 15 ? monthKey(addMonths(today, 1, 1)) : monthKey(today)); }

function tennisCard(list) {
  const s = tennisStats(list);
  if (!s.n) return "";
  const hrs = h => (Math.round(h * 2) / 2).toString().replace(".", ",") + " h";
  return `<div class="card" data-cat="tennis" style="cursor:pointer">
    <h2>Tenis</h2>
    <div class="row2" style="margin:0;gap:8px 12px">
      <div><div class="mini-label">Na korcie</div><div class="mini-val num">${hrs(s.hours)}</div><div class="mini-sub">${s.n} ${plural(s.n, "rezerwacja", "rezerwacje", "rezerwacji")}</div></div>
      <div><div class="mini-label">Realnie za godzinę</div><div class="mini-val num">${money(s.perHour)}</div><div class="mini-sub">hala ${money(S.tennis.rate)}/h, lato ${money(S.tennis.summer ?? S.tennis.rate)}/h</div></div>
      <div><div class="mini-label">Multisport</div><div class="mini-val num">${s.cards}×</div><div class="mini-sub">zaoszczędzone ${money(s.saved)}</div></div>
      <div><div class="mini-label">Oddali znajomi</div><div class="mini-val num">${money(s.returned)}</div><div class="mini-sub">przelewy z „kort” w tytule</div></div>
    </div>
  </div>`;
}

/* Nadchodzące opłaty: z odstępów między płatnościami zgadujemy rytm (co 1, 2, 3 lub 12 miesięcy) i następny termin */
const medianOf = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor((s.length - 1) / 2)]; };
function addMonths(d, n, day) {
  const x = new Date(+d.slice(0, 4), +d.slice(5, 7) - 1 + n, 1, 12);
  x.setDate(Math.min(day, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate()));
  return isoDay(x);
}
// płacone co miesiąc, ale w różne dni (np. ręczny przelew za prąd): wystarczą cztery kolejne miesiące z płatnością
function monthlyHabit(dates) {
  const last = dates[dates.length - 1], months = new Set(dates.map(monthKey));
  for (let i = 1; i < 4; i++) if (!months.has(monthKey(addMonths(last, -i, 1)))) return null;
  const day = medianOf(dates.slice(-5).map(d => +d.slice(8, 10)));
  return { every: 1, last, day, next: addMonths(last, 1, day), loose: true };
}
function rhythm(pays) {
  const dates = [...new Set(pays.map(t => t.date))].sort();
  if (dates.length < 2) return null;
  const gaps = dates.slice(1).map((d, i) => daysBetween(dates[i], d) - 1);
  const every = [[1, 30.4], [2, 61], [3, 91], [12, 365]].find(([, days]) => Math.abs(medianOf(gaps) - days) <= 5);
  if (!every || gaps.filter(g => Math.abs(g - every[1]) <= 8).length < gaps.length * 0.6) return monthlyHabit(dates);
  // przy opłatach co miesiąc termin po 1. i przed końcem miesiąca liczymy z ostatnich czterech dat
  const last = dates[dates.length - 1], day = medianOf(dates.slice(-4).map(d => +d.slice(8, 10)));
  const near = Math.abs(day - +last.slice(8, 10)) <= 8 ? day : +last.slice(8, 10);
  return { every: every[0], last, day: near, next: addMonths(last, every[0], near) };
}
function upcoming(withHidden) {
  const by = {}, today = isoDay(new Date()), end = dataEnd(), out = [];
  for (const t of ENRICHED) if (["bills", "subs", "insurance", "loan"].includes(t.cat) && t.amount < 0 && t.currency === "PLN" && !t.part && (ui.acc === "all" || withHidden || t.accType === ui.acc)) (by[t.mkey] ||= []).push(t);
  for (const [key, all] of Object.entries(by)) {
    let groups = [["", all]];
    if (!rhythm(all)) { // kilka różnych opłat u jednego odbiorcy: rozdzielamy po kwocie
      const g = {}; for (const t of all) (g[Math.round(-t.amount)] ||= []).push(t);
      groups = Object.entries(g);
    }
    for (const [suffix, pays] of groups) {
      const r = rhythm(pays); if (!r) continue;
      if (daysBetween(r.next, end) > (r.loose ? 25 : 11)) continue; // dane sięgają dalej, a płatności nie było: opłata pewnie się skończyła
      while (r.next < today && end < r.next) r.next = addMonths(r.next, r.every, r.day); // brak świeżych danych: następny cykl
      const sums = pays.slice(0, 3).map(t => -t.amount), amt = pays[0].cat === "subs" ? sums[0] : medianOf(sums);
      const id = key + (suffix ? "|" + suffix : "");
      out.push({ ...r, id, name: pays[0].merchant, cat: pays[0].cat, amt, approx: Math.max(...sums) - Math.min(...sums) > 1, lastAmt: sums[0], pays, off: !!S.billOff?.[id], mute: !!S.billMute?.[id] });
    }
  }
  for (const [id, o] of Object.entries(S.ownBills || {})) {
    let next = o.next; const day = +o.next.slice(8, 10);
    while (o.every && next < today) next = addMonths(next, o.every, day);
    if (next >= today) out.push({ own: true, id, name: o.name, cat: "bills", amt: o.amt, lastAmt: o.amt, every: o.every, day, next, pays: [], off: false, mute: false });
  }
  return out.filter(x => withHidden || !x.off).sort((x, y) => x.next.localeCompare(y.next));
}
function dueText(d) {
  const n = daysBetween(isoDay(new Date()), d) - 1;
  return n === 0 ? "dzisiaj" : n === 1 ? "jutro" : n < 0 ? `${-n} ${n === -1 ? "dzień" : "dni"} po terminie` : `za ${n} dni`;
}
const about = b => (b.approx ? "ok. " : "") + money(b.amt);
const billRow = b => `<button class="bill" data-bill="${esc(b.id)}">${ico(b.cat)}
  <span class="n">${esc(b.name)}</span><span class="a">${about(b)}</span>
  <span class="meta">${b.own ? "dodana przez Ciebie" : "ostatnio " + shortDate(b.last)}</span><span class="when ${daysBetween(isoDay(new Date()), b.next) <= 4 ? "soon" : ""}">${b.loose ? "ok. " : ""}${shortDate(b.next)} · ${dueText(b.next)}</span></button>`;
function soonCard() {
  const soon = upcoming().filter(b => daysBetween(isoDay(new Date()), b.next) <= 8);
  if (!soon.length) return "";
  return `<section class="sec"><div class="sec-h"><h2>Zbliżają się opłaty</h2><span class="tot">${money(soon.reduce((s, b) => s + b.amt, 0))}</span></div>${soon.slice(0, 4).map(billRow).join("")}</section>`;
}
function fixedCard() {
  const up = upcoming(), keys = new Set(up.map(b => b.id.split("|")[0]));
  const loose = fixedCosts().filter(m => !keys.has(m.key) && !S.billOff?.[m.key]);
  const total = up.reduce((s, b) => s + (b.every ? b.amt / b.every : 0), 0) + loose.reduce((s, m) => s + m.monthly, 0);
  return `<div class="card" id="bills">
    <h2>Stałe opłaty${total ? ` · ok. ${money(total)}/mies.` : ""}</h2>
    ${up.map(billRow).join("")}
    ${loose.map(m => `<div class="bill">${ico(m.cat)}<span class="n">${esc(m.name)}</span><span class="a">${money(m.monthly)}</span><span class="meta">ostatnio ${shortDate(m.last)}</span><span class="when">bez stałej daty</span></div>`).join("")}
    <div class="mini-sub" style="margin-top:8px">Następne terminy zgaduję z poprzednich płatności, więc mogą się przesunąć o parę dni.</div>
    <button class="btn ghost" data-ownbill="" style="margin-top:10px">${svg("plus")}Dodaj własną opłatę</button>
    ${NATIVE && !S.remind?.on ? `<button class="btn ghost" data-remind="on">${svg("bell")}Przypominaj mi o opłatach</button>` : ""}
  </div>`;
}
function openOwnBill(id, tx) {
  const o = S.ownBills?.[id], t = tx && ENRICHED.find(x => x.id === tx), today = isoDay(new Date());
  let next = o?.next || (t ? t.date : today);
  if (t) while (next <= today) next = addMonths(next, 1, +t.date.slice(8, 10));
  const every = o ? o.every : 1;
  openSheet(o ? "Zmień opłatę" : "Własna opłata", "Przypomnę Ci o niej tak samo jak o rachunkach.", `
    <div class="field"><span>Nazwa</span><input class="inp" id="obName" maxlength="40" value="${esc(o?.name || t?.merchant || "")}" placeholder="np. Netflix, OC, ZUS" style="width:62%"></div>
    <div class="field"><span>Kwota (zł)</span><input class="inp" id="obAmt" type="number" inputmode="decimal" step="0.01" value="${o?.amt ?? (t ? -t.amount : "")}" style="width:150px"></div>
    <div class="field"><span>Najbliższy termin</span><input class="inp" id="obNext" type="date" min="${today}" value="${next}"></div>
    <div class="seg" id="obEvery" style="margin:8px 0 14px">${[[0, "Raz"], [1, "Co miesiąc"], [3, "Kwartał"], [12, "Co rok"]].map(([n, l]) => `<button data-obevery="${n}" aria-pressed="${every === n}">${l}</button>`).join("")}</div>
    <button class="btn" data-obsave="${esc(id || "")}">Zapisz</button>
    ${o ? `<button class="btn ghost" data-obdel="${esc(id)}" style="color:var(--red)">Usuń tę opłatę</button>` : ""}`);
}
function openBill(id) {
  if (S.ownBills?.[id]) { openOwnBill(id); return; }
  const b = upcoming(true).find(x => x.id === id); if (!b) return;
  const rhythmName = { 1: "co miesiąc", 2: "co 2 miesiące", 3: "co kwartał", 12: "co rok" }[b.every];
  openSheet(esc(b.name), `Następna: ${shortDate(b.next)} (${dueText(b.next)}), ${about(b)}, ${rhythmName}`, `
    <h4 class="sh" style="margin-top:4px">Poprzednie płatności</h4>
    ${b.pays.slice(0, 6).map(t => `<button class="payrow" data-tx="${esc(t.id)}"><span>${dayLabel(t.date)}</span><span class="num">${money(-t.amount, true)}</span></button>`).join("")}
    <div style="height:14px"></div>
    ${NATIVE && S.remind?.on ? `<button class="btn ghost" data-billmute="${esc(id)}">${b.mute ? "Włącz przypomnienia o tej opłacie" : "Nie przypominaj o tej opłacie"}</button>` : ""}
    <button class="btn ghost" data-billoff="${esc(id)}">To nie jest stała opłata, ukryj</button>`);
}

/* Przypomnienia na Androidzie: strona liczy terminy, telefon je pokazuje nawet przy zamkniętej aplikacji */
function reminderList() {
  if (!S.remind?.on) return [];
  const lead = S.remind.days ?? 1, out = [...yearReminders(), ...dateReminders(), ...(S.year ? [] : planReminders())];
  const word = ["dzisiaj", "jutro", "pojutrze", "za 3 dni"][lead] || `za ${lead} dni`;
  for (const b of upcoming(true)) {
    if (b.off || b.mute) continue;
    let d = b.next;
    for (let i = 0; i < 3; i++) { // trzy terminy do przodu, gdyby aplikacja długo nie była otwierana
      const w = addDays(d, -lead);
      out.push({ id: b.id + "|" + d, at: new Date(+w.slice(0, 4), +w.slice(5, 7) - 1, +w.slice(8, 10), 9).getTime(), title: `${b.name}: ${word} ${about(b)}`, text: b.own ? `Termin: ${shortDate(d)}.` : `Spodziewany termin: ${b.loose ? "ok. " : ""}${shortDate(d)}. Ostatnio ${shortDate(b.last)}, ${money(b.lastAmt, true)}.` });
      if (!b.every) break;
      d = addMonths(d, b.every, b.day);
    }
  }
  return out;
}
function syncReminders() {
  if (!NATIVE?.setReminders) return;
  const j = JSON.stringify(reminderList());
  if (j !== syncReminders._last) { syncReminders._last = j; NATIVE.setReminders(j); }
}
function remindCard() {
  if (!NATIVE?.setReminders) return "";
  const on = !!S.remind?.on, days = S.remind?.days ?? 1, blocked = on && !NATIVE.canNotify();
  return `<div class="card"><h2>Przypomnienia o opłatach</h2>
    ${on ? `${blocked ? '<p class="note" style="margin:0 0 8px;color:var(--red)">Android blokuje powiadomienia tej aplikacji.</p><button class="btn" data-remind="ask">Zezwól na powiadomienia</button>' : '<p class="note" style="margin:0 0 8px">Powiadomienie przyjdzie około 9:00.</p>'}
      <div class="seg" style="margin:8px 0">${[[0, "W dniu"], [1, "Dzień wcześniej"], [3, "3 dni"]].map(([n, l]) => `<button data-reminddays="${n}" aria-pressed="${days === n}">${l}</button>`).join("")}</div>
      <button class="btn ghost" data-remind="test">Pokaż przykładowe powiadomienie</button><button class="btn ghost" data-remind="off">Wyłącz przypomnienia</button>`
    : '<p class="note" style="margin:0 0 10px">Gdy zbliża się rachunek albo subskrypcja, telefon da Ci znać. Terminy zgaduję z poprzednich płatności.</p><button class="btn" data-remind="on">Włącz przypomnienia</button>'}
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
  <button class="back" data-act="back">${svg("chevL")}Przegląd</button>
  <div class="card">
    <div class="hero-label">${ico(cat)}${CATS[cat].name} · ${periodName()}</div>
    <div class="hero-num">${money(total)}</div>
    <div class="hero-sub"><span>${list.length} ${plural(list.length, "płatność", "płatności", "płatności")} · średnio ${money(list.length ? total / list.length : 0, true)}</span></div>
  </div>
  ${SPEND_CATS.includes(cat) && cat !== "unknown" ? `<button class="btn ghost" data-limit="${cat}" style="margin-top:12px">${S.bud ? "Kwota w budżecie" : S.limits?.[cat] ? `Limit ${money(S.limits[cat])} miesięcznie, zmień` : "Ustaw miesięczny limit"}</button>` : ""}
  ${cat === "groceries" ? `<button class="btn ghost" data-p="page" data-v="receipts" style="margin-bottom:12px">Na jakie produkty to idzie?</button>` : ""}
  ${SPEND_CATS.includes(cat) ? judgeCard(cat) : ""}
  ${cat === "tennis" ? tennisCard(list) : ""}
  <div class="card">
    <h2>Gdzie</h2>
    ${ms.map(m => `
      <button class="cat" data-merchant="${esc(m.name)}">
        <span class="ico txt">${esc(m.name.slice(0, 2).toUpperCase())}</span>
        <span><span class="n" style="display:block">${esc(m.name)}</span><span class="bar" style="display:block;width:${Math.max(2, m.sum / max * 100).toFixed(1)}%"></span></span>
        <span class="s">${money(m.sum)}</span><span class="d">${m.n}×</span>
      </button>`).join("")}
  </div>
  <div class="sec-h" style="margin-top:18px"><h2>Płatności</h2></div>
  ${txList(list)}`;
}

// długa lista dorysowuje się partiami przy przewijaniu; partia kończy się zawsze pełnym dniem
const CHUNK = 80;
function txList(list) {
  if (!list.length) return `<div class="empty">Nic tu nie ma.</div>`;
  let n = Math.min(CHUNK, list.length); while (n < list.length && list[n].date === list[n - 1].date) n++;
  txList._rest = list.slice(n); return txRows(list.slice(0, n)) + (txList._rest.length ? '<div id="txMore" class="empty">Wczytuję starsze…</div>' : "");
}
let moreObs = null;
function watchMore() {
  const m = $("#txMore"); if (!m || typeof IntersectionObserver === "undefined") return;
  moreObs?.disconnect(); moreObs = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting) || !m.isConnected) return; m.insertAdjacentHTML("beforebegin", txList(txList._rest).replace(/<div id="txMore".*$/, "")); moreObs.unobserve(m); if (txList._rest.length) moreObs.observe(m); else m.remove(); }, { rootMargin: "900px" });
  moreObs.observe(m);
}
function txRows(list) {
  const groups = {};
  for (const t of list) (groups[t.date] ||= []).push(t);
  return Object.entries(groups).map(([d, ts]) => `
    <div class="day">${dayLabel(d)}</div>
    <div class="txgroup">${ts.map(t => `
      <button class="tx" ${ui.sel && ui.view === "list" ? `data-p="selrow" data-a="${esc(t.parentId || t.id)}" aria-pressed="${ui.sel.has(t.parentId || t.id)}"` : `data-tx="${esc(t.parentId || t.id)}"`}>
        ${ico(t.cat)}
        <span class="tx-name">${esc(t.merchant)}${t.pending ? `<span class="tag">oczekuje</span>` : ""}${t.accType === "business" ? `<span class="tag">firma</span>` : ""}${t.src === "manual" ? `<span class="tag">${isCashPay(t) ? "gotówka" : "ręcznie"}</span>` : ""}${t.edited ? `<span class="tag">poprawiona</span>` : ""}${t.src === "notif" ? `<span class="tag">${t.guess ? "zgadnięta kategoria" : "z powiadomienia"}</span>` : ""}${t.src === "pdf" ? `<span class="tag">PDF</span>` : ""}${t.part ? `<span class="tag">część</span>` : ""}${t.splitParent ? `<span class="tag">podzielona</span>` : ""}</span>
        <span class="tx-amt num ${t.amount > 0 ? "plus" : ""}">${t.amount > 0 ? "+" : "−"}${money(Math.abs(t.amount), true).replace("-", "")}</span>
        <span class="tx-meta">${t.note ? `„${esc(t.note)}” · ` : ""}${esc(CATS[t.cat].name)}${t.cat === "tennis" && t.amount < 0 ? ` · ${tennisLabel(-t.amount, t.date)}` : ""} · ${t.person ? (t.purpose ? `„${esc(t.purpose)}”` : "bez tytułu") : esc(t.title.replace(/Nr karty \S+/, "").replace(/Płatność kartą \d{2}\.\d{2}\.\d{4}/, "Karta").replace(/Nr transakcji \d+/, "").replace(/Płatność BLIK \d{2}\.\d{2}\.\d{4}/, "BLIK").replace(/(https?:\/\/)?(www\.)?[a-z0-9.-]+\.(pl|com|net|eu)\S*/i, "").trim().slice(0, 70))}</span>
      </button>`).join("")}</div>`).join("");
}

function listView() {
  const q = norm(ui.q);
  let list = (ui.day ? filtered({ allMonths: true }).filter(t => t.date === ui.day) : filtered()).filter(t => !t.virtual);
  const LF = { all: ["Wszystko", () => true], spend: ["Wydatki", t => isSpend(t) && t.amount < 0], income: ["Wpływy", t => t.amount > 0 && !CATS[t.cat].excluded], manual: ["Dodane ręcznie", t => t.src === "manual"], unknown: ["Bez kategorii", t => t.cat === "unknown"] };
  list = list.filter(LF[ui.lf]?.[1] || LF.all[1]);
  if (ui.f.cat) list = list.filter(t => t.cat === ui.f.cat);
  if (ui.f.pay) list = list.filter(t => payOf(t) === ui.f.pay);
  if (q) list = list.filter(t => norm(t.merchant + " " + t.contractor + " " + t.title + " " + CATS[t.cat].name + " " + t.note).includes(q));
  const spend = spendOf(list);
  return `${ui.day ? `<button class="back" data-act="back">${svg("chevL")}Przegląd</button><div class="dayhead"><h2>${dayLabel(ui.day)}</h2><button class="chip" data-act="clearDay">Pokaż wszystkie dni</button></div>` : ""}<input class="search" type="search" placeholder="Szukaj: sklep, tytuł, kategoria, notatka…" value="${esc(ui.q)}" id="q">
  <div class="lf"><button class="chip" data-p="filteropen" aria-pressed="${!!filterCount()}">${svg("filter")}Filtry${filterCount() ? ` (${filterCount()})` : ""}</button>${Object.entries(LF).map(([k, [n]]) => `<button class="chip" data-lf="${k}" aria-pressed="${ui.lf === k}">${n}</button>`).join("")}</div>
  <div class="listsum"><span class="note">${list.length} ${plural(list.length, "transakcja", "transakcje", "transakcji")} · wydatki ${money(spend, true)}</span>${list.length && !ui.sel ? '<button class="link" data-p="selstart">Zaznacz</button>' : ""}</div>
  ${txList(list)}<div style="height:12px"></div>`;
}

const inboxKey = t => t.mkey === "—" ? "id:" + t.id : t.mkey;
function inboxView() {
  const unknown = ENRICHED.filter(t => t.cat === "unknown" && counted(t));
  const byM = {};
  // płatności bez nazwy nie mają ze sobą nic wspólnego, więc każda dostaje kategorię osobno
  for (const t of unknown) { const k = inboxKey(t), m = byM[k] ||= { key: k, name: k === t.mkey ? t.merchant : "Bez nazwy", sum: 0, n: 0, ex: t, hint: k === t.mkey ? null : amountHint(t) }; m.sum -= t.amount; m.n++; }
  const ms = Object.values(byM).sort((a, b) => b.sum - a.sum);
  const quick = WIT ? ["groceries", "cosm", "cigs", "eatout", "transport", "clothes", "health", "parents", "other"].filter(hasCat) : ["groceries", "eatout", "fun", "sport", "car", "home", "health", "shopping", "people", "other"].filter(hasCat);
  const dups = heldCard() + ownCard() + suspectCard() + checkCard();
  if (!ms.length && dups) return dups;
  if (!ms.length) return `<div class="card empty" style="margin-top:14px">Wszystko ma kategorię.<br><span class="note">Nowe, nieznane sklepy pojawią się tutaj po kolejnym imporcie.</span></div>`;
  return `${dups}<p class="note" style="margin:${dups ? 16 : 4}px 4px 10px">Tych sklepów nie rozpoznałem. Stuknij nazwę, żeby zobaczyć konkretną transakcję, albo od razu wybierz kategorię: każda kolejna płatność w tym miejscu przypisze się sama.</p>
  <div class="card">${ms.map(m => `
    <div class="ibx">
      <button class="ibx-tap" data-ibx="${esc(m.key)}" aria-expanded="${ui.ibxOpen === m.key}">
        <div class="ibx-head"><span class="ibx-name">${esc(m.name)}</span><span class="num" style="font-weight:600">${money(m.sum, true)}</span></div>
        <div class="ibx-meta">${m.n}× · ostatnio ${m.ex.date.slice(8,10)}.${m.ex.date.slice(5,7)} · ${m.n === 1 ? "stuknij, żeby otworzyć transakcję" : (ui.ibxOpen === m.key ? "stuknij, żeby zwinąć" : "stuknij, żeby zobaczyć transakcje")}</div>
      </button>
      ${ui.ibxOpen === m.key ? `<div class="ibx-list">${txList(unknown.filter(t => inboxKey(t) === m.key))}</div>` : ""}
      ${m.hint ? `<p class="tiptext dim" style="margin:4px 0">Taka sama kwota to dotąd zawsze: ${esc(CATS[m.hint].name)}.</p>` : ""}<div class="choices">${(m.hint ? [m.hint, ...quick.filter(c => c !== m.hint)] : quick).map(c => `<button class="choice" data-assign="${esc(m.key)}" data-c="${c}">${svg(CATS[c].icon)}${CATS[c].name}</button>`).join("")}
        <button class="choice" data-tx="${esc(m.ex.id)}">Inna…</button></div>
    </div>`).join("")}</div>`;
}

function installCard() {
  if (NATIVE) return "";
  const standalone = matchMedia("(display-mode: standalone)").matches;
  if (standalone) return "";
  return `<div class="card">
    <h2>Aplikacja na telefonie</h2>
    ${installEvt
      ? '<button class="btn" data-act="install">Zainstaluj aplikację „Finanse”</button>'
      : /iPhone|iPad/.test(navigator.userAgent) ? '<p class="note" style="margin:0">W Safari: <b>Udostępnij</b> → <b>Do ekranu początkowego</b> → <b>Dodaj</b>. Potem otwieraj ikonę „Finanse”: dane z Safari i z ikony są osobne, więc wczytuj je dopiero tam.</p>'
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
const SECONDARY = new Set(["bank", "notif"]);
function dedupeBank() {
  dedupeTier(t => !t.src, t => t.src === "pdf");
  dedupeTier(t => !t.src || t.src === "pdf", t => SECONDARY.has(t.src));
}
function dedupeTier(isPrimary, isSecondary) {
  const pool = {};
  for (const t of Object.values(S.txns)) if (isPrimary(t)) (pool[t.amount.toFixed(2)] ||= []).push({ id: t.id, date: t.date, acc: accNumber(t.account) });
  const near = (a, b) => Math.abs(Date.parse(a) - Date.parse(b)) <= 3 * 864e5;
  // najpierw pary z tą samą datą, dopiero potem przesunięte o parę dni
  for (const exact of [true, false]) for (const [id, t] of Object.entries(S.txns)) {
    if (!isSecondary(t)) continue;
    const list = pool[t.amount.toFixed(2)]; if (!list) continue;
    const acc = accNumber(t.account);
    // bank księguje płatność w dniu powiadomienia albo później; wcześniejsza taka sama kwota (np. codzienny przelew) to co innego. Po północy data bywa z poprzedniego dnia
    const late = t.src === "notif" && new Date(t.notifTime).getHours() >= 6, fits = x => exact ? x.date === t.date : near(x.date, t.date) && !(late && x.date < t.date);
    let i = list.findIndex(x => fits(x) && acc && x.acc === acc);
    if (i < 0 && !acc) i = list.findIndex(fits);
    if (i >= 0) {
      const keep = list.splice(i, 1)[0].id;
      // kategoria i notatka nadane wpisowi z powiadomienia przechodzą na wpis z CSV
      if (S.txCat[id] && !S.txCat[keep]) S.txCat[keep] = S.txCat[id];
      for (const m of [S.owed, S.asked]) if (m[id]) { m[keep] ??= m[id]; delete m[id]; }
      if (S.notes[id] && !S.notes[keep]) S.notes[keep] = S.notes[id];
      if (S.splits[id] && !S.splits[keep]) S.splits[keep] = S.splits[id];
      delete S.txCat[id]; delete S.notes[id]; delete S.splits[id]; delete S.edits[id]; delete S.txns[id];
    }
  }
}

/* ============================================================
   Aplikacja na Androida: płatności z powiadomień (ING, Portfel Google)
   ============================================================ */
const NATIVE = window.Android || null;
const IOS = !NATIVE && /iPhone|iPad|iPod/.test(navigator.userAgent);
// iOS pokazuje klawiaturę tylko, gdy focus() pada od razu w obsłudze stuknięcia
function focusField(sel) { if (IOS) $(sel)?.focus({ preventScroll: true }); else setTimeout(() => $(sel)?.focus(), 250); }
const WALLET_PKG = /walletnfcrel/;
const NOTIF_ACC = "Z powiadomień", NOTIF_ACC_BIZ = "Z powiadomień (firma)";
const MONEY_RE = /([+\-−–]\s*)?(\d{1,3}(?:[ \u00a0\u202f.]\d{3})+|\d+)[,.](\d{2})\s*(?:zł|zl|PLN)(?![A-Za-z])|(?:PLN|zł)\s*([+\-−–]\s*)?(\d{1,3}(?:[ \u00a0\u202f.]\d{3})+|\d+)[,.](\d{2})/i;
const MONEY_ALL = new RegExp(MONEY_RE.source, "gi");
// pierwsza kwota, która nie jest saldem ani limitem
function moneyIn(text) {
  const l = [...text.matchAll(MONEY_ALL)], m = l.find(x => !/(SALDO|DOSTEPN\w*( SRODKI)?|POZOSTALO|LIMIT)[^0-9]{0,25}$/.test(norm(text.slice(0, x.index)))) || l[0]; if (!m) return null;
  const whole = (m[2] || m[5]).replace(/[ \u00a0\u202f.]/g, ""), cents = m[3] || m[6], sign = (m[1] || m[4] || "").trim();
  return { value: parseFloat(whole + "." + cents), sign: sign === "+" ? "+" : sign ? "-" : "", raw: m[0] };
}
const NOTIF_NOISE = /^(PLATNOSC|TRANSAKCJA|ZAPLACONO|WYDANO|OBCIAZENIE|KARTA|KARTA DEBETOWA|BLIK|MOJE ING|ING|ING BANK SLASKI|GOOGLE PAY|PORTFEL|PORTFEL GOOGLE|GOOGLE WALLET|NOWA TRANSAKCJA|POWIADOMIENIE|PRZELEW|WPLYW|SALDO|KONTO|RACHUNEK|DOSTEPNE SRODKI|KWOTA|W KWOCIE|NA KWOTE|VISA|MASTERCARD)\b/;
/* ING pisze: „100,00 PLN więcej na Twoim koncie - KONTO Mobi - przelew na telefon BLIK”. „Więcej” i „mniej” mówią wprost,
   w którą stronę poszły pieniądze; dalej jest nazwa konta (taka jak w pliku CSV), a po niej opis. */
const FLOW_RE = /(więcej|mniej)\s+na\s+(?:twoim\s+|twojej\s+)?(?:koncie|rachunku|karcie)(?![a-ząćęłńóśźż])\s*(?:[-–—:]\s*(.+))?/i;
const FLOW_WORDS = /^(?:(?:przelew(?:u|y)?|płatność|płatności|transakcja|transakcji|operacja|zakup|kartą|karty|karta|blik|na telefon|przychodzący|wychodzący|natychmiastowy|ekspresowy|własny|wewnętrzny|krajowy|internetowy|internetowa|zbliżeniowa|zlecenie stałe|wypłata|wpłata|gotówki|z bankomatu|w bankomacie|we wpłatomacie|wykonany|wykonana|zrealizowany|zaksięgowany)(?=[\s.,:]|$)[\s.,:]*)+/i;
function bankFlow(text) {
  const m = String(text || "").replace(/\s*\n\s*/g, " - ").match(FLOW_RE); if (!m) return null;
  const parts = (m[2] || "").split(/\s+[-–—]\s+/).map(s => s.trim().replace(/\.$/, "")).filter(Boolean), isAcc = parts.length > 1 || /^(OTWARTE )?(KONTO|RACHUNEK)\b/.test(norm(parts[0] || "")) || !!S.accounts[parts[0]];
  const acc = isAcc ? parts.shift() || "" : ""; let name = "";
  for (const p of parts) { const c = p.replace(MONEY_ALL, " ").replace(FLOW_WORDS, "").replace(/^(?:od|do|dla|w|we|u|na rzecz)\s+/i, "").replace(/\+?\d[\d *x]{6,}/g, " ").replace(/\s+/g, " ").trim(); if (/[A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż]{3}/.test(c)) { name = c.slice(0, 60); break; } }
  return { plus: m[1].toLowerCase() === "więcej", acc, reason: parts.join(" - ").slice(0, 200), name };
}
function merchantFrom(n, plus) {
  // kwoty znikają przed cięciem na kawałki: inaczej przecinek w „102,00 PLN” zostawia „00 PLN …” jako nazwę
  const lines = [n.title, n.text, n.sub].filter(Boolean).join("\n").replace(MONEY_ALL, " ");
  const cut = s => s.replace(MONEY_ALL, " ").replace(/\b\d{1,2}[.\-\/]\d{1,2}(?:[.\-\/]\d{2,4})?\b/g, " ")
    .replace(/(?:\*|x|•|\.){2,}\s*\d{2,4}/gi, " ").replace(/\b(?:nr|numer)\s*\S+/gi, " ").replace(/\s+/g, " ").replace(/^[\s,.:;\-–]+|[\s,.:;\-–]+$/g, "").trim();
  // Portfel Google: tytuł to zwykle nazwa sklepu
  if (WALLET_PKG.test(n.pkg)) { const t = cut(n.title || ""); if (t && !NOTIF_NOISE.test(norm(t))) return t; }
  // „w Biedronka”, „u Kowalski”, „Odbiorca: …”, przy wpływie „od …”
  const marker = plus ? /(?:^|[\s,(])(?:od|nadawca|zleceniodawca)\s*:?\s+([^\n,;·|]+)/i : /(?:^|[\s,(])(?:(?:w|u|we|dla|odbiorca|kontrahent|akceptant)\s*:?|(?:sklep|miejsce)\s*:)\s+([^\n,;·|]+)/i;
  const mm = lines.match(marker);
  if (mm) { const c = cut(mm[1]); if (c.length >= 2 && !/^(KWOCIE|KWOTE|DNIU|PLN|ZL|MOJE|APLIKACJI|KRAJU|INTERNECIE|SKLEPIE INTERNETOWYM)/.test(norm(c))) return c.slice(0, 60); }
  // inaczej: pierwszy kawałek tekstu, który nie jest kwotą, datą ani ogólnikiem
  for (const seg of lines.split(/[\n,;·|•]+/)) {
    const c = cut(seg); const nc = norm(c);
    if (c.length < 3 || !/[A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż]{3}/.test(c) || NOTIF_NOISE.test(nc) || nc === norm(n.app)) continue;
    return c.slice(0, 60);
  }
  return "";
}
const ATM_RE = /BANKOMA[TC]|WYPLA[TC]\w* (GOTOWK|BLIK)/, ATM_FEE = /(PROWIZJA|OPLATA) ZA/;
function parseNotif(n) {
  const raw = [n.title, n.text, n.sub].filter(Boolean).join("\n");
  const h = norm(raw), flow = WALLET_PKG.test(n.pkg) ? null : bankFlow(n.text) || bankFlow(n.title);
  // „więcej/mniej na koncie” znaczy, że pieniądze już się ruszyły, więc to nie reklama ani prośba o zgodę
  if (flow) {
    const m = moneyIn(raw); if (!m || !(m.value > 0)) return { skip: "brak kwoty" };
    const r = norm(flow.reason), kind = ATM_RE.test(r) && !ATM_FEE.test(r) && !flow.plus ? "WYPŁATA GOTÓWKI" : /WPLATOMAT|WPLATA GOTOWK/.test(r) ? "WPŁATA GOTÓWKI" : /BLIK/.test(r) ? "BLIK" : /PRZELEW|ZLECENIE STALE/.test(r) ? "PRZELEW" : flow.plus ? "WPŁYW" : "PŁATNOŚĆ KARTĄ";
    return { amount: m.value, plus: flow.plus, merchant: flow.name, title: flow.reason || cap1(kind.toLowerCase()), raw: rawNote(raw), kind, acc: flow.acc, flow: true, biz: flow.acc ? accType(flow.acc) === "business" : /FIRM|BIZNES/.test(h) };
  }
  if (/ODRZUC|NIEUDAN|ODMOW|ANULOW|NIE POWIODL|NIEWYSTARCZ|ZABLOKOWAN|WYCOFAN/.test(h)) return { skip: "odrzucona albo anulowana" };
  if (/POTWIERDZ|AUTORYZ|\bKOD\b|KODEM|ZALOGUJ|LOGOWANI|ZATWIERDZ|CZEKA NA/.test(h) && !/ZAPLACON|ZAKSIEGOW|WYKONAN|ZREALIZOWAN/.test(h)) return { skip: "prośba o potwierdzenie, nie płatność" };
  if (/LIMIT|PROMOCJ|OFERT|RATY|KREDYT GOTOWK|ZYSKAJ|ZAPROS|NAGROD/.test(h) && !/PLATNOSC|ZAPLAC|WPLYW|OBCIAZ|TRANSAKCJ/.test(h)) return { skip: "reklama albo informacja" };
  const m = moneyIn(raw); if (!m || !(m.value > 0)) return { skip: "brak kwoty" };
  let plus = /WPLYW|WPLYNEL|WPLYNAL|WPLYNELO|OTRZYMAL|PRZYCHODZ|UZNAN|ZASILEN|ZWROT|PRZELEW OD|DOSTAL|ZAKSIEGOWANO WPLAT|WIECEJ NA/.test(h);
  if (m.sign === "+") plus = true;
  if (m.sign === "-") plus = false;
  if (WALLET_PKG.test(n.pkg) && !/ZWROT/.test(h)) plus = false;
  const atm = !plus && ATM_RE.test(h) && !ATM_FEE.test(h);
  const kind = atm ? "WYPŁATA GOTÓWKI" : /BLIK/.test(h) ? "BLIK" : /PRZELEW/.test(h) ? "PRZELEW" : /WPLATOMAT|WPLATA GOTOWK/.test(h) ? "WPŁATA GOTÓWKI" : !plus && /WYPLA[TC]|BANKOMAT/.test(h) && !ATM_FEE.test(h) ? "WYPŁATA GOTÓWKI" : "PŁATNOŚĆ KARTĄ";
  return { amount: m.value, plus, merchant: merchantFrom(n, plus), title: rawNote(raw), raw: rawNote(raw), kind, biz: /FIRM|BIZNES|DIRECT/.test(h) };
}
const rawNote = raw => raw.replace(/\s*\n\s*/g, " · ").slice(0, 300);
const pkgsOf = t => t.texts ? Object.keys(t.texts) : t.pkgs || [];
const gapOf = (a, b) => Math.abs((a.notifTime || 0) - (b.notifTime || 0));
const NAME_NOISE = /^(SKLEP|MARKET|SUPERMARKET|POLSKA|SPOLKA|SKLEPY|PLATNOSC|KARTA|APTEKA|STACJA|PALIW|RESTAURACJA)$/;
function sameShop(a, b) {
  if (!a.contractor || !b.contractor) return true;
  if (classify(a).mkey === classify(b).mkey) return true;
  const words = t => norm(t.contractor).split(/[^A-Z0-9]+/).filter(w => w.length >= 4 && !/^\d+$/.test(w) && !NAME_NOISE.test(w));
  const wb = new Set(words(b));
  return words(a).some(w => wb.has(w));
}
const isWal = t => pkgsOf(t).some(p => WALLET_PKG.test(p));
// Portfel zna tylko karty, więc przelew albo bankomat z ING na tę samą kwotę to coś innego
const mayMatch = (a, b) => { const move = t => !isWal(t) && /PRZELEW|WYPLATA GOTOWKI|ZLECENIE STALE/.test(norm(t.details + " " + t.title)); return !(isWal(a) && move(b) || isWal(b) && move(a)); };
// odświeżone powiadomienie: ta sama aplikacja i kwota w ciągu 15 minut, a jedna treść zawiera drugą
const sameNote = (t, pkg, raw, amount, time) => { const was = t.texts?.[pkg]; return !!was && Math.abs(t.amount - amount) < .005 && Math.abs((t.notifTime || 0) - time) < 15 * 60e3 && (was.includes(raw) || raw.includes(was)); };
/* Portfel i ING opisują jedną płatność osobno. Łączymy tylko wpisy z RÓŻNYCH aplikacji: w ciągu 15 minut zawsze,
   do doby tylko gdy zgadza się sklep. Dwa wpisy z tej samej aplikacji mogą być dwiema płatnościami: o te pytamy. */
function findTwin(tx, list = Object.values(S.txns)) {
  return list.filter(t => t !== tx && t.src === "notif" && Math.abs(t.amount - tx.amount) < 0.005 && !pkgsOf(t).some(p => pkgsOf(tx).includes(p)) && mayMatch(t, tx))
    .map(t => ({ t, gap: gapOf(t, tx), shop: sameShop(t, tx) }))
    .filter(x => x.gap < 15 * 60e3 || x.shop && x.gap < 864e5)
    .sort((x, y) => y.shop - x.shop || x.gap - y.gap)[0]?.t;
}
function absorb(keep, drop) {
  (keep.merged ||= []).push({ ...drop, merged: undefined }, ...(drop.merged || []));
  if (!keep.before) keep.before = { contractor: keep.contractor, title: keep.title, account: keep.account, pkgs: pkgsOf(keep), texts: { ...keep.texts }, contractorFromWallet: !!keep.contractorFromWallet };
  const dropWallet = pkgsOf(drop).some(p => WALLET_PKG.test(p));
  if (drop.contractor && (!keep.contractor || dropWallet && !keep.contractorFromWallet)) { keep.contractor = keep.rawContractor = drop.contractor; keep.contractorFromWallet = dropWallet; }
  if (!dropWallet) { keep.title = drop.title; if (drop.account === NOTIF_ACC_BIZ) keep.account = drop.account; }
  keep.texts = { ...drop.texts, ...keep.texts };
  keep.pkgs = [...new Set([...pkgsOf(keep), ...pkgsOf(drop), ...(drop.pkgs || [])])];
  for (const m of [S.txCat, S.notes, S.splits]) if (m[drop.id] !== undefined) { m[keep.id] ??= m[drop.id]; delete m[drop.id]; }
  delete S.txns[drop.id];
}
function unmerge(id) {
  const t = S.txns[id]; if (!t?.merged) return;
  for (const x of t.merged) S.txns[x.id] = { ...x, noMerge: 1 };
  Object.assign(t, t.before, { rawContractor: t.before.contractor, noMerge: 1 });
  delete t.merged; delete t.before;
}
// wpisy, które weszły podwójnie przed tą poprawką
function mergeNotifs() {
  let n = 0;
  for (const t of Object.values(S.txns).filter(t => t.src === "notif").sort((x, y) => x.notifTime - y.notifTime)) {
    if (!S.txns[t.id] || t.noMerge) continue;
    const twin = findTwin(t, Object.values(S.txns).filter(x => !x.noMerge));
    if (twin) { t.notifTime <= twin.notifTime ? absorb(t, twin) : absorb(twin, t); n++; }
  }
  if (n) save();
  return n;
}
// ta sama kwota w tym samym sklepie w ciągu doby, a nie wiadomo na pewno: decyduje użytkownik
function suspects() {
  const ns = Object.values(S.txns).filter(t => t.src === "notif" && !t.pair).sort((x, y) => x.notifTime - y.notifTime), out = [], used = new Set();
  ns.forEach((t, i) => {
    if (used.has(t.id)) return;
    const u = ns.slice(i + 1).find(x => !used.has(x.id) && !(x.noMerge && t.noMerge) && Math.abs(x.amount - t.amount) < 0.005 && gapOf(x, t) < (t.amount > 0 ? 15 * 60e3 : 864e5) && mayMatch(x, t) && sameShop(x, t)); // dwa wpływy tego samego dnia to zwykle dwie osoby
    if (u) { out.push([t, u]); used.add(t.id); used.add(u.id); }
  });
  return out;
}
const clock = t => new Date(t.notifTime).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });
function suspectCard() {
  const l = suspects(); if (!l.length) return "";
  return `<div class="card"><h2>Czy to ta sama płatność?</h2>
    ${l.map(([a, b]) => `<div class="dup"><div class="ibx-head"><span class="ibx-name">${esc(classify(a).merchant)}</span><span class="num" style="font-weight:600">2 × ${money(Math.abs(a.amount), true)}</span></div>
      <div class="ibx-meta">${dayLabel(a.date)}, ${clock(a)} i ${a.date === b.date ? "" : dayLabel(b.date) + ", "}${clock(b)}</div>
      <div class="two"><button class="btn" data-dup="${esc(a.id)}|${esc(b.id)}">Tak, połącz</button><button class="btn ghost" data-notdup="${esc(a.id)}|${esc(b.id)}">Nie, to dwie</button></div></div>`).join("")}</div>`;
}
/* Portfel Google jest głównym źródłem płatności kartą. Kartę zgłoszoną tylko przez ING trzymamy w S.held i po 20 minutach pytamy,
   czy ją dodać: tak nic nie wchodzi podwójnie ani omyłkowo, ale też nic nie ginie (karta fizyczna, zakupy w sieci).
   Zanim Portfel przyśle pierwszą płatność, ING działa jak dotąd. BLIK, przelewy, wpływy i bankomat zna tylko ING, więc wchodzą od razu. */
const HOLD = 20 * 60e3;
const walletSeen = () => S.walletAt || Math.max(0, ...Object.values(S.txns).filter(t => t.src === "notif" && pkgsOf(t).some(p => WALLET_PKG.test(p))).map(t => t.notifTime || 0));
const walletFirst = () => S.srcMain === "wallet" && walletSeen() > Date.now() - 45 * 864e5;
const heldTwin = tx => Object.values(S.held).filter(t => mayMatch(t, tx)).map(t => ({ t, gap: gapOf(t, tx) })).filter(x => Math.abs(x.t.amount - tx.amount) < .005 && (x.gap < 15 * 60e3 || x.gap < 864e5 && sameShop(x.t, tx))).sort((a, b) => a.gap - b.gap)[0]?.t;
// czekające bez tych, które są już w pliku z banku
function heldNow() {
  const l = Object.values(S.held); if (!l.length) return l; const file = Object.values(S.txns).filter(t => !SECONDARY.has(t.src) && t.src !== "manual");
  return l.filter(t => Date.now() - t.notifTime > HOLD && !file.some(f => { const d = (Date.parse(f.date) - Date.parse(t.date)) / 864e5; return Math.abs(f.amount - t.amount) < .005 && d >= 0 && d <= 2; })).sort((a, b) => b.notifTime - a.notifTime);
}
function heldCard() {
  const l = heldNow(); if (!l.length) return "";
  return `<div class="card"><h2>Tylko z ING, bez Portfela</h2><p class="tiptext dim">Płatność kartą albo pomyłka banku. Dodaj, jeśli naprawdę zapłaciłeś.</p>${l.slice(0, 20).map(t => `<div class="dup"><div class="ibx-head"><span class="ibx-name">${esc(t.contractor || "Bez nazwy")}</span><span class="num" style="font-weight:600">${money(-t.amount, true)}</span></div><div class="ibx-meta">${dayLabel(t.date)}, ${clock(t)}</div><p class="tiptext dim">${esc(t.title.slice(0, 120))}</p><div class="two"><button class="btn" data-p="held" data-a="${esc(t.id)}" data-v="1">Dodaj</button><button class="btn ghost" data-p="held" data-a="${esc(t.id)}" data-v="">Pomiń</button></div></div>`).join("")}</div>`;
}
function ingestNotif(n) {
  const log = { t: n.time, app: n.app || n.pkg, text: [n.title, n.text].filter(Boolean).join(" · ").slice(0, 240) };
  S.notifLog = [log, ...(S.notifLog || [])].slice(0, 40);
  const p = parseNotif(n);
  if (p.skip) { log.res = "pominięte: " + p.skip; return null; }
  const wal = WALLET_PKG.test(n.pkg), ing = /^pl\.ing\./.test(n.pkg); if (wal) S.walletAt = Math.max(S.walletAt || 0, n.time);
  if (ing && S.srcMain === "only") { log.res = "pominięte: ING wyłączone w ustawieniach"; return null; }
  const amount = +(p.plus ? p.amount : -p.amount).toFixed(2);
  const date = isoDay(new Date(n.time));
  const again = [...Object.values(S.txns), ...Object.values(S.held)].find(t => t.src === "notif" && sameNote(t, n.pkg, p.raw, amount, n.time));
  if (again) {
    // pełniejsza treść uzupełnia nazwę i konto
    if (p.raw.length > again.texts[n.pkg].length) { again.texts[n.pkg] = p.raw; if (!isWal(again)) { again.title = p.title; again.details = p.kind; } if (p.acc) again.acc = p.acc; if (!again.contractor && p.merchant) again.contractor = again.rawContractor = p.merchant; }
    log.res = "powtórka tego samego powiadomienia"; return null;
  }
  if (Object.values(S.trash).some(x => x.t.src === "notif" && sameNote(x.t, n.pkg, p.raw, amount, n.time))) { log.res = "ten wpis jest w koszu"; return null; }
  // wczorajsza płatność na tę samą kwotę to nie ta sama: w pliku data jest taka jak w powiadomieniu albo późniejsza
  const near = (a, b) => { const d = Date.parse(a) - Date.parse(b); return d >= 0 && d <= 2 * 864e5; };
  if (Object.values(S.txns).some(t => !SECONDARY.has(t.src) && t.src !== "manual" && Math.abs(t.amount - amount) < 0.005 && near(t.date, date))) { log.res = "już jest z pliku z banku"; return null; }
  const acc = p.biz ? NOTIF_ACC_BIZ : NOTIF_ACC;
  S.accounts[acc] ||= { number: "", type: p.biz ? "business" : "personal" };
  const id = "n" + Math.round(n.time).toString(36) + Math.random().toString(36).slice(2, 6);
  const name = p.merchant || "";
  const tx = { id, src: "notif", notifTime: n.time, pkgs: [n.pkg], texts: { [n.pkg]: p.raw }, ...(p.acc ? { acc: p.acc } : {}), contractorFromWallet: WALLET_PKG.test(n.pkg) && !!name, date, bookDate: date,
    contractor: name, rawContractor: name, title: p.title, cpAccount: "", details: p.kind, txnNo: "", amount, currency: "PLN", account: acc, balance: "", pending: false };
  // codzienny przelew na własne oszczędności: ING nie podaje tytułu, więc poznajemy go po kwocie i braku obcej nazwy
  const q = smokeInfo(); if (ing && q?.on && p.kind === "PRZELEW" && Math.abs(p.amount - q.day) < .005 && (!name || /OSZCZ/.test(norm(name)) || S.owner && norm(name).includes(norm(S.owner).split(" ")[0]))) tx.title += " · za nie palenie";
  // ta sama płatność z drugiej aplikacji: bank potrafi odezwać się dużo później niż Portfel
  const twin = findTwin(tx);
  if (twin) { absorb(twin, tx); log.res = "to samo co wcześniej (połączone w jeden wpis)"; return null; }
  if (ing && walletFirst() && !p.plus && p.kind === "PŁATNOŚĆ KARTĄ") {
    S.held[id] = tx; log.res = "czeka na Portfel Google"; return null;
  }
  S.txns[id] = tx;
  const h = wal && heldTwin(tx); if (h) { delete S.held[h.id]; absorb(tx, h); }
  log.res = `dodane: ${p.plus ? "+" : "−"}${p.amount.toFixed(2).replace(".", ",")} zł${name ? " · " + name : ""}`;
  return S.txns[id];
}
/* Przelew własny widać w ING jako dwa powiadomienia: „mniej” na jednym koncie i „więcej” na drugim. Łączymy je w parę, gdy kwota jest ta sama,
   konta różne i dzieli je najwyżej 10 minut. Para nie jest wydatkiem ani wpływem. Karta, BLIK i przelew z cudzym nazwiskiem do pary nie wchodzą. */
const maybeOwn = t => t.src === "notif" && !isWal(t) && t.acc && !/KART|BLIK|BANKOMAT|GOTOWK/.test(norm(t.title.replace(/Płatność kartą/, ""))) && (!t.contractor || !!S.owner && norm(S.owner).split(" ").some(w => w.length > 3 && norm(t.contractor).includes(w)));
function markOwn() {
  const l = [...Object.values(S.txns), ...Object.values(S.held)].filter(t => !t.pair && maybeOwn(t)), used = new Set(); let n = 0;
  for (const a of l.filter(t => t.amount < 0)) {
    const b = l.filter(t => t.amount > 0 && !used.has(t.id) && Math.abs(t.amount + a.amount) < .005 && norm(t.acc) !== norm(a.acc) && gapOf(a, t) <= 10 * 60e3).sort((x, y) => gapOf(a, x) - gapOf(a, y))[0]; if (!b) continue;
    used.add(b.id); a.pair = b.id; b.pair = a.id; n++; for (const t of [a, b]) if (S.held[t.id]) { S.txns[t.id] = t; delete S.held[t.id]; }
  }
  return n;
}
// druga strona bez powiadomienia (np. konto oszczędnościowe): bank nie mówi, dokąd poszły pieniądze, więc pytamy
const ownAsk = () => { const from = addDays(isoDay(new Date()), -45); return ENRICHED.filter(t => t.src === "notif" && !t.part && !t.pair && t.mkey === "—" && t.date >= from && t.details === "PRZELEW" && !/TELEFON/.test(norm(t.title)) && ["people", "inc_other"].includes(t.cat) && !S.txCat[t.id]); };
function ownCard() {
  const l = ownAsk(); if (!l.length) return "";
  return `<div class="card"><h2>Przelew własny czy do kogoś?</h2><p class="tiptext dim">Bank nie podał nazwiska. Przelew między swoimi kontami nie liczy się jako wydatek ani wpływ.</p>${l.slice(0, 20).map(t => `<div class="dup"><div class="ibx-head"><span class="ibx-name">${t.amount < 0 ? "Wyszło z konta" : "Przyszło na konto"}</span><span class="num" style="font-weight:600">${money(Math.abs(t.amount), true)}</span></div><div class="ibx-meta">${dayLabel(t.date)}, ${clock(t)}${t.acc ? ` · ${esc(t.acc)}` : ""}</div><div class="two"><button class="btn" data-p="ownset" data-a="${esc(t.id)}" data-v="transfer">${t.amount < 0 ? "Na własne konto" : "Z własnego konta"}</button><button class="btn ghost" data-p="ownset" data-a="${esc(t.id)}" data-v="${t.amount < 0 ? "people" : "inc_other"}">${t.amount < 0 ? "Do kogoś" : "Od kogoś"}</button></div></div>`).join("")}</div>`;
}
ACT.ownset = d => { S.txCat[d.a] = d.v; save(); render(); toast(d.v === "transfer" ? "Przelew własny, poza wydatkami" : "Zapisane", () => { delete S.txCat[d.a]; save(); render(); }); };

/* Naprawa wpisów sprzed wersji 2.2: „więcej na Twoim koncie” było zapisane jako wydatek, a nazwa zaczynała się od groszy („00 PLN …”).
   Pełna treść powiadomienia jest w texts, więc czytamy ją jeszcze raz. Kategorie, notatki i kwoty poprawione ręcznie zostają. */
const BADNAME = /^\d{2} (PLN|ZL)( |$)/;
function fixNotifs() {
  const ingOf = o => { const k = Object.keys(o.texts || {}).find(k => !WALLET_PKG.test(k)); return k ? [k, o.texts[k]] : null; };
  const read = o => { const e = ingOf(o); if (!e) return null; const i = e[1].indexOf(" · "), p = parseNotif({ pkg: e[0], title: i < 0 ? "" : e[1].slice(0, i), text: i < 0 ? e[1] : e[1].slice(i + 3) }); return p.skip ? null : p; };
  const clean = (o, p, name) => { const bad = BADNAME.test(norm(o.contractor)); if (bad) o.contractor = o.rawContractor = name || p.merchant; if (p.flow) { o.title = p.title + (/ · za nie palenie$/.test(o.title || "") ? " · za nie palenie" : ""); if (p.acc) o.acc = p.acc; } return bad || p.flow; };
  const notifs = () => [...Object.values(S.txns), ...Object.values(S.held)].filter(t => t.src === "notif"); let n = 0;
  // wpływ sklejony z płatnością z Portfela na tę samą kwotę: to dwie różne rzeczy
  for (const t of notifs()) if (t.merged && t.amount < 0) { const p = read(t); if (p?.flow && p.plus) { const ids = [t.id, ...t.merged.map(x => x.id)]; unmerge(t.id); for (const id of ids) if (S.txns[id]) delete S.txns[id].noMerge; } }
  for (const t of notifs()) {
    const p = read(t); if (!p) continue; const bad = BADNAME.test(norm(t.contractor)); if (!p.flow && !bad) continue;
    const key = classify(t).mkey, flip = p.flow && p.plus !== t.amount > 0;
    if (bad && S.merchantCat[key]) S.txCat[t.id] ??= S.merchantCat[key]; // kategoria wisiała na złej nazwie
    if (flip) { t.amount = -t.amount; if (S.edits[t.id]?.amount) S.edits[t.id].amount *= -1; if (["people", "unknown"].includes(S.txCat[t.id])) delete S.txCat[t.id]; if (t.amount > 0) delete S.owed[t.id]; }
    clean(t, p, bad && S.merchantName[key]); if (p.flow && !isWal(t)) { t.details = p.kind; t.account = p.biz ? NOTIF_ACC_BIZ : NOTIF_ACC; S.accounts[t.account] ||= { number: "", type: p.biz ? "business" : "personal" }; }
    for (const o of [t.before, ...(t.merged || [])]) { const q = o && read(o); if (q) clean(o, q); }
    if (bad || flip) n++;
  }
  for (const m of [S.merchantCat, S.merchantName]) for (const k of Object.keys(m)) if (BADNAME.test(k)) delete m[k];
  dedupeBank(); markOwn(); mergeNotifs(); return n;
}
function pullNotifications() {
  if (!NATIVE) return;
  let list = [];
  try { list = JSON.parse(NATIVE.takeNotifications() || "[]"); } catch { list = []; }
  if (!list.length) { if (ui.view === "settings" && !$("#sheet.open")) render(); return; }
  const added = [];
  for (const n of list.sort((a, b) => a.time - b.time)) { if (n.pkg === T4U) { ingestGame(n); continue; } const t = ingestNotif(n); if (t) added.push(t); }
  for (const [id, t] of Object.entries(S.held)) if (Date.now() - t.notifTime > 60 * 864e5) delete S.held[id];
  matchMoves(); markOwn(); save(); render(); syncWatch(true); checkOver();
  if (added.length) {
    buzz();
    const t = added[added.length - 1];
    toast(added.length === 1 ? `${t.amount > 0 ? "Wpływ" : "Płatność"} ${money(Math.abs(t.amount), true)}${t.contractor ? " · " + t.contractor : ""}` : `Z powiadomień: ${added.length} ${plural(added.length, "nowa płatność", "nowe płatności", "nowych płatności")}`);
  }
}
window.FH_native = {
  pull() { pullNotifications(); netTick(); },
  net(id, code, body) { waits[id]?.(code, body); }, receipts: takeReceipts, site: siteState,
  async sharedFile(name, b64) {
    try {
      const bin = atob(b64), bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const r = await importFile(name, new Blob([bytes]));
      afterImport(r.added, r.total, r.msg ? r : null);
    } catch (err) { toast(`${name}: ${err.message}`); }
  },
  notifPerm(ok) { render(); toast(ok ? "Przypomnienia włączone" : "Bez zgody Androida przypomnienia nie przyjdą"); },
  saved(ok) { if (ok) { S.lastBackup = Date.now(); save(); if (ui.view === "overview") render(); } toast(ok ? "Kopia zapisana w pliku" : "Nie zapisano kopii"); },
};
function srcMainRow() {
  const at = walletSeen(), why = { wallet: at ? "Karta wchodzi z Portfela. Gdy zgłosi ją tylko ING, zapytam w „Do sprawdzenia”. BLIK, przelewy i wpływy biorę z ING, bo Portfel ich nie widzi." : "Gdy Portfel przyśle pierwszą płatność, będzie głównym źródłem. Do tego czasu karty biorę też z ING.", both: "Płatność wchodzi z tego, co przyjdzie pierwsze. Powtórki łączę.", only: "ING pomijam całkiem. BLIK, przelewy i wpływy pojawią się dopiero z pliku z banku." };
  return `<h4 class="sh">Skąd brać płatności kartą</h4><div class="seg">${[["wallet", "Najpierw Portfel"], ["both", "Oba"], ["only", "Bez ING"]].map(([v, t]) => `<button data-p="srcmain" data-v="${v}" aria-pressed="${S.srcMain === v}">${t}</button>`).join("")}</div><p class="note" style="margin:8px 0">${why[S.srcMain]}</p><p class="note" style="margin:0 0 8px"><b>Portfel Google:</b> ${at ? "ostatnia płatność " + new Date(at).toLocaleString("pl-PL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) + "." : "jeszcze nic nie przysłał. Sprawdź w Portfelu i w ustawieniach telefonu, czy jego powiadomienia o zakupach są włączone."}</p>`;
}
function notifCard() {
  if (!NATIVE) return "";
  const on = NATIVE.hasAccess();
  let srcs = [];
  try { srcs = JSON.parse(NATIVE.sources() || "[]").filter(x => !/^pl\.ing\.|walletnfcrel/.test(x.pkg)); } catch { srcs = []; }
  const log = (S.notifLog || []).slice(0, 20);
  const time = t => new Date(t).toLocaleString("pl-PL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  return `<div class="card">
    <h2>Płatności z powiadomień</h2>
    ${on ? '<p class="note" style="margin:0 0 8px"><b>Włączone.</b> Płatności dodają się same z powiadomień Portfela Google i ING. Raz w miesiącu wczytaj CSV z ING: uzupełni to, co ominęły powiadomienia, i podmieni wpisy na dokładne.</p>' + srcMainRow()
      : '<p class="note" style="margin:0 0 10px">Wyłączone. Stuknij przycisk i włącz <b>Finanse</b> na liście „Dostęp do powiadomień”.</p><button class="btn" data-act="notifAccess">Włącz dostęp do powiadomień</button>'}
    ${srcs.length ? `<p class="note" style="margin:10px 0 4px">Inne aplikacje, które pokazały kwotę w powiadomieniu (ich treści nie zapisuję, dopóki ich nie włączysz):</p>${srcs.map(x => `<div class="field"><span style="font-size:14px">${esc(x.label)}</span><span class="seg"><button data-src="${esc(x.pkg)}" data-on="0" aria-pressed="${!x.on}">Pomijaj</button><button data-src="${esc(x.pkg)}" data-on="1" aria-pressed="${x.on}">Czytaj</button></span></div>`).join("")}` : ""}
    ${log.length ? `<details style="margin-top:8px"><summary class="note" style="cursor:pointer">Ostatnie powiadomienia (${log.length})</summary>
      ${log.map(l => `<div class="note" style="padding:8px 0;border-top:1px solid var(--line)"><b>${esc(time(l.t))} · ${esc(l.app)}</b><br>${esc(l.text)}<br><i>${esc(l.res || "")}</i></div>`).join("")}</details>` : ""}
    <p class="note" style="margin:10px 0 0">Treść powiadomień zostaje w telefonie.</p>
  </div>`;
}

/* ============================================================
   Własne kategorie
   ============================================================ */
const CAT_ICONS = ["tag", "paw", "baby", "cap", "book", "game", "plane", "beer", "scissors", "wrench", "heart", "gift", "coins", "car", "home", "fork"];
let NC = null;
function openNewCat(ctx) {
  NC = Object.assign({ income: false, icon: "tag" }, ctx);
  if (ctx.from === "qa") NC.income = qaState().plus;
  openSheet("Nowa kategoria", "Pojawi się wszędzie przy wyborze kategorii.", `
    ${ctx.from === "bd" || ctx.from === "wit" ? "" : `<div class="seg" style="margin:4px 0 12px"><button data-nckind="0" aria-pressed="${!NC.income}">Wydatek</button><button data-nckind="1" aria-pressed="${NC.income}">Wpływ</button></div>`}
    <input class="search" id="ncName" placeholder="${NC.income ? "np. Sprzedaż na OLX" : "np. Pies, Dziecko, Kursy"}" maxlength="40" autocomplete="off">
    <div class="chips-wrap" id="ncIcons">${CAT_ICONS.map(i => `<button class="choice" data-ncicon="${i}" aria-pressed="${NC.icon === i}" aria-label="Ikona ${i}">${svg(i)}</button>`).join("")}</div>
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
  else if (ctx.from === "bd" && ui.bd) { closeSheet(); if (SPEND_CATS.includes(id) && id !== "unknown") bdPut(id, ctx.id); render(true); }
  else if (ctx.from === "wit") { if (!dup) S.wgrp[id] = ctx.id; if (SPENDS.has(id)) for (const v of S.bud.v) v.env[id] ??= 0; save(); render._dirty = true; closeSheet(); }
  else { closeSheet(); render(); }
  toast(dup ? `Już jest: ${CATS[id].name}` : `Nowa kategoria: ${name}`);
}
function deleteCat(id, to = CATS[id]?.income ? "inc_other" : "other") {
  const c = CATS[id]; if (!c || !hasCat(id) || KEEPCATS.includes(id) || !hasCat(to) || to === id) return;
  const KEYS = ["customCats", "goneCats", "txCat", "merchantCat", "splits", "bud", "limits", "needs", "keep", "more"], snap = JSON.stringify(Object.fromEntries(KEYS.map(k => [k, S[k] ?? null])));
  if (S.bud) {
    // kwota z budżetu idzie tam, gdzie wpisy; przesunięcia też
    S.bud = structuredClone(S.bud); delete S.bud.carry[id];
    for (const [mo, l] of Object.entries(S.bud.mv)) { const env = Fin.budgetAt({ v: S.bud.v }, mo)?.env || {}, k = envKey(env, to); S.bud.mv[mo] = l.map(x => ({ ...x, f: x.f === id ? k : x.f, t: x.t === id ? k : x.t })).filter(x => x.f !== x.t); }
    for (const v of S.bud.v) if (id in v.env) { const k = envKey(v.env, to), a = v.env[id]; delete v.env[id]; if (!c.income) v.env[k] = (v.env[k] || 0) + a; }
  }
  for (const k of ["limits", "needs", "keep", "more"]) if (S[k]?.[id] !== undefined) { S[k] = { ...S[k] }; delete S[k][id]; }
  if (c.custom) {
    delete S.customCats[id];
    for (const m of [S.txCat, S.merchantCat, S.goneCats]) for (const k of Object.keys(m)) if (m[k] === id) m[k] = to;
    for (const ps of Object.values(S.splits)) for (const p of ps) if (p.cat === id) p.cat = to;
  } else S.goneCats[id] = to; // wpisów nie ruszamy, więc „Przywróć” oddaje je z powrotem
  ui.bd = null; if (ui.f.cat === id) ui.f.cat = "";
  applyCustomCats(); save(); render._dirty = true; closeSheet();
  toast(`Usunięta: ${c.name}. Wpisy są w „${CATS[to].name}”`, () => { for (const [k, v] of Object.entries(JSON.parse(snap))) if (v === null && k !== "bud") delete S[k]; else S[k] = v; applyCustomCats(); save(); render(); });
}
function openCatDel(id) {
  const c = CATS[id]; if (!c || KEEPCATS.includes(id)) return;
  const n = ENRICHED.filter(t => t.cat === id && !t.virtual).length, fb = c.income ? "inc_other" : "other", inBud = S.bud && !c.income && id in (Fin.budgetAt(S.bud, budNow())?.env || {});
  const opts = Object.keys(CATS).filter(k => k !== id && k !== "unknown" && !!CATS[k].income === !!c.income && !CATS[k].excluded);
  openSheet(`Usuń: ${esc(c.name)}`, n ? `${n} ${plural(n, "wpis", "wpisy", "wpisów")} w tej kategorii` : "Nie ma w niej żadnych wpisów", `
    <div class="field"><span>Przenieś do</span><select class="inp" id="cdTo" style="width:62%">${opts.map(k => `<option value="${k}" ${k === fb ? "selected" : ""}>${esc(CATS[k].name)}</option>`).join("")}</select></div>
    <p class="tiptext dim" style="margin:10px 0">Nic nie znika: wpisy, także przyszłe z tych samych sklepów, trafią do wybranej kategorii.${inBud ? " Jej kwota w budżecie też." : ""}${S.needs[id]?.length ? " Lista potrzeb tej kategorii zostanie skasowana." : ""}${["inc_salary", "inc_invoice"].includes(id) ? " Budżet przestanie sam rozpoznawać ten przychód i trzeba będzie wpisać go ręcznie." : ""}</p>
    <button class="btn" data-p="catdeldo" data-v="${id}">Usuń kategorię</button><button class="btn ghost" data-act="close">Zostaw</button>`);
}
function catsView() {
  const row = k => `<div class="field"><span style="display:flex;align-items:center;gap:10px">${ico(k)}<span>${esc(CATS[k].name)}${CATS[k].custom ? '<span class="mini-sub" style="display:block">własna</span>' : ""}</span></span>${KEEPCATS.includes(k) ? '<span class="mini-sub">potrzebna aplikacji</span>' : `<button class="xs" data-p="catdel" data-v="${k}" aria-label="Usuń kategorię ${esc(CATS[k].name)}">${svg("trash")}</button>`}</div>`;
  const inc = Object.keys(CATS).filter(k => CATS[k].income), gone = Object.keys(S.goneCats).filter(k => BASE_CATS[k]);
  return `${backBtn()}<div class="card"><button class="btn" data-newcat="settings">${svg("plus")}Nowa kategoria</button></div>
  ${gone.length ? `<div class="card"><h2>${WIT ? "Dostępne, teraz ukryte" : "Usunięte"}</h2>${gone.map(k => `<div class="field"><span>${esc(BASE_CATS[k].name)}<span class="mini-sub" style="display:block">wpisy są w: ${esc(CATS[liveCat(k)]?.name || "Inne")}</span></span><button class="link" data-p="catback" data-v="${k}">Przywróć</button></div>`).join("")}</div>` : ""}
  <div class="card"><h2>Wydatki</h2>${SPEND_CATS.filter(k => k !== "unknown").map(row).join("")}</div>
  <div class="card"><h2>Wpływy</h2>${inc.map(row).join("")}</div>`;
}
PAGES.catman = catsView;
Object.assign(ACT, {
  catdel: d => openCatDel(d.v), catdeldo: d => deleteCat(d.v, $("#cdTo").value),
  catback: d => { const was = S.goneCats[d.v]; delete S.goneCats[d.v]; applyCustomCats(); save(); render(); toast(`Przywrócona: ${CATS[d.v].name}`, () => { S.goneCats[d.v] = was; applyCustomCats(); save(); render(); }); },
});
function customCatsCard() {
  return `<div class="card">
    <h2>Kategorie</h2>
    <p class="note" style="margin:0 0 10px">${SPEND_CATS.length - 1} wydatków i ${Object.keys(CATS).filter(k => CATS[k].income).length} wpływów. Zbędne usuń, brakujące dodaj.</p>
    <button class="btn ghost" data-p="page" data-v="catman">${svg("sliders")}Dodaj albo usuń kategorie</button>
  </div>`;
}

function settingsView() {
  const accs = Object.entries(S.accounts);
  const n = Object.keys(S.txns).length;
  const ld = Object.values(S.txns).reduce((m, t) => t.date > m ? t.date : m, "");
  return `<div style="height:16px"></div>
  ${installCard()}
  ${verCard()}
  ${looksCard()}
  ${notifCard()}
  ${remindCard()}
  <div class="card">
    <h2>Import z ING</h2>
    <p class="note" style="margin:0 0 12px">${n ? `W telefonie: <b>${n}</b> transakcji, najnowsza z ${ld}.` : "Brak danych."} Kolejne pliki możesz wczytywać spokojnie: duplikaty są pomijane, a transakcje „oczekujące” zastępowane zaksięgowanymi.</p>
    <button class="btn" data-act="import">Wczytaj plik z ING (CSV lub PDF)</button>
  </div>
  ${customCatsCard()}
  <div class="card">
    <h2>${WIT ? "Konta" : "Tenis i konta"}</h2>
    <div class="field"><span>Średnie licz od<span class="mini-sub" style="display:block">Starsze wpisy zobaczysz, wybierając okres, ale nie wpływają na „zwykle”.</span></span><input type="date" id="startDate" value="${S.startDate}"></div>
    ${WIT ? "" : `<div class="field"><span>Tenis: hala (lis–mar), zł/h</span><input type="number" inputmode="decimal" id="tRate" value="${S.tennis.rate}" class="inp" style="width:96px"></div>
    <div class="field"><span>Tenis: sezon letni (kwi–paź), zł/h</span><input type="number" inputmode="decimal" id="tSummer" value="${S.tennis.summer ?? 80}" class="inp" style="width:96px"></div>
    <div class="field"><span>Tenis: rabat za kartę Multisport</span><input type="number" inputmode="decimal" id="tMs" value="${S.tennis.ms}" class="inp" style="width:96px"></div>`}
    ${accs.map(([name, a]) => `<div class="field"><span style="font-size:14px">${esc(name)}</span>
      <span class="seg"><button data-acctype="${esc(name)}" data-t="personal" aria-pressed="${a.type === "personal"}">Osobiste</button><button data-acctype="${esc(name)}" data-t="business" aria-pressed="${a.type === "business"}">Firma</button></span></div>`).join("")}
  </div>
  <div class="card">
    <h2>Kopia i reguły</h2>
    <p class="note" style="margin:0 0 8px">${Object.keys(S.merchantCat).length} zapamiętanych sklepów, ${Object.keys(S.txCat).length} ręcznie zmienionych transakcji, ${Object.keys(S.notes || {}).length} notatek.</p>
    <button class="btn ghost" data-act="export">${NATIVE ? "Zapisz kopię zapasową do pliku" : "Skopiuj kopię zapasową"}</button>
    <button class="btn ghost" data-act="restore">Przywróć z kopii</button>
    <button class="btn ghost" data-p="page" data-v="trash">${svg("trash")}Kosz${Object.keys(S.trash).length ? ` (${Object.keys(S.trash).length})` : ""}</button>
    <button class="btn ghost" data-act="wipe" style="color:var(--red)">Usuń wszystkie dane z telefonu</button>
  </div>
  <p class="note" style="text-align:center;margin:12px 0 20px">Twoje wydatki są tylko w pamięci tego telefonu i nigdzie nie są wysyłane.</p>`;
}

/* ============================================================
   Arkusz: zmiana kategorii transakcji
   ============================================================ */
function openTx(id) {
  const raw = effTx(id);
  if (!raw) return;
  const t = ENRICHED.find(x => x.id === id) || Object.assign({}, raw, classify(raw));
  const manual = raw.src === "manual";
  const cats = Object.keys(CATS).filter(c => !(manual && c === "cashmove" && t.cat !== c));
  const same = manual || t.mkey === "—" ? 1 : ENRICHED.filter(x => x.mkey === t.mkey && !x.part && !x.virtual).length;
  const parts = S.splits[id] || [];
  const rest = raw.amount + parts.reduce((s, p) => s + p.amt, 0);
  const amtTxt = `<span class="num" style="font-weight:600;color:var(--ink)">${raw.amount > 0 ? "+" : "−"}${money(Math.abs(raw.amount), true).replace("-", "")}</span> · ${dayLabel(raw.date)}`;
  openSheet(esc(t.merchant), amtTxt, `
    <div class="field" style="padding-top:0"><span>Nazwa</span><input class="inp" id="mName" data-id="${esc(id)}" value="${esc(t.merchant)}" style="width:60%"></div>
    <div class="field"><span>Kwota (zł)</span><input class="inp" id="mAmt" data-id="${esc(id)}" type="number" inputmode="decimal" step="0.01" value="${Math.abs(raw.amount)}" style="width:120px"></div>
    <div class="field"><span>Data</span><input class="inp" id="mDate" data-id="${esc(id)}" type="date" value="${raw.date}"></div>
    ${manual && !raw.adj && t.cat !== "cashmove" ? `<div class="field"><span>Zapłacone</span><span class="seg">${Object.entries(PAY).filter(([k]) => k !== "biz" || hasBiz()).map(([k, [n]]) => `<button data-p="pay" data-a="${esc(id)}" data-v="${k}" aria-pressed="${raw.pay === k}">${k === "biz" ? "Firma" : n}</button>`).join("")}</span></div>` : ""}
    <div class="two" style="margin-bottom:10px"><button class="btn ghost" data-act="delTx" data-id="${esc(id)}" style="color:var(--red)">${svg("trash")}Usuń wpis</button><button class="btn ghost" data-act="close">Gotowe</button></div>
    ${t.cat === "cashmove" ? '<p class="tiptext dim" style="margin:6px 0">To przesunięcie między kontem a portfelem, nie wydatek. Jeśli cała kwota poszła od razu na jedną rzecz, wybierz jej kategorię.</p>' : ""}
    ${S.edits[id] ? `<p class="tiptext dim" style="margin:6px 0">Poprawione przez Ciebie. W banku: ${money(S.txns[id].amount, true)}, ${dayLabel(S.txns[id].date)}. <button class="link" data-p="unedit" data-a="${esc(id)}">Przywróć dane z banku</button></p>` : ""}
    <textarea id="noteText" data-id="${esc(id)}" rows="2" placeholder="Notatka (opcjonalnie)">${esc(t.note)}</textarea>
    ${same > 1 ? `<label class="check"><input type="checkbox" id="applyAll" ${!t.person ? "checked" : ""}> Zastosuj do wszystkich z „${esc(t.merchant)}” (${same})</label>` : ""}
    <div class="catgrid">${cats.map(c => `<button class="catbtn" data-setcat="${c}" data-id="${esc(id)}" aria-pressed="${t.cat === c}">${ico(c)}<span>${esc(CATS[c].name)}</span></button>`).join("")}<button class="catbtn" data-newcat="tx" data-id="${esc(id)}"><span class="ico">${svg("plus")}</span><span>Nowa kategoria</span></button></div>
    ${!manual && raw.amount < 0 ? `
    <details class="split" ${parts.length ? "open" : ""}><summary>${svg("scissors")}Podziel na części${parts.length ? ` (${parts.length + 1})` : " (np. zakupy + drogeria)"}</summary>
      ${parts.map((p, i) => `<div class="field"><span>${CATS[p.cat].name}</span><span class="num">${money(p.amt, true)}<button class="xs" data-splitdel="${i}" data-id="${esc(id)}" aria-label="Usuń część">${svg("close")}</button></span></div>`).join("")}
      <div class="field"><span>Reszta: ${CATS[t.cat].name}</span><b class="num">${money(-rest, true)}</b></div>
      <div class="qa-row" style="margin:6px 0 10px"><input class="inp" id="spAmt" type="number" inputmode="decimal" step="0.01" placeholder="kwota części">
        <select class="inp" id="spCat">${SPEND_CATS.filter(c => c !== "unknown").map(c => `<option value="${c}">${CATS[c].name}</option>`).join("")}</select></div>
      <button class="btn ghost" data-act="splitAdd" data-id="${esc(id)}" style="margin-bottom:10px">Odetnij tę część</button>
    </details>` : ""}
    <div class="kv">
      ${manual ? `<span>Wpisane</span><b>${esc(raw.title)}</b>` : `
      <span>Kontrahent</span><b>${esc(raw.contractor || "bank nie podał")}</b>
      ${raw.texts ? Object.entries(raw.texts).map(([k, s]) => `<span>${WALLET_PKG.test(k) ? "Portfel Google" : "Powiadomienie"}</span><b>${esc(s)}</b>`).join("") : `<span>Tytuł</span><b>${esc(raw.title)}</b>`}`}
      ${t.cat === "tennis" && raw.amount < 0 ? `<span>Tenis</span><b>${tennisLabel(-raw.amount, raw.date)} (cennik ${money(tennisRate(raw.date))}/h)</b>` : ""}
      ${manual ? "" : `<span>Konto</span><b>${esc(raw.acc || raw.account)}${raw.pending ? " · oczekuje na zaksięgowanie" : ""}</b>`}
    </div>
    <div style="height:14px"></div>
    <button class="btn ghost" data-act="close">Gotowe</button>
    ${raw.merged?.length ? `<button class="btn ghost" data-unmerge="${esc(id)}">Rozdziel: to były osobne płatności</button>` : ""}
    ${raw.amount < 0 && !WIT && t.cat !== "cashmove" ? `<button class="btn ghost" data-p="owe" data-a="${esc(id)}">${svg("swap")}${S.owed[id] ? `Do odzyskania: ${money(S.owed[id])}` : "Ktoś mi to odda"}</button>` : ""}
    ${raw.amount < 0 ? `<button class="btn ghost" data-ownbill="" data-from="${esc(id)}">${svg("bell")}Dodaj do stałych opłat</button>` : ""}
    ${raw.src === "manual" || raw.src === "notif" ? "" : '<p class="note" style="margin-top:8px">Usunięty wpis zniknie ze statystyk i prognoz. Saldo konta się nie zmieni, bo podaje je bank.</p>'}`);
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
if (WIT) QUICK_KW.unshift(...WQUICK);
function parseQuick(text) {
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  const drop = new Array(tokens.length).fill(false);
  let amount = null, date = null, cash = null, plus = /^\s*\+/.test(text);
  const deposit = /WPLACI|WPLATOMAT|WPLATA (GOTOWK|NA KONTO)/.test(norm(text)), move = deposit || /BANKOMAT|WYPLACI|WYPLATA GOTOWK/.test(norm(text));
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
  cat = cat && liveCat(cat); const spendCat = cat && !CATS[cat]?.income ? cat : null;
  if (plus && !CATS[cat]?.income && (!cat || cat === "people" || cat === "gifts")) cat = incomeGuess(desc);
  if (CATS[cat]?.income) plus = true;
  const saving = !move && !plus && toSavings(hay); if (saving) { cat = "transfer"; cash = false; } // „500 na oszczędności”: pieniądze zostają
  if (!cat) cat = "other";
  return { amount, move, dir: deposit ? "in" : "out", date: date || isoDay(today), cash: cash ?? !plus, cashWord: cash === true, plus, cat, spendCat: saving ? cat : spendCat, desc: desc ? desc[0].toUpperCase() + desc.slice(1) : "" };
}

function incomeGuess(desc) {
  const h = norm(desc || "");
  if (/PREZENT|URODZIN|IMIENIN|SWIET|GWIAZDK|OD MAMY|OD TATY|OD BABCI|OD DZIADK|OD RODZIC|KOPERT/.test(h)) return liveCat("inc_gift");
  if (/WYPLAT|PENSJ|PREMI/.test(h)) return liveCat("inc_salary");
  if (/FAKTUR|ZLECENI/.test(h)) return liveCat("inc_invoice");
  for (const [k, c] of Object.entries(S.customCats)) if (c.income && h.includes(norm(c.name))) return k;
  return "inc_other";
}
let QA = null;
function recentManual() {
  const seen = new Set(), out = [];
  for (const t of Object.values(S.txns).filter(t => t.src === "manual" && !t.adj && S.txCat[t.id] !== "cashmove").sort((a, b) => (b.created || 0) - (a.created || 0))) {
    const k = norm(t.contractor); if (seen.has(k)) continue; seen.add(k); out.push(t); if (out.length >= 6) break;
  }
  return out;
}
function reopenAdd() { const keep = QA; openAdd(); QA = keep; const i = $("#qaText"); if (i) i.value = QA.text; updateQa(); }
function openAdd() {
  QA = { text: "", catManual: null, dateManual: null, pay: null, dir: null, kind: null };
  const rec = recentManual();
  openSheet("Dodaj wydatek", "Napisz jak do kumpla, resztę zgadnę.", `
    <div class="seg" style="margin:2px 0 10px" id="qaKind"><button data-qakind="out" aria-pressed="true">Wydatek</button><button data-qakind="in" aria-pressed="false">Wpływ</button><button data-qakind="move" aria-pressed="false">Bankomat</button></div>
    <input class="search qa-input" id="qaText" placeholder="${WIT ? "np. paznokcie 150 gotówką" : "np. tenis 500 gotówką"}" autocomplete="off" enterkeyhint="done">
    ${rec.length ? `<div class="chips-wrap" id="qaRecent">${rec.map(t => `<button class="choice" data-qfill="${esc(t.contractor)}">${svg(CATS[S.txCat[t.id] || "other"]?.icon)}${esc(t.contractor)}</button>`).join("")}</div>` : ""}
    ${driveChips()}<div id="qaPreview"></div>`);
  updateQa();
  focusField("#qaText");
}
function qaState() {
  const p = parseQuick(QA.text), move = QA.kind ? QA.kind === "move" : p.move;
  const date = QA.dateManual || p.date;
  if (move) { const dir = QA.dir || p.dir; return Object.assign(p, { move, dir, plus: dir === "in", cat: "cashmove", date, pay: "bank", desc: dir === "in" ? "Wpłata na konto" : "Wypłata z bankomatu", text: QA.text }); }
  const plus = QA.kind ? QA.kind === "in" : p.plus;
  let cat = QA.catManual || p.cat;
  if (plus !== !!CATS[cat]?.income) cat = plus ? incomeGuess(p.desc) : (p.spendCat || "other");
  return Object.assign(p, { move, plus, cat, date, pay: QA.pay || ((plus ? p.cashWord : p.cash) ? "cash" : "bank"), text: QA.text });
}
// ostrzeżenia przed zapisem: brak gotówki w portfelu i wpis, który już jest
function qaWarn(q) {
  if (!q.amount) return "";
  const w = walletNow(), out = q.date >= S.cash.since && (q.move ? q.dir === "in" : q.pay === "cash" && !q.plus), same = similarTx(q);
  return `${out && q.amount > w + .004 ? `<div class="warnbox"><p>W portfelu jest ${money(w, w % 1 !== 0)}, brakuje ${money(q.amount - w, (q.amount - w) % 1 !== 0)}.</p><div class="two"><button class="btn ghost" data-p="count">Popraw stan gotówki</button>${q.move ? "" : '<button class="btn ghost" data-p="qapay" data-v="bank">Zapłacone z konta</button>'}</div></div>` : ""}
    ${same ? `<div class="warnbox"><p>Taki wpis już jest: ${esc(same.merchant)}, ${dayLabel(same.date)}, ${money(Math.abs(same.amount), true)}. Dodaj tylko, jeśli to druga taka płatność.</p></div>` : ""}`;
}
function updateQa() {
  const box = $("#qaPreview"); if (!box) return;
  const q = qaState(), kind = q.move ? "move" : q.plus ? "in" : "out", w = walletNow();
  const own = Object.keys(S.customCats).filter(k => !!CATS[k]?.income === q.plus);
  const pick = WIT ? Object.keys(CATS).filter(k => q.plus ? CATS[k].income : SPENDS.has(k) && k !== "unknown") : q.plus ? ["inc_gift", "inc_other", "inc_salary", "inc_invoice", ...own].filter(hasCat) : ["tennis", "eatout", "groceries", "fuel", "sport", "fun", "car", "home", "health", "clothes", "gifts", "people", "bills", ...own, "other"].filter(hasCat);
  if (!pick.includes(q.cat)) pick.unshift(q.cat);
  document.querySelectorAll("#qaKind button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.qakind === kind)));
  const h = $("#sheet h3"); if (h) h.textContent = { move: "Konto i gotówka", in: "Dodaj wpływ", out: "Dodaj wydatek" }[kind];
  const amt = q.amount ? money(q.amount, q.amount % 1 !== 0) : "", segb = (p, v, n, on) => `<button data-p="${p}" data-v="${v}" aria-pressed="${on}">${n}</button>`;
  box.innerHTML = `
    <div class="qa-amt num ${q.plus && !q.move ? "plus" : ""}">${amt ? (q.move ? "" : q.plus ? "+" : "−") + amt : "— zł"}</div>
    <div class="qa-desc">${ico(q.cat)}<span>${esc(q.desc || CATS[q.cat].name)} · ${dayLabel(q.date)}</span></div>
    ${q.move ? `<div class="seg" style="margin:10px 0">${segb("qadir", "out", "Wypłata z konta", q.dir === "out")}${segb("qadir", "in", "Wpłata na konto", q.dir === "in")}</div>`
      : `<div class="chips-wrap">${pick.map(c => `<button class="choice" data-qacat="${c}" aria-pressed="${q.cat === c}">${svg(CATS[c].icon)}${esc(CATS[c].name)}</button>`).join("")}<button class="choice" data-newcat="qa">${svg("plus")}Własna</button></div>
    <div class="seg" style="margin:0 0 10px" role="group" aria-label="${q.plus ? "Gdzie trafiło" : "Czym zapłacone"}">${segb("qapay", "cash", `Gotówka · ${money(w)}`, q.pay === "cash")}${segb("qapay", "bank", "Konto", q.pay === "bank")}${hasBiz() ? segb("qapay", "biz", "Firma", q.pay === "biz") : ""}</div>`}
    <div class="qa-row"><input class="inp" type="date" id="qaDate" aria-label="Data" value="${q.date}"></div>
    ${qaWarn(q)}
    <button class="btn" data-act="qaGo" ${q.amount ? "" : "disabled"}>${q.move ? "Zapisz" : "Dodaj"} ${amt}</button>
    <div class="qa-hint">${q.move ? "To nie jest wydatek: pieniądze przechodzą między kontem a portfelem. Wypłaty z ING zwykle dopisują się same." : q.plus ? "Np. „200 od mamy w prezencie” albo „150 za OLX”." : q.pay === "cash" ? "Kwota zejdzie z portfela i trafi do wydatków." : (NATIVE ? "Płatności kartą i BLIK dopisują się same z powiadomień i plików. Wpisuj tu tylko te, których brakuje." : "Płatności kartą i BLIK przyjdą z pliku z ING. Wpisuj tu tylko te, których w nim nie będzie.")} Rozumiem też: wczoraj, w sobotę, 14.12.</div>`;
}
function addManual() {
  const q = qaState();
  if (!q.amount) { toast("Wpisz kwotę, np. tenis 500"); return; }
  if (Date.now() - (addManual._at || 0) < 1200) return; // podwójne stuknięcie
  addManual._at = Date.now();
  const id = addEntry(q);
  buzz(); render(); closeSheet();
  const left = q.pay === "cash" || q.move ? ` W portfelu: ${money(walletNow(), walletNow() % 1 !== 0)}.` : "";
  toast(`${q.move ? q.desc : "Dodane: " + (q.desc || CATS[q.cat].name)} ${q.plus && !q.move ? "+" : ""}${money(q.amount, q.amount % 1 !== 0)}.${left}`, () => { delete S.txns[id]; delete S.txCat[id]; save(); render(); });
  checkOver();
}

function openSheet(title, sub, body) {
  $("#toast").classList.remove("show", "undo"); // dymek nie zasłania przycisków okienka
  $("#sheet").innerHTML = `<div class="grab"></div>
    <div class="sheet-head"><div><h3>${title}</h3>${sub ? `<div class="sub" style="margin:0">${sub}</div>` : ""}</div>
    <button class="xbtn" data-act="close" aria-label="Zamknij">${svg("close")}</button></div>
    <div style="height:8px"></div>${body}`;
  const wasOpen = $("#sheet").classList.contains("open");
  $("#sheet").classList.add("open"); $("#scrim").classList.add("open");
  $("#sheet").scrollTop = 0;
  if (!wasOpen) pushLayer("sheet");
}
function closeSheetNow() { $("#sheet").classList.remove("open"); $("#scrim").classList.remove("open"); if (render._dirty) { render._dirty = false; render(); } }
function closeSheet() { if ($("#sheet").classList.contains("open")) popLayer(); }

/* Nawigacja warstwami: przycisk „wstecz” w Androidzie zamyka okienko,
   potem wraca z kategorii do przeglądu, potem z innej zakładki do przeglądu */
function pushLayer(kind) { history.pushState({ layer: kind }, ""); }
function popLayer() { if (history.state && history.state.layer) history.back(); else applyBack(); }
function applyBack() {
  if ($("#sheet").classList.contains("open")) closeSheetNow();
  else if (ui.sel) { ui.sel = null; render(); }
  else if (ui.catDetail) { ui.catDetail = null; if (ui.tipBack) { ui.month = ui.tipBack.month; ui.range = ui.tipBack.range; ui.tipBack = null; } render(true); }
  else if (ui.page) { ui.page = ui.stack.pop() || false; render(true); const y = ui.backY; scrollTo(0, y?.n === ui.stack.length ? y.y : 0); if (y?.n >= ui.stack.length) ui.backY = null; }
  else if (ui.view !== "overview") { ui.view = "overview"; ui.day = null; render(true); scrollTo(0, 0); }
}
addEventListener("popstate", () => { if (ui.skipPop) { ui.skipPop = false; return; } applyBack(); });
addEventListener("keydown", e => { if (e.key === "Escape") popLayer(); else if (e.key === "Enter" && e.target.id === "qaText") { e.preventDefault(); addManual(); } else if (e.key === "Enter" && e.target.id === "ncName") { e.preventDefault(); saveNewCat(); } });
// ile warstw trzeba zdjąć, żeby „wstecz” nie trafiał potem w puste kroki
const layers = () => ui.stack.length + (ui.catDetail ? 1 : 0) + (ui.view !== "overview" ? 1 : 0) + (ui.sel ? 1 : 0);
function dropLayers(n) { if (n > 0 && history.state?.layer) { ui.skipPop = true; history.go(-n); } }
function goView(v, day) {
  if (v === ui.view && !ui.catDetail && !ui.day && !ui.page) return;
  const n = layers();
  if (ui.tipBack) { ui.month = ui.tipBack.month; ui.range = ui.tipBack.range; ui.tipBack = null; }
  ui.sel = null; ui.catDetail = null; ui.page = false; ui.stack = []; ui.ibxOpen = null; ui.day = v === "overview" ? null : day || null; ui.view = v;
  if (v === "overview") dropLayers(n); else if (!n) pushLayer("tab"); else dropLayers(n - 1);
  render(true); scrollTo(0, 0);
}

/* ============================================================
   Zdarzenia
   ============================================================ */
document.addEventListener("click", e => {
  const el = e.target.closest("button, [data-tx], [data-cat]");
  if (!el) return;
  const d = el.dataset;
  if (d.month !== undefined || d.range || d.mstep || d.act === "rangeGo" || d.act === "clearDay") ui.day = null;
  if (d.day) { ui.q = ""; ui.lf = "all"; goView("list", d.day); }
  else if (d.act === "clearDay") render();
  else if (d.dup) { const [x, y] = d.dup.split("|"); if (S.txns[x] && S.txns[y]) { absorb(S.txns[x], S.txns[y]); save(); render(); toast("Połączone w jeden wpis", () => { unmerge(x); delete S.txns[x].noMerge; delete S.txns[y].noMerge; save(); render(); }); } }
  else if (d.notdup) { for (const x of d.notdup.split("|")) if (S.txns[x]) S.txns[x].noMerge = 1; save(); render(); toast("Zostają dwie płatności"); }
  else if (d.unmerge) { unmerge(d.unmerge); save(); closeSheet(); render(); toast("Rozdzielone"); }
  else if (d.act === "tips") openTips();
  else if (d.act === "plan") openPage("plan");
  else if (d.act === "planEdit") openPlanEdit();
  else if (d.act === "afford") openAfford();
  else if (d.sumoff) { S.sumOff = d.sumoff; save(); render(); }
  else if (d.act === "backupLater") { S.backupLater = Date.now() + 7 * 864e5; save(); render(); }
  else if (d.plancat) openPlanCat(d.plancat);
  else if (d.plgoal) { $("#plGoal").value = d.plgoal; planPreview(); }
  else if (d.act === "planSave") {
    const income = Math.round(parseFloat($("#plInc").value)), goal = Math.round(parseFloat($("#plGoal").value)), by = MONTH_ONLY.test($("#plBy").value) ? $("#plBy").value : "", start = planStart(), n = Fin.planMonths({ start, by });
    if (!(income > 0) || !(goal > 0)) { toast("Wpisz przychód i cel"); return; }
    if (by && by < start) { toast("Termin musi być późniejszy niż start planu"); return; }
    if (goal >= income * n) { toast("Cel jest wyższy niż cały przychód w tym czasie"); return; }
    S.plan = { income, goal, start, ...(by ? { by } : {}) };
    save(); closeSheet(); render(); toast("Plan zapisany");
  }
  else if (d.act === "planDel") { const p = S.plan; delete S.plan; save(); closeSheet(); render(); toast("Plan usunięty", () => { S.plan = p; save(); render(); }); }
  else if (d.tip) openTip(d.tip);
  else if (d.tipcat) { // zakres jak w podpowiedzi; „wstecz” przywraca oglądany miesiąc
    ui.tipBack = { month: ui.month, range: ui.range };
    if (d.bmo) { ui.month = d.bmo; ui.range = null; }
    else if (!d.cur) { const end = dataEnd(); ui.month = null; ui.range = { from: [addDays(end, -89), S.startDate || "", firstDate()].sort().pop(), to: end }; }
    if ($("#sheet").classList.contains("open")) { closeSheetNow(); history.replaceState({ layer: "detail" }, ""); } else pushLayer("detail");
    ui.catDetail = d.tipcat; render(); scrollTo(0, 0);
  }
  else if (d.tipoff) { (S.tipOff ||= {})[d.tipoff] = isoDay(new Date()); save(); closeSheet(); render(); toast("Ukryte na 2 miesiące", () => { delete S.tipOff[d.tipoff]; save(); render(); }); }
  else if (d.limit) openLimit(d.limit);
  else if (d.limsave) { const v = Math.round(parseFloat($("#limAmt").value)); if (!(v > 0)) { toast("Wpisz kwotę"); return; } (S.limits ||= {})[d.limsave] = v; save(); closeSheet(); render(); toast(`Limit: ${CATS[d.limsave].name}, ${money(v)}`); }
  else if (d.limdel) { const v = S.limits[d.limdel]; delete S.limits[d.limdel]; save(); closeSheet(); render(); toast("Limit usunięty", () => { S.limits[d.limdel] = v; save(); render(); }); }
  else if (d.bill) openBill(d.bill);
  else if (d.ownbill !== undefined) openOwnBill(d.ownbill, d.from);
  else if (d.obevery !== undefined) el.parentNode.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === el)));
  else if (d.obsave !== undefined) {
    const name = $("#obName").value.trim(), amt = parseFloat($("#obAmt").value.replace(",", ".")), next = $("#obNext").value;
    if (!name || !(amt > 0) || !next) { toast("Podaj nazwę, kwotę i termin"); return; }
    if (next < isoDay(new Date())) { toast("Termin już minął, podaj najbliższy"); return; }
    (S.ownBills ||= {})[d.obsave || "own" + Date.now().toString(36)] = { name, amt, next, every: +$("#obEvery [aria-pressed=true]").dataset.obevery };
    save(); closeSheet(); render(); toast(`Zapisane: ${name}, ${shortDate(next)}`);
  }
  else if (d.obdel) { const keep = S.ownBills[d.obdel]; delete S.ownBills[d.obdel]; save(); closeSheet(); render(); toast("Usunięte", () => { S.ownBills[d.obdel] = keep; save(); render(); }); }
  else if (d.billoff) { (S.billOff ||= {})[d.billoff] = 1; save(); closeSheet(); render(); toast("Ukryte", () => { delete S.billOff[d.billoff]; save(); render(); }); }
  else if (d.billmute) { S.billMute ||= {}; if (S.billMute[d.billmute]) delete S.billMute[d.billmute]; else S.billMute[d.billmute] = 1; save(); closeSheet(); render(); toast(S.billMute[d.billmute] ? "Nie będę o tym przypominać" : "Przypomnę przed terminem"); }
  else if (d.reminddays) { S.remind.days = +d.reminddays; save(); render(); }
  else if (d.remind === "on") { S.remind = { days: 1, ...S.remind, on: true }; save(); render(); if (NATIVE.canNotify()) toast("Przypomnienia włączone"); else NATIVE.askNotify(); }
  else if (d.remind === "off") { S.remind.on = false; save(); render(); toast("Przypomnienia wyłączone"); }
  else if (d.remind === "ask") NATIVE.askNotify();
  else if (d.remind === "test") {
    if (!NATIVE.canNotify()) { NATIVE.askNotify(); return; }
    const r = reminderList().sort((x, y) => x.at - y.at)[0]; NATIVE.testReminder(r ? r.title : "Netflix: jutro 49 zł", r ? r.text : "To tylko przykład, tak będzie wyglądać przypomnienie.");
  }
  else if (d.acc) { ui.acc = d.acc; ui.catDetail = null; render(); }
  else if (d.month !== undefined) { ui.month = d.month || null; ui.range = null; closeSheet(); render(); }
  else if (d.range) { const [a, b] = d.range.split("|"); setRange(a, b); }
  else if (d.act === "rangeGo") {
    let a = $("#rFrom").value, b = $("#rTo").value;
    if (!a || !b) { toast("Podaj obie daty"); return; }
    if (a > b) [a, b] = [b, a];
    S.lastRange = { from: a, to: b }; save(); setRange(a, b);
  }
  else if (d.mstep && ui.range) { const n = daysBetween(ui.range.from, ui.range.to) * +d.mstep; ui.range = { from: addDays(ui.range.from, n), to: addDays(ui.range.to, n) }; render(); }
  else if (d.mstep) { const ms = allMonths(); const i = ui.month ? ms.indexOf(ui.month) : ms.length; const n = i + +d.mstep; ui.month = n >= ms.length ? null : ms[Math.max(0, n)]; ui.catDetail = null; render(true); }
  else if (d.act === "months") openPeriod();
  else if (d.act === "close") closeSheet();
  else if (d.act === "undo") { const u = toast._undo; $("#toast").classList.remove("show", "undo"); toast._undo = null; if (u) { u(); toast("Cofnięte"); } }
  else if (d.act === "add") openAdd();
  else if (d.qacat) { QA.catManual = d.qacat; updateQa(); }
  else if (d.qfill !== undefined) { const i = $("#qaText"); i.value = d.qfill + " "; QA.text = i.value; QA.catManual = null; updateQa(); i.focus(); }
  else if (d.act === "qaGo") addManual();
  else if (d.lf) { ui.lf = d.lf; render(); }
  else if (d.catshow) { ui.catShow = d.catshow; render(); }
  else if (d.splitdel !== undefined) { S.splits[d.id].splice(+d.splitdel, 1); if (!S.splits[d.id].length) delete S.splits[d.id]; save(); render(); openTx(d.id); }
  else if (d.act === "splitAdd") {
    const amt = Math.round(parseFloat(String($("#spAmt").value).replace(",", ".")) * 100) / 100, raw = effTx(d.id);
    const used = (S.splits[d.id] || []).reduce((s, p) => s + p.amt, 0);
    if (!(amt > 0) || amt >= -raw.amount - used + 0.001) { toast("Część musi być mniejsza niż reszta (" + money(-raw.amount - used, true) + ")"); return; }
    (S.splits[d.id] ||= []).push({ amt, cat: $("#spCat").value }); save(); buzz(); render(); openTx(d.id);
    toast(`Odcięte: ${money(amt, true)}`);
  }
  else if (d.act === "delTx") {
    trashMany([d.id]); render._dirty = true; closeSheet(); // bez pytania: jest „Cofnij” i kosz
  }
  else if (d.qakind) { QA.kind = d.qakind; QA.catManual = null; QA.pay = null; QA.dir = null; updateQa(); }
  else if (d.newcat) openNewCat({ from: d.newcat, id: d.id });
  else if (d.nckind !== undefined) { NC.income = d.nckind === "1"; el.parentNode.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === el))); $("#ncName").placeholder = NC.income ? "np. Sprzedaż na OLX" : "np. Pies, Dziecko, Kursy"; }
  else if (d.ncicon) { NC.icon = d.ncicon; document.querySelectorAll("#ncIcons button").forEach(b => b.setAttribute("aria-pressed", String(b === el))); }
  else if (d.act === "ncSave") saveNewCat();
  else if (d.view) goView(d.view);
  else if (d.go) goView(d.go);
  else if (d.cat) { if (!ui.catDetail) pushLayer("detail"); ui.catDetail = d.cat; render(true); scrollTo(0, 0); }
  else if (d.merchant) { ui.q = d.merchant; goView("list"); }
  else if (d.ibx) {
    const items = ENRICHED.filter(t => t.cat === "unknown" && inboxKey(t) === d.ibx && counted(t));
    if (items.length === 1) openTx(items[0].id);
    else { ui.ibxOpen = ui.ibxOpen === d.ibx ? null : d.ibx; render(); }
  }
  else if (d.tx) openTx(d.tx);
  else if (d.assign?.startsWith("id:")) { const id = d.assign.slice(3); S.txCat[id] = d.c; save(); buzz(); render(); toast(`Zapisane: ${CATS[d.c].name}`, () => { delete S.txCat[id]; save(); render(); }); }
  else if (d.assign) {
    const prev = S.merchantCat[d.assign];
    S.merchantCat[d.assign] = d.c; save(); buzz();
    toast(`Zapamiętane: ${CATS[d.c].name}`, () => { if (prev) S.merchantCat[d.assign] = prev; else delete S.merchantCat[d.assign]; save(); render(); }); render();
  }
  else if (d.setcat) {
    render._dirty = false;
    const t = ENRICHED.find(x => x.id === d.id) || Object.assign({}, effTx(d.id), classify(effTx(d.id)));
    const snap = { mc: { ...S.merchantCat }, tc: { ...S.txCat } };
    if ($("#applyAll")?.checked) {
      S.merchantCat[t.mkey] = d.setcat;
      for (const x of ENRICHED) if (x.mkey === t.mkey) delete S.txCat[x.id];
    } else S.txCat[t.id] = d.setcat;
    save(); buzz(); closeSheet(); toast(`Kategoria: ${CATS[d.setcat].name}`, () => { S.merchantCat = snap.mc; S.txCat = snap.tc; save(); render(); }); render();
  }
  else if (d.acctype) { S.accounts[d.acctype].type = d.t; save(); render(); }
  else if (d.act === "import") $("#file").click();
  else if (d.act === "back") popLayer();
  else if (d.act === "export" && NATIVE) NATIVE.saveFile(`finanse-kopia-${isoDay(new Date())}.json`, JSON.stringify(S));
  else if (d.act === "notifAccess") NATIVE?.openAccessSettings();
  else if (d.src) { NATIVE?.setSource(d.src, d.on === "1"); render(); }
  else if (d.act === "export") {
    // W ramce Claude pobieranie plików jest zablokowane, więc kopiujemy do schowka
    navigator.clipboard.writeText(JSON.stringify(S)).then(() => toast("Kopia skopiowana do schowka. Wklej ją np. do notatki."), () => {
      const blob = new Blob([JSON.stringify(S)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "finanse-kopia.json"; a.click();
    });
  }
  else if (d.act === "restore") {
    openSheet("Przywróć z kopii", "Wklej skopiowaną wcześniej kopię zapasową albo wybierz plik .json.", `
      <textarea id="restoreText" rows="6" style="font:13px/1.4 var(--mono)"></textarea>
      <div style="height:10px"></div>
      <button class="btn" data-act="restoreGo">Przywróć</button>
      <button class="btn ghost" data-act="restoreFile">Wybierz plik</button>`);
  }
  else if (d.act === "restoreFile") $("#backupFile").click();
  else if (d.act === "restoreGo") {
    try { restoreFrom($("#restoreText").value); closeSheet(); } catch { toast("To nie jest poprawna kopia"); }
  }
  else if (d.act === "wipe") {
    if (el.dataset.armed) { S = structuredClone(DEFAULT_STATE); for (const k of [".przed-v2", ".przed-2.2"]) localStorage.removeItem(KEY + k); applyCustomCats(); migrate(); saveReceipts(); save(); NATIVE?.siteForget?.(); render._init = false; render(); toast("Dane usunięte"); }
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
  if (e.target.id === "catSort" || e.target.id === "catRef") { S.catView = { ...S.catView, [e.target.id === "catSort" ? "sort" : "ref"]: e.target.value }; save(); render(); return; }
  if (e.target.id === "qaDate") { QA.dateManual = e.target.value; updateQa(); return; }
  if (e.target.id === "mName" && raw) {
    const v = e.target.value.trim();
    if (raw.src === "manual") { if (v) raw.contractor = raw.rawContractor = v; }
    else if (classify(raw).mkey === "—") { if (v) editTx(id, { contractor: v, rawContractor: v }); } // nazwa tylko dla tego wpisu
    else { const k = norm(classify(Object.assign({}, raw, { _noName: 1 })).mkey); if (v && v !== k) S.merchantName[k] = v; else delete S.merchantName[k]; }
    save(); render._dirty = true; $("#sheet h3").textContent = v || "—"; toast("Nazwa zmieniona"); return;
  }
  if (e.target.id === "mAmt" && raw) {
    const v = Math.abs(parseFloat(String(e.target.value).replace(",", "."))), err = editTx(id, { amount: raw.amount > 0 ? v : -v });
    if (err) { toast(err); e.target.value = Math.abs(effTx(id).amount); return; }
    render._dirty = true; toast("Kwota zmieniona"); return;
  }
  if (e.target.id === "mDate" && raw && e.target.value) { const err = editTx(id, { date: e.target.value }); render._dirty = true; toast(err || "Data zmieniona"); return; }
  const tk = { tRate: "rate", tSummer: "summer", tMs: "ms" }[e.target.id];
  if (tk && e.target.value !== "" && +e.target.value >= 0) { S.tennis[tk] = +e.target.value; save(); toast("Zapisane"); }
  if (e.target.id === "startDate") { S.startDate = e.target.value; save(); render(); toast(S.startDate ? "Średnie liczę od " + shortDate(S.startDate) : "Średnie liczę z całej historii"); }
});
$("#file").addEventListener("change", async e => {
  const files = [...e.target.files]; e.target.value = "";
  let added = 0, total = 0, last = null;
  for (const f of files) {
    try { const r = await importFile(f.name, f); added += r.added; total += r.total; if (r.msg) last = r; }
    catch (err) { toast(`${f.name}: ${err.message}`); return; }
  }
  if (files.length) afterImport(added, total, last);
});
$("#backupFile").addEventListener("change", async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try { restoreFrom(await f.text()); closeSheet(); } catch { toast("To nie jest poprawny plik kopii"); }
});

function restoreFrom(txt) {
  const o = JSON.parse(txt);
  if (!o || typeof o.txns !== "object") throw new Error("bad");
  if ((o.who === "w") !== WIT) { toast(`To kopia z wersji ${WIT ? "Paweł" : "Witaminka"}. Najpierw przełącz wersję w Ustawieniach.`); return; }
  S = withDefaults(o); delete S.bank; S.customCats ||= {}; S.goneCats ||= {}; applyCustomCats(); migrate(); saveReceipts(); save(); render._init = false; render(); toast("Przywrócono kopię");
}

/* API do testów i przyszłej automatyzacji */
window.FH = { ingestNotif: n => { const r = ingestNotif(n); save(); render(); return r; }, parseNotif, importFile: async (name, blob) => { const r = await importFile(name, blob); render._init = false; render(); return r; }, importText: txt => { const r = importParsed(parseING(txt)); render._init = false; render(); return r; }, state: () => S, enriched: () => ENRICHED, render: () => render() };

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
    try { const r = await importFile(name, new Blob([await res.arrayBuffer()])); added += r.added; total += r.total; }
    catch (err) { toast(`${name}: ${err.message}`); }
    await cache.delete(req);
  }
  if (total) { render._init = false; ui.view = "overview"; render(); toast(`Wczytano ${total} transakcji (${added} nowych)`); }
}

if (!NATIVE && ("serviceWorker" in navigator && location.protocol === "https:" || location.hostname === "127.0.0.1" || location.hostname === "localhost")) {
  navigator.serviceWorker?.register("sw.js").catch(() => {}); // w ramce Claude jest zablokowany, i dobrze
}

migrate();
render();
importShared();
if (mergeNotifs()) render();
if (migrate.fixed) toast(`Poprawione wpisy z powiadomień: ${migrate.fixed}`);
pullNotifications(); checkOver();

// klawiatura iOS zasłania dół strony zamiast ją zmniejszyć, więc podnosimy okienko nad nią
if (IOS && window.visualViewport) {
  const vv = window.visualViewport;
  const fit = () => {
    const kb = vv.scale > 1.01 ? 0 : Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop));
    document.documentElement.style.setProperty("--kb", (kb > 80 ? kb : 0) + "px");
  };
  vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit);
}
