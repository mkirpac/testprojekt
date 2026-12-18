# Spezifikation: Teilnehmerliste

## 1. Zweck

Eine einfache Webseite, auf der sich Teilnehmer mit ihren Kontaktdaten und auf Wunsch mit einem Bild in eine Liste eintragen.
Die Liste wird als Tabelle angezeigt und ist zunächst alphabetisch nach Familiennamen sortiert;
man kann sie aber nach jeder Spalte sortieren.
So findet man jede Person schnell wieder.
Alle Einträge und Bilder werden in der Datenbank des Browsers (IndexedDB) gespeichert.
Mit einer Datenbank-Datei (`.json`) kann man alles sichern und auf ein anderes Gerät oder in einen anderen Browser hochladen.

## 2. Nutzer

| Nutzer          | Was sie tun                                                            |
|-----------------|------------------------------------------------------------------------|
| Teilnehmer      | Tragen sich selbst mit ihren Daten ein, laden ein Bild hoch, ändern ihre Daten. |
| Veranstalter    | Sehen sich die fertige Liste an, zum Beispiel für Rückfragen.          |

Die Nutzer brauchen keine Computerkenntnisse. Die Seite muss ohne Erklärung bedienbar sein.

## 3. Funktionen

### Muss (ohne das ist die App nicht fertig)

- M1: Formular mit den Feldern Name, Vorname, Telefonnummer, E-Mail, Teilnahme und Bild.
- M2: Knopf „Eintragen“ fügt die Person als neue Zeile in die Tabelle ein.
- M3: Name, Vorname, Telefonnummer, E-Mail und Teilnahme sind Pflichtfelder. Fehlt eine Angabe, wird nichts eingetragen und ein Hinweis erscheint.
- M4: Standard-Sortierung: alphabetisch nach Name (Familienname). Andere Sortierungen siehe M21.
  - Umlaute werden richtig einsortiert (zum Beispiel „Müller“ bei „M“).
  - Groß- und Kleinschreibung spielt keine Rolle.
  - Bei gleichem Namen wird nach Vorname sortiert.
- M5: Die Titelzeile mit den Spaltennamen bleibt immer oben sichtbar, auch beim Scrollen.
- M6: Alle Einträge und Bilder werden in der IndexedDB-Datenbank des Browsers gespeichert (siehe Abschnitt 4).
  Beim Start öffnet die App die Datenbank von selbst und zeigt die vorhandenen Einträge. Man muss nichts auswählen.
  Jede Änderung wird sofort gespeichert.
- M7: Nach dem Eintragen wird das Formular geleert, damit die nächste Person sich eintragen kann.
- M8: Jeder Eintrag kann bearbeitet werden:
  - Jede Zeile hat einen Knopf „Bearbeiten“.
  - Ein Klick lädt die Daten der Zeile ins Formular. Der Knopf heißt dann „Speichern“.
  - Daneben erscheint „Abbrechen“. Damit bleibt der Eintrag unverändert.
  - Beim Speichern gelten dieselben Regeln wie beim Eintragen (M3, M9).
  - Nach dem Speichern wird die Tabelle neu sortiert und die Datenbank aktualisiert.
- M9: Bild hochladen (freiwillig):
  - Erlaubt sind nur JPG-Bilder (Endung `.jpg` oder `.jpeg`, und die Datei muss wirklich ein JPG sein).
  - Das Bild darf höchstens 2 MB groß sein (2 × 1024 × 1024 Byte).
  - Passt das Bild nicht, wird nichts eingetragen und ein Hinweis erklärt den Grund.
  - Das Bild wird in der Datenbank gespeichert.
  - Die Tabelle zeigt in der Spalte „Bild“ ein kleines Vorschaubild.
  - Beim Bearbeiten kann ein neues Bild hochgeladen werden (ersetzt das alte) oder das Bild entfernt werden.
  - Wird ein Bild ersetzt, entfernt oder der Eintrag gelöscht, wird die alte Bilddatei aus `Bilder` gelöscht.
- M10: Große Bildansicht im Popup-Fenster:
  - Ein Klick auf das Vorschaubild öffnet ein Popup-Fenster mit dem Bild.
  - Das Popup hat einen Knopf „Schließen“. Es schließt sich auch mit der Esc-Taste oder mit einem Klick neben das Fenster.
  - Das Bild wird höchstens 1200 Pixel breit und 1200 Pixel hoch angezeigt.
    Ist der Bildschirm kleiner, passt sich das Bild dem Bildschirm an, damit der Knopf „Schließen“ immer sichtbar bleibt.
  - Kleinere Bilder werden in Originalgröße angezeigt, also nicht vergrößert.
  - Das Seitenverhältnis bleibt immer erhalten. Kein Bild wird verzerrt, auch nicht das Vorschaubild.
- M11: Prüfung der E-Mail-Adresse:
  - Genau ein „@“. Davor Buchstaben, Ziffern und `. _ % + -`, kein Punkt am Anfang oder Ende, keine zwei Punkte hintereinander.
  - Danach eine Domain mit mindestens einem Punkt und einer Endung aus mindestens 2 Buchstaben (zum Beispiel `.de`).
  - Ist das Format falsch, erscheint ein Hinweis, sobald man das Feld verlässt, und der Eintrag wird nicht gespeichert.
  - Gespeicherte oder hochgeladene Einträge mit falschem E-Mail-Format werden in der Tabelle rot markiert,
    und beim Laden erscheint ein Hinweis mit ihrer Anzahl.
- M12: Teilnahme an der Veranstaltung (Pflichtfeld):
  - Frage „Nimmst du an der Veranstaltung teil?“ mit zwei Auswahlknöpfen „Ja“ und „Nein“.
  - Am Anfang ist keiner ausgewählt. So ist sicher, dass die Person sich bewusst entschieden hat
    (ein einzelnes Kästchen ohne Haken könnte „Nein“ oder „vergessen“ bedeuten).
  - Ohne Auswahl wird nichts eingetragen und ein Hinweis erscheint.
  - Die Tabelle zeigt in der Spalte „Teilnahme“ „✓ Ja“ (grün) oder „✗ Nein“ (orange).
  - Einträge ohne diese Angabe (zum Beispiel aus einer hochgeladenen Datenbank-Datei) zeigen „⚠ fehlt“ (rot).
    Beim Laden erscheint ein Hinweis mit ihrer Anzahl. Beim Bearbeiten muss die Angabe ergänzt werden.
