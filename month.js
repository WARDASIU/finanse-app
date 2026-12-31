/* Budżet z uzasadnieniem: skąd kwota w kategorii, historia i płatności; gotowy „Mój miesiąc”; przychód z etatu i faktury; podział wypłaty.
   Wersja budżetu ma dodatkowo: pay = { uop (na rękę), inv (faktura), rate (% podatku), zus (składka) }, buffer = pieniądze awaryjne na miesiąc, cut = { kategoria: o ile ścięta propozycja } */
const ceil10 = v => Math.ceil(v / 10 - .001) * 10, num1 = v => String(Math.round(v * 10) / 10).replace(".", ",");

/* ---------- przychód ---------- */
const payTax = p => p.inv > 0 ? Fin.r2(p.inv * (p.rate || 0) / 100 + (p.zus || 0)) : 0;
const payNet = p => Math.round((p.uop || 0) + (p.inv || 0) - payTax(p));
function payGuess() {
  const by = {}; for (const t of ENRICHED) if (t.cat === "inc_salary" && t.currency === "PLN" && t.amount > 0 && !t.part) by[monthKey(t.date)] = (by[monthKey(t.date)] || 0) + t.amount;
  const u = Object.keys(by).sort().filter(m => by[m] > 2000).slice(-3).map(m => by[m]), i = hasBiz() ? invoices().slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3).map(t => t.amount) : [], c = hasBiz() ? bizConf() : {};
  return { uop: u.length ? Math.round(Fin.median(u) / 50) * 50 : 0, inv: i.length ? Math.round(Fin.median(i) / 50) * 50 : 0, rate: c.rate || (hasBiz() ? 12 : 0), zus: c.zus || 0 };
}
function payCard(d) {
  const f = (k, n, sub) => `<div class="field"><span>${n}${sub ? `<span class="mini-sub" style="display:block">${sub}</span>` : ""}</span><input class="inp" data-pay="${k}" type="number" inputmode="decimal" min="0" step="any" value="${d.pay[k] || ""}" placeholder="0" aria-label="${n}" style="width:110px"></div>`;
  if (!d.pay) return `<div class="card"><h2>Przychód</h2><div class="field"><span>Na rękę miesięcznie</span><input class="inp" data-bd="income" type="number" inputmode="numeric" min="0" value="${Math.round(d.income) || ""}" placeholder="0" aria-label="Przychód na rękę" style="width:110px"></div>${hasBiz() ? '<button class="btn ghost" data-p="paysplit">Policz z etatu i faktury</button>' : ""}</div>`;
  return `<div class="card"><h2>Przychód</h2>${f("uop", "Etat, na rękę", "podatek jest już pobrany")}${f("inv", "Faktura z firmy")}${f("rate", "Podatek od faktury (%)")}${f("zus", "Składka zdrowotna (zł)")}<div id="payOut">${payOut(d)}</div></div>`;
}
const payOut = d => `${d.pay.inv > 0 ? slim("Z faktury zostaje", money(d.pay.inv - payTax(d.pay))) : ""}${slim("<b>Razem na rękę</b>", `<b>${money(d.income)}</b>`)}`;

