/* Codzienne pomoce: „Nie palę” (dni, odłożone, brakujące przelewy), terminy (przegląd, OC, lekarz) i porównanie tras z prawdziwymi wydatkami.
   S.dates = { id: { n, d (najbliższy dzień), rep (co ile miesięcy, 0 = raz) } } */

/* ---------- nie palę ---------- */
// codzienny przelew działa, jeśli w ostatnich 10 dniach wyciągu był choć jeden
function smokeInfo() {
  return keep("smokeinfo", () => {
    const l = ENRICHED.filter(t => t.cat === "smoke" && t.amount < 0 && !t.part); if (!l.length) return null;
    const days = new Set(l.map(t => t.date)), all = [...days].sort(), from = all[0], last = all[all.length - 1], day = Fin.median(l.map(t => -t.amount)), file = ENRICHED.find(t => t.src !== "notif" && t.src !== "manual" && !t.virtual)?.date || last, miss = [];
    for (let d = from; d < last && miss.length < 400; d = addDays(d, 1)) if (!days.has(d)) miss.push(d);
    return { from, last, day, sum: Fin.r2(-Fin.sum(l.map(t => t.amount))), miss, on: dayGap(file, last) <= 10 };
  });
}
// ile dziennie idzie samo na oszczędności: wpisane w planie albo rozpoznane z przelewów
const dailyOf = p => p?.daily ?? (smokeInfo()?.on ? smokeInfo().day : 0);
// WHO, „Tobacco: Health benefits of smoking cessation”
const QUIT = [[1, "Tlenek węgla we krwi wraca do normy"], [14, "Krążenie i praca płuc zaczynają się poprawiać"], [30, "Kaszel i zadyszka zaczynają słabnąć"], [365, "Ryzyko choroby wieńcowej spada o ok. połowę"]];
function smokeView() {
  const q = smokeInfo(); if (!q) return `${backBtn()}<div class="card"><h2>Nie palę</h2><p class="tiptext">Gdy w wyciągu będą przelewy z tytułem „za nie palenie”, policzę dni i odłożone pieniądze.</p></div>`;
  const today = isoDay(new Date()), n = dayGap(today, q.from) + 1, next = QUIT.find(([d]) => n < d), one = tripSum(tripNow()).one, late = dayGap(today, q.last);
  return `${backBtn()}<div class="card"><div class="hero-label">Bez papierosów od ${shortDate(q.from)}</div><div class="hero-num">${n} ${plural(n, "dzień", "dni", "dni")}</div>${slim("Odłożone według wyciągu", money(q.sum))}${slim(`W rok, po ${money(q.day)} dziennie`, money(q.day * 365))}
    <p class="tiptext dim" style="margin-top:8px">${WIT ? "" : `Dotychczasowa kwota to ${Math.floor(q.sum / one)} ${plural(Math.floor(q.sum / one), "gra", "gry", "gier")} z dojazdem. `}Dni liczę od pierwszego przelewu.${late > 1 ? ` Wyciąg kończy się na przelewie z ${shortDate(q.last)}.` : ""}</p></div>
  ${q.miss.length ? `<div class="card"><h2>Brakuje przelewu z ${q.miss.length} ${plural(q.miss.length, "dnia", "dni", "dni")}</h2><p class="tiptext">${q.miss.slice(-6).map(shortDate).join(", ")}. Razem ${money(q.miss.length * q.day)}.</p></div>` : `<div class="card"><h2>Komplet przelewów</h2><p class="tiptext dim">Od ${shortDate(q.from)} do ${shortDate(q.last)} nie brakuje żadnego dnia.</p></div>`}
  <div class="card"><h2>Co się dzieje ze zdrowiem</h2>${QUIT.map(([d, t]) => slim(`${t}<small class="mini-sub" style="display:block">${d === 365 ? "po roku" : d === 1 ? "po 12 godzinach" : d === 14 ? "od 2 tygodni" : "od miesiąca"}</small>`, n >= d ? `<b class="good">jest</b>` : next[0] === d ? `za ${d - n} dni` : "")).join("")}<p class="mini-sub" style="margin-top:8px">Według Światowej Organizacji Zdrowia. To ogólne dane, nie Twoje badania.</p></div>`;
}

