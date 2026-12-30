/* OKI (Osobiste Konto Inwestycyjne) i rezerwa firmowa.
   Zasady OKI: ustawa z 3 lipca 2026 r., Dz.U. 2026 poz. 1098 (art. 23, 25, 26, 29, 43). Aplikacja liczy limity i podatek, nie podpowiada, co kupić.
   Wpłata na OKI to wpis kategorii „oki”: nie jest wydatkiem, tylko przesunięciem własnych pieniędzy.
   S.oki = { id: { name, kind: "invest" | "save", vals: { data: { v, x, at } }, start } }; S.okiMap = { id wpisu albo odbiorca: id konta OKI }
   S.biz = { vat, rate, zus, shift, paid: { "2026-12|pit": 1 } } albo null, gdy użytkownik niczego nie zmienił (wtedy odczytujemy z przelewów) */
const OKIKIND = { invest: "Inwestycyjne", save: "Oszczędnościowe" }, OKILIM = { limit: 100000, saveLimit: 25000 }, OKIRATE = { 2027: .85 };
const okiIds = () => Object.keys(S.oki);
const okiAccOf = t => [S.okiMap[t.id], S.okiMap[t.mkey]].find(x => S.oki[x]) || okiIds()[0];
const okiMoves = id => ENRICHED.filter(t => t.cat === "oki" && t.currency === "PLN" && (!id || okiAccOf(t) === id));
const okiAcc = id => ({ start: S.oki[id].start, vals: Object.entries(S.oki[id].vals).map(([date, x]) => ({ date, ...x })), moves: okiMoves(id).map(t => ({ date: t.date, amount: -t.amount, at: t.created })) });
const okiNow = id => Fin.okiValue(okiAcc(id), isoDay(new Date())) || { v: 0, x: 0 };
const okiSum = kind => Fin.sum(okiIds().filter(id => !kind || S.oki[id].kind === kind).map(id => okiNow(id).v));
const okiYear = () => Math.max(2027, new Date().getFullYear());
function okiTaxFor(year) {
  const p = { save: 0, invest: 0, none: 0 };
  for (const id of okiIds()) { const a = Fin.okiAverage(okiAcc(id), year); p[S.oki[id].kind] += a.v - a.x; p.none += a.x; }
  const known = OKIRATE[year] !== undefined, rate = OKIRATE[year] ?? OKIRATE[2027];
  return { ...p, avg: p.save + p.invest + p.none, rate, known, ...Fin.okiTax(p, { rate, ...OKILIM }) };
}
function okiView() {
  const ids = okiIds(), y = okiYear(), today = isoDay(new Date()), rules = `<div class="card"><h2>Co mieści się w limicie</h2><p class="tiptext dim">Akcje spółek z kapitałem zakładowym w złotych, obligacje w złotych oraz fundusze i ETF-y, które co najmniej 70% aktywów trzymają w takich papierach. Lokaty i obligacje oszczędnościowe mają osobny limit 25 000 zł, wliczany do 100 000 zł.</p><p class="tiptext dim">Zagraniczne akcje i większość ETF-ów na cały świat są poza zwolnieniem: podatek liczy się od całej ich wartości, także gdy tracisz. Limit jest jeden na osobę, na wszystkie OKI razem.</p></div>`;
  const start = `<div class="card"><h2>Od czego zacząć</h2><ol class="steps"><li><b>Najpierw poduszka.</b> Trzy miesiące życia na zwykłym koncie oszczędnościowym${S.year?.live ? `, u Ciebie ok. ${money(S.year.live * 3)}` : ""}. Możesz ją trzymać też na OKI oszczędnościowym, jeśli oprocentowanie jest nie gorsze.</li><li><b>Porównaj stawkę, nie samą nazwę.</b> Brak podatku na OKI jest wart 19% odsetek: 4% na OKI daje tyle, co ok. ${num1(4 / .81)}% na zwykłym koncie.</li><li><b>Sprawdź opłaty</b> za prowadzenie, zakup i przeniesienie, zanim założysz konto.</li><li><b>Zacznij od małej wpłaty.</b> Limit liczy się razem ze wszystkich banków, więc wystarczy jedno konto.</li></ol>
    <h4 class="sh">Zalety</h4><p class="tiptext dim">Bez podatku od zysków do 100 000 zł, wypłata w każdej chwili, bez warunku wieku.</p><h4 class="sh">Wady</h4><p class="tiptext dim">Powyżej limitu płacisz od całej nadwyżki, także gdy tracisz. Na oszczędności jest tylko 25 000 zł z tego limitu. Przy małych kwotach zysk jest niewielki: od 20 000 zł na 5% to ok. ${money(20000 * .05 * .19)} rocznie. Akcje i fundusze mogą stracić na wartości.</p></div>`;
  if (!ids.length) return `${backBtn()}<div class="card"><h2>Osobiste Konto Inwestycyjne</h2><p class="tiptext">${today < "2027-01-01" ? "Konta ruszają 1 stycznia 2027. " : ""}Do 100 000 zł bez podatku od zysków. Wypłacasz, kiedy chcesz.</p><p class="tiptext dim">Dodaj swoje konto, a policzę wpłaty, zysk, wolny limit i podatek. Konto zakładasz w banku albo biurze maklerskim, tu tylko je śledzisz.</p><button class="btn" data-p="okiedit" data-a="">Dodaj OKI</button></div>${start}${rules}`;
  const mv = okiMoves().sort((a, b) => b.date.localeCompare(a.date)), paid = Fin.sum(ids.map(i => Fin.okiPaid(okiAcc(i)))), now = okiSum(), sv = Fin.sum(ids.filter(i => S.oki[i].kind === "save").map(i => okiNow(i).v)), none = Fin.sum(ids.map(i => okiNow(i).x)), use = Fin.okiTax({ save: sv, invest: now - sv - none, none }, { rate: 0, ...OKILIM }), t = okiTaxFor(y);
  const m = modelNow(), pace = m && !m.few ? (S.plan ? m.need : m.income - m.base) : 0, left = OKILIM.limit - use.free, k = pace > 0 ? Math.ceil(left / pace) : 0;
  const bar = (n, v, max) => `<div class="limit" style="cursor:default"><span class="n">${n}</span><span class="a">${money(v)} z ${money(max)}</span><span class="track"><i style="width:${Math.min(100, v / max * 100).toFixed(1)}%"></i></span></div>`;
  const f = (n, v) => `<div class="field slim"><span>${n}</span><span class="num">${v}</span></div>`;
  return `${backBtn()}<div class="card"><div class="hero-label">Na OKI razem</div><div class="hero-num">${money(now)}</div>
    ${paid > 0 ? `<div class="stats"><div><div class="k">Wpłacone</div><div class="v">${money(paid)}</div></div><div><div class="k">${now >= paid ? "Zysk" : "Strata"}</div><div class="v ${now >= paid ? "good" : "bad"}">${money(Math.abs(now - paid))}</div></div></div>` : '<p class="tiptext dim">Dopisz wpłaty, a pokażę też zysk.</p>'}
    <button class="btn" data-p="okimove" style="margin-top:12px">Dodaj wpłatę lub wypłatę</button></div>
  <div class="card"><h2>Limit bez podatku</h2>${bar("Razem", use.free, OKILIM.limit)}${sv ? bar("W tym oszczędności", Math.min(sv, OKILIM.saveLimit), OKILIM.saveLimit) : ""}
    <p class="tiptext dim" style="margin-top:8px">${left < 1 ? "Limit jest pełny." : `Zostało ${money(left)}.${k > 0 && k <= 240 ? ` Gdy będziesz wpłacać ${money(pace)} miesięcznie, zapełnisz go za ${k} ${plural(k, "miesiąc", "miesiące", "miesięcy")}.` : ""}`}${none ? ` Poza zwolnieniem: ${money(none)}.` : ""}</p></div>
  <div class="card"><h2>Moje konta</h2>${ids.map(id => { const a = S.oki[id], n = okiNow(id), last = Object.keys(a.vals).sort().pop(); return `<button class="bill" data-p="okiedit" data-a="${esc(id)}"><span class="ico">${svg("sprout")}</span><span class="n">${esc(a.name)}</span><span class="a">${money(n.v, true)}</span><span class="meta">${OKIKIND[a.kind]} · ${last ? `wartość z ${shortDate(last)}` : "wpisz dzisiejszą wartość"}</span></button>`; }).join("")}<button class="btn ghost" data-p="okiedit" data-a="" style="margin-top:10px">${svg("plus")}Dodaj OKI</button></div>
  <div class="card"><h2>Podatek za ${y}, szacunek</h2>${f("Średnia wartość w roku", money(t.avg))}${f("Ponad limit", money(t.base))}${f("Stawka", `${String(t.rate).replace(".", ",")}%`)}${f("<b>Podatek</b>", `<b>${money(t.tax)}</b>`)}
    <p class="tiptext dim" style="margin-top:8px">Zakładam, że do końca roku wartość zostanie taka jak dziś. ${t.known ? "" : `Stawki na ${y} jeszcze nie znam, liczę jak za 2027. `}Zeznanie składasz w e-Urzędzie Skarbowym od 15 marca do 31 maja ${y + 1}. Dokładną średnią poda bank.</p></div>
  ${mv.length ? `<div class="card"><h2>Wpłaty i wypłaty</h2>${mv.slice(0, 24).map(x => `<div class="field slim"><button class="link" data-tx="${esc(x.parentId || x.id)}">${shortDate(x.date)} ${x.date.slice(0, 4)}</button>${ids.length > 1 ? `<button class="link" data-p="okinext" data-a="${esc(x.id)}">${esc(S.oki[okiAccOf(x)].name)}</button>` : ""}<span class="num">${x.amount < 0 ? "+" : "−"}${money(Math.abs(x.amount), true)}</span></div>`).join("")}${ids.length > 1 ? '<p class="mini-sub" style="margin-top:8px">Stuknij nazwę konta, żeby przypisać wpłatę do innego OKI.</p>' : ""}</div>` : ""}${rules}`;
}
function openOki(id) {
  const a = S.oki[id] || { name: "", kind: "invest", vals: {} }, n = id ? okiNow(id) : null;
  openSheet(id ? esc(a.name) : "Dodaj OKI", id ? "" : "Tylko do śledzenia. Konto zakładasz w banku lub biurze maklerskim.", `<div class="seg" id="okKind" style="margin-bottom:8px">${Object.entries(OKIKIND).map(([k, t]) => `<button data-p="okikind" data-v="${k}" aria-pressed="${a.kind === k}">${t}</button>`).join("")}</div>
    <div class="field"><span>Nazwa</span><input class="inp" id="okName" maxlength="40" value="${esc(a.name)}" placeholder="np. OKI maklerskie" style="width:62%"></div>
    <div class="field"><span>Wartość dziś (zł)</span><input class="inp" id="okVal" type="number" inputmode="decimal" step="0.01" min="0" value="${n?.v || ""}" placeholder="0" style="width:150px"></div>
    <div class="field" id="okXrow" ${a.kind === "save" ? "hidden" : ""}><span>W tym poza zwolnieniem (zł)</span><input class="inp" id="okX" type="number" inputmode="decimal" step="0.01" min="0" value="${n?.x || ""}" placeholder="0" style="width:120px"></div>
    <p class="note" style="margin:8px 0 14px">Wartość przepisz z aplikacji banku, raz w miesiącu wystarczy. Poza zwolnieniem są np. zagraniczne akcje.</p>
    <button class="btn" data-p="okisave" data-a="${esc(id)}">Zapisz</button>${id ? `<button class="btn ghost" data-p="okidel" data-a="${esc(id)}" style="color:var(--red)">Usuń z aplikacji</button>` : ""}`);
}
function openOkiMove() {
  const ids = okiIds();
  openSheet("Wpłata na OKI", "Przelewy ze słowem OKI w tytule dopisują się same.", `<div class="seg" id="omDir" style="margin-bottom:8px"><button data-p="press" data-v="in" aria-pressed="true">Wpłata</button><button data-p="press" data-v="out" aria-pressed="false">Wypłata</button></div>
    <div class="field"><span>Kwota (zł)</span><input class="inp" id="omAmt" type="number" inputmode="decimal" step="0.01" min="0" style="width:140px"></div>
    <div class="field"><span>Data</span><input class="inp" id="omDate" type="date" value="${isoDay(new Date())}"></div>
    ${ids.length > 1 ? `<div class="field"><span>Konto</span><select class="inp" id="omAcc" style="width:58%">${ids.map(i => `<option value="${esc(i)}">${esc(S.oki[i].name)}</option>`).join("")}</select></div>` : ""}
    <div style="height:10px"></div><button class="btn" data-p="okimovesave">Zapisz</button><p class="note" style="margin-top:8px">Kwota zejdzie z konta w aplikacji, ale nie trafi do wydatków. Prawdziwy przelew robisz w banku.</p>`);
}