- M13: Eigene Übersichtstabelle mit der Anzahl der Teilnehmer und Nichtteilnehmer:
  - Steht rechts neben dem Formular, mit der Überschrift „Übersicht“ (siehe Abschnitt 5).
  - Zeilen: „✓ Nehmen teil“ (grün), „✗ Nehmen nicht teil“ (orange) und darunter „Gesamt“.
  - Die Zeile „⚠ Ohne Angabe“ (rot) erscheint nur, wenn es Einträge ohne Angabe zur Teilnahme gibt.
  - Die Zahlen werden nach jedem Eintragen, Bearbeiten und Löschen sofort aktualisiert.
- M14: Prüfung der Telefonnummer:
  - Nur Ziffern. Buchstaben und Sonderzeichen (zum Beispiel `+`, `-`, `/`, Klammern) sind nicht erlaubt.
    Leerzeichen zum besseren Lesen sind erlaubt (`0170 1234567`).
  - Die Nummer beginnt mit `0`.
  - Sie hat mindestens 9 Ziffern (Leerzeichen zählen nicht mit).
- M15: Name und Vorname dürfen keine Ziffern enthalten.
- M16: Name und Vorname beginnen automatisch mit einem Großbuchstaben:
  - Jeder Namensteil wird am Anfang großgeschrieben, auch nach Bindestrich und Leerzeichen
    („anna-lena“ → „Anna-Lena“, „anna maria“ → „Anna Maria“).
  - Der Rest bleibt unverändert, damit Schreibweisen wie „McDonald“ erhalten bleiben.
  - Das passiert, sobald man das Feld verlässt, und noch einmal beim Eintragen.
  - Bewusste Vereinfachung: Auch Namenszusätze wie „von“ oder „van“ werden großgeschrieben
    („von der leyen“ → „Von Der Leyen“).
- M17: Keine doppelten Namen:
  - Jede Kombination aus Name und Vorname darf nur **einmal** in der Liste stehen.
    Als gleich gilt: Groß/klein egal, mehrere Leerzeichen zählen wie eines, aber „Muller“ ist nicht „Müller“.
  - Neu eintragen oder Bearbeiten mit einem Namen, den es schon gibt, wird abgelehnt.
    Ein Hinweis nennt den vorhandenen Eintrag (mit Telefonnummer). Beim Bearbeiten zählt der Eintrag selbst nicht als doppelt.
  - Stehen trotzdem doppelte Einträge in der Liste (zum Beispiel aus einer hochgeladenen Datenbank-Datei):
    - Die betroffenen Zeilen werden rot hinterlegt.
    - Oben erscheint eine rote Warnung mit den doppelten Namen und ihrer Anzahl.
    - Die App besteht darauf, dass die überzähligen Einträge gelöscht werden: Bis dahin sind
      Eintragen und alle „Bearbeiten“-Knöpfe gesperrt. Nur „Löschen“ ist möglich.
    - Die Sicherheitsfrage beim Löschen nennt Telefonnummer und E-Mail, damit klar ist, welcher Eintrag gemeint ist.
    - Sobald jeder Name nur noch einmal vorkommt, verschwinden Warnung und Sperre sofort.
  - Folge dieser Regel: Zwei verschiedene Personen mit genau gleichem Namen können sich nicht beide eintragen.
- Für M11, M14 und M15 gilt: Der Hinweis erscheint, sobald man das Feld verlässt, und verschwindet,
  sobald die Eingabe stimmt. Gespeicherte oder hochgeladene Einträge, die gegen eine Regel verstoßen (zum Beispiel ältere
  Telefonnummern mit `+49`), werden in der Tabelle rot markiert; der Grund erscheint, wenn man mit der Maus darauf zeigt.
- M18: Liste drucken, als PDF speichern oder per E-Mail senden:
  - Eigener Bereich „Liste drucken oder versenden“ unter der Teilnehmerliste.
  - Auswahl „Welche Einträge?“: Alle Einträge, nur Zusagen oder nur Absagen.
  - Die ausgegebene Liste enthält: Titel, Stand (Datum und Uhrzeit), Auswahl mit Anzahl, Zusammenfassung
    (nehmen teil / nicht teil / ohne Angabe / gesamt) und eine Tabelle mit Nr., Name, Vorname, Telefonnummer,
    E-Mail und Teilnahme, alphabetisch nach Name (unabhängig von der Sortierung der Tabelle, M21).
    Bilder und Knöpfe erscheinen nicht.
  - **Sortierung beim Drucken und als PDF bei „Alle Einträge“:** nach Teilnahme, in drei Blöcken mit
    Zwischenüberschrift und Anzahl: „Nehmen teil“, dann „Nehmen nicht teil“, dann „Ohne Angabe zur Teilnahme“
    (nur wenn es solche Einträge gibt). Innerhalb eines Blocks alphabetisch nach Name, dann Vorname.
    Die Nummerierung läuft über alle Blöcke durch. Die E-Mail bleibt alphabetisch sortiert.
  - **Drucken:** öffnet das Druckfenster des Browsers mit einer eigenen Druckansicht
    (weißes Papier, schwarze Schrift, Rahmenlinien, Titelzeile auf jeder Seite wiederholt).
  - **Als PDF speichern:** öffnet ebenfalls das Druckfenster; ein Hinweis erklärt, dass man dort
    „Als PDF speichern“ bzw. „Microsoft Print to PDF“ wählt. Vorgeschlagener Dateiname: `Teilnehmerliste_JJJJ-MM-TT`.
    (Ein PDF direkt zu erzeugen ginge nur mit einer externen Bibliothek, die laut CLAUDE.md nicht erlaubt ist.)
  - **Per E-Mail senden:** öffnet das Standard-E-Mail-Programm des Geräts (zum Beispiel Outlook) über einen
    `mailto:`-Link, mit Betreff „Teilnehmerliste – Stand TT.MM.JJJJ“ und der Liste als Text. Die Empfänger trägt man selbst ein.
    - Ist die Liste zu lang für einen `mailto:`-Link (mehr als 1800 Zeichen, das sind etwa 13 Einträge),
      wird sie in die Zwischenablage kopiert; in der E-Mail steht ein Hinweis, sie mit Strg + V einzufügen.
    - Anhänge (zum Beispiel die PDF-Datei) kann ein Browser auf diesem Weg nicht mitschicken.
      Dafür speichert man die Liste als PDF und hängt sie im E-Mail-Programm selbst an.
  - Die Knöpfe sind gesperrt, solange es keine Einträge gibt. Ist die gewählte Auswahl leer, erscheint ein Hinweis.
  - Hinweis zum Datenschutz: Die Liste enthält Telefonnummern und E-Mail-Adressen. Sie sollte nur an Personen
    gesendet werden, die diese Daten haben dürfen.
