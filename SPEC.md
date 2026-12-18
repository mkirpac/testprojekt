# Spezifikation: Teilnehmerliste

## 1. Zweck

Eine einfache Webseite, auf der sich Teilnehmer mit ihren Kontaktdaten und auf Wunsch mit einem Bild in eine Liste eintragen.
Die Liste wird als Tabelle angezeigt und ist immer alphabetisch nach Familiennamen sortiert.
So findet man jede Person schnell wieder.
Alle Einträge werden in der Datei `liste.csv` gespeichert, die Bilder im Ordner `Bilder`.

## 2. Nutzer

| Nutzer          | Was sie tun                                                            |
|-----------------|------------------------------------------------------------------------|
| Teilnehmer      | Tragen sich selbst mit ihren Daten ein, laden ein Bild hoch, ändern ihre Daten. |
| Veranstalter    | Sehen sich die fertige Liste an, zum Beispiel für Rückfragen.          |

Die Nutzer brauchen keine Computerkenntnisse. Die Seite muss ohne Erklärung bedienbar sein.

## 3. Funktionen

### Muss (ohne das ist die App nicht fertig)

- M1: Formular mit den Feldern Name, Vorname, Telefonnummer, E-Mail und Bild.
- M2: Knopf „Eintragen“ fügt die Person als neue Zeile in die Tabelle ein.
- M3: Name, Vorname, Telefonnummer und E-Mail sind Pflichtfelder. Ist eines leer, wird nichts eingetragen und ein Hinweis erscheint.
- M4: Nach jedem Eintrag wird die Tabelle alphabetisch nach Name (Familienname) sortiert.
  - Umlaute werden richtig einsortiert (zum Beispiel „Müller“ bei „M“).
  - Groß- und Kleinschreibung spielt keine Rolle.
  - Bei gleichem Namen wird nach Vorname sortiert.
- M5: Die Titelzeile mit den Spaltennamen bleibt immer oben sichtbar, auch beim Scrollen.
- M6: Alle Einträge werden in der Datei `liste.csv` gespeichert (siehe Abschnitt 4).
  Beim Start liest die App die vorhandenen Einträge aus `liste.csv` ein.
- M7: Nach dem Eintragen wird das Formular geleert, damit die nächste Person sich eintragen kann.
- M8: Jeder Eintrag kann bearbeitet werden:
  - Jede Zeile hat einen Knopf „Bearbeiten“.
  - Ein Klick lädt die Daten der Zeile ins Formular. Der Knopf heißt dann „Speichern“.
  - Daneben erscheint „Abbrechen“. Damit bleibt der Eintrag unverändert.
  - Beim Speichern gelten dieselben Regeln wie beim Eintragen (M3, M9).
  - Nach dem Speichern wird die Tabelle neu sortiert und `liste.csv` aktualisiert.
- M9: Bild hochladen (freiwillig):
  - Erlaubt sind nur JPG-Bilder (Endung `.jpg` oder `.jpeg`, und die Datei muss wirklich ein JPG sein).
  - Das Bild darf höchstens 2 MB groß sein (2 × 1024 × 1024 Byte).
  - Passt das Bild nicht, wird nichts eingetragen und ein Hinweis erklärt den Grund.
  - Das Bild wird im Ordner `Bilder` gespeichert.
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
  - Einträge aus `liste.csv` mit falschem E-Mail-Format werden in der Tabelle rot markiert,
    und beim Öffnen des Ordners erscheint ein Hinweis mit ihrer Anzahl.

### Soll (wichtig, aber nicht zwingend für die erste Version)

- S2: Prüfen, ob die Telefonnummer nur aus Ziffern, Leerzeichen, „+“, „-“ und „/“ besteht.
- S3: Einen Eintrag löschen können (mit Sicherheitsfrage „Wirklich löschen?“).
- S4: Anzeige der Anzahl der Teilnehmer, zum Beispiel „12 Teilnehmer“.

### Bewusst nicht (gehört nicht zu dieser App)

- Keine Anmeldung mit Benutzername und Passwort.
- Kein Server und keine gemeinsame Online-Liste für mehrere Geräte.
- Kein Versand von E-Mails oder SMS an Teilnehmer.
- Keine Speicherung in einer Datenbank. Die Ablage ist nur `liste.csv` und der Ordner `Bilder`.
- Kein Zuschneiden, Drehen oder Verkleinern von Bildern.
- Keine anderen Bildformate als JPG (also kein PNG, HEIC usw.).

## 4. Daten

### Felder

Jeder Eintrag besteht aus diesen Angaben:

