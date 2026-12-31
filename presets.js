/* Zapisane budżety: kilka gotowych zestawów, między którymi można się przełączać. „Claude” układa się sam z historii.
   S.presets = { id: { n, at, b: { income, save, reserve, slack, buffer, pay, cut, env }, needs, car, trip } }
   Włączenie działa od bieżącego (albo pierwszego) miesiąca budżetu; wcześniejsze miesiące zostają, jak były. */
const PKEYS = ["income", "save", "reserve", "slack", "buffer", "pay", "cut", "env"];
const presetOf = b => structuredClone(Object.fromEntries(PKEYS.filter(k => b[k] !== undefined && b[k] !== null).map(k => [k, b[k]])));
const budBase = () => S.bud ? Fin.budgetAt({ v: S.bud.v }, budNow()) : null;
// kategorie usunięte od czasu zapisu nie wracają: ich kwota przechodzi na luz
function presetClean(b) {
  const x = structuredClone(b); x.cut ||= {}; x.buffer ||= 0; x.reserve ||= 0; x.slack ||= 0;
  for (const c of Object.keys(x.env)) if (c !== "rare" && (!CATS[c] || !hasCat(c))) { x.slack += x.env[c]; delete x.env[c]; delete x.cut[c]; }
  return x;
}
const presetLife = b => Math.round(Fin.sum(Object.values(b.env)) + (b.slack || 0) + (b.reserve || 0));
const presetNoInv = b => b.pay?.inv > 0 ? Math.round(b.save - b.pay.inv * (1 - (b.pay.rate || 0) / 100)) : null;
const samePreset = (a, b) => !!a && !!b && Math.abs(a.save - b.save) < 1 && Math.abs((a.slack || 0) - (b.slack || 0)) < 1 && Math.abs((a.buffer || 0) - (b.buffer || 0)) < 1 && Math.abs((a.reserve || 0) - (b.reserve || 0)) < 1 && Object.keys({ ...a.env, ...b.env }).every(c => Math.abs((a.env[c] || 0) - (b.env[c] || 0)) < 1);

/* Budżet Claude: życie mieści się w samym etacie, więc każda faktura po podatku idzie na oszczędności.
   Tenis i trasy z planu tras. Paliwo w połowie drogi między trasami a tym, co naprawdę schodzi, żeby limit nie był fikcją. Resztę ścina po trochu. */
