/* Budżet miesiąca (pulpit, kalkulator, szablony, przesunięcia, alerty), podział po wypłacie i alert o podwyżkach.
   S.bud = { start, v: [{ from, income, save, reserve, slack, env: { kategoria: kwota } }], mv: { miesiąc: [{ f, t, a }] }, carry: { kategoria: 1 }, seen: { "miesiąc|kategoria": kwota } }
   Miesiąc bierze ostatnią wersję, która go obejmuje, więc zmiana od marca nie przepisuje stycznia. Wydane liczymy zawsze z wpisów.
   S.needs = { kategoria: [{ n, k, per: "w" | "m", km (w obie strony) } albo { n, k, per, price }] }: stałe potrzeby.
   S.car = { use: litry na 100 km, price: cena litra }; S.more = { kategoria: 1 }: można ciąć mocniej; S.split = data ostatniej podzielonej wypłaty */
const NONEED = ["loan", "bills", "subs", "insurance", "bank", "unknown", "cash", "rare"], FIXENV = ["loan", "bills", "subs", "insurance", "bank", "health"];
const perMonth = x => x.k * (x.per === "w" ? 52 / 12 : 1);
const kmCost = km => S.car ? Fin.tripCost(1, km, S.car.use, S.car.price) : 0;
const needCost = x => perMonth(x) * (x.km ? kmCost(x.km) : x.price || 0);
const needOf = c => Math.round(Fin.sum((S.needs[c] || []).map(needCost)));
// opłaty rzadsze niż co miesiąc i planowane zakupy z 12 miesięcy, na miesiąc, bez tego, co już jest w średniej
function yearlyShare(m) { const o = outlook(m); return Math.max(0, Math.round(Fin.sum(o.rows.map(r => r.known)) / o.rows.length - o.inBase)); }
const slim = (n, v) => `<div class="field slim"><span>${n}</span><span class="num">${v}</span></div>`;
const r10 = v => Math.round(v / 10) * 10, cap1 = s => s.replace(/^./, c => c.toUpperCase());

/* ---------- stan budżetu ---------- */
const calMonth = () => monthKey(isoDay(new Date())); // miesiąc z kalendarza, nie z ostatniego wpisu: 1. dnia licznik ma pokazać 0
const budNow = () => S.bud && S.bud.start > calMonth() ? S.bud.start : calMonth();
const budMonth = () => ui.bm || budNow();
const rareIn = env => "rare" in env ? RARE.filter(hasCat).concat(Object.keys(CATS).filter(c => CATS[c].custom && !CATS[c].income)).filter(c => !(c in env)) : [];
const envKey = (env, c) => c in env ? c : rareIn(env).includes(c) ? "rare" : c;
const budList = mo => ENRICHED.filter(t => t.currency === "PLN" && monthKey(t.date) === mo && isSpend(t) && !TAX.test(t.mkey));
function budState(mo = budMonth()) {
  if (!S.bud || mo < S.bud.start) return null;
  const key = JSON.stringify([mo, S.bud, S.ui.warn, isoDay(new Date())]);
  if (budState._for !== ENRICHED) { budState._for = ENRICHED; budState._v = {}; }
  return budState._v[key] ||= buildBud(mo);
}
function buildBud(mo) {
  const b = Fin.budgetAt(S.bud, mo); if (!b) return null;
  const today = isoDay(new Date()), cal = calMonth(), len = daysIn(mo), day = mo < cal ? len : mo > cal ? 0 : +today.slice(8, 10), pays = {}, hist = fullMonthsBefore(mo, 6);
  for (const t of budList(mo)) (pays[envKey(b.env, t.cat)] ||= []).push(t);
  const spentOf = c => Fin.r2(Fin.sum((pays[c] || []).map(t => -t.amount)));
  const after = c => !day || day >= len || !hist.length ? 0 : Math.max(0, Fin.median(hist.map(h => Fin.sum(budList(h).filter(t => +t.date.slice(8, 10) > day && envKey(b.env, t.cat) === c).map(t => -t.amount)))));
  const prev = mo > S.bud.start && Object.keys(S.bud.carry).length ? budState(Fin.shiftMonth(mo, -1)) : null;
  const rows = Object.keys(b.env).filter(c => c === "rare" || CATS[c]).map(c => {
    const carry = S.bud.carry[c] ? Math.max(0, prev?.rows.find(x => x.c === c)?.left || 0) : 0, limit = Fin.r2(b.env[c] + carry), spent = spentOf(c), fixed = FIXENV.includes(c), aft = fixed ? 0 : after(c), l = (pays[c] || []).filter(t => t.amount < 0);
    return { c, limit, carry, moved: b.moved[c] || 0, spent, left: Fin.r2(limit - spent), fixed, after: aft, n: l.length, state: Fin.envState({ limit, spent, fixed, day, pays: l.length, after: aft, biggest: Math.max(0, ...l.map(t => -t.amount)), warn: S.ui.warn }) };
  });
  const out = Object.keys(pays).filter(c => !(c in b.env)).map(c => ({ c, spent: spentOf(c) })).filter(x => Math.abs(x.spent) > .004).sort((a, c) => c.spent - a.spent);
  const lim = Fin.r2(Fin.sum(rows.map(x => x.limit))), envSum = Fin.r2(Fin.sum(rows.map(x => x.spent))), outSum = Fin.r2(Fin.sum(out.map(x => x.spent))), total = Fin.r2(lim + b.slack), spent = Fin.r2(envSum + outSum), left = Fin.r2(total - spent);
  // na dziś: bez rachunków, które jeszcze przyjdą
  const bills = Fin.sum(rows.filter(x => x.fixed).map(x => Math.max(0, x.left))), now = Fin.sum(budList(mo).filter(t => t.date === today && !FIXENV.includes(t.cat)).map(t => -t.amount)), days = mo === cal ? len - day + 1 : len;
  const rank = { over: 0, near: 1, pace: 2, ok: 3 };
  return { ...b, mo, day, len, days, cal: mo === cal, rows: rows.sort((x, y) => rank[x.state] - rank[y.state] || y.limit - x.limit), out, lim, envSum, outSum, total, spent, left, bills, daily: (left - bills + now) / days - now, over: rows.filter(x => x.state === "over").sort((x, y) => x.left - y.left) };
}
const envName = c => ({ free: "Nierozdzielone", slack: "Luz", save: "Oszczędności", buffer: "Awaryjne" })[c] || planName(c);