/* ---------- terminy ---------- */
const DATEIDEAS = [["Przegląd auta", 12], ["Ubezpieczenie auta", 12], ["Wymiana oleju", 12], ["Dentysta", 6], ["Badania krwi", 12]];
const REPS = [[0, "Raz"], [1, "Co miesiąc"], [6, "Co pół roku"], [12, "Co rok"]];
const dateList = () => Object.entries(S.dates).sort((a, b) => a[1].d.localeCompare(b[1].d));
function datesView() {
  const l = dateList(), today = isoDay(new Date()), used = new Set(l.map(([, x]) => x.n));
  return `${backBtn()}<div class="card"><h2>Terminy</h2><p class="tiptext dim">Rzeczy, o których łatwo zapomnieć. Telefon przypomni 14 dni i dzień wcześniej${S.remind?.on ? "" : ", gdy włączysz przypomnienia w Ustawieniach"}.</p>
    ${l.map(([id, x]) => `<div class="dup"><div class="ibx-head"><span class="ibx-name">${esc(x.n)}</span><span class="num ${x.d < today ? "bad" : ""}" style="font-weight:600">${shortDate(x.d)} ${x.d.slice(0, 4)}</span></div><p class="tiptext dim">${x.d < today ? "Termin minął." : x.d === today ? "Dzisiaj." : `Za ${dayGap(x.d, today)} ${plural(dayGap(x.d, today), "dzień", "dni", "dni")}.`} ${x.rep ? REPS.find(r => r[0] === x.rep)?.[1] || "" : ""}</p><div class="two"><button class="btn ghost" data-p="datedone" data-a="${esc(id)}">Zrobione</button><button class="btn ghost" data-p="dateedit" data-a="${esc(id)}">Zmień</button></div></div>`).join("")}
    <button class="btn" data-p="dateedit" data-a="" style="margin-top:12px">${svg("plus")}Dodaj termin</button></div>
  ${DATEIDEAS.some(([n]) => !used.has(n)) ? `<div class="card"><h2>Częste terminy</h2><div class="chips-wrap" style="margin:0">${DATEIDEAS.map(([n], i) => used.has(n) ? "" : `<button class="choice" data-p="dateedit" data-a="" data-v="${i}">${svg("plus")}${n}</button>`).join("")}</div></div>` : ""}`;
}
function openDate(id, idea) {
  const t = DATEIDEAS[idea], x = S.dates[id] || { n: t?.[0] || "", d: "", rep: t?.[1] || 0 };
  openSheet(id ? "Zmień termin" : "Dodaj termin", "", `<div class="field"><span>Co</span><input class="inp" id="dtN" maxlength="40" value="${esc(x.n)}" placeholder="np. przegląd auta" style="width:62%"></div><div class="field"><span>Kiedy</span><input class="inp" id="dtD" type="date" value="${esc(x.d)}"></div>
    <div class="seg" id="dtR" style="margin:10px 0">${REPS.map(([v, n]) => `<button data-p="press" data-v="${v}" aria-pressed="${x.rep === v}">${n}</button>`).join("")}</div><button class="btn" data-p="datesave" data-a="${esc(id)}">Zapisz</button>${id ? `<button class="btn ghost" data-p="datedel" data-a="${esc(id)}" style="color:var(--red)">Usuń</button>` : ""}`);
}
function dateAsk() {
  const today = isoDay(new Date()), x = dateList().find(([, x]) => x.d <= addDays(today, 7)); if (!x) return "";
  return `<button class="banner" data-p="page" data-v="dates"><span class="q">${svg("bell")}</span><span>${esc(x[1].n)}: ${x[1].d < today ? "termin minął" : nearDay(x[1].d).toLowerCase()}</span>${svg("chevR")}</button>`;
}
function dateReminders() {
  const today = isoDay(new Date()), out = [];
  for (const [id, x] of dateList()) for (const k of [14, 1]) { const d = addDays(x.d, -k); if (d >= today) out.push({ id: `date|${id}|${x.d}|${k}`, at: dayMs(d), title: `${x.n}: ${k === 1 ? "jutro" : "za 2 tygodnie"}`, text: `Termin: ${shortDate(x.d)}.` }); }
  return out;
}

