/* Ustawienia wyglądu: co widać na pulpicie, w jakiej kolejności, ekran startowy, alerty budżetu.
   S.ui = { hide: { sekcja: 1, "t:skrót": 1 }, order: [sekcje], start, swipe, alert, push, warn, recent } */
const UI0 = { hide: {}, order: [], start: "main", last: "main", swipe: 1, alert: 1, push: 1, warn: 80, recent: 6, theme: "denim" };
// palety są w index.html jako [data-theme]; tu nazwa, kolory paska systemu (jasny, ciemny) i czy paleta jest zawsze ciemna
const THEMES = { denim: ["Denim", "#162C49", "#142740"], sliwka: ["Śliwka", "#43234A", "#321C39"], noc: ["Noc i limonka", "#0B0C0F", "#0B0C0F", 1], bordo: ["Bordo i fiolet", "#551528", "#43111F"] };
let DARKRULES = null;
function applyTheme() {
  const k = THEMES[S.ui.theme] ? S.ui.theme : UI0.theme; if (applyTheme._k === k) return; applyTheme._k = k;
  document.documentElement.dataset.theme = k; document.querySelectorAll('meta[name="theme-color"]').forEach((m, i) => { m.content = THEMES[k][i + 1]; });
  // paleta zawsze ciemna: reguły dla ciemnego telefonu działają wtedy bez warunku
  DARKRULES ||= [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r.media && /prefers-color-scheme:\s*dark/.test(r.media.mediaText)).map(r => [r, r.media.mediaText]);
  for (const [r, was] of DARKRULES) r.media.mediaText = THEMES[k][3] ? "all" : was;
}
const SECS = { strip: "Konto, oszczędności, gotówka", budget: "Budżet: ile zostało", year: "Plan roku", week: "Ostatni tydzień", split: "Podziel wypłatę", plan: "Plan oszczędzania", menu: "Skróty", soon: "Nadchodzące opłaty", tips: "Gdzie możesz oszczędzić", savings: "Taniej niż zwykle", recent: "Ostatnie wpisy", cats: "Kategorie", trend: "Miesiąc do miesiąca", tennis: "Tenis", fixed: "Stałe opłaty", smoke: "Nie palę" };
const secOrder = () => { const o = S.ui.order.filter(k => SECS[k]); Object.keys(SECS).forEach((k, i, all) => { if (!o.includes(k)) { const p = o.indexOf(all[i - 1]); o.splice(p < 0 ? (i ? o.length : 0) : p + 1, 0, k); } }); return o; };
const sw = (on, attrs, t, sub) => `<button class="swrow" ${attrs} role="switch" aria-checked="${!!on}"><span>${t}${sub ? `<span class="mini-sub" style="display:block">${sub}</span>` : ""}</span><i class="sw"></i></button>`;
const pick = (k, opts) => `<div class="seg" style="margin:4px 0 10px">${opts.map(([v, n]) => `<button data-p="uiset" data-a="${k}" data-v="${v}" aria-pressed="${String(S.ui[k]) === String(v)}">${n}</button>`).join("")}</div>`;
function looksView() {
  const o = secOrder();
  return `${backBtn()}<div class="card"><h2>Kolory</h2><div class="themes">${Object.entries(THEMES).map(([k, [n]]) => `<button class="theme" data-theme="${k}" data-p="uiset" data-a="theme" data-v="${k}" aria-pressed="${applyTheme._k === k}"><span class="tp"><i></i><b>250 zł</b><em></em></span>${n}</button>`).join("")}</div><p class="mini-sub" style="margin-top:8px">„Noc” jest zawsze ciemna. Pozostałe są jasne albo ciemne, zależnie od ustawień telefonu.</p></div>
  <div class="card"><h2>Ekran startowy</h2>${pick("start", [["main", "Przegląd"], ["budget", "Budżet"], ["last", "Ostatni"]])}${sw(S.ui.swipe, 'data-p="uisw" data-v="swipe"', "Przesuwanie palcem", "W lewo do budżetu, w prawo do przeglądu")}</div>
  <div class="card"><h2>Skróty na przeglądzie</h2>${TOOLS().map(([v, , n]) => sw(!S.ui.hide["t:" + v], `data-p="uihide" data-v="t:${v}"`, n)).join("")}<p class="mini-sub" style="margin-top:8px">Ukryte ekrany nadal otworzysz z listy niżej.</p></div>
  <div class="card"><h2>Sekcje przeglądu</h2>${o.map((k, i) => `<div class="secrow">${sw(!S.ui.hide[k], `data-p="uihide" data-v="${k}"`, SECS[k])}<button class="xs up" data-p="uimove" data-v="${k}" data-a="-1" aria-label="${SECS[k]}: wyżej" ${i ? "" : "disabled"}>${svg("chevL")}</button><button class="xs down" data-p="uimove" data-v="${k}" data-a="1" aria-label="${SECS[k]}: niżej" ${i < o.length - 1 ? "" : "disabled"}>${svg("chevL")}</button></div>`).join("")}
    <h4 class="sh">Ile ostatnich wpisów</h4>${pick("recent", [[3, "3"], [6, "6"], [10, "10"], [15, "15"]])}</div>
  <div class="card"><h2>Wszystkie ekrany</h2><div class="chips-wrap" style="margin:0">${TOOLS().map(([v, i, n]) => `<button class="choice" data-p="page" data-v="${v}">${svg(i)}${n}</button>`).join("")}</div></div>
  <button class="btn ghost" data-p="uireset" style="margin-bottom:16px">Przywróć domyślny układ</button>`;
}
function alertsView() {
  const push = NATIVE?.setBudget, blocked = push && S.ui.push && !NATIVE.canNotify();
  return `${backBtn()}<div class="card"><h2>Gdy przekroczysz kategorię</h2>${sw(S.ui.alert, 'data-p="uisw" data-v="alert"', "Alert w aplikacji", WIT ? "Okienko, gdy wydasz więcej niż w tabeli" : "Wibracja i propozycja, skąd wziąć pieniądze")}${push ? sw(S.ui.push, 'data-p="uipush"', "Powiadomienie na telefonie", "Także przy zamkniętej aplikacji, gdy bank albo Portfel pokaże płatność w znanym sklepie") : ""}${blocked ? '<p class="tiptext bad">Android blokuje powiadomienia tej aplikacji.</p><button class="btn" data-remind="ask">Zezwól na powiadomienia</button>' : ""}</div>
  ${WIT ? "" : `<div class="card"><h2>Ostrzegaj wcześniej</h2><p class="tiptext dim">Kategoria zmieni kolor, gdy wydasz tyle z limitu.</p>${pick("warn", [[70, "70%"], [80, "80%"], [90, "90%"], [0, "Wcale"]])}</div>
  <div class="card"><h2>Budżet</h2><button class="btn" data-p="budedit">Otwórz kalkulator</button>${S.bud ? `<h4 class="sh">Niewydane przechodzi na kolejny miesiąc</h4>${Object.keys(Fin.budgetAt(S.bud, budNow()).env).filter(c => c === "rare" || CATS[c]).map(c => sw(S.bud.carry[c], `data-p="carry" data-v="${c}"`, esc(planName(c)))).join("")}` : ""}</div>`}`;
}
const looksCard = () => `<div class="card"><h2>Aplikacja</h2>${[["links", "swap", "Połączenia: Biedronka, kursy, XTB, tenis4U"], ["looks", "sliders", "Wygląd i pulpity"], ["alerts", "bell", "Budżet i alerty"]].filter(x => !WIT || x[0] !== "links").map(([v, i, n]) => `<button class="payrow" data-p="page" data-v="${v}"><span style="display:flex;align-items:center;gap:10px"><span class="ico">${svg(i)}</span>${n}</span>${svg("chevR")}</button>`).join("")}</div>`;
function setDesk(v) {
  if (ui.view !== "overview" || ui.page || ui.catDetail) goView("overview");
  ui.dash = v; ui.bm = null; if (S.ui.last !== v) { S.ui.last = v; save(true); } render(true); scrollTo(0, 0);
}
Object.assign(PAGES, { looks: looksView, alerts: alertsView });
Object.assign(ACT, {
  uiset: d => { S.ui[d.a] = isNaN(+d.v) ? d.v : +d.v; save(); render(); }, uisw: d => { S.ui[d.v] = S.ui[d.v] ? 0 : 1; save(); render(); },
  uihide: d => { if (S.ui.hide[d.v]) delete S.ui.hide[d.v]; else S.ui.hide[d.v] = 1; save(); render(); },
  uimove: d => { const o = secOrder(), i = o.indexOf(d.v), j = i + +d.a; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; S.ui.order = o; save(); render(); },
  uipush: () => { S.ui.push = S.ui.push ? 0 : 1; save(); render(); if (S.ui.push && !NATIVE.canNotify()) NATIVE.askNotify(); },
  uireset: () => { const was = S.ui; S.ui = { ...S.ui, hide: structuredClone(UI0.hide), order: [], start: UI0.start, swipe: UI0.swipe, recent: UI0.recent }; save(); render(); toast("Układ domyślny", () => { S.ui = was; save(); render(); }); },
});
// przesunięcie palcem między pulpitami; start przy krawędzi zostawiamy systemowemu „wstecz”
{ let p = null;
  document.addEventListener("touchstart", e => { const t = e.touches[0]; p = e.touches.length === 1 && S.ui.swipe && ui.view === "overview" && !ui.page && !ui.catDetail && ENRICHED.length && !$("#sheet").classList.contains("open") && t.clientX > 32 && t.clientX < innerWidth - 32 && !e.target.closest("input, select, textarea, nav, header") ? { x: t.clientX, y: t.clientY } : null; }, { passive: true });
  document.addEventListener("touchend", e => { if (!p) return; const t = e.changedTouches[0], dx = t.clientX - p.x, dy = t.clientY - p.y, to = dx < 0 ? "budget" : "main"; p = null; if (Math.abs(dx) > 64 && Math.abs(dx) > 2 * Math.abs(dy) && ui.dash !== to) setDesk(to); }, { passive: true }); }
