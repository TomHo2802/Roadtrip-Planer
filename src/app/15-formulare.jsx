// ===== v156: Flug, Mietwagen und Reisedaten im neuen Formularstil =====
    function RtModalForm({ title, sub, onSave, onCancel, children }) {
      return ReactDOM.createPortal(
        <div data-rt-form-modal role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,.55)', zIndex: 110, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: 12, overflowY: 'auto' }}>
          <div className="sp3" role="dialog" aria-modal="true" aria-label={title} style={{ background: '#fff', borderRadius: 18, width: '100%', maxWidth: 640, margin: 'auto', padding: 16 }}>
            {sub && <p className="sp3-hint" style={{ margin: '0 0 8px' }}>{sub}</p>}
            <SpForm title={title} onSave={onSave} onCancel={onCancel}>{children}</SpForm>
          </div>
        </div>, document.body);
    }
    const rtMoney = (v) => (v === '' || v == null ? '' : rtNum(v));
    const rtKeepLegacy = (nv, old) => (nv === '' && old && !/^\d{4}-\d{2}-\d{2}$/.test(String(old)) && !rtDeIso(old) ? old : nv);
    function RtPayFields({ item, trip }) {
      const cards = (trip.creditCards || []).map((c) => c.name).concat([RT_NO_CARD]); const names = (trip.participants || []).map((p) => p.name); const people = names.length ? names : ['Teilnehmer 1'];
      const cc = item.creditCard && !cards.includes(item.creditCard) ? [item.creditCard] : [];
      return (<>
        <SpF label="Preis ursprünglich €" name="priceOldEur" value={item.priceOldEur} type="number" />
        <SpF label="Preis aktuell €" name="priceNewEur" value={item.priceNewEur} type="number" />
        <SpF label="Preis $" name="priceUsd" value={item.priceUsd} type="number" ph="leer = aus Euro berechnet" />
        <SpF label="Vorab bezahlt" name="prepaid" value={item.prepaid || 'ja'} opts={[['ja', 'ja'], ['nein', 'nein']]} />
        <SpF label="Kreditkarte" name="creditCard" value={item.creditCard || ''} opts={[['', '— bitte wählen —']].concat(cards.concat(cc).map((c) => [c, c]))} />
        <SpF label="Bezahlt von" name="paidBy" value={item.paidBy || people[0]} opts={people.map((n) => [n, n])} />
        <SpF label="Abbuchung angekündigt" name="chargeAnnounced" type="date" free value={item.chargeAnnounced} />
        <SpF label="Karte belastet am" name="cardCharged" type="date" free value={item.cardCharged} />
      </>);
    }
    const rtPayOut = (v, old, trip) => { const o = { priceOldEur: rtMoney(v.priceOldEur), priceNewEur: rtMoney(v.priceNewEur), priceUsd: rtMoney(v.priceUsd), prepaid: v.prepaid || 'ja', creditCard: v.creditCard, paidBy: v.paidBy, chargeAnnounced: rtKeepLegacy(v.chargeAnnounced, old.chargeAnnounced), cardCharged: rtKeepLegacy(v.cardCharged, old.cardCharged) };
      if (o.priceNewEur !== '' && o.priceUsd === '') o.priceUsd = Math.round(o.priceNewEur * ((trip.meta && trip.meta.exchangeRate) || 1.09) * 100) / 100; return o; };
    function RtFlightForm({ trip, flight, isNew, onSave, onCancel }) {
      const f = flight; const dd = rtDeIso(f.departureDate), ad = rtDeIso(f.arrivalDate); const days = dd && ad ? Math.max(0, rtDayN(dd, ad)) : '';
      const save = (v) => { const dep = v.departureDate; let n = v.arrivalDays === '' ? null : Number(v.arrivalDays);
        const timeOf = (x) => rtTimeExact(String(x || '').replace(/\s*Uhr/, ''));
        if (n == null) n = dep && timeOf(v.arrivalTime) && timeOf(v.departureTime) && timeOf(v.arrivalTime) <= timeOf(v.departureTime) ? 1 : 0;
        onSave({ ...f, direction: v.direction, airline: v.airline, flightNumber: v.flightNumber, from: v.from, to: v.to, departureDate: v.departureDate, departureTime: v.departureTime, arrivalTime: v.arrivalTime, arrivalDate: dep && n > 0 ? isoAdd(dep, n) : '', bookingCode: v.bookingCode, seats: v.seats, luggage: v.luggage, notes: v.notes, ...rtPayOut(v, f, trip) }); };
      return (
        <RtModalForm title={isNew ? 'Flug anlegen' : 'Flug bearbeiten'} onSave={save} onCancel={onCancel}>
          <SpF label="Richtung" name="direction" value={f.direction} ph="z. B. Hinflug, Rückflug" />
          <SpF label="Airline" name="airline" value={f.airline} />
          <SpF label="Flugnummer" name="flightNumber" value={f.flightNumber} />
          <SpF label="Buchungscode (PNR)" name="bookingCode" value={f.bookingCode} />
          <SpF label="Von (Abflughafen)" name="from" value={f.from} place="city" />
          <SpF label="Nach (Zielflughafen)" name="to" value={f.to} place="city" />
          <SpF label="Abflugdatum" name="departureDate" type="date" inTrip value={f.departureDate} />
          <SpF label="Abflugzeit" name="departureTime" type="time" suffix=" Uhr" value={f.departureTime} />
          <SpF label="Ankunftszeit" name="arrivalTime" type="time" suffix=" Uhr" value={f.arrivalTime} />
          <SpF label="Landung" name="arrivalDays" value={days === '' ? '' : String(days)} opts={[['', 'automatisch (am Folgetag, wenn die Ankunftszeit früher ist)'], ['0', 'am selben Tag'], ['1', 'einen Tag später'], ['2', 'zwei Tage später'], ['3', 'drei Tage später']]} wide />
          <RtPayFields item={f} trip={trip} />
          <SpF label="Sitzplätze" name="seats" value={f.seats} />
          <SpF label="Gepäck" name="luggage" value={f.luggage} />
          <SpF label="Notizen" name="notes" value={f.notes} rows={2} wide />
        </RtModalForm>
      );
    }
    function RtCarForm({ trip, car, isNew, onSave, onCancel }) {
      const c = car;
      const save = (v) => onSave({ ...c, provider: v.provider, carClass: v.carClass, pickupLocation: v.pickupLocation, pickupDate: v.pickupDate, pickupTime: v.pickupTime, dropoffLocation: v.dropoffLocation, dropoffDate: v.dropoffDate, dropoffTime: v.dropoffTime, bookingCode: v.bookingCode, cancelUntil: rtKeepLegacy(v.cancelUntil, c.cancelUntil), insuranceAndToll: v.insuranceAndToll, notes: v.notes, ...rtPayOut(v, c, trip) });
      return (
        <RtModalForm title={isNew ? 'Mietwagen anlegen' : 'Mietwagen bearbeiten'} onSave={save} onCancel={onCancel}>
          <SpF label="Vermieter" name="provider" value={c.provider} />
          <SpF label="Fahrzeugklasse / Modell" name="carClass" value={c.carClass} />
          <SpF label="Abholstation" name="pickupLocation" value={c.pickupLocation} place="city" wide />
          <SpF label="Abholdatum" name="pickupDate" type="date" inTrip value={c.pickupDate} />
          <SpF label="Abholzeit" name="pickupTime" type="time" suffix=" Uhr" value={c.pickupTime} />
          <SpF label="Rückgabestation" name="dropoffLocation" value={c.dropoffLocation} place="city" wide />
          <SpF label="Rückgabedatum" name="dropoffDate" type="date" inTrip value={c.dropoffDate} />
          <SpF label="Rückgabezeit" name="dropoffTime" type="time" suffix=" Uhr" value={c.dropoffTime} />
          <SpF label="Buchungscode / Reservierungsnummer" name="bookingCode" value={c.bookingCode} wide />
          <SpF label="Kostenlos stornierbar bis" name="cancelUntil" type="date" free value={c.cancelUntil} />
          <SpF label="Versicherung, Maut, Rabattkarten" name="insuranceAndToll" value={c.insuranceAndToll} />
          <RtPayFields item={c} trip={trip} />
          <SpF label="Hinweise" name="notes" value={c.notes} rows={2} wide />
        </RtModalForm>
      );
    }
    function RtMetaForm({ trip, onSave, onCancel }) {
      const m = trip.meta || {};
      const save = (v) => onSave({ ...m, title: v.title, subtitle: v.subtitle, startLocation: v.startLocation, destination: v.destination, vehicle: v.vehicle, budget: v.budget === '' ? null : rtNum(v.budget), currency: v.currency || 'EUR', exchangeRate: rtNum(v.exchangeRate) || 1.09, startDate: v.startDate, endDate: v.endDate });
      return (
        <RtModalForm title="Reise: Titel, Zeitraum und Kurs" onSave={save} onCancel={onCancel}>
          <SpF label="Titel" name="title" value={m.title} wide />
          <SpF label="Untertitel" name="subtitle" value={m.subtitle} wide />
          <SpF label="Abreisedatum (für Countdown)" name="startDate" type="date" free value={m.startDate} />
          <SpF label="Rückreisedatum" name="endDate" type="date" free value={m.endDate} />
          <SpF label="Startort" name="startLocation" value={m.startLocation} place="city" />
          <SpF label="Ziel / Zielregion" name="destination" value={m.destination} place="city" />
          <SpF label="Fahrzeug" name="vehicle" value={m.vehicle} />
          <SpF label="Reisebudget" name="budget" type="number" value={m.budget == null ? '' : m.budget} />
          <SpF label="Währung" name="currency" value={m.currency || 'EUR'} opts={['EUR', 'USD', 'GBP', 'CHF'].map((c) => [c, c])} />
          <SpF label="Wechselkurs (1 € = X $)" name="exchangeRate" type="number" value={m.exchangeRate || 1.09} />
        </RtModalForm>
      );
    }
