# Roadtrip-Planer

## Dateien
- `index.html`, `sw.js`, `manifest.webmanifest`, `icon-192.png`, `icon-512.png`: das Programm (enthält KEINE Reisedaten)
- `roadtrip-daten.json`: deine Reisedaten (nicht ins Internet stellen, sondern nach Google Drive)

> Wichtig: `roadtrip-daten.json` ist der Stand der Datei v14. Hast du in v14 danach noch am Laptop geändert,
> exportiere dort zuerst unter „Offline-Tresor & Cloud“ die Daten als JSON und nimm diese Datei statt der mitgelieferten.

## 1. Programm online stellen (GitHub Pages, einmalig)
1. Account auf github.com anlegen (kostenlos).
2. Oben rechts „+“ → „New repository“. Name z. B. `roadtrip`. Sichtbarkeit **Public**. „Create repository“.
3. „uploading an existing file“ anklicken und diese 5 Dateien hochziehen: `index.html`, `sw.js`, `manifest.webmanifest`, `icon-192.png`, `icon-512.png`.
   (NICHT `roadtrip-daten.json` hochladen.) „Commit changes“.
   Hinweis: `index.html` ist ca. 5,7 MB groß, das ist für GitHub in Ordnung.
4. Im Repository: Settings → Pages → „Deploy from a branch“ → Branch `main`, Ordner `/ (root)` → Save.
5. Nach 1–2 Minuten steht dort der Link, z. B. `https://DEINNAME.github.io/roadtrip/`.

Updates später: im Repository `index.html` (und ggf. weitere Dateien) neu hochladen und ersetzen.
Die Handys holen sich die neue Version automatisch, sobald sie online sind.

## 2. Daten nach Google Drive
`roadtrip-daten.json` in einen Drive-Ordner legen. Mit „Google Drive für Desktop“ liegt der Ordner auch als normaler Ordner auf dem Laptop.

## 3. Laptop (Planung), Chrome oder Edge
1. Link öffnen. Es erscheint der Startbildschirm.
2. „Datei verbinden“ und die `roadtrip-daten.json` im Drive-Ordner wählen.
3. Ab jetzt wird jede Änderung automatisch in diese Datei zurückgeschrieben (und über Drive synchronisiert).
4. Nach einem Browser-Neustart einmal unter „Offline-Tresor & Cloud“ → „Verbindung erneuern“ klicken (Sicherheitsabfrage von Chrome).
5. Optional: In Chrome oben rechts „App installieren“.

## 4. Handys (Nur lesen)
1. Link im Browser öffnen (iPhone: Safari, Android: Chrome).
2. „Reisedaten-Datei laden“ → „Datei auswählen“ → Google Drive → `roadtrip-daten.json`. Häkchen „Nur lesen“ bleibt gesetzt.
3. Danach „Zum Home-Bildschirm“ hinzufügen:
   - iPhone: Teilen-Symbol → „Zum Home-Bildschirm“
   - Android: Menü (⋮) → „App installieren“ / „Zum Startbildschirm“
4. Wichtig: Die App einmal mit Internet öffnen, damit sie sich offline speichert. Danach läuft sie auch ohne Netz.
5. Nach Planänderungen: „Offline-Tresor & Cloud“ → „Datendatei neu laden“ und die aktuelle Datei aus Drive wählen.

## Grenzen
- Karte, Kartenkacheln, Wikipedia-Vorschläge und Routenberechnung brauchen Internet. Alles andere läuft offline.
- Dokumente (PDF/Fotos) bleiben im jeweiligen Browser und sind nicht in der JSON-Datei. Auf den Handys also eigene Kopien der Tickets speichern.
- Handy-Daten werden nicht automatisch aktualisiert, sondern per „Datendatei neu laden“.
- Lösche auf einem Handy nicht die Browser-/Website-Daten, sonst muss die Datei neu geladen werden.

## Neu in v16
1. Dokumente in der Datei
   Organisation → Dokumente: hochgeladene PDFs/Fotos werden zusammen mit den Reisedaten in roadtrip-daten.json gespeichert (am Laptop automatisch, wenn die Datei verbunden ist).
   Auf den Handys kommen die Dokumente mit „Datendatei neu laden“ und liegen danach offline vor. Dort kannst du sie nur ansehen.
   Ohne verbundene Datei: Offline-Tresor & Cloud → „Daten + Dokumente als JSON speichern“.
   Dokumente aus v15 (nur lokal im Browser) werden beim nächsten Speichern in die Datei übernommen, sobald du am Laptop etwas änderst oder „Jetzt speichern“ klickst.
2. Mehrere Reisen
   Offline-Tresor & Cloud → „Meine Reisen“: zeigt die geöffnete Reise und alle weiteren auf diesem Gerät.
   „Wechseln“ sichert die aktuelle Reise samt Dokumenten und öffnet die andere.
   „Reise aus Datei laden“: andere Reisedatei aus Drive öffnen. Gehört die Datei zur selben Reise, ersetzt sie deren Stand (so holst du Änderungen aufs Handy); sonst wird eine zweite Reise angelegt.
   Laptop: „Reise per Datei verbinden“ verbindet die Datei der Reise für automatisches Speichern. Jede Reise merkt sich ihre eigene Datei.
   Eine Reise = eine JSON-Datei, z. B. roadtrip-florida.json, roadtrip-kanada.json in Drive.
   Auf einem leeren Gerät oder nach „Neue / andere Reise“ erscheint der Startbildschirm mit der Liste der gespeicherten Reisen.
3. Update
   Programm-Update wie gehabt: index.html (und sw.js) im GitHub-Repository ersetzen. Reisen und Dokumente auf den Geräten bleiben erhalten.

## Neu in v17 (Online-Funktionen)
1. Wetter: Vorhersage pro Etappenort und Tag (Open-Meteo, bis 16 Tage voraus), mit Regenwahrscheinlichkeit, Wind, UV. An der Küste zusätzlich Wassertemperatur und Wellenhöhe (bis 8 Tage voraus). Das        Wetter steht auch in Tagesplan und Heute. Zuletzt geladene Daten bleiben offline gespeichert. Liegt die Reise weiter als 16 Tage entfernt, zeigt die App eine Vorschau der nächsten Tage am Ort.
2. Unterwegs:
   Wo bin ich: Standort per GPS (funktioniert auch offline), Entfernung und grobe Fahrzeit zum Hotel und zu den nächsten Zielen, Navi-Button. „Genaue Fahrzeit“ rechnet online.
   In der Nähe: Tankstelle, Supermarkt, Apotheke, Toilette, Essen, Geldautomat um deinen Standort oder ein Hotel (OpenStreetMap).
3. Wechselkurs: aktueller EUR/USD-Kurs (EZB), Umrechner, Übernahme als Budget-Kurs (nur am Laptop).
4. Organisation → Teilen: erzeugt einen Link mit einem Kompaktplan (ohne Preise, Kreditkarten, Notizen, Dokumente), optional mit Notfallnummern und Buchungscodes. Wer den Link öffnet, kann den Plan als     Reise übernehmen (nur lesen). Zusätzlich ein QR-Code zur App. Der Link ist etwa 8.000–9.000 Zeichen lang, ein QR-Code für den ganzen Plan ist zu klein dafür.
   Die Tab-Nummern haben sich verschoben (jetzt 12 Tabs).
5. Entfernt: ein fremdes Statistik-Skript von Cloudflare, das in der Originaldatei steckte und bei jedem Start eine Verbindung aufbaute.
Hinweis: Die Server von OpenStreetMap, Open-Meteo, Frankfurter und OSRM sind kostenlose Dienste ohne Zusage. Fallen sie aus, zeigt die App eine Meldung und läuft sonst normal weiter.

## Neu in v18 – neues Layout
1. 5 Bereiche statt 12 Tabs: Heute · Planen (Etappen, Tagesplan, Karte) · Buchungen & Budget (Flug & Mietwagen, Karten & Notfall, Budget) · Unterwegs (Wo bin ich, 1-Klick Navi, Wetter, US-Tools) · Mehr     (Organisation, Reisen & Daten).
2. Am Laptop: Seitenleiste links mit Reisetitel, Countdown, Speicherstatus und „Reise wechseln“. Am Handy: untere Leiste mit genau 5 Punkten.
3. Heute: Tageschips zum Wischen, Karte „Als Nächstes“ mit Navigation, darunter der Tagesablauf.
4. Etappen sind beim Öffnen eingeklappt; ein Klick auf die Übersicht öffnet die Etappe.
5. Reisen & Daten: Reisen und Datei-Verbindung oben, Sicherungen/Export unter „Erweitert“.
6. Behoben: leere Leiste und fehlende Etappen-Übersicht im Nur-Lesen-Modus am Handy, mehrzeilige Tagesauswahl.

## Neu in v19 – ruhigere Optik (Farbe: edles Blau)
Einheitliche Farben: weiße Karten, Blau als Akzent; Rot/Gelb/Grün nur noch als Signalfarben.
Etappen-Köpfe und Zeitstrahl hell statt dunkelblau; Budget-Kacheln neutral, nur die Gesamtsumme hervorgehoben.
Weniger Emojis in Überschriften und Buttons (Wetter-, Kategorie- und Karten-Symbole bleiben).
Einheitliche Buttons (Blau), keine Monospace-Schrift, Mindestschrift 11 px, Reisetitel und Datum in der Seitenleiste getrennt.
Update wie gehabt: index.html und sw.js ersetzen (Cache roadtrip-v19).

## Neu in v20 – Startassistent und Etappen-Finder
Startassistent: Das Enddatum kann nicht vor dem Startdatum liegen. Alternativ gibst du die Anzahl der Reisetage ein, das Enddatum wird berechnet (und umgekehrt). Bei der Zahl der Reisenden erscheinen gleich Namensfelder; leere Felder werden „Reisende 1, 2 …“.
Nächste Etappe finden (Planen → Etappen): Wähle die Etappe, von der du startest, und begrenze nach Entfernung (km) oder Fahrzeit (Std.), optional mit Mindestwert. Die App schlägt Städte vor, die dazu passen (OpenStreetMap, Fahrstrecken über OSRM; Internet nötig). „Übernehmen“ trägt Zielort, Strecke, Fahrzeit und GPS in die folgende Etappe ein, oder legt eine neue an. Danach beliebig oft für die nächste Etappe wiederholen.
Der GPS-Punkt ist der Ortsmittelpunkt, nicht das Hotel – bitte später durch die Hoteladresse ersetzen.

## v21
Etappen-Finder robuster: Die Ortssuche fragt zuerst nur Städte mit Einwohnerzahl ab (schnell, auch bei 300 km Radius), dann bei Bedarf alle Großstädte. Bei einem Fehler zeigt die Meldung jetzt die technische Ursache.

## v22
Unten in der Seitenleiste steht jetzt „Version 22“, damit du siehst, welche Programmversion läuft. Zeigt die App eine ältere Version, einmal neu laden (am Handy: App schließen und neu öffnen) oder den Browser-Cache der Seite leeren.

## v23
Ortssuche im Etappen-Finder nutzt jetzt zwei Quellen parallel: Wikidata (Städte mit Einwohnerzahl, schnell) und OpenStreetMap/Overpass (leichtere Abfrage). Ergebnisse werden zusammengeführt; es genügt, wenn eine der beiden Quellen antwortet.

## v24
Etappen-Finder: Bereichs-Regler mit zwei Punkten (0–750 km bzw. 0–10 Std.): linker Punkt = Mindestabstand, rechter Punkt = Höchstabstand.
Kompassrose: Himmelsrichtung antippen (N, NO, O, SO, S, SW, W, NW); „alle“ in der Mitte hebt die Auswahl auf. Gesucht wird grob in diese Richtung (±35°).

## v25
Etappen-Finder: Regler-Punkte sitzen exakt auf der Linie.
Nur noch „interessante“ Orte: Wikidata-Treffer brauchen Einwohnerzahl und mehrere Sprachversionen bei Wikipedia (keine Statistik-Orte ohne Bedeutung); OpenStreetMap-Treffer nur Städte, Orte ab 10.000 Einwohnern oder mit Wikipedia-Eintrag. Orte, deren Mittelpunkt mehr als 2,5 km vom Straßennetz entfernt liegt, werden aussortiert (die „Punkte in der Botanik“).

## v26
Etappen-Finder mit Bild und Karte: links die gefundenen Orte als Karten mit Foto (Wikimedia Commons bzw. Wikipedia), Entfernung, Fahrzeit, Einwohnerzahl und Kurzbeschreibung; rechts eine Karte mit dem Routenabschnitt vom Startort zum gewählten Ort. Ort anklicken (Liste oder Karte) wählt ihn aus, „Übernehmen“ trägt ihn als Etappe ein. Am Handy steht die Karte über der Liste.
Fotos und Karte brauchen Internet; ohne Foto erscheint ein Platzhalter, ohne Routing eine gestrichelte Luftlinie.

## v27
Etappen-Finder: Treffer sind standardmäßig nach Entfernung sortiert (nah → weit); umschaltbar auf „Größte zuerst“. Es werden bis zu 40 Orte geladen.
Filter-Buttons (mit Trefferanzahl): Größe (Großstadt / Stadt / Kleinstadt, untereinander „oder“), dazu Am Wasser, Bekannt, Hauptstadt, Höhenlage, Mit Foto (alle „und“). „Zurücksetzen“ löscht die Auswahl. Liste und Karte zeigen nur die passenden Orte.
Eigenschaften stammen aus Wikidata; Orte, die nur aus OpenStreetMap stammen, haben keine Angabe zu „Am Wasser“, „Hauptstadt“ oder „Höhenlage“ und fallen bei diesen Filtern heraus.