- M19: KI-Bild für Teilnehmer ohne eigenes Bild:
  - Klickt man auf „Eintragen“ bzw. „Speichern“, ohne ein Bild ausgesucht zu haben, und hat der Eintrag
    noch kein Bild, erscheint ein Fenster „Kein Bild ausgewählt“ mit dem Namen der Person.
    (Keine Frage, wenn ein eigenes Bild gewählt ist, der Eintrag schon ein Bild hat oder beim Bearbeiten
    „Bild entfernen“ angehakt ist.)
  - Im Fenster wählt man die Art des Bildes: Figur (gezeichnet), Tier, Landschaft oder Abstrakt.
  - Drei Knöpfe:
    - **„✨ KI-Bild erstellen“**: Das Bild wird erstellt und zusammen mit dem Eintrag gespeichert.
      Während des Wartens steht unter dem Formular „Bild wird erstellt … bis zu 45 Sekunden“.
    - **„Ohne Bild speichern“**: Der Eintrag wird wie bisher ohne Bild gespeichert.
    - **„Zurück“** (oder Esc-Taste): Es wird nichts gespeichert, die Eingaben bleiben im Formular.
  - Das Bild erstellt der kostenlose Dienst **pollinations.ai** im Internet (kein Konto und kein Schlüssel nötig).
    Gesendet wird **nur die Beschreibung der Bildart** (zum Beispiel „cute friendly animal mascot avatar …“),
    **keine Namen, Fotos oder anderen Daten**. Das steht auch als Hinweis im Fenster.
  - Das Bild wird auf 512 × 512 Pixel gebracht (mittig zugeschnitten, nicht verzerrt), als JPG gespeichert
    und in der Datenbank mit der Endung `_KI.jpg` abgelegt, zum Beispiel `Fischer_Tom_1797600240424_KI.jpg`.
  - **Ersatz-Bild:** Antwortet der Dienst nicht innerhalb von 45 Sekunden, ist er überlastet, ist das Limit
    erreicht oder fehlt das Internet, erstellt die App selbst ein buntes Bild mit den Initialen
    (zum Beispiel „SK“ für Sara Klein) und speichert es mit der Endung `_Avatar.jpg`.
    Eine Meldung unter dem Formular nennt den Grund. Der Eintrag wird in jedem Fall gespeichert.
  - Das erstellte Bild kann man wie jedes andere Bild über „Bearbeiten“ ersetzen oder entfernen.
  - Grenzen des kostenlosen Dienstes: höchstens etwa 1 Bild alle 45 Sekunden pro Internetanschluss,
    manchmal überlastet; im Bild steht unten rechts ein kleines „pollinations.ai“-Logo.
    Der Dienst ist keine Programm-Bibliothek, sondern wird nur über eine Internet-Adresse aufgerufen.

- M20: Die Seite erkennt selbst, ob sie von einem **Handy** oder einem **PC** aufgerufen wird:
  - Erkennung in dieser Reihenfolge: (1) der Browser meldet selbst „mobil“ (`navigator.userAgentData.mobile`),
    (2) die Gerätekennung des Browsers (iPhone, Android-Handy usw.), (3) nur Finger-Bedienung ohne Maus
    und ein kleiner Bildschirm (kürzere Seite höchstens 600 px).
  - **Tablets** (iPad, Android-Tablets) gelten als PC, weil dort genug Platz für die Tabelle ist.
  - Oben steht, was erkannt wurde: „📱 Handy-Ansicht (automatisch erkannt)“ bzw. „💻 PC-Ansicht (automatisch erkannt)“.
  - Daneben ein Link „Zur PC-Ansicht wechseln“ bzw. „Zur Handy-Ansicht wechseln“, falls die Erkennung nicht passt.
    Die eigene Wahl merkt sich der Browser (`localStorage`) und zeigt „(selbst gewählt)“.
    Wechselt man zurück zur erkannten Ansicht, wird die gespeicherte Wahl gelöscht.
  - **Auf dem Handy ist anders:**
    - Die Liste besteht aus **Karten** untereinander statt aus einer breiten Tabelle: In jeder Karte steht
      vor jedem Wert die Beschriftung (Name, Vorname, Telefon, E-Mail, Teilnahme, Bild), der Name groß,
      darunter große Knöpfe „Bearbeiten“ und „Löschen“. Die Seite muss nicht seitlich geschoben werden.
      Doppelte Einträge haben eine rote Karte, der Eintrag in Bearbeitung eine blaue.
    - Beim Bild gibt es zusätzlich den Knopf **„📷 Foto aufnehmen“**, der direkt die (Selfie-)Kamera öffnet.
      Danach steht „✓ Foto aufgenommen“. Es zählt immer das zuletzt gewählte Bild (Foto oder Datei).
      Kamera-Fotos werden automatisch auf höchstens 1600 Pixel (längste Seite) verkleinert und als JPG gespeichert,
      damit sie unter 2 MB bleiben. Das Seitenverhältnis bleibt erhalten.
    - **„Drucken“ und „Als PDF speichern“ sind ausgeblendet**, weil das auf Handys oft schlecht funktioniert.
      Der Bereich heißt dort „Liste versenden“ und hat nur „Per E-Mail senden“.
  - Am PC bleibt alles wie bisher.