| Feld          | Bedeutung                   | Pflicht | Beispiel                           |
|---------------|-----------------------------|---------|------------------------------------|
| Name          | Familienname (Nachname)     | ja      | Müller                             |
| Vorname       | Vorname                     | ja      | Anna                               |
| Telefonnummer | Telefonnummer               | ja      | +49 170 1234567                    |
| E-Mail        | E-Mail-Adresse              | ja      | anna.mueller@example.de            |
| Bild          | Pfad zur Bilddatei          | nein    | Bilder/Mueller_Anna_1766063400000.jpg |

- Leerzeichen am Anfang und Ende einer Eingabe werden entfernt.
- Die Einträge und Bilder dürfen für alle sichtbar sein, die die Seite benutzen.

### Datei `liste.csv`

- Zeichenkodierung: UTF-8 mit BOM (ein unsichtbares Zeichen am Dateianfang).
  Ohne BOM zeigt Excel Umlaute falsch an, zum Beispiel „MÃ¼ller“ statt „Müller“.
- Trennzeichen: Semikolon (`;`), damit sich die Datei in einem deutschen Excel direkt richtig öffnet.
- Die erste Zeile ist die Titelzeile: `Name;Vorname;Telefonnummer;E-Mail;Bild`
- Danach folgt eine Zeile pro Teilnehmer, sortiert wie die Tabelle.
- Enthält eine Eingabe ein Semikolon, ein Anführungszeichen oder einen Zeilenumbruch,
  wird sie in Anführungszeichen gesetzt, damit die Datei lesbar bleibt.
- Ältere `liste.csv`-Dateien ohne Spalte „Bild“ werden weiterhin gelesen.

Beispiel:

```
Name;Vorname;Telefonnummer;E-Mail;Bild
Becker;Anton;0171 2223334;anton@example.de;
Müller;Anna;+49 170 1234567;anna.mueller@example.de;Bilder/Mueller_Anna_1766063400000.jpg
```

### Ordner `Bilder`

- Liegt im selben Ordner wie `liste.csv`. Die App legt ihn an, falls er fehlt.
- Dateiname eines Bildes: `Name_Vorname_Zeitstempel.jpg`.
  Umlaute werden umgeschrieben (ü → ue), Sonderzeichen durch `_` ersetzt.
  Der Zeitstempel sorgt dafür, dass zwei Personen mit gleichem Namen sich nicht gegenseitig das Bild überschreiben.

## 5. Oberfläche

- Aufbau von oben nach unten:
  1. Überschrift „Teilnehmerliste“
  2. Bereich zum Öffnen des Ordners (siehe Abschnitt 6)
  3. Formular mit den Feldern und dem Knopf „Eintragen“ (beim Bearbeiten: „Speichern“ und „Abbrechen“)
  4. Tabelle mit den Spalten Name, Vorname, Telefonnummer, E-Mail, Bild und einer Spalte mit den Knöpfen „Bearbeiten“ und „Löschen“
- Jedes Eingabefeld hat eine sichtbare Beschriftung. Beim Bildfeld steht „freiwillig, nur JPG, höchstens 2 MB“.
- Beim Bearbeiten zeigt das Formular, ob schon ein Bild vorhanden ist, und bietet „Bild entfernen“ an.
- Die Zeile, die gerade bearbeitet wird, ist in der Tabelle hervorgehoben.
- Schriftart: Arial (einfache Schrift ohne Verzierungen).
  Falls Arial fehlt, wird eine ähnliche Schrift verwendet: `font-family: Arial, sans-serif;`
- Schriftgröße: 11 px
- Hintergrund: immer schwarz (`#000000`)
- Schriftfarbe: weiß (`#ffffff`), damit der Text auf dem schwarzen Hintergrund gut lesbar ist.
- Die Titelzeile der Tabelle hebt sich von den anderen Zeilen ab (zum Beispiel fett und mit eigener Hintergrundfarbe).

## 6. Technik und Grenzen

### Technik

- Nur HTML, CSS und JavaScript, keine externen Bibliotheken (siehe CLAUDE.md).
- Keine Passwörter oder Schlüssel in den Dateien (siehe CLAUDE.md).
- Die App läuft durch Öffnen der Datei `index.html` im Browser, ohne Installation.

### Wie die App mit dem Ordner arbeitet

Eine Webseite darf aus Sicherheitsgründen nicht einfach Dateien auf dem Computer lesen oder schreiben.
Der Nutzer muss den Ordner deshalb einmal selbst auswählen:

1. Beim Start zeigt die App den Knopf „Ordner öffnen“.
2. Der Nutzer wählt den Ordner, in dem `liste.csv` und `Bilder` liegen (oder angelegt werden sollen),
   und erlaubt dem Browser, ihn zu bearbeiten.
3. Gibt es `liste.csv` schon, werden die Einträge geladen. Sonst wird die Datei beim ersten Eintrag angelegt.
4. Danach speichert die App jede Änderung automatisch.

Dafür wird die Schnittstelle „File System Access API“ verwendet. Sie ist in die Browser
**Google Chrome** und **Microsoft Edge** eingebaut und braucht keine externe Bibliothek.

### Grenzen

- Automatisches Speichern funktioniert nur in **Chrome und Edge am Computer**.
  In Firefox, Safari und auf dem Handy geht das nicht. Dort zeigt die App einen Hinweis.
- Nach jedem Neustart des Browsers muss der Ordner einmal neu ausgewählt werden.
- Manche Ordner lassen die Browser aus Sicherheitsgründen nicht zu (zum Beispiel direkt den Desktop
  oder den Benutzerordner). Ein Unterordner, etwa der Projektordner, funktioniert.
- Die Liste liegt auf **einem Gerät**. Gedacht ist ein gemeinsames Gerät, zum Beispiel am Eingang.
- Wird `liste.csv` gleichzeitig in Excel geöffnet, kann die App nicht speichern.
  Die Datei sollte deshalb während der Benutzung der App nicht in Excel geöffnet sein.
- Alle, die das Gerät benutzen, sehen und ändern die Daten und Bilder der anderen Teilnehmer. Das ist so gewollt.
- Für mehrere Hundert Einträge ausgelegt, nicht für sehr große Listen.

## 7. Abnahmekriterien

Die App gilt als fertig, wenn alle folgenden Prüfungen klappen (in Chrome oder Edge am Computer):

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
    und im Ordner `Bilder` liegt die Bilddatei.
13. Ich versuche, ein PNG-Bild hochzuladen. Es wird nichts eingetragen und ein Hinweis erscheint.
14. Ich versuche, ein JPG-Bild über 2 MB hochzuladen. Es wird nichts eingetragen und ein Hinweis nennt die Größe.
15. Ich benenne eine PNG-Datei in `.jpg` um und lade sie hoch. Sie wird abgelehnt.
16. Ich ersetze beim Bearbeiten das Bild. Das neue Bild wird angezeigt, die alte Datei ist aus `Bilder` verschwunden.
17. Ich entferne beim Bearbeiten das Bild. Die Tabelle zeigt kein Bild mehr, die Datei ist aus `Bilder` verschwunden.
18. Ich lösche einen Eintrag mit Bild. Auch die Bilddatei ist aus `Bilder` verschwunden.
19. Ich öffne `liste.csv` in einem Texteditor. Sie enthält die Titelzeile und alle Einträge, sortiert und mit Semikolon getrennt.
20. Ich öffne `liste.csv` in Excel. Umlaute wie „ü“ und „Ö“ werden richtig angezeigt, jedes Feld steht in einer eigenen Spalte.
21. Ich schließe den Browser, öffne die App neu und wähle den Ordner aus. Alle Einträge und Bilder sind wieder da, sortiert.
22. Ich öffne eine alte `liste.csv` ohne Spalte „Bild“. Alle Einträge werden geladen.
23. Ich öffne die App in Firefox. Ein verständlicher Hinweis erklärt, dass Chrome oder Edge nötig ist.
24. Der Hintergrund ist schwarz, die Schrift ist weiß, Arial, 11 px.
25. Die Seite lädt keine Dateien aus dem Internet (keine externen Bibliotheken).
26. Ich klicke auf ein Vorschaubild. Ein Popup mit dem großen Bild öffnet sich. Mit „Schließen“ verschwindet es wieder.
27. Ich öffne ein Bild mit 3000 × 1500 Pixeln. Es wird 1200 × 600 Pixel groß angezeigt (gleiches Seitenverhältnis).
28. Ich öffne ein Bild mit 300 × 200 Pixeln. Es wird in Originalgröße 300 × 200 Pixel angezeigt.
29. Hochformat- und Querformat-Bilder sehen im Vorschaubild und im Popup nicht gestaucht oder gestreckt aus.
30. Ich gebe „anna@example“ ein und verlasse das Feld. Ein Hinweis zum E-Mail-Format erscheint, das Feld ist rot umrandet.
31. Ich korrigiere die Adresse zu „anna@example.de“. Der Hinweis verschwindet.
32. Eine `liste.csv` mit der E-Mail „anna@@example.de“ wird geöffnet. Die Adresse ist in der Tabelle rot markiert.
