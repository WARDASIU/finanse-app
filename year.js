/* Plan roku: ile naprawdę odłożone, opłacone faktury, ile teraz przelać; trasy i tenis; lista „poczekaj 7 dni”; „na co?” przy bankomacie; co ktoś ma oddać.
   Odłożone = wpłaty na oszczędności, OKI i inwestycje od 1 stycznia, plus odsetki, minus to, co wróciło. Bieżące konto i konto oszczędnościowe firmy (podatek) się nie liczą.
   S.year = { y, goal, uop (etat na rękę), inv (faktura), rate (% podatku), zus (składka miesięcznie), n (ile faktur w roku), live (życie miesięcznie), promo (koniec promocji konta), log: [{ id, d, a }] }
   log = ruchy dopisane ręcznie; gdy ten sam przelew pojawi się w historii banku, liczy się tylko bankowy.
   S.trip = { court, courtP, coach, coachP, join, goKm, wk, farKm, use, price }; S.wait = { id: { n, a, at, due, st } }; S.owed = { id wpisu: kwota }; S.asked = { id wypłaty: 1 } */
const dayMs = (iso, h = 9) => new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10), h).getTime();
const yBase = (p, live = p.live) => (p.uop || 0) - (p.zus || 0) - (live || 0), yInv = p => Fin.r2((p.inv || 0) * (1 - (p.rate || 0) / 100));
const payMove = p => Math.max(0, Math.round(yBase(p) - dailyOf(p) * 30)); // ile przelać ręcznie po wypłacie
const yearOn = () => !!S.year && isoDay(new Date()).slice(0, 4) === String(S.year.y);
const yCheck = p => ["03-31", "06-30", "09-30", "12-31"].map((d, i) => ({ d: `${p.y}-${d}`, v: Math.round(p.goal * (i + 1) / 4) }));

/* ---------- ile odłożone ---------- */
const saveAcc = name => /OSZCZ|SAVER|LOKAT/.test(norm(name)) && accType(name) === "personal";
function savedMoves(from, to) {
  const acc = {}, isSave = n => acc[n] ??= saveAcc(n), nums = new Map(Object.entries(S.accounts).map(([n, a]) => [a.number, n])), own = ownNumbers(), sv = [], rest = [];
  for (const t of ENRICHED) {
    if (t.virtual || t.part || t.currency !== "PLN" || t.date < from || t.date > to) continue;
    if (isSave(t.account)) { sv.push({ d: t.date, a: t.amount }); continue; }
    if (t.cat === "oki" || t.cat === "invest") { sv.push({ d: t.date, a: -t.amount }); continue; }
    // na konto spoza aplikacji albo na własne oszczędnościowe, którego wyciągu w tym pliku nie było
    if ((t.cat === "transfer" || t.cat === "smoke") && t.cpAccount && (!own.has(t.cpAccount) || isSave(nums.get(t.cpAccount)))) rest.push({ d: t.date, a: -t.amount, own: own.has(t.cpAccount) });
  }
  const pair = sv.map(x => ({ ...x })); // druga strona tego samego przelewu nie liczy się drugi raz
  for (const x of rest) { const i = x.own ? pair.findIndex(y => Math.abs(y.a - x.a) < .005 && Math.abs(dayGap(y.d, x.d)) <= 2) : -1; if (i < 0) sv.push({ d: x.d, a: x.a }); else pair.splice(i, 1); }
  return sv;
}
const dayGap = (a, b) => Math.round((Date.parse(a + "T12:00:00Z") - Date.parse(b + "T12:00:00Z")) / 864e5);
function yearStat() {
  return keep("year", () => {
    const p = S.year; if (!p) return null;
    const from = `${p.y}-01-01`, to = `${p.y}-12-31`, today = isoDay(new Date()), moves = savedMoves(from, to), free = moves.filter(x => x.a !== 0).map(x => ({ ...x })), own = [];
    for (const x of p.log || []) { if (x.d < from || x.d > to) continue; const i = free.findIndex(y => Math.abs(y.a - x.a) < .005 && dayGap(y.d, x.d) >= -3 && dayGap(y.d, x.d) <= 6); if (i >= 0) free.splice(i, 1); else own.push({ d: x.d, a: x.a, id: x.id }); }
    const all = [...moves, ...own].sort((a, b) => a.d.localeCompare(b.d)), r = f => Fin.r2(Fin.sum(all.filter(f).map(x => x.a))), at = d => r(x => x.d <= d);
    // wpływy: miesiąc z wypłatą liczy się od pierwszego dużego przelewu, faktura każda osobno
    const inYear = ENRICHED.filter(t => t.currency === "PLN" && t.amount > 0 && !t.part && !t.virtual && t.date >= from && t.date <= to), sal = {};
    for (const t of inYear) if (t.cat === "inc_salary") { const m = sal[monthKey(t.date)] ||= { sum: 0, d: "", top: 0 }; m.sum += t.amount; if (t.amount > m.top) { m.top = t.amount; m.d = t.date; } }
    const pays = Object.values(sal).filter(x => x.sum >= (p.uop || 0) * .5 && x.sum > 0).map(x => ({ k: "uop", d: x.d, a: Math.max(0, Math.max(p.uop || 0, x.sum) - (p.zus || 0) - (p.live || 0)) }));
    const invs = inYear.filter(t => t.cat === "inc_invoice").map(t => ({ k: "inv", d: t.date, a: Fin.r2(t.amount * (1 - (p.rate || 0) / 100)) }));
    // każdy wpływ czeka na swój przelew najwyżej 31 dni; zaległości z gorszego miesiąca nie przechodzą dalej
    const put = all.filter(x => x.a > 0).map(x => ({ ...x })), ev = [...pays, ...invs].sort((a, b) => a.d.localeCompare(b.d)); let due = 0, auto = 0; const parts = [], daily = dailyOf(p), sm = smokeInfo();
    for (const e of ev) {
      const next = e.k === "uop" ? ev.find(x => x.k === "uop" && x.d > e.d) : null, end = next ? addDays(next.d, -4) : addDays(e.d, 31); let left = e.a;
      for (const x of put) { if (left <= 0) break; if (x.a <= 0 || x.d < addDays(e.d, -3) || x.d > end) continue; const v = Math.min(x.a, left); x.a -= v; left -= v; }
      if (left >= 20 && today <= end) {
        // codzienny przelew dołoży resztę sam: od ostatniego widocznego dnia do następnej wypłaty
        const last = sm && sm.last >= e.d ? sm.last : addDays(e.d, -1), a = e.k === "uop" && daily ? Math.min(left, daily * Math.max(0, Math.min(31, dayGap(addDays(e.d, 29), last)))) : 0;
        due += left; auto += a; if (left - a >= 20) parts.push({ ...e, left: Fin.r2(left - a) });
      }
    }
    let got = 0, out = 0; for (const t of ENRICHED) { if (t.currency !== "PLN" || t.date < from || t.date > to) continue; if (isSpend(t)) out -= t.amount; else if (CATS[t.cat]?.income) got += t.amount; }
    const mo = monthKey(today), months = 12 - pays.length;
    return { p, from, today, on: today >= from && today <= to, before: today < from, saved: r(() => true), put: r(x => x.a > 0), back: -r(x => x.a < 0), backNow: -r(x => x.a < 0 && monthKey(x.d) === mo), own, at, inv: invs.length, months, due: Fin.r2(due), now: Fin.r2(Fin.sum(parts.map(x => x.left))), auto: Fin.r2(auto), daily, parts, left: Fin.r2(got - out - bizReserve()), any: got > 0 };
  });
}
// wynik roku przy danej liczbie kolejnych faktur i kosztach życia
const yearEnd = (s, more, live = s.p.live) => Math.round(s.saved + s.due + s.months * yBase(s.p, live) + more * yInv(s.p));
// bez faktur w planie (np. sam etat) nie pokazujemy niczego o fakturach
const invOn = s => s.p.inv > 0 || s.p.n > 0 || s.inv > 0;
const invWord = n => plural(n, "faktura", "faktury", "faktur");

