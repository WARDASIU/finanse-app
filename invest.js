/* Rynek: sprawdzenie „zanim zainwestujesz”, regularne wpłaty, obserwowane z własnym warunkiem, kalkulator opłat i inflacji, obligacje.
   Ceny same z internetu (net.js), wpisane ręcznie albo z pliku CSV z notowaniami. Same fakty i arytmetyka, żadnych rad „kup” i „sprzedaj”.
   S.watch = { id: { name, sym, cur, prices: { data: cena }, cond: null | { k: "below" | "drop", v }, note, hit } }; S.dca = kwota miesięcznej wpłaty */
// stan na dzień sprawdzenia; po „until” ekran sam ostrzega, że trzeba sprawdzić nowe stawki
const BONDS = { month: "styczeń 2027", until: "2027-01-31", rows: [["OTS", "3 miesiące", 2, "stałe"], ["ROR", "1 rok", 4, "stopa NBP"], ["DOR", "2 lata", 4.15, "stopa NBP + 0,15"], ["TOS", "3 lata", 4.4, "stałe"], ["COI", "4 lata", 4.75, "inflacja + 1,50"], ["EDO", "10 lat", 5.35, "inflacja + 2,00"]] };
const pc = v => String(Math.round(v * 100) / 100).replace(".", ",").replace("-", "−") + "%", price = v => new Intl.NumberFormat("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(v);
function watchStat(w, today = isoDay(new Date())) {
  const d = Object.keys(w.prices).sort(), last = d[d.length - 1], year = d.filter(x => x > addDays(last, -365)), high = Math.max(...year.map(x => w.prices[x])), at = n => d.filter(x => x <= addDays(last, -n)).pop(), now = w.prices[last];
  const m = at(30), y = d.length > 1 && d[0] <= addDays(last, -330) ? at(365) || d[0] : null, drop = (now / high - 1) * 100;
  return { last, now, high, n: year.length, drop, month: m ? (now / w.prices[m] - 1) * 100 : null, year: y ? (now / w.prices[y] - 1) * 100 : null, age: daysBetween(last, today) - 1, met: w.cond ? w.cond.k === "below" ? now <= w.cond.v : -drop >= w.cond.v : false };
}
const watchHits = () => Object.entries(S.watch).filter(([, w]) => w.cond && !w.hit && watchStat(w).met);
const curOf = w => w.cur ? " " + (w.cur === "PLN" ? "zł" : esc(w.cur)) : "";
const investTips = () => watchHits().map(([id, w]) => { const s = watchStat(w); return { id: `watch:${id}:${s.last}`, cat: "oki", icon: "eye", rank: 8e4, title: `${esc(w.name)}: Twój warunek jest spełniony`, val: price(s.now), sub: "Sprawdź swoją notatkę", why: [w.cond.k === "below" ? `Cena jest nie wyższa niż ${price(w.cond.v)}.` : `Cena jest o ${pc(-s.drop)} niżej od najwyższej z ostatniego roku.`], todo: w.note ? `Twoja notatka: ${esc(w.note)}` : "To tylko informacja, że cena doszła do poziomu, który sam wpisałeś. Decyzja należy do Ciebie.", page: "invest" }; });

const watchRowHtml = (id, w) => { const s = watchStat(w); return `<button class="bill" data-p="watch" data-a="${id}"><span class="ico">${svg("eye")}</span><span class="n">${esc(w.name)}</span><span class="a">${price(s.now)}${curOf(w)}</span><span class="meta" style="grid-column:2/-1">${s.met ? '<b class="warn">Twój warunek jest spełniony.</b> ' : ""}${s.n > 1 ? `${s.drop < -.05 ? `${pc(-s.drop)} poniżej` : "Najwyżej"} ${s.drop < -.05 ? "najwyższej ceny" : "w ostatnim roku"}${s.month !== null ? `, przez miesiąc ${s.month > 0 ? "+" : ""}${pc(s.month)}` : ""}. ` : ""}${s.age > 7 ? `Cena sprzed ${s.age} dni` : `Stan z ${shortDate(s.last)}`}</span></button>`; };
// kartoteka „Zanim zainwestujesz”: poduszka, długi, podatki, wydatki w 3 lata
function readyRows() {
  const m = modelNow(), ok = m && !m.few, today = isoDay(new Date()), month = ok ? m.base : 0, have = Math.max(0, liquid()), k = month ? have / month : 0, debts = Object.values(S.assets).filter(a => a.kind === "debt" && a.amount > 0), biz = bizReserve(), far = Fin.shiftMonth(monthKey(today), 36);
  const soon = Fin.sum(S.goals.filter(g => g.by && g.by <= far).map(g => Math.max(0, g.amount - (g.saved || 0)))) + Fin.sum(Object.values(S.buys).filter(b => b.date >= today && monthKey(b.date) <= far).map(b => b.amt));
  const line = (good, t, s) => `<div class="bill"><span class="ico">${svg(good === null ? "question" : good ? "check" : "flag")}</span><span class="n" style="white-space:normal">${t}</span><span class="a"></span><span class="meta" style="grid-column:2/-1">${s}</span></div>`;
  const known = bankTotal() !== null;
  return `${line(!known || !month ? null : k >= 3, "Poduszka na co najmniej 3 miesiące", !known ? "Podaj stan kont, wtedy policzę." : !month ? "Potrzebuję trzech miesięcy historii." : `Masz pod ręką ${money(have)}, czyli wydatki z ok. ${String(Math.round(k * 10) / 10).replace(".", ",")} miesiąca. Trzy miesiące to ${money(month * 3)}.`)}
    ${line(debts.length ? null : true, debts.length ? `Długi: ${money(Fin.sum(debts.map(d => d.amount)))}` : "Bez długów", debts.length ? "Porównaj ich oprocentowanie z możliwym zyskiem. Spłata daje pewny wynik, inwestycja nie." : "Nie masz wpisanych długów w majątku.")}
    ${hasBiz() ? line(known ? liquid() >= 0 : null, "Pieniądze na ZUS i podatki", `Odłożone osobno: ${money(biz)}. Nie wliczam ich do poduszki.`) : ""}
    ${line(soon ? null : true, soon ? `W 3 lata potrzebujesz ${money(soon)}` : "Brak dużych wydatków w 3 lata", soon ? "Na cele i zakupy z najbliższych lat kursy mogą nie zdążyć się odbić po spadku." : "Dopisz cele z terminem, jeśli jakieś masz.")}`;
}
function investMore() {
  const today = isoDay(new Date()), moves = -Fin.sum(okiMoves().filter(t => monthKey(t.date) === monthKey(today)).map(t => t.amount)) || 0;
  return `${backBtn()}<div class="card"><h2>Regularne wpłaty</h2><div class="field"><span>Chcę wpłacać miesięcznie (zł)</span><input class="inp" id="dcaAmt" type="number" inputmode="numeric" min="0" value="${S.dca || ""}" placeholder="0" style="width:110px"></div>
    ${S.dca ? `<div class="limit" style="cursor:default"><span class="n">W ${MON_LOC[+today.slice(5, 7) - 1]}</span><span class="a">${money(moves)} z ${money(S.dca)}</span><span class="track"><i style="width:${Math.min(100, Math.max(0, moves / S.dca * 100)).toFixed(1)}%"></i></span></div>` : ""}<p class="mini-sub">Liczę wpłaty na OKI. Stała kwota co miesiąc oznacza, że nie musisz zgadywać dobrego momentu.</p></div>
  <div class="card"><h2>Ile zjadają opłaty i inflacja</h2>${investCalc()}</div>
  <div class="card"><h2>Obligacje skarbowe</h2>${today > BONDS.until ? `<p class="tiptext bad">To stawki na ${BONDS.month}. Aktualne sprawdź na obligacjeskarbowe.pl.</p>` : ""}<table class="tbl"><thead><tr><th>na ${BONDS.month}</th><th>na start</th><th>potem</th></tr></thead><tbody>${BONDS.rows.map(([n, t, r, later]) => `<tr><th scope="row">${n}<br><span class="mini-sub">${t}</span></th><td>${pc(r)}</td><td style="font-family:var(--sans);letter-spacing:0;font-size:13px">${later}</td></tr>`).join("")}</tbody></table><p class="mini-sub" style="margin-top:8px">Stawki roczne przed podatkiem 19%. Za wcześniejszą wypłatę jest opłata.</p></div>
  <div class="card"><h2>Konta bez podatku od zysków</h2>${slim("OKI: bez podatku do", money(100000))}${slim("IKE: limit wpłat na 2027", money(30099))}${slim("IKZE: limit wpłat na 2027", money(12039.6, true))}${slim("IKZE dla działalności", money(18059.4, true))}<p class="mini-sub" style="margin-top:6px">IKE i IKZE mają warunki wypłaty związane z wiekiem. Z OKI wypłacasz, kiedy chcesz.</p></div>
`;
}
/* kalkulator: domyślnie zysk 0, bo nikt go nie gwarantuje */
const fv = (p, r, y) => { const i = r / 1200, n = y * 12; return Math.abs(i) < 1e-9 ? p * n : p * ((1 + i) ** n - 1) / i; };
function investCalc() {
  const c = ui.inv ||= { p: S.dca || 500, y: 20, r: 0, f: .2, g: 1.5, i: 3.1 }, f = (k, n) => `<div class="field"><span>${n}</span><input class="inp" data-inv="${k}" type="number" inputmode="decimal" step="any" value="${c[k]}" aria-label="${n}" style="width:96px"></div>`;
  return `${f("p", "Wpłata miesięcznie (zł)")}${f("y", "Przez ile lat")}${f("r", "Zakładany zysk rocznie (%)")}${f("f", "Opłata roczna, tańszy fundusz (%)")}${f("g", "Opłata roczna, droższy fundusz (%)")}${f("i", "Inflacja (%)")}<div id="invOut" style="margin-top:10px">${invOut()}</div>`;
}
function invOut() {
  const c = ui.inv, y = Math.min(60, Math.max(1, c.y || 1)), a = fv(c.p, c.r - c.f, y), b = fv(c.p, c.r - c.g, y), real = v => v / (1 + c.i / 100) ** y;
  return `<table class="tbl"><thead><tr><th>Po ${y} ${plural(y, "roku", "latach", "latach")}</th><th>kwota</th><th>w dzisiejszych cenach</th></tr></thead><tbody><tr><th scope="row">Same wpłaty</th><td>${money(c.p * 12 * y)}</td><td>${money(real(c.p * 12 * y))}</td></tr><tr><th scope="row">Opłata ${pc(c.f)}</th><td>${money(a)}</td><td>${money(real(a))}</td></tr><tr><th scope="row">Opłata ${pc(c.g)}</th><td>${money(b)}</td><td>${money(real(b))}</td></tr></tbody></table><p class="tiptext dim" style="margin-top:8px">Różnica w opłatach kosztuje <b>${money(Math.abs(a - b))}</b>.${c.r === 0 ? " Zysk jest ustawiony na 0. Wpisz własne założenie, żeby zobaczyć wariant." : " To wariant z Twoim założeniem, nie prognoza."}</p>`;
}
function openWatch(id) {
  const w = S.watch[id], s = w && watchStat(w), l = w ? Object.keys(w.prices).sort().slice(-24) : [], v = l.map(d => w.prices[d]), hi = Math.max(...v), lo = Math.min(...v);
  openSheet(w ? esc(w.name) : "Obserwuj", w ? `${price(s.now)}${curOf(w)}, stan z ${shortDate(s.last)}` : "Nazwa i dzisiejsza cena wystarczą na początek.", `
    ${l.length > 2 ? `<svg viewBox="0 0 300 70" class="spark" role="img" aria-label="Cena od ${shortDate(l[0])} do ${shortDate(s.last)}, od ${price(lo)} do ${price(hi)}"><polyline points="${v.map((x, i) => `${(i / (v.length - 1) * 292 + 4).toFixed(1)},${(64 - (hi > lo ? (x - lo) / (hi - lo) : .5) * 58).toFixed(1)}`).join(" ")}"/></svg><p class="mini-sub">Od ${shortDate(l[0])}: najniżej ${price(lo)}, najwyżej ${price(hi)}</p>` : ""}
    <div class="field"><span>Nazwa</span><input class="inp" id="waName" maxlength="40" value="${esc(w?.name || "")}" placeholder="np. ETF na świat, złoto" style="width:62%"></div>
    <div class="field" ${w?.sym ? "hidden" : ""}><span>Cena</span><input class="inp" id="waPrice" type="number" inputmode="decimal" step="any" min="0" placeholder="${s ? s.now : ""}" style="width:130px"></div>
    <div class="field" ${w?.sym ? "hidden" : ""}><span>Z dnia</span><input class="inp" id="waDate" type="date" max="${isoDay(new Date())}" value="${isoDay(new Date())}"></div>
    <h4 class="sh">Daj znać, gdy</h4><div class="seg" id="waCond">${[["", "Nie trzeba"], ["below", "Cena nie wyższa niż"], ["drop", "Spadek o %"]].map(([k, n]) => `<button data-p="press" data-v="${k}" aria-pressed="${(w?.cond?.k || "") === k}">${n}</button>`).join("")}</div>
    <div class="field"><span>Wartość warunku</span><input class="inp" id="waV" type="number" inputmode="decimal" step="any" min="0" value="${w?.cond?.v ?? ""}" style="width:130px"></div><p class="mini-sub">Spadek liczę od najwyższej ceny z ostatniego roku, którą tu masz.</p>
    <div class="field"><span>Notatka: po co to obserwuję</span></div><input class="inp" id="waNote" maxlength="200" value="${esc(w?.note || "")}" style="width:100%">
    <div style="height:12px"></div><button class="btn" data-p="watchsave" data-a="${id}">Zapisz</button>${w ? `${s.met && !w.hit ? `<button class="btn ghost" data-p="watchok" data-a="${id}">Wiem, nie przypominaj</button>` : ""}<button class="btn ghost" data-p="watchdel" data-a="${id}" style="color:var(--red)">Usuń</button>` : ""}`);
}
// po każdej nowej cenie: warunek, który przestał być spełniony, znów może się odezwać
const rearm = w => { if (w.hit && !watchStat(w).met) delete w.hit; };
/* plik z notowaniami: nagłówek z datą i ceną zamknięcia, po polsku albo po angielsku */
function parseQuotes(txt, name) {
  const l = txt.replace(/^\uFEFF/, "").trim().split(/\r?\n/), sep = l[0].includes(";") ? ";" : ",", h = l[0].split(sep).map(x => norm(x.replace(/"/g, ""))), d = h.findIndex(x => /^(DATA|DATE)$/.test(x)), c = h.findIndex(x => /^(ZAMKNIECIE|CLOSE|KURS|CENA)$/.test(x)); if (d < 0 || c < 0) return null;
  const prices = {}; for (const r of l.slice(1)) { const p = r.split(sep).map(x => x.replace(/"/g, "").trim()), v = parseFloat(String(p[c]).replace(",", ".")); if (/^\d{4}-\d{2}-\d{2}$/.test(p[d]) && v > 0 && p[d] <= isoDay(new Date())) prices[p[d]] = v; }
  const days = Object.keys(prices).sort().slice(-260); return days.length ? { name: name.replace(/\.csv$/i, "").replace(/_d$/i, "").toUpperCase().slice(0, 40), prices: Object.fromEntries(days.map(x => [x, prices[x]])) } : null;
}
function addQuotes(q) {
  const old = Object.keys(S.watch).find(id => S.watch[id].file === q.name || norm(S.watch[id].name) === norm(q.name)), id = old || "w" + Date.now().toString(36);
  S.watch[id] = { cond: null, note: "", name: q.name, ...S.watch[id], file: q.name, prices: { ...S.watch[id]?.prices, ...q.prices } }; rearm(S.watch[id]); save(); return `${S.watch[id].name}: wczytane ceny z ${Object.keys(q.prices).length} dni`;
}
Object.assign(ACT, {
  watch: d => d.a ? openWatch(d.a) : openFind(),
  watchsave: d => {
    const name = $("#waName").value.trim(), v = numOf("#waPrice"), date = $("#waDate").value, k = $("#waCond [aria-pressed=true]").dataset.v, cv = numOf("#waV"), old = S.watch[d.a]; if (!name || !old && !(v > 0) || !date) { toast("Podaj nazwę i cenę"); return; } if (k && !(cv > 0)) { toast("Podaj wartość warunku"); return; }
    const w = S.watch[d.a || "w" + Date.now().toString(36)] = { ...old, name, prices: { ...old?.prices, ...(v > 0 ? { [date]: v } : {}) }, cond: k ? { k, v: cv } : null, note: $("#waNote").value.trim() }; if (JSON.stringify(old?.cond) !== JSON.stringify(w.cond)) delete w.hit; rearm(w); done("Zapisane");
  },
  watchok: d => { S.watch[d.a].hit = 1; done("Odezwę się, gdy cena wróci i znów dojdzie do warunku"); },
  watchdel: d => { const w = S.watch[d.a]; delete S.watch[d.a]; done(); toast("Usunięte", () => { S.watch[d.a] = w; save(); render(); }); },
});
document.addEventListener("input", e => { const k = e.target.dataset?.inv; if (k) { ui.inv[k] = parseFloat(String(e.target.value).replace(",", ".")) || 0; $("#invOut").innerHTML = invOut(); } });
document.addEventListener("change", e => { if (e.target.id === "dcaAmt") { S.dca = Math.max(0, Math.round(+e.target.value || 0)); save(); render(); } });