## v28
Etappen-Finder: neue Filter nach Eigenschaften (aus OpenStreetMap, werden nach der Suche im Hintergrund geladen, solange zeigen die Buttons „…“):
Strand – Sandstrand höchstens ca. 4 km vom Ort
Nationalpark / Natur – Nationalpark im Umkreis von 25 km oder Naturschutzgebiet im Umkreis von 8 km
See / Fluss / Wasserfall – Gewässer oder Wasserfall in der Nähe
Freizeitpark / Zoo – auch Aquarium, im Umkreis von 10 km
Viele Sehenswürdigkeiten – mindestens 15 Attraktionen und historische Orte im Umkreis von 2,5 km
Daneben bleiben die Größenfilter (Großstadt / Stadt / Kleinstadt). Zutreffende Eigenschaften stehen als Etiketten an jedem Ort.

## v29 – Etappen-Assistent, Schritt 1 „Weg“
Bei jeder Etappe steht unter der Kopfzeile eine Leiste Assistent: ① Weg · ② Hotel · ③ Vor Ort (② und ③ folgen in den nächsten Versionen).
① Weg: „Ziele suchen“ lädt die Strecke vom Ziel der vorigen Etappe zum Ziel dieser Etappe und sucht bekannte Orte entlang der Straße (Sehenswürdigkeiten, Natur & Aussicht, Museen, Freizeit, Städte). Zu jedem Ziel steht der Umweg in Minuten; Filter nach Art, Regler „Umweg höchstens“, Sortierung in Fahrtreihenfolge oder nach kleinstem Umweg. Links Fotos, rechts die Karte; bei Auswahl zeigt die Karte die Fahrt über den Stopp.
Ein Fortschrittsbalken in % zeigt die Teilschritte (Route, Orte pro Streckenabschnitt, Fotos, Umwege) mit Abbrechen-Button. Ergebnisse werden 30 Tage auf dem Gerät zwischengespeichert, ein zweiter Aufruf dauert nur Sekunden.
„Als Stopp übernehmen“ trägt das Ziel unter „Weg zum Hotel“ der Etappe ein (Aufenthalt vorbelegt mit ca. 1 Std., danach anpassbar).
Start ist das Hotel/Ziel der vorigen Etappe, Ziel das Hotel dieser Etappe (sonst werden die Ortsnamen gesucht).

## v30
„Ziele auf dem Weg“ nutzt jetzt Wikidata (Abschnitt für Abschnitt entlang der Route) statt Overpass.
„Neu suchen“ umgeht den Zwischenspeicher und startet wirklich eine neue Suche.
Leere oder unvollständige Ergebnisse werden nicht mehr gespeichert; Fehler werden im Panel angezeigt.
Prüfen: In der Seitenleiste muss „Version 30“ stehen (sonst alte Version im Cache: Seite neu laden).

## v31
Jede Station beim Etappen-Assistenten hat „Mehr anzeigen“ mit ausführlicher Beschreibung (Wikipedia, Quelle verlinkt).
Beim Übernehmen als Zwischenstopp wird dieser Text samt Quelle in die Notizen geschrieben.

## v32
Fix: In der Assistenten-Leiste gibt es jetzt „Details anzeigen/ausblenden“ – die Etappe lässt sich auch bei geöffnetem Assistenten öffnen (Panel schließt sich dabei, Etappe wird ins Bild gescrollt).
② Hotel: Unterkünfte aus OpenStreetMap (bis 8 km), Filter Typ/Sterne/Entfernung/WLAN/Merkliste, Sortierung, eigene Felder für Preis und Bewertung (werden auf diesem Gerät gespeichert), Links zu Booking (mit Reisedaten und Personenzahl) und Google, „Als Hotel übernehmen“ (Name, Adresse, GPS, Preis × Nächte, Bewertung, Links).
③ Vor Ort: bekannte Orte im Umkreis (Wikidata/Wikipedia) mit Foto, Beschreibung, Filter, Umkreis, „Zu Aktionen hinzufügen“ (bei mehreren Nächten Tag wählbar).
Übernommene Karten zeigen „✓ Übernommen“.

## v33
Hotelsuche robuster: kleinere Abfrage (6 km), zweiter Versuch mit 3,5 km, zusätzliche Overpass-Server und als Ersatz Nominatim, wenn Overpass nicht antwortet (Hinweis in der Liste).
Neue Kategorie „Shopping“ (Einkaufszentren, Outlets, Kaufhäuser, Märkte) bei ① Weg und ③ Vor Ort.

## v34
Wird ein Punkt auf der Karte angeklickt (Weg, Hotel, Vor Ort), scrollt die Liste zur ausgewählten Karte.

## v35
- „Details anzeigen/ausblenden“ überarbeitet: Die Suche (Weg, Hotel, Vor Ort) bleibt beim Umschalten erhalten. Die Etappen-Details erscheinen direkt unter der Assistenten-Leiste, das Suchfeld darunter.

## v36
- Der Assistent (Weg, Hotel, Vor Ort) erscheint jetzt ganz oben in der Etappe, direkt unter der Kopfzeile. Beim Einblenden der Details scrollt die Seite zu den Etappen-Details.

## v37 – Hell / Dunkel / Automatisch
- Neuer Schalter „Darstellung“: in der Seitenleiste (Hell · Auto · Dunkel), am Handy oben in der Kopfzeile (tippen wechselt Hell → Dunkel → Auto).
- Dunkel = Dark-Glass-Optik (dunkler Hintergrund, halbtransparente Karten, abgedunkelte Karte). Auto folgt der Einstellung des Geräts. Die Wahl wird pro Gerät gespeichert.
- Beim Drucken wird immer die helle Darstellung verwendet.

## v38
- Dunkle Darstellung freundlicher: hellere blaue Grundfarbe, kräftigere Farbverläufe, hellere Karten und Ränder, lebendigere Buttons.

## v39
- Dunkle Darstellung: bessere Lesbarkeit. Karten sind jetzt dunkel-transluzent statt hell, Texte heller und mit hohem Kontrast (geprüft nach WCAG-Richtwert 4,5:1 über alle Bereiche).

## v40
- Dunkle Darstellung: die dezenten Hintergrundfarben aus dem hellen Modus (gelb bei „Weg“, grün bei „Aktionen“, blau/grau bei Hotel, Warnhinweise usw.) bleiben erhalten, nur abgedunkelt und leicht transparent.

## v41 – ruhiger Dunkelmodus und Demo-Reise
- Dunkel überarbeitet: kein Glaseffekt mehr, ruhige Flächen in Dunkelblau/Grau, klare Ränder, sehr gut lesbare Schrift (Kontrast geprüft).
- In der Etappe sind „Weg zum Hotel“ (Gold), „Hotel“ (Blau) und „Aktionen vor Ort“ (Grün) deutlich voneinander abgesetzt (Farbe, Randstreifen, Kopfzeile).
- Demo-Reise „Florida Rundreise (Demo)“ ist ins Programm eingebaut (anonymisiert: keine echten Namen, Kartendaten oder Buchungscodes). Öffnen: Startbildschirm „Demo-Reise ausprobieren“ oder Mehr → Reisen & Daten → „Demo-Reise“. Die Demo darf beliebig geändert werden. Zurücksetzen auf den Ursprungszustand: gelbes „Zurücksetzen“ in der Seitenleiste oder Mehr → Reisen & Daten. Echte Reisen bleiben unberührt (sie werden gesichert und stehen in der Liste „Meine Reisen“).

## v42
- Dunkelmodus: In „Weg“, „Hotel“ und „Vor Ort“ ist nur der Bereichshintergrund gelb, blau oder grün, die Kacheln darin sind neutral dunkel (wie im hellen Modus). Statusfarben (ja/nein, Buttons) bleiben erhalten.

## v43

- **Dunkelmodus:** Die Etappen-Bereiche (Weg / Hotel / Vor Ort) behalten ihren gelben, blauen bzw. grünen Hintergrund, die Kacheln darin sind einheitlich grau mit hellem, gut lesbarem Text.
- **Neuer Reiter Planen → Übersicht:**
  - **Reisetage im Überblick:** Zeitleiste mit allen Tagen, Fahrzeit, Hotelwechsel, freien Tagen, Aktionen und Wetter. Kennzahlen oben (Reisetage, Fahrzeit gesamt, Hotelwechsel, lange Fahrtage).
  - **Fahrzeit-Warnung:** Grenze pro Tag einstellbar (Standard 5 Std., wird in der Reise gespeichert). Tage darüber werden rot markiert; Check-in-, Dunkelheits- und Mitternachtswarnungen werden pro Tag angezeigt.
  - **Regenplan:** Pro Tag eine Ausweichliste (eigene Ideen, Übernahme aus den Aktionen vor Ort, Indoor-Suchlinks zum Hotel). Sagt die Wettervorhersage Regen (ab 60 %) voraus, wird der Tag markiert und die Liste automatisch geöffnet.
  - **Gesamtkarte:** Alle Etappen in verschiedenen Farben, Hotels nummeriert; Ebenen (Etappen / Hotels / Stopps / Aktionen) und einzelne Etappen ein- und ausblendbar; „Straßenverlauf laden“ zeichnet die echte Route (sonst gestrichelte Luftlinie).

## v44

- **Dunkelmodus:** Der Abstands-Schieberegler in „Nächste Etappe finden“ ist wieder gut sichtbar (Spur, Füllung, beide Punkte, Skala).
- **Regenplan leichter zu finden:** Der Button „☔ Regenplan“ steht jetzt auch an jedem Tag im Tagesplan (Planen → Tagesplan), zusätzlich zur Übersicht. Die Übersicht hat einen Hinweis dazu.

## v45

- **Reise-Assistent (Wizard):** Button „Reise-Assistent“ in der Seitenleiste und oben im Reiter Etappen. Er führt in zwei Phasen durch die Planung:
  - **Grundrahmen:** 1. Reise & Zeitraum, 2. Reisende & Budget, 3. An- & Abreise (inkl. maximaler Fahrzeit pro Tag).
  - **Etappen:** 4. Route festlegen (Orte und Nächte, Datum werden automatisch berechnet, Nächte-Bilanz gegen die Reisedauer), 5. Etappen im Detail (Strecke, Fahrzeit, Hotel; Assistenten für Ziele, Hotels und Vor-Ort-Aktionen öffnen sich direkt in der Etappe, ein Button bringt zurück), 6. Prüfen & fertig (Check mit Direktsprung).
  - Jeder Schritt wird beim Weitergehen gespeichert; „Später weitermachen“ merkt sich die Stelle. Bestehende Hotels, Aktionen und Datumszusätze bleiben erhalten.
- **Neue Reise:** Der bisherige Startdialog legt keine Tages-Etappen mehr an, sondern öffnet danach den Reise-Assistenten bei „Route festlegen“.
- **Fix:** Neue Etappen mit leeren Hotelfeldern wurden bei gesetztem Reisezeitraum fälschlich als „Datum außerhalb der Reise“ abgelehnt.

## v46

- **Reise-Assistent vereinfacht (5 statt 6 Schritte):**
  - **Reise & Zeitraum:** Erster Tag und Zahl der Übernachtungen eintragen (oder Enddatum). Die Etappen ergeben sich daraus: eine Etappe pro Nacht.
  - **Reisende & Start:** Reisende, Budget, Start/Ziel und maximale Fahrzeit auf einer Seite.
  - **Etappen benennen:** Nur noch die Orte eintragen. Verlängerst du eine Etappe mit „+“, fragt der Assistent, welche andere Etappe mit einer Nacht dafür entfallen soll; die Reisedauer bleibt gleich. Mit „−“ wird die freie Nacht zu einer neuen Etappe.
  - **Hotel & Aktivitäten:** Pro Etappe ein Hotel (auch bei mehreren Nächten). Bei Etappen mit mehreren Nächten werden die einzelnen Tage nur mit Aktivitäten geplant, jeweils pro Tag mit Datum; Aktivitäten lassen sich auf einen anderen Tag verschieben.
  - **Prüfen & fertig:** wie bisher, zusätzlich Hinweis auf fehlende Orte.

## v47

- **Etappen wieder wie in v43:** Der Startdialog „Neue Reise“ legt wieder eine Etappe pro Reisetag an (Vorschau, Bestätigung und Datumsformat wie in v43) und öffnet den Reise-Assistenten nicht mehr automatisch. Der Assistent bleibt über den Button „Reise-Assistent“ erreichbar; im Schritt „Etappen benennen“ legt „Etappe(n) für freie Nächte anlegen“ bei Bedarf Etappen an.
- **Etappe als eigene Seite:** In der Etappenliste zeigt jede Etappe nur noch eine Zeile mit Weg, Hotel und Aktionen und den Button „Etappe öffnen“. Die geöffnete Etappe hat oben die Reiter Weg / Hotel / Vor Ort / Alles, „← Alle Etappen“ und Vorherige/Nächste. Die Assistenten (Ziele, Hotels, Unternehmungen) stehen direkt im jeweiligen Abschnitt. Der Reise-Assistent und die Etappen-Übersicht öffnen ebenfalls diese Seite.
- **Weniger Hauptpunkte:** Die Navigation hat nur noch Planen, Buchen und Unterwegs (dort jetzt auch „Heute“). Organisation und Reisen & Daten liegen unter dem Zahnrad „Einstellungen“ in der Seitenleiste bzw. „Optionen“ in der unteren Leiste am Handy.
- **Dunkelmodus:** Die Kostenkacheln im Budget waren kaum lesbar und sind jetzt grau mit hellem Text; die Nummer im Hotel-Abschnitt hat mehr Kontrast.

## v48

- **An- und Rückreise:** Auf der Etappenseite (Reiter „Weg“) zeigt die erste Etappe die **Anreise** vom Heimatort und die letzte Etappe die **Rückreise** zum Heimatort. Aus den eingetragenen Flügen (Buchungen → Flug & Mietwagen, „Hinflug“ bzw. „Rückflug“) berechnet der Planer die Reisedauer inklusive Umstieg, die Ankunft in Ortszeit und die **Zeitverschiebung** (inklusive Sommer-/Winterzeit). Reisedauer, Zeitverschiebung und eine Notiz lassen sich unter „Angaben anpassen“ überschreiben. Der Heimatort kommt aus „Start / Abflughafen“ im Reise-Assistenten, sonst aus dem ersten Hinflug.