/* ---------- ekran ---------- */
const barRow = (n, a, w, cl = "") => `<div class="limit" style="cursor:default"><span class="n">${n}</span><span class="a">${a}</span><span class="track"><i class="${cl}" style="width:${Math.min(100, Math.max(0, w)).toFixed(1)}%"></i></span></div>`;
function dueCard(s) {
  if (!s.on) return "";
  if (!s.now) return !s.any ? "" : `<div class="card"><h2>Teraz nic nie musisz przelewać</h2><p class="tiptext dim">${s.auto ? `Resztę, ok. ${money(s.auto)}, dołożą codzienne przelewy po ${money(s.daily)}. ` : ""}Po wypłacie${invOn(s) ? " albo fakturze" : ""} pokażę tu gotową kwotę.</p></div>`;
  return `<div class="card"><div class="hero-label">Przelej teraz na oszczędności</div><div class="hero-num">${money(s.now)}</div>${s.parts.map(x => slim(`${x.k === "uop" ? "Z wypłaty" : "Z faktury"}, ${shortDate(x.d)}`, money(x.left))).join("")}
    <button class="btn" data-p="yearput" data-a="${Math.round(s.now)}" style="margin-top:12px">Przelew zrobiony</button>${WIT ? "" : '<button class="btn ghost" data-p="page" data-v="split">Pokaż cały podział</button>'}${s.auto ? `<p class="tiptext dim">Do tego ok. ${money(s.auto)} dołożą do następnej wypłaty codzienne przelewy po ${money(s.daily)}.</p>` : ""}<p class="note" style="margin-top:8px">Przelew robisz w banku. Kwota zniknie też sama, gdy przelew będzie w wyciągu.</p></div>`;
}
function yearView() {
  const s = yearStat();
  if (!s) return `${backBtn()}<div class="card"><h2>Plan roku</h2><p class="tiptext">Podaj cel, zarobki i ile chcesz wydawać na życie. Zobaczysz, ile z tego wychodzi, ile przelać po każdej wypłacie i czy jesteś na dobrej drodze.</p><button class="btn" data-p="yearedit">Ułóż plan roku</button></div>`;
  const p = s.p, more = Math.max(0, p.n - s.inv), full = yearEnd(s, more), none = yearEnd(s, 0), half = Math.round(more / 2), w = ui.yr ||= { n: more, live: p.live }, wait = waitOpen(), owed = Object.entries(S.owed).filter(([id]) => S.txns[id]);
  const res = (n, v) => `<tr><th scope="row">${n}</th><td class="${v < p.goal ? "" : "good"}">${fmtNum(v).replace("-", "−")}</td><td>${fmtNum(v - p.goal).replace("-", "−")}</td></tr>`;
  return `${backBtn()}<div class="card"><div class="hero-label">Odłożone w ${p.y}</div><div class="hero-num ${s.saved < 0 ? "bad" : ""}">${money(s.saved)}</div>${barRow(`z ${money(p.goal)}`, pctTxt(Math.max(0, s.saved) / p.goal * 100), s.saved / p.goal * 100)}
    ${s.before ? `<p class="tiptext dim">Licznik rusza 1 stycznia od zera. To, co masz dziś, się nie wlicza.</p>` : `${s.back ? slim("Wpłacone", money(s.put)) + slim("Zabrane z powrotem", "−" + money(s.back)) : ""}<p class="tiptext dim">Tylko pieniądze, które naprawdę wyszły na oszczędności. Podatek i bieżące konto się nie liczą.</p>`}
    ${s.own.length ? `<p class="tiptext dim">Czeka na potwierdzenie w wyciągu: ${money(Fin.sum(s.own.map(x => x.a)))}.</p>` : ""}<div class="two"><button class="btn ghost" data-p="yearput" data-a="">Dopisz ruch</button><button class="btn ghost" data-p="yearedit">Zmień plan</button></div></div>
  ${s.backNow >= 1 && s.on ? `<div class="warnbox over" role="alert">${svg("bell")}<div><b>Wróciło z oszczędności: ${money(s.backNow)}</b><p>Licznik już to odjął. Nie musisz nadrabiać, wystarczy zwykły przelew po następnej wypłacie.</p></div></div>` : ""}
  ${dueCard(s)}
  <div class="card"><h2>Co zostanie na koniec roku</h2><p class="tiptext dim">To rachunek „co jeśli”, a nie pieniądze, które już masz.</p>
    ${invOn(s) ? `<table class="tbl"><thead><tr><th>Jeszcze zapłacone faktury</th><th>odłożysz</th><th>do celu</th></tr></thead><tbody>${more ? res(`${more}, jak w planie`, full) : ""}${half && half !== more ? res(`${half}`, yearEnd(s, half)) : ""}${res("żadna", none)}</tbody></table>
    <div class="simrow" style="margin-top:12px"><label for="yrN">Kolejne faktury<small>każda dokłada ${money(yInv(p))}</small></label><output id="yrNo">${w.n}</output><input type="range" id="yrN" data-yr="n" min="0" max="${Math.max(12, p.n)}" value="${w.n}"></div>` : `<output id="yrNo" hidden></output>`}
    <div class="simrow"><label for="yrL">Życie miesięcznie<small>w planie ${money(p.live)}</small></label><output id="yrLo">${money(w.live)}</output><input type="range" id="yrL" data-yr="live" min="${Math.max(0, Math.floor(p.live / 100) * 100 - 2500)}" max="${Math.ceil(p.live / 100) * 100 + 2500}" step="100" value="${w.live}"></div>
    <div id="yrOut">${yearSim(s)}</div></div>
  ${gapCard(s)}
  ${invOn(s) ? `<div class="card"><h2>Faktury: ${s.inv} z ${p.n}</h2>${barRow("Opłacone", String(s.inv), p.n ? s.inv / p.n * 100 : 0)}<p class="tiptext dim">Liczę dopiero, gdy pieniądze są na koncie.</p></div>` : ""}
  <div class="card"><h2>Punkty kontrolne</h2>${yCheck(p).map(c => { const past = s.today > c.d, have = past ? s.at(c.d) : 0; return slim(`${shortDate(c.d)}<small class="mini-sub" style="display:block">${past ? `było ${money(have)}` : `powinno być ${money(c.v)}`}</small>`, past ? `<b class="${have >= c.v ? "good" : "bad"}">${have >= c.v ? "jest" : "−" + money(c.v - have)}</b>` : ""); }).join("")}</div>
  ${s.on && s.any ? `<div class="card"><h2>Sprawdzenie</h2>${slim("Zarobione minus wydane", money(s.left))}${slim("Odłożone", money(s.saved))}<p class="tiptext dim" style="margin-top:8px">${s.saved > s.left + 200 ? "Odkładasz więcej, niż Ci zostaje. Różnica schodzi z bieżącego konta, więc nie potrwa to długo." : s.left - s.saved > 1000 ? `${money(s.left - s.saved)} zostało na bieżącym koncie. Dopóki tam leży, łatwo to wydać.` : "Zgadza się: to, co zostaje, trafia na oszczędności."}</p></div>` : ""}
  <div class="card"><h2>Pomoc w trzymaniu planu</h2>
    ${WIT ? "" : `<button class="bill" data-p="yearbud"><span class="ico">${svg("sliders")}</span><span class="n">Ułóż budżet pod ten plan</span><span class="a">${money(p.live)}</span><span class="meta">na miesiąc, kwoty z Twojej historii</span></button>
    <button class="bill" data-p="page" data-v="trips"><span class="ico">${svg("tennis")}</span><span class="n">Tenis i trasy</span><span class="a">${S.trip ? money(tripSum(S.trip).all) : ""}</span><span class="meta">${S.trip ? "miesięcznie, z paliwem" : "policz, ile kosztują naprawdę"}</span></button>`}
    <button class="bill" data-p="page" data-v="wait"><span class="ico">${svg("pause")}</span><span class="n">Poczekaj 7 dni</span><span class="a">${wait.length || ""}</span><span class="meta">${wait.length ? `czeka: ${money(Fin.sum(wait.map(([, x]) => x.a)))}` : "zanim kupisz coś dużego"}</span></button>${smokeInfo() ? `<button class="bill" data-p="page" data-v="smoke"><span class="ico">${svg("nosmoke")}</span><span class="n">Nie palę</span><span class="a">${money(smokeInfo().sum)}</span><span class="meta">dni, odłożone i brakujące przelewy</span></button>` : ""}</div>
  ${owed.length ? `<div class="card"><h2>Do odzyskania: ${money(Fin.sum(owed.map(([, a]) => a)))}</h2>${owed.map(([id, a]) => `<div class="field slim"><button class="link" data-tx="${esc(id)}">${esc(ENRICHED.find(t => t.id === id)?.merchant || "Wpis")}, ${shortDate(S.txns[id].date)}</button><span class="num">${money(a)} <button class="xs" data-p="owe" data-a="${esc(id)}" aria-label="Oddane">${svg("check")}</button></span></div>`).join("")}<p class="mini-sub" style="margin-top:8px">Do czasu zwrotu to normalny wydatek. Gdy pieniądze wrócą, stuknij ptaszek.</p></div>` : ""}`;
}
function yearSim(s) { const w = ui.yr, v = yearEnd(s, w.n, w.live), d = v - s.p.goal, need = yInv(s.p) > 0 ? Math.max(0, Math.ceil((s.p.goal - yearEnd(s, 0, w.live)) / yInv(s.p))) : 0; return `<div class="stats"><div><div class="k">Odłożysz</div><div class="v ${v < 0 ? "bad" : ""}">${money(v)}</div></div><div><div class="k">${d >= 0 ? "Ponad cel" : "Brakuje"}</div><div class="v ${d >= 0 ? "good" : "bad"}">${money(Math.abs(d))}</div></div></div><p class="tiptext dim">${!invOn(s) ? "" : need ? `Przy takich wydatkach cel wymaga jeszcze ${need} ${plural(need, "faktury", "faktur", "faktur")}.` : "Przy takich wydatkach cel wychodzi bez kolejnych faktur."}</p>`; }
// pasek na pierwszym pulpicie
function yearStrip() {
  const s = yearStat(); if (!s) return WIT || ENRICHED.length && isoDay(new Date()) < "2027-03-01" ? `<button class="moneystrip" data-p="page" data-v="year"><span><span class="k">${WIT ? "Mój cel i plan roku" : "Plan roku"}</span><span class="v">Ułóż plan na ${isoDay(new Date()).slice(5, 7) === "12" ? +isoDay(new Date()).slice(0, 4) + 1 : isoDay(new Date()).slice(0, 4)}</span></span><span></span>${svg("chevR")}</button>` : "";
  return `<button class="moneystrip" data-p="page" data-v="year"><span><span class="k">Odłożone z ${money(s.p.goal)}</span><span class="v">${money(s.saved)}</span></span><span><span class="k">${s.now ? "Przelej teraz" : invOn(s) ? "Faktury" : "Do celu"}</span><span class="v">${s.now ? money(s.now) : invOn(s) ? `${s.inv} z ${s.p.n}` : money(Math.max(0, s.p.goal - s.saved))}</span></span>${svg("chevR")}</button>`;
}
const yearDraft = () => { const g = payGuess(), b = S.bud && Fin.budgetAt(S.bud, budNow()), p = b?.pay || g, m = modelNow(), t = isoDay(new Date()); return S.year ? { daily: dailyOf(null), ...S.year } : { y: +t.slice(0, 4) + (t.slice(5, 7) === "12" ? 1 : 0), goal: S.plan?.goal || (WIT ? 0 : 50000), uop: p.uop || S.plan?.income || 0, inv: p.inv || 0, rate: p.rate || 0, zus: hasBiz() ? p.zus || 0 : 0, n: p.inv ? 10 : 0, live: WIT ? Math.round(Fin.sum(Object.values(b?.env || {}))) || (m && !m.few ? Math.round(m.base / 100) * 100 : 0) : b ? Math.round(b.income - b.save) : m && !m.few ? Math.round(m.base / 100) * 100 : 0, promo: "", log: [], daily: dailyOf(null) }; };
function openYear() {
  const p = yearDraft(), f = (k, n, sub, w = 120) => `<div class="field"><span>${n}${sub ? `<span class="mini-sub" style="display:block">${sub}</span>` : ""}</span><input class="inp" data-ye="${k}" type="number" inputmode="decimal" step="any" min="0" value="${p[k] || ""}" placeholder="0" aria-label="${n}" style="width:${w}px"></div>`; ui.ye = p;
  openSheet(`Plan na ${p.y}`, WIT ? "Kwotę na życie podpowiadam z tabeli budżetu. Popraw, co się nie zgadza." : "Kwoty podpowiadam z Twojej historii. Popraw, co się nie zgadza.", `${f("goal", "Cel na rok (zł)")}${f("uop", WIT ? "Wypłata na rękę, miesięcznie" : "Etat na rękę, miesięcznie")}${f("live", "Na życie, miesięcznie", WIT ? "wszystko: czynsz, jedzenie, transport, zakupy" : "wszystko: jedzenie, rachunki, paliwo, zakupy")}
    ${WIT ? "" : `${f("inv", "Jedna faktura (zł)")}${f("n", "Ile faktur w roku")}${f("rate", "Podatek od faktury (%)")}${f("zus", "Składka zdrowotna, miesięcznie", "płacisz też w miesiącu bez faktury; na początku roku kwota się zmienia")}`}
    ${f("daily", "Codzienny przelew na oszczędności (zł)", "możesz zostawić puste; wlicza się w cel")}
    <div class="field"><span>Koniec promocji na koncie<span class="mini-sub" style="display:block">przypomnę tydzień wcześniej</span></span><input class="inp" data-yd="promo" type="date" value="${p.promo || ""}"></div>
    <div id="yeOut" style="min-height:72px;margin:10px 0">${yeOut(p)}</div><button class="btn" data-p="yearsave">Zapisz plan</button>${S.year ? '<button class="btn ghost" data-p="yeardel" style="color:var(--red)">Usuń plan roku</button>' : ""}`);
}
function yeOut(p) { const base = 12 * yBase(p), all = base + (p.n || 0) * yInv(p); const iv = p.inv > 0 || p.n > 0; return `${iv ? `${slim(`<b>Z ${p.n || 0} ${plural(p.n || 0, "fakturą", "fakturami", "fakturami")}</b>`, `<b class="${all >= p.goal ? "good" : "bad"}">${money(all)}</b>`)}${slim("Bez żadnej faktury", money(base))}` : slim("<b>W rok odłożysz</b>", `<b class="${base >= p.goal ? "good" : "bad"}">${money(base)}</b>`)}<p class="tiptext dim">Po wypłacie przelewasz ${money(payMove(p))}${iv ? `, po każdej fakturze ${money(yInv(p))}` : ""}.${dailyOf(p) ? ` Codziennie idzie ${money(dailyOf(p))}, czyli ${money(dailyOf(p) * 365)} w rok, i to już jest w tym wyniku.` : ""}</p>`; }
function openPut(a) {
  openSheet("Ruch na oszczędnościach", "Tylko dla licznika. Przelew robisz w banku.", `<div class="seg" id="ypDir" style="margin-bottom:8px"><button data-p="press" data-v="1" aria-pressed="true">Wpłata</button><button data-p="press" data-v="-1" aria-pressed="false">Wypłata</button></div>
    <div class="field"><span>Kwota (zł)</span><input class="inp" id="ypAmt" type="number" inputmode="decimal" step="0.01" min="0" value="${a}" style="width:140px"></div><div class="field"><span>Dzień</span><input class="inp" id="ypDay" type="date" value="${isoDay(new Date())}"></div>
    <div style="height:10px"></div><button class="btn" data-p="yearputsave">Zapisz</button><p class="note" style="margin-top:8px">Gdy ten sam przelew pojawi się w wyciągu, policzę go tylko raz.</p>`);
}