/* ---------- pulpit „Budżet” ---------- */
const ENVTXT = { near: "kończy się", pace: "w tym tempie zabraknie" };
function envRow(x) {
  const pct = x.limit > 0 ? Math.min(100, Math.max(0, x.spent / x.limit * 100)) : x.spent > 0 ? 100 : 0, extra = x.moved + x.carry;
  return `<button class="limit env" data-p="env" data-v="${x.c}">${planIco(x.c)}<span class="n">${esc(planName(x.c))}${ENVTXT[x.state] ? ` <span class="tag warn">${ENVTXT[x.state]}</span>` : ""}</span><span class="a">${money(x.spent)}<small> z ${money(x.limit)}</small></span><span class="track"><i class="${x.state === "over" ? "bad" : x.state === "ok" ? "" : "warnbar"}" style="width:${pct.toFixed(1)}%"></i></span><span class="meta rowmeta"><span>${extra ? `${signed(extra)} w tym miesiącu` : ""}</span>${x.state === "over" ? `<b class="bad">ponad o ${money(-x.left)}</b>` : `<span>zostało ${money(x.left)}</span>`}</span></button>`;
}
function budgetDesk() {
  if (WIT && S.bud) return witDesk();
  if (!S.bud) return `<section class="sec hero">${guilloche()}<div class="lbl" style="position:relative">Budżet na miesiąc</div><div class="big">0<small>zł</small></div></section>
    <div class="card" style="margin-top:12px"><h2>Ułóż budżet</h2><p class="tiptext">Podajesz, ile zarabiasz i odkładasz, a resztę dzielisz na kategorie. Co miesiąc licznik startuje od zera.</p>
    <button class="btn" data-p="budstart" data-v="mine">Ułóż za mnie</button><p class="mini-sub" style="margin:0 0 10px">Tenis i dojazdy z liczby wyjazdów, reszta z Twoich ostatnich miesięcy. Przy każdej kwocie zobaczysz, skąd się wzięła.</p><button class="btn ghost" data-p="budstart" data-v="goal">Szablon: pod mój cel</button><button class="btn ghost" data-p="budstart" data-v="usual">Szablon: jak zwykle</button><button class="btn ghost" data-p="budstart" data-v="empty">Od zera</button><button class="btn ghost" data-p="page" data-v="presets">Budżet Claude i zapisane</button></div>`;
  const b = budState(); if (!b) return "";
  const M = +b.mo.slice(5, 7) - 1, soon = b.mo > calMonth(), closed = b.mo < calMonth(), tr = (n, a, l, z, cl = "") => `<tr class="${cl}"><th scope="row">${n}</th><td>${fmtNum(a)}</td><td>${fmtNum(l)}</td><td class="${z < 0 ? "bad" : ""}">${fmtNum(z).replace("-", "−")}</td></tr>`;
  return `${!closed && b.over.length ? overBox(b) : ""}
  <section class="sec hero">${guilloche()}<div class="lbl" style="position:relative">Wydane z budżetu w ${MON_LOC[M]}</div><div class="big">${fmtNum(b.spent)}<small>zł</small></div>
    <div class="limit" style="cursor:default;border:0;padding:0 0 10px;position:relative"><span class="track"><i class="${b.left < 0 ? "bad" : ""}" style="width:${Math.min(100, Math.max(0, b.spent / Math.max(1, b.total) * 100)).toFixed(1)}%"></i></span></div>
    <div class="stats"><div><div class="k">${b.left < 0 ? "Ponad budżet" : "Zostało"}</div><div class="v ${b.left < 0 ? "bad" : ""}">${money(Math.abs(b.left))}</div></div><div><div class="k">${soon ? "Dziennie będzie" : closed ? "Cały budżet" : "Możesz dziś"}</div><div class="v">${money(closed ? b.total : Math.max(0, b.daily))}</div></div></div>
    <div class="incline"><span>Budżet <b>${money(b.total)}</b></span>${b.bills >= 1 && !closed ? `<span>Czeka na rachunki <b>${money(b.bills)}</b></span>` : ""}</div>
    ${soon ? `<p class="tiptext dim" style="margin:10px 0 0">Budżet rusza ${shortDate(b.mo + "-01")}. Do tego czasu wydatki się tu nie liczą.</p>` : b.cal && !b.spent ? '<p class="tiptext dim" style="margin:10px 0 0">Nowy miesiąc, licznik od zera.</p>' : ""}</section>
  ${NATIVE?.setBudget && S.ui.alert && S.ui.push && !NATIVE.canNotify() ? `<div class="card"><h2>Alert na telefonie</h2><p class="tiptext">Dam znać o przekroczeniu także przy zamkniętej aplikacji. Android musi na to pozwolić.</p><button class="btn" data-remind="ask">Zezwól na powiadomienia</button><button class="btn ghost" data-p="uipush">Nie potrzebuję</button></div>` : ""}
  <section class="sec"><div class="sec-h"><h2>Kategorie</h2><button class="link" data-p="budedit">Zmień kategorie i kwoty</button></div>
    ${b.rows.map(envRow).join("") || '<p class="tiptext dim">Nie ma jeszcze żadnej kategorii.</p>'}
    ${b.out.length ? `<h4 class="sh">Poza budżetem</h4>${b.out.map(x => `<button class="payrow" data-tipcat="${x.c}" data-bmo="${b.mo}"><span>${esc(planName(x.c))}</span><span class="num">${money(x.spent)}</span></button>`).join("")}<p class="mini-sub">Te kategorie nie mają swojej kwoty, więc schodzą z luzu.</p>` : ""}
    <table class="tbl sumtbl"><thead><tr><th></th><th>wydane</th><th>budżet</th><th>zostało</th></tr></thead><tbody>${tr("Kategorie", b.envSum, b.lim, b.lim - b.envSum)}${tr(b.out.length ? "Luz i reszta" : "Luz", b.outSum, b.slack, b.slack - b.outSum)}${tr("Razem", b.spent, b.total, b.left, "total")}</tbody></table>
    <div class="two">${closed ? "" : `<button class="btn ghost" data-p="move" data-v="">Przesuń pieniądze</button>`}<button class="btn ghost" data-p="budedit">Kalkulator</button></div><button class="btn ghost" data-p="page" data-v="presets" style="margin-top:10px">Zapisane budżety</button></section>
  <section class="sec"><div class="sec-h"><h2>Odłożone na bok</h2></div>${[["save", "sprout", "Oszczędności", b.save, "nie do wydania"], ["buffer", "shield", "Awaryjne", b.buffer, soon ? "na nagłe sprawy" : `na nagłe sprawy, zebrane ${money(bufferPot(b.mo))}`]].map(([k, i, n, v, s]) => `<button class="bill" data-p="${closed ? "" : "aside"}" data-v="${k}"><span class="ico">${svg(i)}</span><span class="n">${n}</span><span class="a">${money(v)}</span><span class="meta">${s}</span></button>`).join("")}</section>
  <section class="sec"><div class="sec-h"><h2>Skąd ta kwota</h2></div>${b.pay?.inv ? slim("Etat na rękę", money(b.pay.uop)) + slim("Faktura po podatku i składce", money(b.pay.inv - payTax(b.pay))) : slim("Przychód na rękę", money(b.income))}${slim("Oszczędności", "−" + money(b.save))}${b.buffer ? slim("Awaryjne", "−" + money(b.buffer)) : ""}${b.reserve ? slim("Opłaty raz w roku i zakupy", "−" + money(b.reserve)) : ""}${Math.abs(b.free) >= 1 ? slim(b.free > 0 ? "Nierozdzielone" : '<span class="bad">Rozdzielone za dużo</span>', (b.free > 0 ? "−" : "+") + money(Math.abs(b.free))) : ""}${b.rows.some(x => x.carry) ? slim("Z poprzedniego miesiąca", "+" + money(Fin.sum(b.rows.map(x => x.carry)))) : ""}${slim("<b>Budżet</b>", `<b>${money(b.total)}</b>`)}
    <button class="btn ghost" data-p="page" data-v="split" style="margin-top:8px">Podziel wypłatę</button></section>
  ${(S.bud.mv[b.mo] || []).length ? `<section class="sec"><div class="sec-h"><h2>Przesunięcia w ${MON_LOC[M]}</h2></div>${S.bud.mv[b.mo].map((x, i) => `<div class="field slim"><span>${esc(envName(x.f))} → ${esc(envName(x.t))}</span><span class="num">${money(x.a)} ${closed ? "" : `<button class="xs" data-p="mvdel" data-a="${i}" aria-label="Cofnij przesunięcie ${esc(envName(x.f))} do ${esc(envName(x.t))}">${svg("close")}</button>`}</span></div>`).join("")}</section>` : ""}`;
}
const overBox = b => { const x = b.over[0], n = b.over.length - 1; return `<div class="warnbox over" role="alert">${svg("bell")}<div><b>${esc(planName(x.c))}: ${money(-x.left)} ponad limit</b><p>Wydane ${money(x.spent)} z ${money(x.limit)}.${n ? ` Przekroczone są też: ${b.over.slice(1).map(y => esc(planName(y.c))).join(", ")}.` : ""}</p><button class="btn" data-p="cover" data-v="${x.c}">Skąd to wziąć?</button></div></div>`; };
// przycisk na pierwszym pulpicie
function budStrip() {
  if (WIT && S.bud) return witStrip();
  const b = S.bud && budState(budNow());
  const t = !b ? ["Budżet", "Ułóż swój budżet"] : b.over.length ? [`${esc(planName(b.over[0].c))} ponad limit`, money(-b.over[0].left)] : b.mo > calMonth() ? [`Budżet od ${shortDate(b.mo + "-01")}`, money(b.total)] : ["W budżecie zostało", money(b.left)];
  return `<button class="moneystrip" data-p="desk" data-v="budget"><span><span class="k">${t[0]}</span><span class="v ${b?.over.length || b?.left < 0 ? "bad" : ""}">${t[1]}</span></span><span>${b && b.cal ? `<span class="k">Możesz dziś</span><span class="v">${money(Math.max(0, b.daily))}</span>` : ""}</span>${svg("chevR")}</button>`;
}