function claudePreset() {
  return keep("claude", () => {
    const m = budRaw(); if (!m || m.few) return null; const was = [S.needs, S.car, S.trip];
    try {
      S.trip = { ...tripNow() }; tripNeeds(); const p = S.year?.uop ? { uop: S.year.uop, inv: S.year.inv, rate: S.year.rate, zus: S.year.zus } : payGuess(); if (!(p.uop > 0)) return null;
      const room = Math.floor((p.uop - (hasBiz() ? p.zus || 0 : 0) - dailyOf(S.year) * 30) / 100) * 100, live = Math.max(0, Math.min(room, S.year?.live || room)), d = mineDraft({ pay: p, live, buffer: 0 }), real = realTrips()?.fuel || 0, need = needOf("fuel");
      if (d.env.fuel && real > need) { for (const c of Object.keys(d.cut)) { d.env[c] += d.cut[c]; delete d.cut[c]; } d.env.fuel = r10((need + real) / 2); trimDraft(d); }
      const short = Math.max(0, -bdFree(d)); d.save = Math.max(0, d.save - short); // brakujące schodzi z oszczędności, żeby budżet się sumował
      return { n: "Claude", b: presetOf(d), needs: structuredClone(S.needs), car: { ...S.car }, trip: { ...S.trip }, short };
    } finally { [S.needs, S.car, S.trip] = was; }
  });
}
const presetGet = id => id === "claude" ? claudePreset() : S.presets[id];
const saveMini = b => { const z = presetNoInv(b); return `<span style="display:block;text-align:right">${money(b.save)}</span>${z === null ? "" : `<small class="mini-sub" style="display:block;text-align:right">bez faktury ${money(Math.max(0, z))}</small>`}`; };
function presetDiff(b, cur) {
  const keys = Object.keys({ ...b.env, ...(cur?.env || {}) }).filter(c => (c === "rare" || CATS[c]) && (!WIT || b.env[c] || cur?.env[c])).sort((x, y) => (b.env[y] || 0) - (b.env[x] || 0));
  return `<table class="tbl"><thead><tr><th>Na miesiąc</th><th>ten</th>${cur ? "<th>obecny</th>" : ""}</tr></thead><tbody>${keys.map(c => `<tr><th scope="row">${esc(planName(c))}</th><td>${fmtNum(b.env[c] || 0)}</td>${cur ? `<td>${fmtNum(cur.env[c] || 0)}</td>` : ""}</tr>`).join("")}${WIT ? "" : `<tr><th scope="row">Luz i opłaty roczne</th><td>${fmtNum((b.slack || 0) + (b.reserve || 0))}</td>${cur ? `<td>${fmtNum((cur.slack || 0) + (cur.reserve || 0))}</td>` : ""}</tr>`}</tbody></table>`;
}
function presetsView() {
  const cur = budBase(), cl = WIT ? null : claudePreset(), l = Object.entries(S.presets).sort((a, b) => b[1].at - a[1].at), any = l.some(([, x]) => samePreset(x.b, cur)) || samePreset(cl?.b, cur);
  const card = (id, x) => { const on = samePreset(x.b, cur); return `<div class="card"><div class="ibx-head"><h2 style="margin:0">${esc(x.n)}</h2>${on ? '<span class="tag">włączony</span>' : ""}</div>${id === "claude" ? `<p class="tiptext dim">${x.short ? `Na życie wychodzi o ${money(x.short)} więcej, niż mieści się w samym etacie, więc tyle schodzi z oszczędności.` : "Życie mieści się w samym etacie, a każda faktura idzie na oszczędności."} Kwoty liczę z Twojej historii, więc z czasem się zmieniają.</p>` : ""}
    ${slim(WIT ? "Razem miesięcznie" : "Na życie", money(presetLife(x.b)))}${WIT ? "" : slim("Oszczędności", saveMini(x.b))}${x.b.buffer ? slim("Awaryjne", money(x.b.buffer)) : ""}<details class="adds"><summary>${svg("chart")}Kwoty w kategoriach</summary>${presetDiff(x.b, on ? null : cur)}</details>
    <div class="two">${on ? "" : `<button class="btn" data-p="preon" data-a="${esc(id)}">Włącz</button>`}${WIT ? "" : `<button class="btn ghost" data-p="preedit" data-a="${esc(id)}">Otwórz w kalkulatorze</button>`}</div>${id === "claude" ? "" : `<button class="link" data-p="premenu" data-a="${esc(id)}">Zmień nazwę albo usuń</button>`}</div>`; };
  return `${backBtn()}<div class="card"><h2>Zapisane budżety</h2><p class="tiptext">Włączony budżet działa od ${mGen(WIT ? budNow() : preFrom())}. Wcześniejsze miesiące się nie zmienią.${WIT ? ` Zapisują się tylko kwoty „${WGRP.m}”.` : ""}</p>${cur ? `${any ? "" : `<p class="tiptext dim">Obecny budżet nie jest zapisany pod żadną nazwą.</p>`}<button class="btn ${any ? "ghost" : ""}" data-p="prenew">${svg("plus")}Zapisz obecny pod nazwą</button>` : `<button class="btn ghost" data-p="budstart" data-v="mine">Ułóż własny</button>`}</div>
  ${cl ? card("claude", cl) : ""}${l.map(([id, x]) => card(id, x)).join("")}`;
}
function openPreName(id) {
  const x = S.presets[id], used = new Set(Object.values(S.presets).map(p => p.n)); let i = 1; while (used.has("Budżet " + i)) i++;
  openSheet(x ? "Zmień nazwę" : "Zapisz budżet", x ? "" : "Ta sama nazwa zastąpi wcześniejszy zapis.", `<input class="search" id="prN" maxlength="30" autocomplete="off" value="${esc(x?.n || "Budżet " + i)}" aria-label="Nazwa budżetu"><button class="btn" data-p="presave" data-a="${esc(id || "")}">Zapisz</button>${x ? `<button class="btn ghost" data-p="predel" data-a="${esc(id)}" style="color:var(--red)">Usuń ten zapis</button>` : ""}`);
}
const preSnap = () => JSON.stringify([S.bud, S.needs, S.car ?? null, S.trip, S.plan ?? null, S.biz ?? null]);
const preBack = was => { const [b, n, c, t, p, z] = JSON.parse(was); S.bud = b; S.needs = n; S.car = c; S.trip = t; if (p) S.plan = p; else delete S.plan; if (z) S.biz = z; else delete S.biz; ui.bm = null; ui.trip = null; ui.sp = null; save(); render(); };
// potrzeby (gry, trasy) należą do budżetu, więc wracają razem z nim
function preNeeds(x) { if (x.needs) S.needs = structuredClone(x.needs); if (x.car) S.car = { ...x.car }; if (x.trip) S.trip = { ...x.trip }; for (const c of Object.keys(S.needs)) if (!CATS[c] || !hasCat(c)) delete S.needs[c]; ui.trip = null; }
const preFrom = () => tplDraft("empty").from;