/* ---------- rezerwa firmowa ---------- */
const BIZKIND = { zus: "ZUS", pit: "Podatek", vat: "VAT" }, MONTHS_N = ["STYCZEN", "LUTY", "MARZEC", "KWIECIEN", "MAJ", "CZERWIEC", "LIPIEC", "SIERPIEN", "WRZESIEN", "PAZDZIERNIK", "LISTOPAD", "GRUDZIEN"];
const invoices = () => ENRICHED.filter(t => t.cat === "inc_invoice" && t.amount > 0 && t.currency === "PLN");
// za jaki miesiąc jest przelew do ZUS lub urzędu: z tytułu (OKR/26M11, „listopad”), a gdy go tam nie ma, za poprzedni
function bizPays() {
  if (bizPays._for === ENRICHED) return bizPays._v;
  const out = [];
  for (const t of ENRICHED) if (t.amount < 0 && !t.part && !t.virtual && TAX.test(t.mkey)) {
    const n = norm(t.title), prev = Fin.shiftMonth(monthKey(t.date), -1), o = n.match(/OKR\/(\d\d)([MK])(\d\d)/), w = MONTHS_N.findIndex(x => n.includes(x)), kind = /^ZUS/.test(t.mkey) ? "zus" : /VAT|JPK/.test(n) ? "vat" : "pit";
    let ms = [prev];
    if (o) ms = o[2] === "M" ? [`20${o[1]}-${o[3]}`] : [2, 1, 0].map(i => `20${o[1]}-${String(o[3] * 3 - i).padStart(2, "0")}`);
    else if (w >= 0) { const y = +t.date.slice(0, 4) - (w + 1 > +t.date.slice(5, 7) ? 1 : 0); ms = [`${y}-${String(w + 1).padStart(2, "0")}`]; }
    out.push({ kind, ms, amount: -t.amount, date: t.date });
  }
  bizPays._for = ENRICHED; return bizPays._v = out;
}
const bizShift = () => { const d = invoices().slice(0, 6).map(t => +t.date.slice(8, 10)); return d.length ? medianOf(d) <= 10 : true; };
const bizRev = (m, shift) => Fin.sum(invoices().filter(t => (shift ? Fin.shiftMonth(monthKey(t.date), -1) : monthKey(t.date)) === m).map(t => t.amount));
function bizConf() {
  if (S.biz?.rate !== undefined) return S.biz;
  const shift = bizShift(), last = k => bizPays().filter(p => p.kind === k).sort((a, b) => b.date.localeCompare(a.date))[0], pit = last("pit"), zus = last("zus");
  const r = pit && Fin.bizRate(Fin.sum(pit.ms.map(m => bizRev(m, shift))), pit.amount);
  return { vat: !!last("vat") || !!r?.vat, rate: r?.rate || 0, zus: zus?.amount || 0, shift, paid: S.biz?.paid || {}, guess: true };
}
// co zostało do zapłaty za poprzedni i bieżący miesiąc; podatek tylko od faktur, które już wpłynęły
function bizOpen() {
  if (!hasBiz()) return [];
  const c = bizConf(), cur = monthKey(isoDay(new Date())), out = [];
  for (const m of [Fin.shiftMonth(cur, -1), cur]) {
    const d = Fin.bizDue(bizRev(m, c.shift), c);
    for (const k of Object.keys(BIZKIND)) if (d[k] >= 1 && !c.paid?.[m + "|" + k] && !bizPays().some(p => p.kind === k && p.ms.includes(m))) out.push({ k, m, amount: d[k], due: `${Fin.shiftMonth(m, 1)}-${k === "vat" ? 25 : 20}` });
  }
  return out.sort((a, b) => a.due.localeCompare(b.due));
}
const bizReserve = () => Fin.r2(Fin.sum(bizOpen().map(x => x.amount)));
function bizView() {
  if (!hasBiz()) return `${backBtn()}<div class="empty">Rezerwa działa, gdy w Danych jedno z kont jest oznaczone jako firmowe.</div>`;
  const c = bizConf(), l = bizOpen(), r = bizReserve(), acc = bankAccounts().filter(a => a.type === "business"), bal = Fin.sum(acc.map(a => a.amount)), inv = invoices().sort((a, b) => b.date.localeCompare(a.date))[0], today = isoDay(new Date()), d = inv && Fin.bizDue(inv.amount, c);
  const f = (n, v) => `<div class="field slim"><span>${n}</span><span class="num">${v}</span></div>`;
  return `${backBtn()}<div class="card"><div class="hero-label">Zostaw na ZUS i podatki</div><div class="hero-num">${money(r)}</div>
    ${acc.length ? `<p class="tiptext">Na koncie firmowym jest ${money(bal)}. ${bal >= r ? `Naprawdę Twoje: <b class="num">${money(bal - r)}</b>.` : `<span class="bad">Brakuje ${money(r - bal)}.</span>`}</p>` : ""}</div>
  <div class="card"><h2>Do zapłaty</h2>${l.map(x => `<div class="dup"><div class="ibx-head"><span class="ibx-name">${BIZKIND[x.k]} za ${mName(x.m)}</span><span class="num" style="font-weight:600">${money(x.amount, true)}</span></div><div class="ibx-meta ${x.due < today ? "bad" : ""}">${x.due < today ? "termin minął" : "do"} ${shortDate(x.due)}</div><button class="btn ghost" data-p="bizpaid" data-a="${x.m}|${x.k}">Zapłacone</button></div>`).join("") || '<p class="tiptext dim">Nic nie czeka. Zapłacone przelewy rozpoznaję po historii z banku.</p>'}</div>
  ${d ? `<div class="card"><h2>Ostatnia faktura na czysto</h2>${f(`Wpłynęło ${shortDate(inv.date)}`, money(inv.amount))}${d.vat ? f("VAT", "−" + money(d.vat)) : ""}${f(`Podatek ${String(c.rate).replace(".", ",")}%`, "−" + money(d.pit))}${f("ZUS", "−" + money(d.zus))}${f("<b>Zostaje dla Ciebie</b>", `<b>${money(inv.amount - d.vat - d.pit - d.zus)}</b>`)}<p class="tiptext dim" style="margin-top:8px">Tę kwotę wpisz w planie jako przychód z firmy, nie całą fakturę.</p></div>` : ""}
  <div class="card"><h2>Jak liczyć</h2>${c.guess ? '<p class="tiptext dim">Odczytane z Twoich przelewów. Sprawdź i zapisz.</p>' : ""}
    <div class="field"><span>Podatek od faktury (%)</span><input class="inp" id="bzRate" type="number" inputmode="decimal" step="0.1" min="0" max="50" value="${c.rate || ""}" placeholder="0" style="width:110px"></div>
    <div class="field"><span>ZUS miesięcznie (zł)</span><input class="inp" id="bzZus" type="number" inputmode="decimal" step="0.01" min="0" value="${c.zus || ""}" placeholder="0" style="width:130px"></div>
    <div class="field"><span>VAT 23% w fakturze</span><span class="seg" id="bzVat">${[["1", "Tak"], ["", "Nie"]].map(([v, n]) => `<button data-p="press" data-v="${v}" aria-pressed="${!!c.vat === !!v}">${n}</button>`).join("")}</span></div>
    <div class="field"><span>Wpływ jest za miesiąc</span><span class="seg" id="bzShift">${[["1", "Poprzedni"], ["", "Ten sam"]].map(([v, n]) => `<button data-p="press" data-v="${v}" aria-pressed="${!!c.shift === !!v}">${n}</button>`).join("")}</span></div>
    <div style="height:10px"></div><button class="btn" data-p="bizsave">Zapisz</button>
    <p class="note" style="margin-top:8px">To szacunek bez kosztów, ulg i odliczonego VAT. Na początku roku ZUS się zmienia, popraw wtedy kwotę. Ostateczne liczby bierz z księgowości.</p></div>`;
}