/* ---------- przekroczenie: skąd wziąć pieniądze ---------- */
function coverFor(c, b = budState(budNow())) {
  const x = b.rows.find(y => y.c === c); if (!x || x.left >= 0) return null;
  const r = Fin.cover({ miss: -x.left, free: Math.max(0, b.free), slack: Math.max(0, b.slack - Math.max(0, b.outSum)),
    envs: b.rows.filter(y => y.c !== c && y.left > 0).map(y => ({ c: y.c, limit: y.limit, spent: y.spent, hard: Math.max(0, needOf(y.c) - y.spent), expect: y.after, flex: FLEXI[y.c] ?? .4, lock: y.fixed || !!S.keep[y.c] || ["unknown", "cash"].includes(y.c) })) });
  return { ...r, x, miss: Math.ceil(-x.left - .004), b };
}
function openCover(c) {
  if (WIT) { const x = budState(budNow()).rows.find(y => y.c === c); if (x && x.left < 0) openSheet(`${esc(planName(c))}: ${money(-x.left)} ponad budżet`, `Wydane ${money(x.spent)} z ${money(x.limit)}`, `<p class="tiptext">Możesz podnieść kwotę w tabeli i zmniejszyć inną kategorię.</p><button class="btn" data-p="desk" data-v="budget">Otwórz budżet</button><button class="btn ghost" data-act="close">Zostaw</button>`); return; }
  const r = coverFor(c); if (!r) return; const { x, b } = r, sum = Fin.sum(r.take.map(t => t.a)), need = needOf(c);
  ui.cover = { c, take: r.take };
  const was = k => k === "free" ? b.free : k === "slack" ? b.slack : b.rows.find(y => y.c === k).limit;
  openSheet(`${esc(planName(c))}: ${money(r.miss)} ponad limit`, `Wydane ${money(x.spent)} z ${money(x.limit)}`, `
    ${need > x.limit ? `<p class="tiptext">Same stałe potrzeby to ${money(need)} miesięcznie, więc limit jest po prostu za niski. <button class="link" data-p="env" data-v="${c}">Podnieś go</button></p>` : ""}
    ${sum ? `<p class="tiptext">Proponuję zdjąć tę kwotę stąd:</p>${r.take.map(t => `<div class="bill">${t.c === "free" || t.c === "slack" ? `<span class="ico">${svg("coins")}</span>` : planIco(t.c)}<span class="n">${esc(envName(t.c))}</span><span class="a">−${money(t.a)}</span><span class="meta" style="grid-column:2/-1">${money(was(t.c))} → ${money(was(t.c) - t.a)}${t.tight ? ". Trzeba się tu ograniczyć" : t.c === "slack" ? ". Po to jest" : t.c === "free" ? ". Nieprzypisane do niczego" : ". Zwykle tyle tu zostaje"}</span></div>`).join("")}
      <p class="tiptext dim" style="margin-top:8px">${r.rest ? `Brakuje jeszcze ${money(r.rest)}, nie ma tego skąd zdjąć bez ruszania rachunków i ważnych rzeczy.` : "Suma budżetu się nie zmieni. Dotyczy tylko tego miesiąca."}</p>
      <button class="btn" data-p="coverdo">Przesuń ${money(sum)}</button>` : `<p class="tiptext">Nie ma skąd tego zdjąć bez ruszania rachunków, potrzeb i rzeczy oznaczonych jako ważne. Przekroczenie zmniejszy oszczędności o ${money(r.miss)}.</p><button class="btn" data-p="coversave" data-v="${c}" data-a="${r.miss}">Zdejmij z oszczędności</button>`}
    <button class="btn ghost" data-p="move" data-v="${c}">Wybiorę sam</button><button class="btn ghost" data-act="close">Zostaw przekroczone</button>`);
}
// alert: raz na przekroczenie i ponownie, gdy urośnie o kolejne 10% limitu
function checkOver() {
  if (!S.bud || !S.ui.alert) return; const b = budState(budNow()); if (!b || !b.cal) return; if (WIT) b.over = b.over.filter(x => x.limit > 0); // puste pole to brak limitu
  let dirty = false;
  for (const k of Object.keys(S.bud.seen)) { const [m, c] = k.split("|"); if (m !== b.mo || !b.over.some(x => x.c === c)) { delete S.bud.seen[k]; dirty = true; } }
  const x = b.over.find(y => { const s = S.bud.seen[b.mo + "|" + y.c]; return s === undefined || -y.left > s + Math.max(10, y.limit * .1); });
  if (x) { S.bud.seen[b.mo + "|" + x.c] = -x.left; dirty = true; setTimeout(() => { if (document.hidden) { delete S.bud.seen[b.mo + "|" + x.c]; save(); return; } if (!$("#sheet").classList.contains("open")) { try { navigator.vibrate?.([80, 60, 200]); } catch {} openCover(x.c); } }, 500); }
  if (dirty) save();
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkOver(); });
// to samo dla telefonu przy zamkniętej aplikacji: ile zostało i po jakich nazwach poznać sklep (liczy BudgetWatch.java)
function syncWatch(force) {
  if (!NATIVE?.setBudget) return;
  const b = S.bud && S.ui.alert && S.ui.push ? budState(budNow()) : null; let j = "";
  if (b) {
    const keys = {}; for (const t of ENRICHED) if (t.amount < 0 && t.mkey?.length > 3 && t.cat !== "unknown") (keys[envKey(b.env, t.cat)] ||= new Set()).add(t.mkey);
    const next = Fin.budgetAt(S.bud, Fin.shiftMonth(b.mo, 1));
    j = JSON.stringify({ month: b.mo, cats: b.rows.filter(x => keys[x.c]).map(x => ({ n: planName(x.c), left: x.left, next: next.env[x.c] ?? 0, keys: [...keys[x.c]].slice(0, 80) })) });
  }
  if (force || j !== syncWatch._last) { syncWatch._last = j; NATIVE.setBudget(j); }
}