/* ---------- tenis i trasy ---------- */
const tripNow = () => S.trip || { court: TPL.court, courtP: TPL.courtP, coach: TPL.coach, coachP: TPL.coachP, balls: TPL.balls, join: 0, goKm: TPL.goKm, wk: TPL.far, farKm: TPL.farKm, use: S.car?.use || TPL.use, price: S.car?.price || TPL.price };
function tripSum(t) {
  const km = k => Fin.tripCost(1, k * 2, t.use, t.price), go = t.court + Math.max(0, t.coach - Math.min(t.join, t.court)), play = t.court * t.courtP + t.coach * t.coachP + (t.balls || 0), drive = go * km(t.goKm), far = t.wk * km(t.farKm), own = Object.values(S.routes), more = Fin.sum(own.map(r => r.k * km(r.km)));
  return { go, play, drive, far, more, one: t.courtP + km(t.goKm), all: play + drive + far + more, lit: (go * t.goKm + t.wk * t.farKm + Fin.sum(own.map(r => r.k * r.km))) * 2 * t.use / 100 };
}
const tripOut = t => { const s = tripSum(t), y = S.year, sm = yearStat(); return `<div class="hero-label">Tenis i weekendy miesięcznie</div><div class="hero-num">${money(s.all)}</div>${slim(`${t.court + t.coach}× kort${t.balls ? " i piłki" : ""}`, money(s.play))}${slim(`Paliwo na tenis, ${s.go} ${plural(s.go, "wyjazd", "wyjazdy", "wyjazdów")}`, money(s.drive))}${slim("Paliwo na weekendy", money(s.far))}${s.more ? slim("Paliwo na inne trasy", money(s.more)) : ""}${slim("W rok", money(s.all * 12))}
    <p class="tiptext dim" style="margin-top:8px">Jedno wyjście na grę z dojazdem to ${money(s.one)}.${y?.live ? ` Całość to ${pctTxt(s.all / y.live * 100)} Twojej kwoty na życie.` : ""} Gdy litr zdrożeje o 1 zł, dopłacisz ${money(s.lit)} miesięcznie.</p>`; };