## v49
- Beim Speichern einer Etappe (Grunddaten bearbeiten) werden alle folgenden Etappen neu durchgerechnet: Datum = Reisebeginn + Nächte (z. B. 05.11. + 2 Nächte → nächste Etappe ab 07.11.).
- Der Startort jeder folgenden Etappe wird automatisch auf den Zielort der vorherigen gesetzt.
- Der Rückreisetag bekommt keine eigene Etappe mehr (keine Übernachtung); neue Reisen legen Tage − 1 Etappen an. Die Rückreise steht in der letzten Etappe.
- Wird die im Startdialog angegebene Reisedauer durch zusätzliche Nächte überschritten, erscheint eine Meldung; die Reise verlängert sich (Enddatum wird angepasst), es wird nichts gelöscht.

## v50
- Die letzte Etappe (Rückreise) bleibt erhalten. Sie hat keine Übernachtung: Hotel und „Vor Ort“ sind für sie ausgeblendet; „Punkte auf dem Weg“ und die Rückreise-Angaben bleiben.
- Neue Reisen legen Etappen pro Kalendertag an; die letzte ist die Rückreise zum Startort.
- Entfernung (km) und voraussichtliche Fahrzeit lassen sich pro Etappe („Entfernung & Fahrzeit ermitteln“ im Abschnitt Weg) oder für alle offenen Etappen auf einmal (oben in der Etappen-Liste) berechnen. Benötigt Internet; vorhandene Angaben werden bei „für alle“ nicht überschrieben.
- Bestehende Planungen ohne Rückreise-Etappe: einmalige Rückfrage, ob sie ergänzt werden soll (Start = letztes Ziel, Ziel = Startort). Bestehende Etappen bleiben unverändert.

## v51
- Die Rückreise-Etappe zeigt in der Kopfzeile keine Übernachtung mehr an.

## v52
- Sehenswürdigkeiten-Suche (Vor Ort und Auf dem Weg): Treffer werden jetzt nach Art des Ortes (Wikidata: Sehenswürdigkeit, Museum, Schloss, Park, Strand, Nationalpark …) gefiltert und nach Bekanntheit sortiert. Unbekannte Objekte ohne passende Art werden ausgeblendet.
- Die Liste zeigt zuerst die 10 besten Treffer, „Mehr anzeigen“ lädt jeweils 10 weitere nach (Karte folgt der Liste).
- Neu: „Nach Namen suchen“ in beiden Suchen – findet auch bekannte Orte, die in der Vorschlagsliste fehlen (mit Foto, Entfernung und Übernahme in die Etappe).
- Alte gespeicherte Suchergebnisse werden nicht mehr verwendet; mit „Neu suchen“ gibt es die verbesserte Liste.

## v53 – Aufräumen: doppelte Funktionen zusammengelegt
- **Reise & Zeitraum:** Der Link „Datum & Kurs ändern“ in der Seitenleiste heißt jetzt „Reise & Zeitraum ändern“ und öffnet den Reise-Assistenten bei Schritt 1. Der Reisedatum-Chip oben öffnet weiterhin den kleinen Dialog (inkl. Wechselkurs).
- **Übersicht:** zeigt nur noch Tage mit Hinweisen (lange Fahrt, Warnung, Regen, freier Tag); „Alle Tage zeigen“ blendet den Rest ein, „Tagesplan öffnen“ springt zum vollständigen Ablauf. Die Gesamtkarte ist in den Tab Karte umgezogen; in der Übersicht führt ein Knopf dorthin.
- **Karte:** unter der Routenkarte steht jetzt auch die Gesamtkarte der Reise (Ebenen, Straßenverlauf).
- **Rechner & Listen (früher US-Tools):** „Alle Etappen-Distanzen“ entfällt (Entfernungen stehen in Etappen und Übersicht). Der Wechselkurs ist von „Wo bin ich“ hierher gezogen. Checkliste und Packliste stehen zusammen auf dieser Seite; der Tab „Organisation“ entfällt.
- **Karten & Notfall:** zeigt pro Karte nur noch Kreditrahmen und Konditionen; Belastungen und freier Rahmen stehen im Budget (Link „Belastungen im Budget“).
- **Heute:** Die Notfallnummern-Liste ist durch einen Knopf zu „Karten & Notfall“ ersetzt.
- Bewusst unverändert: „Nächste Etappe finden“ und die Vorschläge in der Karte (verschiedene Aufgaben, Merkliste), „In der Nähe“ (Tankstelle, Supermarkt usw., keine Sehenswürdigkeiten).

## v54
- **Buchungen:** Der Tab (früher „Flug & Mietwagen“) beginnt jetzt mit „Hotels (aus der Planung)“. Jede Etappe mit Übernachtung erscheint als Zeile: ohne Preis rot „Nicht gebucht“, mit Preis grün „Gebucht“. Der Preis lässt sich direkt in der Zeile eintragen; „In Etappe öffnen“ springt zum Hotel der Etappe.
- **Reisen ohne Flug/Mietwagen:** Anreise und Rückreise in der ersten und letzten Etappe erscheinen nur, wenn unter Buchungen Flug- oder Mietwagen-Daten eingetragen sind. Mit Mietwagen steht dort Abholung bzw. Rückgabe, Reisedauer und Zeitverschiebung nur bei Flügen. Das Badge „Anreise“ in der Übersicht erscheint nur bei eingetragenem Hinflug.
- **Packliste:** Neuer Knopf „Packliste vorschlagen“ (Rechner & Listen → Packliste). Erstellt aus Reisedauer, Jahreszeit/Temperatur (Vorhersage, sonst Schätzung), Flug oder Auto, Ziel, Aktivitäten und Mitreisenden eine Liste, je Person und gemeinsam. Vorhandene Einträge bleiben, nichts wird doppelt angelegt.

## v55
- **Karten nur mit letzten 4 Ziffern:** Im Karten-Dialog ist nur noch „Letzte 4 Ziffern“ möglich; es gibt kein Feld für Prüfnummer (CVC). Bereits gespeicherte längere Nummern und Prüfnummern werden beim Laden automatisch auf die letzten 4 Ziffern gekürzt bzw. entfernt (mit Hinweis).
- **Ablaufwarnung:** Läuft eine Karte vor, während oder bis 30 Tage nach der Reise ab, erscheint eine rote bzw. gelbe Meldung (Etappen, Übersicht, Buchungen, Karten).
- **Reisevorlage:** Unter Karten & Notfall und Reisen & Daten gibt es „Als Vorlage speichern“ und „Vorlage laden …“. Die Vorlage enthält nur Karten (Name, letzte 4 Ziffern, Ablaufdatum, Limit, Gebühren, Bedingungen), Mitreisende und Notfallnummern, keine Etappen oder Buchungen. Beim Laden wird nichts doppelt angelegt. Die Datei nicht auf GitHub hochladen.

## v56
- Hotel-Kacheln: Frühstück, Parken und Vorab bezahlt lassen sich wieder per Klick zwischen „ja“ und „nein“ umschalten. Die Kreditkarte wird in der Kachel aus den angelegten Karten ausgewählt (Auswahlliste); ohne angelegte Karten erscheint ein Hinweis.
- Die Meldung „Reisedauer überschritten“ erscheint nur noch, wenn eine Änderung die Nächte tatsächlich erhöht, nicht mehr bei jedem Speichern einer Etappe.

## v57
- Die Kreditkarte in der Hotel-Kachel ist wieder nur anzeigend und wird im Bearbeiten-Dialog gewählt (Frühstück, Parken, Vorab bez. bleiben per Klick umschaltbar).
- Fehler behoben: Im Bearbeiten-Dialog wurde bei Hotels ohne Karte die erste Karte nur angezeigt, aber nicht gespeichert. Die Auswahl beginnt jetzt mit „— bitte wählen —“, und die gewählte Karte erscheint danach in der Kachel.

## v58
**Unterwegs auf dem Handy, für Google und Apple:**
- **Heute** ist Startseite, sobald das heutige Datum in der Reise liegt. Oben "Als nächstes" mit Navigation, direkt darunter vier große Schnellzugriffe: Hotel, Parkplatz, Notfall, Wetter. Der Tagesplan ist einklappbar (heute standardmäßig eingeklappt), vergangene Punkte erscheinen grau.
- **Navi** zeigt standardmäßig nur die aktuelle Etappe (außerhalb der Reise: alle). Schnellfilter Hotel / Parken / Stopps / Vor Ort, Suche, Auswahl "Alle Etappen".
- **Kompakte Karten:** ein Name plus Knopf "Navigation". Mit "▾" erscheinen Google Maps, Apple Karten, GPS, Adresse und Copy GPS.
- **Karten-Dienst:** automatisch (iPhone/iPad/Mac = Apple Karten, sonst Google Maps), umschaltbar auf Google oder Apple. Die Wahl gilt auch für "Navigation starten" und die Schnellzugriffe.
- Mobil mehr Abstand unten, damit die untere Leiste nichts verdeckt.

## v59
**Ansicht Handy / Tablet / Laptop:** Die App erkennt automatisch (Bildschirmbreite und Touch) ob sie auf Handy, Tablet oder Laptop läuft. Unter Optionen gibt es "Ansicht für Unterwegs": Automatisch / Handy / Tablet / Laptop, falls die Erkennung falsch liegt. Heute und Navi nutzen auf Tablet und Laptop mehrere Spalten, auf dem Handy bleibt es eine Spalte. Das Layout wird als Nächstes feinjustiert.

## v60
**Neues Design-System und Icons:**
- Einheitliche Grundlage: Farben, Schrift (System-Schrift wie in nativen Apps), Abstände, Schatten, Rundungen, Fokus-Rahmen und Eingabefelder.
- Sanfte Übergänge beim Seitenwechsel und beim Antippen. Mit "Bewegung reduzieren" im Gerät werden sie abgeschaltet.
- Mobil: Kopf- und Fußleiste leicht durchscheinend, Sicherheitsbereich (Notch, Home-Balken) berücksichtigt, kein automatisches Hineinzoomen auf iPhones beim Tippen in Felder.
- Emojis in der Oberfläche (Hotel, Parken, Notfall, Navi, Flagge usw.) sind durch einheitliche Linien-Icons ersetzt, auch im Dunkel-Modus.
- Wetter- und Ausflugs-Symbole der Daten bleiben bewusst unverändert.

## v61
**App-Verhalten und klarere Seiten:**
- Auf dem Handy öffnen sich Dialoge als Bottom-Sheet von unten (mit Griff). Nach unten wischen schließt sie. Auf großen Bildschirmen bleiben sie mittig.
- Die Kopfleiste wird beim Scrollen kompakt und bekommt einen feinen Schatten.
- Platzhalter-Balken statt "Lade …" bei Wetter und Wechselkurs.
- Leere Zustände einheitlich mit Icon, Titel, kurzem Text und, wo sinnvoll, einem Knopf (Navi, Heute, Tagesplan, Packliste).
- Lange Erklärtexte (z. B. beim Tagesplan) sind hinter "Hinweis anzeigen" eingeklappt.

## v62
- Die obere Reiter-Leiste (z. B. Planen: Etappen / Tagesplan / Übersicht / Karte, Unterwegs: Heute / Wo bin ich / ...) bleibt beim Scrollen oben fixiert, auf Handy direkt unter der Kopfleiste.
- Die mobile Kopfleiste ist jetzt wirklich fixiert (war vorher nicht fest).
- Der Tagesplan unter "Heute" ist immer aufgeklappt.

## v63
**Hotel bearbeiten: Kalender und Uhrzeit-Auswahl**
- Datumsfelder haben jetzt immer die Kalenderauswahl: Storno bis, Abbuchung angekündigt, Kreditkarte belastet. Bei "Storno bis" gibt es zusätzlich "Flexibel stornierbar". Ältere Texteinträge werden als "Bisher: …" angezeigt, bis ein Datum gewählt wird.
- Uhrzeiten wählst du in 30-Minuten-Schritten: Check-in (ab / bis optional), Check-out und die Uhrzeit bei Aktionen vor Ort. Bestehende Werte wie "15 - 23 Uhr" werden richtig vorbelegt.
- Storno-, Abbuchungs- und Belastungsdatum dürfen jetzt auch außerhalb des Reisezeitraums liegen (vorher kam eine Fehlermeldung). Für Etappen-, Flug- und Mietwagen-Daten gilt die Prüfung weiter.

## v64
- Hotel bearbeiten: Check-in (von / bis) und Check-out sind gleich hoch und breit, die Uhrzeiten stehen ungekürzt und gut lesbar in den Feldern (z. B. 16:30, 22:00, 10:30).

## v65
- Check-in: zwischen "von" und "bis" steht ein Bindestrich. Die Auswahl bei "bis" beginnt direkt nach der "von"-Zeit (30 Minuten später) und reicht bis Mitternacht. Wird "von" später als "bis" gesetzt, wird "bis" geleert.

## v66
- Unterwegs > Heute: In der Unterkunfts-Karte stehen jetzt Frühstück, Parken und Bereits bezahlt als farbige Kurzangaben (grün = ja, rot = nein, gelb = möglich, grau = nicht eingetragen).

## v67
- Dunkel-Modus: Die ausgewählte Auswahl ist jetzt orange und damit klar erkennbar. Das gilt für die obere Reiter-Leiste, den gewählten Tag, die Filter-Knöpfe, die Umschalter (z. B. Hell/Auto/Dunkel) und den aktiven Bereich in der unteren bzw. seitlichen Navigation.

