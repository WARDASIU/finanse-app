/* Rynek na żywo: gotowa tablica indeksów, spółek, złota i walut, bez dodawania czegokolwiek. Yahoo oddaje cały zestaw jednym zapytaniem, waluty i złoto z NBP.
   Opisy to fakty o tym, czym coś jest. Żadnych rad „kup” i „sprzedaj”.
   MKT = { at, nbp, q: { symbol: { p, ch (% w ostatniej sesji), d, cur, s: [[data, cena]] } } }: osobny klucz pamięci, poza kopią zapasową */
const KEYM = "fh.m";
const BOARD = [
  ["Świat", [["VWCE.DE", "Cały świat (ETF)", "Fundusz Vanguard z tysiącami spółek z krajów rozwiniętych i rozwijających się. Najwięcej waży USA. Notowany w euro, dywidendy zostają w środku."], ["^GSPC", "S&P 500, USA", "500 dużych spółek z USA. To indeks: nie da się go kupić wprost, robi się to przez ETF."], ["^NDX", "Nasdaq 100, technologie", "100 największych spółek z giełdy Nasdaq, głównie technologia. Zwykle mocniej rośnie i mocniej spada niż szeroki rynek."], ["^STOXX50E", "Strefa euro, 50 spółek", "50 największych spółek ze strefy euro."], ["^GDAXI", "DAX, Niemcy", "40 największych spółek z Niemiec, liczony razem z dywidendami."]]],
  ["Polska", [["WIG20.WA", "WIG20", "20 największych spółek z Warszawy. Mocno zależy od banków i energetyki. Bez dywidend."], ["ETFBW20TR.WA", "WIG20 z dywidendami (ETF)", "Fundusz Beta ETF, który naśladuje WIG20 i dolicza dywidendy. W złotych."], ["ETFBM40TR.WA", "Średnie spółki (ETF)", "Fundusz Beta ETF na mWIG40, czyli 40 średnich spółek. W złotych."], ["PKO.WA", "PKO BP", "Największy bank w Polsce."], ["PEO.WA", "Bank Pekao", "Duży bank."], ["PZU.WA", "PZU", "Ubezpieczenia."], ["PKN.WA", "Orlen", "Paliwa i energia."], ["KGH.WA", "KGHM", "Miedź i srebro. Zależy od cen metali na świecie."], ["DNP.WA", "Dino", "Sklepy spożywcze."], ["ALE.WA", "Allegro", "Zakupy przez internet."], ["LPP.WA", "LPP", "Odzież: Reserved, Sinsay."], ["CDR.WA", "CD Projekt", "Gry. Kurs mocno zależy od premier."]]],
  ["Złoto i waluty", [["NBP:XAU", "Złoto, 1 g", "Cena NBP. Nie wypłaca odsetek ani dywidend, zależy też od kursu dolara."], ["NBP:USD", "Dolar", "Średni kurs NBP."], ["NBP:EUR", "Euro", "Średni kurs NBP."], ["NBP:CHF", "Frank", "Średni kurs NBP."], ["BTC-USD", "Bitcoin", "Kryptowaluta w dolarach. Handel całą dobę, spadki po kilkadziesiąt procent zdarzają się regularnie."]]],
];
const BINFO = Object.fromEntries(BOARD.flatMap(g => g[1]).map(x => [x[0], x]));
let MKT = (() => { try { return JSON.parse(localStorage.getItem(KEYM)) || { at: 0, nbp: 0, q: {} }; } catch { return { at: 0, nbp: 0, q: {} }; } })(), mktBusy = false, mktErr = "";
// ostatni miesiąc dzień po dniu, starsze raz w tygodniu: na wykres wystarczy, a zapis jest mały
function thin(prices) { const d = Object.keys(prices).sort(), from = d.length ? addDays(d[d.length - 1], -35) : ""; let last = ""; return d.filter(x => { if (x >= from) return true; if (last && daysBetween(last, x) <= 7) return false; last = x; return true; }).map(x => [x, prices[x]]); }
function readSpark(o) {
  const out = {};
  for (const [sym, r] of Object.entries(o || {})) {
    if (!BINFO[sym] || !r) continue; const prices = {}; (r.timestamp || []).forEach((t, i) => { const v = r.close?.[i]; if (v > 0) prices[new Date(t * 1000 + 36e5).toISOString().slice(0, 10)] = Math.round(v * 1e4) / 1e4; });
    const d = Object.keys(prices).sort(), last = d[d.length - 1]; if (!last) continue; const p = r.fulldayPrice > 0 ? r.fulldayPrice : prices[last]; prices[last] = Math.round(p * 1e4) / 1e4;
    const ch = Number.isFinite(r.fulldayChangePercent) ? r.fulldayChangePercent : d.length > 1 ? (p / prices[d[d.length - 2]] - 1) * 100 : null;
    out[sym] = { p, ch, d: last, hi: Math.max(...Object.values(prices)), s: thin(prices) };
  }
  return out;
}
async function loadMarket(force) {
  if (mktBusy || !NETOK()) return; const now = Date.now(); if (!force && now - MKT.at < 2 * 6e4) return; mktBusy = true; mktErr = ""; paintBoard(); let ok = 0;
  try {
    const ys = Object.keys(BINFO).filter(s => !s.startsWith("NBP:"));
    try { const q = readSpark(await netGet(`${Y}/v8/finance/spark?symbols=${ys.map(encodeURIComponent).join(",")}&range=1y&interval=1d`)); ok += Object.keys(q).length; Object.assign(MKT.q, q); } catch (e) { mktErr = e.message; }
    if (mktErr !== "offline" && (force || now - MKT.nbp > 3 * H)) for (const s of Object.keys(BINFO).filter(x => x.startsWith("NBP:"))) try { const q = await getQuote(s, true), d = Object.keys(q.prices).sort(), p = q.prices[d[d.length - 1]]; MKT.q[s] = { p, ch: (p / q.prices[d[d.length - 2]] - 1) * 100, d: d[d.length - 1], hi: Math.max(...Object.values(q.prices)), s: thin(q.prices) }; MKT.nbp = now; ok++; } catch (e) { mktErr = e.message; }
    if (ok) { MKT.at = Date.now(); try { localStorage.setItem(KEYM, JSON.stringify(MKT)); } catch {} }
  } finally { mktBusy = false; } paintBoard(); if (force) toast(ok ? "Kursy odświeżone" : mktErr === "offline" ? "Brak połączenia z internetem" : "Serwis z kursami nie odpowiada");
}
const mcur = s => s === "BTC-USD" ? " USD" : s.startsWith("^") || s === "WIG20.WA" ? " pkt" : s.endsWith(".DE") ? " EUR" : " zł";
const mprice = (s, v) => (v >= 1000 ? fmtNum(v) : price(v >= 20 ? Math.round(v * 100) / 100 : v)) + mcur(s);
const sgn = v => v === null || !Number.isFinite(v) ? "" : `<span class="${v < -.004 ? "bad" : v > .004 ? "good" : ""}">${v > 0 ? "+" : ""}${pc(v)}</span>`;
function mline(s, w = 72, h = 26) { if (s.length < 3) return ""; const v = s.map(x => x[1]), hi = Math.max(...v), lo = Math.min(...v); return `<svg viewBox="0 0 ${w} ${h}" class="mline ${v[v.length - 1] < v[0] ? "down" : ""}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${v.map((x, i) => `${(i / (v.length - 1) * (w - 2) + 1).toFixed(1)},${(h - 2 - (hi > lo ? (x - lo) / (hi - lo) : .5) * (h - 4)).toFixed(1)}`).join(" ")}"/></svg>`; }
const since = (q, n) => { const to = addDays(q.d, -n), x = q.s.filter(p => p[0] <= to).pop() || (q.s[0] && daysBetween(q.s[0][0], q.d) >= n * .93 ? q.s[0] : null); return x ? (q.p / x[1] - 1) * 100 : null; };
function boardHtml() {
  if (!NETOK()) return '<p class="tiptext dim">Kursy na żywo działają w aplikacji na telefonie.</p>';
  const i = ui.mk || 0, l = BOARD[i][1].filter(x => MKT.q[x[0]]), all = Object.entries(MKT.q).filter(([s]) => BINFO[s]);
  const t = MKT.at ? new Date(MKT.at) : null, st = mktBusy ? "Odświeżam…" : !t ? mktErr ? (mktErr === "offline" ? "Brak połączenia z internetem." : "Serwis z kursami nie odpowiada.") : "Pobieram kursy…" : `${mktErr ? "Nie udało się odświeżyć. " : ""}Pobrane ${nearDay(isoDay(t))} o ${t.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })}`;
  return `<div class="seg" style="margin-bottom:6px">${BOARD.map(([n], k) => `<button data-p="mktab" data-v="${k}" aria-pressed="${k === i}">${n}</button>`).join("")}</div>${l.map(([s, n]) => { const q = MKT.q[s]; return `<button class="mrow" data-p="mkt" data-v="${esc(s)}"><span class="n">${n}</span>${mline(q.s)}<span class="v">${mprice(s, q.p)}<small>${sgn(q.ch)}</small></span></button>`; }).join("")}
    <div class="sec-h" style="margin-top:8px"><p class="mini-sub" role="status">${st}</p><button class="link" data-p="mkref">Odśwież</button></div>${all.length ? `<p class="mini-sub">Wykres pokazuje rok, procent ostatnią sesję.</p>${newsHtml(all)}` : ""}`;
}
// co się wyróżnia: same obserwacje z liczb
function newsHtml(all) {
  const fresh = all.filter(([, q]) => q.ch !== null && daysBetween(q.d, isoDay(new Date())) <= 5), up = fresh.slice().sort((a, b) => b[1].ch - a[1].ch)[0], down = fresh.slice().sort((a, b) => a[1].ch - b[1].ch)[0], long = all.filter(([, q]) => q.s.length > 20), deep = long.map(([s, q]) => [s, (q.p / q.hi - 1) * 100]).sort((a, b) => a[1] - b[1])[0], tops = long.filter(([, q]) => q.p >= q.hi * .99).map(([s]) => BINFO[s][1]), row = (s, t) => `<button class="payrow" data-p="mkt" data-v="${esc(s)}"><span>${t}</span>${svg("chevR")}</button>`;
  return `<h4 class="sh">Co się wyróżnia</h4>${up && up[1].ch > 0 ? row(up[0], `Najmocniej w górę: <b>${BINFO[up[0]][1]}</b> ${sgn(up[1].ch)}`) : ""}${down && down[1].ch < 0 ? row(down[0], `Najmocniej w dół: <b>${BINFO[down[0]][1]}</b> ${sgn(down[1].ch)}`) : ""}${deep && deep[1] < -5 ? row(deep[0], `Najdalej od szczytu z roku: <b>${BINFO[deep[0]][1]}</b> ${sgn(deep[1])}`) : ""}${tops.length ? `<p class="tiptext dim" style="margin-top:8px">Blisko najwyższej ceny z roku: ${tops.slice(0, 5).join(", ")}${tops.length > 5 ? ` i ${tops.length - 5} inne` : ""}.</p>` : ""}`;
}
const paintBoard = () => { const el = $("#mkBoard"); if (el && ui.page === "invest") el.innerHTML = boardHtml(); };
function openMarket(s, n = 365) {
  const q = MKT.q[s], x = BINFO[s]; if (!q || !x) return; const l = q.s.filter(p => p[0] >= addDays(q.d, -n)), v = l.map(p => p[1]), y = since(q, 365); let top = 0, dd = 0; for (const p of q.s) { top = Math.max(top, p[1]); dd = Math.min(dd, (p[1] / top - 1) * 100); }
  const old = Object.keys(S.watch).find(k => S.watch[k].sym === s), chart = v.length > 2;
  openSheet(x[1], `${mprice(s, q.p)}, stan z ${shortDate(q.d)}`, `${chart ? `<div class="seg">${[[30, "Miesiąc"], [182, "Pół roku"], [365, "Rok"]].map(([k, t]) => `<button data-p="mkt" data-v="${esc(s)}" data-a="${k}" aria-pressed="${k === +n}">${t}</button>`).join("")}</div><div class="mbig">${mline(l, 300, 90)}</div><p class="mini-sub">W tym czasie najniżej ${mprice(s, Math.min(...v))}, najwyżej ${mprice(s, Math.max(...v))}</p>` : ""}
    ${slim("Ostatnia sesja", sgn(q.ch))}${since(q, 30) !== null ? slim("Miesiąc", sgn(since(q, 30))) : ""}${y !== null ? slim("Rok", sgn(y)) + slim("Największy spadek po drodze", sgn(dd)) + slim("1000 włożone rok temu to dziś", `<b>${fmtNum(1000 * (1 + y / 100))}</b>`) : ""}
    ${chart ? "" : '<p class="tiptext dim">Dla tego indeksu serwis nie podaje historii. Wykres zobaczysz przy „WIG20 z dywidendami (ETF)”.</p>'}<h4 class="sh">Co to jest</h4><p class="tiptext">${x[2]}</p>${y !== null ? '<p class="mini-sub">Bez opłat, podatku i zmian kursu waluty. Przeszłość nie mówi, co będzie dalej.</p>' : ""}<div style="height:10px"></div>
    ${old ? `<button class="btn ghost" data-p="watch" data-a="${old}">Obserwujesz, zmień alert</button>` : s === "WIG20.WA" ? "" : `<button class="btn" data-p="watchadd" data-v="${esc(s)}" data-a="${esc(x[1])}">Obserwuj i ustaw alert</button>`}`);
}
// rodzaje inwestycji obok siebie: jak zarabiają, co może pójść źle, na co patrzeć przed wyborem
const KINDS = [
  ["Fundusz na cały świat", "sprout", "VWCE.DE", "Kupujesz po kawałku tysięcy spółek naraz.", ["Zarabia, gdy spółki na świecie rosną i wypłacają dywidendy.", "Potrafi spaść o kilkadziesiąt procent i odrabiać latami.", "Porównaj: roczną opłatę (TER), czy dywidendy zostają w środku, walutę notowania i opłatę za przewalutowanie."]],
  ["Obligacje skarbowe", "shield", "", "Pożyczasz państwu, odsetki są znane z góry albo zależą od inflacji.", ["Przy trzymaniu do końca wiesz, jak liczone są odsetki.", "Wcześniejsza wypłata kosztuje, a stałe odsetki może przegonić inflacja.", "Porównaj: na ile lat, od czego zależą odsetki i ile kosztuje wcześniejszy wykup."]],
  ["Polskie spółki", "briefcase", "ETFBW20TR.WA", "Pojedyncze akcje albo fundusz na indeks.", ["Zarabia na wzroście kursu i dywidendach, bez ryzyka walutowego.", "Jedna spółka może stracić większość wartości, mały rynek zależy od kilku branż.", "Porównaj: zyski z kilku lat, zadłużenie, dywidendy i jaką część Twoich pieniędzy zajmie jedna firma."]],
  ["Złoto", "coins", "NBP:XAU", "Metal, który nie płaci odsetek.", ["Zarabiasz tylko wtedy, gdy ktoś zapłaci więcej.", "Bywały okresy wielu lat bez zysku.", "Porównaj: różnicę między ceną kupna i sprzedaży, koszt przechowania, a przy funduszu roczną opłatę."]],
  ["Lokata i konto oszczędnościowe", "bank", "", "Pieniądze na 3 lata i krócej oraz poduszka.", ["Kwota nie spada, a do równowartości 100 000 euro w jednym banku chroni ją BFG.", "Po podatku i inflacji realnie może niewiele zostać.", "Porównaj: ile trwa promocja, do jakiej kwoty i co trzeba spełnić."]],
];
function openKind(i) { const [n, , s, t, [a, b, c]] = KINDS[i], q = MKT.q[s], y = q && since(q, 365); openSheet(n, t, `${[["Na czym zarabia", a], ["Co może pójść źle", b], ["Na co patrzeć", c.replace("Porównaj: ", "").replace(/^./, x => x.toUpperCase())]].map(([h, x]) => `<h4 class="sh">${h}</h4><p class="tiptext">${x}</p>`).join("")}${q ? `<button class="payrow" data-p="mkt" data-v="${esc(s)}" style="margin-top:12px"><span>${BINFO[s][1]}${y !== null ? `, rok ${sgn(y)}` : ""}</span>${svg("chevR")}</button>` : i === 1 ? '<button class="btn ghost" data-p="page" data-v="investmore">Zobacz stawki obligacji</button>' : ""}`); }
function investView() {
  setTimeout(loadMarket); const b = S.bud && Fin.budgetAt(S.bud, budNow()), l = Object.entries(S.watch);
  return `${backBtn()}<div class="card"><h2>Kursy</h2><div id="mkBoard">${boardHtml()}</div></div>
  <div class="card"><h2>Obserwowane</h2>${l.length ? l.map(([id, w]) => watchRowHtml(id, w)).join("") : '<p class="tiptext dim">Stuknij coś w kursach i ustaw alert, np. gdy cena spadnie o 10%. Sprawdzam przy każdym otwarciu aplikacji.</p>'}<button class="btn ghost" data-p="watch" data-a="" style="margin-top:10px">${svg("plus")}Szukaj spółki albo ETF-u</button></div>
  <div class="card"><h2>Twój portfel</h2>${S.xtb.at ? `<button class="bill" data-p="page" data-v="xtb"><span class="ico">${svg("chart")}</span><span class="n">XTB</span><span class="a">${money(xtbSum())}</span><span class="meta">pozycje z ${shortDate(S.xtb.at)}</span></button>` : '<p class="tiptext dim">Wczytaj plik z XTB, a zobaczysz tu wartość portfela z bieżących kursów.</p><button class="btn ghost" data-p="page" data-v="xtb">Podłącz XTB</button>'}</div>
  <div class="card"><h2>Czy masz z czego inwestować</h2>${b ? `<p class="tiptext">Z budżetu na oszczędności idzie <b>${money(b.save)}</b> miesięcznie. Najpierw poduszka, potem dopiero to, co może spaść.</p>` : ""}${readyRows()}</div>
  <div class="card"><h2>Na co patrzeć</h2><p class="tiptext dim">Rodzaje inwestycji obok siebie. To opis, nie polecenie.</p>${KINDS.map(([n, i, , t], k) => `<button class="bill" data-p="kind" data-v="${k}"><span class="ico">${svg(i)}</span><span class="n">${n}</span><span class="a">${svg("chevR")}</span><span class="meta">${t}</span></button>`).join("")}</div>
  <button class="btn ghost" data-p="page" data-v="investmore">Kalkulator, obligacje, IKE i OKI</button><p class="note" style="margin:10px 0 16px">Kursy z Yahoo i NBP, z Warszawy zwykle opóźnione o kilkanaście minut. To informacje, nie porada inwestycyjna.</p>`;
}
Object.assign(PAGES, { invest: investView, investmore: investMore });
Object.assign(ACT, { mktab: d => { ui.mk = +d.v; paintBoard(); }, mkref: () => loadMarket(true), mkt: d => openMarket(d.v, +d.a || 365), kind: d => openKind(+d.v) });
// „na żywo” tylko wtedy, gdy ekran jest otwarty
setInterval(() => { if (!document.hidden && ui.page === "invest") loadMarket(); }, 6e4);