function tripPaint() { $("#tripOut").innerHTML = tripOut(ui.trip); const r = $("#realOut"); if (r) r.innerHTML = realOut(ui.trip); }
function tripsView() {
  const t = ui.trip ||= { ...tripNow() }, c = (k, n, sub) => `<div class="bdrow"><label for="tr-${k}">${n}${sub ? `<small>${sub}</small>` : ""}</label><button class="stepb" data-p="tripstep" data-v="${k}" data-a="-1" aria-label="Mniej: ${n}">−</button><input class="inp" id="tr-${k}" data-tr="${k}" type="number" inputmode="numeric" min="0" value="${t[k]}"><button class="stepb" data-p="tripstep" data-v="${k}" data-a="1" aria-label="Więcej: ${n}">+</button></div>`, f = (k, n) => `<div class="field"><span>${n}</span><input class="inp" data-tr="${k}" type="number" inputmode="decimal" step="any" min="0" value="${t[k] || ""}" aria-label="${n}" style="width:110px"></div>`;
  return `${backBtn()}<div class="card simtop" id="tripOut">${tripOut(t)}</div>
  <div class="card"><h2>Ile razy w miesiącu</h2>${c("court", "Gra na korcie")}${c("coach", "Trening z trenerem")}${c("join", "Trening tego samego dnia co gra", "jeden dojazd zamiast dwóch")}${c("wk", "Wyjazd na weekend")}
    <button class="btn" data-p="tripsave" style="margin-top:12px">Zapisz jako mój plan</button><p class="note" style="margin-top:8px">Budżet na tenis i paliwo policzy się z tych liczb, gdy ułożysz go od nowa.</p></div>
  <button class="btn ghost" data-p="page" data-v="drives" style="margin-bottom:12px">Zapisuj przejazdy i dodaj inne trasy</button>
  <div class="card"><h2>Ceny i odległości</h2>${f("courtP", "Kort za jedno wyjście (zł)")}${f("coachP", "Trening (zł)")}${f("balls", "Piłki, miesięcznie (zł)")}${f("goKm", "Na kort w jedną stronę (km)")}${f("farKm", "Weekend w jedną stronę (km)")}${f("use", "Spalanie (l/100 km)")}${f("price", "Cena litra (zł)")}</div>${realTrips() ? `<div class="card" id="realOut">${realOut(t)}</div>` : ""}`;
}