## v68
- Dunkel-Modus: Ja / Nein haben klare, gedeckte Farben (grün und rot) mit gut lesbarer Schrift. Das gilt für die Umschalter Frühstück, Parken und Vorab bezahlt im Hotel und für die Kurzangaben in Unterwegs > Heute. Ein "ja" wird nicht mehr orange dargestellt.

## v69
- Dunkel-Modus: Der aktive Hauptbereich (Planen / Buchen / Unterwegs) in der Seitenleiste ist jetzt orange hervorgehoben, mit orangem Streifen links. In der unteren Handy-Leiste war er schon orange.

## v70 – Drive-Synchronisation
- Ist die Reise einmal mit einer Datei verbunden (Datei angelegt oder aus Drive geöffnet), wird bei jeder Änderung automatisch in diese Datei gespeichert. Unten links steht „Drive gespeichert HH:MM“.
- Die App prüft alle 15 Sekunden und beim Zurückkehren in die App, ob die Datei neuer ist (z. B. am Laptop geändert). Eine neuere Version wird automatisch übernommen, sobald du nichts bearbeitest.
- Liegt eine neuere Version vor, während du selbst ungespeicherte Änderungen hast, wird nichts überschrieben: Du siehst eine Meldung „Jetzt laden“ oder „Meinen Stand behalten“.
- Nach einem Browser-Neustart fragt Chrome einmal nach: Meldung „Verbindung erneuern“.
- Grenzen: Dauerhafte Dateiverbindung gibt es nur in Chrome/Edge am Laptop. Auf dem Handy (Android Chrome, iOS Safari) steht in Optionen „Neueste Datei aus Drive laden“. Die Drive-App auf dem Handy synchronisiert die Datei, die Web-App kann sie aber nicht von selbst lesen.

## v71
- Die Versionsnummer steht jetzt dezent neben dem Bereichstitel im Kopf der Handy-Ansicht (am Laptop weiter in der Seitenleiste).

## v72 – Kreditkarten: mehr Farben und Logo
- Unter Buchen > Karten & Notfall > Karte bearbeiten: 18 Farben als Farbfelder statt 5. Es ist keine Obergrenze für die Zahl der Karten eingebaut.
- Logo pro Karte: Webseite eintragen (bei bekannten Namen wie Visa, DKB, ING vorbelegt) und „Logo aus Internet laden“, oder „Eigenes Bild“. Das Logo wird verkleinert und in der Karte gespeichert, also auch in Reisedatei und Reisevorlage. Es erscheint im Kopf der Karte.
- Das Laden aus dem Internet braucht Netz und klappt nicht bei jeder Seite. Dann hilft „Eigenes Bild“.

## v73
- Karten-Logo: neuer Knopf „Aus Zwischenablage“. Alternativ Bild kopieren und Strg+V drücken, solange der Karten-Dialog offen ist.

## v74 – Notfallkontakte
- Gruppen: Bank, ADAC, Privat, Mietwagen, Fluggesellschaft, Reise, Sonstiges. Bestehende Kontakte werden anhand von Name und Kategorie automatisch einer Gruppe zugeordnet; im Bearbeiten-Dialog kannst du die Gruppe ändern.
- Farbe pro Kontakt wie bei den Kreditkarten (18 Farben). Jeder Notfallkontakt hat immer einen roten Rand.

## v75 – Koffer-PINs
- Buchen > Karten & Notfall, unterhalb der Notfallkontakte: je Mitreisendem eine Karte mit beliebig vielen PINs samt Beschreibung. PINs hinzufügen (+ PIN hinzufügen) und entfernen (✕), Karte löschen. PINs sind zunächst verdeckt (Anzeigen/Verbergen).
- Sie liegen in der Reisedatei (Drive), aber nicht in der Reisevorlage und nicht im Teilen-Export.

## v76 – Gelöschte Kreditkarten
- Wird eine Kreditkarte gelöscht, wird sie auch bei Hotels, Flügen und Mietwagen entfernt. Die Auswahllisten zeigen nur noch vorhandene Karten (plus „Bar / Vor Ort ohne Karte“). Betroffene Buchungen stehen danach auf „bitte wählen“.
- Bereits gelöschte Karten, die noch in Buchungen hingen (z. B. Zipfelbank), werden beim nächsten Start einmalig bereinigt.

## v77 – Karte bei den Hotels
- Buchen > Buchungen > Hotels: unter jedem Hotel steht die gewählte Kreditkarte. Ist keine gewählt (oder die Karte gelöscht), steht dort rot „Karte auswählen“. Dasselbe in der Hotel-Kopfzeile und in der Budget-Tabelle.

## v78 – Einstieg und Bedienung
- Startbildschirm: oben „Demo ansehen“ und „Eigene Reise anlegen“. Datei-Optionen stehen eingeklappt unter „Ich habe schon eine Reisedatei“.
- Hilfe „Erste Schritte“: öffnet beim ersten Start automatisch, danach über das Fragezeichen in der Kopfzeile (Handy) bzw. „Hilfe / Erste Schritte“ in der Seitenleiste (Laptop).
- Die Demo-Reise startet immer in „Planen“.
- Kopfzeile am Handy aufgeräumt: Titel, Fragezeichen, Hell/Dunkel-Knopf und Statuspunkt. Hintergrund ist jetzt undurchsichtig.
- Optionen in drei Abschnitte gegliedert: Reise, Daten & Sicherung, Darstellung.
- Sicherungs-Erinnerung: Ohne verbundene Datei erscheint nach einem Tag (nie gesichert) bzw. nach 7 Tagen ein Hinweis „Jetzt sichern“. „Später“ blendet ihn 3 Tage aus. Nicht in der Demo und nicht im Nur-Lesen-Modus.

## v79 – Nächste Etappe finden
- Die Suche geht jetzt vom Startort der gewählten Etappe aus (bei Etappen ab Nr. 2 vom Hotel der Vor-Etappe, sonst vom Ortsnamen). Die Auswahl zeigt „Etappe N: Start → Ziel“.
- „Übernehmen“ ersetzt das Ziel dieser Etappe; der Start der Folge-Etappe wird angepasst. Mit dem letzten Eintrag „Neue Etappe anhängen“ entsteht eine zusätzliche Etappe.

## v80 – Nächste Etappe finden: Richtungen, Fortschritt, Zeitüberschreitung
- Mehrere Himmelsrichtungen sind antippbar (zum Beispiel Süd und Südwest). „Öffnung“ Schmal/Normal/Breit (±25°/±45°/±70°) erweitert den Sektor. Standard ist Normal (vorher ±35°).
- Fortschrittsbalken wie bei der Aktionen-Suche, mit Abbrechen.
- Die Orte-Abfrage fragt nur noch den gewählten Richtungssektor ab (kleiner, schneller) und wartet länger auf die Kartendienste (bis 60 s, ein Wiederholungsversuch). Bei Zeitüberschreitung kommt eine verständliche Meldung statt „signal is aborted“.

## v81 – Routenart
- Optionen > Routen: Schnellste Route, Autobahn meiden, Mautfrei oder Fähren meiden. Gilt für Strecken-/Fahrzeitberechnung und „Nächste Etappe finden“ (dort auch direkt wählbar).
- Pro Etappe überschreibbar: bei „Weg zum Hotel“ neben „Entfernung & Fahrzeit ermitteln“.
- „Alle neu berechnen“ rechnet alle Etappen mit der gewählten Routenart neu.
- Meidet der Routing-Dienst eine Strecke nicht (keine Alternative), nutzt die App die Standardroute und weist darauf hin.
- Nicht möglich: „nur Autobahn“ erzwingen, „am Meer entlang“.

## v82
- Etappen-Finder: Klick auf einen Kartenpunkt wählt den Ort aus und scrollt die Liste dorthin.

## v83
- Etappen-Finder: „Ort auf der Karte wählen“ zeigt nur den Suchbereich; Ziel per Tipp auf die Karte wählen.

## v84
- Karten in Finder und Aktionen-Suche: Mausrad zoomt auf der Karte, neben der Karte scrollt die Seite.

## v85
- Reise-Assistent (assistent.html): Eckpunkte eingeben, Etappen und Tage berechnen, als Entwurf an den Planer übergeben.

## v86
- Reise-Assistent: Zwischenübernachtungen bei Etappen über der Höchststrecke.

## v87
- Reise-Assistent: Klima und Feiertage je Etappe, Richtungsvergleich, Hurrikansaison-Hinweis.

## v88
- Reise-Assistent: Routenkarte, freie Tage bevorzugt an sehenswerten Orten.

## v89
- Reise-Assistent: Vorschlag bearbeiten (Naechte, Orte verschieben/hinzufuegen/entfernen).

## v90
- Reise-Assistent: Ortsvorschlaege beim Tippen, Warnung bei Orten in verschiedenen Laendern.

## v91
- Ortsergaenzung in allen Orts- und Adressfeldern des Planers.
- Reise-Assistent: Datumsrechnung korrigiert (keine Luecken zwischen Etappen), Naechte am Startort.
- Etappen verschieben/loeschen haelt Daten und Startorte konsistent, abgebrochene neue Etappe wird verworfen.

## v92
- Namen: Routen-Vorschlag und Schritt-Assistent. Startseite mit zwei Wegen. Uebergabe aus dem Vorschlag in einem Klick.

## v93
- Routen-Vorschlag: Reiseart Flug oder Auto, Fluege und Fahrt zum Flughafen, laengere An- und Rueckfahrt, Stopps auf dem Weg ohne Uebernachtung, Punkte auf der Karte loeschen und umwandeln.

## v94
- Routen-Vorschlag: Aufbau wird waehrend der Berechnung Schritt fuer Schritt auf der Karte und als Liste gezeigt.

## v95
- Routen-Vorschlag: Richtungsvergleich mit klaren Namen, Begruendung je Ort und Vergleichstabelle.

## v96
- Route einer bestehenden Reise auf der Karte bearbeiten und in dieselbe Reise uebernehmen.
- Koordinaten der Etappenorte in der Reisedatei. Reiseende wandert beim Loeschen einer Etappe mit (Rueckfrage).

## v97
- Routen-Vorschlag: Wuensche-Dialog, KI-Anfrage zum Kopieren, Pruefung und Uebernahme der KI-Antwort.

## v98
- Gemeinsames Fenster „Ort waehlen“ (Tippen, Karte, Umkreis) fuer alle Ortsfelder in Planer und Routen-Vorschlag sowie den Etappen-Finder. Neue Datei ortwahl.js.

## v99
- Planungsstand unter Planen ersetzt Schritt 4 und 5 des Assistenten. Assistent heisst Reise einrichten (3 Schritte). Schalter Reisedauer festhalten beim Bearbeiten der Route.

## v100
- Aufgeraeumte Ansicht Planen (Etappenliste oben, Planungsstand und Werkzeuge einklappbar, Menue je Etappe). Schalter fuer die bisherige Ansicht unter Reise wechseln.

## v101
- Neues Design: Inter und Space Grotesk (lokal), hell Blau, dunkel Nachtblau mit Strassengelb, Kennzahlen, kompakte Etappenliste mit Strassenlinie, Karte neben der Liste am grossen Bildschirm. Bisherige Ansicht ueber den Schalter.

## v102
- Routen-Vorschlag deutlich schneller: alle Zwischenuebernachtungen in einer gemeinsamen Overpass-Abfrage mit Ausweichservern, eine Streckenabfrage je Abschnitt, Sehenswuerdigkeit parallel, kuerzere Pausen, Zwischenspeicher in der Sitzung.
- Vorschlaege entlang der Etappe: OpenStreetMap standardmaessig mit mehr Arten, nur bekannte Orte standardmaessig aus, Wikipedia-Filter gelockert, dichtere Suche entlang langer Strecken.

## v103
- Vorschlaege entlang der Etappe zusaetzlich aus Wikivoyage (englisch): Abschnitte See und Do der Orte am Ziel und entlang der Strecke, mit Text, Oeffnungszeiten, Preis und Quellenangabe (CC BY-SA).

## v104
- Neue Etappenseite im A+C-Design: ruhiger Kopf, Leiste Weg/Hotel/Vor Ort, schlanke Listen statt grosser Karten, keine GPS-Zahlen im Text.
- Grunddaten, Strecke, Stopps, Hotel und Aktionen direkt auf der Seite bearbeiten; folgende Etappen und das Reiseende ruecken mit.
- Loeschen ohne Nachfrage mit Rueckgaengig-Leiste, Wischen zwischen Etappen auf dem Handy.

## v105
- Buchen als schlanke Liste mit eigenem Schalter gebucht, Storno-Warnungen und Filter nur offene.
- Kalender-Export (.ics) fuer Fluege, Mietwagen, Hotels, Aktionen und Storno-Fristen.
- Karten entlang der Route vorab laden (bis Zoomstufe 14), offline aus dem Service Worker.
- Kassenzettel fotografieren, Karte, Zahler und Aufteilung zuordnen; im Budget je Karte, Kategorie und Person. Im Modus Nur lesen auf dem Handy sammeln und per Datei an den Laptop uebergeben.

## v106
- Kassenzettel: Texterkennung im Browser (Tesseract.js, bei Bedarf vom CDN geladen und danach offline) erkennt Betrag, Waehrung, Datum, Geschaeft, Kategorie und Karte. Erkannte Felder markiert, Eingetipptes hat Vorrang.

## v107
- Hotelsuche je Etappe im Umkreis bis 30 km (Abfrage und Regler), Ausweichstufen 15 und 6 km.

## v108
- Deutlich schnellerer Start: Programm wird vorab uebersetzt (Babel entfaellt im Browser), zwei veraltete eingebettete Programmkopien entfernt. index.html von 6,4 auf 1,8 MB, Start am Laptop von etwa 5 s auf 0,5 s.
- Quelltext liegt in src/ (siehe v111). Aenderungen dort machen, dann node build.js ausfuehren, das erzeugt index.html. Kein Netz noetig.
- Sicherung des Stands davor: Zweig sicherung-v107.
- Korrektur: Die Versionsanzeige in der App wird beim Bauen aus sw.js uebernommen (vorher stand fest v107 im Quelltext).