- M21: Die Tabelle lässt sich nach jeder Spalte sortieren:
  - **Am PC:** Die Spaltennamen Name, Vorname, Telefonnummer, E-Mail, Teilnahme und Bild sind anklickbar.
    Erster Klick: aufsteigend (▲), noch ein Klick auf dieselbe Spalte: absteigend (▼).
    Die aktive Spalte ist blau mit Pfeil; die anderen zeigen ein blasses „↕“. Über der Tabelle steht ein kurzer Tipp dazu.
  - **Auf dem Handy** (Karten-Ansicht ohne Spaltennamen): Auswahl „Sortieren nach“ über den Karten,
    zum Beispiel „Name (A–Z)“, „Name (Z–A)“, „Telefonnummer (aufsteigend)“, „Teilnahme (Ja zuerst)“.
  - So wird sortiert:
    - Name, Vorname, E-Mail: alphabetisch (Umlaute richtig, Groß/klein egal), A–Z oder Z–A.
    - Telefonnummer: Ziffer für Ziffer wie im Telefonbuch (Leerzeichen zählen nicht): 0170 … vor 0171 … vor 089 ….
    - Teilnahme: „Ja zuerst“ (Ja, Nein) oder „Nein zuerst“ (Nein, Ja).
    - Bild: „mit Bild zuerst“ oder „ohne Bild zuerst“.
    - Leere Angaben (zum Beispiel fehlende Teilnahme oder Telefonnummer) stehen in beiden Richtungen am Ende.
    - Bei Gleichstand wird nach Name und dann Vorname (A–Z) sortiert.
  - Die gewählte Sortierung gilt auch nach dem Eintragen, Bearbeiten und Löschen, und der Browser merkt sie sich
    (`localStorage`), auch nach dem Neuladen. Standard ist „Name (A–Z)“.
  - Die Sortierung ändert nur die Anzeige. Druckliste, PDF und E-Mail bleiben sortiert wie in M18 beschrieben.

- M22: Startdaten automatisch laden:
  - Neben `index.html` liegt auf GitHub Pages die Datei `teilnehmer-datenbank.json` (Aufbau wie in Abschnitt 4).
  - Beim **ersten Besuch** in einem Browser lädt die App sie automatisch, aber **nur, wenn die Datenbank im Browser
    noch leer ist**. Die Meldung lautet „Startdaten von der Website geladen: x Einträge und y Bilder …“
    mit dem Hinweis, dass Änderungen nur in diesem Browser gespeichert werden.
  - Danach lädt die App die Datei **nie wieder von selbst** (gemerkt in `localStorage`). Eigene Änderungen
    bleiben erhalten; auch gelöschte Einträge kommen nicht zurück, selbst wenn man alle löscht.
    Erst nach „Browserdaten löschen“ gilt der Browser wieder als neu.
  - Hat der Browser beim ersten Besuch schon Einträge, wird nichts geladen.
  - Fehlt die Datei, ist man offline oder ist die Seite lokal als Datei geöffnet, passiert nichts (keine Fehlermeldung).
    Ist die Datei kaputt, erscheint eine Meldung, und die Datenbank bleibt leer.
  - Die Website kann die Datei nur lesen. Neue Startdaten veröffentlicht man so: „Datenbank herunterladen“,
    die Datei in `teilnehmer-datenbank.json` umbenennen, im Projektordner ersetzen und zu GitHub hochladen.
    Browser, die schon Daten haben, übernehmen sie nicht automatisch, sondern nur über „Datenbank hochladen“.

### Soll (wichtig, aber nicht zwingend für die erste Version)

- S3: Einen Eintrag löschen können (mit Sicherheitsfrage „Wirklich löschen?“).

### Bewusst nicht (gehört nicht zu dieser App)

- Keine Anmeldung mit Benutzername und Passwort.
- Kein Server und keine gemeinsame Online-Liste für mehrere Geräte.
- Kein automatischer Versand von E-Mails oder SMS an Teilnehmer.
  (Die Liste kann aber über das eigene E-Mail-Programm verschickt werden, siehe M18.)
- Kein direktes Erzeugen von PDF-Dateien ohne Druckfenster (bräuchte eine externe Bibliothek).
- Keine Datenbank auf einem Server. Die Daten liegen nur in der IndexedDB des Browsers auf dem jeweiligen Gerät.
- Kein Zusammenführen beim Hochladen: Eine hochgeladene Datenbank-Datei ersetzt immer alle Einträge.
- Kein Zuschneiden, Drehen oder Verkleinern von hochgeladenen Bildern (Ausnahmen: KI-Bilder werden auf 512 × 512 Pixel
  gebracht, Fotos mit der Handy-Kamera auf höchstens 1600 Pixel verkleinert, siehe M19 und M20).
- Keine KI-Bilder aus echten Fotos oder aus Namen der Teilnehmer (Datenschutz, siehe M19).
- Keine anderen Bildformate als JPG (also kein PNG, HEIC usw.).

## 4. Daten

### Felder

Jeder Eintrag besteht aus diesen Angaben:

| Feld          | Bedeutung                   | Pflicht | Beispiel                           |
|---------------|-----------------------------|---------|------------------------------------|
| Name          | Familienname (Nachname)     | ja      | Müller                             |
| Vorname       | Vorname                     | ja      | Anna                               |
| Telefonnummer | Telefonnummer (beginnt mit 0, mind. 9 Ziffern) | ja | 0170 1234567           |
| E-Mail        | E-Mail-Adresse              | ja      | anna.mueller@example.de            |
| Teilnahme     | Nimmt an der Veranstaltung teil | ja  | `ja` oder `nein`                   |
| Bild          | Pfad zur Bilddatei          | nein    | Bilder/Mueller_Anna_1766063400000.jpg |

- Leerzeichen am Anfang und Ende einer Eingabe werden entfernt.
- Die Einträge und Bilder dürfen für alle sichtbar sein, die die Seite benutzen.

### Datenbank im Browser (IndexedDB)

- Name der Datenbank: `teilnehmerliste`. Sie hat zwei Speicher:
  - `teilnehmer`: ein Datensatz pro Person mit `id` (interne Nummer), `name`, `vorname`, `telefon`,
    `email`, `teilnahme` (`ja`, `nein` oder leer) und `bild` (Name des Bildes oder leer).
  - `bilder`: die JPG-Bilder selbst, gefunden über ihren Namen.
- Name eines Bildes: `Bilder/Name_Vorname_Zeitstempel.jpg`.
  Umlaute werden umgeschrieben (ü → ue), Sonderzeichen durch `_` ersetzt.
  Der Zeitstempel sorgt dafür, dass zwei Personen mit gleichem Namen sich nicht gegenseitig das Bild überschreiben.
- Erstellte Bilder (M19) haben eine Endung: `…_KI.jpg` (vom KI-Dienst) bzw. `…_Avatar.jpg` (Ersatz-Bild mit Initialen).
- Wird ein Bild ersetzt oder ein Eintrag gelöscht, wird auch das alte Bild aus der Datenbank gelöscht.

### Datenbank-Datei zum Hoch- und Herunterladen (`.json`)