/* ---------- plan tras a prawdziwe wydatki ---------- */
function realTrips() {
  return keep("realtrips", () => {
    const mo = monthKey(isoDay(new Date())), end = ENRICHED[0]?.date || "", ms = allMonths().filter(m => m < mo && m < monthKey(end)).sort().slice(-3); if (ms.length < 2) return null;
    const of = c => ENRICHED.filter(t => t.cat === c && t.currency === "PLN" && ms.includes(monthKey(t.date))), ten = of("tennis"), pay = ten.filter(t => t.amount < 0).map(t => -t.amount), avg = l => Math.max(0, -Fin.sum(l.map(t => t.amount)) / ms.length);
    return { ms, tennis: avg(ten), fuel: avg(of("fuel")), n: pay.length, med: pay.length ? Fin.median(pay) : 0 };
  });
}
const realOut = t => {
  const r = realTrips(); if (!r) return ""; const s = tripSum(t), gap = r.fuel - s.drive - s.far - s.more;
  return `<h2>Plan a rzeczywistość</h2><p class="tiptext dim">Średnio z ${r.ms.length} ostatnich pełnych miesięcy.</p>${slim("Tenis, plan", money(s.play))}${slim("Tenis, naprawdę", money(r.tennis))}${slim("Paliwo na te trasy, plan", money(s.drive + s.far + s.more))}${slim("Całe paliwo, naprawdę", money(r.fuel))}
    <p class="tiptext" style="margin-top:8px">${gap > 60 ? `<b>${money(gap)} miesięcznie na paliwo</b> idzie poza te trasy, czyli ok. ${Math.round(gap / Math.max(.01, Fin.tripCost(1, 1, t.use, t.price)) / 10) * 10} km. Jeśli tyle nie jeździsz, spalanie jest większe, niż wpisałeś.` : gap < -60 ? "Na paliwo idzie mniej, niż wynika z planu." : "Paliwo zgadza się z trasami."}${r.n && r.med > t.courtP * 1.3 ? ` Typowa płatność za tenis to ${money(r.med)}, a w planie gra kosztuje ${money(t.courtP)}. Jeśli ktoś oddaje Ci połowę, dopisuj te zwroty.` : ""}</p>`;
};

/* ---------- jak dojść do celu ---------- */
function gapCard(s) {
  const p = s.p, more = Math.max(0, p.n - s.inv), miss = p.goal - yearEnd(s, more), v = yInv(p); if (miss <= 0 || !s.months) return "";
  const k = v > 0 ? Math.ceil(miss / v) : 0, live = p.live - miss / s.months, half = Math.max(1, Math.floor(k / 2)), mix = p.live - Math.max(0, miss - half * v) / s.months;
  return `<div class="card"><h2>Jak dojść do celu</h2><p class="tiptext">Według planu brakuje <b>${money(miss)}</b>. Wystarczy jedno z tych:</p>${k ? slim(`${k} ${plural(k, "faktura", "faktury", "faktur")} więcej`, `razem ${p.n + k}`) : ""}${live > p.live * .5 ? slim("Tańsze życie", `${money(live)} mies.`) : ""}${slim("Dodatkowy zarobek na rękę", `${money(miss / s.months)} mies.`)}${k > 1 ? slim(`Po trochu: ${half} ${plural(half, "faktura", "faktury", "faktur")} więcej i życie za`, `${money(mix)} mies.`) : ""}</div>`;
}

