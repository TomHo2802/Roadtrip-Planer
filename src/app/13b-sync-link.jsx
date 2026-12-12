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
    const rtHttp = async (cfg, body) => {
      const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 25000);
      try {
        let r;
        if (body) r = await fetch(cfg.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...body, key: cfg.key }), signal: ac.signal });
        else r = await fetch(cfg.url + (cfg.url.indexOf('?') >= 0 ? '&' : '?') + 'action=read&key=' + encodeURIComponent(cfg.key), { signal: ac.signal });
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
        rtHttpRead({ url: cfg.u, key: cfg.k }).then((res) => {
          if (!res.payload) { ov.textContent = 'Es ist noch keine Reise freigegeben. Bitte den Absender, den Abgleich einmal auszuführen.'; return; }
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(res.payload)); localStorage.setItem(RT_RO_KEY, JSON.stringify({ url: cfg.u, key: cfg.k, version: res.version }));
          localStorage.removeItem(RT_SYNC_KEY); localStorage.setItem('roadtrip_device_mode_v1', 'readonly'); location.reload();
        }).catch((e) => { ov.textContent = 'Die Reise konnte nicht geladen werden (' + (e && e.message ? e.message : e) + '). Bitte mit Internet erneut versuchen.'; });
      } catch (e) {}
    })();

    const rtScriptText = (writeKey) => `// Roadtrip-Planer: Abgleich zwischen Geräten. Einmal einfügen, speichern und als Web-App bereitstellen.
var WRITE_KEY = '${writeKey}';
var FILE = 'roadtrip-sync.json';
// Diese Felder bekommen Mitreisende nie zu sehen (Buchungscodes, Karten, Preise, Belege ...):
var BLOCK = /code|card|price|cost|paid|charge|split|amount|budget|pnr|confirm|ticket|booking|iban|passport|insur|payment|invoice|receipt|document/i;
function doGet(e) { return out_(handle_((e && e.parameter) || {})); }
function doPost(e) { var b = {}; try { b = JSON.parse(e.postData.contents); } catch (x) {} return out_(handle_(b)); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function file_() { var it = DriveApp.getFilesByName(FILE); return it.hasNext() ? it.next() : DriveApp.createFile(FILE, JSON.stringify({ version: 0, payload: null }), 'application/json'); }
function load_() { try { var o = JSON.parse(file_().getBlob().getDataAsString()); return { version: Number(o.version) || 0, payload: o.payload || null }; } catch (x) { return { version: 0, payload: null }; } }
function strip_(v) { if (Array.isArray(v)) return v.map(strip_); if (v && typeof v === 'object') { var o = {}; for (var k in v) { if (!BLOCK.test(k)) o[k] = strip_(v[k]); } return o; } return v; }
function readView_(p) { if (!p) return null; var o = {}; ['meta', 'participants', 'stages', 'flights', 'rentalCars'].forEach(function (k) { if (p[k] !== undefined) o[k] = strip_(p[k]); }); return o; }
function handle_(p) {
  var props = PropertiesService.getScriptProperties(), rk = props.getProperty('READ_KEY'), k = String(p.key || '');
  var w = k === WRITE_KEY, r = !!rk && k === rk;
  if (!w && !r) return { ok: false, message: 'Schlüssel ungültig' };
  var a = p.action || 'read';
  if (a === 'ping') return { ok: true, role: w ? 'write' : 'read' };
  if (a === 'read') { var s = load_(); return { ok: true, version: s.version, role: w ? 'write' : 'read', payload: w ? s.payload : readView_(s.payload) }; }
  if (!w) return { ok: false, message: 'Nur lesen' };
  if (a === 'setReadKey') { props.setProperty('READ_KEY', String(p.value || '')); return { ok: true }; }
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

    function RtSyncCard({ syncStatus, onSyncNow, trip }) {
      const [cfg, setCfg] = useState(() => rtSyncCfg()); const [ro] = useState(() => rtRoCfg());
      const [draft, setDraft] = useState(() => { const c = rtJ(RT_SYNC_KEY); return c && c.key && !c.url ? c : null; });
      const [url, setUrl] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false); const [, tick] = useState(0);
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
            <details className="sp3-more"><summary><b>Weiteres Gerät verbinden</b><span className="sp3-mute"> · z. B. dein Handy</span></summary>
              <p className="sp3-txt">Öffne den Link auf dem anderen Gerät, dann ist es verbunden und lädt die Reise. Der Link enthält deinen Schlüssel: schicke ihn nur an dich selbst.</p>
              <button type="button" data-copy-pair className="v18-btn sm" onClick={() => copy(base + '#sync=' + rtEnc({ u: cfg.url, k: cfg.key, r: cfg.readKey }), 'Kopplungs-Link kopiert.')}>Kopplungs-Link kopieren</button>
            </details>
            <details className="sp3-more"><summary><b>Link für Mitreisende</b><span className="sp3-mute"> · nur ansehen</span></summary>
              <p className="sp3-txt">Mitreisende öffnen den Link und sehen immer den aktuellen Stand, ohne Konto und ohne Installation. Sichtbar sind Etappen, Hotels, Aktionen, Tagesplan, Flug- und Mietwagenzeiten. Buchungscodes, Preise, Karten, Notfallkontakte und Dokumente werden nicht übertragen.</p>
              <div className="flex flex-wrap gap-2"><button type="button" data-copy-read className="v18-btn pri sm" onClick={() => copy(base + '#lesen=' + rtEnc({ u: cfg.url, k: cfg.readKey }), 'Lese-Link kopiert. Du kannst ihn jetzt verschicken.')}>Lese-Link kopieren</button><button type="button" data-new-read className="v18-btn sm" disabled={busy} onClick={newReadKey}>Neuen Lese-Link erzeugen</button></div>
            </details>
            <button data-readonly-allow type="button" className="v18-btn sm" onClick={disconnect}>Abgleich auf diesem Gerät beenden</button>
          </> : <>
            <p className="sp3-txt">Der Abgleich hält deine Reise auf Laptop und Handy gleich und lässt Mitreisende per Link mitlesen. Die Daten liegen in deinem eigenen Google Drive. Die Einrichtung dauert etwa fünf Minuten und ist nur einmal nötig.</p>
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