/* ---------- okienka: kategoria i przesunięcie ---------- */
function openMove(t, f = "slack") {
  const b = budState(budNow()), src = [["free", b.free], ["slack", b.slack], ...b.rows.filter(x => x.c !== t).map(x => [x.c, x.left])].filter(x => x[1] >= 1 || x[0] === "slack"), x = b.rows.find(y => y.c === t), opt = (l, s) => l.map(([k, v]) => `<option value="${k}" ${k === s ? "selected" : ""}>${esc(envName(k))}${v === null ? "" : `: ${money(v)}`}</option>`).join("");
  openSheet("Przesuń pieniądze", `Tylko w ${MON_LOC[+b.mo.slice(5, 7) - 1]}. Stałe kwoty się nie zmienią.`, `
    <div class="field"><span>Skąd</span><select class="inp" id="mvF" style="width:66%">${opt([...src, ["buffer", bufferPot()], ["save", b.save]], f)}</select></div>
    <div class="field"><span>Dokąd</span><select class="inp" id="mvT" style="width:66%">${opt([...b.rows.map(y => [y.c, y.left]), ["slack", b.slack], ["buffer", b.buffer], ["save", b.save]], t)}</select></div>
    <div class="field"><span>Kwota (zł)</span><input class="inp" id="mvA" type="number" inputmode="numeric" min="1" value="${x && x.left < 0 ? Math.ceil(-x.left) : ""}" style="width:130px"></div>
    <div style="height:10px"></div><button class="btn" data-p="movedo">Przesuń</button>`);
}
const addMoves = (l, msg) => { const mo = budNow(), was = S.bud.mv[mo] || []; S.bud.mv[mo] = [...was, ...l.map(x => ({ ...x, at: Date.now() }))]; done(); toast(msg, () => { S.bud.mv[mo] = was; save(); render(); }); };
// nowa wersja od danego miesiąca; wcześniejsze zostają, jak były
function putVersion(from, ch) { const old = S.bud.v.filter(x => x.from < from), cur = Fin.budgetAt({ v: S.bud.v }, from); const { moved, free, ...v } = { ...cur, ...ch, from }; S.bud.v = [...old, v]; }

