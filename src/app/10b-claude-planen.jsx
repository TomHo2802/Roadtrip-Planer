// ===== v213: „Mit Claude planen“ – Auftrag kopieren, Antwort von Claude einfügen, prüfen, übernehmen (ohne API, ohne Zusatzkosten) =====
    const RT_AI_REJ_KEY = 'rt_ai_rejected_v1';
    const rtAiRejGet = () => { try { const a = JSON.parse(localStorage.getItem(RT_AI_REJ_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
    const rtAiRejAdd = (name) => { try { const a = rtAiRejGet().filter((x) => x !== name); a.push(name); localStorage.setItem(RT_AI_REJ_KEY, JSON.stringify(a.slice(-60))); } catch (e) {} };
    const rtAiCopy = async (text) => {
      try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; } } catch (e) {}
      try { const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); document.body.removeChild(t); return !!ok; } catch (e) { return false; }
    };
    /* JSON aus einer Claude-Antwort lesen: Codeblock, nackt oder als Liste. Gibt das Objekt oder { error } zurück. */
    function rtAiJson(text) {
      let s = String(text || '').trim(); if (!s) return { error: 'Das Feld ist leer.' };
      const fence = /```(?:json)?\s*([\s\S]*?)```/i.exec(s); if (fence) s = fence[1].trim();
      const a = s.indexOf('{'), b = s.lastIndexOf('}'), c = s.indexOf('['), d = s.lastIndexOf(']');
      const tryParse = (x) => { for (const y of [x, x.replace(/[\u201C\u201D\u201E]/g, '"')]) { try { const o = JSON.parse(y); if (o && typeof o === 'object') return o; } catch (e) {} } return null; };
      let raw = tryParse(s);
      if (!raw && a >= 0 && b > a) raw = tryParse(s.slice(a, b + 1));
      if (!raw && c >= 0 && d > c) raw = tryParse(s.slice(c, d + 1));
      return raw || { error: 'Format nicht erkannt. Bitte die ganze Antwort von Claude kopieren (mit den geschweiften Klammern) oder Claude bitten, nur den JSON-Block zu senden.' };
    }
    /* Liest Ausflugs- und Stopp-Vorschläge. Gibt { items } oder { error } zurück. */
    function rtAiParse(text) {
      const raw = rtAiJson(text); if (raw.error) return raw;
      const arr = Array.isArray(raw) ? raw : (raw.vorschlaege || raw.vorschläge || raw.items || raw.ideen || []);
      if (!Array.isArray(arr) || !arr.length) return { error: 'Keine Vorschläge in der Antwort gefunden.' };
      const num = (v) => { const n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(',', '.')); return Number.isFinite(n) ? n : null; };
      const items = arr.map((x, i) => {
        const name = String((x && (x.name || x.titel)) || '').trim(); if (!name) return null;
        let lat = num(x.lat != null ? x.lat : x.breite), lon = num(x.lon != null ? x.lon : (x.lng != null ? x.lng : x.laenge));
        if (lat != null && (lat < -90 || lat > 90)) lat = null; if (lon != null && (lon < -180 || lon > 180)) lon = null;
        if (lat == null || lon == null) { lat = null; lon = null; }
        return { id: `ai-${i}`, name: name.slice(0, 120), grund: String(x.grund || x.beschreibung || '').trim().slice(0, 400), dauer: String(x.dauer || '').trim().slice(0, 40), tageszeit: String(x.tageszeit || '').trim().slice(0, 30), preis: String(x.preis || '').trim().slice(0, 60), tag: Math.max(0, parseInt(x.tag, 10) || 0), umweg: Math.max(0, Math.round(num(x.umweg_min) || 0)), lat, lon, kategorie: String(x.kategorie || '').trim().slice(0, 40) };
      }).filter(Boolean);
      if (!items.length) return { error: 'Die Vorschläge enthalten keine Namen.' };
      return { items: items.slice(0, 12) };
    }
    function rtAiPrompt(kind, trip, stage, index, wish) {
      const stages = trip.stages || [], prev = stages[index - 1];
      const people = (trip.participants || []).length || (trip.meta && trip.meta.travelers) || 2;
      const city = String(stage.toCity || '').trim(), from = String((prev && prev.toCity) || stage.fromCity || '').trim();
      const nights = Math.max(1, parseInt(stage.nights, 10) || 1);
      const rej = rtAiRejGet();
      const haveActs = (stage.localAttractions || []).map((a) => a.name).filter(Boolean), haveStops = (((stage.routeToHotel || {}).stopsOnWay) || []).map((a) => a.name).filter(Boolean);
      const L = [];
      L.push(`Ich plane einen Roadtrip${trip.meta && trip.meta.title ? ` („${trip.meta.title}“)` : ''} mit ${people} Personen. Du bist mein Reiseplaner.`);
      if (kind === 'do') {
        L.push(`Schlage 6 bis 8 Unternehmungen in und um ${city || 'das Etappenziel'} vor.`);
        L.push(`Aufenthalt: ${nights} ${nights === 1 ? 'Nacht' : 'Nächte'}${stage.dateRange ? `, Zeitraum ${String(stage.dateRange).split(' (')[0]}` : ''}.${stage.hotel && stage.hotel.name ? ` Unterkunft: ${stage.hotel.name}.` : ''}`);
        L.push(`Verteile die Vorschläge sinnvoll auf die Tage (Feld "tag", 1 bis ${nights}) und beachte Wege und Öffnungszeiten. Gruppiere Orte, die nah beieinander liegen, am selben Tag.`);
        if (haveActs.length) L.push(`Schon geplant (nicht noch einmal vorschlagen): ${haveActs.join('; ')}.`);
      } else {
        L.push(`Schlage 5 bis 8 Zwischenstopps auf der Fahrt von ${from || '?'} nach ${city || '?'} vor, die wirklich an der Strecke liegen (geringer Umweg).`);
        const rt = stage.routeToHotel || {}; if (rt.distanceKm || rt.duration) L.push(`Strecke: ${[rt.distanceKm, rt.duration].filter(Boolean).join(', ')}.`);
        L.push('Nenne pro Stopp den ungefähren Umweg in Minuten (Feld "umweg_min") und ordne die Stopps in Fahrtreihenfolge.');
        if (haveStops.length) L.push(`Schon geplant (nicht noch einmal vorschlagen): ${haveStops.join('; ')}.`);
      }
      if (rej.length) L.push(`Bereits abgelehnt, bitte nicht vorschlagen: ${rej.slice(-25).join('; ')}.`);
      if (String(wish || '').trim()) L.push(`Meine Wünsche: ${String(wish).trim()}`);
      L.push('Nenne nur real existierende Orte. Gib Koordinaten (lat, lon, 5 Nachkommastellen) nur an, wenn du sie sicher kennst, sonst null. Erfinde keine Öffnungszeiten oder Preise; schreibe lieber „ca.“ oder lass das Feld leer.');
      L.push('Antworte ausschließlich mit einem JSON-Codeblock in genau diesem Format, ohne weiteren Text:');
      L.push('```json');
      L.push(kind === 'do'
        ? '{"vorschlaege":[{"name":"","kategorie":"","grund":"ein Satz, warum es passt","tag":1,"tageszeit":"Vormittag","dauer":"2 Std.","preis":"ca. 25 € pro Person","lat":null,"lon":null}]}'
        : '{"vorschlaege":[{"name":"","kategorie":"","grund":"ein Satz, warum es passt","umweg_min":10,"dauer":"45 Min.","preis":"","lat":null,"lon":null}]}');
      L.push('```');
      return L.join('\n');
    }

    function ClaudePlanBox({ kind, trip, stage, index, onAddStop, onAddLocal }) {
      const [wish, setWish] = useState(''); const [paste, setPaste] = useState(''); const [msg, setMsg] = useState(''); const [items, setItems] = useState(null); const [busy, setBusy] = useState(false); const [showPrompt, setShowPrompt] = useState(false); const [selId, setSelId] = useState(null);
      const mapItems = useMemo(() => (items || []).filter((x) => x.lat != null).map((x) => ({ id: x.id, lat: x.lat, lon: x.lon, label: x.name })), [items]);
      const showOnMap = (it) => { setSelId(it.id); try { const m = window.__rtMiniMap; if (m) { m.invalidateSize(); m.setView([it.lat, it.lon], Math.max(m.getZoom(), 12), { animate: true }); } } catch (e) {} };
      const prompt = useMemo(() => rtAiPrompt(kind, trip, stage, index, wish), [kind, trip, stage, index, wish]);
      const nights = Math.max(1, parseInt(stage.nights, 10) || 1);
      const have = useMemo(() => new Set(((kind === 'do' ? stage.localAttractions : ((stage.routeToHotel || {}).stopsOnWay)) || []).map((a) => String(a.name || '').toLowerCase())), [kind, stage]);
      const doCopy = async () => { const ok = await rtAiCopy(prompt); setMsg(ok ? 'Auftrag kopiert. Jetzt in die Claude-App einfügen und senden.' : 'Kopieren hat nicht geklappt. Bitte den Text unten markieren und selbst kopieren.'); if (!ok) setShowPrompt(true); };
      const doRead = async () => {
        const r = rtAiParse(paste); if (r.error) { setMsg(r.error); setItems(null); return; }
        setBusy(true); setMsg('Orte werden geprüft …');
        try {
          let C = null; try { C = kind === 'do' ? await asCenter(stage) : null; } catch (e) {}
          let A = null, B = null; if (kind === 'way') { try { const prev = (trip.stages || [])[index - 1]; A = parseGps(prev && prev.hotel && prev.hotel.gps) || (((prev && prev.toCity) || stage.fromCity) ? await sfGeocode((prev && prev.toCity) || stage.fromCity) : null); B = parseGps(stage.hotel && stage.hotel.gps) || (stage.toCity ? await sfGeocode(stage.toCity) : null); } catch (e) {} }
          const city = String(stage.toCity || '').trim();
          const out = [];
          for (const it of r.items) {
            let { lat, lon } = it, how = 'claude';
            if (lat == null) { try { const g = await sfGeocode(`${it.name}${city ? ', ' + city : ''}`); if (g) { lat = g[0]; lon = g[1]; how = 'suche'; } } catch (e) {} }
            let warn = '';
            if (lat == null) warn = 'Ort nicht gefunden, Koordinaten fehlen';
            else if (kind === 'do' && C) { const km = haversineM([lat, lon], C) / 1000; if (km > 60) warn = `ca. ${Math.round(km)} km vom Etappenort entfernt, bitte prüfen`; }
            else if (kind === 'way' && A && B) { const km = Math.min(haversineM([lat, lon], A), haversineM([lat, lon], B), haversineM([lat, lon], [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2])) / 1000; const lineKm = haversineM(A, B) / 1000; if (km > Math.max(60, lineKm * 0.6)) warn = `liegt weit abseits der Strecke (ca. ${Math.round(km)} km), bitte prüfen`; }
            out.push({ ...it, lat, lon, how, warn, dup: have.has(it.name.toLowerCase()) });
          }
          setItems(out); setMsg(`${out.length} Vorschläge gelesen. Prüfe sie kurz, dann übernehmen.`);
        } finally { setBusy(false); }
      };
      const adopt = (it) => {
        if (it.lat == null) { setMsg('Ohne Koordinaten kann ich diesen Ort nicht übernehmen.'); return; }
        const d = [it.grund, it.dauer ? `Dauer: ${it.dauer}` : '', it.tageszeit ? `Am besten: ${it.tageszeit}` : '', it.preis ? `Preis: ${it.preis} (bitte prüfen)` : '', 'Vorschlag von Claude'].filter(Boolean).join(' · ');
        if (kind === 'do') onAddLocal(stage.id, { name: it.name, lat: it.lat, lon: it.lon, kind: 'sehensw', d }, null, it.tag > 0 ? Math.min(nights, it.tag) : 0);
        else onAddStop(stage.id, { name: it.name, lat: it.lat, lon: it.lon, kind: 'sehensw', detour: it.umweg || 0, d }, null);
        setItems((L) => (L || []).filter((x) => x.id !== it.id));
      };
      const reject = (it) => { rtAiRejAdd(it.name); setItems((L) => (L || []).filter((x) => x.id !== it.id)); };
      const ta = { width: '100%', minHeight: 64, borderRadius: 10, border: '1px solid #cbd5e1', padding: '8px 10px', fontSize: 14, fontFamily: 'inherit', boxSizing: 'border-box' };
      return (
        <div data-claude-plan={kind} className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4 space-y-3 mb-3">
          <div><div className="font-bold text-slate-900">Mit Claude planen</div><div className="text-xs text-slate-500">Ohne Zusatzkosten: Du kopierst einen fertigen Auftrag in die Claude-App und fügst die Antwort hier wieder ein.</div></div>
          <label className="block text-xs text-slate-700">Wünsche (optional)<textarea data-ai-wish value={wish} onChange={(e) => setWish(e.target.value)} placeholder={kind === 'do' ? 'z. B. wenig Laufen, kinderfreundlich, auch Regenprogramm' : 'z. B. Aussichtspunkte, Kaffeepause nach 2 Stunden'} style={{ ...ta, minHeight: 44, marginTop: 4 }} /></label>
          <div className="flex flex-wrap gap-2 items-center"><button type="button" data-readonly-allow data-ai-copy onClick={doCopy} className="v18-btn pri">1. Auftrag für Claude kopieren</button><button type="button" data-readonly-allow className="v18-btn" onClick={() => setShowPrompt((v) => !v)}>{showPrompt ? 'Text ausblenden' : 'Text ansehen'}</button></div>
          {showPrompt && <textarea data-ai-prompt readOnly value={prompt} onFocus={(e) => e.target.select()} style={{ ...ta, minHeight: 160, background: '#f8fafc' }} />}
          <label className="block text-xs text-slate-700">2. Antwort von Claude hier einfügen<textarea data-ai-paste value={paste} onChange={(e) => setPaste(e.target.value)} placeholder="Antwort einfügen …" style={{ ...ta, marginTop: 4 }} /></label>
          <div className="flex flex-wrap gap-2 items-center"><button type="button" data-readonly-allow data-ai-read onClick={doRead} disabled={busy || !paste.trim()} className="v18-btn pri disabled:opacity-50">{busy ? 'Prüfe …' : 'Vorschläge lesen'}</button></div>
          {msg && <div data-ai-msg role="status" className="text-sm text-slate-800">{msg}</div>}
          {mapItems.length > 0 && <RtSugPush items={mapItems} selId={selId} onSelect={setSelId} anchors={[]} via={null} />}
          {items && items.length > 0 && <ul data-ai-list className="space-y-2 p-0 m-0 list-none">{items.map((it) => <li key={it.id} data-ai-item className="rounded-xl border border-slate-200 p-3" style={{ listStyle: 'none', borderColor: selId === it.id ? '#1F4E8C' : undefined, boxShadow: selId === it.id ? '0 0 0 2px #1F4E8C33' : undefined }}>
            <div className="font-semibold text-slate-900">{it.name}{it.kategorie ? <span className="text-xs text-slate-500 font-normal"> · {it.kategorie}</span> : null}</div>
            {it.grund && <div className="text-sm text-slate-700 mt-1">{it.grund}</div>}
            <div className="text-xs text-slate-500 mt-1">{[kind === 'do' && it.tag ? `Tag ${Math.min(nights, it.tag)}` : '', kind === 'way' && it.umweg ? `ca. ${it.umweg} min Umweg` : '', it.tageszeit, it.dauer, it.preis ? `${it.preis} (ungefähr)` : ''].filter(Boolean).join(' · ')}</div>
            {it.how === 'suche' && <div className="text-xs text-slate-500 mt-1">Position über die Ortssuche gefunden.</div>}
            {it.dup && <div className="text-xs mt-1" style={{ color: '#7c2d12' }}>Steht schon in der Planung.</div>}
            {it.warn && <div className="text-xs mt-1" data-ai-warn style={{ color: '#9a3412', fontWeight: 600 }}>⚠ {it.warn}</div>}
            <div className="flex flex-wrap gap-2 mt-2"><button type="button" data-readonly-allow data-ai-adopt onClick={() => adopt(it)} disabled={it.lat == null} className="v18-btn pri disabled:opacity-50">Übernehmen</button><button type="button" data-readonly-allow data-ai-reject onClick={() => reject(it)} className="v18-btn">Nicht interessant</button>{it.lat != null && <button type="button" data-readonly-allow data-ai-onmap onClick={() => showOnMap(it)} className="v18-btn">{selId === it.id ? 'Auf der Karte ✓' : 'Auf Karte zeigen'}</button>}{it.lat != null && <a className="v18-btn" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${it.lat},${it.lon}`}>Google Maps</a>}</div>
          </li>)}</ul>}
        </div>
      );
    }