Object.assign(PAGES, { smoke: smokeView, dates: datesView });
Object.assign(ACT, {
  dateedit: d => openDate(d.a, d.v),
  datesave: d => { const n = $("#dtN").value.trim(), day = $("#dtD").value, rep = +($("#dtR [aria-pressed=true]")?.dataset.v || 0); if (!n || !day) { toast("Podaj nazwę i dzień"); return; } S.dates[d.a || "d" + Date.now().toString(36)] = { n, d: day, rep }; done("Termin zapisany"); },
  datedel: d => { const x = S.dates[d.a]; delete S.dates[d.a]; done(); toast("Termin usunięty", () => { S.dates[d.a] = x; save(); render(); }); },
  datedone: d => { const x = S.dates[d.a], today = isoDay(new Date()); if (x.rep) { let n = x.d, i = 0; do n = addMonths(n, x.rep, +x.d.slice(8, 10)); while (n <= today && ++i < 400); S.dates[d.a] = { ...x, d: n }; } else delete S.dates[d.a]; save(); render(); toast(x.rep ? `Następny: ${shortDate(S.dates[d.a].d)} ${S.dates[d.a].d.slice(0, 4)}` : "Zrobione", () => { S.dates[d.a] = x; save(); render(); }); },
  held: d => { const t = S.held[d.a]; if (!t) return; delete S.held[d.a]; if (d.v) S.txns[t.id] = t; save(); render(); toast(d.v ? "Dodane do wydatków" : "Pominięte", () => { delete S.txns[t.id]; S.held[t.id] = t; save(); render(); }); },
  srcmain: d => { S.srcMain = d.v; save(); render(); },
});

/* ---------- trasy jednym kliknięciem ----------
   S.routes = { id: { n, km (w jedną stronę), k (ile razy w miesiącu) } }: własne. Tenis i weekend biorą km i liczbę z S.trip, nazwę z S.routeN.
   S.drives = { id: { r, n, km, d } }: przejazdy; nazwa i km zapisane na stałe, więc zmiana trasy nie przepisuje historii */