- Oben auf der Seite gibt es zwei Knöpfe:
  - **„⬇ Datenbank herunterladen“** speichert alle Einträge **und Bilder** in einer Datei
    `teilnehmer-datenbank_JJJJ-MM-TT.json` im Download-Ordner. Gesperrt, solange es keine Einträge gibt.
  - **„⬆ Datenbank hochladen“** lädt eine solche Datei in den Browser.
    Sie **ersetzt alle** Einträge und Bilder, die dort gespeichert sind. Gibt es schon Einträge,
    fragt die App vorher nach („… ersetzt ALLE x Einträge … Jetzt ersetzen?“) und empfiehlt eine Sicherung.
- So kann man die Daten sichern, auf ein anderes Gerät bringen oder von der lokalen `index.html`
  zur Online-Version (GitHub Pages) übertragen.
- Aufbau der Datei (JSON, UTF-8):

```json
{
 "format": "teilnehmerliste-datenbank",
 "version": 1,
 "erstellt": "2026-12-18T13:40:00.000Z",
 "anzahl": 2,
 "teilnehmer": [
  { "name": "Becker", "vorname": "Anton", "telefon": "0171 2223334", "email": "anton@example.de",
    "teilnahme": "nein", "bild": "" },
  { "name": "Müller", "vorname": "Anna", "telefon": "0170 1234567", "email": "anna.mueller@example.de",
    "teilnahme": "ja", "bild": "Bilder/Mueller_Anna_1766063400000.jpg" }
 ],
 "bilder": {
  "Bilder/Mueller_Anna_1766063400000.jpg": "data:image/jpeg;base64,/9j/4AAQ…"
 }
}
```

- Prüfungen beim Hochladen:
  - Ist die Datei kein JSON oder fehlt `"format": "teilnehmerliste-datenbank"`, wird sie abgelehnt
    und die bisherigen Daten bleiben unverändert. Dasselbe gilt für Dateien aus einer neueren Version.
  - Ein Bild wird nur übernommen, wenn es ein echtes JPG mit höchstens 2 MB ist und einen gültigen Namen hat.
    Sonst wird der Eintrag ohne Bild übernommen, und eine Meldung nennt die Anzahl.
  - Völlig leere Einträge werden weggelassen. `teilnahme` wird wie gewohnt geprüft (`ja`/`nein`, sonst „fehlt“).
  - Einträge mit fehlerhaften Angaben oder doppelte Namen werden übernommen, aber wie gewohnt rot markiert (M11–M17).
- Die Datei enthält persönliche Daten. Heruntergeladene Sicherungen (`teilnehmer-datenbank_JJJJ-MM-TT.json`)
  werden deshalb nicht zu GitHub hochgeladen (`.gitignore`). Ausnahme: die Startdaten `teilnehmer-datenbank.json` (M22).
- **Umstieg von `liste.txt`:** Frühere Versionen speicherten in `liste.txt` und im Ordner `Bilder`.
  Die vorhandenen Einträge wurden einmalig in die Datei `teilnehmer-datenbank.json` umgewandelt,
  die man über „Datenbank hochladen“ übernimmt. `liste.txt` und `Bilder` werden danach nicht mehr verwendet.

## 5. Oberfläche

- Aufbau von oben nach unten:
  1. Überschrift „Teilnehmerliste“
  2. Knöpfe „Datenbank hochladen“ und „Datenbank herunterladen“ und eine Statuszeile (siehe Abschnitt 4)
  3. Formular mit den Feldern und dem Knopf „Eintragen“ (beim Bearbeiten: „Speichern“ und „Abbrechen“)
  4. Übersichtstabelle „Übersicht“ mit der Anzahl der Teilnehmer und Nichtteilnehmer (siehe M13).
     Sie steht **rechts neben dem Formular**, oben bündig mit ihm.
     Ist das Fenster dafür zu schmal (zum Beispiel auf dem Handy), steht sie unter dem Formular.
  5. Überschrift „Alle Einträge“ und Tabelle mit den Spalten Name, Vorname, Telefonnummer, E-Mail, Teilnahme, Bild und einer Spalte mit den Knöpfen „Bearbeiten“ und „Löschen“
  6. Bereich „Liste drucken oder versenden“ mit Auswahl und den Knöpfen „Drucken“, „Als PDF speichern“ und „Per E-Mail senden“ (siehe M18)
- Jedes Eingabefeld hat eine sichtbare Beschriftung. Beim Bildfeld steht „freiwillig, nur JPG, höchstens 2 MB“.
- Beim Bearbeiten zeigt das Formular, ob schon ein Bild vorhanden ist, und bietet „Bild entfernen“ an.
- Die Zeile, die gerade bearbeitet wird, ist in der Tabelle hervorgehoben.
- Schriftart: Arial (einfache Schrift ohne Verzierungen).
  Falls Arial fehlt, wird eine ähnliche Schrift verwendet: `font-family: Arial, sans-serif;`
- Schriftgröße: 15 px (früher 11 px; für bessere Lesbarkeit erhöht)
- Hintergrund: immer schwarz (`#000000`)
- Schriftfarbe: weiß (`#ffffff`), damit der Text auf dem schwarzen Hintergrund gut lesbar ist.
- Die Titelzeile der Tabelle hebt sich von den anderen Zeilen ab (zum Beispiel fett und mit eigener Hintergrundfarbe).

### Design (modern und benutzerfreundlich)

- Die Bereiche (Kopf, Formular, Übersicht, Liste) stehen in dunkelgrauen „Karten“ mit abgerundeten Ecken
  auf dem schwarzen Hintergrund. Die Seite ist höchstens 1200 px breit und mittig.
- Eine Akzentfarbe (Blau) für die wichtigsten Knöpfe („Eintragen“/„Speichern“, „KI-Bild erstellen“).
  Grün = nimmt teil, Orange = nimmt nicht teil, Rot = Fehler, fehlende Angabe, Löschen.
- Eingabefelder und Knöpfe sind mindestens 44 px hoch, damit man sie auch auf dem Tablet gut treffen kann.
- Pflichtfelder haben einen roten Stern (*). Jedes Feld zeigt ein Beispiel (zum Beispiel „z. B. 0170 1234567“).
- Name/Vorname und Telefon/E-Mail stehen jeweils nebeneinander, auf schmalen Bildschirmen untereinander.
- Die Teilnahme wird mit zwei großen Kacheln „✓ Ja, ich bin dabei“ und „✗ Nein, leider nicht“ gewählt.
  Die gewählte Kachel leuchtet grün bzw. orange.