/* ---------- skąd kwota ---------- */
// papierosy, których już nie kupujesz: od dnia pierwszego przelewu „Nie palę”, w kwocie tych przelewów
function quitInfo() { return keep("quit", () => { const l = ENRICHED.filter(t => t.cat === "smoke" && t.amount < 0); return l.length ? { from: l[l.length - 1].date, day: Fin.median(l.map(t => -t.amount)) } : null; }); }
const envTx = (env, c, mo) => budList(mo).filter(t => envKey(env, t.cat) === c);
const envSum = l => Fin.r2(Fin.sum(l.map(t => -t.amount)));
// wynik: { v: propozycja, lines: [[opis, kwota]], avg: średnia z historii, months }
function suggest(c, env) {
  const m = budRaw(), months = m && !m.few ? m.months : [], cut = endedIds(), hist = months.map(h => envSum(envTx(env, c, h).filter(t => !cut.has(t.id)))), avg = hist.length ? Math.max(0, Fin.mean(hist)) : 0, need = needOf(c), lines = [];
  if (need) {
    for (const [i, x] of S.needs[c].entries()) lines.push([`${esc(x.n)}<small>${x.per === "w" ? `${num1(x.k)}× w tygodniu, czyli ${num1(perMonth(x))}×` : `${num1(x.k)}×`} po ${x.km ? `${num1(x.km)} km tam i z powrotem (${money(kmCost(x.km))})` : money(x.price)}</small>`, money(needCost(x)), i]);
    if (c === "fuel" && S.car) lines.push([`<small>Liczę ${num1(S.car.use)} l na 100 km i ${price(S.car.price)} zł za litr</small>`, ""]);
    const v = ceil10(need); return { v, lines, avg, months, hist, note: !avg ? "" : avg > v * 1.15 ? `W ostatnich miesiącach szło na to więcej, średnio ${money(avg)}. Reszta to coś spoza tej listy.` : avg < v * .85 ? `W ostatnich miesiącach szło na to mniej, średnio ${money(avg)}.` : `To blisko Twojej średniej, ${money(avg)}.` };
  }
  months.forEach((h, i) => lines.push([cap1(mName(h)), money(hist[i])]));
  if (months.length) lines.push(["Średnia", money(avg)]);
  let v = avg; const q = c === "groceries" && quitInfo();
  if (q && months.length) { const off = Fin.mean(months.map((h, i) => Math.min(hist[i] * .5, q.day * Math.max(0, Math.min(daysIn(h), daysBetween(h + "-01", q.from) - 1))))); if (off >= 5) { v -= off; lines.push([`Bez papierosów<small>nie kupujesz od ${shortDate(q.from)}, było ${money(q.day)} dziennie</small>`, "−" + money(off)]); } }
  return { v: r10(v), lines, avg, months, hist, note: months.length ? "" : "Brakuje historii, więc wpisz kwotę sam." };
}

