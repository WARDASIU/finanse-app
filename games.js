/* Gry w tenisa: rezerwacje z powiadomień aplikacji tenis4U (czytane na telefonie) i dopisane ręcznie.
   Regulamin tenis4U zabrania programów pobierających dane z serwisu, więc z nim samym się nie łączymy.
   S.games = { id: { d, t, h, p (gdzie), o (z kim), k ("t" = trening), r ("w" wygrana, "l" przegrana), s (wynik), c (co ćwiczyć), src } }; S.gameLog = powiadomienia, z których nie dało się odczytać terminu */
const T4U = "pl.tenis4u.android.free";
const MONRE = ["STY", "LUT", "MAR", "KWI", "MAJ", "CZE", "LIP", "SIE", "WRZ", "PAZ", "LIS", "GRU"];
function parseGame(text, time) {
  const s = norm(text), now = isoDay(new Date(time)), y = +now.slice(0, 4), iso = (yy, m, d) => `${yy}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`; let m, d = null, yearless = false;
  if (m = s.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/)) d = m[0];
  else if (m = s.match(/\b(\d{1,2})[.\/-](\d{1,2})[.\/-](20\d{2})\b/)) d = iso(m[3], +m[2], +m[1]);
  else if (m = s.match(/\b(\d{1,2}) (STY|LUT|MAR|KWI|MAJ|CZE|LIP|SIE|WRZ|PAZ|LIS|GRU)[A-Z]*(?: (20\d{2}))?/)) { d = iso(m[3] || y, MONRE.indexOf(m[2]) + 1, +m[1]); yearless = !m[3]; }
  else if (m = s.match(/\b(\d{1,2})\.(\d{2})\b(?!:|\.?\d| ?(?:ZL|PLN))/)) { d = iso(y, +m[2], +m[1]); yearless = true; }
  else if (/\bPOJUTRZE\b/.test(s)) d = addDays(now, 2); else if (/\bJUTRO\b/.test(s)) d = addDays(now, 1); else if (/\bDZIS(IAJ)?\b/.test(s)) d = now;
  if (yearless && d < addDays(now, -60)) d = (y + 1) + d.slice(4);
  if (!d || isNaN(Date.parse(d)) || new Date(d + "T12:00:00Z").toISOString().slice(0, 10) !== d) return null;
  const t = [...s.matchAll(/\b([01]?\d|2[0-3]):([0-5]\d)\b/g)].map(x => +x[1] * 60 + +x[2]); if (!t.length) return null;
  const hm = v => `${String(Math.floor(v / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`, len = t[1] > t[0] && t[1] - t[0] <= 360 ? (t[1] - t[0]) / 60 : null;
  return { d, t: hm(t[0]), h: len, off: /ANULOW|ODWOLAN|ODWOLUJ|ZREZYGN|USUNIET/.test(s) };
}
function ingestGame(n) {
  const text = `${n.title || ""} ${n.text || ""}`, g = parseGame(text, n.time), court = /REZERW|KORT|GRASZ|GRA\b|PRZYPOM|TRENING|ANULOW|ODWOL/.test(norm(text)) && !/TURNIEJ|LIGA\b|LIGOW/.test(norm(text));
  if (!g || !court) { if (court) S.gameLog = [{ t: n.time, text: text.trim().slice(0, 200) }, ...S.gameLog].slice(0, 10); return null; }
  const same = Object.entries(S.games).find(([, x]) => x.d === g.d && x.t === g.t);
  if (g.off) { if (same) delete S.games[same[0]]; return null; }
  if (same) { if (g.h) same[1].h = g.h; return null; }
  const id = "g" + Math.round(n.time).toString(36) + Math.random().toString(36).slice(2, 5); S.games[id] = { d: g.d, t: g.t, h: g.h || 1, p: "", src: "t4u" }; return id;
}
const gameCost = g => g.h * tennisRate(g.d);
function gamesView() {
  const now = new Date(), today = isoDay(now), all = Object.entries(S.games).sort((a, b) => (a[1].d + a[1].t).localeCompare(b[1].d + b[1].t)), next = all.filter(([, g]) => g.d >= today), past = all.filter(([, g]) => g.d < today).reverse(), mo = monthKey(today), done1 = all.filter(([, g]) => monthKey(g.d) === mo && g.d < today), plan = next.filter(([, g]) => monthKey(g.d) === mo);
  const goal = Math.round(Fin.sum((S.needs.tennis || []).filter(x => x.n !== BALLS).map(perMonth))), pays = ENRICHED.filter(t => t.cat === "tennis" && t.amount < 0 && monthKey(t.date) === mo);
  const row = ([id, g]) => `<button class="bill" data-p="game" data-a="${esc(id)}">${ico("tennis")}<span class="n">${cap1(nearDay(g.d))}, ${esc(g.t)}</span><span class="a">${String(g.h).replace(".", ",")} h</span><span class="meta">${[g.k ? "trening" : "", g.o && esc(g.o), g.r && `<b class="${g.r === "w" ? "good" : "bad"}">${g.r === "w" ? "wygrana" : "przegrana"}</b>${g.s ? " " + esc(g.s) : ""}`, g.p && esc(g.p), !g.k && !g.r && g.d < today ? "dopisz wynik" : ""].filter(Boolean).join(" · ") || "mecz"}</span></button>`;
  return `${backBtn()}<div class="card"><div class="hero-label">${cap1(monthName(mo))}</div><div class="hero-num">${done1.length + plan.length}${goal ? ` z ${goal}` : ""} ${plural(goal || done1.length + plan.length, "gra", "gry", "gier")}</div>
    <p class="tiptext dim">Zagrane: ${done1.length}, umówione: ${plan.length}.${WIT ? "" : ` Na tenis poszło ${money(-Fin.sum(pays.map(t => t.amount)))}, bez paliwa.`}</p>${WIT ? "" : `<button class="bill" data-p="page" data-v="trips"><span class="ico">${svg("pin")}</span><span class="n">Jedna gra z dojazdem</span><span class="a">${money(tripSum(tripNow()).one)}</span><span class="meta">policz cały miesiąc</span></button>`}<button class="btn" data-p="game" data-a="">${svg("plus")}Dodaj grę</button></div>
  ${gameStats(all.map(x => x[1]))}${next.length ? `<div class="card"><h2>Umówione</h2>${next.map(row).join("")}</div>` : ""}${past.length ? `<div class="card"><h2>Zagrane</h2>${past.slice(0, 40).map(row).join("")}</div>` : ""}
  ${S.gameLog.length ? `<div class="card"><h2>Nie odczytałem terminu</h2>${S.gameLog.map((x, i) => `<div class="field slim"><span>${esc(x.text)}</span><button class="xs" data-p="gamelog" data-a="${i}" aria-label="Ukryj">${svg("close")}</button></div>`).join("")}</div>` : ""}
  ${NETOK() && !S.net.tennis ? '<div class="card"><h2>Automatycznie z tenis4U</h2><p class="tiptext dim">Gdy aplikacja tenis4U przyśle powiadomienie o rezerwacji, gra dopisze się sama.</p><button class="btn ghost" data-p="t4u">Włącz</button></div>' : ""}
  <button class="btn ghost" data-p="link" data-v="https://app.tenis4u.pl/" style="margin-bottom:16px">Otwórz tenis4U</button>`;
}
function gameStats(l) {
  const y = isoDay(new Date()).slice(0, 4), done1 = l.filter(g => g.d.slice(0, 4) === y && g.d <= isoDay(new Date())), res = done1.filter(g => g.r && !g.k), w = res.filter(g => g.r === "w").length; if (!done1.length) return "";
  const by = Object.values(res.filter(g => g.o).reduce((o, g) => { const k = o[norm(g.o)] ||= { n: g.o, w: 0, l: 0 }; k[g.r]++; return o; }, {})).sort((a, b) => b.w + b.l - a.w - a.l).slice(0, 6), tip = l.filter(g => g.c && g.d <= isoDay(new Date())).sort((a, b) => b.d.localeCompare(a.d))[0];
  return `<div class="card"><h2>Rok ${y}</h2>${slim("Mecze i treningi", `${done1.filter(g => !g.k).length} i ${done1.filter(g => g.k).length}`)}${slim("Godziny na korcie", num1(Fin.sum(done1.map(g => g.h))))}${res.length ? slim("Wygrane i przegrane", `${w} : ${res.length - w}`) : ""}${by.length ? `<h4 class="sh">Z kim</h4>${by.map(k => slim(esc(k.n), `${k.w} : ${k.l}`)).join("")}` : ""}${tip ? `<p class="tiptext" style="margin-top:8px">Do poćwiczenia, z ${shortDate(tip.d)}: <b>${esc(tip.c)}</b></p>` : ""}</div>`;
}
function openGame(id) {
  const g = S.games[id] || { d: isoDay(new Date()), t: "18:00", h: 1, p: "" };
  const seg = (i, v, l) => `<div class="seg" id="${i}" style="margin:8px 0">${l.map(([k, n]) => `<button data-p="press" data-v="${k}" aria-pressed="${(v || "") === k}">${n}</button>`).join("")}</div>`;
  openSheet(id ? "Zmień grę" : "Dodaj grę", "", `${seg("gaK", g.k, [["", "Mecz"], ["t", "Trening"]])}<div class="field"><span>Dzień</span><input class="inp" id="gaD" type="date" value="${esc(g.d)}"></div><div class="field"><span>Godzina</span><input class="inp" id="gaT" type="time" value="${esc(g.t)}"></div>
    <div class="field"><span>Ile godzin</span><input class="inp" id="gaH" type="number" inputmode="decimal" step="0.5" min="0.5" max="6" value="${g.h}" style="width:96px"></div><div class="field"><span>Z kim</span><input class="inp" id="gaO" maxlength="40" value="${esc(g.o || "")}" style="width:58%"></div><div class="field"><span>Gdzie</span><input class="inp" id="gaP" maxlength="60" value="${esc(g.p || "")}" style="width:58%"></div>
    <h4 class="sh">Po grze</h4>${seg("gaR", g.r, [["", "Bez wyniku"], ["w", "Wygrana"], ["l", "Przegrana"]])}<div class="field"><span>Wynik</span><input class="inp" id="gaS" maxlength="30" value="${esc(g.s || "")}" placeholder="6:4 3:6 10:7" style="width:58%"></div><div class="field"><span>Co poćwiczyć</span><input class="inp" id="gaC" maxlength="80" value="${esc(g.c || "")}" placeholder="np. drugi serwis" style="width:58%"></div>
    <div style="height:10px"></div><button class="btn" data-p="gamesave" data-a="${esc(id)}">Zapisz</button>${id ? `<button class="btn ghost" data-p="gamedel" data-a="${esc(id)}" style="color:var(--red)">Usuń</button>` : ""}<p class="note" style="margin-top:8px">To kalendarz gier. Wydatek dopisze się z płatności.</p>`);
}
Object.assign(PAGES, { games: gamesView });
Object.assign(ACT, {
  game: d => openGame(d.a), gamelog: d => { S.gameLog.splice(+d.a, 1); save(); render(); },
  gamesave: d => { const day = $("#gaD").value, t = $("#gaT").value, h = numOf("#gaH"); if (!day || !t || !(h > 0 && h <= 6)) { toast("Podaj dzień, godzinę i czas gry"); return; } S.games[d.a || "g" + Date.now().toString(36)] = { ...S.games[d.a], d: day, t, h, p: $("#gaP").value.trim(), o: $("#gaO").value.trim(), k: $("#gaK [aria-pressed=true]")?.dataset.v || "", r: $("#gaR [aria-pressed=true]")?.dataset.v || "", s: $("#gaS").value.trim(), c: $("#gaC").value.trim() }; done("Zapisane"); },
  gamedel: d => { const g = S.games[d.a]; delete S.games[d.a]; done(); toast("Usunięte", () => { S.games[d.a] = g; save(); render(); }); },
});