## v109
- Eigene Rueckfragen und Hinweise statt der grauen Browser-Fenster (27 Rueckfragen, 5 Hinweise): gleiche Abfragen wie zuvor, aber im App-Design, mit Escape, Tastatur und Dunkelmodus. Loeschen und Verwerfen sind rot.
- Hinweisleiste "Neue Version bereit. Jetzt laden", sobald eine neue Version auf dem Geraet angekommen ist. Die App prueft beim Zurueckkehren in den Vordergrund und alle 30 Minuten auf Updates.

## v110
- Tailwind wird nicht mehr im Browser erzeugt: die Stile stehen fest in der Datei (src/tailwind.generated.css, erzeugt mit python3 tools/gen-tailwind.py aus allen Klassen im Quelltext). Laufzeit (400 KB) und zwei alte erzeugte Stilbloecke entfallen. index.html 1,4 MB, Start am Laptop etwa 0,2 s, am Handy (geschaetzt) unter 1 s.
- Wer neue Tailwind-Klassen im Quelltext benutzt: python3 tools/gen-tailwind.py ausfuehren, dann node build.js.

## v111
- Quelltext aufgeteilt, Verhalten unveraendert. index.html wird aus den Teilen in src/ gebaut (node build.js, kein Netz noetig). Beim Umbau war die neu gebaute index.html byte-gleich mit der von v110.
- Aufbau von src/:
  - template.html: Seitengeruest mit Platzhaltern @@datei@@; app/*.jsx wird in Namensreihenfolge zusammengesetzt.
  - app/01 bis 14: die App in Abschnitten (Basis, Karte und Vorschlaege, Tagesplan, Daten und Reisen, Demo-Reise, Online und Unterwegs, Etappen-Assistent, Schritt-Assistent, Etappenseite, Design/Sync/Karten, Planen-Ansicht, Buchen und Belege, App). Die Reihenfolge ist wichtig, weil alles ein gemeinsamer Bereich ist.
  - css/: alle Stile, js/: kleine Hilfsskripte (Start, Rueckfragen, Drive-Datei, Service-Worker-Anmeldung), lib/: React, Leaflet, QR, Babel (nur zum Bauen), Tailwind-Laufzeit (nur zum Erzeugen der CSS).
  - tailwind.generated.css: erzeugt mit python3 tools/gen-tailwind.py.
- Ablauf fuer eine Aenderung: Datei in src/ aendern, bei neuen Tailwind-Klassen python3 tools/gen-tailwind.py, dann node build.js, sw.js-Version erhoehen, committen.

## v112
- Neue Oberflaeche (Design 2): Reisekopf mit Titel, Zeitraum, Fortschrittsbalken und sichtbarer Versionsnummer; Etappen als einzelne Karten mit Hotel und Chips (Naechte, km, Aktionen, fehlende Angaben in Rot); Heute-Karte in Dunkelblau mit gelbem Navigationsknopf.
- PC-Ansicht nutzt die Breite: Begrenzung des Hauptbereichs (1180 px) entfernt, Etappenseite ueber die volle Breite in zwei Spalten, Etappenliste einspaltig (untereinander) neben einer deutlich groesseren Karte, die ihre Route bei jeder Groessenaenderung neu einpasst.
- Stile in src/css/ui5.css; die klassische Ansicht bleibt unveraendert. Sicherung der Vorversion: Branch sicherung-v111.
- Unterwegs: Schnellkacheln (Hotel, Parkplatz, Notfall, Wetter) am PC in einer Reihe.
- Buchen am PC zweispaltig: Fluege und Mietwagen links, Hotels rechts.
- Unterwegs (Heute) am PC zweispaltig: links naechster Termin, Schnellkacheln 2x2, Flug/Mietwagen, Unterkunft; rechts Tageskarte mit nummerierten Stopps und der Tagesplan. Auf dem Handy unveraendert.
- Unterwegs: Notfall nur noch einmal (Kachel). Neue Wetterkarte fuer den Tag (Temperatur, Regen, Wind, UV, Wasser, Hinweise). Tagesablauf als Zeitleiste mit Kennzahlen (Abfahrt, Fahrzeit, Ankunft, Check-in), Tagesabschnitten und Fahrzeit zwischen den Stopps.

## v113
- Fix: Die Knoepfe der Rueckfragen und Hinweise (Abbrechen, Fortfahren, OK, Jetzt laden) waren im Lesemodus ausgeblendet. Dadurch kam man auf dem Handy beim Oeffnen der Demo nicht weiter. Sie sind jetzt als erlaubt markiert (data-readonly-allow).

## v114
- Karten: Die Tageskarte (Route zum Ziel) steht auch am Handy, und zwar zwischen der Route und "Danach vor Ort". Am PC gibt es zusaetzlich eine zweite Karte nur mit den Aktionen vor Ort; die Nummern entsprechen der Reihenfolge in der Liste.
- Reihenfolge der Aktionen vor Ort per Pfeil hoch/runter in der Liste (nicht im Lesemodus). Beim ersten Aendern wird der Tag jeder Aktion explizit gespeichert, damit die Zuordnung zu den Tagen gleich bleibt.
- Alle Karten verhalten sich gleich: Mausrad zoomt, linke Maustaste zieht die Karte.
- Karten sind im Dunkelmodus nicht mehr abgedunkelt, sondern wie im hellen Modus.

## v115
- Unterwegs am Handy: Die Unterkunft steht jetzt direkt nach der Route (bei der Ankunft am Hotel), vor "Danach vor Ort". Sie hat eine eigene Karte mit Hotel (H) und Parkplatz (P). Am PC bleibt sie in der linken Spalte.

## v116
- Unterwegs: Das blaue Feld (Naechster Termin / Tagesstart) zeigt zusaetzlich zu Titel und "Danach" jetzt Ziel und Hotel des Tages.

## v117
- Unterwegs: Die Kacheln Hotel, Parkplatz und Wetter sind entfernt (Funktionen bleiben an anderer Stelle). Statt dessen stehen dort Notfall und Kassenzettel. Die Kachel Kassenzettel oeffnet das Erfassungsformular der Ausgaben; die Ausgaben-Karte unten zeigt nur noch die Summen.

## v118
- Entfernungen: Gesamtstrecke der Reise (Planen-Kopf und Kachel Kilometer), Strecke je Etappe (Chips, Etappenseite, Tab Weg) und Teilstrecken im Tagesablauf (Heute) werden in km angezeigt. Liegt das Zielland in einem Meilenland (USA, Grossbritannien, Puerto Rico), steht daneben die Angabe in Meilen, z. B. "277 km · 172 mi". Das Land wird aus den Hotel-GPS-Koordinaten der Etappen erkannt (Etappen ohne GPS: keine Meilen).
- Teilstrecken im Tagesablauf: aus den Angaben "x km / y h" der Stopps, fehlende Werte werden anteilig nach Fahrzeit geschaetzt. Neue Kachel "Strecke" in der Tagesuebersicht.

## v119
- Planungsstand: Platzhalter-Etappen ("Neues Ziel", "Neues Hotel eintragen") zaehlen nicht mehr als vollstaendig. Hotels und Strecken zeigen jetzt 8/9 statt 9/9. Neue Meldung "Etappe 9 hat noch kein Ziel".
- Banner zum Zeitraum nennt die Zahlen: "Etappen haben 12 Naechte, der Zeitraum hat 10 – 2 zu viel".
- Stopps: Die Zeile "Ankunft ..." am Ende der Strecke wird nicht mehr als Stopp gezaehlt (Reiter Weg und Etappenkopf zeigen "3 Stopps" wie der Tagesplan).
- Uebersicht: Gesamtkilometer in der Kachel Fahrzeit gesamt, Kilometer (und Meilen) je Reisetag im Fahrzeit-Badge.
- Kleinigkeiten: "1 Etappe hat noch keine Koordinaten", "1 freier Tag".

## v120
- Warnungen: "Ankunft vor dem Check-in" erscheint nur noch, wenn man mehr als 2 Stunden zu frueh ankommt (vorher ab jeder Minute). Dadurch sind in Uebersicht und Tagesplan deutlich weniger Tage gelb markiert. Sonnenuntergang, Check-in-Ende, lange Fahrzeit und Ankunft nach Mitternacht warnen wie bisher.

## v121
- Planen: Der Reisekopf ist am Handy kompakter (kleinere Schrift und Abstaende). Bei beendeter Reise entfaellt der Balken "Reise beendet / Rueckblick".
- Der Etappenstreifen "Etappen-Uebersicht" unter der Etappenliste entfaellt in der neuen Ansicht (er doppelte die Liste und war abgeschnitten). In der klassischen Ansicht bleibt er.
- Kachel Kilometer: Meilen stehen in einer eigenen Zeile, kein Umbruch mitten in "922 mi".

## v122
- Tagesplan (Planen): kompakte Ansicht. Alle Reisetage stehen untereinander als einklappbare Zeilen mit Datum, Route, Strecke (km und Meilen), Fahrzeit sowie Zahl der Stopps und Aktionen. Ein gelbes Symbol zeigt Warnungen. Kopf mit Gesamtstrecke und Gesamtfahrzeit. Der heutige Tag ist offen, es ist immer nur ein Tag offen.
- Aufgeklappt: Warnungen, Fahrt mit Uhrzeiten und Teilstrecken, Aktionen als Chips. "Details und Bearbeiten" blendet die bisherige vollstaendige Tageskarte ein (Abfahrt, Puffer, Aufenthalt, Karten, Reihenfolge der Aktionen).
- Die Etappen-Auswahl oben entfaellt, weil jetzt alle Tage in einer Liste stehen.

## v123
Durchlauf mit leerer Reise, alle gefundenen Punkte behoben:
- Budget aus dem Assistenten wird im Budget-Tab angezeigt (Balken, "x € übrig" bzw. "über Budget"). Dollar-Umrechnung nur noch bei USA-Reisen oder Waehrung USD.
- "Gebucht": Ein Preis allein gilt nicht mehr als gebucht, nur Buchungscode oder eigener Schalter (Demo-Reise behaelt die alte Regel). Im Hotel schaltet ein Tipp auf den Status um.
- Hinweis im Budget, wenn kein Zahler eingetragen ist (die Rechnung nimmt die erste Person an).
- Erster Reisetag startet um 09:00; 19:00 nur noch, wenn ein Hinflug eingetragen ist.
- Stopps mit "nach 90 km" werden im Tagesablauf ausgewertet (Teilstrecken und Fahrzeiten).
- Zurück-Taste und Neuladen: Tab und geoeffnete Etappe stehen im Browser-Verlauf und in der Sitzung. Die Zurück-Taste geht von Etappe zur Liste bzw. zum vorigen Tab.
- Nach dem Assistenten erscheint zuerst die Rückreise-Frage, die Kurzanleitung erst danach. Hinweis-Toast verdeckt nichts mehr (oberhalb der Leiste, kuerzer, nicht klickbar).
- Platzhalter und Texte ohne Florida-Reste (GPS-Beispiel, Vermieter, Maut, Abbuchung, Preisfelder, Zielregion, Flughafen). Der US-Rechner und der Wechselkurs erscheinen nur bei USA-Reisen.
- Etappennamen einheitlich nach Ort (Tagesplan, Uebersicht). "Wo bin ich": Rückreise nicht mehr als "Hotel 8".
- Planungsstand ist standardmaessig eingeklappt. Assistent: drei beschriftete Schritte, "Später" statt "Später weitermachen", Platzhalter "Name Person 1", "Ort noch offen".
- Etappenseite am PC: Überschrift "Stopps auf dem Weg" bleibt über ihrem Inhalt. Heute: Abfahrt und Ankunft stehen nicht mehr doppelt.

## v124
- Neu: Anreisetag und Rückreisetag als Ablauf. Auf der Etappenseite (erste Etappe und Rückreise-Etappe, Reiter „Weg“) lassen sich die Schritte einzeln eintragen, jeweils mit Uhrzeit, Ort und Notiz: Losfahren von zu Hause, Ankunft am Abflughafen, Abflug, Umstieg (Ankunft und Abflug), Landung, Mietwagen übernehmen, Weiterfahrt zum Hotel. Die Rückreise läuft in umgekehrter Reihenfolge.
- „Mit Flug“ übernimmt vorhandene Flug- und Mietwagendaten als Vorschlag, „Nur mit dem Auto“ legt einen kurzen Ablauf an. Schritte lassen sich bearbeiten, verschieben, löschen und ergänzen.
- Der Ablauf erscheint auch im Tagesplan (Planen und Heute).

## v125
- Anreise und Rückreise sind jetzt eigene Etappen: eine Karte ganz am Anfang (✈ Anreise) und eine ganz am Ende (⌂ Rückreise) der Etappenliste, mit eigener Seite und Vor/Zurück-Wischen zur ersten bzw. letzten Etappe. Gespeichert in `travelDays` (`out`, `back`); der Ablauf aus v124 wird weiter gelesen.
- Jeder Schritt hat Uhrzeit, Ort, Adresse (mit Ortsvorschlag), GPS und Notiz. Pro Schritt gibt es eine Schaltfläche „Navigation“ (Google Maps Route), die auch im Nur-Lesen-Modus auf dem Handy sichtbar bleibt, ebenso im Tagesplan.
- Neuer Schritt „Parkhaus am Abflughafen“ (Rückreise: „Parkhaus: Auto abholen“).
- Die Etappenlisten und -Zahlen (Nächte, Hotels, Kosten) bleiben unverändert, weil die beiden Karten keine Übernachtungsetappen sind. Nur in der neuen Ansicht, die klassische Ansicht zeigt sie nicht.

## v126
- Anreise/Rückreise-Schritte: Button „Punkt auf der Karte wählen“ unter dem GPS-Feld. Die Karte öffnet sich, der Punkt wird durch Tippen gesetzt (oder per Suche) und mit „Übernehmen“ als GPS-Wert eingetragen, auch ohne Ortsnamen (z. B. offline). Leere Adress- und Ortsfelder werden mit dem gefundenen Namen gefüllt.
- Das Feld „Ort“ schlägt jetzt wie die anderen Planungsfelder Orte vor und setzt dabei GPS automatisch.
- `ortwahl.js`: neue Option `allowUnnamed`.

## v127
- Anreise/Rückreise-Schritte lassen sich per Ziehen sortieren: Maustaste auf den Eintrag halten und ziehen (Touch: kurz halten, dann ziehen), loslassen übernimmt die Reihenfolge. Ein einfacher Klick klappt den Eintrag weiter auf. Die Pfeil-Buttons entfallen, per Tastatur geht Alt + Pfeil hoch/runter. Gilt auch für neu hinzugefügte Schritte, nicht im Nur-Lesen-Modus.
- Allgemeiner Baustein `rtUseDragSort` (12-planen-ansicht.jsx), den weitere Listen später mitnutzen können.

## v128
- Sortierbare Einträge zeigen links einen Griff (sechs Punkte), damit das Ziehen erkennbar ist. Zunächst bei den Anreise-/Rückreise-Schritten.

## v129
- Sortieren per Ziehen (Maustaste halten und ziehen, Touch: kurz halten) mit Griff-Symbol jetzt auch bei: Etappenliste (Daten und Startorte werden wie bisher neu verkettet), Stopps unterwegs, Aktionen vor Ort im Tagesplan, Etappen im Planungsassistenten und der Punktliste der Kartenplanung. Die ↑↓-Buttons dort entfallen (Tastatur: Alt + Pfeil bei Stopps und Etappen). Die klassische Ansicht behält ihre Pfeile.
- `rtUseDragSort` erkennt einen scrollbaren Container (z. B. Dialoge) und scrollt beim Ziehen am Rand automatisch.

## v130
- Etappenkarte (Planen): Die Punkte von Anreise und Rückreise erscheinen mit Anreise-Symbol (✈) bzw. Rückreise-Symbol (⌂) statt einer Nummer, verbunden durch die Fahrstrecke. Bei der Anreise ab der Landung (Mietwagen, Weiterfahrt zum Hotel), bei der Rückreise bis zum Abflug (Hotel, Mietwagenrückgabe, Flughafen). Der Flug selbst wird nur als gepunktete Linie in Richtung des Abflug- bzw. Zielflughafens angedeutet. Ein Klick auf den Punkt öffnet die Anreise bzw. Rückreise. Voraussetzung: der Schritt hat GPS-Koordinaten.

## v131
- Anreise: Der Schritt „Weiterfahrt zum Hotel“ (bzw. „Ankunft im Hotel“) übernimmt automatisch Name, Adresse und GPS des Hotels der 1. Etappe, Rückreise: „Abfahrt vom Hotel“ das Hotel der letzten Etappe mit Hotel. Änderungen am Hotel wirken sofort; wird der Schritt von Hand mit anderen Werten gespeichert, bleibt er unabhängig. Das gilt auch für Navigation, Karte und Tagesplan.

## v132
- Etappenkarte (Planen) entwickelt sich mit den Eingaben: Etappenpunkte sind grün, wenn Ziel, Hotel und Strecke vollständig sind, sonst rot (Hinweis im Tooltip, was fehlt). Mit eingetragenem Hotel liegt der Punkt an den Hotel-Koordinaten. Aktionen vor Ort (★) und Stopps unterwegs (kleiner Punkt) mit GPS werden eingezeichnet: grün mit Name und Uhrzeit, sonst rot. Anreise-/Rückreisepunkte sind grün mit Uhrzeit, sonst rot. Legende unter der Karte, Hinweis auf Einträge ohne Koordinaten.

## v133
- Etappenkarte: Ein Klick auf ein Symbol springt direkt zum Eintrag: Aktion (★) → Etappe, Reiter „Aktionen“, Eintrag aufgeklappt; Stopp → Reiter „Weg“, Stopp aufgeklappt; Etappenpunkt → Reiter „Hotel“ (bei fehlender Strecke „Weg“); ✈/⌂ → Anreise bzw. Rückreise mit aufgeklapptem Schritt. Die Seite scrollt zum Eintrag.

## v134
- Etappenkarte: Spezielle Symbole auf den Punkten: Flugzeug für Flughäfen (Ankunft, Abflug, Umstieg, Landung), Auto für die Mietwagenstation, Hotelbett für Hotels. Etappenpunkte mit Hotel zeigen das Hotel-Symbol mit der Etappennummer als kleines Schild, Etappen ohne Hotel weiter die Nummer. Farben (grün/rot) und Klick-Sprung bleiben. Legende angepasst.

## v135
- Etappenkarte: Die Linien zwischen den Hotels, über die Stopps unterwegs und bei An-/Rückreise (Landung → Mietwagen → Hotel) folgen jetzt dem Straßenverlauf (OSRM, gleiche Quelle wie die Streckenberechnung). Die Geometrie wird je Teilstück im Gerät zwischengespeichert (`rt_roadgeo_v1`, max. 40 Teilstücke), daher offline weiter sichtbar. Solange sie fehlt oder ohne Netz, bleibt eine gestrichelte Luftlinie. Die Karte springt beim Nachladen nicht neu.

## v136
- Klassische Ansicht („Bisherig“) entfernt: Umschalter weg, gespeicherte Einstellung wird beim Start gelöscht, es gibt nur noch die aufgeräumte Ansicht. Alter Code der klassischen Zweige bleibt vorerst inaktiv im Quelltext.

## v137
- Paket 1 (Sicherheit): Offline-Karten laden jetzt auch die Anreise-/Rückreisepunkte ab Landung und zeigen einen Hinweis, wenn sich die Route seit dem letzten Laden geändert hat. Neu: automatischer Tages-Schnappschuss (7 Tage) mit Liste unter Optionen > Daten & Sicherung; „Ansehen“ öffnet die bekannte Importvorschau zum Wiederherstellen. Sicherungs-Erinnerung, Dateiverbindung und gekürzte Kartennummern (letzte 4 Stellen) gab es schon.

## v138
- Paket 2: Flug- und Mietwagen-Schritte der Anreise/Rückreise (mit Verknüpfungs-Markierung) übernehmen Zeit und Ort live aus „Buchen“, bis man sie von Hand ändert (dann „Wieder verknüpfen“). Neue Standardschritte: Online-Check-in, Gepäckabgabe und Sicherheitskontrolle, Fahrzeugcheck mit Fotos (Anreise), Tanken vor der Rückgabe und Gepäckabgabe (Rückreise); Knopf „Standardschritte ergänzen“ für bestehende Abläufe. Knopf „Uhrzeiten vorschlagen“ füllt nur leere Zeiten (150 min vor Abflug am Flughafen, Fahrzeit aus Luftlinie, 60 min nach Landung zum Mietwagen). Fehlende GPS-Punkte werden online automatisch aus Ort/Adresse ermittelt und mit „bitte prüfen“ markiert. Bestehende Schritte (ohne Markierung) bleiben unverändert.

## v139
- Paket 3: Planungsstand zeigt „Hinweise zur Stimmigkeit“: Hin-/Rückflug und Mietwagen gegen Reisezeitraum geprüft, fehlender Anreise-/Rückreise-Ablauf bei Flügen, geschätzte Zeitverschiebung (Längengrad, ohne Sommerzeit) mit Jetlag-Hinweis. Die Meldung in der Kopfzeile nennt die Zahl der Warnungen. Fahrzeit-Warnung ab X Std./Tag und Reisetage-Überblick gab es schon (Reisetage im Überblick).

## v140
- Paket 4: Aktionen haben neue Felder Dauer, Priorität (Muss/Kann) und „Reservierung nötig bis“; sie erscheinen als Hinweise in Planen und im Tagesplan. Tagesplan zeigt bei Aktionen mit Dauer die Gesamtbelastung (Fahrt + Stopps + Aktionen) und warnt ab 11 Stunden. Planungsstand: offene Reservierungen (Warnung ab 14 Tagen vorher) und Hinweis auf 4 oder mehr Fahrtage in Folge. Den Tagesplan mit Fahrzeit, Regenplan und Fahrzeit-Warnung gab es schon.

## v141
- Paket 5: Reise-Checkliste: Knopf „Vorbereitung vorschlagen (mit Fristen)“ (Pass, ESTA, Versicherung, Führerschein, Kreditkarte, Parkplatz, eSIM, Bargeld, Check-in …) mit Fristdatum relativ zum Reisebeginn, Fristen als Hinweis am Punkt. Planungsstand: „Nächste Fristen“ (Storno Hotel/Mietwagen, Reservierungen, Vorbereitungspunkte). Kalenderexport enthält jetzt Reservierungs- und Vorbereitungsfristen. Kosten: „Sprit und Nebenkosten (Schätzung)“ mit Verbrauch, Spritpreis, Nebenkosten pro Nacht, Prognose inkl. pro Person; nicht in der Gesamtsumme. Budget, Wer-schuldet-wem, Kalenderexport mit Storno-Fristen und Packliste gab es schon.

## v142
- Paket 6: Routenvergleich um Übernachtungen, Etappen mit Ortswechsel, längste Etappe und Kosten der Aktionen erweitert. „Heute“: Bereich „Wenn es knapp wird“ (nur am heutigen Reisetag mit 2 oder mehr Aktionen), Aktionen mit Priorität „Kann“ zuerst, Knopf „Auf morgen“ verschiebt eine Aktion auf den nächsten Tag derselben Etappe (nicht bei „Muss“). „Heute“, Wetter und Routen-Varianten gab es schon.

## v143
- Paket 7 (Teil 1): Hotel hat Felder „Zimmer und Betten“ und „Wer schläft wo“ (Anzeige in Planen und Heute). Packliste: Bereich „Koffergewicht“ mit Limit und Gewicht je Person und Warnung bei Übergewicht. Zusammenführen mehrerer Geräte und Reisetagebuch bewusst nicht umgesetzt. Reiseplan drucken gab es schon.
- Paket 7 (Teil 2): toter Code der klassischen Ansicht aus der Hauptdatei entfernt (ca. 600 Zeilen), Verhalten der neuen Ansicht unverändert.

## v144
- Neue Formulare (Schritt, Aktion, Hotel): Uhrzeiten als Auswahlliste im 30-Minuten-Takt, Storno- und Reservierungsfrist als Kalender (spätestens bis Reiseende). Alte Fenster hatten das schon.

## v145
- „Ziele auf dem Weg“ nutzt jetzt die geänderte Route der Gesamtkarte (Stopps mit GPS als Zwischenpunkte). Alte Zwischenspeicher-Treffer ohne diese Punkte werden nicht mehr verwendet.

## v146
- Hotelsuche: Booking-Link sucht nach Hotelname und dem Ort des Hotels (nicht mehr nach dem Etappenziel, wenn das Hotel weit davon liegt). Google-Link öffnet Maps zentriert auf die Koordinaten des Hotels.

## v147
- Booking-Link: Suche nur nach Hotelname (und Ort aus der Hotel-Adresse), dazu die Koordinaten des Hotels, damit Booking nicht auf einen gleichnamigen Ort ausweicht. Etappenort wird nicht mehr angehängt.

## v148
- Uhrzeiten minutengenau: Zeitfelder (Schritt, Aktion, Hotel Check-in/Check-out, Aktivität) sind jetzt echte Zeitfelder mit Vorschlägen im 30-Minuten-Takt statt reiner Auswahllisten. Alte Textangaben bleiben erhalten, bis eine Zeit gewählt wird.

## v149
- Etappenliste: Ankunftsdatum, Hotel, Nächte, Weiterfahrt-Datum mit Zielort. Nächte mit Plus/Minus ändern, danach Rückfrage, welche Etappe (oder das Reiseende) die Tage ausgleicht. Button „Auf Datum fixieren“ je Etappe mit Meldung; fixierte Etappen werden bei Nächte-Änderung, Verschieben, Löschen und Grunddaten nicht mehr verschoben (Meldung „Nicht möglich“).

## v150
- Flüge über die Tagesgrenze: Flug hat ein Landedatum (Button „Landung am Folgetag“, wird bei früherer Ankunftszeit automatisch vorgeschlagen). Beim Hinflug beginnen die Etappen am Landetag. Hinweise: Etappen-Start verschoben, Rückflug landet nach Reiseende, fixierte Etappe verschoben.

## v151
- Tage einer mehrtägigen Etappe heißen jetzt nach Datum (z. B. „Fr 15. Okt“) statt „Tag 1“.

## v152
- Aufräumen Schritt 1: Das alte große Etappenfenster ist entfernt (ca. 760 Zeilen). „Grunddaten bearbeiten“ und „Neue Etappe anlegen“ öffnen die neue Etappenseite. Das Hotelformular hat jetzt alle Felder des alten Fensters („Weitere Angaben“: Buchungscode, Links, Bewertung, Preise, Kreditkarte, Abbuchung, Parkhaus) und die Stornierung „Flexibel“.

## v153
- Aufräumen Schritt 2: Flug- und Mietwagenzeiten nutzen jetzt dasselbe minutengenaue Zeitfeld wie die übrigen Formulare. Nicht mehr benutzte alte Feld-Bausteine (Auswahlzeit, Check-in-Bereich, Datum mit Flexibel) entfernt.

## v154
- Aufräumen Schritt 3: Tagesplan und Reisetage-Übersicht zeigen Datum statt „Tag 1“ (Tageszähler „Tag x von y“ bleibt als Zusatz).

## v155
- Aufräumen Schritt 4: nie mehr wirksame CSS-Regeln der klassischen Ansicht entfernt (Farbvariablen für Buchen/Belege, ein leerer Medienblock). Die Schutzbedingungen „html:not([data-ui=classic])“ bleiben bewusst stehen, weil ihr Entfernen die Rangfolge der Regeln ändern könnte.

## v156
- Aufräumen Schritt 5 (Teil): Flug, Mietwagen und Reisedaten (Countdown-Knopf) im neuen Formularstil (neue Datei 15-formulare.jsx). Flug: Landung automatisch am Folgetag oder wählbar. Reisedaten: ändert nicht mehr die Zahl der Etappen, sondern rechnet die Daten neu und weist auf abweichende Nächte hin. Kreditkarten und Notfallkontakte bleiben vorerst im alten Fenster.

## v157
- Kreditkarten- und Notfallkontakt-Fenster im neuen Formularstil (RtCardForm, RtEmergencyForm); Kartennummer speichert nur die letzten 4 Ziffern, Umbenennung wird in Flüge/Mietwagen/Hotels übernommen.

## v158
- Reisetag-Ablauf: Landung/Umstieg-Ankunft zeigt den Folgetag, z. B. "13:15 Uhr (+1 Tag, Sa 19. Juni)" (aus Ankunftsdatum bzw. "(+1)" der Ankunftszeit).

## v159
- Etappenliste neu gegliedert: links Stadt/Hotel/Nächte/Aktionen; rechts Ankunft + Nächte in sauberer Spalte (ab 3 Nächte eine Zeile "Nacht 1–n"); abgesetztes Fahrtband (Weiterfahrt, Entfernung, Aktionen unterwegs, Pfeil). Nächte +/- und Fixieren im Menü.

## v160
- Etappenseite kompakt: farbige Reiter mit Symbolen, ⋯-Menü statt "Bearbeiten", kompakte Streckenzeile mit "Neu berechnen" (Routenart aufklappbar), Stopps mit Stift/Papierkorb direkt in der Zeile, Aktionsleiste (+ Stopp, Ziele vorschlagen, Auf Karte wählen), Routen-Hinweis als gelbe Zeile.

## v161
- Hotel und Vor Ort im Stil der Weg-Ansicht: Aktionen mit Stift/Papierkorb in der Zeile, Chips (Ideen vorschlagen, Andere Hotels suchen), Vorschlagsbereiche öffnen per Chip.

## v162
- Etappenseite am Laptop schmal (max. 640 px) mit Karte rechts (Strecke von der vorigen Etappe, Hotel, Stopps, Aktionen dieser Etappe); unter 1100 px ohne Karte.

## v163
- Etappenkarte je Reiter: Weg = Route mit Stopps; Hotel = Ort bzw. Hotel (näher gezoomt); Vor Ort = Aktionen, ohne Aktionen mit GPS der Ort.

## v164
- Vorschlagsbereiche (Weg, Hotel, Vor Ort) nutzen die Etappenkarte rechts statt eigener Karte: Vorschläge als Punkte, Auswahl per Klick, Umweg-Linie bei Weg. Unter 1100 px bleibt die kleine Karte im Bereich.

## v165
- Stopps auf der Karte nummeriert (passend zur Liste); fehlender Zeitpunkt wird in der Stopp-Zeile angezeigt und lässt sich per Tipp eintragen; Feld heißt jetzt "Zeitpunkt".

## v166
- Vorschlagslisten: gewählter Eintrag wird hervorgehoben ("Auf der Karte markiert"), steht ganz oben und wird ins Bild gescrollt.

## v167
- Hotelkarte: Links Booking/Google (plus Buchungs- und Hotel-Link, falls eingetragen) bleiben sichtbar; Frühstück/Parkplatz/Vorab bezahlt grün wenn vorhanden, leicht rot wenn nicht.

## v168
- Gebuchte Flüge verriegeln Anreise und Rückreise: Flugdaten, Reisebeginn, Ende der Etappen und Reiseende lassen sich nicht mehr verschieben (zentral beim Speichern), "Reise verlängern" gesperrt, 🔒 an Anreise/Rückreise.
- Datums-Abgleich im Planungsstand: Etappenende vs. Reiseende vs. Rückflug, Hinflug-Landung vs. erste Etappe, angezeigtes Datum je Etappe.

## v169
- Weg-Reiter ohne Flug-/Rückreisekarte; stattdessen Knopf "Anreise ›" (erste Etappe) bzw. "Rückreise ›" (letzte Etappe) neben den Reitern. Die Seiten Anreise/Rückreise zeigen die Flugkarte oben und haben die Karte rechts (Hotel, Flughafen, Heimat).

## v170
- Planungsstand entschlackt: ein Hinweis-Knopf („N Hinweise“) zeigt nur Stimmigkeit, Fristen und offene Etappen; sonst „Alles stimmig“. Kacheln Strecken/Hotels erscheinen nur, wenn etwas fehlt.
- „Werkzeuge“ aufgelöst: Etappenfinder unter „+ Neue Etappe anlegen“, Strecken berechnen im Listenkopf, „Reise & Zeitraum ändern“ als Stift im Reisekopf.
- Rückreise-Etappe ohne Nacht in der Liste ausgeblendet, Fahrtband führt in die nächste Etappe, rote Punkte bei unvollständigen Etappen, Überlappung bei Anreise/Rückreise behoben.

## v171
- Routen-Assistent: Ergebnistabelle durch übersichtliche Karten je Etappe ersetzt (Titel, Strecke, Ankunft, Nächte, Aktionen).
- Stopps auf dem Weg stehen als Liste in Fahrtreihenfolge und lassen sich mit ↑/↓ umsortieren (Strecke wird neu berechnet), weiter als Etappenziel umwandelbar oder löschbar.

## v172
- Routen-Assistent: auf breiten Bildschirmen links die scrollbare Etappenliste, rechts die große feststehende Karte; verschobener Stopp wird kurz gelb markiert, die Route wird sofort neu gezeichnet.

## v173
- Routen-Assistent: Karte zeichnet die Route mit voller Straßengeometrie (overview=full) statt vereinfachter Linie; wird nicht gespeichert, damit der lokale Speicher nicht anwächst.

## v174
- Neue Synchronisation zwischen Geräten über eine eigene Google-Apps-Script-Adresse (Daten in deinem Drive als roadtrip-sync.json): automatischer Abgleich etwa alle 20 s, Versionsprüfung mit Konfliktdialog, Änderungen werden nach ca. 2,5 s hochgeladen, offline wird später abgeglichen. Dokumente bleiben außen vor.
- Einrichtung in den Einstellungen (Script kopieren, einfügen, Web-App-URL einfügen); weiteres Gerät per Kopplungs-Link (`#sync=`).
- Lese-Link für Mitreisende (`#lesen=`): Nur-Lesen-Start mit automatischem Nachladen; der Server liefert nur Etappen, Hotels, Aktionen, Tagesplan, Flüge, Mietwagen und Teilnehmernamen, ohne Codes, Preise, Karten, Notfallkontakte, Dokumente. Lese-Link lässt sich erneuern.
- Einstellungen in vier Blöcke aufgeräumt (Reise · Synchronisation & Sicherung · Unterwegs · Darstellung & Routen) plus eingeklapptes „Mehr“. Doppelte Funktionen zusammengeführt, Datei-Verbindung und Link-Tresor entfernt (alte Verbindung nur noch zum Trennen sichtbar).

## v175
- Verbundene Geräte: Jedes Gerät meldet beim Abgleich Namen und Zeitpunkt; Einstellungen → Synchronisation → „Verbundene Geräte“ zeigt Bearbeiter und Mitleser mit „zuletzt gesehen“, Gerätename änderbar, Einträge entfernbar. Lese-Links können einen Namen tragen („Für wen?“). Alte Scripts werden erkannt und mit Hinweis zum Aktualisieren versehen.

## v176
- Karte der Etappen: Orte mit Übernachtung haben das Hotel-Symbol (grün = Hotel festgelegt, gelb = Hotel fehlt noch), Zwischenstopps ohne Übernachtung sind rot und je Etappe in Reihenfolge nummeriert; Rückreise-Etappe ohne Nacht hat keinen Hotel-Marker; Legende angepasst.

## v177
- Etappenseite: Klick auf eine Aktion (Vor Ort) oder einen Stopp (Weg) markiert die Zeile und hebt den Punkt auf der Karte hervor (vergrößert, mit Ring) und zentriert die Karte darauf; erneuter Klick hebt die Auswahl auf.

## v178
- "Route auf der Karte bearbeiten" aus einer Etappe öffnet den Routen-Assistenten direkt auf dieser Etappe (Kartenausschnitt und Liste), nicht mehr auf der Gesamtroute. Button "Gesamte Route zeigen" blendet alles ein.

## v179
- Etappenseite (Weg / Vor Ort): Karte bleibt im gewählten Ausschnitt. Neuer Button "Ort auf der Karte wählen": Klick auf die Karte legt eine Aktion (Vor Ort) bzw. einen Stopp (Weg) an, GPS-Koordinaten und, falls online, Name und Adresse werden vorausgefüllt. Ist ein Eintrag zum Bearbeiten offen, setzt der Klick dessen Koordinaten. Vorhandene Punkte lassen sich auf der Karte verschieben, die GPS-Position wird gespeichert.

## v180
- Etappenkarte: Button "Ort auf der Karte wählen" steht jetzt über der Karte, die Karte ist niedriger und bleibt beim Klick komplett sichtbar (vorher rutschte sie aus dem Bild, weil die Seite zum Button scrollte).

## v181
- Kartenwahl: gewählter Punkt wird als orange pulsierende Markierung "Neuer Ort" mit Koordinatenzeile gezeigt, verschwindet bei Abbrechen. Hinweis, wenn Kartenbilder nicht laden. Die Karte zentriert auf den Punkt, Zoom bleibt.

## v182
- Fix: Beim Klick auf "Ort auf der Karte wählen" verschwanden die Kartenbilder, weil React die Leaflet-CSS-Klassen der Karte überschrieb. Der Auswahlmodus wird jetzt per classList gesetzt.

## v183
- Hotel-Tab: Die Karte zeigt jetzt auch alle Aktionen von "Vor Ort" dieser Etappe, damit sich ein zentral gelegenes Hotel finden lässt. Der Ausschnitt umfasst Hotel und Aktionen.

## v184
- Handy-Ansicht: Sicherungs-Hinweis einzeilig und kompakt, Etappen-Tabs ohne Umbruch (ohne Icons), Aktions-/Stopp-Zeilen mit mehr Platz für den Namen (Löschen nur noch im Bearbeiten-Formular), neuer Button "Karte anzeigen" auf der Etappenseite: Karte klebt unten über der Navigation, während die Liste scrollt; Ort-wählen, Verschieben und Hotel-Ansicht funktionieren dort.

## v185
- Hotel-Maske: Frühstück, Parkplatz und Vorab bezahlt sind jetzt direkt beim Eintragen/Bearbeiten wählbar. Kreditkarten-Auswahl und Karten-Chip zeigen die letzten 4 Ziffern (z. B. "easy Bank ···· 4417").

## v186
- Kartenstil: Standard ist jetzt "Carto Voyager" (hell, klare Straßen und Ortsnamen, Google-ähnlich) statt der OpenStreetMap-Standardkarte. Unter Optionen wählbar: Voyager, Esri Straßen, OpenStreetMap. Gilt für alle Karten inkl. Routen-Assistent, Offline-Karten laden jetzt im gewählten Stil (alte OSM-Offline-Karten bleiben unter OSM nutzbar).

## v187
- Fix: Carto Voyager verlangt inzwischen einen API-Schlüssel (Wasserzeichen). Standard ist jetzt die Esri-Straßenkarte (ohne Schlüssel); Voyager entfernt. Auswahl unter Optionen: Esri oder OpenStreetMap. Ein früher gespeicherter Voyager-Stil fällt automatisch auf Esri zurück.

## v188
- Handy (nur Handy-Ansicht, Laptop unverändert), Unterwegs/Heute: "Als Nächstes"-Karte zuerst, kompakter (ohne Ziel/Hotel-Doppelung), Tagesplan als flache Liste mit Ausklapp-Pfeil, Wetter einzeilig, Hotelkarte flacher (150 px), Datumsleiste und Tab-Leiste ohne Scroll-Balken, Hinweis zur Vorschau als schmale Textzeile. Notfall als Icon in der Kopfzeile, Kassenzettel als runder Kamera-Button unten rechts, Version und "Drive gespeichert" nur noch bei Fehler/Speichern sichtbar.

## v189
- Handy (Laptop unverändert), Planen/Etappen: Kopfkarte kompakter ohne Versions-Chip, Kennzahlen als schmale Zeile, Etappenkarten flach mit kleinerem Zähler, eine Datumszeile statt zwei, Weiterfahrt als schlanke Zeile statt Kasten.

## v190
- Handy (Laptop unverändert), Buchen/Buchungen: Kennzahlen als schmale 3er-Zeile, Buchungszeilen ohne Symbolkachtel (Status-Chip zeigt „offen/gebucht"), kompaktere Abstände, flache Karten ohne Schatten.

## v191
- Handy: Versionsnummer wieder sichtbar (Kopfzeile und Reisekarte). Unterwegs: Karten sind standardmäßig fixiert (Seite lässt sich über die Karte scrollen), Button „Karte bewegen" schaltet Verschieben/Zoomen frei, Button „Zum Punkt" zentriert auf die markierten Punkte. Laptop unverändert.

## v192
- Review Paket A (Handy/Tablet, Laptop nur Farben): Statuspunkt mit Haken bzw. Ausrufezeichen (nicht nur Farbe) und 44-px-Fläche, Touch-Ziele mindestens 44 px (Kopfleiste, Sicherungshinweis, ⋯, Regenplan, Reiterleiste, Karten-Zoom, Text-Links), kleinste Schrift von 8–10 auf 11–12 px, Graustufen für kleinen Text dunkler (Kontrast ≥ 4,5:1), Reiter heißt jetzt überall „Einstellungen“.

## v193
- Review Paket B (Handy/Tablet, Laptop teils): Sicherungshinweis erscheint nur einmal pro Sitzung für 10 Sekunden, danach zeigt der Statuspunkt oben „Noch nicht gesichert“ (Ausrufezeichen); Hinweise wie früher Check-in oder lange Fahrt als graue Zeile statt gelber Warnbox; Karten-Filter einheitlich blau mit Farbpunkt; Emojis in „In der Nähe“ und Kartenfiltern entfernt; Datum „Sa 12.06.“ einheitlich; kürzere Texte bei Reisevorlage und Synchronisation; „Fenster 1/2“ entfernt; Versions-Chip im Reisekopf entfernt (Version steht in Kopfzeile/Seitenleiste); Kennzahlkacheln auf Tablet/Laptop schmaler; dunkle Blöcke in „Karten & Notfall“ auf Handy/Tablet hell.

## v194
- Review Paket C (Handy/Tablet, Laptop unverändert): „1-Klick Navi“: nur das erste Ziel mit gefülltem Navigation-Button, die anderen mit Rand, Namen werden umbrochen statt gekürzt; „Wetter“: ein gemeinsamer Hinweis statt sieben leerer Karten; Reiter „Rechner & Listen“ heißt „Rechner“ und die Leiste hat am Rand einen Verlauf als Scroll-Hinweis; Strecken-Rechner ist auf dem Handy eingeklappt und steht unter der Checkliste.

## v195
- Budget: **Vorab-Beiträge** je Person (von → an Zahler, Betrag, Datum, Notiz). Sie werden im Direkten Ausgleich verrechnet und in den Personenkarten ausgewiesen. Neues Datenfeld `contributions`, ältere Reisedateien bleiben kompatibel.
- Budget: **Abbuchungstermine** der Kreditkarten. Das bestehende Feld „Karte belastet am“ heißt jetzt „Abbuchung am (Karte)“. Ist das Datum heute oder früher, wird der Betrag nicht mehr auf den Kreditrahmen angerechnet. Je Karte: Rahmen, belegt, bereits abgebucht, jetzt frei, Zeitleiste mit „Rahmen danach“, Schnelleingabe „Heute abgebucht“.

## v196
- Drive-Abgleich: Der Konfliktdialog kam nach „Lokal behalten“ immer wieder, weil seit v195 das neue Feld `contributions` lokal ergänzt wird, im Drive-Stand aber fehlt. Der Vergleich normalisiert jetzt beide Seiten vorher.

## v197
- Vorab-Beiträge dürfen ein Datum vor dem Reisebeginn haben (die Datumsprüfung „außerhalb der Reise“ gilt dafür nicht mehr).

## v198
- Budget: Neuer Bereich „Kosten aufteilen: Personen ausnehmen“. Je Posten (Flug, Mietwagen, Hotel, Stopp, Aktion, Beleg, Ausgabe) lassen sich einzelne Personen vom Kostenanteil ausnehmen; der Betrag verteilt sich auf die übrigen und fließt in Ausgleich und Personenkarten ein. Nutzt das vorhandene Feld `splitAmong`.

## v199
- Routen-Assistent: Zuordnung zwischen Liste und Karte. Jede Etappe hat dieselbe Nummer in der Liste und auf der Karte, Zwischenstopps tragen Kürzel wie 1a, 1b (Liste und Karte gleich). Ein Klick auf einen Stopp auf der Karte hebt die Etappe hervor.
- Einheitliche Begriffe: „Übernachtung“, „Übernachtung, automatisch vorgeschlagen“ und „Zwischenstopp, ohne Übernachtung“ in Liste, Karte, Legende, Hinweisen und Eingabe. Ortsnamen ohne Bundesland.
- Fehler behoben: Eine verspätete Antwort des Routendienstes konnte eine veraltete Routenlinie zwischenspeichern und nach einer Änderung wieder anzeigen.

## v200
- Routen-Assistent: Jede Etappe zeigt Ankunft, Nächte, Abreise mit Wochentag und „weiter nach …“. Auf der Karte tragen Start, Übernachtungen und Ziel dauerhaft ein Schild mit Nummer, Ort und Datum.

## v201
- Routen-Assistent: Der Start hat eine eigene Karte in der Liste (mit Nächten am Start, Abreise und „weiter nach …“), das Ende zeigt seine Nächte. Nummerierung ohne S und Z: der Start ist 1, danach geht es fortlaufend bis zum Ziel. Zwischenstopps tragen die Nummer ihrer Fahrt (2a, 2b …). Die Kartenschilder zeigen Nächte und Datum auch bei Start und Ziel.

## v202
- Routen-Assistent: Die Liste ist jetzt eine Abfolge von Orten und Fahrten. Jeder Ort (Start 1, Übernachtungen, Ziel) ist eine Karte mit Nummer, Name, Ankunft, Nächten und Abreise. Dazwischen steht die Fahrt mit Strecke, Fahrzeit und den Zwischenstopps (2a, 2b …).

## v203
- Routen-Assistent: Nächte am Start sind in der Liste einstellbar (− und +). Werden Nächte frei, erscheint ein Hinweis und ein Platzhalter „Noch zu verteilen: N Nächte“ am Listenende. Ist bei fester Reisedauer keine Nacht mehr frei, wird die Erhöhung abgelehnt und erklärt, dass zuerst an einem anderen Ort eine Nacht frei werden muss.

## v204
- Service Worker: Neue Versionen werden beim Installieren und beim Laden immer beim Server nachgeprüft (kein veralteter Browser-Zwischenspeicher mehr). Vorher konnte die Assistent-Seite bis zu 10 Minuten nach einem Update noch alt sein.

## v205
- Etappenkarte im Planer: Wird der Ortsname einer Etappe geändert, springt der Marker auf den neuen Ort. Bisher blieb er am Hotel des alten Ortes stehen. Liegt ein Hotel weit (über 30 km) vom Etappenort, gilt der Ortsname, und der Punkt ist mit „Hotel liegt nicht im Ort“ markiert. Bis die neue Koordinate geladen ist, wird kein alter Punkt gezeigt.
- Routen-Assistent (Route bearbeiten): Nach einer Namensänderung wird der neue Ort gesucht und nicht mehr die Koordinate des alten Hotels übernommen.

## v206
- Etappenliste im Planer: Jede Nacht wird einzeln mit Datum aufgeführt, auch ab drei Nächten (bisher als Bereich „Nacht 1–3“).

## v207
- Etappenliste im Planer wie im Routen-Assistenten: Nächte direkt in der Karte mit − / + einstellbar (mit derselben Rückfrage, woher die Nacht kommt) und in der Fahrt-Zeile alle Zwischenstopps in Reihenfolge, nummeriert (2a, 2b, …) und mit Hoch / Runter / Entfernen. Die Stopp-Marker auf der Karte tragen dieselben Nummern.

## v208
- Zwischenstopps in der Etappenliste: Pfeile durch den Verschiebegriff ersetzt, die Stopps lassen sich per Ziehen (am Handy gedrückt halten) umsortieren. Der Entfernen-Button bleibt.

## v209
- Heute, Tagesplan, Buchen und Assistent rechnen die Etappentage jetzt wie der Planer (Reisestart + Anreise-Verschiebung + Nächte) und nicht mehr aus dem Freitext-Datum der Etappe. Bisher zeigte Heute zu wenige oder falsche Tage, wenn der Planer die Nächte oder das Datum geändert hatte.
- Der Datumstext jeder Etappe wird beim Laden und Speichern automatisch an den Planer angeglichen.
- Die Erkennung „Heute unterwegs“ nutzt dieselbe Datumskette.

## v210
- Design-Review umgesetzt: Foto-Button in Heute blendet beim Runterscrollen aus; Etappennummer sitzt oben beim Ortsnamen (Laptop); „−“, „+“ und „✕“ sowie Kartenbuttons haben 44 px; Zwischenstopps sind einklappbar („2 Zwischenstopps ohne Übernachtung“); Nächte-Etikett entfällt, wo der Stepper steht; Unterkunfts-Karte in Heute ist am Handy eingeklappt; Kartenbuttons liegen unter der Karte statt darüber; Kopfzeile zeigt „Sichern“ bzw. „Offline“ statt nur „!“; Version steht unter dem Titel; Strecke ohne Einheit bekommt „km“; Schrift mindestens 12 px; doppelte „Noch X Tage“-Anzeige am Laptop entfernt; leere Kilometer-Kachel sagt „noch offen“.

## v211
- Preiswächter von Hand: Auf der Hotelkarte erinnert die App bei gebuchten, noch stornierbaren Hotels einmal pro Woche ans Nachsehen. Preis eintragen, „Heute geprüft“ tippen; ist er niedriger, zeigt die Karte die Ersparnis. Keine automatische Abfrage.

## v212
- Etappe öffnen → Aktionen: Bei mehrtägigem Aufenthalt sind die Aktionen unter „Alle Tage“ nach Tag sortiert, mit Überschrift je Tag („Sa 23. Okt“). Innerhalb eines Tages stehen Aktionen mit Uhrzeit zuerst, dann die ohne, jeweils in der bisherigen Reihenfolge. Die Nummern zählen in der angezeigten Reihenfolge.

## v213
- „Mit Claude planen“ bei „Ideen vorschlagen“ (Vor Ort) und „Ziele vorschlagen“ (Auf dem Weg), ohne API und ohne Zusatzkosten: Auftrag kopieren, in der Claude-App senden, Antwort einfügen.
- Prüfung: Koordinaten werden gelesen, fehlende per Ortssuche ergänzt, Warnung bei weiter Entfernung vom Etappenort bzw. von der Strecke, Hinweis „steht schon in der Planung“.
- „Übernehmen“ trägt Aktion (mit Tag) bzw. Zwischenstopp (mit Umweg) ein; „Nicht interessant“ wird gemerkt und beim nächsten Auftrag mitgegeben.
- Bestehende Vorschläge (Overpass/Wikipedia) bleiben unverändert.

## v214
- „Mit Claude planen“: Jeder Vorschlag hat den Button „Auf Karte zeigen“. Alle Vorschläge erscheinen als Punkte in der Karte rechts, der gewählte wird hervorgehoben und zentriert. Der bisherige Karten-Link heißt jetzt „Google Maps“.

## v215
- Vor Ort, „Alle Tage“: Aktionen lassen sich am Griff ziehen, in der Reihenfolge und über die Tage hinweg. Beim Loslassen unter einer Tagesüberschrift wechselt die Aktion in diesen Tag (auch in einen noch leeren Tag). Innerhalb eines Tages gilt jetzt deine Reihenfolge, nicht mehr die Uhrzeit.
- Jeder Tag hat eine Farbe (Punkt an der Überschrift, Nummernfeld in der Liste). Die ★-Punkte der Aktionen in der Karte haben dieselbe Farbe.

## v216
- Mehrere Hotels pro Etappe: Favorit (`stage.hotel`, zählt für Route, Tagesplan, Budget) und weitere Optionen (`stage.hotelOptions`). „Zum Favoriten machen“ tauscht, „Auf … festlegen“ schiebt die übrigen Buchungen nach „Noch stornieren“, bis sie als storniert abgehakt sind.
- Stornofristen aller Buchungen gesammelt unter Buchen, im Planungsstand und im Kalender-Export (Frist und Erinnerung drei Tage vorher). Hinweise bei Mehrfachbuchung und wenn das gebuchte Datum nicht zur Etappe passt.
- „Aus Buchung ausfüllen“: Auftrag kopieren, Buchungsbestätigung in der Claude-App anhängen, Antwort einfügen. Eine Buchung füllt das Formular, mehrere werden zusammen eingetragen.
- Kürzeres Hotelformular: Name, Preis, Buchungscode, Stornierung, Status; der Rest liegt unter „Weitere Angaben“. Hotelname aus der Liste wählen füllt Adresse und GPS.
- „Andere Hotels suchen“ überschreibt ein gebuchtes Hotel nicht mehr, sondern merkt das neue als Option vor.

## v217
- Buchen → „Bestätigungen prüfen“: liest die PDFs aus dem Drive-Ordner „Hotel Buchungsbestätigungen“ (deutsche Booking.com-Bestätigungen, ohne Claude), vergleicht sie mit den Hotels und trägt neue nach Bestätigung ein. Favoriten bleiben Favoriten, neue Hotels werden Option oder, wenn die Etappe noch keins hat, Favorit.
- Abweichungen werden angezeigt und nur mit Häkchen übernommen, leere Felder ergänzt. Fehlt eine PDF im Ordner, fragt die App nach: behalten, noch stornieren, entfernen oder später.
- Braucht einmalig das neue Google-Script (Aktionen `hotelFiles`, `hotelFile`, nur mit Schreibschlüssel). pdf.js 4.10.38 (Apache 2.0) liegt in `pdfjs/` und wird erst beim Prüfen geladen.
- Ausgelesene Stornofristen (PDF und „Aus Buchung ausfüllen“) werden zur Sicherheit 3 Tage früher eingetragen (`RT_SAFE_DAYS`), das echte Datum steht als `cancelReal` daneben. Von Hand eingetragene Fristen bleiben unverändert.

## v218
- Bestätigungen prüfen: liest jetzt auch Ferienwohnungen von Booking.com (Spalte „WOHNEINHEITEN“, Stornogebühren in US$) und Fristen wie „bis 16:00 Uhr am Tag vor der Anreise“.
- Bemerkungen nennen zusätzlich Parkkosten, Anzahlung, vorab eingezogene Kaution und Gebühren, die nicht im Gesamtpreis stecken.