/* ---------- poczekaj 7 dni ---------- */
const waitOpen = () => Object.entries(S.wait).filter(([, x]) => !x.st).sort((a, b) => a[1].due.localeCompare(b[1].due));
function waitView() {
  const l = waitOpen(), today = isoDay(new Date()), no = Object.values(S.wait).filter(x => x.st === "no"), old = Object.entries(S.wait).filter(([, x]) => x.st).sort((a, b) => b[1].at.localeCompare(a[1].at)).slice(0, 20);
  return `${backBtn()}<div class="card"><h2>Poczekaj 7 dni</h2><p class="tiptext">Zapisz większy zakup, zanim zapłacisz. Po tygodniu zapytam, czy nadal go chcesz.</p>
    <div class="field"><span>Co</span><input class="inp" id="waName" maxlength="40" placeholder="np. słuchawki" style="width:62%"></div><div class="field"><span>Kwota (zł)</span><input class="inp" id="waAmt" type="number" inputmode="decimal" min="1" placeholder="0" style="width:130px"></div><div style="height:10px"></div><button class="btn" data-p="waitsave">Zapisz</button></div>
  ${l.length ? `<div class="card"><h2>Czekają</h2>${l.map(([id, x]) => { const ok = x.due <= today; return `<div class="dup"><div class="ibx-head"><span class="ibx-name">${esc(x.n)}</span><span class="num" style="font-weight:600">${money(x.a)}</span></div><p class="tiptext dim">${ok ? "Minął tydzień. Nadal chcesz?" : `Decyzja ${nearDay(x.due).toLowerCase()}.`}</p><div class="two"><button class="btn ghost" data-p="waitend" data-a="${esc(id)}" data-v="no">Rezygnuję</button><button class="btn ghost" data-p="waitend" data-a="${esc(id)}" data-v="yes">${ok ? "Kupuję" : "Kupuję mimo to"}</button></div></div>`; }).join("")}</div>` : ""}
  ${old.length ? `<div class="card"><h2>${no.length ? `Niewydane: ${money(Fin.sum(no.map(x => x.a)))}` : "Zakończone"}</h2>${old.map(([id, x]) => `<div class="field slim"><span>${esc(x.n)}<small class="mini-sub" style="display:block">${x.st === "no" ? "zrezygnowane" : "kupione"}</small></span><span class="num">${money(x.a)} <button class="xs" data-p="waitdel" data-a="${esc(id)}" aria-label="Usuń ${esc(x.n)} z listy">${svg("close")}</button></span></div>`).join("")}</div>` : ""}`;
}
const waitAdd = (n, a) => { const t = isoDay(new Date()); S.wait["w" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)] = { n, a: Fin.r2(a), at: t, due: addDays(t, 7), st: "" }; };

