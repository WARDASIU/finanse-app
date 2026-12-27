/* E-paragony z Biedronki: plik JSON albo PDF pobrany z aplikacji Moja Biedronka. Pokazuje, na jakie produkty idą „Spożywcze”.
   Paragon nie tworzy wydatku (ten jest już z banku), tylko go opisuje.
   S.receipts = { id: { date, total, items: [{ n, q, a }] } }; S.foodCat = { NAZWA PRODUKTU: grupa } */
const FOOD = { dairy: "Nabiał i jajka", bread: "Pieczywo", meat: "Mięso i ryby", veg: "Warzywa i owoce", sweet: "Słodycze i przekąski", drink: "Napoje", alco: "Alkohol", ready: "Dania gotowe i mrożonki", dry: "Sypkie, sosy i przyprawy", home: "Chemia i kosmetyki", dep: "Kaucje i torby", rest: "Pozostałe" };
const FOODRULE = [
  ["dep", /KAUCJ|TORBA|REKLAMOW|BUTELKA ZWROT/], ["alco", /PIWO|WINO|WODKA|WHISK|LIKIER|GIN |RUM |PROSECCO|ZUBR|TYSKIE|ZYWIEC|LECH|HARNAS|PERLA|HEINEKEN/],
  ["home", /PAPIER TOAL|RECZNIK|PLYN DO|PROSZEK|KAPSULK|SZAMPON|MYDLO|PASTA DO ZEB|ZEL POD|DEZODOR|CHUSTECZ|WORKI|GABK|ZEL DO|KREM DO|PIELUCH|DOMESTOS|TABLETKI DO/],
  ["ready", /PIZZA|PIEROG|ZAPIEKAN|HOT ?DOG|LASAGNE|SUSHI|KANAPK|TORTILLA Z|DANIE|ZUPA|FRYTKI|MROZ|SALATKA Z|WRAP|NUGGET/],
  ["sweet", /CZEKOL|BATON|CIAST|CUKIER(EK|KI)|CHIPS|CHRUPK|PALUSZK|ORZESZK|ZELK|LODY|WAFEL|WAFL|PACZEK|DROZDZOWK|ROGAL|DESER|PRINCE|KINDER|MILKA|SNICKERS|LAYS|POPCORN|GUMA|MARS\b/],
  ["drink", /WODA|SOK|NAPOJ|COLA|PEPSI|KAWA|HERBAT|ENERG|TIGER|MONSTER|RED ?BULL|OSHEE|IZOTON|TYMBARK|SPRITE|FANTA|LEMONIAD/],
  ["dairy", /MLEKO|MASLO|SER\b|SEREK|SERY|JOGURT|KEFIR|SMIETAN|TWAROG|JAJ|MOZZAR|GOUDA|FETA|SKYR|MASLANK|PUDDING|PARMEZ|CAMEMB/],
  ["bread", /CHLEB|BULK|BAGIET|KAJZER|TOST|PIECZYW|TORTILL|GRAHAMK|CIABAT/],
  ["meat", /KURCZ|FILET|SZYNK|KIELB|SCHAB|WOLOW|WIEPRZ|INDYK|BOCZEK|MIES|PAROWK|LOSOS|TUNCZ|SLEDZ|DORSZ|KREWET|KABANOS|SALAMI|PASZTET|RYBA|KARK|LOPATK|POLEDW|STEK/],
  ["veg", /JABLK|BANAN|POMIDOR|OGOR|ZIEMNIAK|CEBUL|PAPRYK|SALAT|MARCHEW|POMARAN|MANDARYN|CYTRYN|AWOKADO|BOROWK|MALIN|TRUSKAWK|WINOGR|BROKUL|PIECZARK|CZOSNEK|KAPUST|GRUSZ|SZPINAK|RUKOL|CUKINI|KIWI|ARBUZ|MANGO|RZODKIEW|LIMONK|SLIWK|BURAK/],
  ["dry", /MAKARON|RYZ|KASZA|MAKA|CUKIER|SOL\b|OLEJ|OLIWA|SOS|KETCHUP|MAJONEZ|MUSZTARD|PRZYPRAW|PLATKI|MUSLI|GRANOLA|DZEM|MIOD|PASSAT|FASOL|CIECIERZ|KUKURYDZ|SOCZEWIC|OCET|MASLO ORZ|HUMMUS|BULION/],
];
const foodKey = n => norm(n), FOODS = new Map();
const foodOf = n => { const k = foodKey(n); if (S.foodCat[k]) return S.foodCat[k]; let g = FOODS.get(k); if (!g) FOODS.set(k, g = (/MASLO ORZ/.test(k) ? "dry" : FOODRULE.find(([, r]) => r.test(k))?.[0]) || "rest"); return g; };
// cena produktu przy ostatnich zakupach wobec zwykłej (mediana wcześniejszych)
function priceMoves(today = isoDay(new Date())) {
  const by = {}; for (const r of Object.values(S.receipts)) for (const i of r.items) if (!i.gap && i.q > 0 && i.a > 0 && foodOf(i.n) !== "dep") (by[foodKey(i.n)] ||= []).push({ d: r.date, p: i.a / i.q, n: i.n });
  return Object.values(by).filter(l => l.length > 3).map(l => { l.sort((a, b) => a.d.localeCompare(b.d)); const x = l.pop(), s = l.map(y => y.p).sort((a, b) => a - b), m = s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; return { n: x.n, d: x.d, now: Fin.r2(x.p), was: Fin.r2(m), k: (x.p / m - 1) * 100 }; }).filter(x => x.d >= addDays(today, -45) && Math.abs(x.k) >= 5 && Math.abs(x.now - x.was) >= .1);
}
function pricesCard() {
  const l = priceMoves(), part = (t, a) => a.length ? `<h4 class="sh">${t}</h4>${a.slice(0, 6).map(x => `<div class="field slim"><span>${esc(titleCase(x.n))}<span class="mini-sub" style="display:block">zwykle ${money(x.was, true)}</span></span><span class="num">${money(x.now, true)}</span></div>`).join("")}` : "";
  return l.length ? `<div class="card"><h2>Ceny, które się ruszyły</h2>${part("Drożej niż zwykle", l.filter(x => x.k > 0).sort((a, b) => b.k - a.k))}${part("Taniej niż zwykle", l.filter(x => x.k < 0).sort((a, b) => a.k - b.k))}<p class="mini-sub" style="margin-top:8px">Ostatni zakup wobec wcześniejszych, po rabatach.</p></div>` : "";
}
const toDay = d => { const x = new Date(d); return isNaN(x) ? null : isoDay(x); };
/* JSON: body = [{ sellLine }, { discountLine }, { sumInCurrency }, { fiscalFooter }], kwoty w groszach */
const jws = s => { try { const p = s.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"), b = atob(p + "=".repeat((4 - p.length % 4) % 4)); return JSON.parse(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0)))); } catch { return null; } };
/* JPK_KASA_PARAGON: { dokument: { naglowek, paragon: { pozycja: [{ towar } | { opak }], podsum } } }, czasem podpisany (JWS w polu data) */
function parseJpk(o, meta) {
  const doc = (o?.dokument ? o : typeof o?.data === "string" && /^eyJ[^.]*\.[^.]+\./.test(o.data) ? jws(o.data) : null)?.dokument, par = doc?.paragon; if (!par) return null;
  const n = v => parseFloat(String(v ?? "").replace(",", ".")), items = [];
  for (const x of [].concat(par.pozycja || [])) { const t = x?.towar || x?.opak, a = n(t?.brutto ?? t?.wart) / 100; if (!t || !Number.isFinite(a)) continue; const nm = String(t.nazwa || (x.opak ? "Kaucja" : "Produkt")).replace(/\s+/g, " ").trim().replace(/ [A-G]$/, ""); items.push({ n: x.opak && !/KAUCJ/.test(norm(nm)) ? "Kaucja " + nm : nm, q: n(t.ilosc) || 1, a: a * (t.storno === true ? -1 : 1) }); }
  const sum = n(par.podsum?.sumaBrutto) / 100, day = w => /^\d{4}-\d{2}-\d{2}T.*Z$/.test(w) ? toDay(w) : String(w || "").match(/^\d{4}-\d{2}-\d{2}/)?.[0], date = day(meta?.at) || day(doc.naglowek?.dataJPK);
  return finishReceipt(items, Number.isFinite(sum) && sum ? sum : null, date);
}
function parseReceiptJson(o, meta) {
  const jpk = parseJpk(o, meta); if (jpk) return jpk;
  const body = Array.isArray(o?.body) ? o.body : null; if (!body || !body.some(x => x?.sellLine)) return null;
  const items = []; let total = null, date = null, percent = false;
  for (const x of body) {
    if (x.sellLine) { const s = x.sellLine, a = +s.total / 100 * (s.isStorno ? -1 : 1), n = String(s.name || "").replace(/\s+/g, " ").trim().replace(/ [A-G]$/, ""); if (n && Number.isFinite(a)) items.push({ n, q: parseFloat(String(s.quantity).replace(",", ".")) || 1, a }); }
    else if (x.discountLine && items.length) { const s = x.discountLine, i = items[items.length - 1]; if (s.isPercent) percent = true; else i.a += +s.value / 100 * (s.isDiscount === false ? 1 : -1) * (s.isStorno ? -1 : 1); }
    if (x.sumInCurrency?.fiscalTotal != null) total = +x.sumInCurrency.fiscalTotal / 100;
    if (x.fiscalFooter?.date) date = toDay(x.fiscalFooter.date);
  }
  return finishReceipt(items, total, date, percent);
}
/* PDF: „NAZWA  B  1 x  15,99  15,99”, rabaty w osobnych wierszach, „Suma PLN 15,99”, „Data 23/07/2024” */
function parseReceiptText(lines) {
  const num = s => parseFloat(s.replace(/\s/g, "").replace(",", ".")), items = []; let total = null, date = null, off = false;
  for (const raw of lines) {
    const l = raw.replace(/\s+/g, " ").trim(), up = norm(l); let m;
    if ((m = l.match(/(\d{2})[\/.-](\d{2})[\/.-](\d{4})/)) && !date) date = `${m[3]}-${m[2]}-${m[1]}`; else if ((m = l.match(/\d{4}-\d{2}-\d{2}/)) && !date) date = m[0];
    if (total !== null) continue; // po sumie są już tylko płatność i data
    if (/^SUMA PLN/.test(up) && (m = l.match(/(\d[\d ]*,\d{2})/))) { total = num(m[1]); continue; }
    if (/^(PODSUMA|SUMA|SPRZEDAZ|PTU|KARTA|GOTOWKA|RESZTA)/.test(up)) continue;
    if (m = l.match(/^(.+?) (?:[A-G] )?(\d+(?:[.,]\d+)?) ?[x×*] ?(\d+,\d{2}) (\d+,\d{2}) ?[A-G]?$/)) { items.push({ n: m[1].trim(), q: num(m[2]), a: num(m[4]) }); off = false; }
    else if (items.length && (/^(RABAT|OPUST|PROMOCJA)/.test(up) || off) && (m = l.match(/[-−](\d+,\d{2})/))) { items[items.length - 1].a -= num(m[1]); off = false; }
    else off = /^(RABAT|OPUST|PROMOCJA)/.test(up);
  }
  return finishReceipt(items, total, date);
}
// suma pozycji musi się zgadzać z paragonem; różnicę pokazujemy uczciwie jako osobną pozycję
function finishReceipt(items, total, date) {
  if (!items.length || !date) return null; items = items.map(i => ({ ...i, a: Fin.r2(i.a) })); const s = Fin.r2(Fin.sum(items.map(i => i.a))); total = Fin.r2(total ?? s);
  if (Math.abs(total - s) >= .01) items.push({ n: total < s ? "Rabaty z całego paragonu" : "Nierozpoznane pozycje", q: 1, a: Fin.r2(total - s), gap: 1 });
  return { date, total, items };
}
const receiptId = r => `${r.date}|${r.total}|${hash(r.items.map(i => i.n + i.a).join("|"))}`;
// paragon z konta Biedronki zastępuje ten sam wczytany wcześniej z pliku
function putReceipt(r) { for (const [k, x] of Object.entries(S.receipts)) if (x.bid === r.bid || !x.bid && x.date === r.date && Math.abs(x.total - r.total) < .005) { delete S.receipts[k]; break; } let id = receiptId(r); if (S.receipts[id]) id += "|" + r.bid; S.receipts[id] = r; }
function addReceipt(r) { const id = receiptId(r); if (S.receipts[id] || Object.values(S.receipts).some(x => x.bid && x.date === r.date && Math.abs(x.total - r.total) < .005)) return "Ten paragon już jest"; S.receipts[id] = r; saveReceipts(); return `Paragon ${money(r.total, true)} z ${shortDate(r.date)}: ${r.items.length} ${plural(r.items.length, "pozycja", "pozycje", "pozycji")}`; }
// płatność, którą opisuje paragon
const bankPayOf = r => ENRICHED.find(t => !t.part && Math.abs(-t.amount - r.total) < .005 && t.date >= r.date && t.date <= addDays(r.date, 4) && /BIEDRONKA|JERONIMO/i.test(t.merchant + t.mkey));
function receiptsView() {
  const all = Object.entries(S.receipts).sort((a, b) => b[1].date.localeCompare(a[1].date)), n = ui.recN || 1, from = n === 99 ? "" : Fin.shiftMonth(calMonth(), 1 - n), l = all.filter(([, r]) => monthKey(r.date) >= from), by = {}, prod = {};
  for (const [, r] of l) for (const i of r.items) { const g = i.gap ? "rest" : foodOf(i.n), k = foodKey(i.n); by[g] = (by[g] || 0) + i.a; if (!i.gap) { const p = prod[k] ||= { n: i.n, a: 0, k: 0 }; p.a += i.a; p.k++; } }
  const tot = Fin.sum(l.map(([, r]) => r.total)), g = Object.entries(by).filter(x => Math.abs(x[1]) >= .01).sort((a, b) => b[1] - a[1]), max = Math.max(1, ...g.map(x => x[1])), bank = Fin.sum(ENRICHED.filter(t => t.cat === "groceries" && monthKey(t.date) >= (from || "0") && t.amount < 0).map(t => -t.amount)), top = Object.entries(prod).sort((a, b) => b[1].a - a[1].a).slice(0, ui.recAll ? 200 : 12);
  const how = `<ol class="steps"><li>W Mojej Biedronce włącz <b>Ustawienia konta → E-paragon</b>. Przy kasie pokazuj kartę przed płaceniem.</li><li>Wejdź w historię transakcji, otwórz zakup i pobierz e-paragon, najlepiej jako <b>JSON</b>.</li><li>Wczytaj plik tutaj, możesz kilka naraz.</li></ol>`;
  const auto = !NETOK() ? "" : NB().on && NB().st !== "login" ? `<div class="card"><div class="sec-h"><h2>Biedronka</h2><button class="link" data-p="biedsync">Pobierz teraz</button></div><p class="tiptext dim" id="biedSt" role="status">${biedText()}</p></div>` : `<div class="card"><h2>Paragony same z Biedronki</h2><p class="tiptext dim">${NB().on ? "Biedronka prosi o ponowne logowanie." : "Zaloguj się raz, a nowe paragony będą pobierać się same."}</p><button class="btn" data-p="biedlogin">Zaloguj się do Biedronki</button></div>`;
  return `${backBtn()}${auto}${all.length ? `<div class="seg" style="margin-bottom:12px">${[[1, "Ten miesiąc"], [3, "3 miesiące"], [99, "Wszystko"]].map(([v, t]) => `<button data-p="recn" data-v="${v}" aria-pressed="${n === v}">${t}</button>`).join("")}</div>
  <div class="card"><div class="hero-label">Z paragonów</div><div class="hero-num">${money(tot)}</div>${bank > 0 ? `<p class="tiptext dim">To ${pctTxt(Math.min(100, tot / bank * 100))} wydatków na spożywcze (${money(bank)}). Reszta nie ma paragonu.</p>` : ""}
    ${g.map(([k, v]) => `<div class="limit" style="cursor:default"><span class="n">${FOOD[k]}</span><span class="a">${money(v)}</span><span class="track"><i style="width:${Math.max(0, v / max * 100).toFixed(1)}%"></i></span></div>`).join("") || '<p class="tiptext dim">Brak paragonów z tego okresu.</p>'}</div>
  ${top.length ? `<div class="card"><h2>Najwięcej wydajesz na</h2>${top.map(([k, p]) => `<button class="payrow" data-p="food" data-a="${esc(k)}"><span>${esc(titleCase(p.n))}<span class="mini-sub" style="display:block;text-align:left">${FOOD[foodOf(p.n)]}, ${times(p.k)}</span></span><span class="num">${money(p.a, true)}</span></button>`).join("")}${Object.keys(prod).length > 12 && !ui.recAll ? '<button class="btn ghost" data-p="recall" style="margin-top:8px">Pokaż wszystkie</button>' : ""}<p class="mini-sub" style="margin-top:8px">Stuknij produkt, żeby zmienić jego grupę.</p></div>` : ""}
  ${pricesCard()}
  ${l.length ? `<div class="card"><h2>Paragony</h2>${l.slice(0, 30).map(([id, r]) => `<button class="payrow" data-p="receipt" data-a="${esc(id)}"><span>${dayLabel(r.date)}<span class="mini-sub" style="display:block;text-align:left">${bankPayOf(r) ? "pasuje do płatności" : "bez płatności w aplikacji"}</span></span><span class="num">${money(r.total, true)}</span></button>`).join("")}</div>` : ""}` : `<div class="card"><h2>Na co idą spożywcze?</h2><p class="tiptext">Bank widzi tylko „Biedronka 84 zł”. E-paragon pokaże, ile z tego to mięso, słodycze, a ile chemia.</p>${how}</div>`}
  <button class="btn" data-act="import" style="margin-bottom:8px">Wczytaj e-paragon z pliku</button><button class="btn ghost" data-p="link" data-v="https://www.biedronka.pl/pl/gazetki" style="margin-bottom:8px">Gazetka Biedronki</button>${all.length ? `<details class="split"><summary>Skąd wziąć e-paragon</summary>${how}</details>` : ""}`;
}
Object.assign(PAGES, { receipts: receiptsView });
Object.assign(ACT, {
  recn: d => { ui.recN = +d.v; ui.recAll = 0; render(); }, recall: () => { ui.recAll = 1; render(); },
  food: d => openSheet(esc(titleCase(d.a)), "Do jakiej grupy należy?", `<div class="chips-wrap">${Object.entries(FOOD).map(([k, n]) => `<button class="choice" data-p="foodset" data-v="${k}" data-a="${esc(d.a)}" aria-pressed="${foodOf(d.a) === k}">${n}</button>`).join("")}</div>`),
  foodset: d => { S.foodCat[d.a] = d.v; done("Zapamiętane"); },
  receipt: d => { const r = S.receipts[d.a], t = bankPayOf(r); openSheet(money(r.total, true), dayLabel(r.date), `${r.items.map(i => `<div class="field slim"><span>${esc(titleCase(i.n))}${i.q !== 1 ? ` <span class="mini-sub">${String(i.q).replace(".", ",")}×</span>` : ""}</span><span class="num">${money(i.a, true)}</span></div>`).join("")}<div style="height:10px"></div>${t ? `<button class="btn ghost" data-tx="${esc(t.id)}">Pokaż płatność</button>` : ""}<button class="btn ghost" data-p="recdel" data-a="${esc(d.a)}" style="color:var(--red)">Usuń paragon</button>`); },
  recdel: d => { const r = S.receipts[d.a]; delete S.receipts[d.a]; if (r.bid) NB().drop[r.bid] = 1; saveReceipts(); done(); toast("Paragon usunięty", () => { S.receipts[d.a] = r; if (r.bid) delete NB().drop[r.bid]; saveReceipts(); save(); render(); }); },
});
