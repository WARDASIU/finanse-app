/* Portfel z XTB: plik .xlsx (albo .zip z kilkoma) z „Historii konta”. XTB nie ma już API, a do konta maklerskiego aplikacja się nie loguje.
   Z pliku zostają pozycje i sumy. Numeru konta i danych z tytułów wpłat nie zapisujemy.
   S.xtb = { at, acc: { klucz: { type, cur, at, cash, paid, pos: { ticker: { n, cat, vol, val, cost } } } } } */
async function unzip(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), out = {}; let e = bytes.length - 22, sum = 0;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error("Ten plik jest uszkodzony");
  let p = v.getUint32(e + 16, true); const n = v.getUint16(e + 10, true); if (n > 500) throw new Error("Za dużo plików w archiwum");
  for (let i = 0; i < n; i++) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new Error("Ten plik jest uszkodzony");
    const how = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), full = v.getUint32(p + 24, true), nl = v.getUint16(p + 28, true), at = v.getUint32(p + 42, true), name = new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + nl));
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); if (name.endsWith("/")) continue; if ((sum += full) > 6e7) throw new Error("Plik jest za duży");
    const from = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), raw = bytes.subarray(from, from + size);
    out[name] = how ? new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()) : raw;
  }
  return out;
}
const unxml = s => s.replace(/&(lt|gt|quot|apos|amp|#\d+|#x[\da-f]+);/gi, (m, k) => ({ lt: "<", gt: ">", quot: '"', apos: "'", amp: "&" })[k] ?? String.fromCodePoint(k[1] === "x" ? parseInt(k.slice(2), 16) : +k.slice(1)));
const xtext = s => unxml([...s.matchAll(/<(?:\w+:)?t(?: [^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g)].map(m => m[1]).join(""));
async function readXlsx(files) {
  const txt = k => files[k] ? new TextDecoder().decode(files[k]) : "", shared = [...txt("xl/sharedStrings.xml").matchAll(/<(?:\w+:)?si>([\s\S]*?)<\/(?:\w+:)?si>/g)].map(m => xtext(m[1]));
  const rel = Object.fromEntries([...txt("xl/_rels/workbook.xml.rels").matchAll(/<Relationship [^>]*>/g)].map(m => [m[0].match(/ Id="([^"]+)"/)?.[1], (m[0].match(/Target="([^"]+)"/)?.[1] || "").replace(/^\/?(xl\/)?/, "xl/")])), out = {};
  for (const m of txt("xl/workbook.xml").matchAll(/<(?:\w+:)?sheet [^>]*>/g)) {
    const name = unxml(m[0].match(/ name="([^"]*)"/)?.[1] || ""), x = txt(rel[m[0].match(/ r:id="([^"]+)"/)?.[1]]), rows = [];
    for (const r of x.matchAll(/<(?:\w+:)?row(?: [^>]*)?>([\s\S]*?)<\/(?:\w+:)?row>/g)) {
      const row = []; let next = 0;
      for (const c of r[1].matchAll(/<(?:\w+:)?c( [^>]*?)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)) {
        const a = c[1] || "", ref = a.match(/ r="([A-Z]+)/)?.[1], i = ref ? [...ref].reduce((s, l) => s * 26 + l.charCodeAt(0) - 64, 0) - 1 : next, t = a.match(/ t="(\w+)"/)?.[1], val = c[2]?.match(/<(?:\w+:)?v(?: [^>]*)?>([\s\S]*?)<\/(?:\w+:)?v>/)?.[1]; next = i + 1; if (i > 200) continue;
        row[i] = t === "s" ? shared[+val] ?? "" : t === "inlineStr" ? xtext(c[2]) : val === undefined ? "" : t === "str" ? unxml(val) : +val;
      }
      rows.push(row);
    }
    out[name] = rows;
  }
  return out;
}
const xnum = v => typeof v === "number" ? v : parseFloat(String(v ?? "").replace(/[\s\u00a0]/g, "").replace(",", "."));
// nagłówek nie zawsze jest w tym samym wierszu, więc szukamy go po nazwach kolumn
function xtable(rows, need) {
  const i = (rows || []).findIndex(r => need.every(k => r.some(c => norm(c) === norm(k)))); if (i < 0) return null;
  const col = {}; rows[i].forEach((c, j) => { const k = norm(c); if (k && !(k in col)) col[k] = j; }); return { rows: rows.slice(i + 1).filter(r => r.length), get: (r, k) => r[col[norm(k)]] };
}
function parseXtb(name, sheets) {
  const by = re => Object.entries(sheets).find(([k]) => re.test(norm(k)))?.[1], open = by(/^OPEN POS/), cash = by(/^CASH OP/); if (!open && !cash) return null;
  const f = name.split("/").pop().match(/^(PLN|EUR|USD|IKE|IKZE|OKI)_(\w+)_/i), type = (f?.[1] || "").toUpperCase(), wrap = /^(IKE|IKZE|OKI)$/.test(type), acc = { type: wrap ? type : "", cur: wrap || !type ? "PLN" : type, pos: {}, cash: null, paid: null };
  const nr = f?.[2] || String([...(open || []), ...(cash || [])].find(r => /^ACCOUNT NUMBER/.test(norm(r[0])))?.[1] ?? ""), key = (type || "XTB") + "-" + hash(nr); // skrót zamiast numeru konta
  const o = xtable(open, ["Ticker", "Volume", "Value"]);
  if (o) {
    const cur = open.map(r => [r[1], r[3]]).find(r => /^OPEN POSITION VALUE$/.test(norm(r[0])) && /^[A-Z]{3}$/.test(r[1]))?.[1]; if (cur) acc.cur = cur;
    let last = "";
    for (const r of o.rows) {
      const t = String(o.get(r, "Ticker") || "").trim(), kind = String(o.get(r, "Type") || "").trim(), label = String(o.get(r, "Instrument/Position") || "").trim(), vol = xnum(o.get(r, "Volume")), val = xnum(o.get(r, "Value"));
      if (!t) continue; if (!kind) { last = label; (acc.pos[t] ||= { n: label, cat: String(o.get(r, "Category") || ""), vol: 0, val: 0, cost: 0 }).n = label; continue; }
      if (!(vol > 0) || !Number.isFinite(val)) continue; const x = acc.pos[t] ||= { n: last || t, cat: "", vol: 0, val: 0, cost: 0 }, gain = xnum(o.get(r, "Net Profit"));
      if (/^SELL/.test(norm(kind))) { x.short = 1; continue; } x.vol += vol; x.val += val; x.cost += val - (gain || 0);
    }
    for (const [t, x] of Object.entries(acc.pos)) { if (!(x.vol > 0)) delete acc.pos[t]; else { x.vol = Math.round(x.vol * 1e6) / 1e6; x.val = Fin.r2(x.val); x.cost = Fin.r2(x.cost); } }
  }
  const c = xtable(cash, ["Type", "Time", "Amount"]);
  if (c) {
    const ops = c.rows.map(r => ({ k: norm(c.get(r, "Type")), t: typeof c.get(r, "Time") === "number" ? c.get(r, "Time") : Date.parse(c.get(r, "Time")) / 864e5, a: xnum(c.get(r, "Amount")) })).filter(x => x.k && x.k !== "TOTAL" && Number.isFinite(x.a)).sort((a, b) => a.t - b.t);
    // wolne środki znamy tylko z pełnej historii: saldo liczone od początku nie może zejść poniżej zera
    let run = 0, ok = ops.length > 0; for (const x of ops) { run += x.a; if (run < -1) ok = false; }
    if (ok) { acc.cash = Fin.r2(run); acc.paid = Fin.r2(Fin.sum(ops.filter(x => /DEPOSIT|WITHDRAWAL|TRANSFER/.test(x.k)).map(x => x.a))); }
  }
  return { key, acc };
}
async function importXtb(name, bytes) {
  const files = await unzip(bytes), books = []; let n = 0;
  if (files["xl/workbook.xml"]) books.push([name, files]); else for (const [k, b] of Object.entries(files)) if (/\.xlsx$/i.test(k)) books.push([k, await unzip(b)]);
  for (const [k, f] of books) { const r = parseXtb(k, await readXlsx(f)); if (!r) continue; n++; r.acc.at = isoDay(new Date()); if (r.acc.cash === null && S.xtb.acc[r.key]?.cash !== undefined) { r.acc.cash = S.xtb.acc[r.key].cash; r.acc.paid = S.xtb.acc[r.key].paid; } S.xtb.acc[r.key] = r.acc; }
  if (!n) throw new Error("To nie jest historia konta z XTB"); S.xtb.at = isoDay(new Date()); S.net.at = 0; save(); netTick();
  const k = Fin.sum(Object.values(S.xtb.acc).map(a => Object.keys(a.pos).length)); return `XTB: ${k} ${plural(k, "pozycja", "pozycje", "pozycji")} w portfelu`;
}
/* ---------- wycena ---------- */
const XSUF = { US: "", PL: ".WA", UK: ".L", DE: ".DE", FR: ".PA", NL: ".AS", IT: ".MI", ES: ".MC", BE: ".BR", PT: ".LS", CH: ".SW", SE: ".ST", DK: ".CO", NO: ".OL", FI: ".HE", CZ: ".PR" };
const xsym = t => { const m = t.match(/^(.+)\.([A-Z]{2})$/); return m && m[2] in XSUF ? m[1].replace(/[. ]/g, "-") + XSUF[m[2]] : null; };
const xtbSyms = () => [...new Set(Object.values(S.xtb.acc).flatMap(a => Object.keys(a.pos).map(xsym)).filter(Boolean))].slice(0, 60);
const xtbCurs = () => Object.values(S.xtb.acc).map(a => a.cur);
// nowy kurs bierzemy tylko, gdy pasuje do ceny z pliku; inaczej to może być inny papier o tym samym skrócie
function xtbPos(a, t) {
  const x = a.pos[t], rate = fx(a.cur), q = S.quotes[xsym(t)], qr = q && fx(q.cur), file = rate === null ? null : x.val * rate, live = q && qr !== null && file !== null && q.d >= a.at ? x.vol * q.p * qr : null, ok = live !== null && Math.abs(live / file - 1) < .5;
  return { ...x, t, now: ok ? Fin.r2(live) : file === null ? null : Fin.r2(file), live: ok, day: ok && q.prev ? (q.p / q.prev - 1) * 100 : null, gain: file === null ? null : Fin.r2((ok ? live : file) - x.cost * rate) };
}
const xtbAcc = a => { const l = Object.keys(a.pos).map(t => xtbPos(a, t)), r = fx(a.cur); return { l, now: Fin.r2(Fin.sum(l.map(x => x.now || 0)) + (a.cash && r ? a.cash * r : 0)), miss: r === null }; };
// ręcznie wpisane „XTB” w majątku albo OKI to te same pieniądze: wtedy nie liczymy ich drugi raz
const xtbTwice = () => [...Object.values(S.assets), ...Object.values(S.oki)].some(x => /\bXTB\b/i.test(x.name));
const xtbSum = () => Fin.r2(Fin.sum(Object.values(S.xtb.acc).map(a => xtbAcc(a).now)));
function xtbView() {
  const accs = Object.entries(S.xtb.acc), how = `<ol class="steps"><li>W xStation otwórz <b>Historię konta</b> i eksport do pliku Excel.</li><li>Wybierz cały okres, od początku.</li><li>Udostępnij plik do Finansów albo wczytaj go tutaj. Może być też .zip.</li></ol>`, load = '<button class="btn" data-act="import">Wczytaj plik z XTB</button>', open = '<button class="btn ghost" data-p="link" data-v="https://xstation5.xtb.com/">Otwórz XTB</button>';
  if (!accs.length) return `${backBtn()}<div class="card"><h2>Portfel z XTB</h2><p class="tiptext">Wczytaj plik raz, a wartość będzie się odświeżać z bieżących kursów. Nowy plik jest potrzebny dopiero, gdy coś kupisz albo sprzedasz.</p>${how}${load}${open}</div><p class="note">XTB nie udostępnia połączenia dla innych aplikacji, dlatego jest plik. Hasła do XTB nigdzie nie wpisujesz.</p>`;
  const v = accs.map(([k, a]) => [k, a, xtbAcc(a)]), gain = Fin.sum(v.flatMap(x => x[2].l.map(p => p.gain || 0))), sum = xtbSum();
  return `${backBtn()}<div class="card"><div class="hero-label">W XTB razem</div><div class="hero-num">${money(sum)}</div><div class="stats"><div><div class="k">${gain >= 0 ? "Zysk na otwartych" : "Strata na otwartych"}</div><div class="v ${gain >= 0 ? "good" : "bad"}">${money(Math.abs(gain))}</div></div><div><div class="k">Pozycje z pliku</div><div class="v">${shortDate(S.xtb.at)}</div></div></div>
    ${xtbTwice() ? '<p class="tiptext bad">Masz też ręcznie wpisane XTB w majątku albo OKI. Do majątku liczę tylko tamten wpis.</p>' : ""}${v.some(x => x[2].miss) ? '<p class="tiptext bad">Brakuje kursu waluty, więc część konta nie jest policzona. Odśwież kursy.</p>' : ""}
    ${NETOK() ? '<button class="btn ghost" data-p="quotes" style="margin-top:10px">Odśwież kursy</button>' : ""}</div>
  ${v.map(([k, a, x]) => `<div class="card"><div class="sec-h"><h2>${a.type ? a.type : `Konto ${esc(a.cur)}`}</h2><span class="tot">${money(x.now)}</span></div>${x.l.sort((p, q) => (q.now || 0) - (p.now || 0)).map(p => `<div class="bill"><span class="ico">${svg("chart")}</span><span class="n">${esc(p.n)}</span><span class="a">${p.now === null ? "" : money(p.now)}</span><span class="meta">${esc(p.t)} · ${String(p.vol).replace(".", ",")} szt.${p.gain === null ? "" : ` · ${p.gain >= 0 ? "zysk" : "strata"} ${money(Math.abs(p.gain))}`}${p.day !== null ? ` · ostatnia sesja ${pc(p.day)}` : p.live ? "" : " · cena z pliku"}</span></div>`).join("") || '<p class="tiptext dim">Brak otwartych pozycji.</p>'}
    ${a.cash !== null ? `<div class="field slim"><span>Wolne środki</span><span class="num">${new Intl.NumberFormat("pl-PL", { style: "currency", currency: a.cur }).format(a.cash)}</span></div>` : '<p class="mini-sub">Wolnych środków nie znam. Potrzebna jest historia od początku konta.</p>'}<button class="link" data-p="xtbdel" data-a="${esc(k)}">Usuń to konto</button></div>`).join("")}
  <div class="card"><h2>Kupiłeś albo sprzedałeś?</h2>${how}${load}${open}</div><p class="note" style="margin-bottom:16px">Wartość jest przybliżona: ceny bywają opóźnione, bez opłat za przewalutowanie i podatku. Dokładną zobaczysz w XTB.</p>`;
}
Object.assign(PAGES, { xtb: xtbView });
Object.assign(ACT, { xtbdel: d => { const a = S.xtb.acc[d.a], at = S.xtb.at; delete S.xtb.acc[d.a]; if (!Object.keys(S.xtb.acc).length) S.xtb.at = null; done(); toast("Usunięte", () => { S.xtb.acc[d.a] = a; S.xtb.at = at; save(); render(); }); } });