/* ---------- gotowy „Mój miesiąc” ---------- */
// trasy i gry wpisujemy jako jedyną listę potrzeb tych kategorii: wcześniejsze się nie dodają, tylko są zastępowane
const BALLS = "Piłki"; // stały koszt, nie wyjście na kort
function tripNeeds() {
  const t = S.trip, on = l => l.filter(x => x.k > 0); S.car = { use: t.use, price: t.price };
  S.needs = { ...S.needs, tennis: on([{ n: "Kort", k: t.court, per: "m", price: t.courtP }, { n: "Trening z trenerem", k: t.coach, per: "m", price: t.coachP }, { n: BALLS, k: t.balls > 0 ? 1 : 0, per: "m", price: t.balls || 0 }]),
    fuel: on([{ n: "Dojazd na kort", k: t.court, per: "m", km: t.goKm * 2 }, { n: "Dojazd na trening", k: Math.max(0, t.coach - Math.min(t.join, t.court)), per: "m", km: t.goKm * 2 }, { n: "Wyjazd w weekend", k: t.wk, per: "m", km: t.farKm * 2 }, ...Object.values(S.routes).map(r => ({ n: r.n, k: r.k, per: "m", km: r.km * 2 }))]) };
  for (const c of ["tennis", "fuel"]) if (!hasCat(c) || !S.needs[c].length) delete S.needs[c];
}
function mineNeeds() {
  if (S.trip) return tripNeeds();
  const t = { ...TPL, ...S.tpl };
  S.car = { use: t.use, price: t.price };
  S.needs = { ...S.needs, tennis: [{ n: "Kort", k: TPL.court, per: "m", price: t.courtP }, { n: "Trening z trenerem", k: TPL.coach, per: "m", price: t.coachP }, { n: BALLS, k: 1, per: "m", price: t.balls }],
    fuel: [{ n: "Dojazd na kort", k: TPL.court, per: "m", km: t.goKm * 2 }, { n: "Dojazd na trening", k: TPL.coach, per: "m", km: t.goKm * 2 }, { n: "Wyjazd w weekend", k: 1, per: "w", km: t.farKm * 2 }] };
  for (const c of ["tennis", "fuel"]) if (!hasCat(c)) delete S.needs[c];
}
// yr = { pay, live, buffer }: budżet pod plan roku, na życie idzie dokładnie live
function mineDraft(yr) {
  const d = tplDraft("empty"), m = budRaw(); d.pay = yr?.pay || payGuess(); if (!d.pay.uop && !d.pay.inv) d.pay = null; else d.income = payNet(d.pay);
  if (!d.save) d.save = Math.round(d.income * .4 / 100) * 100; d.buffer ||= 400; d.cut = {}; if (yr) { d.save = Math.max(0, Math.round(d.income - yr.live)); d.buffer = yr.buffer; }
  const keys = m && !m.few ? m.cats.filter(x => x.c !== "unknown" && (x.base >= 20 || needOf(x.c))).map(x => x.c) : Object.keys(S.needs); d.env = Object.fromEntries(keys.map(c => [c, 0]));
  for (const c of keys) d.env[c] = suggest(c, d.env).v;
  for (const c of keys) if (d.env[c] < 10) delete d.env[c];
  d.slack = Math.min(200, r10(m && !m.few && m.cats.find(x => x.c === "unknown")?.base || 100)); trimDraft(d); return d;
}
// ścina po trochu to, z czego da się zejść; rachunków i potrzeb nie rusza
function trimDraft(d) {
  const f = bdFree(d); if (f >= 0) return;
  const l = Object.keys(d.env).map(c => ({ c, can: S.keep[c] || FIXENV.includes(c) ? 0 : Math.max(0, Math.min(d.env[c] - needOf(c), d.env[c] * (FLEXI[c] ?? .4) * 1.6)) })).filter(x => x.can >= 10), k = Math.min(1, -f / Math.max(1, Fin.sum(l.map(x => x.can))));
  d.cut ||= {}; for (const x of l) if (x.can * k >= 1) { const v = Math.max(0, Math.floor((d.env[x.c] - x.can * k) / 5) * 5); d.cut[x.c] = (d.cut[x.c] || 0) + d.env[x.c] - v; d.env[x.c] = v; }
}

