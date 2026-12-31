// ===== v217: Buchungsbestätigungen (PDF) aus dem Drive-Ordner prüfen und eintragen. Läuft ohne Claude: Apps-Script liefert die PDFs, die App liest sie. =====
    const RT_HB_FOLDER = 'Hotel Buchungsbestätigungen';
    const RT_HB_MON = ['januar', 'februar', 'märz', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'dezember'], RT_HB_WD = ['sonntag', 'montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag'];
    const rtHbMon = (s) => { const t = String(s || '').toLowerCase().replace('maerz', 'märz'); return t.length < 3 ? -1 : RT_HB_MON.findIndex((m) => m === t || m.startsWith(t.replace(/\.$/, ''))); };
    const rtHbIso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    let rtPdfLib = null;
    async function rtPdfPages(b64) {
      if (!rtPdfLib) { const u = (f) => new URL('pdfjs/' + f, location.href.split('#')[0]).href; const L = await (new Function('u', 'return import(u)'))(u('pdf.min.mjs')); L.GlobalWorkerOptions.workerSrc = u('pdf.worker.min.mjs'); rtPdfLib = L; }
      const bin = atob(b64), data = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) data[i] = bin.charCodeAt(i);
      const doc = await rtPdfLib.getDocument({ data, isEvalSupported: false, verbosity: 0 }).promise, out = [];
      try { for (let p = 1; p <= Math.min(doc.numPages, 6); p++) { const pg = await doc.getPage(p), c = await pg.getTextContent(); out.push({ w: pg.view[2] - pg.view[0], items: c.items.filter((i) => i.str && i.str.trim()).map((i) => ({ x: i.transform[4], y: i.transform[5], w: i.width, s: i.str })) }); } } finally { try { doc.destroy(); } catch (e) {} }
      return out;
    }
    /* Textstücke zeilenweise von oben nach unten, links nach rechts */
    const rtPdfLines = (items) => { const L = []; items.forEach((i) => { let l = L.find((q) => Math.abs(q.y - i.y) < 3); if (!l) { l = { y: i.y, a: [] }; L.push(l); } l.a.push(i); }); L.sort((a, b) => b.y - a.y); return L.map((l) => { l.a.sort((a, b) => a.x - b.x); let s = '', e = null; l.a.forEach((i) => { s += (e != null && i.x - e > 0.8 && !/\s$/.test(s) ? ' ' : '') + i.s; e = i.x + i.w; }); return s.replace(/\s+/g, ' ').trim(); }); };
    /* Booking.com-Bestätigung (deutsch) → { h, miss, notes } oder { error } */
    function rtBookingPdf(pages, trip) {
      const all = pages.map((p) => rtPdfLines(p.items).join('\n')).join('\n');
      if (all.replace(/\s/g, '').length < 80) return { error: 'Die PDF enthält keinen lesbaren Text (vermutlich ein Scan).' };
      const codeM = /BUCHUNGSNUMMER:?\s*([\d.]{6,20}\d)/i.exec(all), p1 = pages[0].items, find = (re) => p1.find((i) => re.test(i.s.trim()));
      const hA = find(/^ANREISE\b/), row = (re) => hA && p1.find((i) => re.test(i.s.trim()) && Math.abs(i.y - hA.y) < 3), hD = row(/^ABREISE\b/), hZ = row(/^(ZIMMER|WOHNEINHEIT|UNTERK)/); /* v218: Ferienwohnungen haben „WOHNEINHEITEN“ */
      if (!/booking\.com/i.test(all) || !codeM || !hA || !hD || !hZ) return { error: 'Kein bekanntes Format. Automatisch lesbar sind deutsche Booking.com-Bestätigungen.' };
      if (/Buchung (wurde |ist )?storniert|Stornierungsbestätigung/i.test(all)) return { error: 'Das ist eine Stornierung, keine gültige Buchung.' };
      const pr = p1.filter((i) => /^PREIS$/i.test(i.s.trim()) && i.y < hA.y).sort((a, b) => b.y - a.y)[0], yLow = pr ? pr.y + 2 : hA.y - 150, mid = (i) => i.x + i.w / 2, bA = hA.x - 15, bD = (mid(hA) + mid(hD)) / 2, bZ = (mid(hD) + mid(hZ)) / 2;
      const box = p1.filter((i) => i.y < hA.y - 1 && i.y > yLow), col = (a, b) => rtPdfLines(box.filter((i) => mid(i) >= a && mid(i) < b)).join(' ');
      const left = rtPdfLines(box.filter((i) => mid(i) < bA)).join(' ').replace(/\s+/g, ' '), cA = col(bA, bD), cD = col(bD, bZ), cZ = col(bZ, 1e5);
      const h = { booked: 'ja', bookingCode: codeM[1] }, notes = [];
      const nm = /^(.*?)\s*Adresse:\s*(.*?)\s*(?:Telefon:|GPS-Koordinaten:|$)/i.exec(left); if (nm) { h.name = nm[1].trim(); h.address = nm[2].trim(); }
      if (!h.name) return { error: 'Der Hotelname wurde nicht erkannt.' };
      const g = /([NS])\s*(\d+)°\s*([\d.]+)\s*,\s*([EOW])\s*(\d+)°\s*([\d.]+)/.exec(left); if (g) h.gps = `${((g[1] === 'S' ? -1 : 1) * (+g[2] + +g[3] / 60)).toFixed(5)}, ${((g[4] === 'W' ? -1 : 1) * (+g[5] + +g[6] / 60)).toFixed(5)}`;
      const dm = (t) => { const m = /(\d{1,2})\s+([A-Za-zäÄ]+)\s+([A-Za-z]+)/.exec(t); if (!m) return null; const mo = rtHbMon(m[2]), wd = RT_HB_WD.indexOf(m[3].toLowerCase()); return mo < 0 || wd < 0 ? null : { d: +m[1], mo, wd }; };
      const a = dm(cA), d = dm(cD), ty = parseInt(String((trip.meta || {}).startDate || '').slice(0, 4), 10) || new Date().getFullYear(), cy = new Date().getFullYear();
      if (a && d) { const fits = (y, q) => new Date(Date.UTC(y, q.mo, q.d)).getUTCDay() === q.wd; const y = [ty, ty + 1, ty - 1, cy, cy + 1, cy + 2, cy - 1, cy - 2].find((q) => fits(q, a)); if (y) { h.stayFrom = rtHbIso(y, a.mo, a.d); h.stayTo = rtHbIso(d.mo < a.mo ? y + 1 : y, d.mo, d.d); } }
      const tA = cA.match(/\d{1,2}:\d{2}/g), tD = cD.match(/\d{1,2}:\d{2}/g); if (tA) h.checkIn = tA[0].padStart(5, '0'); if (tD) h.checkOut = tD[tD.length - 1].padStart(5, '0');
      const am = (lbl) => { const m = new RegExp(`(?:^|\\n)${lbl}\\s+(€|US\\$|[A-Z]{3})\\s*([\\d.,]*\\d)`).exec(all); return m ? { c: m[1], v: rcNum(/,\d{2}$/.test(m[2]) || /\.\d{3}/.test(m[2]) ? (/,/.test(m[2]) ? m[2] : m[2].replace(/\./g, '')) : m[2]) } : null; };
      const P = am('Endpreis') || am('Gesamt') || am('Preis'), usd = /Währung der Unterkunft:\s*US\$\s*([\d.,]*\d)/.exec(all);
      if (P && P.v) { if (P.c === '€' || P.c === 'EUR') h.priceNewEur = P.v; else { if (P.c === 'US$' || P.c === 'USD') h.priceUsd = P.v; notes.push(`Preis steht in ${P.c}: ${P.v}. Bitte den Euro-Betrag selbst eintragen.`); } } if (usd) h.priceUsd = rcNum(usd[1]);
      /* Stornofrist: Spalten getrennt lesen, bei mehreren Zimmern zählt die früheste */
      const cols = pages.map((p) => { const cut = Math.min(...p.items.filter((i) => /^Stornierungs(bedingungen|gebühren):?/.test(i.s.trim())).map((i) => i.x), p.w * 0.62) - 4; return [rtPdfLines(p.items.filter((i) => i.x >= cut)).join(' '), rtPdfLines(p.items.filter((i) => i.x < cut)).join(' ')]; }).flat().join(' ~ ');
      const ds = []; let rel = 0, m; const push = (dd, mm, yy, hh) => { const mo = rtHbMon(mm); if (mo >= 0) { const iso = rtHbIso(yy, mo, dd); ds.push(+hh < 12 ? isoAdd(iso, -1) : iso); } };
      const r1 = /Stornierung vor (\d{1,2}):\d{2} Uhr am (\d{1,2})\.\s*([A-Za-zä]+)\.?\s*(\d{4})/g; while ((m = r1.exec(cols))) push(m[2], m[3], m[4], m[1]);
      const r2 = /bis (?:zum )?(\d{1,2})\.\s*([A-Za-zä]+)\.?\s*(\d{4})\s*(\d{1,2}):\d{2}\s*(?:\[[A-Z]+\]|Uhr)?\s*:?\s*(?:€|US\$|[A-Z]{3})\s*0(?![\d,.]*[1-9])/g; while ((m = r2.exec(cols))) push(m[1], m[2], m[3], m[4]);
      const r3 = /Bis zu (\d+) Tage? vor der Anreise können Sie kostenlos stornieren/g; if (!ds.length && h.stayFrom) while ((m = r3.exec(cols))) { rel = Math.max(rel, +m[1]); ds.push(isoAdd(h.stayFrom, -(+m[1] + 1))); }
      const r4 = /Bis (\d{1,2}):\d{2} Uhr am (Tag vor der Anreise|Anreisetag|Tag der Anreise) können Sie kostenlos stornieren/g; let r4t = ''; if (!ds.length && h.stayFrom) while ((m = r4.exec(cols))) { r4t = m[0].replace(/ können Sie.*$/, ''); ds.push(isoAdd(h.stayFrom, (/vor/.test(m[2]) ? -1 : 0) - (+m[1] < 12 ? 1 : 0))); }
      if (ds.length) h.cancelUntil = ds.sort()[0]; else if (/nicht kostenlos storniert|nicht kostenlos stornier|nicht erstattbar|keine kostenlose Stornierung/i.test(cols)) h.cancelUntil = 'Nicht stornierbar';
      if (rel) notes.push(`Frist aus „bis zu ${rel} ${rel === 1 ? 'Tag' : 'Tage'} vor der Anreise“ berechnet.`);
      if (/Frühstück ist im [A-Za-zäöü]*preis inbegriffen/i.test(all)) h.breakfast = 'ja'; else if (/keine Mahlzeit(en)?\b/i.test(all)) h.breakfast = 'nein';
      if (/Parkplätze stehen/i.test(cols)) h.parking = 'ja'; else if (/keine Parkplätze/i.test(cols)) h.parking = 'nein';
      const ln = rtPdfLines(pages.flatMap((p, k) => p.items.filter((i) => i.x < p.w * 0.5).map((i) => ({ ...i, y: i.y - k * 5000 })))), rn = {}; ln.forEach((t, i) => { if (!/^Name des Gastes/.test(t)) return; for (let k = i - 1; k >= Math.max(0, i - 4); k--) { if (/^(€|US\$|\d)/.test(ln[k])) continue; const n0 = ln[k].replace(/\s*Stornierungs(bedingungen|gebühren).*$/, '').trim(); if (n0) rn[n0] = (rn[n0] || 0) + 1; break; } });
      const beds = [...all.matchAll(/Bettengröße:\s*([^\n]*?)(?=\s*\(Breite|\n|$)/g)].map((x) => x[1].trim())[0]; const rooms = Object.entries(rn).map(([n0, c]) => `${c} × ${n0}`).join(', '); if (rooms) h.rooms = rooms + (beds ? ` (${beds.replace(/\s*\([^)]*\)/g, '')})` : '');
      const dep = /Schadenskaution von ([A-Z]{3})\s*([\d.,]*\d)/.exec(cols), pre = /wird sie (\d+) Tage? vor der Anreise einziehen/.exec(cols), rem = []; if (dep) rem.push(`Kaution ${dep[2]} ${dep[1]} ${pre ? `wird ${pre[1]} Tage vor der Anreise eingezogen` : 'bei Ankunft'}.`); if (/Parkplätze stehen kostenfrei/i.test(cols)) rem.push('Parken kostenfrei.'); else { const pk = /Parkplätze stehen [^.~]{0,120}?kosten (?:ungefähr |voraussichtlich |ca\. )?((?:€|US\$|[A-Z]{3})\s*[\d.,]*\d)( pro [A-Za-zä]+)?/i.exec(cols); if (pk) rem.push(`Parken kostet ${pk[1]}${pk[2] || ''}.`); } if (/Vorauszahlung nach der Buchung einen Betrag in Höhe der ersten Nacht/i.test(cols)) rem.push('Anzahlung nach der Buchung: erste Nacht.'); if (rel) rem.push(`Storno laut Bestätigung: bis zu ${rel} ${rel === 1 ? 'Tag' : 'Tage'} vor der Anreise kostenlos.`); if (r4t) rem.push(`Storno laut Bestätigung: ${r4t.replace(/^Bis/, 'bis')} kostenlos.`); { const x = [...new Set([...cols.matchAll(/(US\$|€|[A-Z]{3})\s*([\d.,]*\d)\s+([A-Za-zÄÖÜäöüß\- ]{3,40}?) (pro Nacht |pro Aufenthalt |pro Person )?ist nicht inbegriffen/g)].filter((q) => !new RegExp(`(?:^|\\n)${q[3].trim().split(' ')[0].replace(/[^A-Za-zÄÖÜäöüß-]/g, '')}[^\\n]*\\s(?:€|US\\$)\\s*\\d`).test(all.slice(0, all.search(/\nName des Gastes/)))).map((q) => `${q[3].trim()} ${q[2]} ${q[1]} ${q[4] || ''}`.trim()))]; if (x.length) { rem.push(`Nicht im Preis: ${x.join(', ')}.`); notes.push(`Nicht im Preis: ${x.join(', ')}`); } }
      if (rem.length) h.remarks = rem.join(' ');
      const miss = [['stayFrom', 'Reisedatum'], ['priceNewEur', 'Preis in €'], ['cancelUntil', 'Stornofrist'], ['address', 'Adresse']].filter(([k]) => !h[k]).map((q) => q[1]);
      if (rtDeIso(h.cancelUntil || '')) notes.push(`Stornofrist zur Sicherheit ${RT_SAFE_DAYS} Tage früher eingetragen.`);
      return { h: rtSafeCancel(h), miss, notes };
    }

    // ---------- Abgleich: PDFs gegen die Einträge ----------
    const RT_HB_CMP = [['name', 'Name'], ['address', 'Adresse'], ['stayFrom', 'Anreise'], ['stayTo', 'Abreise'], ['checkIn', 'Check-in'], ['checkOut', 'Check-out'], ['priceNewEur', 'Preis'], ['cancelUntil', 'Stornofrist'], ['bookingCode', 'Buchungscode'], ['breakfast', 'Frühstück'], ['parking', 'Parkplatz']];
    const RT_HB_FILL = ['gps', 'rooms', 'priceUsd', 'remarks'];
    const rtHbDoc = (h) => (h && h.driveDocument) || null;
    const rtHbShow = (k, v) => (k === 'priceNewEur' ? formatEur(v) : k === 'cancelUntil' ? (rtDeIso(v) ? rtDm(rtDeIso(v)) : v) : /^stay/.test(k) ? rtDm(v) : String(v));
    const rtHbEq = (k, a, b) => { const n = (x) => String(x == null ? '' : x).toLowerCase().replace(/[^a-z0-9äöüß]/g, ''); if (k === 'priceNewEur') return Math.abs(rtNum(a) - rtNum(b)) < 0.01; if (k === 'breakfast' || k === 'parking') return isPositiveValue(a) === isPositiveValue(b); if (/^check/.test(k)) return rtHm(a) === rtHm(b); if (k === 'cancelUntil') return (rtDeIso(a) || n(a)) === (rtDeIso(b) || n(b)); return n(a) === n(b); };
    /* files: [{id,name,upd,res}] → Vorschlagsliste; ändert nichts */
    function rtHbPlan(trip, files) {
      const stages = trip.stages || [], sts = rtStageStarts(stages, trip.meta), ex = [];
      stages.forEach((s, i) => { if (rtHasName(s.hotel)) ex.push({ s, i, h: s.hotel, fav: true }); rtOptAll(s).forEach((o) => ex.push({ s, i, h: o, fav: false })); });
      const code = (h) => String((h && h.bookingCode) || '').replace(/[^a-z0-9]/gi, '').toLowerCase(), ids = new Set(files.map((f) => f.id)), used = new Set(), seen = {}, neu = [], chk = [], bad = [];
      const near = (h, s) => { const a = parseGps(h.gps || ''), b = rtStageGps(s) || parseGps((s.hotel || {}).gps || ''); return a && b ? haversineM(a, b) / 1000 : null; };
      const good = []; [...files].sort((a, b) => (b.upd || 0) - (a.upd || 0)).forEach((f) => { if (!f.res || f.res.error) { bad.push({ f, t: (f.res && f.res.error) || 'Nicht lesbar.' }); return; } const c = code(f.res.h); if (c && seen[c]) { seen[c].twins.push(f.id); return; } const o = { ...f, twins: [] }; if (c) seen[c] = o; good.push(o); });
      good.forEach((f) => {
        const h = f.res.h, c = code(h);
        const rank = stages.map((s, i) => { const r = sts[i] || {}, km = near(h, s), exact = !!(r.a && h.stayFrom === r.a && h.stayTo === r.d), over = !!(r.a && h.stayFrom && h.stayFrom < r.d && h.stayTo > r.a), far = km != null && km > 80; return { s, i, km, exact, over, far, pt: (exact ? 4 : over ? 2 : 0) + (km != null && !far ? 3 : far ? -4 : 0) }; }).filter((x) => x.over && !x.far || (x.km != null && x.km <= 80)).sort((a, b) => b.pt - a.pt)[0];
        const free = ex.filter((e) => !used.has(e.h));
        const hit = free.find((e) => { const q = rtHbDoc(e.h); return q && (q.id === f.id || f.twins.includes(q.id)); }) || (c && free.find((e) => code(e.h) === c)) || free.find((e) => !code(e.h) && rtNormName(e.h.name) === rtNormName(h.name) && (!e.h.stayFrom || e.h.stayFrom === h.stayFrom) && (!rank || rank.s.id === e.s.id));
        if (hit) {
          used.add(hit.h); const skip = (rtHbDoc(hit.h) || {}).skip || {}, fill = {}, diff = [], legacy = rtHbDoc(hit.h) ? [] : ['breakfast', 'parking'];
          RT_HB_CMP.forEach(([k, l]) => { const v = h[k], o = hit.h[k]; if (v == null || v === '') return; if (o == null || String(o).trim() === '' || (legacy.includes(k) && isPositiveValue(v) && !isPositiveValue(o))) { fill[k] = v; return; } if (!rtHbEq(k, o, v) && String(skip[k] || '') !== String(v)) diff.push({ k, l, old: o, neu: v }); });
          RT_HB_FILL.forEach((k) => { if (h[k] && !String(hit.h[k] == null ? '' : hit.h[k]).trim()) fill[k] = h[k]; });
          if (h.cancelReal && !hit.h.cancelReal && (fill.cancelUntil || rtHbEq('cancelUntil', hit.h.cancelUntil, h.cancelUntil))) fill.cancelReal = h.cancelReal;
          chk.push({ f, e: hit, fill, diff, link: !rtHbDoc(hit.h) || rtHbDoc(hit.h).id !== f.id, w: rtStayWarn({ ...hit.h, ...h }, sts[hit.i]) });
        } else {
          const gone = stages.some((s) => (s.hotelGone || []).some((q) => (q.document === f.id) || (c && q.code === c)));
          neu.push({ f, stage: rank ? rank.s.id : '', w: rank ? rtStayWarn(h, sts[rank.i]) : 'Keine passende Etappe gefunden, bitte auswählen.', gone });
        }
      });
      const lost = ex.filter((e) => !used.has(e.h) && rtHbDoc(e.h) && !ids.has(rtHbDoc(e.h).id));
      return { neu, chk, bad, lost };
    }
    const rtHbKey = (e) => (e.fav ? 'f-' + e.s.id : e.h.oid);
    /* Auswahl anwenden: Favoriten bleiben Favoriten, Neues wird Option (oder Favorit, wenn die Etappe noch kein Hotel hat) */
    function rtHbApply(trip, plan, sel) {
      let stages = (trip.stages || []).map((s) => ({ ...s, hotelOptions: [...(s.hotelOptions || [])] })); const edit = (e, fn) => { stages = stages.map((s) => (s.id !== e.s.id ? s : e.fav ? { ...s, hotel: fn(s.hotel) } : { ...s, hotelOptions: s.hotelOptions.map((o) => (o.oid === e.h.oid ? fn(o) : o)) })); };
      plan.chk.forEach((c) => { const take = {}, skip = { ...((rtHbDoc(c.e.h) || {}).skip || {}) }; c.diff.forEach((q) => { if (sel.diff[`${rtHbKey(c.e)}|${q.k}`]) { take[q.k] = q.neu; delete skip[q.k]; if (q.k === 'cancelUntil') take.cancelReal = c.f.res.h.cancelReal || ''; if (q.k === 'address' && c.f.res.h.gps) take.gps = c.f.res.h.gps; } else skip[q.k] = q.neu; }); edit(c.e, (h) => ({ ...h, ...c.fill, ...take, ...(c.link && !rtBooked('hotel', h, trip) ? { booked: 'ja' } : {}), driveDocument: { id: c.f.id, name: c.f.name, skip } })); });
      plan.lost.forEach((e) => {
        const w = sel.lost[rtHbKey(e)]; if (!w || w === 'later') return;
        if (w === 'keep') { edit(e, (h) => { const { driveDocument, ...r } = h; return r; }); return; }
        const { driveDocument, ...r } = e.h;
        stages = stages.map((s) => { if (s.id !== e.s.id) return s; const rest = e.fav ? s.hotelOptions : s.hotelOptions.filter((o) => o.oid !== e.h.oid); return { ...s, ...(e.fav ? { hotel: { ...RT_HOTEL_BASE } } : {}), hotelOptions: w === 'cancel' ? [...rest, { ...r, booked: 'ja', oid: e.h.oid || rtOid(), toCancel: true }] : rest }; });
      });
      plan.neu.forEach((n) => { const q = sel.neu[n.f.id]; if (!q || !q.on || !q.stage) return; const h = { ...RT_HOTEL_BASE, ...n.f.res.h, driveDocument: { id: n.f.id, name: n.f.name, skip: {} } }; stages = stages.map((s) => { if (s.id !== q.stage) return s; const gone = (s.hotelGone || []).filter((x) => x.document !== n.f.id && x.code !== String(h.bookingCode || '').replace(/[^a-z0-9]/gi, '').toLowerCase()); return rtHasName(s.hotel) || plan.lost.some((e) => e.fav && e.s.id === s.id) ? { ...s, hotelGone: gone, hotelOptions: [...s.hotelOptions, { ...h, oid: rtOid() }] } : { ...s, hotelGone: gone, hotel: h }; }); });
      return { ...trip, stages };
    }

    function RtHotelDrive({ trip, save, goStage }) {
      const [busy, setBusy] = useState(''), [err, setErr] = useState(''), [plan, setPlan] = useState(null), [sel, setSel] = useState(null), [done, setDone] = useState('');
      if (IS_READ_ONLY_COPY || getDeviceMode() === 'readonly') return null;
      const cfg = rtSyncCfg(), nm = (s) => String((s && s.toCity) || 'ohne Ziel').split(',')[0];
      const run = async () => {
        setErr(''); setDone(''); setPlan(null); if (!cfg) { setErr('nosync'); return; } if (!navigator.onLine) { setErr('Dafür brauchst du Internet.'); return; }
        try {
          setBusy('Ordner wird gelesen …'); const j = await rtHttp(cfg, { action: 'hotelFiles' }); if (!j.folder) { setErr(`Der Ordner „${RT_HB_FOLDER}“ wurde in deinem Google Drive nicht gefunden.`); return; }
          const files = j.files || [], out = [];
          for (let i = 0; i < files.length; i++) { const f = files[i]; setBusy(`Bestätigung ${i + 1} von ${files.length} wird gelesen …`); let res; if (f.type !== 'application/pdf') res = { error: 'Keine PDF-Datei.' }; else { const r = await rtHttp(cfg, { action: 'hotelFile', id: f.id }); try { res = rtBookingPdf(await rtPdfPages(r.data), trip); } catch (e) { res = { error: 'Die PDF konnte nicht gelesen werden.' }; } } out.push({ ...f, res }); }
          const p = rtHbPlan(trip, out), neu = {}, lost = {}; p.neu.forEach((n) => { neu[n.f.id] = { on: !n.gone && !!n.stage, stage: n.stage }; }); p.lost.forEach((e) => { lost[rtHbKey(e)] = 'later'; });
          setSel({ neu, lost, diff: {} }); setPlan({ ...p, total: files.length });
        } catch (e) { setErr(/Unbekannte Aktion/.test((e && e.message) || '') ? 'old' : `Das hat nicht geklappt: ${(e && e.message) || e}`); } finally { setBusy(''); }
      };
      const apply = () => { const before = trip, next = rtHbApply(trip, plan, sel), n = plan.neu.filter((x) => sel.neu[x.f.id].on && sel.neu[x.f.id].stage).length; save(next, ''); rtUndo(n ? `${n} ${n === 1 ? 'Unterkunft' : 'Unterkünfte'} eingetragen` : 'Einträge abgeglichen', before); setPlan(null); setDone('Fertig. Favoriten sind unverändert, außer du hast oben etwas anderes gewählt.'); };
      const upd = (g, k, v) => setSel((q) => ({ ...q, [g]: { ...q[g], [k]: v } }));
      const P = plan, okC = P ? P.chk.filter((c) => !c.diff.length && !Object.keys(c.fill).length) : [], chC = P ? P.chk.filter((c) => c.diff.length || Object.keys(c.fill).length) : [];
      const todo = P ? P.neu.some((n) => sel.neu[n.f.id].on && sel.neu[n.f.id].stage) || chC.length > 0 || okC.some((c) => c.link) || P.lost.some((e) => sel.lost[rtHbKey(e)] !== 'later') : false;
      const lbl = Object.fromEntries(RT_HB_CMP.concat([['gps', 'Kartenposition'], ['rooms', 'Zimmer'], ['priceUsd', 'Preis $'], ['remarks', 'Bemerkungen'], ['cancelReal', 'Stornofrist laut Bestätigung']]));
      return (
        <section data-hotel-drive className="sp3-sec v18-edit-only" aria-label="Buchungsbestätigungen aus Drive"><h2 className="sp3-h">Buchungsbestätigungen</h2><div className="sp3-card">
          <p className="sp3-txt">Liest die PDFs aus dem Drive-Ordner „{RT_HB_FOLDER}“, vergleicht sie mit deinen Hotels und trägt neue ein.</p>
          <div className="sp3-acts"><button type="button" data-hb-run className="sp3-btn pri" disabled={!!busy} onClick={run}>{busy || 'Bestätigungen prüfen'}</button></div>
          {err === 'nosync' && <p role="alert" data-hb-err className="sp3-warn">Dafür muss die Synchronisation mit deinem Google Drive eingerichtet sein (Einstellungen → Synchronisation).</p>}
          {err === 'old' && <div role="alert" data-hb-err className="sp3-warn"><div><b>Dein Google-Script braucht einmalig die neue Version.</b></div><div>1. Script kopieren. 2. In script.google.com das Projekt öffnen, den alten Text komplett ersetzen und speichern. 3. „Bereitstellen“ → „Bereitstellungen verwalten“ → Stift → „Neue Version“ → „Bereitstellen“. Die Adresse bleibt gleich.</div><div className="sp3-acts"><button type="button" data-hb-script className="sp3-btn" onClick={async () => { if (!(await rtAiCopy(rtScriptText(cfg.key)))) window.prompt('Script zum Kopieren markieren:', rtScriptText(cfg.key)); else setDone('Script kopiert.'); }}>Neues Script kopieren</button></div></div>}
          {err && err !== 'old' && err !== 'nosync' && <p role="alert" data-hb-err className="sp3-warn">{err}</p>}
          {done && <p role="status" data-hb-done className="sp3-txt">{done}</p>}
          {P && <div data-hb-plan>
            <p role="status" className="sp3-txt"><b>{P.total} {P.total === 1 ? 'Datei' : 'Dateien'} geprüft.</b> {P.neu.filter((n) => !n.gone).length} neu, {chC.length} mit Abweichung oder Ergänzung, {okC.length} stimmen{P.lost.length ? `, ${P.lost.length} nicht mehr im Ordner` : ''}.</p>
            {P.lost.length > 0 && <h3 className="sp3-dayh">Bestätigung gelöscht: Was soll passieren?</h3>}
            {P.lost.map((e) => { const k = rtHbKey(e); return <div key={k} data-hb-lost className="rt-ho"><span><b>{e.h.name}</b><span className="sp3-mute">{nm(e.s)} · {e.fav ? '★ Favorit' : 'Option'} · {rtCancelTxt(e.h)}</span></span><label className="sp3-f"><span>Was soll mit dem Eintrag passieren?</span><select data-hb-lost-sel value={sel.lost[k]} onChange={(v) => upd('lost', k, v.target.value)}><option value="later">Später entscheiden (bleibt stehen)</option><option value="keep">Behalten, auch ohne Bestätigung</option>{!e.h.toCancel && <option value="cancel">Nach „Noch stornieren“ verschieben</option>}<option value="del">Entfernen, ist schon storniert</option></select></label>{e.fav && /cancel|del/.test(sel.lost[k]) && <span className="sp3-stw">⚠ Das ist der Favorit. Danach hat {nm(e.s)} keinen Favoriten, bis du einen auswählst.</span>}</div>; })}
            {P.neu.length > 0 && <h3 className="sp3-dayh">Neu</h3>}
            {P.neu.map((n) => { const h = n.f.res.h, q = sel.neu[n.f.id], S = (trip.stages || []).find((s) => s.id === q.stage); return <div key={n.f.id} data-hb-new className="rt-ho"><label className="rt-hb-l"><input type="checkbox" data-hb-on checked={q.on} onChange={(e) => upd('neu', n.f.id, { ...q, on: e.target.checked })} /><span className="sp3-grow"><b>{h.name}</b><span className="sp3-mute">{h.stayFrom ? `${rtDm(h.stayFrom)} bis ${rtDm(h.stayTo)}` : 'Datum fehlt'} · {h.priceNewEur ? formatEur(h.priceNewEur) : 'Preis fehlt'}</span><span className="sp3-mute">{rtCancelTxt(h)}</span></span></label>
              <label className="sp3-f"><span>Etappe</span><select data-hb-stage value={q.stage} onChange={(e) => upd('neu', n.f.id, { on: !!e.target.value, stage: e.target.value })}><option value="">— bitte wählen —</option>{(trip.stages || []).map((s, i) => <option key={s.id} value={s.id}>{i + 1}. {nm(s)} ({rtSpDate(s.dateRange)})</option>)}</select></label>
              {S && q.on && <span className="sp3-mute">{rtHasName(S.hotel) ? `Wird als Option eingetragen. Favorit bleibt „${S.hotel.name}“.` : 'Wird Favorit, dort ist noch kein Hotel eingetragen.'}</span>}
              {n.gone && <span className="sp3-stw">Diese Buchung hast du schon als storniert abgehakt. Die PDF kannst du löschen.</span>}{n.w && q.stage === n.stage && <span className="sp3-stw">⚠ {n.w}</span>}{n.f.res.notes.map((t) => <span key={t} className="sp3-mute">{t}</span>)}{n.f.res.miss.length > 0 && <span className="sp3-stw">Nicht gefunden: {n.f.res.miss.join(', ')}</span>}</div>; })}
            {chC.length > 0 && <h3 className="sp3-dayh">Eintrag weicht ab oder wird ergänzt</h3>}
            {chC.map((c) => { const k = rtHbKey(c.e), fl = Object.keys(c.fill); return <div key={k} data-hb-diff className="rt-ho"><span><b>{c.e.h.name}</b><span className="sp3-mute">{nm(c.e.s)} · {c.e.fav ? '★ Favorit' : c.e.h.toCancel ? 'noch zu stornieren' : 'Option'}</span></span>{c.diff.map((q) => <label key={q.k} className="rt-hb-l"><input type="checkbox" data-hb-take={q.k} checked={!!sel.diff[`${k}|${q.k}`]} onChange={(e) => upd('diff', `${k}|${q.k}`, e.target.checked)} /><span className="sp3-grow">{q.l}: eingetragen „{rtHbShow(q.k, q.old)}“, {q.k === 'cancelUntil' && c.f.res.h.cancelReal ? `sicherer Vorschlag „${rtHbShow(q.k, q.neu)}“ (laut Bestätigung bis ${rtDm(c.f.res.h.cancelReal)})` : `Bestätigung „${rtHbShow(q.k, q.neu)}“`}<span className="sp3-mute">Häkchen setzen, um diesen Wert zu übernehmen</span></span></label>)}{fl.length > 0 && <span className="sp3-mute">Wird ergänzt: {fl.map((q) => lbl[q]).join(', ')}</span>}{c.w && <span className="sp3-stw">⚠ {c.w}</span>}</div>; })}
            {okC.length > 0 && <><h3 className="sp3-dayh">Stimmt überein</h3>{okC.map((c) => <div key={rtHbKey(c.e)} data-hb-ok className="rt-ho"><span><b>✓ {c.e.h.name}</b><span className="sp3-mute">{nm(c.e.s)} · {c.e.fav ? '★ Favorit' : c.e.h.toCancel ? 'noch zu stornieren' : 'Option'}{Object.keys((rtHbDoc(c.e.h) || {}).skip || {}).length ? ' · deine eigenen Werte bleiben' : ''}</span></span>{c.w && <span className="sp3-stw">⚠ {c.w}</span>}</div>)}</>}
            {P.bad.length > 0 && <><h3 className="sp3-dayh">Nicht automatisch lesbar</h3>{P.bad.map((b) => <div key={b.f.id} data-hb-bad className="rt-ho"><span><b>{b.f.name}</b><span className="sp3-mute">{b.t} Bitte bei der Etappe über „Aus Buchung ausfüllen“ eintragen.</span></span></div>)}</>}
            <div className="sp3-acts">{todo && <button type="button" data-hb-apply className="sp3-btn pri" onClick={apply}>Übernehmen</button>}<button type="button" data-hb-cancel className="sp3-btn" onClick={() => setPlan(null)}>{todo ? 'Abbrechen' : 'Schließen'}</button></div>
          </div>}
        </div></section>
      );
    }