/* ---------- pytania na pierwszym pulpicie ---------- */
function yearAsk() {
  const today = isoDay(new Date()), from = addDays(today, -10), w = waitOpen().filter(([, x]) => x.due <= today);
  const t = !WIT && ENRICHED.find(t => (t.cat === "cashmove" || t.cat === "cash") && t.amount <= -50 && t.src !== "manual" && !t.virtual && !t.part && t.date >= from && t.date <= today && !S.asked[t.id] && !S.splits[t.id]);
  return `${t ? `<button class="banner" data-p="cashask" data-a="${esc(t.id)}"><span class="q">${svg("cash")}</span><span>Wypłata <b class="num">${money(-t.amount)}</b> z ${shortDate(t.date)}. Na co?</span>${svg("chevR")}</button>` : ""}${w.length ? `<button class="banner" data-p="page" data-v="wait"><span class="q">${svg("pause")}</span><span>${esc(w[0][1].n)}, <span class="num">${money(w[0][1].a)}</span>: minął tydzień, nadal chcesz?</span>${svg("chevR")}</button>` : ""}${tennisAsk()}${dateAsk()}`;
}
function openCashAsk(id) {
  const t = ENRICHED.find(x => x.id === id); if (!t) return;
  openSheet(`Na co ${money(-t.amount)}?`, "Jeśli na kilka rzeczy, zostaw w portfelu i dopisuj wydatki plusem.", `<button class="btn" data-p="cashput" data-a="${esc(id)}" data-v="">Jeszcze mam w portfelu</button><h4 class="sh">Wszystko poszło na</h4><div class="catgrid">${SPEND_CATS.filter(c => !["unknown", "cash", "bank", "loan"].includes(c)).map(c => `<button class="catbtn" data-p="cashput" data-a="${esc(id)}" data-v="${c}">${ico(c)}<span>${esc(CATS[c].name)}</span></button>`).join("")}</div>`);
}
function openOwe(id) {
  const t = S.txns[id]; if (!t) return;
  openSheet("Ktoś mi to odda", "Lista „Do odzyskania” jest w planie roku.", `<div class="field"><span>Ile ma wrócić (zł)</span><input class="inp" id="owAmt" type="number" inputmode="decimal" step="0.01" min="0" value="${S.owed[id] || Math.abs(effTx(id).amount)}" style="width:140px"></div><div style="height:10px"></div><button class="btn" data-p="owesave" data-a="${esc(id)}">Zapisz</button>${S.owed[id] ? `<button class="btn ghost" data-p="owecash" data-a="${esc(id)}">Oddane gotówką</button><button class="btn ghost" data-p="owedel" data-a="${esc(id)}">Oddane przelewem</button>` : ""}`);
}