/* ---------- ekran kategorii: ile, skąd, wcześniej, płatności ---------- */
function openEnv(c, draft) { ui.env = { c, draft: !!draft, m: null }; const y = scrollY; openPage("env"); ui.backY = { n: (ui.stack || []).length - 1, y }; }
function envView() {
  const E = ui.env || {}, c = E.c, d = E.draft ? ui.bd : null, b = d ? null : budState(), env = d?.env || b?.env; if (!env || !(c === "rare" || CATS[c])) return `${backBtn()}<div class="empty">Nie ma tej kategorii w budżecie.</div>`;
  const has = c in env, x = b?.rows.find(y => y.c === c), limit = x ? x.limit : env[c] || 0, s = suggest(c, env), cutBy = (d ? d.cut : b.cut)?.[c] || 0, cur = calMonth(), months = [...new Set([...allMonths(), cur])].filter(m => m <= cur).sort().slice(-7), base = s.months;
  const sel = E.m || (d && base.length ? "base" : b ? b.mo : cur), list = (sel === "base" ? base : [sel]).flatMap(m => envTx(env, c, m)).sort((p, q) => q.date.localeCompare(p.date)), hist = months.map(m => [m, envSum(envTx(env, c, m))]), top = Math.max(1, limit, ...hist.map(h => h[1])), closed = b && b.mo < cur, rare = c === "rare" ? rareIn(env) : [];
  const shops = Object.values(list.reduce((o, t) => { const k = o[t.mkey] ||= { n: t.merchant, v: 0, k: 0 }; k.v -= t.amount; k.k++; return o; }, {})).sort((p, q) => q.v - p.v), days = b ? Math.max(1, b.len - b.day + 1) : 1, name = sel === "base" ? `${base.length} ${plural(base.length, "miesiąc", "miesiące", "miesięcy")} razem` : mName(sel), step = limit >= 400 ? 50 : 10;
  const amount = (id, attrs) => `<div class="bdrow" style="border:0"><label for="${id}">Kwota na miesiąc</label><button class="stepb" data-p="envstep" data-a="-${step}" aria-label="Mniej">−</button><input class="inp" id="${id}" ${attrs} type="number" inputmode="numeric" min="0" value="${has ? Math.round(env[c]) : ""}"><button class="stepb" data-p="envstep" data-a="${step}" aria-label="Więcej">+</button></div>`;
  return `${backBtn()}<div class="card"><div class="hero-label">${planIco(c)} ${esc(planName(c))}</div>
    ${x ? `<div class="hero-num">${money(x.spent)}</div><p class="tiptext dim" style="margin:2px 0 8px">wydane z ${money(limit)} w ${MON_LOC[+b.mo.slice(5, 7) - 1]}</p><div class="limit" style="cursor:default;border:0;padding:0 0 8px"><span class="track"><i class="${x.state === "over" ? "bad" : ""}" style="width:${Math.min(100, Math.max(0, x.spent / Math.max(1, limit) * 100)).toFixed(1)}%"></i></span></div>
      <p class="tiptext">${x.left < 0 ? `<b class="bad">Ponad limit o ${money(-x.left)}.</b>` : `Zostało <b>${money(x.left)}</b>${b.cal && !x.fixed && x.left > 0 ? `, czyli ${money(x.left / days)} dziennie` : ""}.`}${x.carry ? ` W tym ${money(x.carry)} z poprzedniego miesiąca.` : ""}${x.state === "pace" ? ` Zwykle do końca miesiąca wydajesz tu jeszcze ok. ${money(x.after)}.` : ""}</p>${x.left < 0 && !closed ? `<button class="btn" data-p="cover" data-v="${c}">Skąd to wziąć?</button>` : ""}` : ""}
    ${d ? amount("bd-" + c, `data-bdc="${c}"`) : closed ? "" : `${amount("enAmt", "")}<div class="seg" id="enHow" style="margin:0 0 10px"><button data-p="press" data-v="all" aria-pressed="true">Na stałe</button><button data-p="press" data-v="one" aria-pressed="false">Tylko ${mName(b.mo).split(" ")[0]}</button></div><div class="two"><button class="btn" data-p="envsave" data-v="${c}">Zapisz kwotę</button><button class="btn ghost" data-p="move" data-v="${c}">Przesuń</button></div>`}${has && !closed ? `<button class="btn ghost" data-p="${d ? "bddel" : "envdel"}" data-v="${c}" style="color:var(--red);margin-top:10px">${svg("trash")}Usuń z budżetu</button><p class="mini-sub" style="margin:0">Wpisy${d ? "" : " i wcześniejsze miesiące"} zostają.</p>` : ""}</div>
  <div class="card"><h2>Skąd ta kwota</h2>${s.lines.map(([n, v, i]) => i === undefined ? slim(n, v) : `<button class="payrow need" data-p="need" data-v="${c}" data-a="${i}"><span>${n}</span><span class="num">${v}</span></button>`).join("")}${cutBy ? slim("Ścięte, żeby starczyło na oszczędności", "−" + money(cutBy)) : ""}${s.lines.length ? slim("<b>Propozycja</b>", `<b>${money(Math.max(0, s.v - cutBy))}</b>`) : ""}
    ${s.note ? `<p class="tiptext dim" style="margin-top:8px">${s.note}</p>` : ""}${has && s.lines.length && Math.abs(env[c] - Math.max(0, s.v - cutBy)) >= 5 ? `<p class="tiptext" style="margin-top:8px">Masz ustawione ${money(env[c])}.</p>${closed ? "" : `<button class="btn ghost" data-p="envprop" data-a="${Math.max(0, s.v - cutBy)}">Wstaw propozycję</button>`}` : ""}${rare.length ? `<p class="tiptext dim" style="margin-top:8px">Wspólna pula na: ${rare.map(r => esc(CATS[r].name.toLowerCase())).join(", ")}.</p>` : ""}
    ${budgetTools(null, { c, target: limit, brief: true })}</div>
  <div class="card"><h2>Jak było wcześniej</h2>${hist.slice().reverse().map(([m, v]) => `<button class="limit" data-p="envm" data-v="${m}" aria-pressed="${sel === m}"><span class="n">${cap1(mName(m))}${m === cur ? " <em>w toku</em>" : ""}</span><span class="a">${money(v)}</span><span class="track"><i class="${sel === m || sel === "base" && base.includes(m) ? "" : "dimbar"}" style="width:${Math.max(0, v / top * 100).toFixed(1)}%"></i></span></button>`).join("")}<p class="mini-sub" style="margin-top:8px">Stuknij miesiąc, żeby zobaczyć jego płatności.${base.length ? ` <button class="link" data-p="envm" data-v="base">Pokaż miesiące, z których liczę średnią</button>` : ""}</p></div>
  <div class="card" id="envList"><h2>Gdzie: ${name}</h2>${shops.slice(0, 8).map(k => `<div class="field slim"><span>${esc(k.n)} <span class="mini-sub">${k.k}×</span></span><span class="num">${money(k.v)}</span></div>`).join("") || '<p class="tiptext dim">Brak płatności.</p>'}${shops.length > 8 ? slim(`Pozostałe: ${shops.length - 8}`, money(Fin.sum(shops.slice(8).map(k => k.v)))) : ""}</div>
  ${b && has && !closed ? `<div class="card"><button class="check swrow" data-p="carry" data-v="${c}" role="switch" aria-checked="${!!S.bud.carry[c]}"><span>Niewydane przechodzi na kolejny miesiąc</span><i class="sw"></i></button></div>` : ""}
  <div class="sec-h" style="margin-top:18px"><h2>Płatności</h2><span class="tot">${money(envSum(list))}</span></div>${txList(list)}`;
}
// po zmianie potrzeby kwota w kalkulatorze idzie za nią
function afterNeed(c) {
  if (ui.page !== "env") { save(); render(); S.bud ? openEnv(c) : openPlanCat(c); return; }
  if (ui.env.draft && ui.bd) { ui.bd.env[c] = needOf(c) ? ceil10(needOf(c)) : suggest(c, ui.bd.env).v; delete ui.bd.cut?.[c]; } done();
}

