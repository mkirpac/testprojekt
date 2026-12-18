# Spezifikation: Teilnehmerliste

## 1. Zweck

Eine einfache Webseite, auf der sich Teilnehmer mit ihren Kontaktdaten in eine Liste eintragen.
Die Liste wird als Tabelle angezeigt und ist immer alphabetisch nach Familiennamen sortiert.
So findet man jede Person schnell wieder.
Alle Einträge werden in der Datei `liste.csv` gespeichert.

## 2. Nutzer

| Nutzer          | Was sie tun                                                     |
|-----------------|-----------------------------------------------------------------|
| Teilnehmer      | Tragen sich selbst mit ihren Daten ein und können sie ändern.   |
| Veranstalter    | Sehen sich die fertige Liste an, zum Beispiel für Rückfragen.   |

Die Nutzer brauchen keine Computerkenntnisse. Die Seite muss ohne Erklärung bedienbar sein.

## 3. Funktionen

### Muss (ohne das ist die App nicht fertig)

- M1: Formular mit den Feldern Name, Vorname, Telefonnummer und E-Mail.
- M2: Knopf „Eintragen“ fügt die Person als neue Zeile in die Tabelle ein.
- M3: Alle vier Felder sind Pflichtfelder. Ist ein Feld leer, wird nichts eingetragen und ein Hinweis erscheint.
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
  - Beim Speichern gelten dieselben Pflichtfeld-Regeln wie beim Eintragen (M3).
  - Nach dem Speichern wird die Tabelle neu sortiert und `liste.csv` aktualisiert.

### Soll (wichtig, aber nicht zwingend für die erste Version)

- S1: Prüfen, ob die E-Mail-Adresse richtig aussieht (enthält zum Beispiel ein „@“).
- S2: Prüfen, ob die Telefonnummer nur aus Ziffern, Leerzeichen, „+“, „-“ und „/“ besteht.
- S3: Einen Eintrag löschen können (mit Sicherheitsfrage „Wirklich löschen?“).
- S4: Anzeige der Anzahl der Teilnehmer, zum Beispiel „12 Teilnehmer“.

### Bewusst nicht (gehört nicht zu dieser App)

- Keine Anmeldung mit Benutzername und Passwort.
- Kein Server und keine gemeinsame Online-Liste für mehrere Geräte.
- Kein Versand von E-Mails oder SMS an Teilnehmer.
- Keine Speicherung in einer Datenbank. Die einzige Ablage ist `liste.csv`.

## 4. Daten

### Felder

Jeder Eintrag besteht aus vier Angaben:

| Feld          | Bedeutung               | Pflicht | Beispiel                |
|---------------|-------------------------|---------|-------------------------|
| Name          | Familienname (Nachname) | ja      | Müller                  |
| Vorname       | Vorname                 | ja      | Anna                    |
| Telefonnummer | Telefonnummer           | ja      | +49 170 1234567         |
| E-Mail        | E-Mail-Adresse          | ja      | anna.mueller@example.de |

- Leerzeichen am Anfang und Ende einer Eingabe werden entfernt.
- Die Einträge dürfen für alle sichtbar sein, die die Seite benutzen.

### Datei `liste.csv`

- Zeichenkodierung: UTF-8 mit BOM (ein unsichtbares Zeichen am Dateianfang).
  Ohne BOM zeigt Excel Umlaute falsch an, zum Beispiel „MÃ¼ller“ statt „Müller“.
- Trennzeichen: Semikolon (`;`), damit sich die Datei in einem deutschen Excel direkt richtig öffnet.
- Die erste Zeile ist die Titelzeile: `Name;Vorname;Telefonnummer;E-Mail`
- Danach folgt eine Zeile pro Teilnehmer, sortiert wie die Tabelle.
- Enthält eine Eingabe ein Semikolon, ein Anführungszeichen oder einen Zeilenumbruch,
  wird sie in Anführungszeichen gesetzt, damit die Datei lesbar bleibt.

Beispiel:

```
Name;Vorname;Telefonnummer;E-Mail
Becker;Anton;0171 2223334;anton@example.de
Müller;Anna;+49 170 1234567;anna.mueller@example.de
```

## 5. Oberfläche

- Aufbau von oben nach unten:
  1. Überschrift „Teilnehmerliste“
  2. Bereich für die Datei `liste.csv` (siehe Abschnitt 6)
  3. Formular mit den vier Feldern und dem Knopf „Eintragen“ (beim Bearbeiten: „Speichern“ und „Abbrechen“)
  4. Tabelle mit den Spalten Name, Vorname, Telefonnummer, E-Mail und einer Spalte mit dem Knopf „Bearbeiten“
- Jedes Eingabefeld hat eine sichtbare Beschriftung.
- Die Zeile, die gerade bearbeitet wird, ist in der Tabelle hervorgehoben.
- Schriftart: Arial (einfache Schrift ohne Verzierungen).
  Falls Arial fehlt, wird eine ähnliche Schrift verwendet: `font-family: Arial, sans-serif;`
