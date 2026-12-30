// ===== v216: mehrere Hotels pro Etappe (Favorit + Optionen), Stornofristen, Ausfüllen aus der Buchungsbestätigung =====
    /* stage.hotel = Favorit (zählt überall), stage.hotelOptions = weitere Buchungen [{ oid, …Hotelfelder, toCancel }] */
    const RT_HOTEL_BASE = { name: '', rating: '', address: '', gps: '', checkIn: '', checkOut: '', breakfast: '', parking: '', cancelUntil: '', priceOldEur: '', priceNewEur: '', priceUsd: '', prepaid: '', creditCard: '', paidBy: '', splitAmong: [], parkingGarageName: '', parkingGarageAddress: '', parkingGarageGps: '', remarks: '', chargeAnnounced: '', cardCharged: '' };
    const rtHasName = (h) => !!(h && String(h.name || '').trim());
    const rtOid = () => `ho-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const rtOptAll = (s) => ((s && s.hotelOptions) || []).filter(rtHasName);
    const rtOptOpen = (s) => rtOptAll(s).filter((o) => !o.toCancel);
    const rtOptTodo = (s) => rtOptAll(s).filter((o) => o.toCancel);
    const rtIsFlex = (h) => /flexibel/i.test((h && h.cancelUntil) || '');
    const rtNoCancel = (h) => /nicht (kostenlos )?stornierbar/i.test((h && h.cancelUntil) || '');
    /* v217: abgehakte Stornierungen merken, damit die PDF im Ordner sie nicht wieder einträgt */
    const rtGoneAdd = (s, o) => [...((s && s.hotelGone) || []), { code: String(o.bookingCode || '').replace(/[^a-z0-9]/gi, '').toLowerCase(), document: (o.driveDocument || {}).id || '' }].filter((x) => x.code || x.document).slice(-20);
    const rtDocLink = (h) => (h && h.driveDocument && /^[\w-]{10,}$/.test(h.driveDocument.id || '') ? <a className="sp3-chipb" data-hotel-doc href={`https://drive.google.com/file/d/${h.driveDocument.id}/view`} target="_blank" rel="noopener noreferrer">Bestätigung ↗</a> : null);
    /* Sicherheitsabstand: ausgelesene Stornofristen werden 3 Tage früher eingetragen, das echte Datum steht in cancelReal */
    const RT_SAFE_DAYS = 3;
    const rtSafeCancel = (h) => { const r = rtDeIso(h.cancelUntil || ''); return r ? { ...h, cancelReal: r, cancelUntil: isoAdd(r, -RT_SAFE_DAYS) } : h; };
    const rtRealTxt = (h) => (h && h.cancelReal && rtDeIso(h.cancelUntil || '') && rtDeIso(h.cancelUntil) !== h.cancelReal ? `laut Bestätigung bis ${rtDm(h.cancelReal)}` : '');
    const rtCancelTxt = (h) => [rtCancelTxt0(h), rtRealTxt(h)].filter(Boolean).join(' · ');
    const rtCancelTxt0 = (h) => { if (rtIsFlex(h)) return 'jederzeit kostenlos stornierbar'; if (rtNoCancel(h)) return 'nicht kostenlos stornierbar'; const st = rtStorno(h); return st ? st.txt : 'Stornofrist fehlt'; };
    const rtHotelsSame = (a, b) => { const c = (x) => String((x && x.bookingCode) || '').replace(/[^a-z0-9]/gi, '').toLowerCase(); if (c(a) && c(b)) return c(a) === c(b); return rtNormName(a && a.name) === rtNormName(b && b.name) && !!rtNormName(a && a.name); };
    /* alle gebuchten Hotels der Reise mit Frist, dringendste zuerst */
    const rtHotelBookings = (trip) => {
      const L = [];
      ((trip && trip.stages) || []).forEach((s, i) => {
        const add = (h, fav) => { if (!rtHasName(h) || !rtBooked('hotel', h, trip)) return; const st = rtStorno(h); L.push({ k: fav ? 'f-' + s.id : h.oid, s, i, h, fav, todo: !!h.toCancel, st, d: st ? st.d : null }); };
        add(s.hotel, true); rtOptAll(s).forEach((o) => add(o, false));
      });
      const rank = (x) => (x.d == null ? 99999 : x.d < 0 ? 90000 : x.d);
      return L.sort((a, b) => rank(a) - rank(b));
    };
    const rtActiveCount = (s, trip) => [s.hotel, ...rtOptOpen(s)].filter((h) => rtHasName(h) && rtBooked('hotel', h, trip)).length;
    const rtStayWarn = (h, range) => { if (!h || !range || !range.a || !(h.stayFrom || h.stayTo)) return ''; const f = (x) => (x ? rtDm(x) : '?'); return (h.stayFrom && h.stayFrom !== range.a) || (h.stayTo && h.stayTo !== range.d) ? `Gebucht ist ${f(h.stayFrom)} bis ${f(h.stayTo)}, die Etappe geht aber von ${f(range.a)} bis ${f(range.d)}.` : ''; };
    const rtHotelChecks = (trip) => {
      const L = [], sts = rtStageStarts((trip && trip.stages) || [], (trip && trip.meta) || {});
      ((trip && trip.stages) || []).forEach((s, i) => {
        const nm = String(s.toCity || `Etappe ${i + 1}`).split(',')[0], go = { stage: s.id, step: 'hotel' };
        rtOptTodo(s).forEach((o) => L.push({ k: 'hc-' + o.oid, warn: 1, t: `${nm}: „${o.name}“ ist noch zu stornieren (${rtCancelTxt(o)}).`, go }));
        const n = rtActiveCount(s, trip); if (n >= 2) { const first = rtHotelBookings({ ...trip, stages: [s] }).find((x) => !x.todo && x.d != null && x.d >= 0); L.push({ k: 'hm-' + s.id, warn: first && first.d <= 14 ? 1 : 0, t: `${nm}: ${n} Hotels gleichzeitig gebucht.${first ? ` Erste Stornofrist: ${rtDm(first.st.iso)} („${first.h.name}“).` : ''}`, go }); }
        [s.hotel, ...rtOptOpen(s)].forEach((h) => { const w = rtHasName(h) ? rtStayWarn(h, sts[i]) : ''; if (w) L.push({ k: 'hd-' + s.id + (h.oid || ''), warn: 1, t: `${nm}, „${h.name}“: ${w}`, go }); });
      });
      return L;
    };

    // ---------- Buchungsbestätigung → Hoteldaten ----------
    function rtHotelPrompt(trip, stage, range) {
      const city = String(stage.toCity || '').trim();
      return [
        'Lies aus meiner Hotel-Buchungsbestätigung die Daten aus. Die Bestätigung hänge ich an (Screenshot, PDF) oder füge sie unten als Text ein. Es können auch mehrere Buchungen sein.',
        `Zum Abgleich: Etappe ${city || '(Ort offen)'}${range && range.a ? `, Anreise ${range.a}, Abreise ${range.d}` : ''}.`,
        'Falls ich nichts angehängt habe: Suche in meinem Google Drive (z. B. Ordner „Hotel Buchungsbestätigungen“) und in meinem E-Mail-Postfach, soweit du Zugriff hast, nach gültigen (nicht stornierten) Bestätigungen für diesen Ort und Zeitraum.',
        'Regeln:',
        '- Nur übernehmen, was wirklich in der Bestätigung steht. Was fehlt, ist null. Nichts schätzen oder ergänzen.',
        '- Datum immer als JJJJ-MM-TT, Uhrzeit als HH:MM (24 Stunden). Fehlt das Jahr, bestimme es aus Wochentag und Reisezeitraum.',
        '- "preis_gesamt" ist der Gesamtpreis für den ganzen Aufenthalt mit Steuern und Gebühren, "waehrung" als Kürzel (EUR, USD).',
        '- "kostenlos_stornierbar_bis" ist der letzte Tag, an dem ich kostenlos stornieren kann. Endet die Frist vor 12 Uhr mittags, nimm den Tag davor. Steht dort nur „bis X Tage vor Anreise“, rechne das Datum aus und nimm im Zweifel den früheren Tag; den Originalwortlaut schreibst du in "hinweise".',
        '- "gps" nur, wenn Koordinaten in der Bestätigung stehen, umgerechnet in Dezimalgrad als "36.59090,-121.89587". "preis_usd" nur, wenn zusätzlich ein Betrag in US-Dollar genannt ist.',
        '- "stornierung" ist "frist", "jederzeit", "nicht_moeglich" oder null.',
        '- Keine Kreditkartennummern und keine PIN ausgeben.',
        'Antworte ausschließlich mit einem JSON-Codeblock in genau diesem Format:',
        '```json',
        '{"hotels":[{"name":"","adresse":"","gps":null,"anreise":"2027-10-18","abreise":"2027-10-20","checkin_ab":"15:00","checkout_bis":"11:00","preis_gesamt":0,"waehrung":"EUR","preis_usd":null,"stornierung":"frist","kostenlos_stornierbar_bis":"2027-10-10","fruehstueck_inklusive":null,"parkplatz_vorhanden":null,"schon_bezahlt":null,"zimmer":"","buchungscode":"","buchungslink":null,"hinweise":""}]}',
        '```',
      ].join('\n');
    }
    function rtHotelParse(text, trip) {
      const raw = rtAiJson(text); if (raw && raw.error) return raw;
      let arr = Array.isArray(raw) ? raw : (raw.hotels || raw.buchungen || raw.hotel || (raw.name ? [raw] : [])); if (arr && !Array.isArray(arr)) arr = [arr];
      const str = (v, n) => (v == null || /^(null|undefined|n\/a|-)$/i.test(String(v).trim()) ? '' : String(v).trim().slice(0, n || 200));
      const day = (v) => { const t = str(v); return /^\d{4}-\d{2}-\d{2}/.test(t) ? t.slice(0, 10) : (rtDeIso(t) || ''); };
      const hm = (v) => { const m = /(\d{1,2}):(\d{2})/.exec(str(v)); return m && +m[1] < 24 ? `${m[1].padStart(2, '0')}:${m[2]}` : ''; };
      const yes = (v) => (v === true || /^(ja|true|yes|inklusive|vorhanden)/i.test(str(v)) ? 'ja' : v === false || /^(nein|false|no)/i.test(str(v)) ? 'nein' : '');
      const num = (v) => { if (typeof v === 'number') return Number.isFinite(v) && v > 0 ? v : 0; const t = str(v).replace(/[^\d.,]/g, ''); return t ? (rcNum(t) || 0) : 0; };
      const items = (arr || []).map((x) => {
        if (!x || typeof x !== 'object') return null; const name = str(x.name, 120); if (!name) return null;
        const h = { name, booked: 'ja' }, notes = [], put = (k, v) => { if (v !== '' && v != null) h[k] = v; };
        put('address', str(x.adresse, 240)); put('stayFrom', day(x.anreise)); put('stayTo', day(x.abreise)); put('checkIn', hm(x.checkin_ab)); put('checkOut', hm(x.checkout_bis));
        { const g = parseGps(str(x.gps, 60)); if (g && Math.abs(g[0]) <= 90 && Math.abs(g[1]) <= 180) h.gps = `${g[0].toFixed(5)}, ${g[1].toFixed(5)}`; } if (num(x.preis_usd)) h.priceUsd = num(x.preis_usd);
        const p = num(x.preis_gesamt), cur = (str(x.waehrung, 8).toUpperCase() || 'EUR').replace('€', 'EUR').replace('US$', 'USD').replace('$', 'USD');
        if (p) {
          if (cur === 'EUR') h.priceNewEur = p;
          else {
            if (cur === 'USD') h.priceUsd = p; const tc = String((trip.meta || {}).currency || '').toUpperCase(), r = rcRate(trip);
            if (r && (tc === cur || (cur === 'USD' && (!tc || tc === 'EUR')))) { h.priceNewEur = Math.round(p / r * 100) / 100; notes.push(`Preis aus ${p} ${cur} umgerechnet (Kurs ${String(r).replace('.', ',')})`); } else notes.push(`Preis ${p} ${cur}: Bitte den Euro-Betrag selbst eintragen, es ist kein passender Kurs hinterlegt`);
          }
        }
        const c = str(x.stornierung).toLowerCase(), cd = day(x.kostenlos_stornierbar_bis);
        if (/nicht/.test(c)) h.cancelUntil = 'Nicht stornierbar'; else if (cd) h.cancelUntil = cd; else if (/jederzeit|flex/.test(c)) h.cancelUntil = 'Flexibel';
        put('breakfast', yes(x.fruehstueck_inklusive)); put('parking', yes(x.parkplatz_vorhanden)); put('prepaid', yes(x.schon_bezahlt));
        put('rooms', str(x.zimmer, 200)); put('bookingCode', str(x.buchungscode, 60)); const u = str(x.buchungslink, 600); if (/^https:\/\//i.test(u)) h.bookingLink = u; put('remarks', str(x.hinweise, 600));
        const miss = [['address', 'Adresse'], ['priceNewEur', 'Preis in €'], ['cancelUntil', 'Stornofrist'], ['bookingCode', 'Buchungscode'], ['checkIn', 'Check-in'], ['checkOut', 'Check-out'], ['breakfast', 'Frühstück'], ['parking', 'Parkplatz']].filter(([k]) => !h[k]).map((q) => q[1]);
        if (rtDeIso(h.cancelUntil || '')) notes.push(`Stornofrist zur Sicherheit ${RT_SAFE_DAYS} Tage früher eingetragen, ${rtRealTxt(rtSafeCancel(h))}`);
        return { h: rtSafeCancel(h), miss, notes };
      }).filter(Boolean);
      return items.length ? { items: items.slice(0, 12) } : { error: 'In der Antwort steht kein Hotel mit Namen.' };
    }
    /* Koordinaten zur Adresse suchen; nur übernehmen, wenn sie zum Etappenort passen */
    async function rtHotelGeo(h, stage) {
      const city = String(stage.toCity || '').trim(); let C = rtStageGps(stage); if (!C && city) { try { C = await sfGeocode(city); } catch (e) {} }
      for (const q of [h.address, [h.name, city].filter(Boolean).join(', ')]) { if (!q) continue; try { const g = await sfGeocode(q); if (!g) continue; const km = C ? haversineM(g, C) / 1000 : 0; if (km <= 60) return { gps: `${g[0].toFixed(5)}, ${g[1].toFixed(5)}` }; if (q === h.address) return { warn: `Die Adresse liegt etwa ${Math.round(km)} km von ${city.split(',')[0]} entfernt.` }; } catch (e) {} }
      return {};
    }

    function RtHotelImport({ trip, stage, range, others, startOpen, onFill, onMany }) {
      const [open, setOpen] = useState(!!startOpen), [paste, setPaste] = useState(''), [msg, setMsg] = useState(''), [show, setShow] = useState(false), [list, setList] = useState(null), [busy, setBusy] = useState('');
      const prompt = useMemo(() => rtHotelPrompt(trip, stage, range), [trip, stage, range]);
      if (IS_READ_ONLY_COPY) return null;
      const copy = async () => { const ok = await rtAiCopy(prompt); setMsg(ok ? 'Auftrag kopiert. In der Claude-App einfügen, Bestätigung anhängen und senden.' : 'Kopieren hat nicht geklappt. Bitte den Text unten markieren und selbst kopieren.'); if (!ok) setShow(true); };
      const read = () => {
        const r = rtHotelParse(paste, trip); setList(null); if (r.error) { setMsg(r.error); return; }
        if (r.items.length === 1) { setMsg(''); setPaste(''); setOpen(false); onFill(r.items[0]); return; }
        setMsg(''); setList(r.items.map((x, i) => ({ ...x, id: i, dup: others.some((o) => rtHotelsSame(o, x.h)) || r.items.slice(0, i).some((o) => rtHotelsSame(o.h, x.h)) })));
      };
      const all = async () => {
        const L = list.filter((x) => !x.dup), out = [];
        for (let i = 0; i < L.length; i++) { setBusy(`Adresse ${i + 1} von ${L.length} wird gesucht …`); const g = navigator.onLine ? await rtHotelGeo(L[i].h, stage) : {}; out.push({ ...L[i].h, ...(!L[i].h.gps && g.gps ? { gps: g.gps } : {}) }); }
        setBusy(''); onMany(out);
      };
      if (!open) return <div className="sp3-acts v18-edit-only"><button type="button" data-hi-open className="sp3-btn soft" onClick={() => { setOpen(true); setMsg(''); }}>Aus Buchung ausfüllen</button></div>;
      const n = list ? list.filter((x) => !x.dup).length : 0;
      return (
        <div data-hotel-import className="rt-hi">
          <div className="sp3-line"><h3 className="sp3-grow rt-hi-h">Aus Buchung ausfüllen</h3><button type="button" className="sp3-chipb" data-hi-close onClick={() => setOpen(false)}>Schließen</button></div>
          <p className="sp3-hint">Claude liest die Buchungsbestätigung und die Antwort füllt das Formular. Ohne Zusatzkosten.</p>
          <div className="rt-hi-step"><b>1</b><span className="sp3-grow"><button type="button" data-hi-copy className="sp3-btn pri" onClick={copy}>Auftrag kopieren</button> <button type="button" className="sp3-chipb" data-hi-show onClick={() => setShow((v) => !v)}>{show ? 'Text ausblenden' : 'Text ansehen'}</button></span></div>
          {show && <label className="sp3-f"><span>Auftrag</span><textarea data-hi-prompt readOnly rows={6} value={prompt} onFocus={(e) => e.target.select()} /></label>}
          <div className="rt-hi-step"><b>2</b><span className="sp3-grow">In der Claude-App einfügen, Bestätigung als Screenshot, PDF oder Text dazu, senden.</span></div>
          <div className="rt-hi-step"><b>3</b><label className="sp3-f sp3-grow"><span>Antwort von Claude einfügen</span><textarea data-hi-paste rows={3} value={paste} onChange={(e) => setPaste(e.target.value)} /></label></div>
          <div className="sp3-acts"><button type="button" data-hi-read className="sp3-btn pri" disabled={!paste.trim()} onClick={read}>Antwort lesen</button></div>
          {msg && <p role="status" data-hi-msg className="sp3-txt">{msg}</p>}
          {list && <div data-hi-list>
            <p className="sp3-txt"><b>{list.length} Buchungen gefunden.</b> {rtHasName(stage.hotel) ? 'Sie werden als Optionen eingetragen.' : 'Die erste wird Favorit, die anderen werden Optionen.'}</p>
            {list.map((x) => { const w = rtStayWarn(x.h, range); return <div key={x.id} data-hi-item className="rt-ho"><div className="sp3-line top"><span className="sp3-grow"><b>{x.h.name}</b><span className="sp3-mute">{[x.h.priceNewEur ? formatEur(x.h.priceNewEur) : 'Preis fehlt', rtCancelTxt(x.h)].join(' · ')}</span></span><button type="button" className="sp3-chipb" onClick={() => setList((L) => { const q = L.filter((y) => y.id !== x.id); return q.length ? q : null; })}>Weglassen</button></div>{x.dup && <span className="sp3-mute">Schon eingetragen, wird übersprungen.</span>}{w && <span className="sp3-stw">⚠ {w}</span>}{x.notes.map((t) => <span key={t} className="sp3-mute">{t}</span>)}{x.miss.length > 0 && <span className="sp3-mute">Fehlt: {x.miss.join(', ')}</span>}</div>; })}
            {n > 0 && <div className="sp3-acts"><button type="button" data-hi-all className="sp3-btn pri" disabled={!!busy} onClick={all}>{busy || (n === 1 ? 'Eintragen' : `Alle ${n} eintragen`)}</button></div>}
          </div>}
        </div>
      );
    }

    /* Formularwerte → Hotel */
    const RT_HOTEL_MORE = ['address', 'gps', 'stayFrom', 'stayTo', 'checkIn', 'checkOut', 'rooms', 'roomPlan', 'remarks', 'rating', 'bookingLink', 'hotelLink', 'priceOldEur', 'priceUsd', 'creditCard', 'chargeAnnounced', 'cardCharged', 'parkingGarageName', 'parkingGarageAddress', 'parkingGarageGps'];
    const rtHotelFromForm = (v, old0) => {
      const old = old0 || {}, o = { ...RT_HOTEL_BASE, ...old, name: v.name, booked: v.bookingCode && !old.bookingCode ? 'ja' : v.booked, bookingCode: v.bookingCode || '' };
      RT_HOTEL_MORE.forEach((k) => { if (v[k] !== undefined) o[k] = v[k]; });
      ['priceOldEur', 'priceUsd'].forEach((k) => { if (v[k] !== undefined) o[k] = v[k] === '' ? '' : rtNum(v[k]); });
      o.priceNewEur = v.priceNewEur === '' ? '' : rtNum(v.priceNewEur);
      o.cancelUntil = v.cancelMode === 'flex' ? 'Flexibel' : v.cancelMode === 'none' ? 'Nicht stornierbar' : v.cancelUntil;
      if (o.cancelReal && o.cancelUntil !== old.cancelUntil) delete o.cancelReal;
      ['breakfast', 'parking', 'prepaid'].forEach((k) => { const orig = old[k]; o[k] = v[k] === 'ja' ? (isPositiveValue(orig) ? orig : 'ja') : (orig && !isPositiveValue(orig) ? orig : 'nein'); });
      return o;
    };
    function RtHotelForm({ trip, stage, range, value, isNew, title, others, onSave, onCancel, onDelete, delLabel, onMany }) {
      const box = useRef(null), alive = useRef(true); const [st, setSt] = useState({ n: 0, h: value || null, info: null }); useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
      const h = st.h || {}, bk = isNew && !st.info ? true : rtBooked('hotel', h, trip);
      const filled = RT_HOTEL_MORE.filter((k) => String(h[k] == null ? '' : h[k]).trim()).length;
      const [geo, setGeo] = useState('');
      const fill = async (it) => {
        const f = box.current && box.current.querySelector('[data-sp-form]'); const cur = f ? rtHotelFromForm(spRead(f), st.h) : (st.h || {});
        const moved = it.h.address && it.h.address !== cur.address; const nh = { ...cur, ...it.h, ...(moved && !it.h.gps ? { gps: '' } : {}) };
        setSt({ n: st.n + 1, h: nh, info: it }); setGeo(''); setTimeout(() => { const e = box.current && box.current.querySelector('[data-hi-done]'); if (e) e.scrollIntoView({ block: 'center' }); }, 60);
        if (nh.gps || !navigator.onLine) return; setGeo('Adresse wird auf der Karte gesucht …'); const g = await rtHotelGeo(nh, stage); if (!alive.current) return;
        const el = box.current && box.current.querySelector('[data-sp-form] [name="gps"]'); if (g.gps && el && !el.value.trim()) el.value = g.gps; setGeo(g.gps ? 'Position auf der Karte gefunden.' : g.warn ? `⚠ ${g.warn}` : 'Position nicht gefunden. Bitte die Adresse unter „Weitere Angaben“ aus der Liste wählen.');
      };
      const info = st.info, dw = rtStayWarn(h, range), dup = info && others.some((o) => rtHotelsSame(o, h));
      return (
        <section ref={box} aria-label={title} className="sp3-card">
          <RtHotelImport trip={trip} stage={stage} range={range} others={others} startOpen={isNew} onFill={fill} onMany={onMany} />
          {info && <div data-hi-done role="status" className="sp3-warn rt-hi-ok"><div><b>Aus der Buchung übernommen.</b> Bitte Preis und Stornofrist kurz gegenlesen, dann speichern.</div>{info.miss.length > 0 && <div data-hi-miss>Stand nicht in der Buchung: {info.miss.join(', ')}</div>}{info.notes.map((t) => <div key={t}>{t}</div>)}{dw && <div data-hi-date><b>⚠ {dw}</b></div>}{dup && <div><b>⚠ Diese Buchung steht schon bei dieser Etappe.</b></div>}{geo && <div>{geo}</div>}</div>}
          <SpForm key={st.n} title={title} onSave={(v) => { if (!v.name) { if (window.rtNotice) window.rtNotice('Bitte einen Hotelnamen eintragen.'); return; } onSave(rtHotelFromForm(v, st.h)); }} onCancel={onCancel} onDelete={onDelete} delLabel={delLabel}>
            <SpF label="Name (aus der Liste wählen füllt Adresse und Karte)" name="name" value={h.name} place="hotel" near={stage.toCity} wide />
            <SpF label="Preis € (gesamt)" name="priceNewEur" value={h.priceNewEur} type="number" />
            <SpF label="Buchungscode" name="bookingCode" value={h.bookingCode} />
            <SpF label="Stornierung" name="cancelMode" value={rtIsFlex(h) ? 'flex' : rtNoCancel(h) ? 'none' : 'date'} opts={[['date', 'Kostenlos bis zum Datum'], ['flex', 'Jederzeit kostenlos'], ['none', 'Nicht kostenlos stornierbar']]} />
            <SpF label="Kostenlos stornierbar bis" name="cancelUntil" type="date" value={h.cancelUntil} />
            <SpF label="Status" name="booked" value={bk ? 'ja' : 'nein'} opts={[['ja', 'gebucht'], ['nein', 'noch nicht gebucht']]} />
            <details className="wide sp3-more" data-hotel-extra>
              <summary className="font-semibold text-sm py-2 cursor-pointer">Weitere Angaben{filled ? ` (${filled} ausgefüllt)` : ''}: Adresse, Zeiten, Zimmer, Zahlung, Parken</summary>
              <div className="sp3-grid">
                <SpF label="Adresse" name="address" value={h.address} place="addr" wide />
                <SpF label="GPS" name="gps" value={h.gps} ph="GPS-Koordinaten (z. B. 47.27, 11.40)" wide />
                <SpF label="Gebucht von" name="stayFrom" type="date" free value={h.stayFrom} />
                <SpF label="Gebucht bis" name="stayTo" type="date" free value={h.stayTo} />
                <SpF label="Check-in" name="checkIn" type="time" suffix=" Uhr" value={h.checkIn} />
                <SpF label="Check-out" name="checkOut" type="time" suffix=" Uhr" value={h.checkOut} />
                <SpF label="Frühstück" name="breakfast" value={isPositiveValue(h.breakfast) ? 'ja' : 'nein'} opts={[['ja', 'inklusive'], ['nein', 'nein']]} />
                <SpF label="Parkplatz" name="parking" value={isPositiveValue(h.parking) ? 'ja' : 'nein'} opts={[['ja', 'vorhanden'], ['nein', 'nein']]} />
                <SpF label="Vorab bezahlt" name="prepaid" value={isPositiveValue(h.prepaid) ? 'ja' : 'nein'} opts={[['ja', 'ja, schon bezahlt'], ['nein', 'nein, Zahlung vor Ort']]} />
                <SpF label="Bewertung" name="rating" value={h.rating} />
                <SpF label="Zimmer und Betten" name="rooms" value={h.rooms} ph="z. B. 2 Doppelzimmer, 1 Zustellbett" wide />
                <SpF label="Wer schläft wo" name="roomPlan" value={h.roomPlan} ph="z. B. Zimmer 1: Anna und Ben, Zimmer 2: Chris und Dana" rows={2} wide />
                <SpF label="Bemerkungen" name="remarks" value={h.remarks} rows={3} wide />
                <SpF label="Buchungslink" name="bookingLink" value={h.bookingLink} wide />
                <SpF label="Hotel-Link" name="hotelLink" value={h.hotelLink} wide />
                <SpF label="Preis ursprünglich €" name="priceOldEur" value={h.priceOldEur} type="number" />
                <SpF label="Preis $" name="priceUsd" value={h.priceUsd} type="number" />
                <SpF label="Kreditkarte" name="creditCard" value={h.creditCard} opts={[['', '— keine —']].concat((trip.creditCards || []).map((c) => [c.name, c.name + rtCard4(c)])).concat(h.creditCard && !(trip.creditCards || []).some((c) => c.name === h.creditCard) ? [[h.creditCard, h.creditCard]] : [])} />
                <span />
                <SpF label="Abbuchung angekündigt" name="chargeAnnounced" type="date" free value={h.chargeAnnounced} />
                <SpF label="Abbuchung am (Karte)" name="cardCharged" type="date" free value={h.cardCharged} />
                <SpF label="Parkhaus / Parkplatz" name="parkingGarageName" value={h.parkingGarageName} wide />
                <SpF label="Parkhaus Adresse" name="parkingGarageAddress" value={h.parkingGarageAddress} place="addr" wide />
                <SpF label="Parkhaus GPS" name="parkingGarageGps" value={h.parkingGarageGps} ph="GPS-Koordinaten (z. B. 47.27, 11.40)" />
              </div>
            </details>
          </SpForm>
        </section>
      );
    }

    // ---------- Optionen im Reiter „Hotel“ ----------
    const rtLinkOk = (u) => /^https?:/i.test(u || '');
    function RtHotelOptions({ trip, stage, range, put, onEdit, onNew, selRow, pickRow }) {
      const fav = rtHasName(stage.hotel) ? stage.hotel : null, open = rtOptOpen(stage), todo = rtOptTodo(stage), n = rtActiveCount(stage, trip);
      const rest = (s, oid) => ((s.hotelOptions) || []).filter((o) => o.oid !== oid);
      const makeFav = (o) => put((s) => { const { oid, toCancel, ...h } = o; const old = rtHasName(s.hotel) ? [{ ...s.hotel, oid: rtOid(), booked: rtBooked('hotel', s.hotel, trip) ? 'ja' : 'nein' }] : []; return { hotel: { ...RT_HOTEL_BASE, ...h }, hotelOptions: [...old, ...rest(s, oid)] }; }, '', `„${o.name}“ ist jetzt Favorit`);
      const mark = (o, v) => put((s) => ({ hotelOptions: (s.hotelOptions || []).map((x) => (x.oid === o.oid ? { ...x, toCancel: v } : x)) }), v ? '' : `„${o.name}“ bleibt als Option`, v ? `„${o.name}“ steht jetzt unter „Noch stornieren“` : '');
      const drop = (o, t) => put((s) => ({ hotelOptions: rest(s, o.oid) }), '', t);
      const decide = () => { const gone = open.filter((o) => !rtBooked('hotel', o, trip)).length, bk = open.length - gone; put((s) => ({ hotelOptions: (s.hotelOptions || []).filter((o) => o.toCancel || rtBooked('hotel', o, trip)).map((o) => ({ ...o, toCancel: true })) }), '', bk ? `Festgelegt auf „${fav.name}“. ${bk === 1 ? 'Eine Buchung ist' : `${bk} Buchungen sind`} noch zu stornieren.` : `Festgelegt auf „${fav.name}“`); };
      const first = rtHotelBookings({ ...trip, stages: [stage] }).find((x) => !x.todo && x.d != null && x.d >= 0);
      const link = (o) => <>{rtLinkOk(o.bookingLink) && <a className="sp3-chipb" href={o.bookingLink} target="_blank" rel="noopener noreferrer">Buchung ↗</a>}{rtDocLink(o)}</>;
      const diff = (o) => { const a = fav ? rtNum(fav.priceNewEur) : 0, b = rtNum(o.priceNewEur); if (!a || !b || a === b) return ''; const d = Math.round(Math.abs(a - b) * 100) / 100; return `${formatEur(d)} ${b < a ? 'günstiger' : 'teurer'} als der Favorit`; };
      return (<>
        {n >= 2 && <div data-ho-multi role="status" className="sp3-warn"><div><b>{n} Hotels für diese Etappe gebucht.</b>{first ? ` Erste Stornofrist: ${rtDm(first.st.iso)}, „${first.h.name}“${first.d <= 30 ? ` (noch ${first.d} ${first.d === 1 ? 'Tag' : 'Tage'})` : ''}.` : ''}</div></div>}
        {todo.length > 0 && <section data-ho-todo aria-label="Noch stornieren" className="sp3-card rt-ho-todo">
          <h2 className="sp3-h2">Noch stornieren</h2>
          <p className="sp3-hint">Die App storniert nicht selbst. Beim Anbieter stornieren, danach hier abhaken.</p>
          {todo.map((o) => { const st = rtStorno(o); return <div key={o.oid} data-ho-cancel className="rt-ho"><span><b>{o.name}</b><span className="sp3-mute">{[o.priceNewEur ? formatEur(o.priceNewEur) : '', o.bookingCode ? `Code ${o.bookingCode}` : ''].filter(Boolean).join(' · ')}</span><span className={!st || st.warn || st.past ? 'sp3-stw' : 'sp3-mute'}>{rtCancelTxt(o)}</span></span><div className="sp3-acts v18-edit-only">{link(o)}<button type="button" data-ho-cancelled className="sp3-btn sm pri" onClick={() => put((s) => ({ hotelOptions: rest(s, o.oid), hotelGone: rtGoneAdd(s, o) }), '', `„${o.name}“ als storniert abgehakt`)}>✓ Ist storniert</button><button type="button" data-ho-keep className="sp3-chipb" onClick={() => mark(o, false)}>Doch behalten</button></div></div>; })}
        </section>}
        {open.length > 0 && <section data-ho-list aria-label="Weitere Optionen" className="sp3-card">
          <div className="sp3-line"><h2 className="sp3-h2 sp3-grow">Weitere Optionen</h2><span className="sp3-mute">{open.length}</span></div>
          <p className="sp3-hint">Für Route, Tagesplan und Budget zählt nur der Favorit{fav ? `: ${fav.name}` : ''}.</p>
          {open.map((o) => { const st = rtStorno(o), bk = rtBooked('hotel', o, trip), key = 'hopt:' + o.oid, w = rtStayWarn(o, range), miss = !st && !rtIsFlex(o); return (
            <div key={o.oid} data-ho-opt data-row-key={key} className={`rt-ho${selRow === key ? ' sel' : ''}`} onClick={(e) => pickRow(key, e)}>
              <div className="sp3-line top"><span className="sp3-grow"><b>{o.name}</b>{o.address && <span className="sp3-mute">{o.address}</span>}</span><span className={`sp3-chip ${bk ? 'ok' : 'miss'}`}>{bk ? 'gebucht' : 'vorgemerkt'}</span></div>
              <span><b data-ho-price>{rtNum(o.priceNewEur) > 0 ? formatEur(o.priceNewEur) : 'Preis fehlt'}</b>{diff(o) && <span className="sp3-mute rt-inl"> · {diff(o)}</span>}</span>
              <span className={bk && ((st && (st.warn || st.past)) || miss) ? 'sp3-stw' : 'sp3-mute'}>{bk || !miss ? rtCancelTxt(o) : ''}</span>
              {[isPositiveValue(o.breakfast) && 'Frühstück', isPositiveValue(o.parking) && 'Parkplatz', isPositiveValue(o.prepaid) && 'schon bezahlt', o.rooms].filter(Boolean).length > 0 && <span className="sp3-mute">{[isPositiveValue(o.breakfast) && 'Frühstück', isPositiveValue(o.parking) && 'Parkplatz', isPositiveValue(o.prepaid) && 'schon bezahlt', o.rooms].filter(Boolean).join(' · ')}</span>}
              {w && <span className="sp3-stw">⚠ {w}</span>}
              <div className="sp3-acts"><button type="button" data-ho-fav className="sp3-btn sm soft v18-edit-only" onClick={() => makeFav(o)}>Zum Favoriten machen</button>{bk ? <button type="button" data-ho-drop className="sp3-chipb v18-edit-only" onClick={() => mark(o, true)}>Nicht mehr nötig</button> : <button type="button" data-ho-del className="sp3-chipb v18-edit-only" onClick={() => drop(o, `„${o.name}“ entfernt`)}>Entfernen</button>}<button type="button" data-ho-edit className="sp3-chipb v18-edit-only" onClick={() => onEdit(o.oid)}>✎ Bearbeiten</button><SpMaps gps={o.gps} address={o.address} name={o.name} label="Karte" />{link(o)}</div>
            </div>); })}
          {fav && <div className="sp3-acts v18-edit-only"><button type="button" data-ho-decide className="sp3-btn pri" onClick={decide}>Auf „{fav.name}“ festlegen</button></div>}
          {fav && <p className="sp3-hint v18-edit-only">Festlegen verschiebt die übrigen Buchungen nach „Noch stornieren“.</p>}
        </section>}
        {fav && <div className="sp3-acts v18-edit-only"><button type="button" data-ho-new className="sp3-btn" onClick={onNew}>+ Weitere Buchung</button></div>}
      </>);
    }

    // ---------- Stornofristen aller Buchungen (Reiter „Buchen“) ----------
    function RtCancelBoard({ trip, save, goStage }) {
      const [all, setAll] = useState(false); const B = rtHotelBookings(trip); const cars = ((trip && trip.rentalCars) || []).filter(rtCarFilled).map((c, i) => ({ k: 'car' + i, car: c, h: { ...c, name: c.provider || 'Mietwagen' }, st: rtStorno(c) })).filter((x) => x.st && !x.st.past).map((x) => ({ ...x, d: x.st.d }));
      const todo = B.filter((x) => x.todo); const multi = new Set(((trip && trip.stages) || []).filter((s) => rtActiveCount(s, trip) >= 2).map((s) => s.id));
      const L = B.filter((x) => !x.todo && ((x.st && !x.st.past) || (multi.has(x.s.id) && !rtIsFlex(x.h)))).concat(cars).sort((a, b) => (a.d == null ? 9e4 : a.d < 0 ? 8e4 : a.d) - (b.d == null ? 9e4 : b.d < 0 ? 8e4 : b.d));
      if (!L.length && !todo.length) return null;
      const done = (x) => { const before = trip; save({ ...trip, stages: trip.stages.map((s) => (s.id === x.s.id ? { ...s, hotelOptions: (s.hotelOptions || []).filter((o) => o.oid !== x.h.oid), hotelGone: rtGoneAdd(s, x.h) } : s)) }, ''); rtUndo(`„${x.h.name}“ als storniert abgehakt`, before); };
      const row = (x) => <div key={x.k} data-cb-row className="rt-cb"><button type="button" data-readonly-allow className="rt-cb-b" disabled={!!x.car} onClick={() => goStage(x.s)}><b>{x.h.name}</b><span className="sp3-mute">{x.car ? 'Mietwagen' : `${String(x.s.toCity || '').split(',')[0]} · ${x.fav ? 'Favorit' : 'Option'}${multi.has(x.s.id) && !x.todo ? ' · mehrfach gebucht' : ''}`}{x.h.bookingCode && x.todo ? ` · Code ${x.h.bookingCode}` : ''}</span></button><span className={!x.st || x.st.warn || x.st.past ? 'sp3-stw' : 'sp3-mute'}>{rtCancelTxt(x.h)}</span>{x.todo && <button type="button" className="sp3-btn sm v18-edit-only" data-cb-done onClick={() => done(x)}>✓ Ist storniert</button>}</div>;
      const shown = all ? L : L.slice(0, 5);
      return (
        <div data-cancel-board className="rt3-cols">
          {todo.length > 0 && <section className="sp3-sec" aria-label="Noch stornieren"><h2 className="sp3-h">Noch stornieren</h2><div className="sp3-card rt-ho-todo">{todo.map(row)}</div></section>}
          {L.length > 0 && <section className="sp3-sec" aria-label="Stornofristen"><h2 className="sp3-h">Stornofristen</h2><div className="sp3-card">{shown.map(row)}{L.length > 5 && <div className="sp3-acts"><button type="button" data-readonly-allow className="sp3-chipb" onClick={() => setAll((v) => !v)}>{all ? 'Weniger zeigen' : `Alle ${L.length} zeigen`}</button></div>}<p className="sp3-hint">„In den Kalender“ trägt jede Frist und eine Erinnerung drei Tage vorher ein. Nach Änderungen bitte neu exportieren.</p></div></section>}
        </div>
      );
    }