/* ---------- kalkulator i szablony ---------- */
const budRaw = ex => { const P = S.plan || modelNow() && { income: planGuess(), goal: 0, start: "0000-00", guess: true }; return P ? planModel({ ...P, raw: 1, ...ex }) : null; };
function tplDraft(kind) {
  const m = budRaw(), ok = m && !m.few, base = S.bud ? Fin.budgetAt({ v: S.bud.v }, budNow()) : null, income = base?.income || S.plan?.income || planGuess() || 0;
  const d = { income, save: base ? base.save : ok && m.goal ? Math.round(m.need) : 0, reserve: base ? base.reserve : ok ? m.reserve || yearlyShare(m) : 0, buffer: base?.buffer || 0, pay: base?.pay ? { ...base.pay } : null, cut: {}, slack: 0, env: {}, from: budNow() > calMonth() ? budNow() : +isoDay(new Date()).slice(8, 10) > 15 && !S.bud ? Fin.shiftMonth(calMonth(), 1) : calMonth(), base: ok ? Object.fromEntries(m.cats.map(x => [x.c, x.base])) : {} };
  if (kind === "edit" && base) return { ...d, slack: base.slack, cut: { ...base.cut }, env: { ...base.env } };
  if (kind === "empty" || !ok) return d;
  const x = m;
  for (const y of x.cats) { const v = kind === "usual" ? r10(y.base) : y.target; if (v > 0 && y.c !== "unknown") d.env[y.c] = Math.round(v); }
  d.slack = r10(kind === "usual" ? d.income * .03 : x.slack); return d;
}
const bdSum = d => Fin.sum(Object.values(d.env)), bdFree = d => Math.round(d.income - d.save - (d.buffer || 0) - d.reserve - d.slack - bdSum(d));
function bdOut(d) {
  const f = bdFree(d), parts = [["Kategorie", bdSum(d), "p1"], ["Oszczędności", d.save, "p2"], ["Awaryjne", d.buffer || 0, "p3"], ["Luz i opłaty roczne", d.slack + d.reserve, "p4"]], all = Math.max(d.income, Fin.sum(parts.map(p => p[1])), 1);
  return `<div class="hero-label">${f < 0 ? "Rozdzielone za dużo" : "Zostało do rozdzielenia"}</div><div class="hero-num ${f < 0 ? "bad" : ""}" style="font-size:32px;line-height:40px">${money(Math.abs(f))}</div><div class="stack" aria-hidden="true">${parts.map(([, v, k]) => `<i class="${k}" style="width:${(v / all * 100).toFixed(1)}%"></i>`).join("")}</div><div class="stackleg">${parts.map(([n, v, k]) => `<span><i class="${k}"></i>${n} <b>${money(v)}</b></span>`).join("")}</div>`;
}
const bdSub = (d, c) => d.cut?.[c] ? `ścięte o ${money(d.cut[c])}` : needOf(c) ? "z Twojej listy" : d.base[c] >= 1 ? `zwykle ${money(d.base[c])}` : "zobacz, skąd";
const bdGroup = c => needOf(c) ? 0 : FIXENV.includes(c) ? 1 : 2, BDG = ["Tenis, dojazdy i inne z listy", "Rachunki i stałe", "Na co dzień"];
const bdHead = (d, g) => `${BDG[g]}: ${money(Fin.sum(Object.keys(d.env).filter(c => bdGroup(c) === g).map(c => d.env[c])))}`;
function bdFix(d) {
  const f = bdFree(d);
  return f < 0 ? `<div class="card"><h2>Brakuje ${money(-f)}</h2><p class="mini-sub">Zmniejsz coś sam albo:</p><button class="btn ghost" data-p="bdfit">Zetnij kategorie</button>${d.save + f >= 0 ? `<button class="btn ghost" data-p="bdless">Odłóż mniej: ${money(d.save + f)}</button>` : ""}</div>` : f >= 10 ? `<div class="card"><h2>Zostaje ${money(f)}</h2><button class="btn ghost" data-p="bdsave">Dołóż do oszczędności</button></div>` : "";
}
function bdPaint(c) {
  if (ui.page !== "budedit") return; const d = ui.bd; $("#bdOut").innerHTML = bdOut(d); $("#bdFix").innerHTML = bdFix(d); $("#bdSum").textContent = money(bdSum(d));
  BDG.forEach((_, g) => { const h = $("#bdG" + g); if (h) h.textContent = bdHead(d, g); }); const s = c && $("#bdS-" + c); if (s && c in d.env) s.textContent = bdSub(d, c);
}
function budEditView() {
  const d = ui.bd ||= tplDraft(S.bud ? "edit" : "goal"), f = (k, n, sub) => `<div class="field"><span>${n}${sub ? `<span class="mini-sub" style="display:block">${sub}</span>` : ""}</span><input class="inp" data-bd="${k}" type="number" inputmode="numeric" min="0" value="${Math.round(d[k]) || ""}" placeholder="0" aria-label="${n}" style="width:110px"></div>`;
  const cs = Object.keys(d.env).filter(c => c === "rare" || CATS[c]).sort((a, b) => d.env[b] - d.env[a]), add = ["rare", ...SPEND_CATS].filter(c => !(c in d.env) && c !== "unknown" && !("rare" in d.env && RARE.includes(c) && !d.base[c])), step = v => v >= 400 ? 50 : 10;
  const row = c => `<div class="bdrow"><button class="bdname" data-p="env" data-a="draft" data-v="${c}">${planIco(c)}<span>${esc(planName(c))}<small id="bdS-${c}">${bdSub(d, c)}</small></span>${svg("chevR")}</button><button class="stepb" data-p="bdstep" data-v="${c}" data-a="-${step(d.env[c])}" aria-label="Mniej: ${esc(planName(c))}">−</button><input class="inp" id="bd-${c}" data-bdc="${c}" aria-label="${esc(planName(c))}, kwota" type="number" inputmode="numeric" min="0" value="${Math.round(d.env[c])}"><button class="stepb" data-p="bdstep" data-v="${c}" data-a="${step(d.env[c])}" aria-label="Więcej: ${esc(planName(c))}">+</button><button class="stepb del" data-p="bddel" data-v="${c}" aria-label="Usuń z budżetu: ${esc(planName(c))}">${svg("trash")}</button></div>`;
  const erow = c => `<div class="bdrow edit"><span class="bdname">${planIco(c)}<span>${esc(planName(c))}<small>${money(d.env[c])}</small></span></span><button class="stepb txt" data-p="bdswap" data-v="${c}" aria-label="Podmień: ${esc(planName(c))}">Podmień</button><button class="stepb" data-p="bddel" data-v="${c}" aria-label="Usuń z budżetu: ${esc(planName(c))}">${svg("trash")}</button></div>`;
  const groups = BDG.map((_, g) => [g, cs.filter(c => bdGroup(c) === g)]).filter(x => x[1].length);
  return `${backBtn()}<div class="card simtop" id="bdOut" aria-live="polite">${bdOut(d)}</div>
  <div id="bdFix" aria-live="polite">${bdFix(d)}</div>
  <div class="card"><h2>Zacznij od gotowego</h2><button class="btn" data-p="tpl" data-v="mine">Ułóż za mnie</button><div class="chips-wrap" style="margin:10px 0 0"><button class="choice" data-p="tpl" data-v="goal">${svg("flag")}Pod mój cel</button><button class="choice" data-p="tpl" data-v="usual">${svg("chart")}Jak zwykle</button><button class="choice" data-p="tpl" data-v="empty">Od zera</button></div><p class="mini-sub" style="margin-top:8px">Nic się nie zmieni, dopóki nie zapiszesz.</p></div>
  ${payCard(d)}
  <div class="card"><h2>Zanim zaczniesz wydawać</h2>${f("save", "Oszczędności", quitInfo() ? `w tym ok. ${money(quitInfo().day * 30)} z papierosów` : "odkładasz zaraz po wypłacie")}${f("buffer", "Awaryjne", "na nagłe sprawy, ani wydatki, ani oszczędności")}${f("reserve", "Opłaty raz w roku", "ubezpieczenia, planowane zakupy")}${f("slack", "Luz", "drobiazgi bez kategorii")}</div>
  <div class="card"><h2>Kategorie</h2><div class="seg" style="margin:0 0 10px"><button data-p="bdmode" data-v="" aria-pressed="${!ui.bdedit}">Kwoty</button><button data-p="bdmode" data-v="1" aria-pressed="${!!ui.bdedit}">Podmień</button></div><p class="mini-sub">${ui.bdedit ? "Podmiana przenosi kwotę na inną kategorię." : "Stuknij nazwę, żeby zobaczyć, skąd kwota. Kosz usuwa kategorię tylko z budżetu, wpisy zostają."}</p>${groups.map(([g, l]) => `<h4 class="sh" id="bdG${g}">${bdHead(d, g)}</h4>${l.map(ui.bdedit ? erow : row).join("")}`).join("")}
    <table class="tbl sumtbl"><tbody><tr class="total"><th scope="row">Suma kategorii</th><td id="bdSum">${money(bdSum(d))}</td></tr></tbody></table>
    <details class="adds" ${ui.bdedit ? "open" : ""}><summary>${svg("plus")}Dodaj kategorię</summary><div class="chips-wrap">${add.map(c => `<button class="choice" data-p="bdadd" data-v="${c}">${svg(c === "rare" ? "tag" : CATS[c].icon)}${esc(planName(c))}</button>`).join("")}<button class="choice" data-newcat="bd">${svg("plus")}Nowa własna</button></div></details></div>
  <div class="field"><span>Obowiązuje od</span><select class="inp" id="bdFrom" style="width:55%">${[...new Set([d.from, calMonth(), Fin.shiftMonth(calMonth(), 1), Fin.shiftMonth(calMonth(), 2)])].sort().map(m => `<option value="${m}" ${m === d.from ? "selected" : ""}>${mName(m)}</option>`).join("")}</select></div>
  <button class="btn" data-p="budsave" style="margin:8px 0 16px">Zapisz budżet</button>${S.bud ? `<button class="btn ghost" data-p="buddel" style="color:var(--red);margin-bottom:16px">Usuń budżet</button>` : ""}`;
}
// wstawia kategorię do kalkulatora; z from podmienia: kwota i miejsce przechodzą na nową
function bdPut(c, from) {
  const e = ui.bd.env; if (c in e) return;
  if (from && from in e) { ui.bd.env = Object.fromEntries(Object.entries(e).map(([k, v]) => [k === from ? c : k, v])); if (ui.bd.cut) delete ui.bd.cut[from]; }
  else { e[c] = 0; e[c] = suggest(c, e).v; }
}
function openSwap(c) {
  const env = ui.bd.env, l = ["rare", ...SPEND_CATS].filter(k => !(k in env) && k !== "unknown");
  openSheet(`Podmień: ${esc(planName(c))}`, `${money(env[c])} miesięcznie przejdzie na wybraną kategorię`, `
    <div class="chips-wrap">${l.map(k => `<button class="choice" data-p="bdswapdo" data-v="${k}" data-a="${c}">${svg(k === "rare" ? "tag" : CATS[k].icon)}${esc(planName(k))}</button>`).join("")}<button class="choice" data-newcat="bd" data-id="${c}">${svg("plus")}Nowa własna</button></div>
    <p class="tiptext dim">Zmienia się tylko budżet. Wydatki z „${esc(planName(c))}” dalej będą miały swoją kategorię, ale bez kwoty w budżecie zejdą z luzu.</p>`);
}
// liczby startowe dla „Mój miesiąc”; po wstawieniu każdą zmienia się w kategorii
const TPL = { court: 10, courtP: 85, coach: 2, coachP: 150, balls: 50, go: 12, goKm: 45, far: 4, farKm: 95, use: 9, price: 6.5 };
// w okienku kategorii: potrzeby, jak mocno ciąć, podwyżki
const needText = x => `${String(x.k).replace(".", ",")}× w ${x.per === "w" ? "tygodniu" : "miesiącu"} ${x.km ? `po ${String(x.km / 2).replace(".", ",")} km w jedną stronę` : `po ${money(x.price)}`}`;
function budgetTools(m, x) {
  const c = x.c, l = S.needs[c] || [], mode = S.keep[c] ? "keep" : S.more[c] ? "more" : "", need = needOf(c), left = x.target - need;
  const rises = FIXEDCAT.includes(c) ? priceRises(365).filter(r => r.cat === c) : [];
  return `${NONEED.includes(c) ? "" : x.brief ? `<button class="btn ghost" data-p="need" data-v="${c}" data-a="" style="margin-top:10px">${svg("plus")}${c === "fuel" ? "Dodaj trasę" : need ? "Dodaj kolejną pozycję" : "Policz z liczby razy i ceny"}</button>` : `<h4 class="sh">Potrzeby${need ? `: ${money(need)} miesięcznie` : ""}</h4>${l.map((n, i) => `<button class="payrow" data-p="need" data-v="${c}" data-a="${i}"><span>${esc(n.n)}, ${needText(n)}</span><span class="num">${money(needCost(n))}</span></button>`).join("")}
    ${need ? `<p class="tiptext dim">${left < 0 ? `Limit jest o ${money(-left)} za mały na te potrzeby.` : `Na resztę zostaje ${money(left)}${c === "fuel" && S.car ? `, czyli ok. ${Math.floor(left / kmCost(1) / 10) * 10} km` : ""}.`}</p>` : ""}
    <button class="btn ghost" data-p="need" data-v="${c}" data-a="">${svg("plus")}${c === "fuel" ? "Dodaj trasę" : "Dodaj potrzebę"}</button>`}
    ${rises.map(r => `<p class="tiptext">${esc(r.name)} podrożał: ${money(r.was, true)} → ${money(r.now, true)} od ${shortDate(r.since)}.</p>`).join("")}
    ${["unknown", "rare"].includes(c) || x.own ? "" : `<h4 class="sh">Jak ciąć tę kategorię</h4><div class="seg">${[["keep", "Nie tnij"], ["", "Normalnie"], ["more", "Mocniej"]].map(([v, n]) => `<button data-p="cutmode" data-a="${c}" data-v="${v}" aria-pressed="${mode === v}">${n}</button>`).join("")}</div>`}`;
}
// wynik na bieżąco, żeby było widać, czy kilometry nie są wpisane podwójnie
function needOut(fuel, n = null) {
  if (!n) return ""; const each = fuel ? Fin.tripCost(1, n.v * 2, n.use, n.lit) : n.v, k = perMonth(n); return each > 0 && k > 0 ? `${fuel ? `${num1(n.v * 2)} km tam i z powrotem, ` : ""}${money(each)} za raz, razem <b>${money(each * k)}</b> miesięcznie.` : "";
}
function needLive() { const el = $("#neOut"); if (!el) return; const fuel = !!$("#neKm"), v = id => $(id) ? numOf(id) || 0 : 0; el.innerHTML = needOut(fuel, { v: v(fuel ? "#neKm" : "#nePrice"), k: v("#neK"), per: $("#nePer [aria-pressed=true]")?.dataset.v || "m", use: v("#neUse"), lit: v("#neLit") }); }
document.addEventListener("input", e => { if (/^ne[KUPL]/.test(e.target.id)) needLive(); }); document.addEventListener("click", e => { if (e.target.closest("#nePer")) needLive(); });
function openNeed(c, i) {
  const x = i === "" ? null : S.needs[c]?.[+i], fuel = c === "fuel", m = planModel(), n = m?.months ? m.list.filter(t => t.cat === c && t.amount < 0 && m.months.includes(monthKey(t.date))).length / m.months.length : 0, inp = (id, v, ph, w = 120) => `<input class="inp" id="${id}" type="number" inputmode="decimal" step="any" min="0" value="${v ?? ""}" placeholder="${ph}" style="width:${w}px">`;
  openSheet(x ? "Zmień potrzebę" : fuel ? "Stała trasa" : `Potrzeba: ${esc(CATS[c].name.toLowerCase())}`, fuel ? "Policzę, ile paliwa naprawdę potrzebujesz." : `Ostatnio średnio ${String(Math.round(n * 10) / 10).replace(".", ",")}× w miesiącu${n && m ? ` po ok. ${money(ticket(m, c))}` : ""}.`, `
    <div class="field"><span>Nazwa</span><input class="inp" id="neName" maxlength="40" value="${esc(x?.n || "")}" placeholder="${fuel ? "np. do dziewczyny, na tenis" : c === "tennis" ? "np. hala" : "np. raz w tygodniu"}" style="width:62%"></div>
    <div class="field"><span>Ile razy</span>${inp("neK", x?.k, "np. 2", 100)}</div>
    <div class="seg" id="nePer" style="margin:8px 0">${[["w", "W tygodniu"], ["m", "W miesiącu"]].map(([v, t]) => `<button data-p="press" data-v="${v}" aria-pressed="${(x?.per || "w") === v}">${t}</button>`).join("")}</div>
    ${fuel ? `<div class="field"><span>Km w jedną stronę</span>${inp("neKm", x?.km && x.km / 2, "np. 45")}</div><div class="field"><span>Spalanie (l/100 km)</span>${inp("neUse", S.car?.use, "np. 7")}</div><div class="field"><span>Cena litra (zł)</span>${inp("neLit", S.car?.price, "z paragonu")}</div>` : `<div class="field"><span>Kwota za raz (zł)</span>${inp("nePrice", x?.price, "np. 100")}</div>`}
    <div id="neOut" class="tiptext" style="margin:10px 0"></div><button class="btn" data-p="needsave" data-v="${c}" data-a="${i}">Zapisz</button>${x ? `<button class="btn ghost" data-p="needdel" data-v="${c}" data-a="${i}" style="color:var(--red)">Usuń</button>` : ""}`);
}