- Schriftgröße: 11 px
- Hintergrund: immer schwarz (`#000000`)
- Schriftfarbe: weiß (`#ffffff`), damit der Text auf dem schwarzen Hintergrund gut lesbar ist.
- Die Titelzeile der Tabelle hebt sich von den anderen Zeilen ab (zum Beispiel fett und mit eigener Hintergrundfarbe).
- Die Seite funktioniert auf dem Computer und auf dem Handy.

## 6. Technik und Grenzen

### Technik

- Nur HTML, CSS und JavaScript, keine externen Bibliotheken (siehe CLAUDE.md).
- Keine Passwörter oder Schlüssel in den Dateien (siehe CLAUDE.md).
- Die App läuft durch Öffnen der Datei `index.html` im Browser, ohne Installation.

### Wie die App mit `liste.csv` arbeitet

Eine Webseite darf aus Sicherheitsgründen nicht einfach Dateien auf dem Computer lesen oder schreiben.
Der Nutzer muss die Datei deshalb einmal selbst auswählen:

1. Beim Start zeigt die App den Knopf „liste.csv öffnen“ (oder „Neue liste.csv anlegen“, falls es noch keine gibt).
2. Der Nutzer wählt die Datei aus und erlaubt dem Browser, sie zu bearbeiten.
3. Danach speichert die App jede Änderung automatisch direkt in diese Datei.

Dafür wird die Schnittstelle „File System Access API“ verwendet. Sie ist in die Browser
**Google Chrome** und **Microsoft Edge** eingebaut und braucht keine externe Bibliothek.

### Grenzen

- Automatisches Speichern in `liste.csv` funktioniert nur in **Chrome und Edge am Computer**.
  In Firefox, Safari und auf dem Handy geht das nicht. Dort zeigt die App einen Hinweis.
- Nach jedem Neustart des Browsers muss die Datei einmal neu ausgewählt bzw. die Erlaubnis neu erteilt werden.
- Die Liste liegt auf **einem Gerät**. Wer sich am eigenen Handy einträgt, erscheint nicht in der Liste
  auf einem anderen Gerät. Gedacht ist ein gemeinsames Gerät, zum Beispiel am Eingang.
- Wird `liste.csv` gleichzeitig in Excel geöffnet und geändert, können Änderungen verloren gehen.
  Die Datei sollte deshalb während der Benutzung der App nicht in Excel bearbeitet werden.
- Alle, die das Gerät benutzen, sehen und ändern die Daten der anderen Teilnehmer. Das ist so gewollt.
- Für mehrere Hundert Einträge ausgelegt, nicht für sehr große Listen.

## 7. Abnahmekriterien

Die App gilt als fertig, wenn alle folgenden Prüfungen klappen (in Chrome oder Edge am Computer):

1. Ich trage „Müller, Anna, 0170 1234567, anna@example.de“ ein. Die Zeile erscheint in der Tabelle.
2. Nach dem Eintragen sind alle Formularfelder wieder leer.
3. Ich trage nacheinander „Schmidt“, „Becker“ und „Albrecht“ ein. Die Tabelle zeigt die Reihenfolge Albrecht, Becker, Schmidt.
4. Ich trage „Özdemir“ und „Otto“ ein. „Otto“ und „Özdemir“ stehen beide beim Buchstaben O, nicht am Ende der Liste.
5. Ich trage „becker“ (klein geschrieben) ein. Der Eintrag steht bei den anderen „Becker“-Einträgen.
6. Ich trage „Becker, Zoe“ und „Becker, Anton“ ein. „Becker, Anton“ steht vor „Becker, Zoe“.
7. Ich lasse ein Feld leer und klicke „Eintragen“. Es wird nichts eingetragen und ein Hinweis erscheint.
8. Ich trage mehr als 30 Personen ein und scrolle nach unten. Die Titelzeile bleibt oben sichtbar.
9. Ich klicke bei „Albrecht“ auf „Bearbeiten“, ändere den Namen in „Zimmermann“ und klicke „Speichern“.
   Die Zeile steht jetzt am Ende der Liste und heißt „Zimmermann“.
10. Ich klicke auf „Bearbeiten“, ändere etwas und klicke „Abbrechen“. Der Eintrag ist unverändert.
11. Ich klicke auf „Bearbeiten“, leere ein Feld und klicke „Speichern“. Es wird nichts gespeichert und ein Hinweis erscheint.
12. Ich öffne `liste.csv` in einem Texteditor. Sie enthält die Titelzeile und alle Einträge, sortiert und mit Semikolon getrennt.
13. Ich öffne `liste.csv` in Excel. Umlaute wie „ü“ und „Ö“ werden richtig angezeigt, jedes Feld steht in einer eigenen Spalte.
14. Ich schließe den Browser, öffne die App neu und wähle `liste.csv` aus. Alle Einträge sind wieder da, sortiert.
15. Ich öffne die App in Firefox. Ein verständlicher Hinweis erklärt, dass Chrome oder Edge nötig ist.
16. Der Hintergrund ist schwarz, die Schrift ist weiß, Arial, 11 px.
17. Die Seite lädt keine Dateien aus dem Internet (keine externen Bibliotheken).
