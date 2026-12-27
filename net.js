/* Połączenia z internetem: kursy (Yahoo, NBP) i e-paragony z konta Biedronki. Sieć obsługuje Android (Net.java), ta strona sama nie ma do niej dostępu.
   Na zewnątrz idą tylko: symbol instrumentu albo waluty, a do Biedronki zakres dat i numery paragonów. Nic o wydatkach.
   S.net = { quotes: 1|0, at, try, bied: { on, at, try, st, n, paper, more, drop: { id: 1 } } }; S.quotes = { symbol: { p, prev, d, cur } } */
const NETOK = () => !!(typeof NATIVE !== "undefined" && NATIVE?.net), H = 36e5;
const NB = () => S.net.bied, waits = {};
let netSeq = 0, quotesBusy = false;
function netGet(url) {
  return new Promise((ok, bad) => {
    if (!NETOK()) { bad(new Error("offline")); return; }
    const id = "q" + ++netSeq, t = setTimeout(() => { delete waits[id]; bad(new Error("offline")); }, 35e3);
    waits[id] = (code, body) => { clearTimeout(t); delete waits[id]; if (code !== 200) { bad(new Error(code ? "serwis" : "offline")); return; } try { ok(JSON.parse(body)); } catch { bad(new Error("serwis")); } };
    NATIVE.net(id, url);
  });
}
/* ---------- kursy ---------- */
const Y = "https://query1.finance.yahoo.com", N = "https://api.nbp.pl/api";
const NBPSYM = { "NBP:XAU": "Złoto (1 g)", "NBP:USD": "Dolar", "NBP:EUR": "Euro", "NBP:CHF": "Frank", "NBP:GBP": "Funt" };
// Londyn podaje ceny w pensach (GBp)
function readChart(o) {
  const r = o?.chart?.result?.[0], ts = r?.timestamp || [], cl = r?.indicators?.quote?.[0]?.close || []; if (!r) return null;
  const pence = r.meta.currency === "GBp" || r.meta.currency === "GBX", k = pence ? .01 : 1, off = r.meta.gmtoffset || 0, prices = {};
  const day = t => new Date((t + off) * 1000).toISOString().slice(0, 10), r4 = v => Math.round(v * k * 1e4) / 1e4;
  ts.forEach((t, i) => { if (cl[i] > 0) prices[day(t)] = r4(cl[i]); });
  if (r.meta.regularMarketPrice > 0 && r.meta.regularMarketTime) prices[day(r.meta.regularMarketTime)] = r4(r.meta.regularMarketPrice);
  return Object.keys(prices).length ? { prices, cur: pence ? "GBP" : r.meta.currency || "" } : null;
}
function readNbp(o) {
  const l = Array.isArray(o) ? o.map(x => [x.data, x.cena]) : (o?.rates || []).map(x => [x.effectiveDate, x.mid]), prices = Object.fromEntries(l.filter(x => x[1] > 0));
  return Object.keys(prices).length ? { prices, cur: "PLN" } : null;
}
const quoteUrl = (sym, year) => sym === "NBP:XAU" ? `${N}/cenyzlota/last/${year ? 250 : 5}/?format=json` : sym.startsWith("NBP:") ? `${N}/exchangerates/rates/a/${sym.slice(4).toLowerCase()}/last/${year ? 250 : 5}/?format=json` : `${Y}/v8/finance/chart/${encodeURIComponent(sym)}?range=${year ? "1y" : "5d"}&interval=1d`;
const getQuote = async (sym, year) => (sym.startsWith("NBP:") ? readNbp : readChart)(await netGet(quoteUrl(sym, year)));
const trimDays = p => Object.fromEntries(Object.keys(p).sort().slice(-260).map(d => [d, p[d]]));
function setWatch(w, q) { w.prices = trimDays({ ...w.prices, ...q.prices }); w.cur = q.cur; rearm(w); }
function putQuote(sym, q) { const d = Object.keys(q.prices).sort(), l = d[d.length - 1], b = d[d.length - 2]; S.quotes[sym] = { p: q.prices[l], prev: b ? q.prices[b] : null, d: l, cur: q.cur }; }
// kurs waluty w złotych z NBP; null, gdy jeszcze nie pobrany
const fx = cur => !cur || cur === "PLN" ? 1 : S.quotes["NBP:" + cur]?.p ?? null;
async function refreshQuotes(force) {
  if (quotesBusy || !NETOK() || !S.net.quotes && !force) return false;
  const now = Date.now(); if (!force && (now - (S.net.at || 0) < 4 * H || now - (S.net.try || 0) < 10 * 6e4)) return false;
  const watched = Object.values(S.watch).filter(w => w.sym), syms = new Set([...watched.map(w => w.sym), ...xtbSyms()]); if (!syms.size) return false;
  quotesBusy = true; S.net.try = now; let ok = 0, err = "";
  try {
    for (const s of syms) {
      const w = watched.filter(x => x.sym === s), year = w.some(x => Object.keys(x.prices).length < 30);
      try { const q = await getQuote(s, year); if (!q) continue; ok++; for (const x of w) if (S.watch[Object.keys(S.watch).find(k => S.watch[k] === x)]) setWatch(x, q); putQuote(s, q); }
      catch (e) { err = e.message; if (err === "offline") break; }
    }
    const curs = new Set([...[...syms].map(s => S.quotes[s]?.cur), ...xtbCurs()].filter(c => c && c !== "PLN" && /^[A-Z]{3}$/.test(c) && !syms.has("NBP:" + c)));
    if (err !== "offline") for (const c of curs) try { const q = await getQuote("NBP:" + c); if (q) putQuote("NBP:" + c, q); } catch (e) { err = e.message; }
    if (ok) S.net.at = Date.now(); S.net.err = err && !ok ? err : ""; save();
  } finally { quotesBusy = false; }
  softRender(["invest", "wealth", "xtb", "links"]);
  if (force) toast(ok ? "Kursy odświeżone" : err === "offline" ? "Brak połączenia z internetem" : "Serwis z kursami nie odpowiada");
  return ok > 0;
}
// dane przyszły w tle: ekran odświeżamy tylko, gdy nikt w nim nie pisze ani nie ma otwartego okienka
function softRender(pages) {
  const typing = /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName || "");
  if (typing || ui.sel || $("#sheet").classList.contains("open")) { render._dirty = true; return; }
  if (ui.page ? pages.includes(ui.page) : ui.view === "overview" && !ui.catDetail) render();
}
let findSeq = 0;
async function findSymbol(q) {
  const box = $("#wfOut"), my = ++findSeq; if (q.length < 2) { box.innerHTML = ""; return; } box.innerHTML = '<p class="tiptext dim">Szukam…</p>';
  try {
    const o = await netGet(`${Y}/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=10&newsCount=0`); if (my !== findSeq || !box.isConnected) return;
    const l = (o.quotes || []).filter(x => x.symbol && /EQUITY|ETF|INDEX|MUTUALFUND|CRYPTOCURRENCY/.test(x.quoteType)).slice(0, 8);
    box.innerHTML = l.map(x => `<button class="payrow" data-p="watchadd" data-v="${esc(x.symbol)}" data-a="${esc((x.longname || x.shortname || x.symbol).slice(0, 40))}"><span>${esc(x.longname || x.shortname || x.symbol)}<span class="mini-sub" style="display:block;text-align:left">${esc(x.symbol)} · ${esc(x.exchDisp || "")}</span></span>${svg("plus")}</button>`).join("") || '<p class="tiptext dim">Nic nie znalazłem. Spróbuj skrótu, np. CDR albo VWCE.</p>';
  } catch (e) { if (my === findSeq && box.isConnected) box.innerHTML = `<p class="tiptext bad">${e.message === "offline" ? "Brak połączenia z internetem." : "Serwis z kursami nie odpowiada."}</p>`; }
}
function openFind() {
  openSheet("Co obserwować?", "", `${NETOK() ? `<input class="search" type="search" id="wfQ" placeholder="Spółka, ETF albo skrót" autocomplete="off" enterkeyhint="search"><div id="wfOut"></div>
    <h4 class="sh">Kursy NBP</h4><div class="chips-wrap">${Object.entries(NBPSYM).map(([k, n]) => `<button class="choice" data-p="watchadd" data-v="${k}" data-a="${n}">${n}</button>`).join("")}</div>` : ""}<button class="btn ghost" data-p="watchman">Wpisz cenę ręcznie</button>`);
}
/* ---------- Biedronka ---------- */
// pełny zakres przy pierwszym razie, potem od ostatniego udanego pobrania z tygodniowym zapasem
function syncBied(force) {
  const b = NB(); if (!NETOK() || !b.on || b.st === "run" && Date.now() - b.try < 10 * 6e4) return false;
  const now = Date.now(); if (!force && (b.st === "login" || now - (b.at || 0) < 12 * H || now - (b.try || 0) < H)) return false;
  const today = isoDay(new Date()), min = addDays(today, -729), first = S.startDate > min ? S.startDate : min, from = b.at && !b.more ? addDays(isoDay(new Date(b.at)), -7) : first;
  b.try = now; b.st = "run"; b.n = b.of = 0; b.got = 0; save();
  NATIVE.siteSync(JSON.stringify({ from, to: addDays(today, 1), known: [...Object.values(S.receipts).map(r => r.bid).filter(Boolean), ...Object.keys(b.drop)] })); return true;
}
function takeReceipts(l) {
  let n = 0; for (const x of l) { const r = parseReceiptJson(x.doc, x); if (r) { putReceipt({ ...r, bid: x.id }); n++; } } NB().got = (NB().got || 0) + n; if (n) saveReceipts(); return n;
}
function siteState(st, n, of, paper, more) {
  const b = NB();
  if (st === "in") { b.on = 1; b.st = ""; b.at = 0; save(); syncBied(true); softRender(["links", "receipts"]); return; }
  Object.assign(b, { st, n, of }); if (st === "run") { const el = $("#biedSt"); if (el) el.textContent = biedText(); return; }
  if (st === "ok") { b.at = Date.now(); b.paper = paper; b.more = !!more; } save(); softRender(["links", "receipts"]);
  if (st === "ok" && b.got) toast(`${b.got} ${plural(b.got, "nowy paragon", "nowe paragony", "nowych paragonów")} z Biedronki`); else if (st === "login") toast("Biedronka prosi o ponowne logowanie");
}
function biedText() {
  const b = NB(); if (!b.on) return "Niepołączone"; if (b.st === "run" && Date.now() - b.try < 10 * 6e4) return b.of ? `Pobieram paragony: ${b.n} z ${b.of}` : "Sprawdzam nowe zakupy…";
  return { login: "Zaloguj się ponownie", offline: "Brak połączenia, spróbuję później", error: "Biedronka nie odpowiada tak jak zwykle, spróbuję później" }[b.st] || (b.at ? `Ostatnio ${nearDay(isoDay(new Date(b.at)))}` : "Połączone");
}
/* ---------- ekran „Połączenia” ---------- */
function linksView() {
  const b = NB(), n = Object.values(S.receipts).filter(r => r.bid).length, net = NETOK(), src = S.net.tennis, off = '<p class="tiptext dim">Działa w aplikacji na telefonie.</p>';
  return `${backBtn()}<div class="card"><h2>Biedronka</h2><p class="tiptext ${b.on && b.st === "login" ? "bad" : "dim"}" id="biedSt" role="status">${biedText()}</p>
    ${n ? `<p class="tiptext">${n} ${plural(n, "paragon", "paragony", "paragonów")} w aplikacji.${b.paper ? ` Z ostatnio sprawdzonych zakupów ${b.paper} ${plural(b.paper, "nie ma", "nie mają", "nie ma")} e-paragonu.` : ""}</p>` : ""}
    ${!net ? off : !b.on || b.st === "login" ? `<button class="btn" data-p="biedlogin">Zaloguj się do Biedronki</button><p class="mini-sub" style="margin-top:8px">Otworzy się strona Biedronki. Numer i kod SMS wpisujesz tam, Finanse ich nie zapisują. Zaznacz „Zapamiętaj mnie”, żeby nie logować się co chwilę. Wcześniej włącz e-paragony w Mojej Biedronce.</p>` : `<button class="btn" data-p="biedsync">${b.more ? "Pobierz resztę" : "Pobierz teraz"}</button><p class="mini-sub" style="margin-top:8px">Nowe paragony pobieram sam, gdy otwierasz Finanse, najwyżej dwa razy dziennie.</p>`}
    ${b.on ? '<button class="btn ghost" data-p="biedoff" style="color:var(--red);margin-top:8px">Rozłącz</button>' : ""}</div>
  <div class="card"><h2>Kursy</h2>${net ? sw(S.net.quotes, 'data-p="netq"', "Odświeżaj sam", S.net.at ? `Ostatnio ${nearDay(isoDay(new Date(S.net.at)))}, ${new Date(S.net.at).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })}` : "Akcje i ETF-y z Yahoo, waluty i złoto z NBP") + '<button class="btn ghost" data-p="page" data-v="invest">Otwórz Rynek</button>' : off}</div>
  <div class="card"><h2>XTB</h2><p class="tiptext dim">${S.xtb.at ? `Stan z ${shortDate(S.xtb.at)}: ${money(xtbSum())}.` : "Portfel z pliku, który pobierasz z XTB. Ceny odświeżają się potem same."}</p><button class="btn ghost" data-p="page" data-v="xtb">${S.xtb.at ? "Otwórz portfel" : "Podłącz XTB"}</button></div>
  <div class="card"><h2>tenis4U</h2>${net ? sw(src, 'data-p="t4u"', "Rezerwacje z powiadomień", src && !NATIVE.hasAccess() ? "Włącz dostęp do powiadomień w ustawieniach" : "Czytam na telefonie powiadomienia aplikacji tenis4U") : off}<button class="btn ghost" data-p="page" data-v="games">Moje gry</button></div>
  <p class="note" style="margin-bottom:16px">Wydatki, salda i kwoty nie wychodzą z telefonu. Serwis z kursami dostaje tylko nazwę tego, co obserwujesz.</p>`;
}
Object.assign(PAGES, { links: linksView });
Object.assign(ACT, {
  watchadd: async (d, el) => {
    const old = Object.keys(S.watch).find(k => S.watch[k].sym === d.v); if (old) { openWatch(old); return; } el.disabled = true;
    try { const q = await getQuote(d.v, true); if (!q) throw new Error("serwis"); const id = "w" + Date.now().toString(36), w = S.watch[id] = { name: d.a, sym: d.v, prices: {}, cond: null, note: "" }; setWatch(w, q); putQuote(d.v, q); S.net.at ||= Date.now(); done(`Obserwujesz: ${d.a}`); }
    catch (e) { el.disabled = false; toast(e.message === "offline" ? "Brak połączenia z internetem" : "Nie ma kursu dla tego symbolu"); }
  },
  watchman: () => openWatch(""), quotes: () => { toast("Pobieram kursy…"); refreshQuotes(true); }, netq: () => { S.net.quotes = S.net.quotes ? 0 : 1; save(); render(); refreshQuotes(); },
  biedlogin: () => NATIVE.siteLogin(), biedsync: () => { if (syncBied(true)) render(); },
  biedoff: () => { NATIVE.siteForget(); Object.assign(NB(), { on: 0, st: "", at: 0, more: false }); save(); render(); toast("Rozłączone. Paragony zostają."); },
  t4u: () => { S.net.tennis = S.net.tennis ? 0 : 1; NATIVE.setSource(T4U, !!S.net.tennis); save(); render(); if (S.net.tennis && !NATIVE.hasAccess()) NATIVE.openAccessSettings(); },
  link: d => NATIVE?.openLink ? NATIVE.openLink(d.v) : window.open(d.v, "_blank", "noopener"),
});
{ let t = 0; document.addEventListener("input", e => { if (e.target.id !== "wfQ") return; clearTimeout(t); const q = e.target.value.trim(); t = setTimeout(() => findSymbol(q), 450); }); }
// po otwarciu aplikacji: dopiero gdy ekran jest gotowy i nic się nie dzieje
function netTick() { if (!NETOK() || document.hidden) return; setTimeout(() => { refreshQuotes(); syncBied(); }, 2500); }