/* ---------- oszczędności i pieniądze awaryjne ---------- */
// ile zebrało się na awarie od startu budżetu: niewykorzystane przechodzi dalej
function bufferPot(to = budNow()) { let s = 0; if (S.bud) for (let m = S.bud.start, i = 0; m <= to && i < 240; m = Fin.shiftMonth(m, 1), i++) s += Fin.budgetAt(S.bud, m)?.buffer || 0; return Fin.r2(s); }
function openAside(k) {
  const b = budState(), sv = k === "save"; if (!b) return;
  openSheet(sv ? "Oszczędności" : "Pieniądze awaryjne", sv ? "Przelewasz zaraz po wypłacie i ich nie ruszasz." : "Na nagłe sprawy. Nie są na wydatki i nie liczą się do oszczędności.", `
    ${sv ? "" : `<p class="tiptext">Od startu budżetu powinno się zebrać <b>${money(bufferPot(b.mo))}</b>. Czego nie użyjesz, przechodzi dalej.</p>`}
    <div class="field"><span>Co miesiąc (zł)</span><input class="inp" id="asdAmt" type="number" inputmode="numeric" min="0" value="${Math.round(Fin.budgetAt({ v: S.bud.v }, b.mo)?.[k] || 0)}" style="width:130px"></div><div style="height:10px"></div>
    <button class="btn" data-p="asidesave" data-v="${k}">Zapisz</button><button class="btn ghost" data-p="move" data-v="" data-a="${k}">${sv ? "Weź coś z oszczędności" : "Coś się stało, użyj"}</button>`);
}