Object.assign(PAGES, { presets: presetsView });
Object.assign(ACT, {
  prenew: () => openPreName(""), premenu: d => openPreName(d.a),
  presave: d => {
    const n = $("#prN").value.trim(); if (!n) { toast("Wpisz nazwę"); return; } if (norm(n) === "CLAUDE") { toast("Tę nazwę ma budżet układany automatycznie"); return; }
    const was = JSON.stringify(S.presets), same = Object.entries(S.presets).find(([id, x]) => id !== d.a && norm(x.n) === norm(n));
    if (d.a) { if (same) { toast("Taka nazwa już jest"); return; } S.presets[d.a].n = n; }
    else { const b = budBase(); if (!b) return; S.presets[same?.[0] || "p" + Date.now().toString(36)] = { n, at: Date.now(), b: presetOf(b), needs: structuredClone(S.needs), car: S.car ? { ...S.car } : null, trip: S.trip ? { ...S.trip } : null }; }
    done(); toast(same ? `Zastąpiony: ${n}` : `Zapisany: ${n}`, () => { S.presets = JSON.parse(was); save(); render(); });
  },
  predel: d => { const x = S.presets[d.a]; delete S.presets[d.a]; done(); toast(`Usunięty: ${x.n}. Włączony budżet zostaje`, () => { S.presets[d.a] = x; save(); render(); }); },
  preon: d => { const x = presetGet(d.a); if (!x) return; const was = preSnap(), from = WIT ? budNow() : preFrom(); if (WIT) { putVersion(from, { env: { ...Object.fromEntries(Object.keys(budBase().env).map(c => [c, 0])), ...presetClean(x.b).env } }); ui.bm = null; save(); render(); toast(`Włączony: ${x.n}`, () => preBack(was)); return; } preNeeds(x); putBud({ ...presetClean(x.b), from }); ui.bd = null; ui.bm = null; save(); render(); toast(`Włączony: ${x.n}`, () => preBack(was)); },
  preedit: d => { const x = presetGet(d.a); if (!x) return; // trasy i potrzeby wchodzą dopiero z zapisem: samo obejrzenie niczego nie zmienia
    ui.bd = { ...tplDraft("empty"), pay: null, ...presetClean(x.b), pre: { needs: x.needs, car: x.car, trip: x.trip } }; openPage("budedit"); toast(`Wczytany: ${x.n}. Zapisz, żeby włączyć`); },
});