/* ---------- podwyżki stałych opłat ---------- */
function priceRises(days) {
  const from = addDays(isoDay(new Date()), -days);
  return upcoming(true).filter(b => !b.off && !b.own).map(b => ({ b, r: Fin.priceRise(b.pays.map(t => ({ date: t.date, amount: -t.amount }))) })).filter(x => x.r && x.r.since >= from).map(({ b, r }) => ({ ...r, id: b.id, name: b.name, cat: b.cat, every: b.every || 1 }));
}
const priceTips = () => priceRises(60).map(r => ({ id: `price:${r.id}:${r.now}`, cat: r.cat, goCat: r.cat, icon: "bell", rank: 9e4, title: `${esc(r.name)} podrożał`, val: `+${money(r.diff, true)}`, sub: `${money(r.was, true)} → ${money(r.now, true)}`,
  why: [`Nowa kwota od ${shortDate(r.since)}. Wcześniej płaciłeś stale ok. ${money(r.was, true)}.`, `W rok to ok. ${money(r.diff * 12 / r.every)} więcej.`], todo: "Sprawdź, czy to podwyżka, czy dodatkowa usługa. Zapytaj o tańszy pakiet albo zrezygnuj, jeśli rzadko z tego korzystasz." }));

// zapis wersji budżetu od miesiąca d.from
function putBud(d) {
  const v = { from: d.from, income: d.income, save: d.save, reserve: d.reserve, slack: d.slack, buffer: Math.round(d.buffer || 0), ...(d.pay ? { pay: { ...d.pay } } : {}), cut: { ...d.cut }, env: Object.fromEntries(Object.entries(d.env).map(([c, x]) => [c, Math.round(x)])) };
  if (!S.bud || d.from < S.bud.start) S.bud = { mv: {}, carry: {}, seen: {}, ...S.bud, start: d.from, v: [v] }; else S.bud.v = [...S.bud.v.filter(x => x.from < d.from), v];
  if (d.pay?.inv > 0 && hasBiz()) { const { guess, ...c } = bizConf(); S.biz = { ...c, rate: d.pay.rate, zus: d.pay.zus }; } ui.sp = null;
  if (S.plan) S.plan = { ...S.plan, income: d.income, ...(S.plan.by || !d.save || Math.round(S.plan.goal / 12) === Math.round(d.save) ? {} : { goal: Math.round(d.save * 12) }) }; else if (d.save > 0) S.plan = { income: d.income, goal: Math.round(d.save * 12), start: d.from };
}