/* ---------- podział wypłaty ---------- */
// ostatnia wypłata: etat i faktura z 5 dni wokół najnowszego dużego wpływu
function lastPay() {
  const l = ENRICHED.filter(t => ["inc_salary", "inc_invoice"].includes(t.cat) && t.currency === "PLN" && t.amount > 0 && !t.part), top = l.filter(t => t.amount > 2000).sort((a, b) => b.date.localeCompare(a.date))[0]; if (!top) return null;
  const part = l.filter(t => t.date >= addDays(top.date, -5) && t.date <= addDays(top.date, 5)), of = c => Fin.r2(Fin.sum(part.filter(t => t.cat === c).map(t => t.amount)));
  return { date: top.date, uop: of("inc_salary"), inv: of("inc_invoice") };
}
// bez ułożonego budżetu dzielimy według propozycji pod cel
function splitBase() {
  if (S.bud) { const b = Fin.budgetAt(S.bud, budNow()); if (b) return { ...b, pay: b.pay || payGuess() }; }
  const m = budRaw(); if (!m || m.few) return null; const d = tplDraft("goal"); return { ...d, free: bdFree(d), pay: payGuess() };
}
function splitNow() {
  const b = splitBase(), p = lastPay(); if (!b) return null; if (ui.sp && ui.sp.for === (p?.date || "")) return { b, p, ...ui.sp };
  // drugi przelew może przyjść później: wtedy bierzemy jego zwykłą kwotę i mówimy o tym
  const miss = !p ? "all" : !p.uop && b.pay.uop ? "uop" : !p.inv && b.pay.inv ? "inv" : ""; ui.sp = { for: p?.date || "", uop: p?.uop || b.pay.uop || (b.pay.inv ? 0 : b.income), inv: p?.inv || b.pay.inv || 0, miss }; return { b, p, ...ui.sp };
}
// w Witamince oszczędności to reszta po tabeli budżetu; cel bierzemy z planu roku, jeśli jest
const splitFix = () => WIT ? [...FIXENV, "rent"] : FIXENV;
function splitFor(uop, inv, b = splitBase()) {
  const pit = inv > 0 ? Fin.r2(inv * (b.pay.rate || 0) / 100) : 0, zus = inv > 0 || hasBiz() ? b.pay.zus || 0 : 0, bills = Fin.sum(splitFix().map(c => b.env[c] || 0)), life = Fin.sum(Object.values(b.env)) - bills + b.slack, aside = Math.max(0, b.buffer || 0);
  const s = Fin.split({ amount: uop + inv, tax: pit + zus, bills, life, reserve: b.reserve + aside, goals: S.goals.map(g => ({ name: g.name, left: Math.max(0, g.amount - (g.saved || 0)) })) }), reserve = Math.min(s.reserve, b.reserve);
  return { ...s, pit: Math.min(pit, s.tax), zus: Fin.r2(s.tax - Math.min(pit, s.tax)), reserve, buffer: Fin.r2(s.reserve - reserve), net: Fin.r2(uop + inv - s.tax), aim: WIT ? S.year ? payMove(S.year) : s.save : b.save };
}
function splitOut(uop, inv) {
  const b = splitBase(), s = splitFor(uop, inv, b), d = s.save - s.aim, box = (t, v, sub, rows = "") => `<div class="dup"><div class="ibx-head"><span class="ibx-name">${t}</span><span class="num" style="font-weight:600">${money(v)}</span></div><p class="tiptext dim">${sub}</p>${rows}</div>`;
  return `${s.tax ? box("Zostaw na koncie firmowym", s.tax, "Tych pieniędzy nie dzielimy, pójdą do urzędu.", slim(`Podatek ${num1(b.pay.rate)}% od faktury`, money(s.pit)) + slim("Składka zdrowotna", money(s.zus))) : ""}
    ${box("Oszczędności", s.save, WIT ? !S.year ? "Tyle zostaje po odjęciu Twojego budżetu." : d >= -25 ? `Plan roku zakłada ${money(s.aim)}, więc się mieści.` : `Plan roku zakłada ${money(s.aim)}. Brakuje ${money(-d)}, bo tyle zabiera budżet.` : Math.abs(d) < 25 ? "Tyle, ile zakłada budżet." : d > 0 ? `Budżet zakłada ${money(s.aim)}. O ${money(d)} więcej, bo wpłynęło więcej albo coś było nierozdzielone.` : `Budżet zakłada ${money(s.aim)}. Tym razem o ${money(-d)} mniej, bo tyle zostaje po rachunkach i życiu.`, s.goals.map(g => slim(`w tym cel: ${esc(g.name)}`, money(g.v))).join(""))}
    ${s.buffer ? box("Pieniądze awaryjne", s.buffer, "Osobno. Na wypadek czegoś nagłego.") : ""}${s.reserve ? box("Opłaty raz w roku", s.reserve, "Po trochu na ubezpieczenia i planowane zakupy.") : ""}
    ${box("Zostaje na koncie", s.bills + s.life, `Na życie to ${money(s.life * 12 / 52)} tygodniowo.`, slim(WIT ? "Czynsz, rachunki, leki" : "Rachunki, abonamenty, zdrowie", money(s.bills)) + slim("Na życie, z luzem", money(s.life)))}
    ${slim(`<b>Razem</b>`, `<b>${money(uop + inv)}</b>`)}`;
}
function splitView() {
  if (WIT && !Fin.sum(Object.values(Fin.budgetAt(S.bud, budNow())?.env || {}))) return `${backBtn()}<div class="card"><h2>Podział wypłaty</h2><p class="tiptext">Najpierw wpisz kwoty w tabeli budżetu, wtedy będzie wiadomo, na co dzielić.</p><button class="btn" data-p="desk" data-v="budget">Otwórz budżet</button></div>`;
  const x = splitNow(); if (!x) return `${backBtn()}<div class="card"><h2>Podział wypłaty</h2><p class="tiptext">Najpierw ułóż budżet, wtedy będzie wiadomo, na co dzielić.</p><button class="btn" data-p="budstart" data-v="mine">Ułóż budżet za mnie</button></div>`;
  const f = (k, n, v, sub) => `<div class="field"><span>${n}<span class="mini-sub" style="display:block">${sub}</span></span><input class="inp" data-sp="${k}" type="number" inputmode="decimal" step="0.01" min="0" value="${v || ""}" placeholder="0" aria-label="${n}" style="width:130px"></div>`, src = k => x.miss === "all" || x.miss === k ? "nie widzę wpływu, biorę zwykłą kwotę" : x.p ? `wpłynęło ok. ${shortDate(x.p.date)}` : "";
  return `${backBtn()}<div class="card"><h2>Co wpłynęło</h2>${f("uop", WIT ? "Wypłata, na rękę" : "Etat, na rękę", x.uop, src("uop"))}${hasBiz() || x.inv ? f("inv", "Faktura z firmy", x.inv, x.inv ? src("inv") : "w tym miesiącu bez faktury") : ""}</div>
  <div class="card"><h2>Podziel to tak</h2><div id="spOut">${splitOut(x.uop, x.inv)}</div>${x.p && S.split !== x.p.date ? `<button class="btn" data-p="splitdone" data-a="${x.p.date}">Zrobione</button>` : ""}${S.bud ? "" : '<button class="btn ghost" data-p="budstart" data-v="mine">Ułóż budżet za mnie</button>'}<p class="note" style="margin-top:8px">Aplikacja tylko liczy. Przelewy robisz w banku.</p></div>`;
}
function splitCard() {
  if (yearOn()) return ""; const p = (S.bud || S.plan) && lastPay(), today = isoDay(new Date()); if (!p || S.split === p.date || p.date < addDays(today, -7) || monthKey(p.date) < (S.bud?.start || S.plan.start)) return "";
  const x = splitNow(); if (!x || WIT && !Fin.sum(Object.values(x.b.env))) return ""; const s = splitFor(x.uop, x.inv, x.b);
  return `<section class="sec"><div class="sec-h"><h2>Podziel wypłatę</h2><span class="tot">${money(x.uop + x.inv)}</span></div><p class="tiptext">Oszczędności <b>${money(s.save)}</b>${s.buffer ? `, awaryjne <b>${money(s.buffer)}</b>` : ""}${s.tax ? `, podatek i składka <b>${money(s.tax)}</b>` : ""}.</p><button class="btn" data-p="page" data-v="split">Pokaż podział</button></section>`;
}