- Fehlerhafte Felder sind rot umrandet; die Hinweise stehen gesammelt in einem roten Kasten über dem Knopf.
- Die Übersicht zeigt große Zahlen und darunter einen farbigen Balken mit dem Anteil der Zu- und Absagen.
  Am Computer bleibt sie beim Scrollen sichtbar.
- Ist die Liste leer, steht dort ein Hinweis („Noch keine Einträge …“).
- Mit der Tastatur ist immer gut sichtbar, wo man gerade ist (blauer Rahmen).
- Auf Handy und Tablet stehen alle Bereiche untereinander. Auf dem Handy wird die Liste als Karten gezeigt (M20).

## 6. Technik und Grenzen

### Technik

- Nur HTML, CSS und JavaScript, keine externen Bibliotheken (siehe CLAUDE.md).
- Keine Passwörter oder Schlüssel in den Dateien (siehe CLAUDE.md).
- Die App läuft durch Öffnen der Datei `index.html` im Browser, ohne Installation.
- Die App ist zusätzlich online unter https://mkirpac.github.io/testprojekt/ erreichbar (GitHub Pages).
  Auch dort werden Änderungen nur in der Datenbank des Browsers **auf dem eigenen Gerät** gespeichert,
  nie auf GitHub. Beim ersten Besuch lädt die Seite die Startdaten `teilnehmer-datenbank.json` (M22).
- **Achtung Datenschutz:** `teilnehmer-datenbank.json` liegt öffentlich auf GitHub Pages und im Git-Verlauf.
  Jeder mit der Adresse kann Namen, Telefonnummern, E-Mail-Adressen und Fotos darin sehen.
  Das ist auf ausdrücklichen Wunsch so. Personen dürfen nur mit ihrem Einverständnis darin stehen.
- Einzige Verbindung ins Internet: Wählt man „KI-Bild erstellen“ (M19), fragt die App bei pollinations.ai
  ein Bild an. Dabei werden keine persönlichen Daten gesendet. Alles andere funktioniert ohne Internet.

### Wie die App speichert

Die App nutzt die **IndexedDB**, eine Datenbank, die in jeden aktuellen Browser eingebaut ist
(Chrome, Edge, Firefox, Safari, auch auf Handy und Tablet). Dafür braucht es keine externe Bibliothek.

1. Beim Start öffnet die App die Datenbank und zeigt alle Einträge. Beim ersten Start ist sie leer.
2. Jede Änderung (Eintragen, Bearbeiten, Löschen) wird sofort gespeichert.
3. Die App bittet den Browser, die Daten dauerhaft aufzubewahren (`navigator.storage.persist`).

### Grenzen

- Die Daten liegen **nur in diesem Browser auf diesem Gerät**. Ein anderer Browser, ein anderes Gerät,
  die lokale `index.html` und die Online-Version unter GitHub Pages haben jeweils **eigene, getrennte** Datenbanken.
  Übertragen geht mit „Datenbank herunterladen“ und „Datenbank hochladen“.
- Löscht man im Browser die Website-Daten („Browserdaten löschen“, „Cookies und Website-Daten“),
  ist auch die Teilnehmerliste weg. Deshalb regelmäßig mit „Datenbank herunterladen“ sichern.
- In privaten Fenstern (Inkognito) wird die Datenbank beim Schließen des Fensters gelöscht;
  manche Browser speichern dort gar nichts. Dann zeigt die App einen Hinweis.
- Gedacht ist ein gemeinsames Gerät, zum Beispiel am Eingang.
- Alle, die das Gerät benutzen, sehen und ändern die Daten und Bilder der anderen Teilnehmer. Das ist so gewollt.
- Für mehrere Hundert Einträge ausgelegt, nicht für sehr große Listen. Die Datenbank-Datei wird mit vielen Bildern
  groß (etwa 1,4 MB pro 1 MB Bild).

## 7. Abnahmekriterien

Die App gilt als fertig, wenn alle folgenden Prüfungen klappen (in einem aktuellen Browser, zum Beispiel Chrome oder Edge):

1. Ich trage „Müller, Anna, 0170 1234567, anna@example.de“ ohne Bild ein. Die Zeile erscheint in der Tabelle.
2. Nach dem Eintragen sind alle Formularfelder wieder leer.
3. Ich trage nacheinander „Schmidt“, „Becker“ und „Albrecht“ ein. Die Tabelle zeigt die Reihenfolge Albrecht, Becker, Schmidt.
4. Ich trage „Özdemir“ und „Otto“ ein. „Otto“ und „Özdemir“ stehen beide beim Buchstaben O, nicht am Ende der Liste.
5. Ich trage „becker“ (klein geschrieben) ein. Der Eintrag steht bei den anderen „Becker“-Einträgen.
6. Ich trage „Becker, Zoe“ und „Becker, Anton“ ein. „Becker, Anton“ steht vor „Becker, Zoe“.
7. Ich lasse ein Pflichtfeld leer und klicke „Eintragen“. Es wird nichts eingetragen und ein Hinweis erscheint.
8. Ich trage mehr als 30 Personen ein und scrolle nach unten. Die Titelzeile bleibt oben sichtbar.
9. Ich klicke bei „Albrecht“ auf „Bearbeiten“, ändere den Namen in „Zimmermann“ und klicke „Speichern“.
   Die Zeile steht jetzt am Ende der Liste und heißt „Zimmermann“.
10. Ich klicke auf „Bearbeiten“, ändere etwas und klicke „Abbrechen“. Der Eintrag ist unverändert.
11. Ich klicke auf „Bearbeiten“, leere ein Pflichtfeld und klicke „Speichern“. Es wird nichts gespeichert und ein Hinweis erscheint.
12. Ich trage eine Person mit einem JPG-Bild unter 2 MB ein. In der Tabelle erscheint das Vorschaubild,
    und nach dem Neuladen der Seite ist es immer noch da.
13. Ich versuche, ein PNG-Bild hochzuladen. Es wird nichts eingetragen und ein Hinweis erscheint.
14. Ich versuche, ein JPG-Bild über 2 MB hochzuladen. Es wird nichts eingetragen und ein Hinweis nennt die Größe.
15. Ich benenne eine PNG-Datei in `.jpg` um und lade sie hoch. Sie wird abgelehnt.
16. Ich ersetze beim Bearbeiten das Bild. Das neue Bild wird angezeigt, das alte Bild ist aus der Datenbank gelöscht
    (eine heruntergeladene Datenbank-Datei enthält nur noch das neue).
