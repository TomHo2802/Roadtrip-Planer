/* ===== v100: aufgeraeumte Ansicht "Planen" (umschaltbar: rt_ui_v1 = new | classic) ===== */
    const rtUiClassic = () => false; /* v136: klassische Ansicht entfernt */
    const rtChipCls = (classic, missing) => rtUiClassic() ? classic : (missing ? 'px-2.5 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-500 font-semibold' : 'px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 border border-slate-300 font-semibold');
    function RtHero({ trip }) {
      const meta = (trip && trip.meta) || {}, title = String(meta.title || 'Roadtrip').replace(/\s*\([^)]*\)\s*$/, '');
      const iso = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x || '') ? Date.UTC(+x.slice(0, 4), +x.slice(5, 7) - 1, +x.slice(8, 10)) : null;
      const a = iso(meta.startDate), b = iso(meta.endDate), D = 86400000, now = new Date(), t0 = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
      const days = a != null && b != null && b >= a ? Math.round((b - a) / D) + 1 : 0;
      const fmt = (ms) => { const d = new Date(ms); return `${d.getUTCDate()}.`; };
      const range = days ? `${fmt(a)}–${new Date(b).getUTCDate()}. ${RT_MO[new Date(b).getUTCMonth()]} ${new Date(b).getUTCFullYear()}` : '';
      const people = ((trip && trip.participants) || []).length; const totKm = rtTripKm(trip);
      const meta2 = [range, days ? `${days} ${days === 1 ? 'Tag' : 'Tage'}` : '', totKm ? `${rtDist(totKm, rtTripMiles(trip))} gesamt` : '', people ? `${people} ${people === 1 ? 'Reisende/r' : 'Reisende'}` : ''].filter(Boolean).join(' · ');
      let left = '', right = '', pct = 0;
      if (days) {
        if (t0 < a) { const n = Math.round((a - t0) / D); left = n === 1 ? 'Morgen geht es los' : `Noch ${n} Tage bis zur Abreise`; pct = 0; }
        else if (t0 > b) { left = 'Reise beendet'; right = 'Rückblick'; pct = 100; }
        else { const d = Math.round((t0 - a) / D) + 1; left = `Tag ${d} von ${days}`; pct = Math.round(d / days * 100); }
      }
      return (
        <section className="rt3-hero" aria-label="Reise">
          <div>
            <div className="rt3-hero-top"><h2>{title}</h2><span className="rt3-heroact"><button type="button" data-hero-edit data-readonly-allow className="rt3-edit v18-edit-only" aria-label="Reise und Zeitraum ändern" title="Reise und Zeitraum ändern" onClick={() => window.dispatchEvent(new CustomEvent('rt-wizard', { detail: { step: 'frame' } }))}>✎</button><span className="rt3-ver" title="Version der App">{'Version 107'.replace('Version ', 'v')}</span></span></div>
            {meta2 && <p className="rt3-meta">{meta2}</p>}
          </div>
          {days > 0 && t0 <= b && <div className="rt3-prog"><div className="rt3-prog-top" data-upcoming={t0 < a ? '1' : undefined}><span>{left}</span><span>{right}</span></div><div className="rt3-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct} aria-label="Reisefortschritt"><i style={{ width: pct + '%' }} /></div></div>}
        </section>
      );
    }
    function RtPlanTop({ trip, goTab, children }) {
      const S = rtPlanStats(trip), n = S.rows.length;
      const [open, setOpen] = useState(() => { try { const v = localStorage.getItem('rt_status_open_v1'); if (v === '1') return true; if (v === '0') return false; } catch (e) {} return false; });
      const [tools, setTools] = useState(false);
      useEffect(() => { const f = () => setOpen(true); window.addEventListener('rt-status', f); return () => window.removeEventListener('rt-status', f); }, []);
      const tog = () => { const v = !open; setOpen(v); try { localStorage.setItem('rt_status_open_v1', v ? '1' : '0'); } catch (e) {} };
      if (!n) return <><RtPlanStatus trip={trip} goTab={goTab} /></>;
      const todo = S.rows.filter((r) => r.open > 0).length + (S.datesOk && S.nightsOk ? 0 : 1);
      const noteN = (() => { try { return rtPlanChecks(trip).length + rtDeadlines(trip).filter((x) => x.d <= 14).length + S.rows.filter((r) => r.open > 0).length + (S.datesOk ? 0 : 1); } catch (e) { return S.rows.filter((r) => r.open > 0).length; } })();
      const km = rtTripKm(trip), firstUnnamed = S.rows.find((r) => !r.named), firstMiss = S.rows.find((r) => r.hotelNeed && !r.hotel), firstRoute = S.rows.find((r) => r.routeNeed && !r.route);
      const msg = !S.datesOk ? <><b>Reisezeitraum fehlt</b></> : firstUnnamed ? <><b>Etappe {firstUnnamed.i + 1}</b> hat noch kein Ziel{S.rows.filter((r) => !r.named).length > 1 ? ` (und ${S.rows.filter((r) => !r.named).length - 1} weitere)` : ''}</> : firstMiss ? <><b>{firstMiss.to}</b> braucht noch ein Hotel{S.hN - S.hOk > 1 ? ` (und ${S.hN - S.hOk - 1} weitere)` : ''}</> : firstRoute ? <>Strecke nach <b>{firstRoute.to}</b> fehlt noch</> : !S.nightsOk ? <><b>Etappen haben {S.sum} Nächte, der Zeitraum hat {S.days - 1}</b>{S.sum > S.days - 1 ? ' – ' + (S.sum - S.days + 1) + ' zu viel' : ' – ' + (S.days - 1 - S.sum) + ' fehlen'}</> : (() => { const w = rtPlanChecks(trip).filter((c) => c.warn).length; return w ? <><b>{w} {w === 1 ? 'Hinweis' : 'Hinweise'}</b> zur Stimmigkeit prüfen</> : <>Hotels und Strecken sind vollständig</>; })();
      return (
        <div data-plan-top className="no-print space-y-3">
          <RtHero trip={trip} />
          <div className="rt2-stats" style={{ gridTemplateColumns: `repeat(${2 + (S.rOk < S.rN ? 1 : 0) + (S.hOk < S.hN ? 1 : 0)}, minmax(0, 1fr))` }}>
            <div className="rt2-tile" data-stat="km"><span className="rt2-num">{km ? km.toLocaleString('de-DE') : '–'}</span><small>{km ? 'Kilometer' : 'Kilometer noch offen'}{rtTripMiles(trip) && km ? <><br />{Math.round(km * 0.621371).toLocaleString('de-DE')} mi</> : null}</small></div>
            <div className="rt2-tile" data-stat="nights"><span className="rt2-num">{S.sum}</span><small>{S.sum === 1 ? 'Nacht' : 'Nächte'}</small></div>
            {S.rOk < S.rN && <div className="rt2-tile acc" data-stat="routes"><span className="rt2-num">{S.rOk}/{S.rN}</span><small>Strecken</small></div>}
            {S.hOk < S.hN && <div className="rt2-tile acc" data-stat="hotels"><span className="rt2-num">{S.hOk}/{S.hN}</span><small>Hotels</small></div>}
          </div>
          <div className="rt2-bar">
            <span className="rt2-msg" data-status-line>{noteN === 0 ? <span className="rt-allok">✓ Alles stimmig</span> : msg}</span>
            {noteN > 0 && <button type="button" data-readonly-allow data-status-more aria-expanded={open} aria-controls="rt-status-body" onClick={tog} className="v18-btn sm">{noteN} {noteN === 1 ? 'Hinweis' : 'Hinweise'} {open ? '▴' : '▾'}</button>}
          </div>
          {open && noteN > 0 && <div id="rt-status-body"><RtPlanStatus trip={trip} goTab={goTab} compact /></div>}
          <div hidden>{children}</div>
        </div>
      );
    }
    const rtKmOf = (x) => { const m = /([\d.,]+)\s*km/i.exec(String(x || '')); if (!m) return 0; const t = m[1]; const n = /,\d{1,2}$/.test(t) ? parseFloat(t.replace(/\./g, '').replace(',', '.')) : parseFloat(t.replace(/[.,]/g, '')); return isFinite(n) ? n : 0; };
    const rtTripKm = (trip) => Math.round(((trip && trip.stages) || []).reduce((a, s) => a + rtKmOf((s.routeToHotel || {}).distanceKm), 0));
    const RT_WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'], RT_MO = ['Jan', 'Feb', 'März', 'Apr', 'Mai', 'Juni', 'Juli', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
    const rtShortDate = (dr) => { const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})?/.exec(String(dr || '')); if (!m) return ''; const y = m[3] || ((String(dr).match(/(\d{4})/) || [])[1]); if (!y) return `${+m[1]}. ${RT_MO[+m[2] - 1] || ''}`; const d = new Date(+y, +m[2] - 1, +m[1]); return `${RT_WD[d.getDay()]} ${+m[1]}. ${RT_MO[+m[2] - 1] || ''}`; };
    /* v149: Ankunft/Weiterfahrt je Etappe, Nächte ändern mit Rückfrage, Etappe auf Datum fixieren */
    /* Flug über die Tagesgrenze: Hinflug landet später als er startet, die Etappen beginnen am Landetag */
    const rtDayN = (a, b) => Math.round((Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10)) - Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10))) / 864e5);
    const rtOutShift = (trip) => { const fl = ((trip && trip.flights) || []).filter((f) => /^hin/i.test(f.direction || '') && rtDeIso(f.departureDate)); if (!fl.length) return 0; const dep = fl.map((f) => rtDeIso(f.departureDate)).sort()[0], arr = fl.map((f) => rtDeIso(f.arrivalDate) || rtDeIso(f.departureDate)).sort().pop(); const d = rtDayN(dep, arr); return d >= 0 && d <= 3 ? d : 0; };
    /* v209: Datumstext (dateRange) jeder Etappe immer aus der Planer-Kette ableiten, damit alle Ansichten dasselbe zeigen */
    const rtSyncRanges = (d) => { const st = (d && d.stages) || [], sts = rtStageStarts(st, d && d.meta); let ch = false; const out = st.map((s, i) => { if (!sts[i]) return s; const nr = wzRange(sts[i].a, sts[i].d); if (String(s.dateRange || '').startsWith(nr)) return s; ch = true; return { ...s, dateRange: nr }; }); return ch ? { ...d, stages: out } : d; };
    const rtSyncShift = (d) => { const sh = rtOutShift(d), cur = parseInt((d.meta || {}).arrivalShift, 10) || 0; if (sh === cur) return d; const meta = { ...(d.meta || {}), arrivalShift: sh }; return { ...d, meta, stages: rtRechain(d.stages || [], meta, ((d.stages || [])[0] || {}).fromCity, []) }; };
    /* v168: gebuchte Fluege verriegeln Anreise- und Rueckreisedaten */
    const rtIsoOk = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || '');
    const rtFlightsDir = (trip, back) => ((trip && trip.flights) || []).filter((f) => (back ? /^r(ü|ue)ck/i.test(f.direction || '') : /^hin/i.test(f.direction || '')) && rtDeIso(f.departureDate));
    const rtLockInfo = (trip) => { const o = rtFlightsDir(trip, false).filter((f) => rtBooked('flight', f, trip)), b = rtFlightsDir(trip, true).filter((f) => rtBooked('flight', f, trip));
      const O = o.length ? o.map((f) => rtDeIso(f.arrivalDate) || rtDeIso(f.departureDate)).sort().pop() : '', R = b.length ? b.map((f) => rtDeIso(f.departureDate)).sort().pop() : '';
      return { out: o.length > 0, back: b.length > 0, O, R, oDep: o.length ? o.map((f) => rtDeIso(f.departureDate)).sort()[0] : '' }; };
    const rtChainEnd = (trip) => { const st = rtStageStarts((trip && trip.stages) || [], trip && trip.meta); const l = st[st.length - 1]; return l ? l.d : ''; };
    const rtChainStart = (trip) => { const st = rtStageStarts((trip && trip.stages) || [], trip && trip.meta); return st[0] ? st[0].a : ''; };
    const rtLockViolation = (oldT, newT) => {
      try {
        const L = rtLockInfo(oldT); if (!L.out && !L.back) return '';
        const near = (ref, a, b) => !rtIsoOk(a) || !rtIsoOk(b) || a === b || b === ref || (rtIsoOk(ref) && Math.abs(rtDayN(ref, b)) < Math.abs(rtDayN(ref, a)));
        const oldF = (oldT.flights || []), newF = newT.flights || [];
        for (const f of oldF) { const dir = /^hin/i.test(f.direction || '') ? 'out' : /^r(ü|ue)ck/i.test(f.direction || '') ? 'back' : ''; if (!dir || !rtBooked('flight', f, oldT)) continue; const g = newF.find((x) => x.id === f.id); const nm = `${f.flightNumber || (dir === 'out' ? 'Hinflug' : 'Rückflug')}`;
          if (!g) return `Der Flug ${nm} ist gebucht und kann nicht gelöscht werden. Zuerst die Buchung aufheben.`;
          if ((rtDeIso(g.departureDate) || '') !== (rtDeIso(f.departureDate) || '') || (rtDeIso(g.arrivalDate) || '') !== (rtDeIso(f.arrivalDate) || '')) return `Der Flug ${nm} ist gebucht: Abflug- und Ankunftsdatum sind gesperrt. Zuerst die Buchung aufheben (Schalter „gebucht“).`; }
        if (L.out) { const a0 = rtChainStart(oldT), a1 = rtChainStart(newT); if (!near(L.O, a0, a1)) return `Der Hinflug ist gebucht. Diese Änderung würde den Beginn der ersten Etappe von ${rtFmtD(a0)} auf ${rtFmtD(a1)} verschieben. Die Anreise ist gesperrt.`; const s0 = (oldT.meta || {}).startDate, s1 = (newT.meta || {}).startDate; if (!near(L.oDep, s0, s1)) return `Der Hinflug ist gebucht: Der Reisebeginn (${rtFmtD(s0)}) ist gesperrt.`; }
        if (L.back) { const e0 = rtChainEnd(oldT), e1 = rtChainEnd(newT); if (!near(L.R, e0, e1)) return `Der Rückflug ist gebucht (${rtFmtD(L.R)}). Diese Änderung würde das Ende der Etappen auf ${rtFmtD(e1)} verschieben. Die Rückreise ist gesperrt, Nächte lassen sich nur auf andere Etappen verteilen.`; const d0 = (oldT.meta || {}).endDate, d1 = (newT.meta || {}).endDate; if (!near(L.R, d0, d1)) return `Der Rückflug ist gebucht: Das Reiseende (${rtFmtD(d0)}) ist gesperrt.`; }
      } catch (e) {}
      return '';
    };
    const rtDayLbl = (trip, stage, d) => { const stg = (trip && trip.stages) || []; const i = stg.findIndex((x) => x.id === stage.id); let a = (rtStageStarts(stg, trip && trip.meta)[i] || {}).a;
      if (!a) { const dr = String(stage.dateRange || ''), m = /^\s*(\d{1,2})\.(\d{1,2})\./.exec(dr), y = (dr.match(/(\d{4})/) || [])[1]; if (m && y) a = `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; }
      return a ? rtFmtD(isoAdd(a, d - 1)) : `Tag ${d}`; };
    const rtFmtD = (iso) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return ''; const d = new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)); return `${RT_WD[d.getDay()]} ${+iso.slice(8, 10)}. ${RT_MO[+iso.slice(5, 7) - 1]}`; };
    const rtStageStarts = (stages, meta) => { const s0 = (meta || {}).startDate; if (!/^\d{4}-\d{2}-\d{2}$/.test(s0 || '')) return stages.map(() => null); let cur = isoAdd(s0, Math.max(0, parseInt((meta || {}).arrivalShift, 10) || 0)); return stages.map((s) => { const a = cur; cur = isoAdd(cur, Math.max(0, parseInt(s.nights, 10) || 0)); return { a, d: cur }; }); };
    const rtFixBroken = (stages, meta) => { const st = rtStageStarts(stages, meta); const o = []; stages.forEach((s, i) => { if (s.fixedDate && st[i] && st[i].a !== s.fixedDate) o.push(i); }); return o; };
    const rtNm = (s, i) => `Etappe ${i + 1} (${String(s.toCity || 'ohne Ziel').split(',')[0]})`;
    const rtDlg = (d) => { try { window.dispatchEvent(new CustomEvent('rt-dialog', { detail: d })); } catch (e) {} };
    const rtApplyNights = (trip, idx, delta, target) => {
      const nn = (s) => Math.max(0, parseInt(s.nights, 10) || 0); const meta0 = trip.meta || {}; let meta = meta0;
      let st = (trip.stages || []).map((s, i) => (i === idx ? { ...s, nights: nn(s) + delta } : (target === i ? { ...s, nights: nn(s) - delta } : s)));
      if (target === 'end' && /^\d{4}-\d{2}-\d{2}$/.test(meta0.endDate || '')) meta = { ...meta0, endDate: isoAdd(meta0.endDate, delta) };
      st = rtRechain(st, meta, ((trip.stages || [])[0] || {}).fromCity, []);
      return { ...trip, meta, stages: st };
    };
    const rtAskNights = (trip, idx, delta, save) => {
      const stages = trip.stages || [], s = stages[idx], n = Math.max(0, parseInt(s.nights, 10) || 0), nw = n + delta;
      if (nw < 1 || nw > 60) return;
      const opts = []; const hasStart = /^\d{4}-\d{2}-\d{2}$/.test((trip.meta || {}).startDate || '');
      const test = (target) => { const t = rtApplyNights(trip, idx, delta, target); const b = rtFixBroken(t.stages, t.meta); return { t, bad: b.length ? b[0] : -1 }; };
      stages.forEach((o, j) => { if (j === idx) return; const nj = Math.max(0, parseInt(o.nights, 10) || 0); if (nj < 1 || nj - delta < 1) return; const r = test(j);
        opts.push({ label: `${rtNm(o, j)}: ${nj} → ${nj - delta} ${nj - delta === 1 ? 'Nacht' : 'Nächte'}`, disabled: r.bad >= 0, hint: r.bad >= 0 ? `${rtNm(stages[r.bad], r.bad)} ist fixiert und würde sich verschieben.` : '', run: () => { save(r.t, `Gespeichert: ${rtNm(s, idx)} ${delta > 0 ? '+' : '−'}1 Nacht, ${rtNm(o, j)} ${delta > 0 ? '−' : '+'}1 Nacht. Alle Daten angepasst.`); rtUndo('Nächte geändert', trip); } }); });
      const re0 = test('end'); const lkB = rtLockInfo(trip).back; const re = lkB ? { ...re0, bad: 0, lock: true } : re0; const e0 = (trip.meta || {}).endDate; const ne = /^\d{4}-\d{2}-\d{2}$/.test(e0 || '') ? isoAdd(e0, delta) : '';
      opts.push({ label: delta > 0 ? `Reise verlängern${ne ? ` (Reiseende ${rtFmtD(ne)})` : ''}` : `Reise verkürzen${ne ? ` (Reiseende ${rtFmtD(ne)})` : ''}`, disabled: re.bad >= 0, hint: re.lock ? 'Der Rückflug ist gebucht, das Reiseende ist gesperrt.' : re.bad >= 0 ? `${rtNm(stages[re.bad], re.bad)} ist fixiert und würde sich verschieben.` : '', run: () => { save(re.t, `Gespeichert: ${rtNm(s, idx)} ${delta > 0 ? '+' : '−'}1 Nacht.${ne ? ` Reiseende jetzt ${rtFmtD(ne)}.` : ''} Folgeetappen verschoben.`); rtUndo('Nächte geändert', trip); } });
      rtDlg({ title: `${rtNm(s, idx)}: ${n} → ${nw} ${nw === 1 ? 'Nacht' : 'Nächte'}`, body: delta > 0 ? 'Wo sollen die zusätzliche Nacht und der Tag herkommen? Wähle die Etappe, die dafür eine Nacht abgibt.' : 'Eine Nacht wird frei. Wohin soll der Tag gehen?', actions: opts, cancel: 'Abbrechen' });
    };
    const rtToggleFix = (trip, idx, save) => {
      const stages = trip.stages || [], s = stages[idx], st = rtStageStarts(stages, trip.meta)[idx];
      if (s.fixedDate) { rtDlg({ title: `Fixierung von ${rtNm(s, idx)} lösen?`, body: `Die Etappe ist auf ${rtFmtD(s.fixedDate)} fixiert. Ohne Fixierung kann sie sich durch Änderungen anderer Etappen verschieben.`, actions: [{ label: 'Fixierung lösen', run: () => save({ ...trip, stages: stages.map((x, i) => { if (i !== idx) return x; const { fixedDate, ...r } = x; return r; }) }, 'Fixierung gelöst') }], cancel: 'Fixiert lassen' }); return; }
      if (!st) { rtDlg({ title: 'Fixieren nicht möglich', body: 'Zum Fixieren braucht die Reise ein Abreisedatum (Buchen → Reisedaten).', actions: [], cancel: 'OK' }); return; }
      save({ ...trip, stages: stages.map((x, i) => (i === idx ? { ...x, fixedDate: st.a } : x)) }, '');
      rtDlg({ title: `${rtNm(s, idx)} ist fixiert`, body: `Die Ankunft am ${rtFmtD(st.a)} ist festgesetzt. Die Etappe lässt sich nicht mehr verschieben: Änderungen der Nächte, Verschieben und Löschen anderer Etappen, die ihr Datum ändern würden, werden blockiert.`, actions: [], cancel: 'OK' });
    };
    const rtGuardFix = (stages, meta) => { const b = rtFixBroken(stages, meta); if (!b.length) return false; const s = stages[b[0]]; rtDlg({ title: 'Nicht möglich', body: `${rtNm(s, b[0])} ist auf ${rtFmtD(s.fixedDate)} fixiert und würde sich verschieben. Löse zuerst die Fixierung.`, actions: [], cancel: 'OK' }); return true; };
    function RtDialogHost() {
      const [d, setD] = useState(null);
      useEffect(() => { const f = (e) => setD(e.detail || null); window.addEventListener('rt-dialog', f); return () => window.removeEventListener('rt-dialog', f); }, []);
      useEffect(() => { if (!d) return; const k = (e) => { if (e.key === 'Escape') setD(null); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [d]);
      if (!d) return null;
      return ReactDOM.createPortal(
        <div data-rt-dialog role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setD(null); }} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,.5)', zIndex: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div role="dialog" aria-modal="true" aria-label={d.title} className="bg-white rounded-2xl shadow-xl w-full max-w-md p-4 space-y-3" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 className="text-base font-bold text-slate-900 m-0">{d.title}</h3>
            {d.body && <p className="text-sm text-slate-700 m-0">{d.body}</p>}
            <div className="space-y-2">{(d.actions || []).map((a, i) => <div key={i}><button type="button" data-rt-dlg-act={i} disabled={a.disabled} onClick={() => { setD(null); a.run(); }} className="w-full text-left min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white font-semibold text-sm text-slate-900 hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-white">{a.label}</button>{a.hint && <div className="text-xs text-red-800 mt-0.5 px-1">{a.hint}</div>}</div>)}</div>
            <button type="button" data-rt-dlg-close onClick={() => setD(null)} className="w-full min-h-[44px] rounded-xl bg-slate-800 text-white font-semibold text-sm">{d.cancel || 'OK'}</button>
          </div>
        </div>, document.body);
    }
    function RtStageRow({ stage, idx, count, today, onOpen, onBasics, onUp, onDown, onDelete, dnd, oi, info, nextTo, onNights, onFix, nextStage, onNext, onStops }) {
      const n = Math.max(0, parseInt(stage.nights, 10) || 0), h = (stage.hotel || {}).name, rt = stage.routeToHotel || {}, km = rtKmOf(rt.distanceKm);
      const ret = idx === count - 1 && count > 1 && n === 0, same = String(stage.fromCity || '').trim().toLowerCase() === String(stage.toCity || '').trim().toLowerCase();
      const missH = n > 0 && !String(h || '').trim(), missR = !same && !String(rt.distanceKm || '').trim(), acts = (stage.localAttractions || []).length;
      const to = String(stage.toCity || '').trim() || `Ziel Etappe ${idx + 1}`;
      const dndV = rtUseDragSort((((nextStage || {}).routeToHotel || {}).stopsOnWay || []).length, (f, t) => { if (onStops && f !== t) onStops(f, t - f); }, !!onStops && !IS_READ_ONLY_COPY);
      return (
        <div id={`stage-card-${stage.id}`} data-stage-row2={stage.id} ref={dnd ? dnd.setRef(oi) : undefined} className={`rt2-row ${missH || missR ? 'miss' : ''} ${today ? 'today today-stage' : ''}${dnd && dnd.can ? ' rt-sortable' : ''}${dnd && dnd.can && dnd.dragging === oi ? ' rt-dragging' : ''}`}>
          <span className="rt2-rail" aria-hidden="true"><span className="rt2-badge">{idx + 1}{(missH || missR) && <i className="rt-dot" data-miss-dot title="Es fehlt noch etwas" />}</span></span>
          <div className="rt2-body">
            <button type="button" data-readonly-allow data-dnd-ok data-stage-open onClick={() => { if (dnd && dnd.wasDrag()) return; onOpen(); }} onPointerDown={dnd && dnd.can ? (e) => dnd.onPointerDown(oi, e) : undefined} onKeyDown={dnd && dnd.can ? (e) => dnd.keyMove(oi, e) : undefined} onContextMenu={dnd && dnd.can ? (e) => { if (dnd.dragging != null) e.preventDefault(); } : undefined} className="rt2-open" aria-label={`Etappe ${idx + 1}: ${stage.fromCity || 'Start'} nach ${to} öffnen`}>
              <span className="rt2-l"><span className="rt2-top"><span className="rt2-name">{dnd && dnd.can && <span className="rt-grip" data-rt-grip aria-hidden="true" title="Gedrückt halten und ziehen zum Sortieren" style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 6 }} />}{to}{today && <span className="rt2-tag">Heute</span>}</span></span>
              <span className="rt2-sub">
                {!ret && (missH ? <span className="rt2-hotel m" data-foot-chip="hotel" data-miss="1">Hotel fehlt</span> : <span className="rt2-hotel" data-foot-chip="hotel">{h}</span>)}
                <span className="rt2-chips">
                  {(ret || !(info && onNights && n > 0)) && <span className="rt2-chip">{ret ? 'Rückreise, keine Übernachtung' : `${n} ${n === 1 ? 'Nacht' : 'Nächte'}`}</span>}
                  {acts > 0 && <span className="rt2-chip ok" data-foot-chip="do">{acts} {acts === 1 ? 'Aktion' : 'Aktionen'}</span>}
                </span>
              </span></span>
              <span className="rt2-side">
                <span className="rt2-dl" data-stage-arrive><u>▸</u><i>Ankunft</i><b>{info ? rtFmtD(info.a) : rtShortDate(stage.dateRange)}</b></span>
                {info && !ret && n > 0 && Array.from({ length: n }, (_, k) => <span key={k} className="rt2-dl rt2-night"><u>●</u><i>Nacht {k + 1}</i><b>{rtFmtD(isoAdd(info.a, k))}</b></span>)}
              </span>
            </button>
            {info && !ret && onNights && n > 0 && <div className="rt2-nstep v18-edit-only" data-nights-step><span>Nächte</span><button type="button" data-readonly-allow data-n-dec aria-label={`Eine Nacht weniger in ${to}`} disabled={n <= 1} onClick={() => onNights(-1)}>−</button><output aria-live="polite">{n}</output><button type="button" data-readonly-allow data-n-inc aria-label={`Eine Nacht mehr in ${to}`} onClick={() => onNights(1)}>+</button></div>}
            {info && nextTo && (() => { const nr = (nextStage && nextStage.routeToHotel) || {}, nkm = rtKmOf(nr.distanceKm), stops = (nr.stopsOnWay || []).length, nmiss = nextStage && !String(nr.distanceKm || '').trim(); return <div data-stage-leave role={onNext ? 'button' : undefined} tabIndex={onNext ? 0 : undefined} onClick={onNext} onKeyDown={onNext ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNext(); } } : undefined} className={`rt2-drive${onNext ? ' click' : ''}`}>
              <span className="rt2-dl"><i>{ret ? 'Rückreise' : 'Weiterfahrt'}</i><b>{ret ? '' : rtFmtD(info.d) + ' '}→ {nextTo}</b></span>
              <span className="rt2-dl rt2-dist">{nmiss ? <b className="m" data-foot-chip="way" data-miss="1">Strecke fehlt</b> : <b data-foot-chip="way">{nkm ? rtDist(nkm, rtStageMiles(nextStage)) : (/^[\d.,\s]+$/.test(String(nr.distanceKm || '')) ? String(nr.distanceKm).trim() + ' km' : String(nr.distanceKm || ''))}{stops > 0 ? ` · ${stops} ${stops === 1 ? 'Aktion' : 'Aktionen'} unterwegs` : ''}</b>}<em aria-hidden="true">↓</em></span>
              {stops > 0 && <details className="rt2-vias" data-way-stops onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}><summary>{stops} {stops === 1 ? 'Zwischenstopp' : 'Zwischenstopps'} ohne Übernachtung</summary><small>In dieser Reihenfolge, zum Sortieren ziehen</small>{dndV.order.map((k, pos) => { const a = (nr.stopsOnWay || [])[k]; if (!a) return null; return <span key={a.id || k} ref={dndV.setRef(k)} data-way-stop={pos} data-dnd-ok className={`rt2-via${dndV.can ? ' rt-sortable' : ''}${dndV.can && dndV.dragging === k ? ' rt-dragging' : ''}`} onPointerDown={dndV.can ? (e) => { if (e.target.closest('button,a')) return; dndV.onPointerDown(k, e); } : undefined} onKeyDown={dndV.can ? (e) => dndV.keyMove(k, e) : undefined} onContextMenu={dndV.can ? (e) => { if (dndV.dragging != null) e.preventDefault(); } : undefined} tabIndex={dndV.can ? 0 : undefined}>{dndV.can && <span className="rt-grip" data-rt-grip aria-hidden="true" title="Gedrückt halten und ziehen zum Sortieren" />}<b className="rt2-vn">{idx + 2}{String.fromCharCode(97 + pos)}</b><span className="rt2-vt">{a.name || 'Stopp'}</span>{onStops && <span className="v18-edit-only rt2-vb"><button type="button" data-readonly-allow aria-label={`${a.name || 'Stopp'} entfernen`} onClick={() => onStops(k, 0)}>✕</button></span>}</span>; })}</details>}
            </div>; })()}
            <span className="v18-edit-only"><RtStageMenu label={`Etappe ${idx + 1}`} upOff={idx === 0} downOff={idx === count - 1} onUp={onUp} onDown={onDown} onDelete={onDelete} onBasics={onBasics} nights={ret ? null : n} onNights={onNights} fixedDate={stage.fixedDate} onFix={ret ? null : onFix} /></span>
          </div>
        </div>
      );
    }
    // v130: Punkte von Anreise/Rückreise für die Karte: nach der Landung bzw. bis zum Abflug, der Flug wird nur angedeutet
    const RT_ICO = {
      plane: 'M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z',
      car: 'M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h12v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-8l-2.08-5.99zM6.5 16a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm11 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM5 11l1.5-4.5h11L19 11H5z',
      hotel: 'M7 13c1.66 0 3-1.34 3-3S8.66 7 7 7s-3 1.34-3 3 1.34 3 3 3zm12-6h-8v7H3V5H1v15h2v-3h18v3h2v-9c0-2.21-1.79-4-4-4z',
      pin: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z',
    };
    const rtIcoSvg = (name, size, color) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" style="display:block;fill:${color || '#fff'}"><path d="${RT_ICO[name] || RT_ICO.pin}"/></svg>`;
    const rtIcoOf = (type) => (type === 'apt' || type === 'dep' || type === 'layA' || type === 'layD' || type === 'land') ? 'plane' : type === 'car' ? 'car' : (type === 'hotel' || type === 'arr') ? 'hotel' : 'pin';
    const RtIco = ({ n, size = 14 }) => <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" style={{ display: 'inline-block', verticalAlign: '-2px', fill: 'currentColor' }}><path d={RT_ICO[n] || RT_ICO.pin} /></svg>;
    const rtTravelMapPts = (trip, kind) => {
      const steps = rtTdSteps(trip, kind); const G = (st) => parseGps(st.gps || ''); const fly = steps.some((x) => x.type === 'dep' || x.type === 'land');
      let from = 0, to = steps.length - 1;
      if (kind === 'out') { const li = steps.map((x) => x.type).lastIndexOf('land'); if (fly) from = li >= 0 ? li : steps.findIndex((x) => x.type === 'dep') + 1; }
      else if (fly) { const di = steps.findIndex((x) => x.type === 'dep'); to = di >= 0 ? di : steps.findIndex((x) => x.type === 'apt'); if (to < 0) to = steps.length - 1; }
      const pts = steps.map((x, i) => ({ x, i })).slice(from, to + 1).filter(({ x }) => x.type !== 'home' && x.type !== 'park' && G(x)).map(({ x, i }) => ({ g: G(x), label: rtTdLabel(kind, x), type: x.type, ok: !!String(x.time || '').trim(), row: 'tr:' + i }));
      let ref = null;
      if (fly) { const cand = kind === 'out' ? steps.slice(0, from).reverse().find((x) => G(x) && (x.type === 'apt' || x.type === 'dep' || x.type === 'layD' || x.type === 'layA')) : steps.slice(to + 1).find((x) => G(x) && (x.type === 'layA' || x.type === 'land' || x.type === 'park' || x.type === 'home')); ref = cand ? G(cand) : null; }
      return { pts, ref, anchor: pts.length ? pts[kind === 'out' ? 0 : pts.length - 1].g : null };
    };
    // v135: Straßenverlauf der Etappenlinien (OSRM), lokal zwischengespeichert; ohne Netz bleibt die Luftlinie
    const RT_ROAD_LS = 'rt_roadgeo_v1';
    const rtRoadKey = (w) => w.map((g) => `${g[0].toFixed(4)},${g[1].toFixed(4)}`).join(';');
    const rtRoadLoad = () => { if (!window.__rtRoad) { let a = []; try { a = JSON.parse(localStorage.getItem(RT_ROAD_LS) || '[]'); } catch (e) {} window.__rtRoad = Array.isArray(a) ? a : []; } return window.__rtRoad; };
    const rtRoadGet = (key) => { const e = rtRoadLoad().find((x) => x[0] === key); return e ? e[1] : null; };
    const rtRoadPut = (key, coords) => { const L = rtRoadLoad().filter((x) => x[0] !== key); L.push([key, coords]); while (L.length > 40 || JSON.stringify(L).length > 900000) { if (L.length <= 1) break; L.shift(); } window.__rtRoad = L; try { localStorage.setItem(RT_ROAD_LS, JSON.stringify(L)); } catch (e) { try { localStorage.removeItem(RT_ROAD_LS); } catch (x) {} } };
    const rtRoadFetch = async (w) => {
      const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 20000);
      try {
        const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${w.map((g) => `${g[1]},${g[0]}`).join(';')}?overview=full&geometries=geojson`, { signal: ctl.signal }); const j = await r.json();
        if (j && j.code === 'Ok' && j.routes && j.routes[0]) { const out = []; j.routes[0].geometry.coordinates.forEach(([x, y]) => { const pt = [+y.toFixed(4), +x.toFixed(4)]; const l = out[out.length - 1]; if (!l || Math.abs(l[0] - pt[0]) + Math.abs(l[1] - pt[1]) >= 0.0006) out.push(pt); }); const lastG = j.routes[0].geometry.coordinates.slice(-1)[0]; if (lastG) out.push([+lastG[1].toFixed(4), +lastG[0].toFixed(4)]); return out.length > 1 ? out : null; }
      } catch (e) {} finally { clearTimeout(tm); }
      return null;
    };
    /* v205: Kartenpunkt einer Etappe. Der Ortsname hat Vorrang, ein Hotel zählt nur, wenn es zum Ort passt. */
    const rtStagePt = (s) => {
      const hg = parseGps((s.hotel || {}).gps || ''), tg = parseGps(s.toGps || ''), city = rtStageGps(s);
      if (city) return hg && haversineM(city, hg) > 30000 ? { g: city, far: true } : { g: hg || city };
      if (tg && s.toGpsFor) return { g: null };           // Ortsname wurde geändert, Koordinate wird nachgeladen
      return { g: hg || tg };
    };
    function RtRouteMini({ trip, onOpen, maxZoom, onlyKind, pickKind, stageId }) {
      const el = useRef(null), mapRef = useRef(null), grp = useRef(null), hint = useRef(null), fitSig = useRef(null), S = rtPlanStats(trip);
      const [picked, setPicked] = useState(null), tileRef = useRef(null), [tileErr, setTileErr] = useState(false);
      const [armed, setArmed] = useState(false), armRef = useRef(false), tmpMk = useRef(null), moved = useRef(false); armRef.current = armed; useEffect(() => { if (el.current) el.current.classList.toggle('rt2-armed', armed); }, [armed]);
      useEffect(() => { const f = () => { if (tmpMk.current && mapRef.current) { try { mapRef.current.removeLayer(tmpMk.current); } catch (e) {} tmpMk.current = null; setPicked(null); } }; window.addEventListener('rt-map-pickclear', f); return () => window.removeEventListener('rt-map-pickclear', f); }, []);
      useEffect(() => { setArmed(false); window.__rtPickStage = stageId || null; window.__rtPickKind = pickKind || null; return () => { window.__rtPickStage = null; window.__rtPickKind = null; }; }, [stageId, pickKind]);
      const pts = ((trip && trip.stages) || []).map((s, i) => { const sp = rtStagePt(s), g = sp.g; const r = S.rows[i]; const why = sp.far ? ['Hotel liegt nicht im Ort'] : r ? [!r.named ? 'Ziel' : '', r.hotelNeed && !r.hotel ? 'Hotel' : '', r.routeNeed && !r.route ? 'Strecke' : ''].filter(Boolean) : []; return g ? { g, i, id: s.id, ret: rtIsRet((trip && trip.stages) || [], i), name: s.toCity, miss: !!(sp.far || (r && r.open > 0)), why, hot: !!(r && r.hotel) } : null; }).filter(Boolean);
      const extra = []; let noGps = 0;
      ((trip && trip.stages) || []).forEach((s, si) => {
        (s.localAttractions || []).forEach((a, ai) => { const g = parseGps(a.gps || ''); if (!g) { noGps++; return; } const why = [!String(a.name || '').trim() ? 'Name' : '', !String(a.time || '').trim() ? 'Uhrzeit' : ''].filter(Boolean); const nn = Math.max(1, parseInt(s.nights, 10) || 1); const dd = Math.min(nn, Math.max(1, a.day ? parseInt(a.day, 10) || 1 : (ai % nn) + 1)); extra.push({ g, kind: 'act', row: 'act:' + ai, tab: 'do', id: s.id, name: a.name || 'Aktion', ok: !why.length, why, day: dd, dayCol: nn >= 2 ? rtDayColor(dd) : '' }); });
        ((s.routeToHotel || {}).stopsOnWay || []).forEach((a, ai) => { const g = parseGps(a.gps || ''); if (!g) { noGps++; return; } const why = [!String(a.name || '').trim() ? 'Name' : '', !String(a.time || '').trim() ? 'Zeitpunkt' : ''].filter(Boolean); extra.push({ g, kind: 'stop', n: (si + 1) + String.fromCharCode(97 + ai), row: 'stop:' + ai, tab: 'way', id: s.id, name: a.name || 'Stopp', ok: !why.length, why }); });
      });
      const TR = ['out', 'back'].filter((k) => !onlyKind || k === onlyKind).map((k) => ({ k, ...rtTravelMapPts(trip, k) })).map((t) => ({ ...t, pts: t.pts.filter((q) => !pts.some((p) => haversineM(p.g, q.g) < 150)) }));
      const [foc, setFoc] = useState(null); useEffect(() => { const f = (ev) => { const d = ev.detail || {}; setFoc(d.row ? { id: d.stageId, row: d.row } : null); }; window.addEventListener('rt-map-focus', f); return () => window.removeEventListener('rt-map-focus', f); }, []);
      const [geoV, setGeoV] = useState(0); const sugGrp = useRef(null); const [sugV, setSugV] = useState(0); useEffect(() => { const f = () => setSugV((v) => v + 1); window.addEventListener('rt-sug', f); return () => window.removeEventListener('rt-sug', f); }, []);
      const legs = []; { let prev = null; ((trip && trip.stages) || []).forEach((s, i) => { const p = pts.find((q) => q.i === i); if (!p) return; const via = ((s.routeToHotel || {}).stopsOnWay || []).map((a) => parseGps(a.gps || '')).filter(Boolean); if (prev) legs.push({ w: [prev, ...via, p.g] }); prev = p.g; }); TR.forEach((t) => { if (t.pts.length > 1) legs.push({ w: t.pts.map((q) => q.g) }); }); legs.forEach((l) => { l.key = rtRoadKey(l.w); }); }
      const legSig = legs.map((l) => l.key).join('|');
      useEffect(() => {
        let dead = false; const todo = legs.filter((l) => !rtRoadGet(l.key) && !(window.__rtRoadFail || {})[l.key]); if (!todo.length || !navigator.onLine) return;
        (async () => { for (const l of todo) { if (dead) return; const c = await rtRoadFetch(l.w); if (dead) return; if (c) { rtRoadPut(l.key, c); setGeoV((v) => v + 1); } else { (window.__rtRoadFail = window.__rtRoadFail || {})[l.key] = 1; } await new Promise((r) => setTimeout(r, 350)); } })();
        return () => { dead = true; };
      }, [legSig]);
      const jump = (id, step, row) => { window.__rtFocusRow = row ? { stageId: id, row } : null; window.dispatchEvent(new CustomEvent('rt-stage-open', { detail: { stageId: id, step } })); };
      const sig = pts.map((p) => `${p.i}:${p.g.join(',')}:${p.miss ? 1 : 0}`).join('|') + '@' + extra.map((e) => `${e.kind}${e.g.join(',')}${e.ok ? 1 : 0}`).join('|') + '#' + TR.map((t) => `${t.k}:${t.pts.map((q) => q.g.join(',') + (q.ok ? 1 : 0)).join(';')}:${(t.ref || []).join(',')}`).join('|');
      useEffect(() => {
        if (!window.L || !el.current || mapRef.current) return; const L = window.L;
        const map = L.map(el.current, { zoomControl: true, attributionControl: true, scrollWheelZoom: true });
        tileRef.current = rtTileLayer(L).addTo(map); tileRef.current.on('tileerror', () => setTileErr(true)); tileRef.current.on('tileload', () => setTileErr(false));
        map.on('click', (ev) => { if (!armRef.current) return; armRef.current = false; setArmed(false); try { if (tmpMk.current) map.removeLayer(tmpMk.current); tmpMk.current = L.marker(ev.latlng, { icon: L.divIcon({ className: '', html: '<div class="rt-pickpin" data-map-new><i></i></div>', iconSize: [40, 40], iconAnchor: [20, 20] }), interactive: false, zIndexOffset: 3000 }).addTo(map); tmpMk.current.bindTooltip('Neuer Ort', { permanent: true, direction: 'top', offset: [0, -14], className: 'rt-pickpin-tip' }).openTooltip(); setPicked([ev.latlng.lat, ev.latlng.lng]); map.panTo(ev.latlng, { animate: true }); setTimeout(() => { try { map.invalidateSize(); if (tileRef.current) tileRef.current.redraw(); } catch (e) {} }, 350); } catch (e) {} window.dispatchEvent(new CustomEvent('rt-map-pick', { detail: { stageId: window.__rtPickStage, kind: window.__rtPickKind, lat: +ev.latlng.lat.toFixed(5), lon: +ev.latlng.lng.toFixed(5) } })); });
        ['pointerdown', 'wheel'].forEach((n) => el.current.addEventListener(n, () => { moved.current = true; }, { passive: true }));
        mapRef.current = map; window.__rtMiniMap = map; grp.current = L.layerGroup().addTo(map); sugGrp.current = L.layerGroup().addTo(map); hint.current = L.layerGroup().addTo(map); map.setView([28, -82], 5);
        return () => { try { map.remove(); } catch (e) {} mapRef.current = null; };
      }, []);
      useEffect(() => {
        const L = window.L, map = mapRef.current; if (!L || !map || !sugGrp.current) return; sugGrp.current.clearLayers(); const S = window.__rtSug; if (!S) return;
        const pts = []; (S.anchors || []).forEach((a) => { if (a) pts.push(a); });
        if (S.via) L.polyline(S.via, { color: '#1F4E8C', weight: 4, opacity: 0.9, dashArray: '8 8', interactive: false }).addTo(sugGrp.current);
        S.items.forEach((c) => { const on = c.id === S.selId; pts.push([c.lat, c.lon]); L.circleMarker([c.lat, c.lon], { radius: on ? 11 : 7, color: '#1F4E8C', weight: on ? 3 : 2, fillColor: on ? '#1F4E8C' : '#fff', fillOpacity: 1 }).bindTooltip(c.label).on('click', () => { if (S.onSelect) S.onSelect(c.id); }).addTo(sugGrp.current); });
        const sel = S.items.find((c) => c.id === S.selId); if (sel) { try { map.panTo([sel.lat, sel.lon]); } catch (e) {} } else if (pts.length > 1) { try { map.fitBounds(pts, { padding: [30, 30], maxZoom: 14, animate: false }); } catch (e) {} }
      }, [sugV]);
      useEffect(() => {
        const L = window.L, map = mapRef.current; if (!L || !map || !grp.current) return; grp.current.clearLayers(); if (tmpMk.current) { try { map.removeLayer(tmpMk.current); } catch (e) {} tmpMk.current = null; setPicked(null); }
        const accent = getComputedStyle(document.documentElement).getPropertyValue('--u-acc').trim() || '#2457D6';
        legs.forEach((l) => { const road = rtRoadGet(l.key); if (road) { L.polyline(road, { color: '#fff', weight: 7, opacity: 0.9, interactive: false }).addTo(grp.current); L.polyline(road, { color: accent, weight: 4, opacity: 0.95, interactive: false, data: 'road' }).addTo(grp.current); } else L.polyline(l.w, { color: accent, weight: 3, opacity: 0.6, dashArray: '6 7', interactive: false }).addTo(grp.current); });
        TR.forEach((t) => {
          t.pts.forEach((q) => L.marker(q.g, { title: q.ok ? q.label : `${q.label} (Uhrzeit fehlt)`, zIndexOffset: -100, icon: L.divIcon({ className: '', html: `<div class="mk2 tr ${q.ok ? 'ok' : 'bad'}" data-map-travel="${t.k}" data-map-ico="${rtIcoOf(q.type)}">${rtIcoSvg(rtIcoOf(q.type), 16)}</div>`, iconSize: [26, 26], iconAnchor: [13, 13] }) }).on('click', () => jump(RT_TRAVEL_ID[t.k], 'way', q.row)).addTo(grp.current));
        });
        extra.forEach((e) => { const isSel = !!(foc && foc.id === e.id && foc.row === e.row); L.marker(e.g, { title: e.ok ? e.name : `${e.name} (fehlt: ${e.why.join(', ')})`, zIndexOffset: isSel ? 1000 : -50, draggable: !!pickKind && !document.documentElement.hasAttribute('data-roadtrip-readonly'), icon: L.divIcon({ className: '', html: `<div class="mk2 sm ${isSel ? 'sel ' : ''}${e.kind} ${e.kind === 'stop' ? 'rs' : (e.ok ? 'ok' : 'bad')}" data-map-${e.kind}${e.dayCol ? ` data-day="${e.day}" style="background:${e.dayCol};border-color:#fff;color:#fff"` : ''}>${e.kind === 'act' ? '★' : (e.n || '')}</div>`, iconSize: e.kind === 'stop' ? [26, 18] : [18, 18], iconAnchor: e.kind === 'stop' ? [13, 9] : [9, 9] }) }).on('click', () => jump(e.id, e.tab, e.row)).on('dragend', (ev) => { const q = ev.target.getLatLng(); window.dispatchEvent(new CustomEvent('rt-map-move', { detail: { stageId: e.id, row: e.row, lat: +q.lat.toFixed(5), lon: +q.lng.toFixed(5) } })); }).addTo(grp.current); });
        pts.forEach((p) => { if (p.ret) return; L.marker(p.g, { title: p.miss ? `${p.name} (fehlt: ${p.why.join(', ')})` : p.name, zIndexOffset: 100, icon: L.divIcon({ className: '', html: `<div class="mk2 hot ${p.hot ? 'ok' : 'yel'}" data-map-stage="${p.i + 1}" data-map-ico="hotel" data-hotel-set="${p.hot ? 1 : 0}">${rtIcoSvg('hotel', 17)}<b>${p.i + 1}</b></div>`, iconSize: [30, 30], iconAnchor: [15, 15] }) }).on('click', () => jump(p.id, p.why && p.why.includes('Hotel') ? 'hotel' : p.why && p.why.includes('Strecke') ? 'way' : 'hotel', null)).addTo(grp.current); });
        const drawHint = () => { if (!hint.current) return; hint.current.clearLayers(); TR.forEach((t) => { if (!t.ref || !t.anchor) return; const a = map.latLngToContainerPoint(t.anchor), r = map.latLngToContainerPoint(t.ref); const dx = r.x - a.x, dy = r.y - a.y, len = Math.hypot(dx, dy); if (len < 40) return; const f = Math.min(1, 90 / len); const end = map.containerPointToLatLng(L.point(a.x + dx * f, a.y + dy * f)); L.polyline([t.anchor, end], { color: '#64748B', weight: 3, opacity: 0.9, dashArray: '2 8', lineCap: 'round', interactive: false }).addTo(hint.current); }); };
        const allG = [...pts.map((p) => p.g), ...extra.map((e) => e.g), ...TR.flatMap((t) => t.pts.map((q) => q.g))];
        const fit = () => { if (allG.length) { try { map.invalidateSize(); map.fitBounds(window.L.latLngBounds(allG), { padding: [24, 24], maxZoom: maxZoom || 9, animate: false }); } catch (e) {} } drawHint(); };
        map.on('zoomend', drawHint); let t = 0; const fsig = pickKind ? sig.split('@')[0] : sig; if (fitSig.current !== fsig) { fitSig.current = fsig; fit(); t = setTimeout(fit, 120); } else drawHint();
        let ro = null; if (window.ResizeObserver && el.current) { ro = new ResizeObserver(() => { if (pickKind && moved.current) { try { map.invalidateSize(); } catch (e) {} return; } fit(); }); ro.observe(el.current); }
        return () => { clearTimeout(t); map.off('zoomend', drawHint); if (hint.current) hint.current.clearLayers(); if (ro) ro.disconnect(); };
      }, [sig, geoV, foc]);
      useEffect(() => { if (!foc) return; const map = mapRef.current; const e = extra.find((x) => x.id === foc.id && x.row === foc.row); if (!map || !e) return; try { map.setView(e.g, Math.max(map.getZoom(), 12), { animate: true }); } catch (er) {} }, [foc]);
      return (
        <div className="rt2-card" data-route-mini>
          {pickKind && picked && <p className="m-0 text-xs font-semibold" data-map-picked style={{ color: '#9A3412' }}>Gewählter Punkt: {picked[0].toFixed(5)}, {picked[1].toFixed(5)} · Name links ergänzen und speichern.</p>}
          {pickKind && tileErr && <p className="m-0 text-xs" data-map-tileerr style={{ color: '#B45309' }}>Die Kartenbilder laden gerade nicht (offline oder zu stark vergrößert). Der Klick zählt trotzdem, die Koordinaten stehen links im Formular. Mit − herauszoomen hilft meist.</p>}
          {pickKind && <><button type="button" data-map-pick aria-pressed={armed} onClick={() => { moved.current = true; if (tmpMk.current && mapRef.current) { try { mapRef.current.removeLayer(tmpMk.current); } catch (e) {} tmpMk.current = null; setPicked(null); } setArmed((v) => !v); }} className={`v18-btn v18-edit-only justify-center${armed ? ' pri' : ''}`}>{armed ? 'Tippe jetzt auf die Karte …' : (pickKind === 'act' ? 'Ort auf der Karte wählen (neue Aktion)' : 'Ort auf der Karte wählen (neuer Stopp)')}</button><p className="text-xs text-slate-600 m-0 v18-edit-only" data-map-pick-hint>Vorhandene Punkte lassen sich mit gedrückter Maustaste oder per Finger verschieben, die Koordinaten werden dabei übernommen.</p></>}
          <div ref={el} className="rt2-map" role="img" aria-label="Karte der Etappen. Ein Klick auf einen Punkt öffnet die Etappe." />
          <p data-map-legend className="text-xs text-slate-700 m-0 flex flex-wrap gap-x-3 gap-y-1 items-center"><span><i className="rt-ld ok" /> Übernachtung mit Hotel</span><span><i className="rt-ld yel" /> Übernachtung, Hotel fehlt noch</span><span><i className="rt-ld rs" /> Stopp unterwegs (Zahl: Reihenfolge)</span><span><RtIco n="plane" /> Flughafen</span><span><RtIco n="car" /> Mietwagen</span><span>★ Aktion (Farbe = Tag)</span></p>
          {noGps > 0 && <p className="text-xs text-slate-600 m-0" data-map-nogps>{noGps === 1 ? '1 Aktion oder Stopp hat' : `${noGps} Aktionen oder Stopps haben`} noch keine Koordinaten und fehlt auf der Karte.</p>}
          {pts.length < ((trip && trip.stages) || []).length && <p className="text-xs text-slate-600 m-0">{((trip && trip.stages) || []).length - pts.length === 1 ? '1 Etappe hat' : `${((trip && trip.stages) || []).length - pts.length} Etappen haben`} noch keine Koordinaten und {((trip && trip.stages) || []).length - pts.length === 1 ? 'fehlt' : 'fehlen'} auf der Karte.</p>}
          {!pickKind && <button type="button" data-readonly-allow onClick={() => { const b = document.querySelector('[data-route-edit]'); if (b) b.click(); }} className="v18-btn v18-edit-only justify-center">Route auf der Karte bearbeiten</button>}
        </div>
      );
    }
    function RtStageMenu({ onUp, onDown, onDelete, upOff, downOff, label, onBasics, nights, onNights, fixedDate, onFix }) {
      const [open, setOpen] = useState(false); const box = useRef(null); const [pos, setPos] = useState(null);
      const toggle = () => { if (open) { setOpen(false); return; } const b = box.current && box.current.querySelector('[data-stage-more]'); if (b) { const q = b.getBoundingClientRect(); const mh = onBasics ? 196 + (onNights ? 135 : 0) : 150; const top = q.bottom + 4 + mh > window.innerHeight ? Math.max(8, q.top - 4 - mh) : q.bottom + 4; setPos({ top, left: Math.max(8, Math.min(q.right - 224, window.innerWidth - 232)) }); } setOpen(true); };
      useEffect(() => {
        if (!open) return; const sc = (e) => { if (e && e.target && e.target.closest && e.target.closest('[data-stage-menu]')) return; setOpen(false); }; window.addEventListener('scroll', sc, true); window.addEventListener('resize', sc); const out = (e) => { if (box.current && !box.current.contains(e.target) && !(e.target.closest && e.target.closest('[data-stage-menu]'))) setOpen(false); }; const key = (e) => { if (e.key === 'Escape') { setOpen(false); const b = box.current && box.current.querySelector('[data-stage-more]'); if (b) b.focus(); } };
        document.addEventListener('mousedown', out); document.addEventListener('keydown', key); return () => { window.removeEventListener('scroll', sc, true); window.removeEventListener('resize', sc); document.removeEventListener('mousedown', out); document.removeEventListener('keydown', key); };
      }, [open]);
      const it = 'w-full text-left min-h-[44px] px-4 text-sm font-semibold text-slate-900 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent';
      return (
        <div ref={box} className="relative">
          <button type="button" data-stage-more aria-haspopup="menu" aria-expanded={open} aria-label={`Weitere Aktionen für ${label}`} title="Verschieben oder löschen" onClick={toggle} className="min-w-[44px] min-h-[44px] rounded-lg border border-slate-300 bg-white text-slate-800 text-lg font-bold leading-none hover:bg-slate-50">⋯</button>
          {open && ReactDOM.createPortal(<div role="menu" data-stage-menu style={{ position: 'fixed', top: pos ? pos.top : 0, left: pos ? pos.left : 0 }} className="z-[60] w-56 rounded-xl border border-slate-300 bg-white shadow-xl py-1">
            {onBasics && <button type="button" role="menuitem" data-stage-basics onClick={() => { setOpen(false); onBasics(); }} className={`${it} border-b border-slate-200`}>Grunddaten bearbeiten</button>}
            {onNights && nights != null && <div className="rt2-mn" data-nights-ctl><button type="button" role="menuitem" data-nights-minus aria-label="Eine Nacht weniger" disabled={nights <= 1} onClick={() => { setOpen(false); onNights(-1); }}>−</button><b>{nights} {nights === 1 ? 'Nacht' : 'Nächte'}</b><button type="button" role="menuitem" data-nights-plus aria-label="Eine Nacht mehr" disabled={nights >= 60} onClick={() => { setOpen(false); onNights(1); }}>+</button></div>}
            {onFix && <button type="button" role="menuitem" data-stage-fix aria-pressed={!!fixedDate} onClick={() => { setOpen(false); onFix(); }} className={`${it} border-b border-slate-200`}>{fixedDate ? `📌 Fixiert auf ${rtFmtD(fixedDate)} (lösen)` : '📌 Auf Datum fixieren'}</button>}
            <button type="button" role="menuitem" data-stage-up disabled={upOff} onClick={() => { setOpen(false); onUp(); }} className={it}>Nach oben schieben</button>
            <button type="button" role="menuitem" data-stage-down disabled={downOff} onClick={() => { setOpen(false); onDown(); }} className={it}>Nach unten schieben</button>
            <button type="button" role="menuitem" data-stage-del onClick={() => { setOpen(false); onDelete(); }} className={`${it} text-rose-800 border-t border-slate-200`}>Etappe löschen …</button>
          </div>, document.body)}
        </div>
      );
    }
    /* ===== v104: Etappenseite neu (A+C), direkt bearbeitbar, Wischen, Rückgängig ===== */
    const rtSpDate = (dr) => {
      const s = String(dr || ''); const a = [...s.matchAll(/(\d{1,2})\.(\d{1,2})\.(\d{4})?/g)]; if (!a.length) return s;
      const y = (a.find((m) => m[3]) || [])[3]; if (!y) return s;
      const one = (m, withMo) => { const yy = Number(m[3] || y), mo = Number(m[2]); const d = new Date(yy, mo - 1, Number(m[1])); return `${RT_WD[d.getDay()]} ${Number(m[1])}.${withMo ? ' ' + RT_MO[mo - 1] : ''}`; };
      if (a.length === 1) return one(a[0], true);
      const sameMo = a[0][2] === a[1][2]; return `${one(a[0], !sameMo)} – ${one(a[1], true)}`;
    };
    const rtGpsOk = (g) => !!parseGps(String(g || ''));
    const rtNum = (v) => { const n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return Number.isFinite(n) ? n : 0; };

    // Rückgängig-Leiste: rtUndo(text, vorherigerStand)
    const rtUndo = (text, prev) => { try { window.dispatchEvent(new CustomEvent('rt-undo', { detail: { text, prev, t: Date.now() } })); } catch (e) {} };
    function RtUndoBar() {
      const [u, setU] = useState(null);
      useEffect(() => { const f = (e) => setU(e.detail); window.addEventListener('rt-undo', f); return () => window.removeEventListener('rt-undo', f); }, []);
      useEffect(() => { if (!u) return; const t = setTimeout(() => setU(null), 7000); return () => clearTimeout(t); }, [u]);
      if (!u) return null;
      return ReactDOM.createPortal(<div data-undo-bar role="status" className="sp3-undo"><span>{u.text}</span><button type="button" data-undo onClick={() => { const p = u.prev; setU(null); if (p && window.__rtSaveTrip) window.__rtSaveTrip(p, 'Wiederhergestellt'); }}>Rückgängig</button></div>, document.body);
    }

    // kleines Formularfeld (ungesteuert, wird beim Speichern ausgelesen)
    function SpF({ label, name, value, type, place, ph, rows, wide, opts, suffix, free, inTrip }) {
      const id = useRef('spf-' + Math.random().toString(36).slice(2)).current;
      if (type === 'time') return (<label htmlFor={id} className={`sp3-f${wide ? ' wide' : ''}`}><span>{label}</span><RtTimeIn name={name} value={value} suffix={suffix} /></label>);
      if (type === 'date') {
        const iso = rtDeIso(value); const out = iso && RT_RANGE.endDate && iso > RT_RANGE.endDate;
        return (<label htmlFor={id} className={`sp3-f${wide ? ' wide' : ''}`}><span>{label}</span>
          <input id={id} name={name} type="date" defaultValue={iso} min={inTrip && !out ? (RT_RANGE.startDate || undefined) : undefined} max={free || out ? undefined : (RT_RANGE.endDate || undefined)} /></label>);
      }
      return (
        <label htmlFor={id} className={`sp3-f${wide ? ' wide' : ''}`}><span>{label}</span>
          {opts ? <select id={id} name={name} defaultValue={value == null ? '' : String(value)}>{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
            : rows ? <textarea id={id} name={name} rows={rows} defaultValue={value || ''} placeholder={ph || ''} />
            : <input id={id} name={name} type={type === 'number' ? 'text' : (type || 'text')} inputMode={type === 'number' ? 'decimal' : undefined} defaultValue={value == null ? '' : String(value)} placeholder={ph || ''} data-place={place || undefined} autoComplete="off" />}
        </label>
      );
    }
    const spRead = (form) => { const o = {}; Array.from(form.elements).forEach((el) => { if (el.name) o[el.name] = el.value.trim(); }); return o; };
    function SpForm({ title, onSave, onCancel, onDelete, delLabel, extra, children }) {
      const ref = useRef(null);
      useEffect(() => { const f = ref.current && ref.current.querySelector('input,textarea,select'); if (f) try { f.focus({ preventScroll: true }); } catch (e) {} }, []);
      return (
        <form ref={ref} data-sp-form className="sp3-form" onSubmit={(e) => { e.preventDefault(); onSave(spRead(e.currentTarget)); }} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onCancel(); } }}>
          {title && <h3>{title}</h3>}
          <div className="sp3-grid">{children}</div>
          <div className="sp3-acts">
            <button type="submit" data-sp-save className="sp3-btn pri">Speichern</button>
            <button type="button" data-sp-cancel className="sp3-btn" onClick={onCancel}>Abbrechen</button>
            {extra}
            {onDelete && <button type="button" data-sp-del className="sp3-btn del" onClick={onDelete}>{delLabel || 'Löschen'}</button>}
          </div>
        </form>
      );
    }
    const SpMaps = ({ gps, address, name, label, big }) => (rtGpsOk(gps) || address) ? <a className={big ? 'sp3-btn' : 'sp3-btn sm'} href={getGoogleMapsUrl(gps, address, name)} target="_blank" rel="noopener noreferrer" data-sp-maps>{label || 'Karte'}</a> : null;

    // Wischen links/rechts zwischen Etappen
    const spSwipe = (onPrev, onNext) => {
      let x0 = null, y0 = 0, t0 = 0;
      return {
        onTouchStart: (e) => { const t = e.target; if (e.touches.length !== 1 || (t.closest && t.closest('input,textarea,select,.leaflet-container,[data-noswipe],[data-sp-form]'))) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); },
        onTouchEnd: (e) => { if (x0 == null) return; const t = e.changedTouches[0]; const dx = t.clientX - x0, dy = t.clientY - y0; x0 = null; if (Date.now() - t0 > 700 || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2) return; if (dx > 0) onPrev && onPrev(); else onNext && onNext(); },
      };
    };

    // ===== v125: Anreise und Rückreise als eigene Etappen mit Einzelschritten, Koordinaten und Navigation =====
    const RT_TD = {
      out: { home: 'Losfahren von zu Hause', chk: 'Online-Check-in', park: 'Parkhaus am Abflughafen', apt: 'Ankunft am Abflughafen', bag: 'Gepäckabgabe und Sicherheitskontrolle', dep: 'Abflug', layA: 'Umstieg: Ankunft', layD: 'Umstieg: Abflug', land: 'Landung am Zielflughafen', car: 'Mietwagen übernehmen', dmg: 'Fahrzeugcheck mit Fotos', hotel: 'Weiterfahrt zum Hotel', arr: 'Ankunft im Hotel', other: 'Eigener Schritt' },
      back: { hotel: 'Abfahrt vom Hotel', fuel: 'Tanken vor der Rückgabe', car: 'Mietwagen zurückgeben', apt: 'Ankunft am Abflughafen', bag: 'Gepäckabgabe und Sicherheitskontrolle', dep: 'Abflug', layA: 'Umstieg: Ankunft', layD: 'Umstieg: Abflug', land: 'Landung am Heimatflughafen', park: 'Parkhaus: Auto abholen', home: 'Ankunft zu Hause', other: 'Eigener Schritt' },
    };
    const RT_TRAVEL_ID = { out: 'travel-out', back: 'travel-back' };
    const rtIsTravelId = (id) => id === 'travel-out' || id === 'travel-back';
    const rtTdLabel = (kind, st) => (st.title && String(st.title).trim()) || (RT_TD[kind] || {})[st.type] || 'Schritt';
    const rtArrTag = (f) => { const m = String(f.arrivalTime || '').match(/\(\+(\d)\)/); let n = m ? +m[1] : 0; const a = rtDeIso(f.arrivalDate), d = rtDeIso(f.departureDate); if (a && d) n = Math.round((new Date(a + 'T00:00:00Z') - new Date(d + 'T00:00:00Z')) / 864e5); if (n <= 0) return ''; return `+${n} Tag${n > 1 ? 'e' : ''}${a ? ', ' + rtFmtD(a) : ''}`; };
    const rtStepDay = (st, i, steps, trip, out) => { if (st.type !== 'land' && st.type !== 'layA') return ''; const fl = ((trip && trip.flights) || []).filter((f) => rtFlightFilled(f) && (out ? /^hin/i.test(f.direction || '') : /^r(ü|ue)ck/i.test(f.direction || ''))); if (!fl.length) return ''; if (st.type === 'land') return rtArrTag(fl[fl.length - 1]); const k = steps.slice(0, i).filter((x) => x.type === 'layA').length; return fl[k] ? rtArrTag(fl[k]) : ''; };
    const rtTdTime = (v) => { const m = String(v || '').match(/(\d{1,2}):(\d{2})/); return m ? `${m[1].padStart(2, '0')}:${m[2]}` : ''; };
    // Hotel-Schritte übernehmen live das Hotel: Anreise = Hotel der 1. Etappe, Rückreise = Hotel der letzten Etappe mit Hotel (außer der Schritt wurde von Hand geändert)
    const rtTdHotel = (trip, kind) => { const st = trip.stages || []; const has = (x) => String(((x || {}).hotel || {}).name || '').trim(); const s0 = kind === 'out' ? (has(st[0]) ? st[0] : st.find(has)) : [...st].reverse().find(has); return s0 ? s0.hotel : null; };
    const rtTdLinked = (kind, st) => (kind === 'out' ? (st.type === 'hotel' || st.type === 'arr') : st.type === 'hotel') && !st.manual;
    const rtTdRaw = (trip, kind) => { const t = (trip.travelDays || {})[kind]; if (Array.isArray(t)) return t; const st = trip.stages || []; const s = kind === 'out' ? st[0] : st.find((x, i) => rtIsRet(st, i)); return s && Array.isArray(s.travelSteps) ? s.travelSteps : []; };
    /* v138: Flug- und Mietwagenschritte (lk) übernehmen live die Daten aus „Buchen“, solange sie nicht von Hand geändert wurden */
    const RT_TD_SRC = ['apt', 'dep', 'layA', 'layD', 'land', 'car'];
    const rtTdSrcFor = (trip, kind, raw) => { const need = raw.some((x) => x.lk && !x.manual && RT_TD_SRC.includes(x.type)); if (!need) return null; let tpl = []; try { tpl = rtTdTemplate(trip, kind, 'fly'); } catch (e) { return null; } const by = {}; tpl.forEach((x) => { (by[x.type] = by[x.type] || []).push(x); }); const seen = {}; return raw.map((x) => { const n = seen[x.type] = (seen[x.type] || 0) + 1; return RT_TD_SRC.includes(x.type) ? ((by[x.type] || [])[n - 1] || null) : null; }); };
    const rtTdSteps = (trip, kind) => {
      const raw = rtTdRaw(trip, kind); const h = rtTdHotel(trip, kind); const src = rtTdSrcFor(trip, kind, raw);
      return raw.map((x, i) => {
        let o = x;
        if (h && rtTdLinked(kind, x)) o = { ...o, place: h.name || o.place || '', address: h.address || o.address || '', gps: h.gps || o.gps || '' };
        const q = src && src[i]; if (q && x.lk && !x.manual) o = { ...o, time: q.time || o.time || '', place: q.place || o.place || '', note: o.note || q.note || '', fromBooking: true };
        return o;
      });
    };
    const rtTdMin = (t) => { const m = String(t || '').match(/(\d{1,2}):(\d{2})/); return m ? (+m[1]) * 60 + (+m[2]) : null; };
    const rtTdFmt = (m) => { const x = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
    const rtTdDrive = (a, b) => { const A = parseGps(String((a || {}).gps || '')), B = parseGps(String((b || {}).gps || '')); return A && B ? Math.max(10, Math.round(haversineM(A, B) / 1000 * 1.3 / 65 * 60 / 5) * 5) : null; };
    /* v138: leere Uhrzeiten aus den bekannten Zeiten ableiten (Puffer: 150 min vor Abflug am Flughafen, 60 min Mietwagenübernahme nach Landung) */
    const rtTdSuggest = (kind, steps) => {
      const L = steps.map((x) => ({ ...x })); let n = 0; const T = (x) => rtTdMin(x.time); const set = (i, m, note) => { if (L[i] && !L[i].time && m != null) { L[i].time = rtTdFmt(m); n++; } };
      const ix = (t, from) => L.findIndex((x, i) => x.type === t && i >= (from || 0));
      if (kind === 'out') {
        const d = ix('dep'), a = ix('apt'), h = ix('home'), p = ix('park'), c = ix('chk'), b = ix('bag');
        if (d >= 0 && T(L[d]) != null) { const dm = T(L[d]); set(a, dm - 150); if (a >= 0 && T(L[a]) != null) { const am = T(L[a]); set(b, am + 20); set(p, am - 25); const from = p >= 0 ? L[p] : L[a]; const dr = rtTdDrive(L[h], from); set(h, am - (p >= 0 ? 25 : 0) - (dr || 45)); } }
        const lnd = L.map((x) => x.type).lastIndexOf('land'), cr = ix('car', Math.max(lnd, 0)), dm2 = ix('dmg', Math.max(lnd, 0)), ht = L.findIndex((x, i) => x.type === 'hotel' && i > Math.max(cr, lnd));
        if (lnd >= 0 && T(L[lnd]) != null) { const lm = T(L[lnd]); set(cr, lm + 60); const cm = T(L[cr]) != null ? T(L[cr]) : null; if (cm != null) { set(dm2, cm + 10); set(ht, cm + (dm2 >= 0 ? 25 : 15)); } }
      } else {
        const d = ix('dep'), a = ix('apt'), cr = ix('car'), fu = ix('fuel'), h = ix('hotel'), b = ix('bag');
        if (d >= 0 && T(L[d]) != null) { const dm = T(L[d]); set(a, dm - 150); if (a >= 0 && T(L[a]) != null) { const am = T(L[a]); set(b, am + 20); const cm = am - 30; set(cr, cm); set(fu, cm - 25); const first = fu >= 0 ? fu : cr; const dr = rtTdDrive(L[h], L[cr]); if (first >= 0 && T(L[first]) != null) set(h, T(L[first]) - (dr || 30)); } }
      }
      return { steps: L, n };
    };
    const rtTdStdMissing = (kind, steps) => { const has = (t) => steps.some((x) => x.type === t); if (!steps.some((x) => x.type === 'dep' || x.type === 'land')) return []; return (kind === 'out' ? ['chk', 'bag', 'dmg'] : ['fuel', 'bag']).filter((t) => !has(t)); };
    const rtTdAddStd = (kind, steps) => {
      const L = steps.map((x) => ({ ...x })); let n = 0; const mk = (type) => ({ id: `td-${Date.now().toString(36)}-s${n++}`, type, time: '', place: '', address: '', gps: '', note: '' });
      const ins = (type, after) => { if (L.some((x) => x.type === type)) return; const i = after(); if (i == null || i < -1) return; L.splice(i + 1, 0, mk(type)); };
      const firstOf = (t) => L.findIndex((x) => x.type === t), lastOf = (t) => L.map((x) => x.type).lastIndexOf(t);
      if (kind === 'out') { ins('chk', () => firstOf('home')); ins('bag', () => firstOf('apt') >= 0 ? firstOf('apt') : null); ins('dmg', () => { const l = lastOf('land'); const c = L.findIndex((x, i) => x.type === 'car' && i >= l); return c >= 0 ? c : null; }); }
      else { ins('fuel', () => { const c = firstOf('car'); return c >= 0 ? c - 1 : null; }); ins('bag', () => firstOf('apt') >= 0 ? firstOf('apt') : null); }
      return L;
    };
    const rtTdNav = (st) => { const q = (st.gps && String(st.gps).trim()) || [st.place, st.address].filter(Boolean).join(' ').trim(); return q ? `https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${encodeURIComponent(q)}` : ''; };
    const rtTdTemplate = (trip, kind, mode) => {
      const out = kind === 'out'; const meta = trip.meta || {}; const stages = trip.stages || []; let n = 0;
      const mk = (type, time, place, note, o) => ({ id: `td-${Date.now().toString(36)}-${n++}`, type, time: time || '', place: place || '', address: '', gps: '', note: note || '', ...(o || {}) });
      const isOut = (f) => /^hin/i.test(f.direction || ''), isBack = (f) => /^r(ü|ue)ck/i.test(f.direction || '');
      const fl = (trip.flights || []).filter((f) => rtFlightFilled(f) && (out ? isOut(f) : isBack(f))).slice().sort((a, b) => { const A = hlParseFlight(a), B = hlParseFlight(b); return A && B ? (Date.UTC(A.y, A.m - 1, A.d, ...A.dt) - Date.UTC(B.y, B.m - 1, B.d, ...B.dt)) : 0; });
      const car = (trip.rentalCars || []).filter(rtCarFilled).find((c) => (out ? (c.pickupLocation || c.pickupDate) : (c.dropoffLocation || c.dropoffDate)));
      const home = String(meta.startLocation || '').trim();
      const hh = rtTdHotel(trip, kind) || {}; const hotelStep = (type) => mk(type, '', hh.name || '', '', { address: hh.address || '', gps: hh.gps || '' });
      const carStep = () => car ? mk('car', rtTdTime(out ? car.pickupTime : car.dropoffTime), [car.provider, out ? car.pickupLocation : car.dropoffLocation].filter(Boolean).join(' · '), out ? '' : (car.dropoffTime && !rtTdTime(car.dropoffTime) ? car.dropoffTime : '')) : mk('car');
      if (mode === 'car') return out ? [mk('home', '', home), hotelStep('arr')] : [hotelStep('hotel'), mk('home', '', home)];
      const fn = (f) => [f.flightNumber, [String(f.from || '').split(' ')[0], String(f.to || '').split(' ')[0]].filter(Boolean).join(' → ')].filter(Boolean).join(' · ');
            const flightSteps = () => {
        const L = [];
        if (!fl.length) { L.push(mk('apt'), mk('dep'), mk('land')); return L; }
        L.push(mk('apt', '', String(fl[0].from || '').trim()));
        fl.forEach((f, i) => { if (i > 0) { L.push(mk('layA', rtTdTime(fl[i - 1].arrivalTime), String(fl[i - 1].to || '').trim(), '', { dayTag: rtArrTag(fl[i - 1]) })); L.push(mk('layD', rtTdTime(f.departureTime), String(f.from || '').trim(), fn(f))); } else L.push(mk('dep', rtTdTime(f.departureTime), String(f.from || '').trim(), fn(f))); });
        const lf = fl[fl.length - 1]; L.push(mk('land', rtTdTime(lf.arrivalTime), String(lf.to || '').trim(), '', { dayTag: rtArrTag(lf) }));
        return L;
      };
      const LK = (L) => L.map((x) => (RT_TD_SRC.includes(x.type) ? { ...x, lk: 1 } : x));
      if (out) { const f = flightSteps(); const a = f.findIndex((x) => x.type === 'apt'); f.splice(a + 1, 0, mk('bag')); return LK([mk('home', '', home), mk('chk'), mk('park', '', fl.length ? `Parkhaus ${String(fl[0].from || '').trim()}` : ''), ...f, carStep(), mk('dmg'), hotelStep('hotel')]); }
      const f = flightSteps(); const a = f.findIndex((x) => x.type === 'apt'); f.splice(a + 1, 0, mk('bag')); return LK([hotelStep('hotel'), mk('fuel'), carStep(), ...f, mk('park', '', fl.length ? `Parkhaus ${String(fl[fl.length - 1].to || '').trim()}` : ''), mk('home', '', home)]);
    };

    // ===== v127: Einträge per Ziehen sortieren (Maus: Taste halten und ziehen, Touch: kurz halten, dann ziehen; Tastatur: Alt + Pfeil) =====
    function rtScrollParent(el) { for (let a = el && el.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowY; if ((o === 'auto' || o === 'scroll') && a.scrollHeight > a.clientHeight + 2) return a; } return window; }
    /* v215: Tagesfarben (Liste, Überschriften und Kartenpunkte der Aktionen) */
    const RT_DAY_COLS = ['#7C3AED', '#0D9488', '#EA580C', '#DB2777', '#4D7C0F', '#0891B2', '#B45309', '#4338CA'];
    const rtDayColor = (d) => RT_DAY_COLS[(Math.max(1, d | 0) - 1) % RT_DAY_COLS.length];
    function rtUseDragSort(n, onDrop, enabled) {
      const [st, setSt] = useState(null);
      const rows = useRef([]); const g = useRef(null); const sup = useRef(false); const cb = useRef(onDrop); cb.current = onDrop;
      const place = () => { const c = g.current; if (!c || !c.active) return; const el = rows.current[c.from]; if (!el) return; el.style.transform = ''; const top = el.getBoundingClientRect().top; el.style.transform = `translateY(${Math.round(c.cy - c.grab - top)}px)`; };
      const sOff = (c) => (c.sp === window ? window.scrollY : c.sp.scrollTop);
      const calcTo = () => { const c = g.current; const pageY = c.cy + sOff(c); const center = pageY - c.grab + c.h / 2; let to = 0; c.centers.forEach((m, k) => { if (k !== c.from && m < center) to++; }); return to; };
      const update = () => { const c = g.current; if (!c || !c.active) return; const to = calcTo(); if (to !== c.to) { c.to = to; setSt({ from: c.from, to }); } place(); };
      const end = (apply) => {
        const c = g.current; if (!c) return; window.removeEventListener('pointermove', c.mv); window.removeEventListener('pointerup', c.up); window.removeEventListener('pointercancel', c.cn); window.removeEventListener('touchmove', c.tm); clearTimeout(c.timer); cancelAnimationFrame(c.raf);
        document.documentElement.classList.remove('rt-drag-on'); const el = rows.current[c.from]; if (el) el.style.transform = '';
        const was = c.active; g.current = null; if (was) { sup.current = true; setSt(null); if (apply && c.to !== c.from) cb.current(c.from, c.to); }
      };
      const start = (i, e) => {
        if (!enabled || n < 2 || (e.pointerType === 'mouse' && e.button !== 0) || (() => { const b = e.target.closest && e.target.closest('a,input,select,textarea,button,label'); return b && !b.hasAttribute('data-dnd-ok'); })()) return;
        sup.current = false; if (g.current) end(false);
        const c = { from: i, to: i, sx: e.clientX, sy: e.clientY, cy: e.clientY, type: e.pointerType, active: false, centers: [], grab: 0, h: 0, raf: 0, timer: 0 };
        const activate = () => {
          const el = rows.current[i]; if (!el) return; c.active = true; c.sp = rtScrollParent(el); c.centers = rows.current.map((r) => { if (!r) return 0; const b = r.getBoundingClientRect(); return b.top + sOff(c) + b.height / 2; });
          const b = el.getBoundingClientRect(); c.grab = c.sy - b.top; c.h = b.height; document.documentElement.classList.add('rt-drag-on'); setSt({ from: i, to: i });
          try { if (navigator.vibrate) navigator.vibrate(12); } catch (x) {}
          const loop = () => { if (!g.current || !g.current.active) return; const y = c.cy; let T = 0, H = window.innerHeight; if (c.sp !== window) { const r = c.sp.getBoundingClientRect(); T = Math.max(0, r.top); H = Math.min(H, r.bottom); } let dy = 0; if (y < T + 70) dy = -Math.ceil((T + 70 - y) / 5); else if (y > H - 70) dy = Math.ceil((y - (H - 70)) / 5); if (dy) { if (c.sp === window) window.scrollBy(0, dy); else c.sp.scrollTop += dy; } update(); c.raf = requestAnimationFrame(loop); };
          c.raf = requestAnimationFrame(loop); update();
        };
        c.mv = (ev) => { if (ev.pointerId !== e.pointerId) return; c.cy = ev.clientY; if (!c.active) { const d = Math.hypot(ev.clientX - c.sx, ev.clientY - c.sy); if (c.type === 'mouse' || c.type === 'pen') { if (d > 5) activate(); } else if (d > 9) end(false); } else { ev.preventDefault(); update(); } };
        c.up = (ev) => { if (ev.pointerId === e.pointerId) end(true); };
        c.cn = (ev) => { if (ev.pointerId === e.pointerId) end(false); };
        c.tm = (ev) => { if (c.active && ev.cancelable) ev.preventDefault(); };
        window.addEventListener('pointermove', c.mv); window.addEventListener('pointerup', c.up); window.addEventListener('pointercancel', c.cn); window.addEventListener('touchmove', c.tm, { passive: false });
        if (c.type !== 'mouse' && c.type !== 'pen') c.timer = setTimeout(activate, 380);
        g.current = c;
      };
      useEffect(() => () => { if (g.current) end(false); }, []);
      React.useLayoutEffect(() => { place(); });
      const order = (() => { const idx = Array.from({ length: n }, (_, k) => k); if (!st) return idx; const rest = idx.filter((k) => k !== st.from); rest.splice(st.to, 0, st.from); return rest; })();
      return { order, can: !!enabled && n > 1, dragging: st ? st.from : null, setRef: (i) => (el) => { rows.current[i] = el; }, onPointerDown: start, wasDrag: () => { const v = sup.current; sup.current = false; return v; }, keyMove: (i, e) => { if (!enabled || !e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return; e.preventDefault(); const to = i + (e.key === 'ArrowUp' ? -1 : 1); if (to >= 0 && to < n) cb.current(i, to); } };
    }

    const rtTdGeoFail = {};
    function RtTravelSteps({ kind, trip, save }) {
      const out = kind === 'out'; const steps = rtTdSteps(trip, kind);
      const [edit, setEdit] = useState(null); const [openRow, setOpenRow] = useState(null);
      useEffect(() => { const f = window.__rtFocusRow; if (!f || f.stageId !== RT_TRAVEL_ID[kind]) return; window.__rtFocusRow = null; setOpenRow(f.row); setTimeout(() => { try { const el = document.querySelector(`[data-row-key="${f.row}"]`); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) {} }, 200); }, []);
      const types = Object.entries(RT_TD[kind]);
      const hasFl = (trip.flights || []).some((f) => rtFlightFilled(f) && (out ? /^hin/i.test(f.direction || '') : /^r(ü|ue)ck/i.test(f.direction || '')));
      const commit = (fn, toast, undo) => { const before = trip; save({ ...trip, travelDays: { ...(trip.travelDays || {}), [kind]: fn(steps) } }, toast); if (undo) rtUndo(undo, before); };
      const init = (mode) => commit(() => rtTdTemplate(trip, kind, mode), out ? 'Ablauf für die Anreise angelegt' : 'Ablauf für die Rückreise angelegt');
      const saveStep = (i, v) => { const o = { type: v.type || 'other', time: v.time, place: v.place, address: v.address, gps: v.gps, note: v.note, title: v.title }; const old = i == null ? null : steps[i]; if (old && old.lk) { o.lk = 1; const srcL = rtTdSrcFor(trip, kind, rtTdRaw(trip, kind).map((x) => ({ ...x, manual: false }))); const q = srcL && srcL[i]; o.manual = !!q && ((q.time && o.time !== q.time) || (q.place && o.place !== q.place)); } if (old && old.gpsAuto && old.gps === o.gps) o.gpsAuto = 1; { const hh = rtTdHotel(trip, kind); const link = (kind === 'out' ? (o.type === 'hotel' || o.type === 'arr') : o.type === 'hotel'); o.manual = !(link && hh && (o.place || '') === (hh.name || '') && (o.address || '') === (hh.address || '') && (o.gps || '') === (hh.gps || '')) && link; } commit((L) => i == null ? [...L, { id: `td-${Date.now().toString(36)}`, ...o }] : L.map((x, k) => (k === i ? { ...x, ...o } : x)), 'Gespeichert'); setEdit(null); };
      const delStep = (i) => { commit((L) => L.filter((_, k) => k !== i), '', `Schritt „${rtTdLabel(kind, steps[i] || {})}“ gelöscht`); setEdit(null); setOpenRow(null); };
      const reorder = (from, to) => commit((L) => { const A = [...L]; const [m] = A.splice(from, 1); A.splice(to, 0, m); return A; }, 'Reihenfolge geändert');
      const dnd = rtUseDragSort(steps.length, reorder, !IS_READ_ONLY_COPY && edit === null);
      const latest = useRef(trip); latest.current = trip;
      const missing = rtTdStdMissing(kind, steps);
      const addStd = () => { const L = rtTdAddStd(kind, rtTdRaw(trip, kind)); commit(() => L, 'Standardschritte ergänzt', 'Standardschritte ergänzt'); };
      const suggest = () => { const r = rtTdSuggest(kind, steps); if (!r.n) { window.rtNotice('Es gibt nichts zu ergänzen: Für Vorschläge braucht die App die Abflugzeit (bei der Rückreise) bzw. die Landezeit (bei der Anreise) und leere Zeitfelder.'); return; } commit(() => r.steps.map((x, k) => { const o = { ...rtTdRaw(trip, kind)[k] }; if (!o.time && x.time) o.time = x.time; return o; }), `${r.n} Uhrzeiten vorgeschlagen`, `${r.n} Uhrzeiten vorgeschlagen`); };
      /* v138: fehlende GPS-Punkte automatisch aus Ort/Adresse bestimmen (einmal je Eintrag, als „bitte prüfen“ markiert) */
      const gsig = steps.map((x) => `${x.id}|${x.gps ? 1 : 0}|${x.place}|${x.address}`).join(';');
      useEffect(() => {
        if (IS_READ_ONLY_COPY || edit !== null || !navigator.onLine) return;
        const raw = rtTdRaw(trip, kind); const k = steps.findIndex((x, i) => !String(x.gps || '').trim() && (String(x.address || '').trim() || String(x.place || '').trim()) && !rtTdGeoFail[`${x.id}|${x.place}|${x.address}`] && !(raw[i] || {}).gps);
        if (k < 0) return; let dead = false; const x = steps[k]; const key = `${x.id}|${x.place}|${x.address}`;
        let q = String(x.address || '').trim() || String(x.place || '').trim(); const m = q.match(/^([A-Z]{3})\s*\((.+)\)/); if (m) q = `Flughafen ${m[2]} ${m[1]}`; else if (/^(Parkhaus|Zuhause|Hotel|Mietwagen|Rückgabe)$/i.test(q)) q = '';
        if (!q) { rtTdGeoFail[key] = 1; return; }
        const t = setTimeout(async () => { try { const g = await sfGeocode(q); if (dead) return; if (!g) { rtTdGeoFail[key] = 1; return; } const now = latest.current; const L = rtTdRaw(now, kind); const j = L.findIndex((y) => y.id === x.id); if (j < 0 || String(L[j].gps || '').trim()) return; save({ ...now, travelDays: { ...(now.travelDays || {}), [kind]: L.map((y, n) => (n === j ? { ...y, gps: `${g[0].toFixed(5)}, ${g[1].toFixed(5)}`, gpsAuto: 1 } : y)) } }, ''); } catch (e) { rtTdGeoFail[key] = 1; } }, 1300);
        return () => { dead = true; clearTimeout(t); };
      }, [gsig, edit]);
      const form = (i) => { const st = i == null ? { type: 'other' } : steps[i]; return (
        <SpForm title={i == null ? 'Schritt hinzufügen' : 'Schritt bearbeiten'} onSave={(v) => saveStep(i, v)} onCancel={() => setEdit(null)} onDelete={i == null ? null : () => delStep(i)}>
          <SpF label="Schritt" name="type" value={st.type} opts={types} wide />
          <SpF label="Uhrzeit" name="time" type="time" value={st.time} />
          <SpF label="Ort" name="place" value={st.place} place="addr" ph={out ? 'z. B. Flughafen München' : 'z. B. Flughafen Frankfurt'} wide />
          <SpF label="Adresse (für die Navigation)" name="address" value={st.address} place="addr" wide />
          <SpF label="GPS" name="gps" value={st.gps} ph="GPS-Koordinaten (z. B. 48.35, 11.79)" wide />
          <div className="sp3-f wide"><button type="button" data-travel-map className="sp3-btn" onClick={async (e) => {
            const f = e.currentTarget.closest('form'); if (!f) return; const gi = f.querySelector('[name=gps]'), ai = f.querySelector('[name=address]'), pi = f.querySelector('[name=place]');
            if (!window.RtOrt) { window.rtNotice('Die Kartenwahl konnte nicht geladen werden. Bitte die Seite neu laden.'); return; }
            let center = null; try { const l = JSON.parse(localStorage.getItem('rt_place_last_v1') || 'null'); if (Array.isArray(l)) center = l; } catch (x) {}
            const res = await window.RtOrt.pick({ mode: 'addr', title: 'Punkt auf der Karte wählen', allowUnnamed: true, gps: parseGps(gi.value || ''), center, value: (ai.value || pi.value || '').trim() });
            if (!res || !res.gps) return; gi.value = `${res.gps[0].toFixed(5)}, ${res.gps[1].toFixed(5)}`; if (!ai.value.trim() && res.value) ai.value = res.value; if (!pi.value.trim() && res.name) pi.value = res.name;
            try { localStorage.setItem('rt_place_last_v1', JSON.stringify(res.gps)); } catch (x) {}
          }}>Punkt auf der Karte wählen</button></div>
          <SpF label="Bezeichnung (optional)" name="title" value={st.title || ''} ph="eigener Titel" wide />
          <SpF label="Notiz" name="note" value={st.note} rows={2} ph="z. B. Flugnummer, Terminal, Parkhaus-Ebene" wide />
        </SpForm>); };
      return (
        <section data-travel-day={kind} aria-label={out ? 'Ablauf Anreise' : 'Ablauf Rückreise'} className="sp3-card list">
          {!steps.length && edit !== 'tr:new' && <div className="sp3-empty" data-travel-empty>
            <p>Noch kein Ablauf. Trage die einzelnen Schritte {out ? 'ab Haustür' : 'ab dem Hotel'} ein: Uhrzeit, Ort, Koordinaten für die Navigation und Notiz.</p>
            <div className="sp3-acts v18-edit-only" style={{ marginTop: 8 }}>
              <button type="button" data-travel-init="fly" className={`sp3-btn${hasFl ? ' pri' : ''}`} onClick={() => init('fly')}>Mit Flug{hasFl ? ' (Flugdaten übernehmen)' : ''}</button>
              <button type="button" data-travel-init="car" className="sp3-btn" onClick={() => init('car')}>Nur mit dem Auto</button>
            </div>
          </div>}
          {dnd.order.map((i, pos) => { const st = steps[i]; const nav = rtTdNav(st); const open = openRow === 'tr:' + i && dnd.dragging == null; return edit === 'tr:' + i ? <div key={st.id || i} className="sp3-in">{form(i)}</div> : (
            <div key={st.id || i} ref={dnd.setRef(i)} className={`sp3-row${open ? ' open' : ''}${steps.length > 1 && !IS_READ_ONLY_COPY && edit === null ? ' rt-sortable' : ''}${dnd.dragging === i ? ' rt-dragging' : ''}`} data-sp-row data-travel-step data-row-key={'tr:' + i} data-step-id={st.id}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} onPointerDown={(e) => dnd.onPointerDown(i, e)} onContextMenu={(e) => { if (dnd.dragging != null) e.preventDefault(); }}>
                <button type="button" data-readonly-allow data-dnd-ok className="sp3-rowbtn" style={{ flex: 1, minWidth: 0 }} aria-expanded={open} onKeyDown={(e) => dnd.keyMove(i, e)} onClick={() => { if (dnd.wasDrag()) return; setOpenRow(open ? null : 'tr:' + i); }}>
                  {steps.length > 1 && !IS_READ_ONLY_COPY && edit === null && <span className="rt-grip" data-rt-grip aria-hidden="true" title="Gedrückt halten und ziehen zum Sortieren" />}<span className="sp3-lead">{pos + 1}</span>
                  <span className="sp3-grow"><span className="sp3-rt">{rtTdLabel(kind, st)}</span><span className="sp3-mute">{[st.time ? `${st.time} Uhr${rtStepDay(st, i, steps, trip, out) ? ` (${rtStepDay(st, i, steps, trip, out)})` : ''}` : '', st.place].filter(Boolean).join(' · ') || 'Zeit und Ort noch offen'}</span></span>
                  <span className="sp3-chev" aria-hidden="true">›</span>
                </button>
                {nav && <a href={nav} target="_blank" rel="noopener noreferrer" data-travel-nav aria-label={`Navigation: ${rtTdLabel(kind, st)}`} className="sp3-btn sm" style={{ flexShrink: 0, marginRight: 10 }}>Navigation</a>}
              </div>
              {open && <div className="sp3-rowbody">
                {st.note && <p className="sp3-note">{st.note}</p>}
                {st.address && <p className="sp3-mute">{st.address}</p>}
                {st.gps && <p className="sp3-mute">GPS: {st.gps}{st.gpsAuto ? <span data-gps-auto style={{ color: '#9a5b00', fontWeight: 700 }}> · automatisch ermittelt, bitte prüfen</span> : null}</p>}
                {st.fromBooking && <p className="sp3-mute" data-linked-booking>Zeit und Ort kommen aus „Buchen“ und aktualisieren sich bei Änderungen.</p>}
                {st.lk && st.manual && <p className="sp3-mute" data-manual-note>Von Hand geändert, wird nicht mehr aus „Buchen“ aktualisiert. <button type="button" className="sp3-btn sm v18-edit-only" data-relink onClick={() => commit((L) => L.map((y, k) => (k === i ? { ...y, manual: false } : y)), 'Wieder mit „Buchen“ verknüpft')}>Wieder verknüpfen</button></p>}
                <div className="sp3-acts">
                  <button type="button" className="sp3-btn sm v18-edit-only" data-travel-edit onClick={() => setEdit('tr:' + i)}>Bearbeiten</button>
                  <button type="button" className="sp3-btn sm del v18-edit-only" onClick={() => delStep(i)}>Löschen</button>
                </div>
              </div>}
            </div>); })}
          {edit === 'tr:new' ? <div className="sp3-in">{form(null)}</div> : steps.length > 0 && <div className="sp3-addrow v18-edit-only"><button type="button" data-travel-add className="sp3-btn" onClick={() => setEdit('tr:new')}>+ Schritt</button>{steps.length > 1 && <span className="sp3-mute" data-travel-dnd-hint style={{ marginLeft: 10 }}>Zum Sortieren einen Schritt gedrückt halten und ziehen.</span>}{missing.length > 0 && <button type="button" data-travel-std className="sp3-btn" style={{ marginLeft: 8 }} onClick={addStd}>Standardschritte ergänzen ({missing.map((t) => RT_TD[kind][t]).join(', ')})</button>}{steps.length > 2 && <button type="button" data-travel-suggest className="sp3-btn" style={{ marginLeft: 8 }} onClick={suggest}>Uhrzeiten vorschlagen</button>}</div>}
        </section>
      );
    }

    function RtTravelStage({ kind, trip, open, onOpen, onBack, save }) {
      const out = kind === 'out'; const stages = trip.stages || []; const steps = rtTdSteps(trip, kind); const meta = trip.meta || {};
      const iso = out ? meta.startDate : meta.endDate; const day = /^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? fmtDayShort(iso) : '';
      const title = out ? 'Anreise' : 'Rückreise'; const sub = out ? 'Von zu Hause bis zum Hotel' : 'Vom Hotel bis nach Hause';
      const withNav = steps.filter((x) => rtTdNav(x)).length; const timed = steps.filter((x) => x.time).length;
      const id = RT_TRAVEL_ID[kind]; const near = out ? stages[0] : stages[stages.length - 1];
      if (!open) return (
        <div id={`stage-card-${id}`} data-stage-row2={id} data-travel-row={kind} className="rt2-row">
          <span className="rt2-rail" aria-hidden="true"><span className="rt2-badge">{out ? '✈' : '⌂'}</span></span>
          <div className="rt2-body">
            <button type="button" data-readonly-allow data-stage-open onClick={() => onOpen(id)} className="rt2-open" aria-label={`${title} öffnen`}>
              <span className="rt2-l"><span className="rt2-top"><span className="rt2-name">{title}</span><span className="rt2-date">{day}{(out ? rtLockInfo(trip).out : rtLockInfo(trip).back) ? ' 🔒' : ''}</span></span>
              <span className="rt2-sub"><span className="rt2-chips">
                <span className="rt2-chip">{sub}</span>
                {steps.length ? <span className="rt2-chip ok">{steps.length} {steps.length === 1 ? 'Schritt' : 'Schritte'}{withNav ? ` · ${withNav} mit Navigation` : ''}</span> : <span className="rt2-chip miss" data-miss="1">Ablauf fehlt</span>}
              </span></span></span>
            </button>
          </div>
        </div>);
      const prev = out ? null : near, next = out ? near : null;
      const go = (s) => { if (s) { onOpen(s.id); try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) {} } };
      const sw = spSwipe(() => go(prev), () => go(next));
      return (
        <div data-sp3-page data-travel-page={kind} id={`stage-card-${id}`} className="sp3" {...sw}>
          <header data-stage-pagebar className="sp3-head no-print">
            <div className="sp3-top">
              <button type="button" data-readonly-allow data-stage-back onClick={onBack} className="sp3-back"><span aria-hidden="true">‹</span> Alle Etappen</button>
              <div className="sp3-navb">
                <button type="button" data-readonly-allow data-stage-prev disabled={!prev} onClick={() => go(prev)} aria-label="Vorige Etappe" className="sp3-round">‹</button>
                <button type="button" data-readonly-allow data-stage-next disabled={!next} onClick={() => go(next)} aria-label="Nächste Etappe" className="sp3-round">›</button>
              </div>
            </div>
            <div className="sp3-title">
              <span className="sp3-num" aria-hidden="true">{out ? '✈' : '⌂'}</span>
              <div className="sp3-tt"><h1>{title}</h1><span className="sp3-sub">{[day, sub].filter(Boolean).join(' · ')}{steps.length ? ` · ${timed} von ${steps.length} mit Uhrzeit` : ''}</span></div>
            </div>
          </header>
          <div className="sp3-body">{near && <HomeLegCard kind={kind} trip={trip} stage={near} onSave={save} />}<RtTravelSteps kind={kind} trip={trip} save={save} /></div>
        </div>);
    }

    function RtStagePage({ trip, stage, idx, tab, setTab, onBack, onOpen, save, onDelete, onUp, onDown, assist, wayTools, legs, onLeg }) {
      const stages = trip.stages || []; const n = stages.length;
      const isRet = rtIsRet(stages, idx);
      const rt = stage.routeToHotel || {}, h = stage.hotel || null; const acts = stage.localAttractions || []; const stops = rt.stopsOnWay || [];
      const nights = Math.max(0, parseInt(stage.nights, 10) || 0);
      const tabNow = isRet ? 'way' : (tab === 'hotel' || tab === 'do' ? tab : 'way');
      const [edit, setEdit] = useState(null); // 'basics' | 'route' | 'hotel' | 'stop:<i>' | 'stop:new' | 'act:<i>' | 'act:new'
      const [openRow, setOpenRow] = useState(null);
      const [day, setDay] = useState(0);
      const keepEdit = useRef(false);
      useEffect(() => { const q = window.__rtEdit; const mine = q && q.stageId === stage.id ? q.edit : null; if (mine) { window.__rtEdit = null; keepEdit.current = true; } setEdit(mine); setOpenRow(null); setDay(0); }, [stage.id]);
      useEffect(() => { if (keepEdit.current) { keepEdit.current = false; return; } setEdit(null); setOpenRow(null); }, [tabNow]);
      useEffect(() => { window.__rtEditStage = stage.id; return () => { if (window.__rtEditStage === stage.id) window.__rtEditStage = null; }; }, [stage.id]);
      const [selRow, setSelRow] = useState(null);
      const [mapOn, setMapOn] = useState(() => document.documentElement.classList.contains('rt-showmap')); useEffect(() => () => { document.documentElement.classList.remove('rt-showmap'); }, []);
      const [pre, setPre] = useState(null); const editRef = useRef(null); editRef.current = edit;
      useEffect(() => { if (edit !== 'act:new' && edit !== 'stop:new') { setPre(null); window.dispatchEvent(new CustomEvent('rt-map-pickclear')); } }, [edit]);
      useEffect(() => {
        const setIn = (nm, v, force) => { const f = document.querySelector(`[data-sp-form] [name="${nm}"]`); if (f && (force || !String(f.value || '').trim())) { f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); f.dispatchEvent(new Event('change', { bubbles: true })); } };
        const onPick = async (ev) => {
          const d = ev.detail || {}; if (d.stageId !== stage.id) return; const gps = `${d.lat.toFixed(5)}, ${d.lon.toFixed(5)}`; const ed = editRef.current;
          if (ed && /^(act|stop):\d+$/.test(ed)) { setIn('gps', gps, true); return; }
          const kind = d.kind === 'stop' ? 'stop' : 'act'; setPre({ gps }); setEdit(kind + ':new');
          setTimeout(() => { try { const b = document.querySelector('.sp3-in'); if (b) b.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) {} }, 250);
          try { const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 6000); const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&accept-language=de&lat=${d.lat}&lon=${d.lon}`, { signal: ctl.signal }); clearTimeout(tm); const j = await r.json(); const a = (j && j.address) || {}; const nm = (j && j.name) || a.tourism || a.amenity || a.attraction || a.leisure || a.road || ''; const ad = j && j.display_name ? String(j.display_name).split(',').slice(0, 4).join(',').trim() : ''; setIn('name', nm); setIn('address', ad); } catch (x) {}
        };
        const onMove = (ev) => { const d = ev.detail || {}; if (d.stageId !== stage.id) return; const m = /^(act|stop):(\d+)$/.exec(d.row || ''); if (!m) return; const i = +m[2], gps = `${d.lat.toFixed(5)}, ${d.lon.toFixed(5)}`;
          put((s) => m[1] === 'act' ? { localAttractions: (s.localAttractions || []).map((a, k) => (k === i ? { ...a, gps } : a)) } : { routeToHotel: { ...(s.routeToHotel || {}), stopsOnWay: ((s.routeToHotel || {}).stopsOnWay || []).map((a, k) => (k === i ? { ...a, gps } : a)) } }, 'Position gespeichert'); };
        window.addEventListener('rt-map-pick', onPick); window.addEventListener('rt-map-move', onMove); return () => { window.removeEventListener('rt-map-pick', onPick); window.removeEventListener('rt-map-move', onMove); };
      }, [stage.id, trip]);
      const pickRow = (key, e) => { if (e && e.target && e.target.closest && e.target.closest('button,a,input,select,textarea,label,[data-rt-grip]')) return; const nx = selRow === key ? null : key; setSelRow(nx); window.dispatchEvent(new CustomEvent('rt-map-focus', { detail: { stageId: stage.id, row: nx } })); };
      useEffect(() => { setSelRow(null); window.dispatchEvent(new CustomEvent('rt-map-focus', { detail: { stageId: stage.id, row: null } })); }, [tabNow, day, stage.id]);
      useEffect(() => () => { window.dispatchEvent(new CustomEvent('rt-map-focus', { detail: { stageId: null, row: null } })); }, []);
      useEffect(() => { const f = window.__rtFocusRow; if (!f || f.stageId !== stage.id) return; window.__rtFocusRow = null; setOpenRow(f.row); setTimeout(() => { try { const el = document.querySelector(`[data-row-key="${f.row}"]`); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) {} }, 200); }, [stage.id, tabNow]);
      const hasHotel = !!(h && String(h.name || '').trim());
      const miss = !isRet && !hasHotel;
      const prev = idx > 0 ? stages[idx - 1] : { id: 'travel-out' }, next = idx < n - 1 ? stages[idx + 1] : { id: 'travel-back' };
      const go = (s) => { if (s) { onOpen(s.id); try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) {} } };
      const sw = spSwipe(() => go(prev), () => go(next));
      const put = (patch, toast, undoText) => { const before = trip; const st = stages.map((s) => (s.id === stage.id ? { ...s, ...patch(s) } : s)); save({ ...trip, stages: st }, toast); if (undoText) rtUndo(undoText, before); };
      const openAssist = (k) => { window.__rtAssist = { stageId: stage.id, step: k }; try { window.dispatchEvent(new CustomEvent('rt-assist', { detail: { stageId: stage.id, step: k } })); } catch (e) {} setTimeout(() => { const el = document.querySelector(`[data-sp3-page] [data-section-assist="${k}"]`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80); };

      // --- Grunddaten
      const saveBasics = (v) => {
        const nn = Math.max(0, parseInt(v.nights, 10) || 0); const city = v.toCity || stage.toCity; const from = idx === 0 ? (v.fromCity || stage.fromCity) : stage.fromCity;
        const changedCity = city !== stage.toCity, changedFrom = from !== stage.fromCity;
        let st = stages.map((s, i) => (i === idx ? { ...s, toCity: city, fromCity: from, nights: nn } : s));
        const stale = []; if (changedCity || changedFrom) stale.push(idx); if (changedCity) stale.push(idx + 1);
        const m0 = trip.meta || {}; let meta = m0;
        const sumN = (a) => a.reduce((x, s) => x + Math.max(0, parseInt(s.nights, 10) || 0), 0);
        if (/^\d{4}-\d{2}-\d{2}$/.test(m0.startDate || '') && /^\d{4}-\d{2}-\d{2}$/.test(m0.endDate || '')) { const oe = isoAdd(m0.startDate, sumN(stages)), ne = isoAdd(m0.startDate, sumN(st)); if (m0.endDate === oe && ne !== oe) meta = { ...m0, endDate: ne }; }
        st = rtRechain(st, meta, idx === 0 ? from : (stages[0] || {}).fromCity, stale);
        if (rtGuardFix(st, meta)) return;
        const dm = (x) => `${x.slice(8, 10)}.${x.slice(5, 7)}.${x.slice(0, 4)}`;
        save({ ...trip, meta, stages: st }, meta !== m0 ? `Gespeichert. Reiseende jetzt ${dm(meta.endDate)}.` : (stale.length ? 'Gespeichert. Strecke bitte neu ermitteln.' : 'Gespeichert'));
        rtUndo('Grunddaten geändert', trip); setEdit(null);
      };
      // --- Strecke
      const saveRoute = (v) => { put((s) => ({ routeToHotel: { ...(s.routeToHotel || {}), distanceKm: v.distanceKm, duration: v.duration, routeDescription: v.routeDescription } }), 'Strecke gespeichert'); setEdit(null); };
      // --- Stopps
      const saveStop = (i, v) => { put((s) => { const L = [...((s.routeToHotel || {}).stopsOnWay || [])]; const o = { ...(i == null ? { id: `stop-${Date.now()}` } : L[i]), name: v.name, time: v.time, duration: v.duration, address: v.address, gps: v.gps, notes: v.notes, costEur: rtNum(v.costEur) }; if (i == null) L.push(o); else L[i] = o; return { routeToHotel: { ...(s.routeToHotel || {}), stopsOnWay: L } }; }, i == null ? `Stopp „${v.name}“ hinzugefügt` : 'Stopp gespeichert'); setEdit(null); };
      const delStop = (i) => { const nm = stops[i] && stops[i].name; put((s) => ({ routeToHotel: { ...(s.routeToHotel || {}), stopsOnWay: ((s.routeToHotel || {}).stopsOnWay || []).filter((_, k) => k !== i) } }), '', `Stopp „${nm || 'ohne Namen'}“ gelöscht`); setEdit(null); setOpenRow(null); };
      const reorderStop = (from, to) => { put((s) => { const L = [...((s.routeToHotel || {}).stopsOnWay || [])]; const [m] = L.splice(from, 1); L.splice(to, 0, m); return { routeToHotel: { ...(s.routeToHotel || {}), stopsOnWay: L } }; }, 'Reihenfolge geändert'); };
      const dndStops = rtUseDragSort(stops.length, reorderStop, !IS_READ_ONLY_COPY && edit === null);
      const moveStop_unused = (i, d) => { const j = i + d; if (j < 0 || j >= stops.length) return; put((s) => { const L = [...((s.routeToHotel || {}).stopsOnWay || [])]; const t = L[i]; L[i] = L[j]; L[j] = t; return { routeToHotel: { ...(s.routeToHotel || {}), stopsOnWay: L } }; }, 'Reihenfolge geändert'); setOpenRow('stop:' + j); };
      // --- Hotel
      const rtHotelExtra = (v) => { const o = {}; ['bookingCode', 'bookingLink', 'hotelLink', 'rating', 'creditCard', 'chargeAnnounced', 'cardCharged', 'parkingGarageName', 'parkingGarageAddress', 'parkingGarageGps'].forEach((k) => { if (v[k] !== undefined) o[k] = v[k]; }); ['priceOldEur', 'priceUsd'].forEach((k) => { if (v[k] !== undefined) o[k] = v[k] === '' ? '' : rtNum(v[k]); }); return o; };
      const hotelBase = () => ({ name: '', rating: '', address: '', gps: '', checkIn: '', checkOut: '', breakfast: '', parking: '', cancelUntil: '', priceOldEur: '', priceNewEur: '', priceUsd: '', prepaid: '', creditCard: '', paidBy: '', splitAmong: [], parkingGarageName: '', parkingGarageAddress: '', parkingGarageGps: '', remarks: '', chargeAnnounced: '', cardCharged: '' });
      const saveHotel = (v) => { put((s) => ({ hotel: { ...hotelBase(), ...(s.hotel || {}), name: v.name, address: v.address, gps: v.gps, checkIn: v.checkIn, checkOut: v.checkOut, priceNewEur: v.priceNewEur === '' ? '' : rtNum(v.priceNewEur), cancelUntil: v.cancelMode === 'flex' ? 'Flexibel' : v.cancelUntil, rooms: v.rooms || '', roomPlan: v.roomPlan || '', remarks: v.remarks, ...['breakfast', 'parking', 'prepaid'].reduce((o, k) => { const orig = (s.hotel || {})[k]; o[k] = v[k] === 'ja' ? (isPositiveValue(orig) ? orig : 'ja') : (orig && !isPositiveValue(orig) ? orig : 'nein'); return o; }, {}), ...rtHotelExtra(v) } }), `Hotel „${v.name || 'ohne Namen'}“ gespeichert`); setEdit(null); };
      const toggleHotel = (k) => put((s) => ({ hotel: { ...(s.hotel || {}), [k]: isPositiveValue((s.hotel || {})[k]) ? 'nein' : 'ja' } }), '');
      const delHotel = () => { const nm = h && h.name; put(() => ({ hotel: null }), '', `Hotel „${nm || 'ohne Namen'}“ entfernt`); setEdit(null); };
      // --- Aktionen
      const nightsC = Math.max(1, nights);
      const actsD = acts.map((a, i) => ({ a, i, d: Math.min(nightsC, Math.max(1, a.day ? parseInt(a.day, 10) || 1 : (i % nightsC) + 1)) }));
      /* v211: Aktionen nach Tag sortieren (innerhalb eines Tages erst mit Uhrzeit, dann ohne, jeweils in der bisherigen Reihenfolge) */
      const actMin = (a) => { const m = /^(\d{1,2}):(\d{2})/.exec(String((a && a.time) || '')); return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : 99999; };
      const actsSorted = nightsC >= 2 ? [...actsD].sort((x, y) => x.d - y.d || x.i - y.i) : actsD;
      const shownActs = nightsC >= 2 && day > 0 ? actsSorted.filter((x) => x.d === day) : actsSorted;
      const showDayHeads = nightsC >= 2 && day === 0;
      /* v215: Aktionen per Ziehen sortieren, auch über die Tage hinweg (Alle Tage); Farbe je Tag */
      const reorderActs = (from, to) => {
        const flat = shownActs; if (!flat[from] || from === to) return;
        let tgt = flat[from].d;
        if (showDayHeads) { const y = window.__rtActY; const hs = [...document.querySelectorAll('[data-sp3-page] [data-day-head]')]; if (y != null && hs.length) { tgt = parseInt(hs[0].getAttribute('data-day-head'), 10) || 1; hs.forEach((h) => { if (h.getBoundingClientRect().top <= y) tgt = parseInt(h.getAttribute('data-day-head'), 10) || tgt; }); } }
        const nf = flat.map((x) => x.i); const [m] = nf.splice(from, 1); nf.splice(to, 0, m);
        const slots = flat.map((x) => x.i).sort((x, y) => x - y);
        put((s0) => { const L = [...(s0.localAttractions || [])]; const src = L.map((x) => x); nf.forEach((oi, k) => { L[slots[k]] = oi === m && showDayHeads ? { ...src[oi], day: String(tgt) } : src[oi]; }); return { localAttractions: L }; }, tgt !== flat[from].d ? `In Tag ${tgt} verschoben` : 'Reihenfolge geändert');
      };
      const dndA = rtUseDragSort(shownActs.length, reorderActs, !IS_READ_ONLY_COPY && edit === null);
      useEffect(() => { if (dndA.dragging == null) return; const f = (e) => { window.__rtActY = e.clientY; }; window.addEventListener('pointermove', f); return () => window.removeEventListener('pointermove', f); }, [dndA.dragging]);
      const actDays = []; if (showDayHeads) { let c0 = 0; for (let d0 = 1; d0 <= nightsC; d0++) { actDays.push({ d: d0, start: c0 }); c0 += actsSorted.filter((x) => x.d === d0).length; } }
      const saveAct = (i, v) => { put((s) => { const L = [...(s.localAttractions || [])]; const o = { ...(i == null ? { id: `loc-${Date.now()}-${Math.floor(Math.random() * 1000)}` } : L[i]), name: v.name, category: v.category, day: v.day || '', time: v.time, priceEur: rtNum(v.priceEur), booked: v.booked, duration: v.duration || '', prio: v.prio || '', resBy: v.resBy || '', address: v.address, gps: v.gps, notes: v.notes }; if (i == null) L.push(o); else L[i] = o; return { localAttractions: L }; }, i == null ? `„${v.name}“ hinzugefügt` : 'Aktion gespeichert'); setEdit(null); };
      const delAct = (i) => { const nm = acts[i] && acts[i].name; put((s) => ({ localAttractions: (s.localAttractions || []).filter((_, k) => k !== i) }), '', `„${nm || 'Aktion'}“ gelöscht`); setEdit(null); setOpenRow(null); };

      const tabs = [['way', isRet ? 'Rückreise' : 'Weg', rtRealStops(stage).length ? String(rtRealStops(stage).length) : '']].concat(isRet ? [] : [['hotel', 'Hotel', hasHotel ? '' : '!'], ['do', 'Vor Ort', acts.length ? String(acts.length) : '']]);
      const km = rtDist(rtKmVal(rt.distanceKm), rtStageMiles(stage)) || spShort(rt.distanceKm), du = spShort(rt.duration);

      const stopForm = (i) => { const s = i == null ? { ...(pre || {}) } : stops[i]; return (
        <SpForm title={i == null ? 'Stopp hinzufügen' : 'Stopp bearbeiten'} onSave={(v) => { if (!v.name) return; saveStop(i, v); }} onCancel={() => setEdit(null)} onDelete={i == null ? null : () => delStop(i)}>
          <SpF label="Name" name="name" value={s.name} wide />
          <SpF label="Adresse" name="address" value={s.address} place="addr" wide />
          <SpF label="GPS" name="gps" value={s.gps} ph="GPS-Koordinaten (z. B. 47.27, 11.40)" />
          <SpF label="Zeitpunkt" name="time" value={s.time} ph="z. B. nach 85 km oder 11:30 Uhr" />
          <SpF label="Dauer" name="duration" value={s.duration} ph="z. B. ca. 1 Std." />
          <SpF label="Kosten €" name="costEur" value={s.costEur || ''} type="number" />
          <SpF label="Notiz" name="notes" value={s.notes} rows={3} wide />
        </SpForm>); };
      const actForm = (i) => { const a = i == null ? { day: day || '', ...(pre || {}) } : acts[i]; return (
        <SpForm title={i == null ? 'Aktion hinzufügen' : 'Aktion bearbeiten'} onSave={(v) => { if (!v.name) return; saveAct(i, v); }} onCancel={() => setEdit(null)} onDelete={i == null ? null : () => delAct(i)}>
          <SpF label="Name" name="name" value={a.name} wide />
          <SpF label="Kategorie" name="category" value={a.category} ph="z. B. Museum, Strand" />
          {nightsC >= 2 ? <SpF label="Tag" name="day" value={a.day || ''} opts={[['', 'automatisch']].concat(Array.from({ length: nightsC }, (_, k) => [String(k + 1), rtDayLbl(trip, stage, k + 1)]))} /> : <input type="hidden" name="day" value="" />}
          <SpF label="Uhrzeit" name="time" type="time" value={a.time} />
          <SpF label="Preis €" name="priceEur" value={a.priceEur || ''} type="number" />
          <SpF label="Gebucht" name="booked" value={a.booked} ph="z. B. ja, Vor Ort, Code" />
          <SpF label="Dauer" name="duration" value={a.duration || ''} ph="z. B. 2 Std. oder 90 Min." />
          <SpF label="Priorität" name="prio" value={a.prio || ''} opts={[['', 'nicht festgelegt'], ['must', 'Muss (unbedingt)'], ['can', 'Kann (entfällt zuerst)']]} />
          <SpF label="Reservierung nötig bis" name="resBy" type="date" value={a.resBy || ''} />
          <SpF label="Adresse" name="address" value={a.address} place="addr" wide />
          <SpF label="GPS" name="gps" value={a.gps} ph="GPS-Koordinaten (z. B. 47.27, 11.40)" />
          <SpF label="Notiz" name="notes" value={a.notes} rows={3} wide />
        </SpForm>); };

      return (
        <div data-sp3-page id={`stage-card-${stage.id}`} className="sp3" {...sw}>
          <header data-stage-pagebar className="sp3-head no-print">
            <div className="sp3-top">
              <button type="button" data-readonly-allow data-stage-back onClick={onBack} className="sp3-back"><span aria-hidden="true">‹</span> Alle Etappen</button>
              <div className="sp3-navb">
                <button type="button" data-readonly-allow data-stage-prev disabled={!prev} onClick={() => go(prev)} aria-label="Vorige Etappe" className="sp3-round">‹</button>
                <button type="button" data-readonly-allow data-stage-next disabled={!next} onClick={() => go(next)} aria-label="Nächste Etappe" className="sp3-round">›</button>
                <span className="v18-edit-only"><RtStageMenu label={`Etappe ${idx + 1}`} upOff={idx === 0} downOff={idx === n - 1} onUp={onUp} onDown={onDown} onDelete={onDelete} onBasics={() => setEdit('basics')} /></span>
              </div>
            </div>
            <div className="sp3-title">
              <span className={`sp3-num${miss ? ' miss' : ''}`} aria-label={`Etappe ${idx + 1} von ${n}`}>{idx + 1}</span>
              <div className="sp3-tt">
                <h1>{stage.fromCity || 'Start'} <span aria-hidden="true">→</span> {stage.toCity || `Ziel ${idx + 1}`}</h1>
                <span className="sp3-sub">{rtSpDate(stage.dateRange)}{isRet ? ' · Rückreise' : ` · ${nights} ${nights === 1 ? 'Nacht' : 'Nächte'}`} · Etappe {idx + 1} von {n}</span>
              </div>
              {edit !== 'basics' && <span className="v18-edit-only"><RtStageMenu label={`Etappe ${idx + 1}`} upOff={idx === 0} downOff={idx === n - 1} onUp={onUp} onDown={onDown} onDelete={onDelete} onBasics={() => setEdit('basics')} /></span>}
            </div>
            {edit === 'basics' && (
              <SpForm title="Grunddaten" onSave={saveBasics} onCancel={() => setEdit(null)}>
                {idx === 0 && <SpF label="Start" name="fromCity" value={stage.fromCity} place="city" wide />}
                <SpF label="Ziel" name="toCity" value={stage.toCity} place="city" wide />
                <SpF label="Nächte" name="nights" value={nights} type="number" />
                <p className="sp3-hint wide">Die Daten ergeben sich aus dem Reisebeginn und den Nächten der Etappen davor. Folgende Etappen rücken automatisch nach.</p>
              </SpForm>
            )}
            <button type="button" data-readonly-allow data-map-toggle className="sp3-maptog" aria-pressed={mapOn} onClick={() => { const on = !document.documentElement.classList.contains('rt-showmap'); document.documentElement.classList.toggle('rt-showmap', on); setMapOn(on); setTimeout(() => window.dispatchEvent(new Event('resize')), 60); }}>{mapOn ? 'Karte ausblenden' : 'Karte anzeigen'}</button>
            <div role="tablist" aria-label="Teil der Etappe" className="sp3-seg" style={{ gridTemplateColumns: `repeat(${tabs.length + ((legs || []).length)}, minmax(0, 1fr))` }}>
              {tabs.map(([k, l, c]) => <button key={k} type="button" role="tab" data-readonly-allow data-stage-tab={k} data-tabk={k} aria-selected={tabNow === k} onClick={() => setTab(k)}><svg className="sp3-ti" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{k === 'way' ? <path d="M5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7 17h6a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h4" /> : k === 'hotel' ? <path d="M3 19V7M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6M7 12.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" /> : <path d="M5 8h2l1.5-2h7L17 8h2a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" />}</svg>{l}{c === '!' ? <span className="sp3-dot" aria-label="fehlt noch" /> : c ? <span className="sp3-cnt">{c}</span> : null}</button>)}
              {(legs || []).map((g) => <button key={g.kind} type="button" role="link" data-readonly-allow data-leg-btn={g.kind} className="sp3-legb" onClick={() => onLeg && onLeg(g.kind)}>{g.kind === 'out' ? '✈ Anreise' : '⌂ Rückreise'} <span aria-hidden="true">›</span></button>)}
            </div>
          </header>

          {tabNow === 'way' && <div data-sp-tab="way" className="sp3-body">
            <section aria-label="Strecke" className="sp3-card">
              {edit === 'route' ? (
                <SpForm title="Strecke" onSave={saveRoute} onCancel={() => setEdit(null)}>
                  <SpF label="Entfernung" name="distanceKm" value={rt.distanceKm} ph="z. B. 159 km" />
                  <SpF label="Fahrzeit" name="duration" value={rt.duration} ph="z. B. 2,5 h" />
                  <SpF label="Beschreibung" name="routeDescription" value={rt.routeDescription} rows={3} wide />
                </SpForm>
              ) : <>
                <div className="sp3-line">
                  <span className="sp3-grow"><b className="sp3-big">{[km, du].filter(Boolean).join(' · ') || 'Strecke noch offen'}</b><span className="sp3-mute">{stage.fromCity} → {stage.toCity}{rtRealStops(stage).length ? ` · ${rtRealStops(stage).length} ${rtRealStops(stage).length === 1 ? 'Stopp' : 'Stopps'}` : ' · direkt'}</span></span>
                  <button type="button" data-sp-edit-route className="sp3-ico v18-edit-only" aria-label="Strecke bearbeiten" title="Strecke bearbeiten" onClick={() => setEdit('route')}>✎</button>
                </div>
                {rt.routeDescription && <SpMore text={rt.routeDescription} />}
              </>}
            </section>
            {wayTools}
            <h2 className="sp3-h">Stopps auf dem Weg</h2>
            <section aria-label="Stopps auf dem Weg" className="sp3-card list">
              {!stops.length && edit !== 'stop:new' && <p className="sp3-empty">Noch keine Stopps. Direktfahrt zum {isRet ? 'Ziel' : 'Hotel'}.</p>}
              {dndStops.order.map((i, pos) => { const s = stops[i]; return edit === 'stop:' + i ? <div key={s.id || i} className="sp3-in">{stopForm(i)}</div> : (
                <div key={s.id || i} ref={dndStops.setRef(i)} data-row-key={'stop:' + i} data-sp-row data-stop-row onClick={(e) => pickRow('stop:' + i, e)} aria-current={selRow === 'stop:' + i ? 'true' : undefined} className={`sp3-row sp3-srow${selRow === 'stop:' + i ? ' sel' : ''}${dndStops.can ? ' rt-sortable' : ''}${dndStops.can && dndStops.dragging === i ? ' rt-dragging' : ''}`}>
                  <div className="sp3-srow-in" data-dnd-ok onPointerDown={dndStops.can ? (e) => { if (e.target.closest('button,a')) return; dndStops.onPointerDown(i, e); } : undefined} onKeyDown={dndStops.can ? (e) => dndStops.keyMove(i, e) : undefined} onContextMenu={dndStops.can ? (e) => { if (dndStops.dragging != null) e.preventDefault(); } : undefined} tabIndex={dndStops.can ? 0 : undefined}>
                    {dndStops.can && <span className="rt-grip" data-rt-grip aria-hidden="true" title="Gedrückt halten und ziehen zum Sortieren" />}
                    <span className="sp3-lead">{pos + 1}</span>
                    <span className="sp3-grow"><span className="sp3-rt">{s.name || `Stopp ${i + 1}`}</span>{[rtMiText(s.time, rtStageMiles(stage)), s.duration, rtNum(s.costEur) > 0 ? formatEur(s.costEur) : ''].filter(Boolean).length > 0 && <span className="sp3-mute">{[rtMiText(s.time, rtStageMiles(stage)), s.duration, rtNum(s.costEur) > 0 ? formatEur(s.costEur) : ''].filter(Boolean).join(' · ')}</span>}{!String(s.time || '').trim() && <button type="button" className="sp3-miss v18-edit-only" data-stop-time-missing onClick={() => setEdit('stop:' + i)}>Zeitpunkt fehlt: antippen und eintragen</button>}{s.notes && <span className="sp3-mute sp3-clip">{s.notes}</span>}</span>
                    <SpMaps gps={s.gps} address={s.address} name={s.name} label="Karte" />
                    <button type="button" className="sp3-ico v18-edit-only" data-sp-edit aria-label="Stopp bearbeiten" title="Bearbeiten" onClick={() => setEdit('stop:' + i)}>✎</button>
                    <button type="button" className="sp3-ico del v18-edit-only" data-sp-del-row aria-label="Stopp löschen" title="Löschen" onClick={() => delStop(i)}>🗑</button>
                  </div>
                </div>); })}
              {edit === 'stop:new' ? <div className="sp3-in" key={pre ? pre.gps : 'n'}>{stopForm(null)}</div> : <div className="sp3-addrow sp3-chips v18-edit-only"><button type="button" data-sp-add-stop className="sp3-chipb pri" onClick={() => setEdit('stop:new')}>+ Stopp</button><button type="button" data-way-suggest className="sp3-chipb" onClick={() => window.dispatchEvent(new CustomEvent('rt-assist', { detail: { stageId: stage.id, step: 'way' } }))}>Ziele vorschlagen</button><button type="button" data-way-pickmap className="sp3-chipb" onClick={async () => {
                if (!window.RtOrt) { window.rtNotice('Die Kartenwahl konnte nicht geladen werden. Bitte die Seite neu laden.'); return; }
                let center = null; try { const l = JSON.parse(localStorage.getItem('rt_place_last_v1') || 'null'); if (Array.isArray(l)) center = l; } catch (x) {}
                const res = await window.RtOrt.pick({ mode: 'addr', title: 'Stopp auf der Karte wählen', allowUnnamed: true, center, value: '' });
                if (!res || !res.gps) return; try { localStorage.setItem('rt_place_last_v1', JSON.stringify(res.gps)); } catch (x) {}
                saveStop(null, { name: res.name || `Stopp ${stops.length + 1}`, address: res.value || '', gps: `${res.gps[0].toFixed(5)}, ${res.gps[1].toFixed(5)}`, time: '', duration: '', notes: '', costEur: 0 });
              }}>Auf Karte wählen</button></div>}
            </section>
            {assist('way')}
          </div>}

          {tabNow === 'hotel' && <div data-sp-tab="hotel" className="sp3-body">
            {edit === 'hotel' ? (
              <section aria-label="Hotel bearbeiten" className="sp3-card">
                <SpForm title={hasHotel ? 'Hotel bearbeiten' : 'Hotel eintragen'} onSave={saveHotel} onCancel={() => setEdit(null)} onDelete={h ? delHotel : null} delLabel="Hotel entfernen">
                  <SpF label="Name" name="name" value={h && h.name} wide />
                  <SpF label="Adresse" name="address" value={h && h.address} place="addr" wide />
                  <SpF label="GPS" name="gps" value={h && h.gps} ph="GPS-Koordinaten (z. B. 47.27, 11.40)" />
                  <SpF label="Preis € (gesamt)" name="priceNewEur" value={h && h.priceNewEur} type="number" />
                  <SpF label="Check-in" name="checkIn" type="time" suffix=" Uhr" value={h && h.checkIn} />
                  <SpF label="Check-out" name="checkOut" type="time" suffix=" Uhr" value={h && h.checkOut} />
                  <SpF label="Stornierung" name="cancelMode" value={h && /flexibel/i.test(h.cancelUntil || '') ? 'flex' : 'date'} opts={[['date', 'Mit Frist (Datum rechts)'], ['flex', 'Flexibel, jederzeit kostenlos']]} />
                  <SpF label="Kostenlos stornierbar bis" name="cancelUntil" type="date" value={h && h.cancelUntil} />
                  <SpF label="Frühstück" name="breakfast" value={isPositiveValue(h && h.breakfast) ? 'ja' : 'nein'} opts={[['ja', 'inklusive'], ['nein', 'nein']]} />
                  <SpF label="Parkplatz" name="parking" value={isPositiveValue(h && h.parking) ? 'ja' : 'nein'} opts={[['ja', 'vorhanden'], ['nein', 'nein']]} />
                  <SpF label="Vorab bezahlt" name="prepaid" value={isPositiveValue(h && h.prepaid) ? 'ja' : 'nein'} opts={[['ja', 'ja, schon bezahlt'], ['nein', 'nein, Zahlung vor Ort']]} />
                  <SpF label="Zimmer und Betten" name="rooms" value={h && h.rooms} ph="z. B. 2 Doppelzimmer, 1 Zustellbett" wide />
                  <SpF label="Wer schläft wo" name="roomPlan" value={h && h.roomPlan} ph="z. B. Zimmer 1: Anna und Ben, Zimmer 2: Chris und Dana" rows={2} wide />
                  <SpF label="Bemerkungen" name="remarks" value={h && h.remarks} rows={3} wide />
                  <details className="wide sp3-more" data-hotel-extra open={!!(h && (h.bookingCode || h.bookingLink || h.hotelLink || h.rating || h.priceOldEur || h.priceUsd || h.creditCard || h.chargeAnnounced || h.cardCharged || h.parkingGarageName))}>
                    <summary className="font-semibold text-sm py-2 cursor-pointer">Weitere Angaben: Buchung, Preise, Karte, Parkhaus</summary>
                    <div className="sp3-grid">
                      <SpF label="Buchungscode" name="bookingCode" value={h && h.bookingCode} />
                      <SpF label="Bewertung" name="rating" value={h && h.rating} />
                      <SpF label="Buchungslink" name="bookingLink" value={h && h.bookingLink} wide />
                      <SpF label="Hotel-Link" name="hotelLink" value={h && h.hotelLink} wide />
                      <SpF label="Preis ursprünglich €" name="priceOldEur" value={h && h.priceOldEur} type="number" />
                      <SpF label="Preis $" name="priceUsd" value={h && h.priceUsd} type="number" />
                      <SpF label="Kreditkarte" name="creditCard" value={h && h.creditCard} opts={[['', '— keine —']].concat((trip.creditCards || []).map((c) => [c.name, c.name + rtCard4(c)])).concat(h && h.creditCard && !(trip.creditCards || []).some((c) => c.name === h.creditCard) ? [[h.creditCard, h.creditCard]] : [])} />
                      <span />
                      <SpF label="Abbuchung angekündigt" name="chargeAnnounced" type="date" free value={h && h.chargeAnnounced} />
                      <SpF label="Abbuchung am (Karte)" name="cardCharged" type="date" free value={h && h.cardCharged} />
                      <SpF label="Parkhaus / Parkplatz" name="parkingGarageName" value={h && h.parkingGarageName} wide />
                      <SpF label="Parkhaus Adresse" name="parkingGarageAddress" value={h && h.parkingGarageAddress} place="addr" wide />
                      <SpF label="Parkhaus GPS" name="parkingGarageGps" value={h && h.parkingGarageGps} />
                    </div>
                  </details>
                  <p className="sp3-hint wide">Frühstück, Parkplatz und Vorab bezahlt kannst du hier setzen oder auf der Hotelkarte mit einem Tipp umschalten.</p>
                </SpForm>
              </section>
            ) : hasHotel ? (
              <section aria-label="Hotel" className="sp3-card">
                <div className="sp3-line top">
                  <span className="sp3-grow"><h2 className="sp3-h2">{h.name}</h2>{h.address && <span className="sp3-mute">{h.address}</span>}</span>
                  {(() => { const bk = rtBooked('hotel', h, trip); const chip = bk ? <span className="sp3-chip ok">gebucht</span> : <span className="sp3-chip miss">nicht gebucht</span>; return IS_READ_ONLY_COPY ? chip : <button type="button" data-hotel-booked aria-pressed={bk} title="Antippen zum Umschalten" onClick={() => put((s) => ({ hotel: { ...(s.hotel || {}), booked: bk ? 'nein' : 'ja' } }), bk ? 'Hotel als offen markiert' : 'Hotel als gebucht markiert')} className="bg-transparent border-0 p-0 cursor-pointer">{chip}</button>; })()}
                </div>
                <dl className="sp3-dl">
                  {(h.checkIn || h.checkOut) && <div><dt>Check-in / -out</dt><dd>{[h.checkIn, h.checkOut].filter(Boolean).join(' / ')}</dd></div>}
                  {rtNum(h.priceNewEur) > 0 && <div><dt>Preis</dt><dd>{formatEur(h.priceNewEur)}{h.priceUsd ? ` · $${h.priceUsd}` : ''}</dd></div>}
                  {h.cancelUntil && <div><dt>Storno bis</dt><dd>{(() => { const i = rtDeIso(h.cancelUntil); return i ? `${i.slice(8)}.${i.slice(5, 7)}.${i.slice(0, 4)}` : h.cancelUntil; })()}</dd></div>}
                  {h.rooms && <div data-hotel-rooms><dt>Zimmer</dt><dd>{h.rooms}</dd></div>}
                  {h.roomPlan && <div data-hotel-roomplan><dt>Wer schläft wo</dt><dd>{h.roomPlan}</dd></div>}
                  {h.creditCard && <div><dt>Karte</dt><dd><RtCardChip name={h.creditCard} cards={trip.creditCards} /></dd></div>}
                  {h.parkingGarageName && <div><dt>Parken</dt><dd>{h.parkingGarageName}</dd></div>}
                </dl>
                <RtPriceCheck key={stage.id} h={h} trip={trip} onSave={(o) => put((s) => ({ hotel: { ...(s.hotel || {}), ...o } }), 'Preisprüfung gespeichert')} />
                <div className="sp3-tog" role="group" aria-label="Leistungen">
                  {[['breakfast', 'Frühstück'], ['parking', 'Parkplatz'], ['prepaid', 'Vorab bezahlt']].map(([k, l]) => { const on = isPositiveValue(h[k]); return <button key={k} type="button" data-hotel-toggle={k} data-on={on ? '1' : '0'} aria-pressed={on} className={`v18-edit-only sp3-tgc ${on ? 'on' : 'off'}`} onClick={() => toggleHotel(k)}>{on ? '✓ ' : '✕ '}{l}</button>; })}
                </div>
                {h.remarks && <SpMore text={h.remarks} />}
                <div className="sp3-acts">
                  <SpMaps gps={h.gps} address={h.address} name={h.name} label="Navigation" />
                  {(() => { const g = parseGps(h.gps || ''), dd = asDates(stage), q = [h.name, String(h.address || '').split(',').pop().replace(/^\s*\d+\s*/, '').trim()].filter(Boolean).join(', '); const bk = `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(q)}${dd ? `&checkin=${dd.ci}&checkout=${dd.co}` : ''}&group_adults=${Math.max(1, (trip.participants || []).length || 2)}&no_rooms=1&lang=de${g ? `&dest_type=latlong&latitude=${g[0]}&longitude=${g[1]}` : ''}`; const gg = g ? `https://www.google.com/maps/search/${encodeURIComponent(h.name || '')}/@${g[0]},${g[1]},17z` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`; const L = [['Booking', bk], ['Google', gg]]; if (/^https?:/i.test(h.bookingLink || '')) L.push(['Buchung', h.bookingLink]); if (/^https?:/i.test(h.hotelLink || '')) L.push(['Website', h.hotelLink]); return L.map(([l, u]) => <a key={l} className="sp3-chipb" data-hotel-link={l} href={u} target="_blank" rel="noopener noreferrer">{l} ↗</a>); })()}
                  <button type="button" data-sp-edit-hotel className="sp3-chipb v18-edit-only" onClick={() => setEdit('hotel')}>✎ Bearbeiten</button>
                  <button type="button" data-hotel-suggest className="sp3-chipb v18-edit-only" onClick={() => window.dispatchEvent(new CustomEvent('rt-assist', { detail: { stageId: stage.id, step: 'hotel' } }))}>Andere Hotels suchen</button>
                </div>
              </section>
            ) : (
              <section aria-label="Hotel" className="sp3-card">
                <div className="sp3-line"><h2 className="sp3-h2 sp3-grow">Hotel</h2><span className="sp3-chip miss">fehlt noch</span></div>
                <p className="sp3-txt">Für {nights === 1 ? 'die Nacht' : `die ${nights} Nächte`} ab {rtSpDate(stage.dateRange).split(' – ')[0]} ist noch keine Unterkunft eingetragen.</p>
                <div className="sp3-acts v18-edit-only">
                  <button type="button" data-sp-hotel-find className="sp3-btn pri grow" onClick={() => openAssist('hotel')}>Hotels in der Nähe zeigen</button>
                  <button type="button" data-sp-edit-hotel className="sp3-btn soft" onClick={() => setEdit('hotel')}>Eintragen</button>
                </div>
              </section>
            )}
            {assist('hotel')}
          </div>}

          {tabNow === 'do' && <div data-sp-tab="do" className="sp3-body">
            {nightsC >= 2 && <div className="sp3-days" role="group" aria-label="Tag wählen">{[0].concat(Array.from({ length: nightsC }, (_, k) => k + 1)).map((d) => <button key={d} type="button" aria-pressed={day === d} onClick={() => setDay(d)}>{d === 0 ? 'Alle Tage' : rtDayLbl(trip, stage, d)}</button>)}</div>}
            <section aria-label="Aktionen vor Ort" className="sp3-card list">
              {!shownActs.length && edit !== 'act:new' && <p className="sp3-empty">{acts.length ? 'An diesem Tag ist nichts geplant.' : `Noch keine Aktionen in ${stage.toCity || 'diesem Ort'}.`}</p>}
              {Array.from({ length: shownActs.length + 1 }, (_, pos) => pos).map((pos) => { const hd = showDayHeads ? actDays.filter((g) => g.start === pos) : []; const fi = pos < shownActs.length ? dndA.order[pos] : -1; const it = fi >= 0 ? shownActs[fi] : null; const a = it && it.a, i = it && it.i, d = it && it.d; return <React.Fragment key={it ? (a.id || i) : 'end'}>{hd.map((g) => { const empty = !actsSorted.some((x) => x.d === g.d); return <h3 key={'h' + g.d} className="sp3-dayh" data-day-head={g.d}><i className="sp3-dayd" style={{ background: rtDayColor(g.d) }} />{rtDayLbl(trip, stage, g.d)}{empty && <span className="sp3-dayempty"> · noch nichts geplant, hierher ziehen</span>}</h3>; })}{it && (edit === 'act:' + i ? <div className="sp3-in">{actForm(i)}</div> : (
                <div ref={dndA.setRef(fi)} data-row-key={'act:' + i} data-sp-row data-act-row onClick={(e) => pickRow('act:' + i, e)} aria-current={selRow === 'act:' + i ? 'true' : undefined} className={'sp3-row sp3-srow' + (selRow === 'act:' + i ? ' sel' : '') + (dndA.can ? ' rt-sortable' : '') + (dndA.can && dndA.dragging === fi ? ' rt-dragging' : '')}>
                  <div className="sp3-srow-in" data-dnd-ok onPointerDown={dndA.can ? (e) => { if (e.target.closest('button,a')) return; dndA.onPointerDown(fi, e); } : undefined} onKeyDown={dndA.can ? (e) => dndA.keyMove(fi, e) : undefined} onContextMenu={dndA.can ? (e) => { if (dndA.dragging != null) e.preventDefault(); } : undefined} tabIndex={dndA.can ? 0 : undefined}>
                    {dndA.can && <span className="rt-grip" data-rt-grip aria-hidden="true" title="Gedrückt halten und ziehen zum Sortieren, auch in einen anderen Tag" />}
                    <span className="sp3-lead" style={nightsC >= 2 ? { background: rtDayColor(d), color: '#fff' } : undefined}>{/^\d{1,2}:\d{2}/.test(String(a.time || '')) ? String(a.time).slice(0, 5) : String(pos + 1)}</span>
                    <span className="sp3-grow"><span className="sp3-rt">{a.name || 'Aktion'}</span>{(()=>{ const sb = [nightsC >= 2 ? `Tag ${d}` : '', /^\d{1,2}:\d{2}/.test(String(a.time || '')) ? '' : a.time, a.category, a.booked, ...rtActTags(a), rtNum(a.priceEur) > 0 ? formatEur(a.priceEur) : ''].filter(Boolean).join(' · '); return sb ? <span className="sp3-mute">{sb}</span> : null; })()}{a.notes && <span className="sp3-mute sp3-clip">{a.notes}</span>}</span>
                    <SpMaps gps={a.gps} address={a.address} name={a.name} label="Karte" />
                    <button type="button" className="sp3-ico v18-edit-only" data-sp-edit aria-label="Aktion bearbeiten" title="Bearbeiten" onClick={() => setEdit('act:' + i)}>✎</button>
                    <button type="button" className="sp3-ico del v18-edit-only" data-sp-del-row aria-label="Aktion löschen" title="Löschen" onClick={() => delAct(i)}>🗑</button>
                  </div>
                </div>))}</React.Fragment>; })}
              {edit === 'act:new' ? <div className="sp3-in" key={pre ? pre.gps : 'n'}>{actForm(null)}</div> : <div className="sp3-addrow sp3-chips v18-edit-only"><button type="button" data-sp-add-act className="sp3-chipb pri" onClick={() => setEdit('act:new')}>+ Aktion</button><button type="button" data-do-suggest className="sp3-chipb" onClick={() => window.dispatchEvent(new CustomEvent('rt-assist', { detail: { stageId: stage.id, step: 'do' } }))}>Ideen vorschlagen</button></div>}
            </section>
            {assist('do')}
          </div>}
          <p className="sp3-swipe-hint" aria-hidden="true">Tipp: zur vorigen oder nächsten Etappe wischen</p>
        </div>
      );
    }
    function SpRow({ k, open, setOpen, lead, title, sub, children, dnd, i }) {
      const can = !!(dnd && dnd.can), isOpen = open && !(dnd && dnd.dragging != null);
      return (
        <div ref={dnd ? dnd.setRef(i) : undefined} data-row-key={k} className={`sp3-row${isOpen ? ' open' : ''}${can ? ' rt-sortable' : ''}${can && dnd.dragging === i ? ' rt-dragging' : ''}`} data-sp-row>
          <button type="button" data-readonly-allow data-dnd-ok className="sp3-rowbtn" aria-expanded={isOpen} onPointerDown={can ? (e) => dnd.onPointerDown(i, e) : undefined} onKeyDown={can ? (e) => dnd.keyMove(i, e) : undefined} onContextMenu={can ? (e) => { if (dnd.dragging != null) e.preventDefault(); } : undefined} onClick={() => { if (dnd && dnd.wasDrag()) return; setOpen(open ? null : k); }}>
            {can && <span className="rt-grip" data-rt-grip aria-hidden="true" title="Gedrückt halten und ziehen zum Sortieren" />}
            <span className="sp3-lead">{lead}</span>
            <span className="sp3-grow"><span className="sp3-rt">{title}</span>{sub && <span className="sp3-mute">{sub}</span>}</span>
            <span className="sp3-chev" aria-hidden="true">›</span>
          </button>
          {isOpen && <div className="sp3-rowbody">{children}</div>}
        </div>
      );
    }
    function SpMore({ text }) {
      const [o, setO] = useState(false); const long = String(text || '').length > 160;
      return <div className="sp3-more"><p className={o || !long ? '' : 'clamp'}>{text}</p>{long && <button type="button" data-readonly-allow className="sp3-link" onClick={() => setO(!o)}>{o ? 'weniger' : 'mehr lesen'}</button>}</div>;
    }

    