function routeList() {
  const t = tripNow(); return [...(WIT ? [] : [["t", { n: S.routeN.t || "Tenis", km: t.goKm, k: t.court + Math.max(0, t.coach - Math.min(t.join || 0, t.court)) }], ["w", { n: S.routeN.w || "Weekend", km: t.farKm, k: t.wk }]]), ...Object.entries(S.routes)];
}
const legCost = km => { const t = tripNow(); return Fin.tripCost(1, km * 2, t.use, t.price); };
const drivesIn = m => Object.entries(S.drives).filter(([, x]) => monthKey(x.d) === m).sort((a, b) => b[1].d.localeCompare(a[1].d));
const fuelIn = m => Math.max(0, -Fin.sum(ENRICHED.filter(t => t.cat === "fuel" && t.currency === "PLN" && monthKey(t.date) === m).map(t => t.amount)));
function drivesView() {
  const mo = calMonth(), l = drivesIn(mo), rs = routeList(), km = Fin.sum(l.map(([, x]) => x.km * 2)), cost = Fin.sum(l.map(([, x]) => legCost(x.km))), left = rs.map(([id, r]) => [r, Math.max(0, r.k - l.filter(([, x]) => x.r === id).length)]).filter(x => x[1] > 0), rest = Fin.sum(left.map(([r, n]) => n * legCost(r.km))), fuel = fuelIn(mo);
  const pm = Fin.shiftMonth(mo, -1), pkm = Fin.sum(drivesIn(pm).map(([, x]) => x.km * 2)), pf = fuelIn(pm), t = tripNow(), use = pkm >= 300 && pf > 0 ? pf / t.price / pkm * 100 : 0;
  return `${backBtn()}<div class="card"><div class="hero-label">Trasy w ${MON_LOC[+mo.slice(5, 7) - 1]}</div><div class="hero-num">${fmtNum(km)} km</div>${slim("Paliwo na te trasy", money(cost))}${hasCat("fuel") ? slim("Tankowania w tym miesiącu", money(fuel)) : ""}${left.length ? slim(`Zostało w planie<small class="mini-sub" style="display:block">${left.map(([r, n]) => `${esc(r.n)} ${n}×`).join(", ")}</small>`, money(rest)) : ""}</div>
  <div class="card"><h2>Dodaj przejazd</h2><p class="mini-sub">Jedno stuknięcie to trasa tam i z powrotem, dzisiaj.</p>${rs.map(([id, r]) => `<div class="field slim"><button class="choice" data-p="drive" data-a="${esc(id)}" style="margin:0">${svg("plus")}${esc(r.n)}</button><span class="num">${fmtNum(r.km * 2)} km · ${money(legCost(r.km))} <button class="xs" data-p="route" data-a="${esc(id)}" aria-label="Zmień trasę ${esc(r.n)}">${svg("pencil")}</button></span></div>`).join("")}<button class="btn ghost" data-p="route" data-a="" style="margin-top:10px">${svg("plus")}Nowa trasa</button></div>
  ${WIT ? `<div class="card"><h2>Auto</h2><div class="field"><span>Spalanie (l/100 km)</span><input class="inp" id="caU" type="number" inputmode="decimal" step="any" min="0" value="${t.use}" style="width:110px"></div><div class="field"><span>Cena litra (zł)</span><input class="inp" id="caP" type="number" inputmode="decimal" step="any" min="0" value="${t.price}" style="width:110px"></div><div style="height:10px"></div><button class="btn ghost" data-p="carput">Zapisz</button></div>` : ""}
  ${l.length ? `<div class="card"><h2>Przejazdy</h2>${l.map(([id, x]) => `<button class="payrow" data-p="drivesheet" data-a="${esc(id)}"><span>${esc(x.n)}, ${shortDate(x.d)}</span><span class="num">${fmtNum(x.km * 2)} km</span></button>`).join("")}</div>` : ""}
  ${use ? `<div class="card"><h2>${cap1(mName(pm))}</h2><p class="tiptext">Zatankowałeś za ${money(pf)}, a zapisane trasy to ${fmtNum(pkm)} km. Wychodzi <b>${num1(use)} l na 100 km</b>, w planie jest ${num1(t.use)}.${use > t.use * 1.2 ? " Albo auto pali więcej, albo brakuje tras." : ""}</p></div>` : ""}`;
}
function openRoute(id) {
  const r = routeList().find(x => x[0] === id)?.[1] || { n: "", km: "", k: "" }, own = !id || !!S.routes[id];
  openSheet(id ? "Zmień trasę" : "Nowa trasa", "", `<div class="field"><span>Nazwa</span><input class="inp" id="roN" maxlength="30" value="${esc(r.n)}" placeholder="np. rodzice" style="width:62%"></div><div class="field"><span>Km w jedną stronę</span><input class="inp" id="roK" type="number" inputmode="decimal" step="any" min="0" value="${r.km}" style="width:110px"></div>
    ${own ? `<div class="field"><span>Ile razy w miesiącu<span class="mini-sub" style="display:block">0, jeśli tylko czasem</span></span><input class="inp" id="roP" type="number" inputmode="numeric" min="0" value="${r.k}" placeholder="0" style="width:110px"></div>` : '<p class="tiptext dim">Ile razy w miesiącu ustawiasz w „Tenis i trasy”.</p>'}<div style="height:10px"></div><button class="btn" data-p="routesave" data-a="${esc(id)}">Zapisz</button>${id && own ? `<button class="btn ghost" data-p="routedel" data-a="${esc(id)}" style="color:var(--red)">Usuń trasę</button>` : ""}`);
}
// trasy z okienka „plus”
const driveChips = () => WIT && !routeList().length ? "" : `<p class="mini-sub" style="margin:0 0 6px">Przejazd dzisiaj, jednym stuknięciem</p><div class="chips-wrap" id="qaDrive">${routeList().map(([id, r]) => `<button class="choice" data-p="drive" data-a="${esc(id)}">${svg("car")}${esc(r.n)}</button>`).join("")}<button class="choice" data-p="route" data-a="">${svg("plus")}Nowa trasa</button></div>`;