/* ---------- podpowiedzi i zdarzenia ---------- */
function moneyTips() {
  const out = [...priceTips(), ...investTips()], today = isoDay(new Date()), l = bizOpen().filter(x => x.due <= addDays(today, 7));
  if (l.length) { const s = Fin.sum(l.map(x => x.amount)); out.push({ id: "biz:" + l[0].due, cat: "bills", icon: "briefcase", rank: 1e5, title: l[0].due < today ? "Sprawdź ZUS i podatek" : `Do ${shortDate(l[0].due)}: ${l.map(x => BIZKIND[x.k]).filter((x, i, a) => a.indexOf(x) === i).join(", ")}`, val: `ok. ${money(s)}`, sub: "Zapłać z konta firmowego", why: l.map(x => `${BIZKIND[x.k]} za ${mName(x.m)}: ok. ${money(x.amount, true)}, termin ${shortDate(x.due)}.`), todo: "Jeśli już zapłacone, zaznacz to w rezerwie firmowej albo wczytaj nowy plik z banku.", page: "biz" }); }
  const y = +today.slice(0, 4) - 1, d = today.slice(5);
  if (y >= 2027 && d >= "03-15" && d <= "05-31" && okiIds().length) { const t = okiTaxFor(y); if (t.avg > 0) out.push({ id: "oki:" + y, cat: "oki", icon: "sprout", rank: 1e5, title: `Zeznanie OKI za ${y}`, val: `ok. ${money(t.tax)}`, sub: "Termin: 31 maja", why: [`Średnia wartość w ${y}: ok. ${money(t.avg)}, ponad limit ${money(t.base)}.`], todo: "Zeznanie czeka w e-Urzędzie Skarbowym. Porównaj je z informacją z banku.", page: "oki" }); }
  return out;
}
Object.assign(PAGES, { oki: okiView, biz: bizView });
Object.assign(ACT, {
  okiedit: d => openOki(d.a), okikind: (d, el) => { ACT.press(d, el); $("#okXrow").hidden = d.v === "save"; }, okimove: () => openOkiMove(),
  okisave: d => {
    const name = $("#okName").value.trim(), kind = $("#okKind [aria-pressed=true]").dataset.v, v = numOf("#okVal") || 0, x = kind === "save" ? 0 : numOf("#okX") || 0;
    if (!name) { toast("Podaj nazwę konta"); return; } if (v < 0 || x < 0 || x > v) { toast("Część poza zwolnieniem nie może być większa od całości"); return; }
    const id = d.a || "o" + Date.now().toString(36), a = S.oki[id] || { vals: {} }, old = d.a ? okiNow(d.a) : { v: 0, x: 0 };
    // sama zmiana nazwy nie zapisuje nowej wyceny
    const start = d.a ? a.start : v && !ENRICHED.some(t => t.cat === "oki" && (!okiIds().length || okiAccOf(t) === id)) ? { date: isoDay(new Date()), v: Fin.r2(v), at: Date.now() } : null;
    S.oki[id] = { name, kind, ...(start ? { start } : {}), vals: Math.abs(v - old.v) > .004 || Math.abs(x - old.x) > .004 || d.a && !Object.keys(a.vals).length && v ? { ...a.vals, [isoDay(new Date())]: { v: Fin.r2(v), x: Fin.r2(x), at: Date.now() } } : a.vals }; done("Zapisane");
  },
  okidel: d => { const x = S.oki[d.a]; delete S.oki[d.a]; done(); toast("Konto usunięte z aplikacji", () => { S.oki[d.a] = x; save(); render(); }); },
  okimovesave: () => {
    const amount = numOf("#omAmt"), date = $("#omDate").value, plus = $("#omDir [aria-pressed=true]").dataset.v === "out", acc = $("#omAcc")?.value; if (!(amount > 0) || !date) { toast("Podaj kwotę i datę"); return; }
    const id = addEntry({ amount, plus, cat: "oki", date, pay: "bank", desc: plus ? "Wypłata z OKI" : "Wpłata na OKI", text: "OKI" }); if (acc) S.okiMap[id] = acc; matchMoves(); done("Zapisane");
  },
  okinext: d => { const t = ENRICHED.find(x => x.id === d.a), ids = okiIds(), n = ids[(ids.indexOf(okiAccOf(t)) + 1) % ids.length]; S.okiMap[t.id] = n; save(); render(); },
  bizpaid: d => { const c = bizConf(), was = S.biz; S.biz = { ...S.biz, paid: { ...c.paid, [d.a]: 1 } }; save(); render(); toast("Zaznaczone jako zapłacone", () => { S.biz = was; save(); render(); }); },
  bizsave: () => { const rate = numOf("#bzRate") || 0, zus = numOf("#bzZus") || 0, on = s => !!$(s + " [aria-pressed=true]").dataset.v; if (rate < 0 || rate > 50 || zus < 0) { toast("Sprawdź stawkę i kwotę ZUS"); return; } S.biz = { vat: on("#bzVat"), rate, zus, shift: on("#bzShift"), paid: bizConf().paid || {} }; save(); render(); toast("Zapisane"); },
});
