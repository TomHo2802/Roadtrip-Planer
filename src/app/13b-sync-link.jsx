    // ===== v174: Abgleich zwischen Geräten über eine eigene Apps-Script-Adresse + Lese-Link für Mitreisende =====
    const RT_SYNC_KEY = 'roadtrip_sync_v1';      // {url, key (Schreibschlüssel), readKey}
    const RT_RO_KEY = 'roadtrip_sync_ro_v1';     // Lese-Gerät: {url, key (Lesekennung), version}
    const rtJ = (k) => { try { return JSON.parse(localStorage.getItem(k)) || null; } catch (e) { return null; } };
    const rtSyncCfg = () => { const c = rtJ(RT_SYNC_KEY); return c && c.url && c.key ? c : null; };
    const rtRoCfg = () => { const c = rtJ(RT_RO_KEY); return c && c.url && c.key ? c : null; };
    const rtSyncOn = () => !!rtSyncCfg();
    const rtEnc = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const rtDec = (s) => { try { return JSON.parse(decodeURIComponent(escape(atob(String(s).replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { return null; } };
    const rtRand = (n = 24) => { const a = new Uint8Array(n); (window.crypto || window.msCrypto).getRandomValues(a); return Array.from(a, (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''); };
    window.__rtLastOk = window.__rtLastOk || 0;
    const rtDevId = () => { try { let v = localStorage.getItem('roadtrip_device_id_v1'); if (!v) { v = rtRand(12); localStorage.setItem('roadtrip_device_id_v1', v); } return v; } catch (e) { return 'x'; } };
    const rtDevGuess = () => { const u = navigator.userAgent || ''; const phone = /Android.*Mobile|iPhone/i.test(u), tab = /iPad|Android(?!.*Mobile)/i.test(u); const os = /Android/i.test(u) ? 'Android' : /iPhone|iPad/i.test(u) ? 'iOS' : /Windows/i.test(u) ? 'Windows' : /Mac/i.test(u) ? 'Mac' : /Linux/i.test(u) ? 'Linux' : ''; return (os ? os + '-' : '') + (phone ? 'Handy' : tab ? 'Tablet' : 'Laptop'); };
    const rtDevName = () => { try { return localStorage.getItem('roadtrip_device_name_v1') || rtDevGuess(); } catch (e) { return rtDevGuess(); } };
    const rtSetDevName = (n) => { try { localStorage.setItem('roadtrip_device_name_v1', String(n || '').trim().slice(0, 40)); } catch (e) {} };
    const rtHttp = async (cfg, body) => {
      const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 25000);
      try {
        let r;
        if (body) r = await fetch(cfg.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...body, key: cfg.key, dev: rtDevId(), dn: rtDevName() }), signal: ac.signal });
        else r = await fetch(cfg.url + (cfg.url.indexOf('?') >= 0 ? '&' : '?') + 'action=read&key=' + encodeURIComponent(cfg.key) + '&dev=' + encodeURIComponent(rtDevId()) + '&dn=' + encodeURIComponent(rtDevName()), { signal: ac.signal });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const txt = await r.text(); let j; try { j = JSON.parse(txt); } catch (e) { throw new Error('Die Adresse antwortet nicht wie erwartet. Ist die Web-App für „Jeder“ bereitgestellt?'); }
        if (j && j.ok === false) throw new Error(j.message || 'Abgelehnt');
        window.__rtLastOk = Date.now(); return j;
      } finally { clearTimeout(t); }
    };
    const rtHttpRead = (cfg) => rtHttp(cfg, null).then((j) => ({ version: Number(j.version) || 0, payload: j.payload || null, role: j.role }));
    const rtHttpWrite = (cfg, data, expectedVersion, force) => rtHttp(cfg, { action: 'write', payload: data, expectedVersion: Number(expectedVersion) || 0, force: !!force });

    // Beim Öffnen eines Kopplungs- oder Lese-Links: Daten übernehmen und neu laden
    (function rtLinkBoot() {
      try {
        const m = (location.hash || '').match(/^#(sync|lesen)=([A-Za-z0-9_-]+)/); if (!m) return;
        const cfg = rtDec(m[2]); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
        if (!cfg || !cfg.u || !cfg.k) return;
        if (m[1] === 'sync') {
          localStorage.setItem(RT_SYNC_KEY, JSON.stringify({ url: cfg.u, key: cfg.k, readKey: cfg.r || '' })); localStorage.removeItem(RT_RO_KEY); localStorage.setItem('roadtrip_device_mode_v1', 'edit');
          location.reload(); return;
        }
        const ov = document.createElement('div'); ov.id = 'rt-boot'; ov.setAttribute('role', 'status'); ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff;color:#0f172a;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font:16px system-ui,sans-serif';
        ov.textContent = 'Reise wird geladen …'; (document.body || document.documentElement).appendChild(ov);
        if (cfg.n && !localStorage.getItem('roadtrip_device_name_v1')) localStorage.setItem('roadtrip_device_name_v1', String(cfg.n).slice(0, 40));
        rtHttpRead({ url: cfg.u, key: cfg.k }).then((res) => {
          if (!res.payload) { ov.textContent = 'Es ist noch keine Reise freigegeben. Bitte den Absender, den Abgleich einmal auszuführen.'; return; }
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(res.payload)); if (cfg.n && !localStorage.getItem('roadtrip_device_name_v1')) localStorage.setItem('roadtrip_device_name_v1', String(cfg.n).slice(0, 40)); localStorage.setItem(RT_RO_KEY, JSON.stringify({ url: cfg.u, key: cfg.k, version: res.version }));
          localStorage.removeItem(RT_SYNC_KEY); localStorage.setItem('roadtrip_device_mode_v1', 'readonly'); location.reload();
        }).catch((e) => { ov.textContent = 'Die Reise konnte nicht geladen werden (' + (e && e.message ? e.message : e) + '). Bitte mit Internet erneut versuchen.'; });
      } catch (e) {}
    })();

    const rtScriptText = (writeKey) => `// Roadtrip-Planer: Abgleich zwischen Geräten. Einmal einfügen, speichern und als Web-App bereitstellen.
var WRITE_KEY = '${writeKey}';
var FILE = 'roadtrip-sync.json';
var HOTEL_FOLDER = 'Hotel Buchungsbestätigungen'; // PDFs aus diesem Ordner darf nur das Planer-Gerät lesen, nie der Lese-Link
// Diese Felder bekommen Mitreisende nie zu sehen (Buchungscodes, Karten, Preise, Belege ...):
var BLOCK = /code|card|price|cost|paid|charge|split|amount|budget|pnr|confirm|ticket|booking|iban|passport|insur|payment|invoice|receipt|document/i;
function doGet(e) { return out_(handle_((e && e.parameter) || {})); }
function doPost(e) { var b = {}; try { b = JSON.parse(e.postData.contents); } catch (x) {} return out_(handle_(b)); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function file_() { var it = DriveApp.getFilesByName(FILE); return it.hasNext() ? it.next() : DriveApp.createFile(FILE, JSON.stringify({ version: 0, payload: null }), 'application/json'); }
function load_() { try { var o = JSON.parse(file_().getBlob().getDataAsString()); return { version: Number(o.version) || 0, payload: o.payload || null }; } catch (x) { return { version: 0, payload: null }; } }
function hotelFolder_() { var it = DriveApp.getFoldersByName(HOTEL_FOLDER); while (it.hasNext()) { var f = it.next(); if (!f.isTrashed()) return f; } return null; }
function strip_(v) { if (Array.isArray(v)) return v.map(strip_); if (v && typeof v === 'object') { var o = {}; for (var k in v) { if (!BLOCK.test(k)) o[k] = strip_(v[k]); } return o; } return v; }
function readView_(p) { if (!p) return null; var o = {}; ['meta', 'participants', 'stages', 'flights', 'rentalCars'].forEach(function (k) { if (p[k] !== undefined) o[k] = strip_(p[k]); }); return o; }
function touch_(p, role) {
  if (!p.dev) return;
  var props = PropertiesService.getScriptProperties(), d = {};
  try { d = JSON.parse(props.getProperty('DEVICES') || '{}'); } catch (x) {}
  var id = String(p.dev).slice(0, 40), n = String(p.dn || '').slice(0, 40), now = Date.now(), o = d[id];
  if (o && o.n === n && o.r === role && now - o.t < 60000) return;
  d[id] = { n: n || (o && o.n) || 'Gerät', r: role, t: now };
  var ids = Object.keys(d); if (ids.length > 30) { ids.sort(function (a, b) { return d[a].t - d[b].t; }); delete d[ids[0]]; }
  props.setProperty('DEVICES', JSON.stringify(d));
}
function handle_(p) {
  var props = PropertiesService.getScriptProperties(), rk = props.getProperty('READ_KEY'), k = String(p.key || '');
  var w = k === WRITE_KEY, r = !!rk && k === rk;
  if (!w && !r) return { ok: false, message: 'Schlüssel ungültig' };
  touch_(p, w ? 'write' : 'read');
  var a = p.action || 'read';
  if (a === 'ping') return { ok: true, role: w ? 'write' : 'read' };
  if (a === 'read') { var s = load_(); return { ok: true, version: s.version, role: w ? 'write' : 'read', payload: w ? s.payload : readView_(s.payload) }; }
  if (!w) return { ok: false, message: 'Nur lesen' };
  if (a === 'devices') { var d = {}; try { d = JSON.parse(props.getProperty('DEVICES') || '{}'); } catch (x) {} return { ok: true, now: Date.now(), devices: Object.keys(d).map(function (id) { return { id: id, n: d[id].n, r: d[id].r, t: d[id].t }; }) }; }
  if (a === 'removeDevice') { var e = {}; try { e = JSON.parse(props.getProperty('DEVICES') || '{}'); } catch (x) {} delete e[String(p.value || '')]; props.setProperty('DEVICES', JSON.stringify(e)); return { ok: true }; }
  if (a === 'setReadKey') { props.setProperty('READ_KEY', String(p.value || '')); return { ok: true }; }
  if (a === 'hotelFiles') { var fo = hotelFolder_(); if (!fo) return { ok: true, folder: false, files: [] }; var L = [], it = fo.getFiles(); while (it.hasNext() && L.length < 60) { var f = it.next(); if (!f.isTrashed()) L.push({ id: f.getId(), name: f.getName(), type: f.getMimeType(), upd: f.getLastUpdated().getTime() }); } return { ok: true, folder: true, files: L }; }
  if (a === 'hotelFile') { var fd = hotelFolder_(), ff = fd && fd.getFiles(), hit = null; while (ff && ff.hasNext()) { var g = ff.next(); if (g.getId() === String(p.id) && !g.isTrashed()) { hit = g; break; } } if (!hit) return { ok: false, message: 'Datei nicht im Ordner' }; if (hit.getSize() > 8000000) return { ok: false, message: 'Datei zu groß: ' + hit.getName() }; return { ok: true, data: Utilities.base64Encode(hit.getBlob().getBytes()) }; }
  if (a === 'write') {
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      var c = load_();
      if (!p.force && c.payload && Number(p.expectedVersion) !== c.version) return { conflict: true, version: c.version, payload: c.payload };
      var n = { version: c.version + 1, payload: p.payload };
      file_().setContent(JSON.stringify(n));
      return { ok: true, version: n.version, payload: p.payload };
    } finally { lock.releaseLock(); }
  }
  return { ok: false, message: 'Unbekannte Aktion' };
}
`;

    function RtDevices({ cfg }) {
      const [list, setList] = useState(null); const [err, setErr] = useState(''); const [name, setName] = useState(() => rtDevName()); const me = rtDevId();
      const load = async () => { setErr(''); try { const j = await rtHttp(cfg, { action: 'devices' }); const skew = (j.now || Date.now()) - Date.now(); setList((j.devices || []).map((d) => ({ ...d, age: Math.max(0, Math.round((Date.now() + skew - d.t) / 60000)) })).sort((a, b) => a.age - b.age)); } catch (e) { setList(null); setErr(/Unbekannte Aktion/.test(e && e.message) ? 'old' : (e && e.message ? e.message : String(e))); } };
      useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, []);
      const fmt = (m) => m < 1 ? 'gerade eben' : m < 60 ? 'vor ' + m + ' Min' : m < 1440 ? 'vor ' + Math.round(m / 60) + ' Std' : 'vor ' + Math.round(m / 1440) + ' Tg';
      const dot = (m) => m < 2 ? '#15803D' : m < 60 ? '#B45309' : '#94A3B8';
      const remove = async (d) => { if (!(await window.rtAsk('„' + d.n + '“ aus der Liste entfernen? Das Gerät erscheint wieder, sobald es sich erneut abgleicht.'))) return; try { await rtHttp(cfg, { action: 'removeDevice', value: d.id }); load(); } catch (e) { setErr(String(e && e.message || e)); } };
      return (
        <div data-devices>
          {err === 'old' && <div className="sp3-hint" data-devices-old>Dein Script ist noch die alte Version. Kopiere es neu, ersetze den Text in script.google.com und wähle „Bereitstellen“ → „Bereitstellungen verwalten“ → Stift → „Neue Version“. Die Adresse bleibt gleich.<div className="mt-2"><button type="button" className="v18-btn sm" onClick={() => { try { navigator.clipboard.writeText(rtScriptText(cfg.key)); } catch (e) { window.prompt('Script zum Kopieren markieren:', rtScriptText(cfg.key)); } }}>Neues Script kopieren</button></div></div>}
          {err && err !== 'old' && <div className="sp3-hint">{err}</div>}
          {list && list.map((d) => <div key={d.id} data-device-row className="sp3-line"><span className="sp3-grow"><b style={{ color: dot(d.age) }}>● </b><b>{d.n}{d.id === me ? ' (dieses Gerät)' : ''}</b><span className="sp3-mute"> · {d.r === 'write' ? 'Bearbeiten' : 'Mitleser'} · {fmt(d.age)}</span></span>{d.id !== me && <button type="button" className="v18-btn sm" aria-label={d.n + ' entfernen'} onClick={() => remove(d)}>Entfernen</button>}</div>)}
          {list && !list.length && <p className="sp3-hint">Noch keine Geräte gemeldet.</p>}
          <div className="flex flex-wrap items-center gap-2 mt-2"><label className="text-sm" htmlFor="rt-devname">Name dieses Geräts</label><input id="rt-devname" data-dev-name value={name} onChange={(e) => setName(e.target.value)} onBlur={() => { rtSetDevName(name); load(); }} className="min-h-[40px] rounded-xl border border-slate-300 px-3 text-sm" maxLength={40} /><button type="button" className="v18-btn sm" onClick={load}>Aktualisieren</button></div>
        </div>
      );
    }

    function RtSyncCard({ syncStatus, onSyncNow, trip }) {
      const [cfg, setCfg] = useState(() => rtSyncCfg()); const [ro] = useState(() => rtRoCfg());
      const [draft, setDraft] = useState(() => { const c = rtJ(RT_SYNC_KEY); return c && c.key && !c.url ? c : null; });
      const [url, setUrl] = useState(''); const [rname, setRname] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false); const [, tick] = useState(0);
      const mode = getDeviceMode();
      useEffect(() => { const t = setInterval(() => tick((x) => x + 1), 15000); return () => clearInterval(t); }, []);
      const copy = async (txt, ok) => { try { await navigator.clipboard.writeText(txt); setMsg(ok); } catch (e) { window.prompt('Zum Kopieren markieren:', txt); } };
      const base = location.origin + location.pathname;
      const fileProto = location.protocol === 'file:';
      const startSetup = () => { const d = { key: rtRand(24), url: '' }; localStorage.setItem(RT_SYNC_KEY, JSON.stringify(d)); setDraft(d); copy(rtScriptText(d.key), 'Script kopiert. Weiter mit Schritt 2.'); };
      const connect = async () => {
        const u = url.trim(); if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec/.test(u)) { setMsg('Das ist keine Web-App-Adresse. Sie beginnt mit https://script.google.com/macros/s/ und endet auf /exec.'); return; }
        setBusy(true); setMsg('');
        try {
          const c = { url: u, key: draft.key, readKey: rtRand(24) };
          const res = await rtHttpRead(c); if (res.role !== 'write') throw new Error('Schlüssel stimmt nicht mit dem eingefügten Script überein.');
          await rtHttp(c, { action: 'setReadKey', value: c.readKey });
          localStorage.setItem(RT_SYNC_KEY, JSON.stringify(c)); setCfg(c); setDraft(null); setMsg('Verbunden. Der erste Abgleich läuft.'); if (onSyncNow) onSyncNow();
        } catch (e) { setMsg('Verbindung fehlgeschlagen: ' + (e && e.message ? e.message : e)); }
        setBusy(false);
      };
      const disconnect = async () => { if (!(await window.rtAsk('Abgleich auf diesem Gerät beenden? Die Daten bleiben hier erhalten, Drive wird nicht verändert.'))) return; localStorage.removeItem(RT_SYNC_KEY); localStorage.removeItem(RT_RO_KEY); setCfg(null); setDraft(null); if (ro) { setDeviceMode('edit'); location.reload(); } };
      const newReadKey = async () => {
        if (!(await window.rtAsk('Neuen Lese-Link erzeugen? Alle bisher verschickten Lese-Links hören sofort auf zu funktionieren.'))) return;
        setBusy(true); try { const c = { ...cfg, readKey: rtRand(24) }; await rtHttp(c, { action: 'setReadKey', value: c.readKey }); localStorage.setItem(RT_SYNC_KEY, JSON.stringify(c)); setCfg(c); setMsg('Neuer Lese-Link ist aktiv. Bitte neu verschicken.'); } catch (e) { setMsg('Nicht möglich: ' + (e && e.message ? e.message : e)); } setBusy(false);
      };
      const label = ({ local: 'Noch nicht abgeglichen', connecting: 'Verbinde …', synced: 'Abgeglichen', conflict: 'Konflikt – bitte entscheiden', offline: 'Offline – wird später abgeglichen', error: 'Abgleich gescheitert – Änderungen bleiben lokal', 'cloud-empty': 'Erster Abgleich steht aus', 'local-ahead': 'Änderungen warten auf Abgleich', readonly: 'Nur lesen' })[syncStatus] || syncStatus;
      const ok = syncStatus === 'synced'; const warn = syncStatus === 'conflict' || syncStatus === 'error';
      const ago = window.__rtLastOk ? Math.max(0, Math.round((Date.now() - window.__rtLastOk) / 60000)) : null;
      const col = ok ? '#15803D' : warn ? '#B91C1C' : '#B45309';
      return (
        <section data-sync-card data-readonly-allow className="sp3"><div className="sp3-card">
          <h2 className="sp3-h2">Synchronisation</h2>
          {ro ? <>
            <div role="status" data-sync-status className="sp3-line"><span className="sp3-grow"><b style={{ color: col }}>● {label}</b>{ago != null && <span className="sp3-mute"> · zuletzt {ago === 0 ? 'gerade eben' : 'vor ' + ago + ' Min'}</span>}</span></div>
            <p className="sp3-txt">Dieses Gerät zeigt die Reise im Lesemodus. Änderungen vom Planer erscheinen hier automatisch, sobald du online bist. Den letzten Stand siehst du auch ohne Netz.</p>
            <div className="flex flex-wrap gap-2"><button data-readonly-allow type="button" className="v18-btn" onClick={onSyncNow}>Jetzt aktualisieren</button><button data-readonly-allow type="button" className="v18-btn" onClick={disconnect}>Verbindung trennen</button></div>
          </> : cfg ? <>
            <div role="status" data-sync-status className="sp3-line"><span className="sp3-grow"><b style={{ color: col }}>● {label}</b>{ago != null && <span className="sp3-mute"> · zuletzt {ago === 0 ? 'gerade eben' : 'vor ' + ago + ' Min'}</span>}</span><button type="button" data-sync-now className="v18-btn pri sm" onClick={onSyncNow}>Jetzt abgleichen</button></div>
            <p className="sp3-txt">Laptop und Handy gleichen sich automatisch ab (etwa alle 20 Sekunden, solange die App offen ist und du online bist). Offline arbeitest du lokal weiter, der Abgleich holt das später nach. Dokumente und Fotos sind nicht Teil des Abgleichs, sie bleiben auf dem Gerät und in der Sicherungsdatei.</p>
            <div className="sp3-line"><span className="sp3-grow"><b>Dieses Gerät</b><span className="sp3-mute"> · {mode === 'readonly' ? 'Nur lesen' : 'Bearbeiten'}</span></span><button data-readonly-allow type="button" data-mode-toggle className="v18-btn sm" onClick={() => { setDeviceMode(mode === 'readonly' ? 'edit' : 'readonly'); location.reload(); }}>{mode === 'readonly' ? 'Auf Bearbeiten umstellen' : 'Auf Nur lesen umstellen'}</button></div>
            {fileProto && <p className="sp3-hint">Die Links unten funktionieren nur, wenn die App über ihre Internet-Adresse geöffnet ist, nicht als lokale Datei.</p>}
            <details className="sp3-more" data-devices-box><summary><b>Verbundene Geräte</b><span className="sp3-mute"> · wer gleicht gerade ab</span></summary><RtDevices cfg={cfg} /></details>
            <details className="sp3-more"><summary><b>Weiteres Gerät verbinden</b><span className="sp3-mute"> · z. B. dein Handy</span></summary>
              <p className="sp3-txt">Öffne den Link auf dem anderen Gerät, dann ist es verbunden und lädt die Reise. Der Link enthält deinen Schlüssel: schicke ihn nur an dich selbst.</p>
              <button type="button" data-copy-pair className="v18-btn sm" onClick={() => copy(base + '#sync=' + rtEnc({ u: cfg.url, k: cfg.key, r: cfg.readKey }), 'Kopplungs-Link kopiert.')}>Kopplungs-Link kopieren</button>
            </details>
            <details className="sp3-more"><summary><b>Link für Mitreisende</b><span className="sp3-mute"> · nur ansehen</span></summary>
              <p className="sp3-txt">Mitreisende öffnen den Link und sehen immer den aktuellen Stand, ohne Konto und ohne Installation. Sichtbar sind Etappen, Hotels, Aktionen, Tagesplan, Flug- und Mietwagenzeiten. Buchungscodes, Preise, Karten, Notfallkontakte und Dokumente werden nicht übertragen.</p>
              <div className="flex flex-wrap items-center gap-2 mb-2"><label className="text-sm" htmlFor="rt-readname">Für wen? (optional)</label><input id="rt-readname" data-read-name value={rname} onChange={(e) => setRname(e.target.value)} placeholder="z. B. Anna" maxLength={30} className="min-h-[40px] rounded-xl border border-slate-300 px-3 text-sm" /></div>
              <div className="flex flex-wrap gap-2"><button type="button" data-copy-read className="v18-btn pri sm" onClick={() => copy(base + '#lesen=' + rtEnc({ u: cfg.url, k: cfg.readKey, n: rname.trim() || undefined }), 'Lese-Link kopiert. Du kannst ihn jetzt verschicken.')}>Lese-Link kopieren</button><button type="button" data-new-read className="v18-btn sm" disabled={busy} onClick={newReadKey}>Neuen Lese-Link erzeugen</button></div>
            </details>
            <button data-readonly-allow type="button" className="v18-btn sm" onClick={disconnect}>Abgleich auf diesem Gerät beenden</button>
          </> : <>
            <p className="sp3-txt">Hält Laptop und Handy gleich und lässt Mitreisende per Link mitlesen. Die Daten liegen in deinem Google Drive. Einrichtung einmalig, etwa fünf Minuten.</p>
            {!draft && <button type="button" data-sync-setup className="v18-btn pri" onClick={startSetup}>Einrichten</button>}
            {draft && <ol className="rt-steps">
              <li><b>Script kopiert.</b> <button type="button" className="v18-btn sm" onClick={() => copy(rtScriptText(draft.key), 'Script erneut kopiert.')}>Nochmals kopieren</button></li>
              <li>Öffne <b>script.google.com</b>, wähle „Neues Projekt“, lösche den vorhandenen Text und füge das Script ein. Speichern.</li>
              <li>Oben rechts „Bereitstellen“ → „Neue Bereitstellung“ → Typ „Web-App“. <b>Ausführen als: Ich</b>, <b>Zugriff: Jeder</b>. Bereitstellen und die Berechtigungen bestätigen (Google warnt, weil das Script neu ist: „Erweitert“ → „Weiter“).</li>
              <li>Die angezeigte <b>Web-App-URL</b> (endet auf /exec) hier einfügen:
                <div className="flex flex-wrap gap-2 mt-2"><input data-sync-url value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://script.google.com/macros/s/…/exec" aria-label="Web-App-URL" className="min-h-[44px] flex-1 min-w-[220px] rounded-xl border border-slate-300 px-3 text-sm" /><button type="button" data-sync-connect disabled={busy || !url.trim()} className="v18-btn pri" onClick={connect}>Verbinden</button></div></li>
            </ol>}
          </>}
          {msg && <div role="status" data-sync-msg className="sp3-hint">{msg}</div>}
        </div></section>
      );
    }

    // Nur sichtbar, wenn auf diesem Gerät noch eine Datei aus der früheren Datei-Verbindung aktiv ist
    function RtOldFileLink() {
      const fs = useFsSync();
      if (!fs || fs.status === 'none') return null;
      return (
        <div data-old-file className="space-y-2">
          <h3 className="text-sm font-bold text-slate-900 m-0">Frühere Datei-Verbindung</h3>
          <p className="text-xs text-slate-600 m-0">Dieses Gerät ist noch mit der Datei {fs.name} verbunden. Für den Abgleich zwischen Geräten nutzt du jetzt die Synchronisation oben; die Datei-Verbindung kannst du trennen.</p>
          <button type="button" className="v18-btn sm" onClick={() => fsSync.disconnect()}>Datei-Verbindung trennen</button>
        </div>
      );
    }