/* ---------- tenis: ktoś oddaje swoją część ---------- */
function tennisAsk() {
  const from = addDays(isoDay(new Date()), -10), t = ENRICHED.find(t => t.cat === "tennis" && t.amount < 0 && t.src !== "manual" && !t.part && t.date >= from && -t.amount > tripNow().courtP * 1.2 && !S.asked[t.id] && !S.owed[t.id]);
  return t ? `<button class="banner" data-p="tenask" data-a="${esc(t.id)}"><span class="q">${svg("tennis")}</span><span>Tenis <b class="num">${money(-t.amount)}</b>, ${shortDate(t.date)}. Ktoś Ci oddaje?</span>${svg("chevR")}</button>` : "";
}
function openTennisAsk(id) {
  const t = ENRICHED.find(x => x.id === id); if (!t) return;
  openSheet(`Tenis za ${money(-t.amount)}`, "Zwrot zmniejszy wydatki na tenis.", `<div class="field"><span>Ile oddaje (zł)</span><input class="inp" id="teA" type="number" inputmode="decimal" step="0.01" min="0" value="${Math.round(-t.amount / 2)}" style="width:130px"></div><div style="height:10px"></div>
    <button class="btn" data-p="tenput" data-a="${esc(id)}" data-v="cash">Oddał gotówką</button><button class="btn ghost" data-p="tenput" data-a="${esc(id)}" data-v="later">Odda później</button><button class="btn ghost" data-p="tenput" data-a="${esc(id)}" data-v="self">Zapłaciłem tylko za siebie</button>`);
}
// zwrot w gotówce: dokłada do portfela i zmniejsza kategorię, z której poszła płatność
function cashBack(id, a) { const t = ENRICHED.find(x => x.id === id); return addEntry({ amount: a, plus: true, cat: t && SPENDS.has(t.cat) ? t.cat : "inc_other", date: isoDay(new Date()), pay: "cash", desc: `Zwrot: ${t?.merchant || "wydatek"}`, text: "" }); }
const cashUndo = (m, f) => () => { delete S.txns[m]; delete S.txCat[m]; f(); save(); render(); };

/* ---------- kategoria dla nazw z powiadomień ----------
   ING skraca albo gubi nazwę sklepu. Szukamy słowa z powiadomienia w sklepach, które mają już kategorię;
   gdy wszystkie wskazują to samo, wpis dostaje ją sam. Płatności bez nazwy mają tylko podpowiedź z takiej samej kwoty. */
const HINTNOISE = /^(MOJE|BANK|SLASKI|PLATNOSC\w*|KARTA|KARTY|KARTĄ|BLIK|ZAPLACON\w*|TRANSAKCJ\w*|KWOTA|KWOCIE|SKLEP\w*|MARKET|POLSKA|SPOLKA|KONTO|KONTA|SALDO|DOSTEPNE|SRODKI|TWOJE|TWOJA|INTERNETOW\w*|WWW|HTTPS?|PRZELEW\w*|TELEFON|WYKONAN\w*|OBCIAZENIE|RACHUNEK|RACHUNKU|ZOSTALA|ZOSTALO|DNIA|FIRMA|FIRMOW\w*|DEBETOWA|VISA|MASTERCARD|USLUGI|HANDEL|OGRANICZONA)$/;
const hintWords = s => [...new Set(norm(s).split(/[^A-Z0-9]+/).filter(w => w.length >= 5 && !/\d/.test(w) && !HINTNOISE.test(w)))];
function hintNotifs(base) {
  const todo = base.filter(t => t.src === "notif" && t.cat === "unknown" && t.amount < 0 && t.merchant !== "—"); if (!todo.length) return;
  const seen = new Set(), idx = new Map();
  for (const t of base) { if (t.amount >= 0 || t.cat === "unknown" || !SPENDS.has(t.cat) || t.person || seen.has(t.mkey + "|" + t.cat)) continue; seen.add(t.mkey + "|" + t.cat); for (const w of hintWords(t.mkey.replace(/^RECZNIE /, ""))) { const s = idx.get(w); if (!s) idx.set(w, new Set([t.cat])); else s.add(t.cat); } }
  for (const t of todo) { const c = new Set(); for (const w of hintWords(t.contractor)) { const s = idx.get(w); if (s) for (const x of s) c.add(x); } if (c.size === 1) { t.cat = [...c][0]; t.guess = 1; } }
}
// ta sama kwota wcześniej co najmniej 2 razy i zawsze w jednej kategorii
function amountHint(t) { const c = {}; for (const x of ENRICHED) if (x.id !== t.id && x.amount < 0 && x.cat !== "unknown" && SPENDS.has(x.cat) && Math.abs(x.amount - t.amount) < .005) c[x.cat] = (c[x.cat] || 0) + 1; const k = Object.keys(c); return k.length === 1 && c[k[0]] > 1 ? k[0] : null; }