17. Ich entferne beim Bearbeiten das Bild. Die Tabelle zeigt kein Bild mehr, das Bild ist aus der Datenbank gelöscht.
18. Ich lösche einen Eintrag mit Bild. Auch das Bild ist aus der Datenbank gelöscht.
19. Ich klicke auf „Datenbank herunterladen“. Im Download-Ordner liegt `teilnehmer-datenbank_JJJJ-MM-TT.json`
    mit allen Einträgen und Bildern; die Meldung nennt die Anzahl.
20. Umlaute wie „ü“ und „Ö“ sind nach dem Herunter- und wieder Hochladen unverändert.
21. Ich schließe den Browser und öffne die App neu. Alle Einträge und Bilder sind ohne weiteren Klick wieder da, sortiert.
22. Ich öffne die App in Firefox (und auf dem Handy). Eintragen und Speichern funktionieren auch dort.
23. Ohne Einträge ist „Datenbank herunterladen“ gesperrt, „Datenbank hochladen“ geht immer.
24. Der Hintergrund ist schwarz, die Schrift ist weiß, Arial, 15 px.
25. Die Seite lädt keine Dateien aus dem Internet (keine externen Bibliotheken). Einzige Ausnahme: das KI-Bild (M19).
26. Ich klicke auf ein Vorschaubild. Ein Popup mit dem großen Bild öffnet sich. Mit „Schließen“ verschwindet es wieder.
27. Ich öffne ein Bild mit 3000 × 1500 Pixeln. Es wird 1200 × 600 Pixel groß angezeigt (gleiches Seitenverhältnis).
28. Ich öffne ein Bild mit 300 × 200 Pixeln. Es wird in Originalgröße 300 × 200 Pixel angezeigt.
29. Hochformat- und Querformat-Bilder sehen im Vorschaubild und im Popup nicht gestaucht oder gestreckt aus.
30. Ich gebe „anna@example“ ein und verlasse das Feld. Ein Hinweis zum E-Mail-Format erscheint, das Feld ist rot umrandet.
31. Ich korrigiere die Adresse zu „anna@example.de“. Der Hinweis verschwindet.
32. Eine Datenbank-Datei mit der E-Mail „anna@@example.de“ wird hochgeladen. Die Adresse ist in der Tabelle rot markiert.
33. Ich fülle alle Felder aus, wähle aber weder „Ja“ noch „Nein“. Es wird nichts eingetragen und ein Hinweis erscheint.
34. Ich wähle „Ja“ und trage ein. In der Tabelle steht „✓ Ja“, in der Datenbank-Datei steht `"teilnahme": "ja"`.
35. Ich ändere beim Bearbeiten „Ja“ auf „Nein“. In der Tabelle steht „✗ Nein“, in der Datenbank-Datei steht `"teilnahme": "nein"`.
36. Ich lade eine Datenbank-Datei hoch, in der bei einem Eintrag `teilnahme` fehlt. Er wird geladen und zeigt „⚠ fehlt“.
37. Die Anzeige über der Tabelle zählt richtig, wie viele teilnehmen und wie viele nicht.
38. Es gibt schon Einträge, und ich lade eine Datenbank-Datei hoch. Eine Rückfrage nennt beide Anzahlen;
    nach „OK“ sind genau die Einträge und Bilder aus der Datei da, nach „Abbrechen“ bleibt alles unverändert.
39. Ich lade eine falsche Datei hoch (zum Beispiel `liste.txt` oder ein Bild). Eine Meldung erklärt den Fehler,
    die bisherigen Einträge bleiben unverändert.
40. Bei 3 Zusagen und 1 Absage zeigt die Übersicht „Nehmen teil: 3“, „Nehmen nicht teil: 1“, „Gesamt: 4“.
    Die Zeile „Ohne Angabe“ ist nicht zu sehen.
41. Ich ändere beim Bearbeiten eine Zusage in eine Absage. Die Übersicht zeigt sofort 2 und 2.
42. Ich lösche einen Eintrag. Die Zahlen in der Übersicht werden sofort kleiner.
43. Ein Eintrag hat keine Angabe zur Teilnahme. In der Übersicht erscheint die rote Zeile „Ohne Angabe: 1“, und „Gesamt“ zählt ihn mit.
44. Ich gebe als Telefonnummer `+49 170 1234567`, `0170-1234567` oder `0170 12345a` ein.
    Ein Hinweis erklärt, dass nur Ziffern erlaubt sind. Es wird nichts eingetragen.
45. Ich gebe `1701234567` ein. Ein Hinweis erklärt, dass die Nummer mit 0 beginnen muss.
46. Ich gebe `0170 1234` ein (8 Ziffern). Ein Hinweis nennt die Mindestzahl von 9 Ziffern.
47. `0170 1234567` und `089123456` werden angenommen.
48. Ich gebe als Name `Müller2` oder als Vorname `4nna` ein. Ein Hinweis erklärt, dass keine Ziffern erlaubt sind.
49. Ich gebe `anna-lena` und `müller` ein und verlasse das Feld. Dort steht jetzt `Anna-Lena` bzw. `Müller`.
50. „Anna Müller“ ist schon eingetragen. Ich trage `anna` / `müller` ein. Es wird nichts gespeichert,
    und ein Hinweis nennt den vorhandenen Eintrag.
51. Ich bearbeite „Anna Müller“ und ändere nur die Telefonnummer. Das Speichern klappt ohne Hinweis auf doppelte Namen.
52. Eine Datenbank-Datei mit der Telefonnummer `+49 170 1234567` wird hochgeladen. Die Nummer ist rot markiert,
    beim Zeigen mit der Maus erscheint der Grund, und die Meldung oben nennt die Zahl der fehlerhaften Einträge.
53. Eine Datenbank-Datei enthält „Müller, Anna“ und „müller, anna“. Nach dem Hochladen sind beide Zeilen rot hinterlegt,
    oben steht die Warnung „Anna Müller (2×)“, das Formular und alle „Bearbeiten“-Knöpfe sind gesperrt.
54. Ich lösche einen der beiden Einträge. Warnung, rote Markierung und Sperre verschwinden sofort.
55. Ich klicke auf „Drucken“. Das Druckfenster zeigt nur die Liste auf weißem Papier: Titel, Stand,
    Zusammenfassung und Tabelle, ohne Formular, Knöpfe und Bilder.
56. Ich wähle „Nur Zusagen“ und klicke auf „Drucken“. Die Liste enthält nur Personen mit „Ja“.
57. Ich klicke auf „Als PDF speichern“, wähle im Druckfenster „Als PDF speichern“ und speichere.
    Die PDF-Datei heißt vorgeschlagen `Teilnehmerliste_` + Datum und enthält die Liste.