/* ---------- powiadomienia ---------- */
function yearReminders() {
  const p = S.year, today = isoDay(new Date()), out = [], add = (id, d, title, text) => { if (d >= today && d.slice(0, 4) <= String(p ? p.y : 9999)) out.push({ id, at: dayMs(d), title, text }); };
  for (const [id, x] of waitOpen()) add("wait|" + id, x.due, `${x.n}: nadal chcesz?`, `Minął tydzień. To ${money(x.a)}.`);
  if (!p) return out;
  const pd = payday(), base = payMove(p), days = invoices().slice(0, 6).map(t => +t.date.slice(8, 10)), iv = days.length ? Math.min(28, Math.round(medianOf(days)) + 1) : 0;
  for (let i = 0; i < 4; i++) {
    const m = Fin.shiftMonth(monthKey(today), i); if (m.slice(0, 4) !== String(p.y)) continue; const on = n => `${m}-${String(n).padStart(2, "0")}`;
    if (pd && base > 0) add("year|" + m, on(Math.min(28, pd + 1)), `Przelej ${money(base)} na oszczędności`, "Wypłata powinna już być na koncie. Najpierw oszczędności, potem życie.");
    if (iv && p.n) add("yinv|" + m, on(iv), `Jest faktura? Przelej ${money(yInv(p))}`, "Resztę zostaw na podatek. Gdy faktury nie ma, nic nie rób.");
  }
  if (p.zus) add("zus|" + p.y, `${p.y}-01-25`, "Sprawdź nową składkę zdrowotną", "GUS podaje dane ok. 20 stycznia. Popraw kwotę w planie roku.");
  for (const c of yCheck(p)) add("ychk|" + c.d, c.d, `Dziś powinno być odłożone ${money(c.v)}`, "Otwórz plan roku i sprawdź, ile jest naprawdę.");
  if (p.promo) add("promo|" + p.promo, addDays(p.promo, -7), "Za tydzień kończy się promocja na koncie", "Sprawdź nowe oprocentowanie i zdecyduj, gdzie trzymać oszczędności.");
  return out;
}