Object.assign(PAGES, { env: envView, split: splitView });
Object.assign(ACT, {
  env: d => openEnv(d.v, d.a === "draft"), envm: d => { const y = scrollY; ui.env.m = d.v; render(true); scrollTo(0, y); },
  envstep: d => { const E = ui.env, el = $(E.draft ? "#bd-" + E.c : "#enAmt"), v = Math.max(0, Math.round((parseFloat(el.value) || 0) + +d.a)); el.value = v; if (E.draft) { ui.bd.env[E.c] = v; delete ui.bd.cut?.[E.c]; } },
  envprop: d => { if (ui.env.draft) { ui.bd.env[ui.env.c] = +d.a; render(true); return; } $("#enAmt").value = d.a; ACT.envsave({ v: ui.env.c }); },
  aside: d => openAside(d.v),
  asidesave: d => { const v = numOf("#asdAmt"); if (!(v >= 0)) { toast("Wpisz kwotę"); return; } const was = S.bud.v; putVersion(budMonth(), { [d.v]: Math.round(v) }); done(); toast("Zapisane od tego miesiąca", () => { S.bud.v = was; save(); render(); }); },
  paysplit: () => { ui.bd.pay = payGuess(); ui.bd.income = payNet(ui.bd.pay); render(true); },
  mine: () => {
    const was = JSON.stringify([S.needs, S.car ?? null, ui.bd ?? null]); mineNeeds(); save(); const from = ui.bd?.from; ui.bd = mineDraft(); if (from) ui.bd.from = from; if (ui.page === "budedit") { render(); scrollTo(0, 0); } else openPage("budedit");
    toast("Gotowe. Stuknij kategorię, żeby zobaczyć, skąd kwota", () => { const [n, c, b] = JSON.parse(was); S.needs = n; S.car = c; ui.bd = b || tplDraft(S.bud ? "edit" : "goal"); save(); render(); });
  },
});
document.addEventListener("input", e => {
  const D = e.target.dataset || {}, v = Math.max(0, parseFloat(String(e.target.value).replace(",", ".")) || 0);
  if (D.sp && ui.sp) { ui.sp[D.sp] = v; ui.sp.miss = ui.sp.miss === D.sp ? "" : ui.sp.miss; $("#spOut").innerHTML = splitOut(ui.sp.uop, ui.sp.inv); }
  else if (D.pay && ui.bd?.pay) { ui.bd.pay[D.pay] = v; ui.bd.income = payNet(ui.bd.pay); $("#payOut").innerHTML = payOut(ui.bd); $("#bdOut").innerHTML = bdOut(ui.bd); }
});