Object.assign(PAGES, { drives: drivesView });
Object.assign(ACT, {
  drive: d => { const r = routeList().find(x => x[0] === d.a)?.[1]; if (!r) return; if (!(r.km > 0)) { openRoute(d.a); return; } const id = "k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); S.drives[id] = { r: d.a, n: r.n, km: r.km, d: isoDay(new Date()) }; done(); toast(`${r.n}: ${fmtNum(r.km * 2)} km, ok. ${money(legCost(r.km))} paliwa`, () => { delete S.drives[id]; save(); render(); }); },
  drivesheet: d => { const x = S.drives[d.a]; if (x) openSheet(esc(x.n), "", `<div class="field"><span>Dzień</span><input class="inp" id="drD" type="date" value="${esc(x.d)}"></div><div class="field"><span>Km w jedną stronę</span><input class="inp" id="drK" type="number" inputmode="decimal" step="any" min="0" value="${x.km}" style="width:110px"></div><div style="height:10px"></div><button class="btn" data-p="drivesave" data-a="${esc(d.a)}">Zapisz</button><button class="btn ghost" data-p="drivedel" data-a="${esc(d.a)}" style="color:var(--red)">Usuń przejazd</button>`); },
  drivesave: d => { const day = $("#drD").value, km = numOf("#drK"); if (!day || !(km > 0)) { toast("Podaj dzień i kilometry"); return; } S.drives[d.a] = { ...S.drives[d.a], d: day, km }; done("Zapisane"); },
  drivedel: d => { const x = S.drives[d.a]; delete S.drives[d.a]; done(); toast("Usunięte", () => { S.drives[d.a] = x; save(); render(); }); },
  route: d => openRoute(d.a),
  routesave: d => {
    const n = $("#roN").value.trim(), km = numOf("#roK"); if (!n || !(km > 0)) { toast("Podaj nazwę i kilometry"); return; }
    if (d.a === "t" || d.a === "w") { S.routeN[d.a] = n; const k = d.a === "t" ? "goKm" : "farKm"; if (tripNow()[k] !== km) S.trip = { ...tripNow(), [k]: km }; } else S.routes[d.a || "r" + Date.now().toString(36)] = { n, km, k: Math.round(numOf("#roP") || 0) };
    ui.trip = null; if (S.trip) tripNeeds(); done("Trasa zapisana");
  },
  routedel: d => { const x = S.routes[d.a]; delete S.routes[d.a]; if (S.trip) tripNeeds(); done(); toast("Trasa usunięta, przejazdy zostają", () => { S.routes[d.a] = x; if (S.trip) tripNeeds(); save(); render(); }); },
  tenask: d => openTennisAsk(d.a),
  tenput: d => {
    const a = numOf("#teA"), id = d.a, back = () => { delete S.asked[id]; delete S.owed[id]; }; if (d.v !== "self" && !(a > 0)) { toast("Wpisz kwotę"); return; }
    S.asked[id] = 1; if (d.v === "later") S.owed[id] = Fin.r2(a); const m = d.v === "cash" ? cashBack(id, a) : null; done(); toast(d.v === "self" ? "Zapisane" : d.v === "later" ? "Dopisane do odzyskania, w planie roku" : `${money(a)} w portfelu`, cashUndo(m, back));
  },
  owecash: d => { const a = S.owed[d.a], m = cashBack(d.a, a); delete S.owed[d.a]; done(); toast(`${money(a)} w portfelu`, cashUndo(m, () => { S.owed[d.a] = a; })); },
});
