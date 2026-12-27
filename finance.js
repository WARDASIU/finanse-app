/* Silnik obliczeń finansowych: same funkcje na liczbach, bez ekranu i bez zapisu.
   Dzięki temu każdy wzór ma test w tests/finance.test.cjs (node --test tests/). */
(function (root) {
  "use strict";
  const sum = a => a.reduce((x, y) => x + y, 0);
  const mean = a => a.length ? sum(a) / a.length : 0;
  const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.floor((s.length - 1) / 2)]; };
  const sd = a => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(sum(a.map(x => (x - m) ** 2)) / (a.length - 1)); };
  const r2 = x => Math.round((x + Number.EPSILON) * 100) / 100;
  // typowe odchylenie odporne na pojedynczy skok (MAD)
  const spread = a => { const m = median(a); return 1.48 * median(a.map(x => Math.abs(x - m))); };

  /* ---------- miesiące „RRRR-MM” ---------- */
  const shiftMonth = (m, n) => { const i = +m.slice(0, 4) * 12 + +m.slice(5, 7) - 1 + n; return `${Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, "0")}`; };
  // ile miesięcy od a do b, licząc oba
  const monthSpan = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7)) + 1;

  /* ---------- salda ---------- */
  // Saldo po najnowszej operacji. Kolejność w obrębie dnia bywa różna, więc szukamy końca łańcucha:
  // operacji, po której żadna inna nie zaczyna się od jej salda.
  function chainEnd(list, newest) {
    const l = list.filter(t => Number.isFinite(t.balance)); if (!l.length) return null;
    const D = l.reduce((m, t) => (newest ? t.date > m : t.date < m) ? t.date : m, l[0].date), day = l.filter(t => t.date === D);
    const link = newest ? day.map(t => r2(t.balance - t.amount)) : day.map(t => r2(t.balance));
    const ends = day.filter(t => !link.includes(newest ? r2(t.balance) : r2(t.balance - t.amount)));
    // łańcuch zamknięty w kółko (np. −25 i +25): decyduje kolejność w pliku, w ING od najnowszej
    const newestFirst = l[0].date >= l[l.length - 1].date;
    return ends.length === 1 ? ends[0] : newest === newestFirst ? day[0] : day[day.length - 1];
  }
  function lastBalance(list) { const t = chainEnd(list, true); return t && { date: t.date, amount: r2(t.balance) }; }
  // Czy historia konta jest kompletna: saldo początkowe + wszystkie operacje = saldo końcowe. Zwraca różnicę.
  function balanceGap(list) {
    const l = list.filter(t => Number.isFinite(t.balance)); if (l.length < 2) return 0;
    const a = chainEnd(l, false), b = chainEnd(l, true);
    return r2(b.balance - (a.balance - a.amount) - sum(l.map(t => t.amount)));
  }
  // Stan konta dziś = ostatnie saldo z banku + wpisy późniejsze niż to saldo (powiadomienia, wpisane ręcznie)
  const accountBalance = (anchor, later) => r2(anchor.amount + sum(later.filter(t => t.date > anchor.date || t.date === anchor.date && (t.at || 0) > (anchor.at || 0)).map(t => t.amount)));
  // Portfel: stan początkowy + ruchy od dnia startu
  const walletBalance = (start, moves) => r2(start.open + sum(moves.filter(t => t.date >= start.since).map(t => t.delta)));

  /* ---------- prognoza miesiąca ---------- */
  // hist: [{kategoria: suma}] z pełnych miesięcy. Wydane do dziś + mediana kategorii na resztę miesiąca.
  // Mediana, bo jeden duży zakup w historii ani w tym miesiącu nie może się mnożyć na kolejne dni.
  function forecastMonth(hist, now, day, len, fixed) {
    if (hist.length < 3) return null;
    const cats = {};
    for (const c of new Set([...Object.keys(now), ...hist.flatMap(h => Object.keys(h))])) {
      const med = Math.max(0, median(hist.map(h => h[c] || 0))), n = now[c] || 0;
      cats[c] = fixed.includes(c) ? Math.max(n, med) : n + med * (len - day) / len;
    }
    return { cats, total: sum(Object.values(cats)) };
  }

  /* ---------- prognoza wielu miesięcy ---------- */
  // spend: zwykły miesiąc bez opłat rzadszych niż co miesiąc; extra: {miesiąc: kwota} z kalendarza (ubezpieczenia, planowane zakupy)
  function forecastMonths({ from, n, income, spend, extra = {} }) {
    let cum = 0; const rows = [];
    for (let i = 0; i < n; i++) { const m = shiftMonth(from, i), out = spend + (extra[m] || 0), saved = income - out; cum += saved; rows.push({ m, income, spend: out, extra: extra[m] || 0, saved, cum }); }
    return rows;
  }
  // Przedział, w którym wynik mieści się w ok. 8 na 10 przypadków: wahania miesięcy + niepewność samej średniej
  function band(totals, n) { const k = totals.length; return k < 2 ? 0 : 1.28 * sd(totals) * Math.sqrt(n + n * n / k); }
  function reliability(totals) {
    const k = totals.length, cv = mean(totals) ? sd(totals) / mean(totals) : 1;
    const lvl = (k >= 12 ? 2 : k >= 6 ? 1 : 0) - (cv > .3 ? 1 : 0);
    return ["low", "mid", "high"][Math.max(0, lvl)];
  }

  /* ---------- cel ---------- */
  const planMonths = P => P.by && P.start && P.start.length === 7 ? Math.max(1, monthSpan(P.start, P.by)) : 12;
  const required = (goal, done, monthsLeft) => monthsLeft > 0 ? Math.max(0, (goal - done) / monthsLeft) : Math.max(0, goal - done);
  // Cele dostają pieniądze po kolei: drugi zaczyna się napełniać, gdy pierwszy jest gotowy
  function goalDates(goals, monthly, from) {
    let queue = 0;
    return goals.map(g => {
      const left = Math.max(0, g.amount - (g.saved || 0)); queue += left;
      const months = !left ? 0 : monthly > 0 ? Math.ceil(queue / monthly) : null;
      const date = months === null ? null : months ? shiftMonth(from, months - 1) : from;
      return { ...g, left, pct: Math.min(100, g.amount ? (g.saved || 0) / g.amount * 100 : 0), months, date, late: !!(g.by && left && (date === null || date > g.by)), need: g.by && left ? required(g.amount, g.saved || 0, Math.max(1, monthSpan(from, g.by))) : 0 };
    });
  }

  /* ---------- podział budżetu ---------- */
  // Brakującą kwotę rozkładamy według tego, ile z kategorii realnie da się uciąć. Własny limit i „nie tnij” są nietykalne.
  function allocate(cats, budget) {
    const out = cats.map(x => {
      // need: tyle musi się zmieścić (np. trasy × paliwo), niżej limit nie zejdzie; more: użytkownik pozwala ciąć mocniej
      const base = mean(x.hist), best = Math.min(...x.hist), need = x.need || 0, want = Math.max(base, need), flex = x.more ? Math.min(.85, x.flex * 1.8) : x.flex;
      let can = Math.max(base * flex, Math.min(base - best, base * flex * 1.5));
      if (need) can = Math.min(want - need, Math.max(can, Math.min((want - need) * .5, want * .4))); // znamy potrzebę, więc reszta jest z wyboru
      if (x.own != null || x.keep) can = 0;
      return { ...x, base, best, need, want, can };
    });
    const gap = sum(out.map(x => x.own ?? x.want)) - budget, pool = sum(out.map(x => x.can)), k = gap > 0 ? Math.min(1, gap / Math.max(1, pool)) : 0;
    for (const x of out) { x.target = x.own ?? (x.can * k > 0 ? Math.floor : Math.ceil)((x.want - x.can * k) / 10) * 10; if (x.target < x.need && x.own == null) x.target = Math.ceil(x.need / 10) * 10; x.cut = x.base - x.target; }
    return { cats: out, gap, pool, k };
  }

  /* ---------- ocena wydatku ---------- */
  // Nie ma sztywnych procentów: liczy się, czy cel się domyka i jaka część luki siedzi w tej kategorii.
  function assess(x, { income, need, saving }) {
    const share = income > 0 ? x.base / income : 0, gap = Math.max(0, need - saving), over = x.proj - x.base, one = Math.min(Math.max(0, x.oneOff || 0), Math.max(0, over));
    const regular = over - one, tol = Math.max(50, x.base * .15, spread(x.hist || [])), up = regular > tol, part = gap > 0 ? Math.min(x.can, gap) / gap : 0;
    let status = over > tol ? "raised" : "ok";
    if (gap > 0) {
      if (x.can >= 50 && part >= .15 || up && regular >= gap * .1) status = "review";
      if (x.can >= 100 && part >= .3 || up && regular >= gap * .3) status = "threat";
      if (x.keep && !up) status = over > tol ? "raised" : "ok"; // świadoma decyzja użytkownika
    }
    return { status, share, gap, over, oneOff: one, regular, up, part };
  }
  // dwa rozsądne kroki cięcia, zaokrąglone; dla dużych kategorii 200 i 400 zł
  function cutSteps(base) { if (base >= 800) return [200, 400]; const s = Math.max(10, Math.round(base * .2 / 10) * 10); return base < 40 ? [] : [s, s * 2]; }

  /* ---------- „co jeśli” ---------- */
  function scenario({ income, cats, set = {}, incomePct = 0, buy = 0, months = 12, horizon = 12, extra = 0 }) {
    const usual = sum(cats.map(x => x.base)), changed = sum(cats.map(x => set[x.c] ?? x.base)), n = Math.min(months, horizon);
    const inc = income * (1 + incomePct / 100), monthly = inc - changed, before = income - usual;
    const total = monthly * n + (inc - usual) * (horizon - n) - buy - extra, base = before * horizon - extra;
    return { monthly, before, total, base, diffMonth: monthly - before, diffTotal: total - base };
  }
  const levels = cats => ({ now: {}, mid: Object.fromEntries(cats.map(x => [x.c, x.base - x.can / 2])), max: Object.fromEntries(cats.map(x => [x.c, x.base - x.can])) });

  /* ---------- wiele lat ---------- */
  // Bez założonego zysku: ret domyślnie 0. real: ile to będzie warte w dzisiejszych pieniądzach.
  function longTerm({ start = 0, income, spend, years, raise = 0, infl = 0, ret = 0, buys = [] }) {
    let v = start; const rows = [];
    for (let y = 1; y <= years; y++) {
      const s = income * (1 + raise / 100) ** (y - 1) - spend * (1 + infl / 100) ** (y - 1);
      for (let i = 0; i < 12; i++) v = v * (1 + (v > 0 ? ret : 0) / 1200) + s;
      v -= sum(buys.filter(b => b.year === y).map(b => b.amount));
      rows.push({ y, saved: s * 12, total: v, real: v / (1 + infl / 100) ** y });
    }
    return rows;
  }

  /* ---------- wydatki jednorazowe i zakończone zobowiązania ---------- */
  // jednorazowy: co najmniej 400 zł, 4× typowa płatność w kategorii i sklep, w którym płacisz najwyżej 2 razy
  function oneOffs(txs) {
    const by = {}, shop = {}; for (const t of txs) { (by[t.cat] ||= []).push(t.amount); shop[t.mkey] = (shop[t.mkey] || 0) + 1; }
    return new Set(txs.filter(t => t.amount >= 400 && t.amount >= 4 * median(by[t.cat]) && shop[t.mkey] <= 2).map(t => t.id));
  }
  // co najmniej 4 równe płatności co miesiąc, a od ostatniej płatności temu odbiorcy minęło ponad 55 dni (np. spłacony kredyt; zmiana ceny się nie liczy)
  function ended(txs, end) {
    const by = {}, last = {}, out = new Set(), days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
    for (const t of txs) { (by[t.mkey + "|" + Math.round(t.amount / 5)] ||= []).push(t); if (!(last[t.mkey] > t.date)) last[t.mkey] = t.date; }
    for (const l of Object.values(by)) {
      if (l.length < 4 || l[0].amount < 100) continue;
      const d = l.map(t => t.date).sort(), gaps = d.slice(1).map((x, i) => days(d[i], x));
      if (gaps.filter(g => g >= 25 && g <= 36).length >= gaps.length * .75 && days(last[l[0].mkey], end) > 55) for (const t of l) out.add(t.id);
    }
    return out;
  }
  // zmiana średniej: ostatnie n miesięcy wobec n wcześniejszych
  function change(a, n = 3) { if (a.length < 2 * n) return null; const x = mean(a.slice(-n)), y = mean(a.slice(-2 * n, -n)); return { now: x, before: y, diff: x - y, pct: y ? (x - y) / y * 100 : 0 }; }

  /* ---------- luz w budżecie ---------- */
  // Najpierw tniemy kategorie, żeby zmieścić cel i luz. Gdy to nie wystarcza, zmniejsza się luz, a dopiero na końcu brakuje do celu.
  function budget({ cats, pool, slack }) {
    const r = allocate(cats, pool - slack), used = sum(r.cats.map(x => x.target)), left = pool - used;
    if (r.gap > 0 && left > slack) return { ...r, used, slack: left, short: 0, extra: 0 }; // końcówki z zaokrągleń limitów idą do luzu
    return { ...r, used, slack: Math.max(0, Math.min(slack, left)), short: Math.max(0, -left), extra: Math.max(0, left - slack) };
  }

  /* ---------- budżet kopertowy ---------- */
  // v: kolejne wersje budżetu {from, income, save, reserve, slack, env: {kategoria: kwota}}; miesiąc bierze ostatnią, która już obowiązuje,
  // więc zmiana od marca nie rusza stycznia. mv[miesiąc]: przesunięcia {f, t, a} ważne tylko w tym miesiącu.
  function budgetAt(b, month) {
    const v = b && b.v.filter(x => x.from <= month).sort((x, y) => x.from.localeCompare(y.from)).pop(); if (!v) return null;
    const o = { ...v, buffer: v.buffer || 0, env: { ...v.env }, moved: {} }, put = (k, a) => { if (k === "free" || !k) return; if (k === "slack" || k === "save" || k === "buffer") o[k] = r2(o[k] + a); else o.env[k] = r2((o.env[k] || 0) + a); o.moved[k] = r2((o.moved[k] || 0) + a); };
    for (const x of b.mv?.[month] || []) { put(x.f, -x.a); put(x.t, x.a); }
    o.free = r2(o.income - o.save - o.buffer - o.reserve - o.slack - sum(Object.values(o.env))); return o;
  }
  // Skąd wziąć brakującą kwotę. Najpierw nierozdzielone, potem luz, potem kategorie, którym zwykle i tak coś zostanie.
  // envs: {c, limit, spent, hard: jeszcze na pewno potrzebne, expect: typowa reszta miesiąca, flex, lock}. tight: trzeba się tam ograniczyć.
  function cover({ miss, free = 0, slack = 0, envs = [] }) {
    let left = Math.ceil(miss - .004); const take = [], add = (c, a, tight) => { a = Math.floor(Math.min(a, left)); if (a < 1) return; left -= a; const o = take.find(t => t.c === c); if (o) { o.a += a; o.tight = o.tight || tight; } else take.push({ c, a, tight }); };
    add("free", free, false); add("slack", slack, false);
    const l = envs.filter(x => !x.lock).map(x => ({ ...x, room: Math.floor(x.limit - x.spent - Math.max(x.hard || 0, x.expect || 0)), max: Math.floor(x.limit - x.spent - (x.hard || 0)) }));
    for (const x of l.filter(x => x.room >= 5).sort((a, b) => b.room - a.room || b.flex - a.flex).slice(0, 3)) add(x.c, x.room, false);
    for (const x of [...l].sort((a, b) => b.flex - a.flex)) { if (left < 1 || take.filter(t => t.c !== "free" && t.c !== "slack").length >= 3 && !take.some(t => t.c === x.c)) continue; const had = take.find(t => t.c === x.c)?.a || 0; add(x.c, Math.min((x.expect || 0) * x.flex, x.max - had), true); }
    return { take, rest: left };
  }
  // stan kategorii: over przekroczona, near blisko limitu, pace w tym tempie nie wystarczy
  function envState({ limit, spent, fixed, day = 1, pays = 0, after = 0, biggest = 0, warn = 80 }) {
    if (spent > limit + .5) return "over";
    if (fixed || !(limit > 0)) return "ok";
    if (warn && spent >= limit * warn / 100) return "near";
    if (warn && day >= 7 && pays >= 3 && biggest < limit * .6 && spent + after > limit + Math.max(20, limit * .05)) return "pace";
    return "ok";
  }
  // koszt paliwa: ile razy, km w obie strony, l/100 km, cena litra
  const tripCost = (times, km, use, price) => times * km / 100 * use * price;

  /* ---------- podział wypłaty ---------- */
  // Kolejność przy za małej kwocie: podatki, rachunki, życie, opłaty roczne, cel. Nadwyżka ponad plan idzie do celu.
  function split({ amount, tax = 0, bills = 0, life = 0, reserve = 0, goals = [] }) {
    let left = Math.max(0, amount); const take = v => { const x = Math.min(left, Math.max(0, v)); left = r2(left - x); return r2(x); };
    const out = { tax: take(tax), bills: take(bills), life: take(life), reserve: take(reserve), goals: [] }; out.save = left;
    for (const g of goals) { const v = take(g.left); if (v > 0) out.goals.push({ name: g.name, v }); }
    out.rest = left; return out;
  }

  /* ---------- podwyżki stałych opłat ---------- */
  // pays od najnowszej: {date, amount}. Nowa cena = ostatnie płatności w tej samej kwocie (±2%); poprzednia musi być stabilna, inaczej to nie cennik, tylko zużycie.
  function priceRise(pays) {
    if (pays.length < 4) return null;
    const now = pays[0].amount; let k = 0; while (k < pays.length && Math.abs(pays[k].amount - now) <= now * .02) k++;
    const old = pays.slice(k, k + 6).map(p => p.amount); if (old.length < 3) return null;
    if (pays[k - 1].amount - pays[k].amount < Math.max(1, pays[k].amount * .03)) return null; // bez skoku to kurs waluty, nie nowa cena
    const was = median(old), diff = r2(now - was); if (old.filter(v => Math.abs(v - was) <= was * .03).length < old.length * .75) return null;
    return diff >= Math.max(1, was * .03) ? { was: r2(was), now: r2(now), diff, since: pays[k - 1].date, times: k } : null;
  }

  /* ---------- OKI (Dz.U. 2026 poz. 1098) ---------- */
  // Art. 23: średnia = suma dziennych wycen / liczba dni roku, w których konto istniało. Dni po „dziś” liczą się po ostatniej znanej wartości.
  // vals: wpisane wartości {date, v, x}, x = część bez zwolnienia; moves: wpłaty (+) i wypłaty (−) po ostatniej wartości ją zmieniają.
  function okiValue({ vals = [], moves = [] }, date) {
    let b = null; for (const x of vals) if (x.date <= date && (!b || x.date >= b.date)) b = x;
    const later = moves.filter(m => m.date <= date && (!b || m.date > b.date || m.date === b.date && (m.at || 0) > (b.at || Infinity))); if (!b && !later.length) return null;
    const v = Math.max(0, r2((b ? b.v : 0) + sum(later.map(m => m.amount)))); return { v, x: Math.min(v, b?.x || 0) };
  }
  // wpłacone razem; start = wartość wpisana przy dodaniu konta bez historii wpłat: to wkład, nie zysk. Dopisane później dawne wpłaty go zastępują.
  function okiPaid({ start = null, moves = [] }) {
    if (!start) return r2(sum(moves.map(m => m.amount)));
    const after = m => m.date > start.date || m.date === start.date && (m.at || 0) > start.at;
    return r2(Math.max(start.v, sum(moves.filter(m => !after(m)).map(m => m.amount))) + sum(moves.filter(after).map(m => m.amount)));
  }
  function okiAverage(acc, year) {
    let days = 0, v = 0, x = 0;
    for (let t = Date.UTC(year, 0, 1); t < Date.UTC(year + 1, 0, 1); t += 864e5) { const d = okiValue(acc, new Date(t).toISOString().slice(0, 10)); if (d) { days++; v += d.v; x += d.x; } }
    return days ? { days, v: v / days, x: x / days } : { days: 0, v: 0, x: 0 };
  }
  // Art. 26: najpierw zwolnione są oszczędności (do limitu oszczędności), reszta limitu łącznego przypada na inwestycje. Część bez zwolnienia jest opodatkowana od pierwszej złotówki.
  function okiTax({ save = 0, invest = 0, none = 0 }, { rate, limit = 100000, saveLimit = 25000 }) {
    const s = Math.min(save, saveLimit), i = Math.min(invest, limit - s), base = Math.max(0, save + invest + none - s - i);
    return { free: s + i, base, tax: r2(base * rate / 100) };
  }

  /* ---------- rezerwa firmowa ---------- */
  function bizDue(gross, { vat = false, rate = 0, zus = 0 }) {
    const net = vat ? gross / 1.23 : gross; return { net: r2(net), vat: r2(gross - net), pit: Math.round(net * rate / 100), zus: r2(zus) };
  }
  // stawka ryczałtu z ostatniej faktury i zapłaconego od niej podatku; przy okazji widać, czy w fakturze był VAT
  function bizRate(gross, paid) {
    if (!(gross > 0) || !(paid > 0)) return null;
    const hit = base => [2, 3, 5.5, 8.5, 10, 12, 12.5, 14, 15, 17].find(r => Math.abs(base * r / 100 - paid) <= Math.max(1, paid * .004));
    const a = hit(gross), b = hit(gross / 1.23); return a ? { rate: a, vat: false } : b ? { rate: b, vat: true } : { rate: r2(Math.round(paid / gross * 1000) / 10), vat: false };
  }

  const Fin = { budgetAt, cover, envState, tripCost, budget, split, priceRise, okiValue, okiPaid, okiAverage, okiTax, bizDue, bizRate, sum, mean, median, sd, spread, r2, shiftMonth, monthSpan, lastBalance, balanceGap, accountBalance, walletBalance, forecastMonth, forecastMonths, band, reliability, planMonths, required, goalDates, allocate, assess, cutSteps, scenario, levels, longTerm, oneOffs, ended, change };
  root.Fin = Fin;
  if (typeof module !== "undefined" && module.exports) module.exports = Fin;
})(typeof globalThis !== "undefined" ? globalThis : this);