58. Bei einer Liste mit mehr Einträgen, als auf eine Seite passen, steht die Titelzeile der Tabelle auf jeder Seite.
59. Ich klicke bei wenigen Einträgen auf „Per E-Mail senden“. Das Standard-E-Mail-Programm öffnet eine neue E-Mail
    mit Betreff und der Liste als Text.
60. Ich klicke bei mehr als etwa 13 Einträgen auf „Per E-Mail senden“. Eine Meldung erklärt, dass die Liste in der
    Zwischenablage liegt; in der neuen E-Mail lässt sie sich mit Strg + V einfügen.
61. Es gibt noch keine Einträge. Die Knöpfe „Drucken“, „Als PDF speichern“ und „Per E-Mail senden“ sind gesperrt.
62. Ich drucke „Alle Einträge“. Zuerst steht der Block „Nehmen teil“, dann „Nehmen nicht teil“, dann (falls vorhanden)
    „Ohne Angabe zur Teilnahme“, jeweils mit Anzahl. Innerhalb jedes Blocks ist alphabetisch nach Name sortiert.
63. Ich trage eine Person ohne Bild ein und klicke „Eintragen“. Das Fenster „Kein Bild ausgewählt“ erscheint mit ihrem Namen.
64. Ich klicke im Fenster auf „Zurück“ (oder drücke Esc). Es wird nichts gespeichert, meine Eingaben stehen noch im Formular.
65. Ich klicke auf „Ohne Bild speichern“. Der Eintrag wird ohne Bild gespeichert.
66. Ich wähle „Tier“ und klicke auf „✨ KI-Bild erstellen“. Nach einer Wartezeit erscheint in der Tabelle ein Tier-Bild,
    sein Name endet auf `_KI.jpg` (sichtbar in der heruntergeladenen Datenbank-Datei), und eine Meldung bestätigt das.
67. Ich ziehe den Netzwerkstecker (oder schalte WLAN aus) und klicke auf „✨ KI-Bild erstellen“. Der Eintrag wird mit einem
    bunten Bild mit Initialen gespeichert (`_Avatar.jpg`), und eine Meldung nennt den Grund.
68. Ich erstelle zwei KI-Bilder direkt nacheinander. Beim zweiten meldet die App das Limit des kostenlosen Dienstes
    und erstellt ein Ersatz-Bild.
69. Ich wähle selbst ein JPG-Bild aus oder bearbeite einen Eintrag, der schon ein Bild hat. Es erscheint keine Frage nach einem KI-Bild.
70. Die Adresse, die an pollinations.ai geht, enthält keinen Namen und keine anderen Daten der Person.
71. Ich lade `teilnehmer-datenbank.json` (aus der alten `liste.txt` erstellt) hoch. Alle bisherigen Einträge
    mit ihren Bildern erscheinen.
72. Ich lade eine Datenbank-Datei hoch, in der ein Bild kein JPG oder größer als 2 MB ist. Der Eintrag wird ohne Bild
    übernommen, und die Meldung nennt die Zahl der Einträge ohne Bild.
73. Ich lade eine heruntergeladene Datenbank-Datei in einem anderen Browser hoch. Dort sind danach dieselben Einträge und Bilder.
74. Ich öffne die Seite auf einem Handy (zum Beispiel iPhone oder Android-Handy). Oben steht „📱 Handy-Ansicht
    (automatisch erkannt)“, die Einträge erscheinen als Karten, und die Seite lässt sich nicht seitlich schieben.
75. Ich öffne die Seite am PC (Windows oder Mac). Oben steht „💻 PC-Ansicht (automatisch erkannt)“, die Liste ist eine Tabelle.
76. Ich öffne die Seite auf einem Tablet. Es wird die PC-Ansicht gezeigt.
77. Auf dem Handy fehlen „Drucken“ und „Als PDF speichern“; „Per E-Mail senden“ ist da. Am PC sind alle drei da.
78. Auf dem Handy tippe ich auf „📷 Foto aufnehmen“. Die Kamera öffnet sich; nach dem Foto steht „✓ Foto aufgenommen“.
    Nach „Eintragen“ erscheint das Foto in der Karte, unverzerrt. Ein Foto über 2 MB wird verkleinert und angenommen.
79. Am PC gibt es keinen Knopf „Foto aufnehmen“.
80. Ich klicke am PC auf „Zur Handy-Ansicht wechseln“. Die Handy-Ansicht erscheint mit „(selbst gewählt)“,
    auch nach dem Neuladen der Seite. Mit „Zur PC-Ansicht wechseln“ ist alles wieder wie erkannt.
81. Ich klicke am PC auf „Telefonnummer“. Die Zeilen sind nach Telefonnummer sortiert, beim Spaltennamen steht „▲“.
    Ich klicke noch einmal: Die Reihenfolge dreht sich um, dort steht „▼“.
82. Ich sortiere nach „Teilnahme“. Zuerst stehen alle „Ja“, dann alle „Nein“, Einträge ohne Angabe ganz am Ende.
83. Ich sortiere nach „E-Mail (Z–A)“ und lade die Seite neu. Die Tabelle ist immer noch nach E-Mail Z–A sortiert.
84. Ich sortiere nach „Vorname“ und trage eine neue Person ein. Sie erscheint an der richtigen Stelle nach Vorname.
85. Auf dem Handy wähle ich bei „Sortieren nach“ „Telefonnummer (aufsteigend)“. Die Karten sind nach Telefonnummer sortiert.
86. Die Druckliste ist unabhängig von der Sortierung der Tabelle nach Teilnahme und Name sortiert (M18).
87. Ich öffne https://mkirpac.github.io/testprojekt/ in einem Browser, der die Seite noch nie geöffnet hat.
    Ohne Klick erscheinen alle Einträge und Bilder aus `teilnehmer-datenbank.json`, und die Meldung nennt die Startdaten.
88. Ich lösche einen Eintrag und lade die Seite neu. Der Eintrag bleibt gelöscht.
89. Ich lösche alle Einträge und lade die Seite neu. Die Liste bleibt leer.
90. Ich lösche die Browserdaten der Seite und öffne sie wieder. Die Startdaten werden erneut geladen.
91. Ich öffne die lokale `index.html` per Doppelklick. Es erscheint keine Fehlermeldung wegen der Startdaten.