Object.assign(PAGES, { year: yearView, trips: tripsView, wait: waitView });
Object.assign(ACT, {
  yearedit: () => openYear(), yearput: d => openPut(d.a),
  yearsave: () => { const p = ui.ye; if (!(p.goal > 0) || !(p.uop > 0) || !(p.live > 0)) { toast(WIT ? "Podaj cel, wypłatę i kwotę na życie" : "Podaj cel, etat i kwotę na życie"); return; } const was = S.year; S.year = { ...p, n: Math.round(p.n || 0) }; ui.yr = null; done(); toast("Plan zapisany", () => { S.year = was; ui.yr = null; save(); render(); }); },
  yeardel: () => { const was = S.year; S.year = null; ui.yr = null; done(); toast("Plan roku usunięty", () => { S.year = was; save(); render(); }); },
  yearputsave: () => { const a = numOf("#ypAmt"), d = $("#ypDay").value, k = +$("#ypDir [aria-pressed=true]").dataset.v; if (!(a > 0) || !d) { toast("Podaj kwotę i dzień"); return; } if (d.slice(0, 4) !== String(S.year.y)) { toast(`Licznik obejmuje tylko ${S.year.y} rok`); return; } const x = { id: "y" + Date.now().toString(36), d, a: Fin.r2(a * k) }; S.year.log = [...(S.year.log || []), x]; done(); toast("Dopisane", () => { S.year.log = S.year.log.filter(y => y.id !== x.id); save(); render(); }); },
  yearbud: () => { const p = S.year; if (!p) return; if (S.trip) tripNeeds(); const base = S.bud && Fin.budgetAt(S.bud, budNow()); ui.bd = mineDraft({ pay: { uop: p.uop, inv: p.inv, rate: p.rate, zus: p.zus }, live: p.live, buffer: base?.buffer || 0 }); save(); openPage("budedit"); toast(bdFree(ui.bd) < 0 ? "Nie mieści się. Zmniejsz tenis, trasy albo inne kwoty" : "Gotowe. Sprawdź kwoty i zapisz"); },
  tripstep: d => { const el = $("#tr-" + d.v), v = Math.max(0, (parseFloat(el.value) || 0) + +d.a); el.value = v; ui.trip[d.v] = v; tripPaint(); },
  tripsave: () => { const was = JSON.stringify([S.trip, S.needs, S.car ?? null]); if (!(ui.trip.use > 0) || !(ui.trip.price > 0)) { toast("Podaj spalanie i cenę litra"); return; } S.trip = { ...ui.trip }; tripNeeds(); save(); render(); toast("Zapisane", () => { const [t, n, c] = JSON.parse(was); S.trip = t; S.needs = n; S.car = c; ui.trip = null; save(); render(); }); },
  waitsave: () => { const n = $("#waName").value.trim(), a = numOf("#waAmt"); if (!n || !(a > 0)) { toast("Podaj nazwę i kwotę"); return; } waitAdd(n, a); save(); render(); toast("Zapisane, wrócimy do tego za tydzień"); },
  waitaf: () => { const a = numOf("#afAmt"); if (!(a > 0)) { toast("Wpisz cenę"); return; } waitAdd($("#afName").value.trim() || "Zakup", a); done("Zapisane, wrócimy do tego za tydzień"); },
  waitend: d => { const x = S.wait[d.a]; x.st = d.v; save(); render(); toast(d.v === "no" ? `${money(x.a)} zostaje u Ciebie` : "Zaznaczone jako kupione", () => { x.st = ""; save(); render(); }); },
  waitdel: d => { const x = S.wait[d.a]; delete S.wait[d.a]; save(); render(); toast("Usunięte z listy", () => { S.wait[d.a] = x; save(); render(); }); },
  cashask: d => openCashAsk(d.a),
  cashput: d => { const was = S.txCat[d.a]; S.asked[d.a] = 1; for (const id of Object.keys(S.asked)) if (!S.txns[id]) delete S.asked[id]; if (d.v) S.txCat[d.a] = d.v; done(); toast(d.v ? `Zapisane: ${CATS[d.v].name}` : "Zostaje w portfelu", () => { delete S.asked[d.a]; if (was) S.txCat[d.a] = was; else delete S.txCat[d.a]; save(); render(); }); },
  owe: d => openOwe(d.a), owesave: d => { const a = numOf("#owAmt"); if (!(a > 0)) { toast("Wpisz kwotę"); return; } S.owed[d.a] = Fin.r2(a); done("Dopisane do odzyskania"); },
  owedel: d => { const a = S.owed[d.a]; delete S.owed[d.a]; done(); toast("Oznaczone jako oddane", () => { S.owed[d.a] = a; save(); render(); }); },
});
document.addEventListener("input", e => {
  const D = e.target.dataset || {}, v = Math.max(0, parseFloat(String(e.target.value).replace(",", ".")) || 0);
  if (D.ye && ui.ye) { ui.ye[D.ye] = v; $("#yeOut").innerHTML = yeOut(ui.ye); } else if (D.yd && ui.ye) ui.ye[D.yd] = e.target.value;
  else if (D.yr && ui.yr) { ui.yr[D.yr] = v; $("#yrNo").textContent = ui.yr.n; $("#yrLo").textContent = money(ui.yr.live); $("#yrOut").innerHTML = yearSim(yearStat()); }
  else if (D.tr && ui.trip) { ui.trip[D.tr] = v; tripPaint(); }
});