/* ---------- zdarzenia ---------- */
Object.assign(PAGES, { budedit: budEditView });
document.addEventListener("input", e => {
  const x = e.target, v = parseFloat(String(x.value).replace(",", ".")), D = x.dataset || {};
  if (!ui.bd || !D.bd && !D.bdc) return;
  if (D.bd) ui.bd[D.bd] = v >= 0 ? v : 0; else { ui.bd.env[D.bdc] = v >= 0 ? v : 0; delete ui.bd.cut?.[D.bdc]; }
  bdPaint(D.bdc);
});
document.addEventListener("change", e => {
  const x = e.target; if (!ui.bd) return;
  if (x.dataset?.bdc && x.value === "") { delete ui.bd.env[x.dataset.bdc]; render(); }
  else if (x.id === "bdFrom") ui.bd.from = x.value;
});
Object.assign(ACT, {
  desk: d => { if ($("#sheet").classList.contains("open")) closeSheet(); setDesk(d.v); }, bmstep: d => { ui.bm = Fin.shiftMonth(budMonth(), +d.v); if (ui.bm === budNow()) ui.bm = null; render(); },
  budstart: d => { if (d.v === "mine") { ui.bd = null; ACT.mine(); return; } ui.bd = tplDraft(d.v); openPage("budedit"); },
  budedit: () => { ui.bd = tplDraft(S.bud ? "edit" : "goal"); openPage("budedit"); },
  tpl: d => { if (d.v === "mine") { ACT.mine(); return; } ui.bd = { ...tplDraft(d.v), pay: ui.bd.pay, income: ui.bd.income, from: ui.bd.from }; render(); scrollTo(0, 0); toast("Szablon wstawiony"); },
  tpldo: () => {
    const t = S.tpl; if (!(t.use > 0 && t.use < 50) || !(t.price > 0 && t.price < 50)) { toast("Podaj spalanie i cenę litra"); return; }
    const mine = ["Kort", "Trening z trenerem", "Dojazd na tenis", "Dalsza trasa"], keep = c => (S.needs[c] || []).filter(x => !mine.includes(x.n)), put = (c, l) => { S.needs[c] = [...keep(c), ...l.filter(x => x.k > 0 && (x.km || x.price) > 0)]; if (!S.needs[c].length) delete S.needs[c]; };
    S.car = { use: t.use, price: t.price }; put("tennis", [{ n: mine[0], k: t.court, per: "m", price: t.courtP }, { n: mine[1], k: t.coach, per: "m", price: t.coachP }]); put("fuel", [{ n: mine[2], k: t.go, per: "m", km: t.goKm * 2 }, { n: mine[3], k: t.far, per: "m", km: t.farKm * 2 }]);
    for (const c of ["tennis", "fuel"]) if (!hasCat(c)) delete S.needs[c];
    save(); const from = ui.bd?.from; ui.bd = tplDraft("needs"); if (from) ui.bd.from = from; if (ui.page === "budedit") { closeSheet(); render(); scrollTo(0, 0); } else openPage("budedit"); toast("Szablon wstawiony, sprawdź kwoty");
  },
  bdstep: d => { const e = ui.bd.env; e[d.v] = Math.max(0, Math.round(e[d.v] + +d.a)); delete ui.bd.cut?.[d.v]; $("#bd-" + d.v).value = e[d.v]; bdPaint(d.v); },
  bdadd: d => { const c = d.v; ui.bd.env[c] = 0; ui.bd.env[c] = suggest(c, ui.bd.env).v; render(true); toast(`Dodane: ${planName(c)}`); }, bddel: d => { const was = { ...ui.bd.env }; delete ui.bd.env[d.v]; if (ui.page === "env") popLayer(); else { const y = scrollY; render(true); scrollTo(0, y); } toast(`Poza budżetem: ${planName(d.v)}`, () => { if (!ui.bd) return; ui.bd.env = was; const y = scrollY; render(true); scrollTo(0, y); }); },
  // od oglądanego miesiąca w przód; wcześniejsze miesiące i wpisy zostają, a kwota wraca do nierozdzielonych
  envdel: d => {
    const c = d.v, mo = budMonth(), was = structuredClone(S.bud), a = budState(mo)?.rows.find(x => x.c === c)?.limit || 0, drop = e => Object.fromEntries(Object.entries(e).filter(([k]) => k !== c)), later = S.bud.v.filter(x => x.from > mo).map(x => ({ ...x, env: drop(x.env) }));
    putVersion(mo, { env: drop(Fin.budgetAt({ v: S.bud.v }, mo).env) }); S.bud.v.push(...later); delete S.bud.carry[c];
    for (const m of Object.keys(S.bud.mv)) if (m >= mo) S.bud.mv[m] = S.bud.mv[m].map(x => ({ ...x, f: x.f === c ? "free" : x.f, t: x.t === c ? "free" : x.t })).filter(x => x.f !== x.t);
    save(); if (ui.page === "env") popLayer(); else render(); toast(`Usunięte z budżetu: ${planName(c)}${a >= 1 ? `. ${money(a)} do rozdzielenia` : ""}`, () => { S.bud = was; save(); render(); });
  },
  bdmode: d => { ui.bdedit = !!d.v; const y = scrollY; render(true); scrollTo(0, y); }, bdswap: d => openSwap(d.v),
  bdswapdo: d => { bdPut(d.v, d.a); render._dirty = true; closeSheet(); toast(`${planName(d.a)} → ${planName(d.v)}`); },
  bdless: () => { const f = bdFree(ui.bd), was = ui.bd.save; ui.bd.save = Math.max(0, ui.bd.save + f); render(true); toast(`Oszczędności: ${money(was)} → ${money(ui.bd.save)}`); },
  bdfit: () => {
    const d = ui.bd, f = bdFree(d); if (f >= 0) { toast("Już się mieści"); return; }
    trimDraft(d);
    render(); const r = bdFree(d); toast(r < 0 ? `Brakuje jeszcze ${money(-r)}. Zmniejsz odkładanie albo rachunki.` : "Dopasowane, rachunki i potrzeby bez zmian");
  },
  bdsave: () => { const f = bdFree(ui.bd); if (f < 1) { toast("Nie ma reszty do przełożenia"); return; } ui.bd.save += f; render(); toast(`Do oszczędności: +${money(f)}`); },
  budsave: () => {
    const d = ui.bd; if (!(d.income > 0)) { toast("Podaj przychód"); return; } if (!Object.keys(d.env).length) { toast("Dodaj choć jedną kategorię"); return; }
    const was = preSnap(); if (d.pre) preNeeds(d.pre); putBud(d);
    ui.bd = null; ui.bm = d.from > budNow() ? d.from : null; ui.dash = "budget"; save(); popLayer(); render();
    toast(bdFree(d) < 0 ? `Zapisane, ale rozdzielone o ${money(-bdFree(d))} za dużo` : "Budżet zapisany", () => preBack(was));
  },
  buddel: () => { const was = S.bud; S.bud = null; ui.bd = null; ui.bm = null; save(); popLayer(); render(); toast("Budżet usunięty", () => { S.bud = was; save(); render(); }); },
  move: d => openMove(d.v, d.a), cover: d => openCover(d.v),
  envsave: d => {
    const v = numOf("#enAmt"), b = Fin.budgetAt(S.bud, budMonth()); if (!(v >= 0)) { toast("Wpisz kwotę"); return; }
    if ($("#enHow [aria-pressed=true]")?.dataset.v === "one") { const x = Fin.r2(v - (b.env[d.v] || 0)); if (!x) { closeSheet(); return; } const mo = budMonth(), was = S.bud.mv[mo] || []; S.bud.mv[mo] = [...was, x > 0 ? { f: "free", t: d.v, a: x } : { f: d.v, t: "free", a: -x }]; done(); toast("Zmienione w tym miesiącu", () => { S.bud.mv[mo] = was; save(); render(); }); return; }
    const was = S.bud.v, shift = b.moved[d.v] || 0; putVersion(budMonth(), { env: { ...Fin.budgetAt({ v: S.bud.v }, budMonth()).env, [d.v]: Math.max(0, Math.round(v - shift)) } }); done(); toast(`${planName(d.v)}: ${money(v)} miesięcznie`, () => { S.bud.v = was; save(); render(); });
  },
  carry: (d, el) => { if (S.bud.carry[d.v]) delete S.bud.carry[d.v]; else S.bud.carry[d.v] = 1; el.setAttribute("aria-checked", String(!!S.bud.carry[d.v])); save(); render(); },
  movedo: () => { const f = $("#mvF").value, t = $("#mvT").value, a = numOf("#mvA"), b = budState(budNow()), have = f === "free" ? b.free : f === "buffer" ? bufferPot() : f === "slack" || f === "save" ? b[f] : b.rows.find(x => x.c === f)?.left; if (!(a > 0) || f === t) { toast(f === t ? "Wybierz dwa różne miejsca" : "Wpisz kwotę"); return; } if (a > have + .01) { toast(`Tam jest tylko ${money(Math.max(0, have))}`); return; } addMoves([{ f, t, a: Fin.r2(a) }], `Przesunięte: ${money(a)}`); },
  coverdo: () => { const { c, take } = ui.cover; addMoves(take.map(x => ({ f: x.c, t: c, a: x.a })), `Przesunięte: ${money(Fin.sum(take.map(x => x.a)))}`); },
  coversave: d => addMoves([{ f: "save", t: d.v, a: +d.a }], `Oszczędności w tym miesiącu: −${money(+d.a)}`),
  mvdel: d => { const mo = budMonth(), was = S.bud.mv[mo]; S.bud.mv[mo] = was.filter((_, i) => i !== +d.a); save(); render(); toast("Przesunięcie cofnięte", () => { S.bud.mv[mo] = was; save(); render(); }); },
  cutmode: d => { delete S.keep[d.a]; delete S.more[d.a]; if (d.v) S[d.v][d.a] = 1; save(); render(); if (ui.page !== "env") (S.bud ? openEnv : openPlanCat)(d.a); },
  need: d => openNeed(d.v, d.a),
  needsave: d => {
    const fuel = d.v === "fuel", n = $("#neName").value.trim(), k = numOf("#neK"), per = $("#nePer [aria-pressed=true]").dataset.v, v = numOf(fuel ? "#neKm" : "#nePrice"); if (!n || !(k > 0) || !(v > 0)) { toast(fuel ? "Podaj nazwę, ile razy i kilometry" : "Podaj nazwę, ile razy i kwotę"); return; }
    if (fuel) { const use = numOf("#neUse"), price = numOf("#neLit"); if (!(use > 0 && use < 50) || !(price > 0 && price < 50)) { toast("Podaj spalanie i cenę litra"); return; } S.car = { use, price }; }
    const x = { n, k, per, ...(fuel ? { km: v * 2 } : { price: v }) }, l = S.needs[d.v] ||= []; if (d.a === "") l.push(x); else l[+d.a] = x; afterNeed(d.v); toast(`Potrzeba: ${money(needCost(x))} miesięcznie`);
  },
  needdel: d => { const x = S.needs[d.v].splice(+d.a, 1)[0]; if (!S.needs[d.v].length) delete S.needs[d.v]; if (ui.page === "env") afterNeed(d.v); else done(); toast("Usunięte", () => { (S.needs[d.v] ||= []).splice(+d.a, 0, x); if (ui.page === "env") afterNeed(d.v); else { save(); render(); } }); },
  splitdone: d => { const was = S.split; S.split = d.a; save(); render(); toast("Wypłata podzielona", () => { S.split = was; save(); render(); }); },
});
