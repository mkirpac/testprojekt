"use strict";

// ============================================================
// --- Datenbank-Format, Sortierung und Prüfungen (reine Hilfsfunktionen) ---
// ============================================================

// Alle Einträge und Bilder liegen in der IndexedDB-Datenbank des Browsers.
const DB_NAME = "teilnehmerliste";
const DB_VERSION = 1;
const SPEICHER_TEILNEHMER = "teilnehmer"; // ein Datensatz pro Person (Schlüssel: id)
const SPEICHER_BILDER = "bilder";         // Bilddateien (Schlüssel: Pfad wie "Bilder/Mueller_Anna_123.jpg")

// Datenbank-Datei zum Hoch- und Herunterladen (JSON mit allen Einträgen und Bildern)
const DATENBANK_FORMAT = "teilnehmerliste-datenbank";
const DATENBANK_VERSION = 1;
const JPG_DATA_PRAEFIX = "data:image/jpeg;base64,";

// Bilder bekommen einen Pfad wie "Bilder/Mueller_Anna_123.jpg" (nur ein Name in der Datenbank)
const BILDER_ORDNER = "Bilder";
const MAX_BILD_BYTES = 2 * 1024 * 1024; // 2 MB

// Vergleicht deutsch: Umlaute richtig, Groß/klein egal
const vergleicher = new Intl.Collator("de", { sensitivity: "base" });

// Sortiert nach Name, bei gleichem Namen nach Vorname
function sortiere(liste) {
  liste.sort(function (a, b) {
    return vergleicher.compare(a.name, b.name) ||
           vergleicher.compare(a.vorname, b.vorname);
  });
}

// Macht aus "ja"/"nein" (egal ob groß oder klein geschrieben) den gespeicherten Wert.
// Alles andere bedeutet: keine Angabe ("").
function teilnahmeWert(text) {
  const wert = (text || "").trim().toLowerCase();
  return wert === "ja" || wert === "nein" ? wert : "";
}

// Zählt, wie viele teilnehmen, nicht teilnehmen oder noch keine Angabe haben
function zaehleTeilnahme(liste) {
  const z = { ja: 0, nein: 0, offen: 0, gesamt: liste.length };
  liste.forEach(function (t) {
    if (t.teilnahme === "ja") z.ja++;
    else if (t.teilnahme === "nein") z.nein++;
    else z.offen++;
  });
  return z;
}

// --- Liste drucken, als PDF speichern oder per E-Mail senden ---

const AUSWAHL_TEXTE = {
  alle: "Alle Einträge",
  ja: "Nur Zusagen (nehmen teil)",
  nein: "Nur Absagen (nehmen nicht teil)"
};

// Längere mailto-Adressen schneiden manche E-Mail-Programme (z. B. Outlook) ab
const MAX_MAILTO_LAENGE = 1800;

// Wählt die Einträge für die Ausgabe aus: "alle", "ja" (nur Zusagen) oder "nein" (nur Absagen)
function waehleAus(liste, auswahl) {
  if (auswahl === "ja" || auswahl === "nein") {
    return liste.filter(function (t) { return t.teilnahme === auswahl; });
  }
  return liste.slice();
}

// Reihenfolge der Blöcke beim Sortieren nach Teilnahme
const TEILNAHME_REIHENFOLGE = { ja: 0, nein: 1, "": 2 };
const TEILNAHME_UEBERSCHRIFT = { ja: "Nehmen teil", nein: "Nehmen nicht teil", "": "Ohne Angabe zur Teilnahme" };

// Sortiert nach Teilnahme: zuerst Zusagen, dann Absagen, dann ohne Angabe.
// Innerhalb eines Blocks bleibt die bisherige (alphabetische) Reihenfolge erhalten.
function sortiereNachTeilnahme(liste) {
  return liste.slice().sort(function (a, b) {
    return TEILNAHME_REIHENFOLGE[a.teilnahme || ""] - TEILNAHME_REIHENFOLGE[b.teilnahme || ""];
  });
}

// --- Tabelle nach einer Spalte sortieren ---

// Die sortierbaren Spalten, mit Text für beide Richtungen (für die Auswahl auf dem Handy)
const SORTIER_SPALTEN = {
  name:      { titel: "Name",          auf: "A–Z",              ab: "Z–A" },
  vorname:   { titel: "Vorname",       auf: "A–Z",              ab: "Z–A" },
  telefon:   { titel: "Telefonnummer", auf: "aufsteigend",      ab: "absteigend" },
  email:     { titel: "E-Mail",        auf: "A–Z",              ab: "Z–A" },
  teilnahme: { titel: "Teilnahme",     auf: "Ja zuerst",        ab: "Nein zuerst" },
  bild:      { titel: "Bild",          auf: "mit Bild zuerst",  ab: "ohne Bild zuerst" }
};
const STANDARD_SORTIERUNG = { spalte: "name", richtung: "auf" };

// Vergleicht zwei Einträge nur nach einer Spalte
function vergleicheSpalte(a, b, spalte) {
  switch (spalte) {
    case "telefon": {
      // Ziffer für Ziffer wie im Telefonbuch (0170 … vor 0171 … vor 089 …), Leerzeichen zählen nicht
      const x = (a.telefon || "").replace(/\D/g, "");
      const y = (b.telefon || "").replace(/\D/g, "");
      return x < y ? -1 : x > y ? 1 : 0;
    }
    case "teilnahme": {
      // Ja, dann Nein; fehlende Angaben stehen in beiden Richtungen am Ende (siehe sortiereNach)
      return TEILNAHME_REIHENFOLGE[a.teilnahme || ""] - TEILNAHME_REIHENFOLGE[b.teilnahme || ""];
    }
    case "bild":
      return (a.bild ? 0 : 1) - (b.bild ? 0 : 1);
    default:
      return vergleicher.compare(a[spalte] || "", b[spalte] || "");
  }
}

// Gibt eine neue, sortierte Liste zurück (die Original-Liste bleibt unverändert).
// richtung: "auf" oder "ab". Bei Gleichstand: Name, dann Vorname (immer A–Z).
// Leere Werte (z. B. fehlende Teilnahme) stehen immer am Ende.
function sortiereNach(liste, spalte, richtung) {
  const faktor = richtung === "ab" ? -1 : 1;
  const leer = function (t) {
    return spalte === "teilnahme" ? !t.teilnahme : (spalte !== "bild" && !(t[spalte] || "").trim());
  };
  return liste.slice().sort(function (a, b) {
    const leerA = leer(a), leerB = leer(b);
    if (leerA !== leerB) return leerA ? 1 : -1;
    return faktor * vergleicheSpalte(a, b, spalte) ||
           vergleicher.compare(a.name, b.name) ||
           vergleicher.compare(a.vorname, b.vorname);
  });
}

// Prüft eine gespeicherte Sortierung, z. B. { spalte: "email", richtung: "ab" }
function gueltigeSortierung(wert) {
  return wert && SORTIER_SPALTEN[wert.spalte] && (wert.richtung === "auf" || wert.richtung === "ab")
    ? { spalte: wert.spalte, richtung: wert.richtung }
    : { spalte: STANDARD_SORTIERUNG.spalte, richtung: STANDARD_SORTIERUNG.richtung };
}

function teilnahmeText(wert) {
  if (wert === "ja") return "Ja";
  if (wert === "nein") return "Nein";
  return "keine Angabe";
}

// z. B. "18.12.2026, 14:05 Uhr"
function standText(datum) {
  return datum.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }) + ", " +
         datum.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) + " Uhr";
}

// Zusammenfassung, z. B. "Nehmen teil: 3 | Nehmen nicht teil: 1"
function zusammenfassungText(liste) {
  const z = zaehleTeilnahme(liste);
  return "Nehmen teil: " + z.ja + " | Nehmen nicht teil: " + z.nein +
    (z.offen > 0 ? " | Ohne Angabe: " + z.offen : "") + " | Gesamt: " + z.gesamt;
}

// Die Liste als einfacher Text (für die E-Mail)
function listeAlsText(liste, auswahl, datum) {
  const zeilen = [
    "Teilnehmerliste",
    "Stand: " + standText(datum),
    "Auswahl: " + AUSWAHL_TEXTE[auswahl] + " (" + liste.length + ")",
    zusammenfassungText(liste),
    ""
  ];
  if (liste.length === 0) {
    zeilen.push("(keine Einträge)");
  }
  liste.forEach(function (t, i) {
    zeilen.push((i + 1) + ". " + t.name + ", " + t.vorname +
      " | Tel. " + t.telefon + " | " + t.email + " | Teilnahme: " + teilnahmeText(t.teilnahme));
  });
  return zeilen.join("\r\n");
}

// Adresse, die das Standard-E-Mail-Programm mit Betreff und Text öffnet (Empfänger trägt man selbst ein)
function mailtoAdresse(betreff, text) {
  return "mailto:?subject=" + encodeURIComponent(betreff) + "&body=" + encodeURIComponent(text);
}

// --- Datenbank-Datei (JSON) ---

// Wie viele Bytes stecken in einem Base64-Text?
function base64Bytes(b64) {
  const ende = b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0;
  return Math.floor(b64.length * 3 / 4) - ende;
}

// Baut den Inhalt der Datenbank-Datei.
// bilder: { "Bilder/x.jpg": "<Base64-Text des JPG>" }. Einträge, deren Bild fehlt, werden ohne Bild gespeichert.
function datenbankObjekt(liste, bilder, datum) {
  const enthalteneBilder = {};
  const eintraege = liste.map(function (t) {
    const hatBild = !!(t.bild && bilder[t.bild]);
    if (hatBild) enthalteneBilder[t.bild] = JPG_DATA_PRAEFIX + bilder[t.bild];
    return {
      name: t.name, vorname: t.vorname, telefon: t.telefon, email: t.email,
      teilnahme: t.teilnahme || "", bild: hatBild ? t.bild : ""
    };
  });
  return {
    format: DATENBANK_FORMAT,
    version: DATENBANK_VERSION,
    erstellt: datum.toISOString(),
    anzahl: eintraege.length,
    teilnehmer: eintraege,
    bilder: enthalteneBilder
  };
}

// Liest den Text einer Datenbank-Datei. Ergebnis: { teilnehmer, bilder: { pfad: Base64 }, ohneBild }.
// ohneBild zählt Einträge, deren Bild fehlte oder ungültig war (sie werden ohne Bild übernommen).
// Wirft einen Fehler mit verständlicher Meldung, wenn die Datei nicht passt.
function ausDatenbank(text) {
  let daten;
  try {
    daten = JSON.parse(String(text).replace(/^\uFEFF/, ""));
  } catch (fehler) {
    throw new Error("Die Datei ist keine gültige Datenbank-Datei (kein JSON-Format).");
  }
  if (!daten || daten.format !== DATENBANK_FORMAT || !Array.isArray(daten.teilnehmer)) {
    throw new Error("Die Datei ist keine Datenbank der Teilnehmerliste.");
  }
  if (typeof daten.version !== "number" || daten.version > DATENBANK_VERSION) {
    throw new Error("Die Datenbank-Datei stammt aus einer neueren Version der App und kann nicht gelesen werden.");
  }
  const quellBilder = daten.bilder && typeof daten.bilder === "object" ? daten.bilder : {};
  const alsText = function (wert) { return typeof wert === "string" || typeof wert === "number" ? String(wert).trim() : ""; };
  const bilder = {};
  let ohneBild = 0;

  const teilnehmer = daten.teilnehmer
    .filter(function (e) { return e && typeof e === "object"; })
    .map(function (e) {
      const t = {
        name: alsText(e.name), vorname: alsText(e.vorname), telefon: alsText(e.telefon), email: alsText(e.email),
        teilnahme: teilnahmeWert(alsText(e.teilnahme)), bild: ""
      };
      const pfad = alsText(e.bild);
      if (pfad) {
        const dataUrl = quellBilder[pfad];
        const b64 = typeof dataUrl === "string" && dataUrl.indexOf(JPG_DATA_PRAEFIX) === 0
          ? dataUrl.slice(JPG_DATA_PRAEFIX.length) : "";
        // gültiger Pfad, echtes JPG (beginnt mit FF D8 FF = "/9j/"), höchstens 2 MB
        if (bildNameAusPfad(pfad) && /^\/9j\/[A-Za-z0-9+\/]*={0,2}$/.test(b64) && base64Bytes(b64) <= MAX_BILD_BYTES) {
          t.bild = pfad;
          bilder[pfad] = b64;
        } else {
          ohneBild++;
        }
      }
      return t;
    })
    .filter(function (t) { return t.name || t.vorname || t.telefon || t.email; });

  return { teilnehmer: teilnehmer, bilder: bilder, ohneBild: ohneBild };
}

// Vorgeschlagener Dateiname, z. B. teilnehmer-datenbank_2026-12-18.json
function datenbankDateiname(datum) {
  const zwei = function (n) { return String(n).padStart(2, "0"); };
  return "teilnehmer-datenbank_" + datum.getFullYear() + "-" + zwei(datum.getMonth() + 1) + "-" +
    zwei(datum.getDate()) + ".json";
}

// --- Handy oder PC? ---

// Erkennt das Gerät aus mehreren Hinweisen. Ergebnis: "handy" oder "pc".
// Tablets gelten als PC, weil dort genug Platz für die Tabelle ist.
// info = {
//   mobil:        navigator.userAgentData.mobile (true/false) oder undefined, wenn der Browser es nicht kennt
//   kennung:      navigator.userAgent (Text)
//   nurFinger:    true, wenn das Gerät nur mit dem Finger bedient wird (keine Maus)
//   kurzeSeite:   kürzere Seite des Bildschirms in Pixeln
// }
function erkenneGeraet(info) {
  // 1. Am zuverlässigsten: Der Browser sagt selbst, ob er ein Handy ist (Chrome, Edge, Samsung Internet)
  if (info.mobil === true) return "handy";
  const kennung = info.kennung || "";
  // 2. Bekannte Handy-Kennungen. "Android" ohne "Mobile" ist ein Tablet.
  if (/iPhone|iPod|Windows Phone|Android.*Mobile|Mobile.*Firefox|Opera Mini|IEMobile/i.test(kennung)) return "handy";
  if (/iPad|Android/i.test(kennung)) return "pc";
  if (info.mobil === false) return "pc";
  // 3. Sonst: nur Finger-Bedienung und kleiner Bildschirm = Handy
  if (info.nurFinger && info.kurzeSeite > 0 && info.kurzeSeite <= 600) return "handy";
  return "pc";
}

// Prüft, ob eine E-Mail-Adresse ein gültiges Format hat, z. B. anna.mueller@example.de
//   - genau ein @
//   - vor dem @: Buchstaben, Ziffern und . _ % + - (kein Punkt am Anfang/Ende, keine zwei Punkte hintereinander)
//   - nach dem @: Domain mit mindestens einem Punkt, Endung aus mindestens 2 Buchstaben (z. B. .de, .com)
const EMAIL_HINWEIS = "Die E-Mail-Adresse hat kein gültiges Format (Beispiel: anna.mueller@example.de).";

function emailGueltig(email) {
  const teile = email.split("@");
  if (teile.length !== 2) return false;
  const lokal = teile[0];
  const domain = teile[1];

  if (lokal.length < 1 || lokal.length > 64) return false;
  if (!/^[\p{L}\p{N}._%+\-]+$/u.test(lokal)) return false;
  if (lokal[0] === "." || lokal[lokal.length - 1] === "." || lokal.indexOf("..") !== -1) return false;

  if (domain.length > 253) return false;
  const abschnitte = domain.split(".");
  if (abschnitte.length < 2) return false;
  const gueltigeAbschnitte = abschnitte.every(function (a) {
    return /^[\p{L}\p{N}]([\p{L}\p{N}\-]{0,61}[\p{L}\p{N}])?$/u.test(a);
  });
  if (!gueltigeAbschnitte) return false;
  return /^\p{L}{2,}$/u.test(abschnitte[abschnitte.length - 1]);
}

const TEILNAHME_HINWEIS = "Bitte angeben, ob du an der Veranstaltung teilnimmst (Ja oder Nein).";
const MIN_TELEFON_ZIFFERN = 9;

// Macht den ersten Buchstaben jedes Namensteils groß, z. B. "anna-lena" -> "Anna-Lena".
// Der Rest bleibt, wie er ist (damit z. B. "McDonald" erhalten bleibt).
function grossAnfang(text) {
  return text.replace(/(^|[\s\-])(\p{Ll})/gu, function (treffer, davor, buchstabe) {
    return davor + buchstabe.toUpperCase();
  });
}

// Prüft eine Telefonnummer. Gibt einen Fehlertext zurück oder null, wenn alles passt.
//   - nur Ziffern (Leerzeichen zum besseren Lesen sind erlaubt)
//   - beginnt mit 0
//   - mindestens 9 Ziffern
function telefonFehler(telefon) {
  if (!/^[0-9 ]+$/.test(telefon)) {
    return "Die Telefonnummer darf nur Ziffern enthalten, keine Buchstaben oder Sonderzeichen wie + - / ( ).";
  }
  const ziffern = telefon.replace(/ /g, "");
  if (ziffern[0] !== "0") {
    return "Die Telefonnummer muss mit 0 beginnen (Beispiel: 0170 1234567).";
  }
  if (ziffern.length < MIN_TELEFON_ZIFFERN) {
    return "Die Telefonnummer muss mindestens " + MIN_TELEFON_ZIFFERN + " Ziffern haben (jetzt: " + ziffern.length + ").";
  }
  return null;
}

// Schlüssel zum Erkennen doppelter Namen:
// Groß/klein egal, mehrere Leerzeichen zählen wie eines, aber "Muller" ist nicht "Müller".
function namensSchluessel(t) {
  function sauber(text) {
    return (text || "").normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("de");
  }
  return sauber(t.name) + "|" + sauber(t.vorname);
}

// Sucht einen anderen Eintrag mit gleichem Namen und Vornamen.
// ausserId: dieser Eintrag zählt nicht (beim Bearbeiten der Eintrag selbst).
function findeDoppelten(liste, daten, ausserId) {
  const schluessel = namensSchluessel(daten);
  return liste.find(function (t) {
    return t.id !== ausserId && namensSchluessel(t) === schluessel;
  }) || null;
}

// Findet alle Namen, die mehrfach in der Liste stehen.
// Ergebnis: Liste von Gruppen, jede Gruppe enthält die Einträge mit gleichem Namen und Vornamen.
function findeDoppelteGruppen(liste) {
  const gruppen = new Map();
  liste.forEach(function (t) {
    const schluessel = namensSchluessel(t);
    if (!gruppen.has(schluessel)) gruppen.set(schluessel, []);
    gruppen.get(schluessel).push(t);
  });
  return Array.from(gruppen.values()).filter(function (g) { return g.length > 1; });
}

// Prüft die Eingaben (ohne Bild). Gibt eine Liste mit Fehlern zurück (leer = alles gut).
function pruefe(daten) {
  const fehler = [];
  if (!daten.name) {
    fehler.push({ feld: "name", text: "Bitte den Namen eingeben." });
  } else if (/\p{N}/u.test(daten.name)) {
    fehler.push({ feld: "name", text: "Der Name darf keine Ziffern enthalten." });
  }
  if (!daten.vorname) {
    fehler.push({ feld: "vorname", text: "Bitte den Vornamen eingeben." });
  } else if (/\p{N}/u.test(daten.vorname)) {
    fehler.push({ feld: "vorname", text: "Der Vorname darf keine Ziffern enthalten." });
  }
  if (!daten.telefon) {
    fehler.push({ feld: "telefon", text: "Bitte die Telefonnummer eingeben." });
  } else {
    const telefonText = telefonFehler(daten.telefon);
    if (telefonText) fehler.push({ feld: "telefon", text: telefonText });
  }
  if (!daten.email) {
    fehler.push({ feld: "email", text: "Bitte die E-Mail-Adresse eingeben." });
  } else if (!emailGueltig(daten.email)) {
    fehler.push({ feld: "email", text: EMAIL_HINWEIS });
  }
  if (daten.teilnahme !== "ja" && daten.teilnahme !== "nein") {
    fehler.push({ feld: "teilnahme", text: TEILNAHME_HINWEIS });
  }
  return fehler;
}

// Prüft ein hochgeladenes Bild. Gibt einen Fehlertext zurück oder null, wenn alles passt.
async function pruefeBild(datei) {
  if (!/\.jpe?g$/i.test(datei.name)) {
    return "Das Bild muss eine JPG-Datei sein (Endung .jpg oder .jpeg).";
  }
  if (datei.size > MAX_BILD_BYTES) {
    // Aufrunden, damit knapp zu große Bilder nicht als "2,00 MB" erscheinen
    const mb = (Math.ceil(datei.size / (1024 * 1024) * 100) / 100).toFixed(2).replace(".", ",");
    return "Das Bild ist zu groß (" + mb + " MB). Erlaubt sind höchstens 2 MB.";
  }
  // Echte JPG-Dateien beginnen immer mit den Bytes FF D8 FF
  const kopf = new Uint8Array(await datei.slice(0, 3).arrayBuffer());
  if (kopf.length < 3 || kopf[0] !== 0xFF || kopf[1] !== 0xD8 || kopf[2] !== 0xFF) {
    return "Die Datei ist kein echtes JPG-Bild.";
  }
  return null;
}

// Initialen für den Ersatz-Avatar, z. B. "Anna", "Müller" -> "AM"
function initialen(vorname, name) {
  const v = (vorname || "").trim().charAt(0);
  const n = (name || "").trim().charAt(0);
  return ((v + n) || "?").toLocaleUpperCase("de");
}

// Macht aus Name und Vorname einen sicheren Dateinamen, z. B. Mueller_Anna_1766063400000.jpg.
// zusatz (freiwillig) kennzeichnet erzeugte Bilder: Mueller_Anna_1766063400000_KI.jpg
function bildDateiname(name, vorname, zeitstempel, zusatz) {
  function teil(text) {
    const sauber = text
      .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")
      .replace(/Ä/g, "Ae").replace(/Ö/g, "Oe").replace(/Ü/g, "Ue")
      .replace(/ß/g, "ss")
      .replace(/[^A-Za-z0-9-]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 40);
    return sauber || "x";
  }
  return teil(name) + "_" + teil(vorname) + "_" + zeitstempel + (zusatz ? "_" + zusatz : "") + ".jpg";
}

// --- KI-Bild für Teilnehmer ohne eigenes Bild ---

// Kostenloser KI-Bilddienst ohne Schlüssel. Gesendet wird nur die Stil-Beschreibung, nie Namen oder Fotos.
const KI_DIENST = "https://image.pollinations.ai/prompt/";
const KI_WARTEZEIT_MS = 45000;
const KI_BILDGROESSE = 512;
const KI_STILE = {
  figur: "friendly cartoon avatar portrait of a smiling person, flat vector illustration, simple pastel background",
  tier: "cute friendly animal mascot avatar, flat vector illustration, simple pastel background",
  landschaft: "peaceful landscape with mountains and a lake at sunset, soft digital painting",
  abstrakt: "colorful abstract geometric art, soft gradients, modern"
};

function kiAdresse(stil, seed) {
  return KI_DIENST + encodeURIComponent(KI_STILE[stil] || KI_STILE.figur) +
    "?width=" + KI_BILDGROESSE + "&height=" + KI_BILDGROESSE + "&nologo=true&seed=" + seed;
}

// Einfacher Zufallsgenerator mit Startwert: gleicher Name -> gleiche Farben beim Ersatz-Avatar
function zufallMitStart(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

// Holt aus "Bilder/datei.jpg" den reinen Dateinamen. Gibt null zurück, wenn der Pfad nicht passt.
function bildNameAusPfad(pfad) {
  const praefix = BILDER_ORDNER + "/";
  if (!pfad || pfad.indexOf(praefix) !== 0) return null;
  const name = pfad.slice(praefix.length);
  if (!name || /[\/\\]/.test(name) || name === "." || name === "..") return null;
  return name;
}

// ============================================================
// --- Oberfläche ---
// ============================================================

let teilnehmer = [];       // Alle Einträge
let naechsteId = 1;        // Jeder Eintrag bekommt eine Nummer, damit man ihn wiederfindet
let db = null;             // Die geöffnete IndexedDB-Datenbank
let bearbeiteId = null;    // Nummer des Eintrags, der gerade bearbeitet wird
let beschaeftigt = false;  // true, während gespeichert wird
let speicherKette = Promise.resolve(); // Speichervorgänge laufen nacheinander
const bildAdressen = new Map();        // Bildpfad -> Adresse zum Anzeigen im Browser

const FELDER = ["name", "vorname", "telefon", "email"];

const el = function (id) { return document.getElementById(id); };

function mitIds(liste) {
  return liste.map(function (t) {
    t.id = naechsteId++;
    return t;
  });
}

// --- IndexedDB: Datenbank im Browser ---

// Macht aus einer IndexedDB-Anfrage ein Promise
function anfrage(req) {
  return new Promise(function (fertig, fehler) {
    req.onsuccess = function () { fertig(req.result); };
    req.onerror = function () { fehler(req.error); };
  });
}

// Führt Änderungen in einer Transaktion aus. Das Promise ist erst erfüllt,
// wenn alles sicher gespeichert ist (oder es wird nichts gespeichert).
function transaktion(speicher, modus, arbeit) {
  return new Promise(function (fertig, fehler) {
    const tx = db.transaction(speicher, modus);
    let ergebnis;
    tx.oncomplete = function () { fertig(ergebnis); };
    tx.onerror = function () { fehler(tx.error); };
    tx.onabort = function () { fehler(tx.error || new Error("Speichern abgebrochen")); };
    ergebnis = arbeit(tx);
  });
}

function oeffneDatenbank() {
  return new Promise(function (fertig, fehler) {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = function () {
      const neu = req.result;
      if (!neu.objectStoreNames.contains(SPEICHER_TEILNEHMER)) {
        neu.createObjectStore(SPEICHER_TEILNEHMER, { keyPath: "id" });
      }
      if (!neu.objectStoreNames.contains(SPEICHER_BILDER)) {
        neu.createObjectStore(SPEICHER_BILDER);
      }
    };
    req.onsuccess = function () { fertig(req.result); };
    req.onerror = function () { fehler(req.error); };
    req.onblocked = function () {
      fehler(new Error("Die Datenbank ist in einem anderen Fenster blockiert. Bitte andere Fenster mit der App schließen."));
    };
  });
}

// Öffnet beim Start die Datenbank und lädt alle Einträge
async function datenbankLaden() {
  try {
    db = await oeffneDatenbank();
    // Bittet den Browser, die Daten nicht von selbst zu löschen, wenn der Speicher knapp wird
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});

    const geladen = await transaktion(SPEICHER_TEILNEHMER, "readonly", function (tx) {
      return anfrage(tx.objectStore(SPEICHER_TEILNEHMER).getAll());
    });
    teilnehmer = geladen.map(function (t) {
      return {
        id: t.id, name: t.name || "", vorname: t.vorname || "", telefon: t.telefon || "",
        email: t.email || "", teilnahme: teilnahmeWert(t.teilnahme), bild: t.bild || ""
      };
    });
    naechsteId = teilnehmer.reduce(function (max, t) { return Math.max(max, t.id); }, 0) + 1;
    sortiere(teilnehmer);
    bearbeitenBeenden();
    zeigeStatusNachLaden((teilnehmer.length === 1 ? "1 Eintrag" : teilnehmer.length + " Einträge") +
      " aus der Datenbank im Browser geladen.", "");
    zeigeTabelle();
  } catch (fehler) {
    db = null;
    zeigeDateiStatus("Die Datenbank im Browser konnte nicht geöffnet werden: " + fehler.message +
      " (Im privaten Fenster oder bei gesperrten Website-Daten speichern manche Browser nichts.)", false);
    zeigeTabelle();
    return;
  }
  await ladeStartdaten();
}

// Meldung nach dem Laden oder Hochladen, mit Hinweis auf fehlerhafte Einträge
function zeigeStatusNachLaden(text, zusatz) {
  const fehlerhaft = teilnehmer.filter(function (t) { return pruefe(t).length > 0; }).length;
  if (fehlerhaft > 0) {
    zeigeDateiStatus(text + " Achtung: " + fehlerhaft +
      (fehlerhaft === 1 ? " Eintrag hat" : " Einträge haben") +
      " fehlende oder fehlerhafte Angaben. Sie sind rot markiert; fährt man mit der Maus darüber, steht dort der Grund." +
      " Bitte über „Bearbeiten“ korrigieren." + zusatz, false);
  } else {
    zeigeDateiStatus(text + " Jede Änderung wird automatisch gespeichert." + zusatz, true);
  }
}

// Speichert die ganze Liste in der Datenbank. Mehrere Aufrufe laufen nacheinander.
// Gibt true zurück, wenn das Speichern geklappt hat.
function speichere() {
  const kopie = teilnehmer.map(function (t) {
    return { id: t.id, name: t.name, vorname: t.vorname, telefon: t.telefon,
             email: t.email, teilnahme: t.teilnahme || "", bild: t.bild || "" };
  });
  speicherKette = speicherKette.then(async function () {
    await transaktion(SPEICHER_TEILNEHMER, "readwrite", function (tx) {
      const speicher = tx.objectStore(SPEICHER_TEILNEHMER);
      speicher.clear();
      kopie.forEach(function (t) { speicher.put(t); });
    });
    zeigeDateiStatus("Gespeichert in der Datenbank im Browser (" + new Date().toLocaleTimeString("de-DE") + ").", true);
    return true;
  }).catch(function (fehler) {
    zeigeDateiStatus("Speichern fehlgeschlagen! Ist der Speicher des Browsers voll? " +
      "Bitte die Änderung wiederholen. (" + fehler.message + ")", false);
    return false;
  });
  return speicherKette;
}

// Speichert ein Bild in der Datenbank und gibt den Pfad zurück, z. B. "Bilder/Mueller_Anna_123.jpg"
async function schreibeBild(datei, daten, zusatz) {
  const pfad = BILDER_ORDNER + "/" + bildDateiname(daten.name, daten.vorname, Date.now(), zusatz);
  const blob = new Blob([await datei.arrayBuffer()], { type: "image/jpeg" });
  await transaktion(SPEICHER_BILDER, "readwrite", function (tx) {
    tx.objectStore(SPEICHER_BILDER).put(blob, pfad);
  });
  return pfad;
}

// Löscht ein Bild aus der Datenbank. Fehler werden nur gemeldet, nicht weitergegeben.
async function loescheBild(pfad) {
  if (!pfad) return;
  try {
    await transaktion(SPEICHER_BILDER, "readwrite", function (tx) {
      tx.objectStore(SPEICHER_BILDER).delete(pfad);
    });
  } catch (fehler) {
    zeigeDateiStatus("Das alte Bild " + pfad + " konnte nicht gelöscht werden. (" + fehler.message + ")", false);
  }
  const adresse = bildAdressen.get(pfad);
  if (adresse) {
    URL.revokeObjectURL(adresse);
    bildAdressen.delete(pfad);
  }
}

// Holt ein Bild aus der Datenbank (oder null, wenn es fehlt)
async function leseBild(pfad) {
  const blob = await transaktion(SPEICHER_BILDER, "readonly", function (tx) {
    return anfrage(tx.objectStore(SPEICHER_BILDER).get(pfad));
  });
  return blob || null;
}

// Liefert eine Adresse, unter der der Browser das Bild anzeigen kann
async function bildAdresse(pfad) {
  if (bildAdressen.has(pfad)) return bildAdressen.get(pfad);
  try {
    const blob = await leseBild(pfad);
    if (!blob) return null; // Bild fehlt in der Datenbank
    const adresse = URL.createObjectURL(blob);
    bildAdressen.set(pfad, adresse);
    return adresse;
  } catch (fehler) {
    return null;
  }
}

function bildAdressenLeeren() {
  bildAdressen.forEach(function (adresse) { URL.revokeObjectURL(adresse); });
  bildAdressen.clear();
}

// --- Datenbank-Datei hoch- und herunterladen ---

function blobAlsBase64(blob) {
  return new Promise(function (fertig, fehler) {
    const leser = new FileReader();
    leser.onload = function () { fertig(String(leser.result).split(",")[1] || ""); };
    leser.onerror = function () { fehler(leser.error); };
    leser.readAsDataURL(blob);
  });
}

function blobAusBase64(b64) {
  const roh = atob(b64);
  const bytes = new Uint8Array(roh.length);
  for (let i = 0; i < roh.length; i++) bytes[i] = roh.charCodeAt(i);
  return new Blob([bytes], { type: "image/jpeg" });
}

// Lädt alle Einträge und Bilder als eine JSON-Datei herunter (Sicherung oder für ein anderes Gerät)
async function datenbankHerunterladen() {
  if (!db || beschaeftigt) return;
  try {
    await speicherKette; // erst fertig speichern
    const bilder = {};
    for (const t of teilnehmer) {
      if (t.bild && !bilder[t.bild]) {
        const blob = await leseBild(t.bild);
        if (blob) bilder[t.bild] = await blobAlsBase64(blob);
      }
    }
    const jetzt = new Date();
    const inhalt = JSON.stringify(datenbankObjekt(teilnehmer, bilder, jetzt), null, 1);
    const adresse = URL.createObjectURL(new Blob([inhalt], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = adresse;
    link.download = datenbankDateiname(jetzt);
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(adresse); }, 60000);
    zeigeDateiStatus("Datenbank-Datei „" + link.download + "“ heruntergeladen (" +
      (teilnehmer.length === 1 ? "1 Eintrag" : teilnehmer.length + " Einträge") + ", " +
      Object.keys(bilder).length + " Bilder). Sie liegt im Download-Ordner.", true);
  } catch (fehler) {
    zeigeDateiStatus("Die Datenbank-Datei konnte nicht erstellt werden: " + fehler.message, false);
  }
}

// Lädt eine Datenbank-Datei hoch. Sie ersetzt alle Einträge und Bilder im Browser.
async function datenbankHochladen(datei) {
  if (!db || beschaeftigt || !datei) return;
  let neu;
  try {
    neu = ausDatenbank(await datei.text());
  } catch (fehler) {
    zeigeDateiStatus("„" + datei.name + "“ konnte nicht hochgeladen werden: " + fehler.message, false);
    return;
  }
  const anzahlBilder = Object.keys(neu.bilder).length;
  if (teilnehmer.length > 0 && !confirm(
    "„" + datei.name + "“ enthält " + neu.teilnehmer.length + " Einträge und " + anzahlBilder + " Bilder.\n\n" +
    "Sie ersetzt ALLE " + teilnehmer.length + " Einträge, die jetzt im Browser gespeichert sind.\n" +
    "Tipp: Vorher mit „Datenbank herunterladen“ eine Sicherung machen.\n\nJetzt ersetzen?")) {
    return;
  }

  try {
    await uebernehmeDatenbank(neu, "„" + datei.name + "“ hochgeladen");
  } catch (fehler) {
    zeigeDateiStatus("Hochladen fehlgeschlagen, die bisherigen Daten sind unverändert. (" + fehler.message + ")", false);
  }
}

// Ersetzt alle Einträge und Bilder im Browser durch den Inhalt einer Datenbank-Datei.
// Wirft einen Fehler, wenn das Speichern nicht klappt (dann bleibt alles unverändert).
async function uebernehmeDatenbank(neu, quelleText) {
  const anzahlBilder = Object.keys(neu.bilder).length;
  beschaeftigt = true;
  formularFreigeben();
  try {
    await speicherKette;
    const liste = mitIds(neu.teilnehmer);
    await transaktion([SPEICHER_TEILNEHMER, SPEICHER_BILDER], "readwrite", function (tx) {
      const tSpeicher = tx.objectStore(SPEICHER_TEILNEHMER);
      const bSpeicher = tx.objectStore(SPEICHER_BILDER);
      tSpeicher.clear();
      bSpeicher.clear();
      Object.keys(neu.bilder).forEach(function (pfad) { bSpeicher.put(blobAusBase64(neu.bilder[pfad]), pfad); });
      liste.forEach(function (t) { tSpeicher.put(t); });
    });
    bildAdressenLeeren();
    teilnehmer = liste;
    sortiere(teilnehmer);
    bearbeitenBeenden();
    zeigeStatusNachLaden(quelleText + ": " +
      (teilnehmer.length === 1 ? "1 Eintrag" : teilnehmer.length + " Einträge") + " und " + anzahlBilder + " Bilder.",
      neu.ohneBild > 0
        ? " Bei " + neu.ohneBild + (neu.ohneBild === 1 ? " Eintrag fehlte das Bild oder es war ungültig;" : " Einträgen fehlte das Bild oder es war ungültig;") +
          " sie wurden ohne Bild übernommen."
        : "");
  } finally {
    beschaeftigt = false;
    zeigeTabelle();
  }
}

// --- Startdaten von der Website (GitHub Pages) ---

// Liegt neben index.html eine Datei teilnehmer-datenbank.json, wird sie beim ersten Besuch
// automatisch geladen – aber nur, wenn die Datenbank in diesem Browser noch leer ist.
// Danach nie wieder von selbst, damit eigene Änderungen (auch Löschen) erhalten bleiben.
const STARTDATEN_DATEI = "teilnehmer-datenbank.json";
const STARTDATEN_SCHLUESSEL = "teilnehmerliste-startdaten-geprueft";

function startdatenSchonGeprueft() {
  try { return localStorage.getItem(STARTDATEN_SCHLUESSEL) === "ja"; } catch (fehler) { return false; }
}

function merkeStartdatenGeprueft() {
  try { localStorage.setItem(STARTDATEN_SCHLUESSEL, "ja"); } catch (fehler) { /* nicht wichtig */ }
}

async function ladeStartdaten() {
  if (teilnehmer.length > 0 || startdatenSchonGeprueft()) {
    merkeStartdatenGeprueft();
    return;
  }
  let text;
  try {
    const antwort = await fetch(STARTDATEN_DATEI, { cache: "no-cache" });
    if (!antwort.ok) return; // keine Startdaten vorhanden (z. B. 404): nichts tun, später erneut prüfen
    text = await antwort.text();
  } catch (fehler) {
    return; // offline oder lokal als Datei geöffnet: nichts tun
  }
  try {
    const neu = ausDatenbank(text);
    if (teilnehmer.length > 0) return; // inzwischen hat jemand etwas eingetragen
    await uebernehmeDatenbank(neu, "Startdaten von der Website geladen");
    merkeStartdatenGeprueft();
    el("datei-status").textContent += " Hinweis: Änderungen werden nur in diesem Browser gespeichert, nicht auf der Website.";
  } catch (fehler) {
    zeigeDateiStatus("Die Startdaten der Website konnten nicht geladen werden: " + fehler.message, false);
  }
}

function zeigeDateiStatus(text, ok) {
  const status = el("datei-status");
  status.textContent = text;
  status.className = ok ? "ok" : "fehler";
}

// --- Tabelle ---

// Doppelte Einträge: Solange es welche gibt, sind Eintragen und Bearbeiten gesperrt.
// Nur "Löschen" ist möglich, bis jeder Name nur noch einmal vorkommt.
let doppelteGruppen = [];

function gibtDoppelte() {
  return doppelteGruppen.length > 0;
}

// Schaltet das Formular ein oder aus, je nachdem, ob gerade gearbeitet werden darf
function formularFreigeben() {
  el("eingabe").disabled = !db || beschaeftigt || gibtDoppelte();
  el("btn-hochladen").disabled = !db || beschaeftigt;
  el("btn-herunterladen").disabled = !db || beschaeftigt || teilnehmer.length === 0;
}

function zeigeDoppelteWarnung() {
  const box = el("doppelt-warnung");
  if (!gibtDoppelte()) {
    box.hidden = true;
    box.textContent = "";
    return;
  }
  const namen = doppelteGruppen.map(function (g) {
    return "„" + g[0].vorname + " " + g[0].name + "“ (" + g.length + "×)";
  });
  box.textContent =
    "Doppelte Einträge gefunden: " + namen.join(", ") + ". " +
    "Jeder Name darf nur einmal in der Liste stehen. Bitte lösche die überzähligen Einträge " +
    "(rot markiert) mit „Löschen“. Bis dahin sind Eintragen und Bearbeiten gesperrt.";
  box.hidden = false;
}

// --- Sortierung der Tabelle (Klick auf den Spaltennamen, auf dem Handy über die Auswahl) ---

const SORTIER_SCHLUESSEL = "teilnehmerliste-sortierung"; // der Browser merkt sich die Wahl
let sortierung = { spalte: STANDARD_SORTIERUNG.spalte, richtung: STANDARD_SORTIERUNG.richtung };

function gespeicherteSortierung() {
  try { return gueltigeSortierung(JSON.parse(localStorage.getItem(SORTIER_SCHLUESSEL))); }
  catch (fehler) { return gueltigeSortierung(null); }
}

function setzeSortierung(spalte, richtung) {
  sortierung = gueltigeSortierung({ spalte: spalte, richtung: richtung });
  try { localStorage.setItem(SORTIER_SCHLUESSEL, JSON.stringify(sortierung)); } catch (fehler) { /* nicht wichtig */ }
  zeigeTabelle();
}

// Klick auf einen Spaltennamen: neue Spalte = aufsteigend, gleiche Spalte = Richtung umdrehen
function spalteGeklickt(spalte) {
  const richtung = sortierung.spalte === spalte && sortierung.richtung === "auf" ? "ab" : "auf";
  setzeSortierung(spalte, richtung);
}

// Füllt die Auswahl "Sortieren nach" (Handy) mit allen Spalten in beiden Richtungen
function fuelleSortierAuswahl() {
  const auswahl = el("sortier-auswahl");
  Object.keys(SORTIER_SPALTEN).forEach(function (spalte) {
    ["auf", "ab"].forEach(function (richtung) {
      const option = document.createElement("option");
      option.value = spalte + ":" + richtung;
      option.textContent = SORTIER_SPALTEN[spalte].titel + " (" + SORTIER_SPALTEN[spalte][richtung] + ")";
      auswahl.appendChild(option);
    });
  });
}

// Zeigt im Tabellenkopf, wonach sortiert ist (▲ aufsteigend, ▼ absteigend)
function zeigeSortierKopf() {
  document.querySelectorAll(".liste-tabelle th[data-spalte]").forEach(function (th) {
    const aktiv = th.dataset.spalte === sortierung.spalte;
    const auf = sortierung.richtung === "auf";
    th.setAttribute("aria-sort", aktiv ? (auf ? "ascending" : "descending") : "none");
    th.classList.toggle("sortiert", aktiv);
    th.querySelector(".pfeil").textContent = aktiv ? (auf ? " ▲" : " ▼") : " ↕";
    const info = SORTIER_SPALTEN[th.dataset.spalte];
    th.querySelector("button").title = aktiv
      ? "Sortiert nach " + info.titel + " (" + info[sortierung.richtung] + "). Klicken dreht die Reihenfolge um."
      : "Nach " + info.titel + " sortieren";
  });
  el("sortier-auswahl").value = sortierung.spalte + ":" + sortierung.richtung;
}

const SPALTEN_NAMEN = { name: "Name", vorname: "Vorname", telefon: "Telefon", email: "E-Mail" };

function zeigeTabelle() {
  const tbody = el("liste");
  tbody.textContent = "";

  doppelteGruppen = findeDoppelteGruppen(teilnehmer);
  const doppelteIds = new Set();
  doppelteGruppen.forEach(function (g) { g.forEach(function (t) { doppelteIds.add(t.id); }); });
  // Wird gerade ein Eintrag bearbeitet, während Doppelte auftauchen: Bearbeiten beenden
  if (gibtDoppelte() && bearbeiteId !== null) bearbeitenBeenden();

  zeigeSortierKopf();
  sortiereNach(teilnehmer, sortierung.spalte, sortierung.richtung).forEach(function (t) {
    const tr = document.createElement("tr");
    if (t.id === bearbeiteId) tr.className = "in-bearbeitung";
    const istDoppelt = doppelteIds.has(t.id);
    if (istDoppelt) {
      tr.className = "doppelt";
      tr.title = "Doppelt eingetragen: bitte einen der Einträge löschen.";
    }

    // Fehlerhafte Angaben (z. B. aus älteren Listen) rot markieren, mit dem Grund als Tooltip
    const fehlerTexte = {};
    pruefe(t).forEach(function (f) {
      if (!fehlerTexte[f.feld]) fehlerTexte[f.feld] = f.text;
    });

    [["name", t.name], ["vorname", t.vorname], ["telefon", t.telefon], ["email", t.email]].forEach(function (paar) {
      const feld = paar[0];
      const wert = paar[1];
      const td = document.createElement("td");
      td.dataset.label = SPALTEN_NAMEN[feld]; // Beschriftung für die Karten-Ansicht auf dem Handy
      // textContent: Eingaben werden nie als HTML ausgeführt
      if (fehlerTexte[feld]) {
        td.className = "ungueltig";
        td.title = fehlerTexte[feld];
        td.textContent = "⚠ " + wert;
      } else {
        td.textContent = wert;
      }
      tr.appendChild(td);
    });

    const teilnahmeZelle = document.createElement("td");
    teilnahmeZelle.dataset.label = "Teilnahme";
    if (t.teilnahme === "ja") {
      teilnahmeZelle.className = "teilnahme-ja";
      teilnahmeZelle.textContent = "✓ Ja";
    } else if (t.teilnahme === "nein") {
      teilnahmeZelle.className = "teilnahme-nein";
      teilnahmeZelle.textContent = "✗ Nein";
    } else {
      teilnahmeZelle.className = "ungueltig";
      teilnahmeZelle.textContent = "⚠ fehlt";
      teilnahmeZelle.title = TEILNAHME_HINWEIS;
    }
    tr.appendChild(teilnahmeZelle);

    const bildZelle = document.createElement("td");
    bildZelle.className = "bild-zelle";
    bildZelle.dataset.label = "Bild";
    if (t.bild) {
      bildAdresse(t.bild).then(function (adresse) {
        if (adresse) {
          const titel = "Bild von " + t.vorname + " " + t.name;
          const img = document.createElement("img");
          img.src = adresse;
          img.alt = titel;
          const vergroessern = knopf("", function () { zeigeBildPopup(adresse, titel); });
          vergroessern.className = "bild-knopf";
          vergroessern.title = "Bild vergrößern";
          vergroessern.setAttribute("aria-label", titel + " vergrößern");
          vergroessern.appendChild(img);
          bildZelle.appendChild(vergroessern);
        } else {
          bildZelle.textContent = "fehlt";
        }
      });
    }
    tr.appendChild(bildZelle);

    const aktionen = document.createElement("td");
    aktionen.className = "aktionen";
    const bearbeiten = knopf("Bearbeiten", function () { bearbeitenStarten(t.id); });
    bearbeiten.disabled = gibtDoppelte();
    aktionen.appendChild(bearbeiten);
    const loeschen = knopf("Löschen", function () { loesche(t.id); });
    loeschen.className = "knopf-gefahr";
    aktionen.appendChild(loeschen);
    tr.appendChild(aktionen);

    tbody.appendChild(tr);
  });

  // Hinweis, wenn es noch keine Einträge gibt
  if (teilnehmer.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 7;
    td.className = "leer";
    td.textContent = db
      ? "Noch keine Einträge. Trag dich als Erste oder Erster oben ein!"
      : "Die Datenbank im Browser ist nicht verfügbar (siehe Hinweis oben).";
    tr.appendChild(td);
    tbody.appendChild(tr);
  }

  zeigeDoppelteWarnung();
  formularFreigeben();
  ausgabeFreigeben();
  zeigeUebersicht();
}

// Füllt die Übersichtstabelle: wie viele nehmen teil, wie viele nicht
function zeigeUebersicht() {
  const z = zaehleTeilnahme(teilnehmer);
  el("anzahl-ja").textContent = z.ja;
  el("anzahl-nein").textContent = z.nein;
  el("anzahl-offen").textContent = z.offen;
  el("zeile-offen").hidden = z.offen === 0; // Zeile "Ohne Angabe" nur zeigen, wenn es solche Einträge gibt
  el("anzahl-gesamt").textContent = z.gesamt;

  // Balken: Anteile in Prozent
  function anteil(n) { return z.gesamt > 0 ? (n / z.gesamt * 100) + "%" : "0%"; }
  el("balken-ja").style.width = anteil(z.ja);
  el("balken-nein").style.width = anteil(z.nein);
  el("balken-offen").style.width = anteil(z.offen);
}

// --- Liste drucken, als PDF speichern oder per E-Mail senden ---

// Knöpfe nur anbieten, wenn es Einträge gibt
function ausgabeFreigeben() {
  const leer = teilnehmer.length === 0;
  ["btn-drucken", "btn-pdf", "btn-email", "ausgabe-auswahl"].forEach(function (id) {
    el(id).disabled = leer;
  });
}

function zeigeAusgabeHinweis(text, istFehler) {
  const hinweis = el("ausgabe-hinweis");
  hinweis.textContent = text;
  hinweis.className = istFehler ? "fehler" : "";
}

// Gibt die ausgewählten Einträge zurück, oder null (mit Hinweis), wenn die Auswahl leer ist
function ausgewaehlteListe() {
  const auswahl = el("ausgabe-auswahl").value;
  const liste = waehleAus(teilnehmer, auswahl);
  if (liste.length === 0) {
    zeigeAusgabeHinweis("Für die Auswahl „" + AUSWAHL_TEXTE[auswahl] + "“ gibt es keine Einträge.", true);
    return null;
  }
  return { auswahl: auswahl, liste: liste };
}

// Baut die Druckansicht (weißes Papier, nur die Liste)
function fuelleDruckbereich(auswahl, liste) {
  const bereich = el("druckbereich");
  bereich.textContent = "";

  function neu(tag, text, klasse) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (klasse) element.className = klasse;
    return element;
  }

  bereich.appendChild(neu("h1", "Teilnehmerliste"));
  bereich.appendChild(neu("p", "Stand: " + standText(new Date()), "druck-info"));
  bereich.appendChild(neu("p", "Auswahl: " + AUSWAHL_TEXTE[auswahl] + " (" + liste.length + ")", "druck-info"));
  bereich.appendChild(neu("p", zusammenfassungText(liste), "druck-info"));

  // Bei "Alle Einträge": nach Teilnahme sortieren, mit Zwischenüberschrift für jeden Block
  const nachTeilnahme = auswahl === "alle";
  if (nachTeilnahme) {
    liste = sortiereNachTeilnahme(liste);
    bereich.appendChild(neu("p",
      "Sortierung: nach Teilnahme (zuerst Zusagen, dann Absagen), innerhalb davon alphabetisch nach Name.",
      "druck-info"));
  }
  const anzahlJeBlock = zaehleTeilnahme(liste);
  const blockAnzahl = { ja: anzahlJeBlock.ja, nein: anzahlJeBlock.nein, "": anzahlJeBlock.offen };

  const tabelle = neu("table");
  const kopf = neu("tr");
  ["Nr.", "Name", "Vorname", "Telefonnummer", "E-Mail", "Teilnahme"].forEach(function (titel) {
    kopf.appendChild(neu("th", titel));
  });
  const thead = neu("thead");
  thead.appendChild(kopf);
  tabelle.appendChild(thead);

  const tbody = neu("tbody");
  let letzterBlock = null;
  liste.forEach(function (t, i) {
    const block = t.teilnahme || "";
    if (nachTeilnahme && block !== letzterBlock) {
      const zwischen = neu("tr", undefined, "block-zeile");
      const zelle = neu("td", TEILNAHME_UEBERSCHRIFT[block] + " (" + blockAnzahl[block] + ")");
      zelle.colSpan = 6;
      zwischen.appendChild(zelle);
      tbody.appendChild(zwischen);
      letzterBlock = block;
    }
    const tr = neu("tr");
    tr.appendChild(neu("td", String(i + 1), "nr"));
    [t.name, t.vorname, t.telefon, t.email, teilnahmeText(t.teilnahme)].forEach(function (wert) {
      tr.appendChild(neu("td", wert));
    });
    tbody.appendChild(tr);
  });
  tabelle.appendChild(tbody);
  bereich.appendChild(tabelle);
}

function drucken() {
  const daten = ausgewaehlteListe();
  if (!daten) return;
  fuelleDruckbereich(daten.auswahl, daten.liste);
  zeigeAusgabeHinweis("Das Druckfenster ist geöffnet. Wähle deinen Drucker und klicke auf „Drucken“.", false);
  window.print();
}

function alsPdfSpeichern() {
  const daten = ausgewaehlteListe();
  if (!daten) return;
  fuelleDruckbereich(daten.auswahl, daten.liste);
  zeigeAusgabeHinweis(
    "Wähle im Druckfenster bei „Ziel“ bzw. „Drucker“ den Eintrag „Als PDF speichern“ " +
    "(oder „Microsoft Print to PDF“) und klicke auf „Speichern“.", false);
  // Der Seitentitel wird als Vorschlag für den Dateinamen verwendet
  const alterTitel = document.title;
  const heute = new Date();
  document.title = "Teilnehmerliste_" + heute.getFullYear() + "-" +
    String(heute.getMonth() + 1).padStart(2, "0") + "-" + String(heute.getDate()).padStart(2, "0");
  window.print(); // wartet, bis das Druckfenster geschlossen ist
  document.title = alterTitel;
}

async function perEmailSenden() {
  const daten = ausgewaehlteListe();
  if (!daten) return;
  const datum = new Date();
  const text = listeAlsText(daten.liste, daten.auswahl, datum);
  const betreff = "Teilnehmerliste – Stand " + datum.toLocaleDateString("de-DE");
  let adresse = mailtoAdresse(betreff, text);

  if (adresse.length > MAX_MAILTO_LAENGE) {
    // Zu lang für eine mailto-Adresse: Liste in die Zwischenablage kopieren
    try {
      await navigator.clipboard.writeText(text);
    } catch (fehler) {
      zeigeAusgabeHinweis(
        "Die Liste ist zu lang, um sie direkt in eine E-Mail einzufügen, und konnte nicht in die Zwischenablage kopiert werden. " +
        "Bitte „Als PDF speichern“ und die PDF-Datei an eine E-Mail anhängen.", true);
      return;
    }
    adresse = mailtoAdresse(betreff,
      "Die Teilnehmerliste ist zu lang, um sie automatisch einzufügen.\r\n" +
      "Sie liegt in der Zwischenablage: Bitte hier mit Strg + V einfügen.\r\n\r\n");
    zeigeAusgabeHinweis(
      "Die Liste ist lang und wurde deshalb in die Zwischenablage kopiert. " +
      "Füge sie in der neuen E-Mail mit Strg + V ein und trag die Empfänger ein.", false);
  } else {
    zeigeAusgabeHinweis(
      "Dein E-Mail-Programm öffnet sich mit der Liste. Trag nur noch die Empfänger ein. " +
      "Öffnet sich nichts, ist auf diesem Gerät kein Standard-E-Mail-Programm eingerichtet.", false);
  }
  emailOeffnen(adresse);
}

// Öffnet das Standard-E-Mail-Programm
function emailOeffnen(adresse) {
  window.location.href = adresse;
}

// --- Popup-Fenster für die große Bildansicht ---

function zeigeBildPopup(adresse, titel) {
  el("popup-titel").textContent = titel;
  el("popup-bild").src = adresse;
  el("popup-bild").alt = titel;
  el("bild-popup").showModal();
  el("btn-popup-schliessen").focus();
}

function schliesseBildPopup() {
  el("bild-popup").close();
}

// --- KI-Bild oder Ersatz-Bild für Teilnehmer ohne eigenes Bild ---

// Fragt, ob ein Bild erstellt werden soll. Antwort: "ki", "ohne" oder "zurueck".
// Die Antwort wird direkt beim Klick gelesen (nicht erst beim "close"-Ereignis,
// das der Browser manchmal verspätet schickt – dann zählte sonst eine alte Antwort).
function frageNachKiBild(daten) {
  return new Promise(function (fertig) {
    const dialog = el("ki-dialog");
    el("ki-dialog-name").textContent = daten.vorname + " " + daten.name;

    function antworte(wahl) {
      dialog.removeEventListener("click", beiKlick);
      dialog.removeEventListener("cancel", beiEsc);
      dialog.removeEventListener("close", beiSchliessen);
      if (dialog.open) dialog.close();
      fertig(wahl);
    }
    function beiKlick(ereignis) {
      const knopf = ereignis.target.closest("button[data-wahl]");
      if (knopf) antworte(knopf.dataset.wahl);
    }
    function beiEsc(ereignis) {
      ereignis.preventDefault();
      antworte("zurueck");
    }
    // Falls der Browser den Dialog trotzdem selbst schließt: wie "Zurück".
    // Ein verspätetes close-Ereignis von früher wird ignoriert, solange der Dialog offen ist.
    function beiSchliessen() {
      if (!dialog.open) antworte("zurueck");
    }

    dialog.addEventListener("click", beiKlick);
    dialog.addEventListener("cancel", beiEsc);
    dialog.addEventListener("close", beiSchliessen);
    dialog.showModal();
    el("ki-erstellen").focus();
  });
}

function zeigeKiStatus(text) {
  el("ki-status").textContent = text;
  el("ki-status").hidden = !text;
}

// Wandelt ein beliebiges Bild in ein JPG mit 512 x 512 Pixeln um
async function alsJpeg(quelle) {
  const bild = await createImageBitmap(quelle);
  const leinwand = document.createElement("canvas");
  leinwand.width = KI_BILDGROESSE;
  leinwand.height = KI_BILDGROESSE;
  const stift = leinwand.getContext("2d");
  // Mittig zuschneiden, damit nichts verzerrt wird
  const seite = Math.min(bild.width, bild.height);
  stift.drawImage(bild, (bild.width - seite) / 2, (bild.height - seite) / 2, seite, seite,
    0, 0, KI_BILDGROESSE, KI_BILDGROESSE);
  if (bild.close) bild.close();
  return leinwandAlsJpeg(leinwand);
}

function leinwandAlsJpeg(leinwand) {
  return new Promise(function (fertig, fehler) {
    leinwand.toBlob(function (blob) {
      if (blob) fertig(blob);
      else fehler(new Error("Das Bild konnte nicht als JPG erstellt werden."));
    }, "image/jpeg", 0.9);
  });
}

// Holt ein Bild vom KI-Dienst. Wirft einen Fehler mit verständlicher Meldung, wenn es nicht klappt.
async function holeKiBild(stil) {
  const abbruch = new AbortController();
  const uhr = setTimeout(function () { abbruch.abort(); }, KI_WARTEZEIT_MS);
  try {
    let antwort;
    try {
      antwort = await fetch(kiAdresse(stil, Math.floor(Math.random() * 1000000)), { signal: abbruch.signal });
    } catch (fehler) {
      if (fehler.name === "AbortError") throw new Error("Der KI-Dienst hat nicht innerhalb von 45 Sekunden geantwortet");
      throw new Error("Der KI-Dienst ist nicht erreichbar (keine Internetverbindung?)");
    }
    if (antwort.status === 402 || antwort.status === 429) {
      throw new Error("Der kostenlose KI-Dienst erlaubt nur etwa 1 Bild alle 45 Sekunden");
    }
    if (!antwort.ok) throw new Error("Der KI-Dienst ist gerade überlastet (Fehler " + antwort.status + ")");
    const typ = antwort.headers.get("content-type") || "";
    if (typ.indexOf("image/") !== 0) throw new Error("Der KI-Dienst hat kein Bild geliefert");
    const jpg = await alsJpeg(await antwort.blob());
    if (jpg.size > MAX_BILD_BYTES) throw new Error("Das KI-Bild ist größer als 2 MB");
    return jpg;
  } finally {
    clearTimeout(uhr);
  }
}

// Erstellt ohne Internet ein buntes Bild mit den Initialen (Ersatz, wenn der KI-Dienst nicht klappt)
function erzeugeErsatzBild(daten) {
  const zufall = zufallMitStart(namensSchluessel(daten.vorname + " " + daten.name));
  const g = KI_BILDGROESSE;
  const leinwand = document.createElement("canvas");
  leinwand.width = g;
  leinwand.height = g;
  const stift = leinwand.getContext("2d");

  // Farbverlauf als Hintergrund
  const farbton = Math.floor(zufall() * 360);
  const verlauf = stift.createLinearGradient(0, 0, g, g);
  verlauf.addColorStop(0, "hsl(" + farbton + ", 70%, 55%)");
  verlauf.addColorStop(1, "hsl(" + ((farbton + 60 + zufall() * 80) % 360) + ", 70%, 35%)");
  stift.fillStyle = verlauf;
  stift.fillRect(0, 0, g, g);

  // Ein paar halb durchsichtige Kreise
  for (let i = 0; i < 7; i++) {
    stift.beginPath();
    stift.arc(zufall() * g, zufall() * g, 40 + zufall() * 140, 0, Math.PI * 2);
    stift.fillStyle = "hsla(" + Math.floor(zufall() * 360) + ", 80%, 75%, 0.22)";
    stift.fill();
  }

  // Initialen in die Mitte
  stift.fillStyle = "#ffffff";
  stift.font = "bold 200px Arial, sans-serif";
  stift.textAlign = "center";
  stift.textBaseline = "middle";
  stift.shadowColor = "rgba(0, 0, 0, 0.35)";
  stift.shadowBlur = 16;
  stift.fillText(initialen(daten.vorname, daten.name), g / 2, g / 2 + 10);

  return leinwandAlsJpeg(leinwand);
}

// Erstellt ein Bild: zuerst mit KI, sonst als Ersatz. Ergebnis: { blob, zusatz, meldung }
async function erstelleBild(daten, stil) {
  try {
    const blob = await holeKiBild(stil);
    return { blob: blob, zusatz: "KI", meldung: "KI-Bild für " + daten.vorname + " " + daten.name + " erstellt." };
  } catch (fehler) {
    const blob = await erzeugeErsatzBild(daten);
    return {
      blob: blob,
      zusatz: "Avatar",
      meldung: fehler.message + ". Deshalb wurde für " + daten.vorname + " " + daten.name +
        " ein Ersatz-Bild mit den Initialen erstellt. Über „Bearbeiten“ kann man es später ersetzen."
    };
  }
}

// --- Felder sofort prüfen, wenn man sie verlässt ---

// Aktuelle Hinweise pro Feld, z. B. { telefon: "Die Telefonnummer muss mit 0 beginnen ..." }
let feldHinweise = {};

function zeigeFeldHinweise() {
  el("hinweis").textContent = Object.keys(feldHinweise).map(function (f) { return feldHinweise[f]; }).join(" ");
}

// Prüft ein einzelnes Feld. beimVerlassen = true: Namen bekommen dabei einen großen Anfangsbuchstaben.
function pruefeFeldSofort(feld, beimVerlassen) {
  const eingabe = el(feld);
  if (beimVerlassen && (feld === "name" || feld === "vorname")) {
    eingabe.value = grossAnfang(eingabe.value);
  }
  // Leere Felder erst beim Eintragen bemängeln, nicht schon beim Durchklicken
  const fehler = eingabe.value.trim()
    ? pruefe(leseFormular()).find(function (f) { return f.feld === feld; })
    : null;
  if (fehler) {
    eingabe.setAttribute("aria-invalid", "true");
    feldHinweise[feld] = fehler.text;
  } else {
    eingabe.removeAttribute("aria-invalid");
    delete feldHinweise[feld];
  }
  zeigeFeldHinweise();
}

function knopf(text, beiKlick) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = text;
  b.addEventListener("click", beiKlick);
  return b;
}

// --- Eintragen, Bearbeiten, Löschen ---

function leseFormular() {
  const daten = {};
  FELDER.forEach(function (f) { daten[f] = el(f).value.trim(); });
  daten.name = grossAnfang(daten.name);
  daten.vorname = grossAnfang(daten.vorname);
  const gewaehlt = document.querySelector('input[name="teilnahme"]:checked');
  daten.teilnahme = gewaehlt ? gewaehlt.value : "";
  return daten;
}

function setzeTeilnahme(wert) {
  document.querySelectorAll('input[name="teilnahme"]').forEach(function (auswahl) {
    auswahl.checked = auswahl.value === wert;
  });
}

// Setzt den Cursor in ein Feld. Bei der Ja/Nein-Auswahl auf den ersten Knopf.
function fokussiere(feld) {
  if (feld === "teilnahme") {
    document.querySelector('input[name="teilnahme"]').focus();
  } else {
    el(feld).focus();
  }
}

function fehlerMarkierungenEntfernen() {
  FELDER.concat(["teilnahme", "bild"]).forEach(function (f) { el(f).removeAttribute("aria-invalid"); });
  feldHinweise = {};
  el("hinweis").textContent = "";
}

async function formularAbschicken(ereignis) {
  ereignis.preventDefault();
  if (!db || beschaeftigt) return;

  const daten = leseFormular();
  // Großgeschriebene Namen auch im Formular zeigen
  el("name").value = daten.name;
  el("vorname").value = daten.vorname;

  const fehler = pruefe(daten);
  let bildDatei = null;
  try {
    bildDatei = await gewaehltesBild();
  } catch (fotoFehler) {
    fehler.push({ feld: "bild", text: "Das Foto konnte nicht gelesen werden. Bitte noch einmal aufnehmen oder ein JPG-Bild auswählen." });
  }
  if (bildDatei) {
    const bildFehler = await pruefeBild(bildDatei);
    if (bildFehler) fehler.push({ feld: "bild", text: bildFehler });
  }

  fehlerMarkierungenEntfernen();
  if (fehler.length > 0) {
    fehler.forEach(function (f) {
      el(f.feld).setAttribute("aria-invalid", "true");
      if (!feldHinweise[f.feld]) feldHinweise[f.feld] = f.text;
    });
    zeigeFeldHinweise();
    fokussiere(fehler[0].feld);
    return;
  }

  // Doppelte Namen sind nicht erlaubt
  const doppelt = findeDoppelten(teilnehmer, daten, bearbeiteId);
  if (doppelt) {
    el("name").setAttribute("aria-invalid", "true");
    el("vorname").setAttribute("aria-invalid", "true");
    feldHinweise.name = "Nicht gespeichert: „" + doppelt.vorname + " " + doppelt.name +
      "“ ist bereits eingetragen (Telefon: " + doppelt.telefon + "). Jeder Name darf nur einmal in der Liste stehen.";
    zeigeFeldHinweise();
    fokussiere("name");
    return;
  }

  // Kein eigenes Bild gewählt und noch keins vorhanden? Dann fragen, ob eins erstellt werden soll.
  const bisher = bearbeiteId !== null
    ? teilnehmer.find(function (x) { return x.id === bearbeiteId; })
    : null;
  let kiWahl = "ohne";
  if (!bildDatei && !(bisher && bisher.bild)) {
    kiWahl = await frageNachKiBild(daten);
    if (kiWahl === "zurueck") {
      el("btn-eintragen").focus();
      return;
    }
  }

  beschaeftigt = true;
  formularFreigeben();
  zeigeKiStatus("");
  let kiMeldung = "";
  try {
    const alt = bearbeiteId !== null
      ? teilnehmer.find(function (x) { return x.id === bearbeiteId; })
      : null;
    let bild = alt ? alt.bild : "";
    let altesBild = "";

    if (kiWahl === "ki") {
      zeigeKiStatus("⏳ Bild wird erstellt … das kann bis zu 45 Sekunden dauern.");
      const ergebnis = await erstelleBild(daten, el("ki-stil").value);
      bild = await schreibeBild(ergebnis.blob, daten, ergebnis.zusatz);
      kiMeldung = ergebnis.meldung;
    } else if (bildDatei) {
      if (bild) altesBild = bild;
      bild = await schreibeBild(bildDatei, daten);
    } else if (alt && el("bild-entfernen").checked) {
      altesBild = bild;
      bild = "";
    }
    daten.bild = bild;

    if (alt) {
      Object.assign(alt, daten);
    } else {
      daten.id = naechsteId++;
      teilnehmer.push(daten);
    }

    sortiere(teilnehmer);
    bearbeitenBeenden();
    zeigeTabelle();
    const gespeichert = await speichere();
    // Altes Bild erst löschen, wenn die Datenbank sicher nicht mehr darauf zeigt
    if (gespeichert && altesBild) await loescheBild(altesBild);
    zeigeKiStatus(kiMeldung);
  } catch (fehler) {
    zeigeKiStatus("");
    el("hinweis").textContent = "Das Bild konnte nicht gespeichert werden: " + fehler.message;
  } finally {
    beschaeftigt = false;
    formularFreigeben();
    if (!el("eingabe").disabled) el("name").focus();
  }
}

function bearbeitenStarten(id) {
  if (beschaeftigt || gibtDoppelte()) return;
  const t = teilnehmer.find(function (x) { return x.id === id; });
  if (!t) return;
  bearbeiteId = id;
  FELDER.forEach(function (f) { el(f).value = t[f]; });
  setzeTeilnahme(t.teilnahme);
  el("bild").value = "";
  el("bild-kamera").value = "";
  zeigeKameraInfo();
  fehlerMarkierungenEntfernen();

  el("bild-entfernen").checked = false;
  if (t.bild) {
    el("bild-aktuell-text").textContent = "Aktuelles Bild: " + t.bild + ". Ein neues Bild ersetzt es.";
    el("bild-aktuell").hidden = false;
  } else {
    el("bild-aktuell").hidden = true;
  }

  el("formular-titel").textContent = "Eintrag bearbeiten";
  el("btn-eintragen").textContent = "Speichern";
  el("btn-abbrechen").hidden = false;
  zeigeTabelle();
  el("formular").scrollIntoView({ behavior: "smooth" });
  el("name").focus();
}

function bearbeitenBeenden() {
  bearbeiteId = null;
  el("formular").reset();
  fehlerMarkierungenEntfernen();
  el("bild-aktuell").hidden = true;
  zeigeKameraInfo();
  el("formular-titel").textContent = "Neu eintragen";
  el("btn-eintragen").textContent = "Eintragen";
  el("btn-abbrechen").hidden = true;
}

async function loesche(id) {
  if (beschaeftigt) return;
  const t = teilnehmer.find(function (x) { return x.id === id; });
  if (!t) return;
  // Telefon und E-Mail mit nennen, damit man bei doppelten Namen weiß, welcher Eintrag gemeint ist
  if (!confirm(t.vorname + " " + t.name + " (Telefon: " + t.telefon + ", E-Mail: " + t.email +
    ") wirklich löschen?")) return;
  teilnehmer = teilnehmer.filter(function (x) { return x.id !== id; });
  if (bearbeiteId === id) bearbeitenBeenden();
  zeigeTabelle();
  const gespeichert = await speichere();
  if (gespeichert && t.bild) await loescheBild(t.bild);
}

// --- Handy- oder PC-Ansicht ---

const ANSICHT_SCHLUESSEL = "teilnehmerliste-ansicht"; // gespeicherte Wahl, wenn man selbst umschaltet
let erkanntesGeraet = "pc";

function geraetErmitteln() {
  const zeiger = function (abfrage) { return !!(window.matchMedia && window.matchMedia(abfrage).matches); };
  return erkenneGeraet({
    mobil: navigator.userAgentData ? navigator.userAgentData.mobile : undefined,
    kennung: navigator.userAgent,
    nurFinger: zeiger("(pointer: coarse)") && !zeiger("(any-pointer: fine)"),
    kurzeSeite: Math.min(screen.width || 0, screen.height || 0)
  });
}

function gespeicherteAnsicht() {
  try { return localStorage.getItem(ANSICHT_SCHLUESSEL); } catch (fehler) { return null; }
}

function setzeAnsicht(ansicht) {
  document.documentElement.dataset.geraet = ansicht;
  const handy = ansicht === "handy";
  const selbstGewaehlt = ansicht !== erkanntesGeraet;
  el("geraet-anzeige").textContent = (handy ? "📱 Handy-Ansicht" : "💻 PC-Ansicht") +
    (selbstGewaehlt ? " (selbst gewählt)" : " (automatisch erkannt)");
  el("btn-geraet-wechseln").textContent = handy ? "Zur PC-Ansicht wechseln" : "Zur Handy-Ansicht wechseln";
}

function ansichtWechseln() {
  const neu = document.documentElement.dataset.geraet === "handy" ? "pc" : "handy";
  try {
    if (neu === erkanntesGeraet) localStorage.removeItem(ANSICHT_SCHLUESSEL);
    else localStorage.setItem(ANSICHT_SCHLUESSEL, neu);
  } catch (fehler) { /* Speichern der Wahl ist nicht wichtig */ }
  setzeAnsicht(neu);
}

// --- Foto mit der Handy-Kamera ---

const MAX_FOTO_SEITE = 1600; // längste Seite eines Kamera-Fotos in Pixeln

// Handy-Fotos sind oft größer als 2 MB. Deshalb werden sie verkleinert und als JPG gespeichert.
// Das Seitenverhältnis bleibt erhalten, nichts wird verzerrt oder abgeschnitten.
async function verkleinereFoto(datei) {
  const bild = await createImageBitmap(datei);
  const faktor = Math.min(1, MAX_FOTO_SEITE / Math.max(bild.width, bild.height));
  const leinwand = document.createElement("canvas");
  leinwand.width = Math.round(bild.width * faktor);
  leinwand.height = Math.round(bild.height * faktor);
  leinwand.getContext("2d").drawImage(bild, 0, 0, leinwand.width, leinwand.height);
  if (bild.close) bild.close();
  const blob = await leinwandAlsJpeg(leinwand);
  return new File([blob], "kamera-foto.jpg", { type: "image/jpeg" });
}

// Das gewählte Bild: ein Kamera-Foto (verkleinert) oder eine ausgesuchte Datei
async function gewaehltesBild() {
  const foto = el("bild-kamera").files[0];
  if (foto) return verkleinereFoto(foto);
  return el("bild").files[0] || null;
}

function zeigeKameraInfo() {
  el("kamera-info").textContent = el("bild-kamera").files[0] ? "✓ Foto aufgenommen" : "";
}

// --- Start ---

function start() {
  // Handy oder PC? Eine selbst gewählte Ansicht hat Vorrang vor der Erkennung.
  erkanntesGeraet = geraetErmitteln();
  const gewaehlt = gespeicherteAnsicht();
  setzeAnsicht(gewaehlt === "handy" || gewaehlt === "pc" ? gewaehlt : erkanntesGeraet);
  el("btn-geraet-wechseln").addEventListener("click", ansichtWechseln);

  if (!window.indexedDB) {
    el("browser-hinweis").hidden = false;
    el("datei-status").hidden = true;
    zeigeTabelle();
    return;
  }
  // Sortierung: gespeicherte Wahl übernehmen, Spaltennamen und Handy-Auswahl anschließen
  sortierung = gespeicherteSortierung();
  fuelleSortierAuswahl();
  document.querySelectorAll(".sortier-knopf").forEach(function (knopf) {
    knopf.addEventListener("click", function () { spalteGeklickt(knopf.dataset.spalte); });
  });
  el("sortier-auswahl").addEventListener("change", function () {
    const teile = el("sortier-auswahl").value.split(":");
    setzeSortierung(teile[0], teile[1]);
  });
  datenbankLaden();
  // Kamera-Foto oder ausgesuchte Datei: es zählt immer das zuletzt gewählte
  el("bild-kamera").addEventListener("change", function () {
    if (el("bild-kamera").files[0]) el("bild").value = "";
    zeigeKameraInfo();
  });
  el("bild").addEventListener("change", function () {
    if (el("bild").files[0]) el("bild-kamera").value = "";
    zeigeKameraInfo();
  });
  el("btn-hochladen").addEventListener("click", function () { el("datenbank-datei").click(); });
  el("datenbank-datei").addEventListener("change", function () {
    const datei = el("datenbank-datei").files[0];
    el("datenbank-datei").value = ""; // gleiche Datei später erneut wählbar
    datenbankHochladen(datei);
  });
  el("btn-herunterladen").addEventListener("click", datenbankHerunterladen);
  el("btn-drucken").addEventListener("click", drucken);
  el("btn-pdf").addEventListener("click", alsPdfSpeichern);
  el("btn-email").addEventListener("click", perEmailSenden);
  el("ausgabe-auswahl").addEventListener("change", function () { zeigeAusgabeHinweis("", false); });
  el("formular").addEventListener("submit", formularAbschicken);
  el("btn-abbrechen").addEventListener("click", function () {
    bearbeitenBeenden();
    zeigeTabelle();
  });

  // Name, Vorname, Telefon, E-Mail: Hinweis beim Verlassen des Feldes,
  // und der Hinweis verschwindet, sobald die Eingabe wieder stimmt
  FELDER.forEach(function (feld) {
    el(feld).addEventListener("blur", function () { pruefeFeldSofort(feld, true); });
    el(feld).addEventListener("input", function () {
      if (el(feld).getAttribute("aria-invalid") === "true") pruefeFeldSofort(feld, false);
    });
  });

  // Teilnahme: rote Markierung und Hinweis weg, sobald Ja oder Nein gewählt wurde
  document.querySelectorAll('input[name="teilnahme"]').forEach(function (auswahl) {
    auswahl.addEventListener("change", function () {
      el("teilnahme").removeAttribute("aria-invalid");
      delete feldHinweise.teilnahme;
      zeigeFeldHinweise();
    });
  });

  // Popup schließen: mit dem Knopf, mit Klick neben das Bild oder mit der Esc-Taste (macht der Browser selbst)
  el("btn-popup-schliessen").addEventListener("click", schliesseBildPopup);
  el("bild-popup").addEventListener("click", function (ereignis) {
    if (ereignis.target !== el("bild-popup")) return;
    const r = el("bild-popup").getBoundingClientRect();
    const ausserhalb = ereignis.clientX < r.left || ereignis.clientX > r.right ||
                       ereignis.clientY < r.top || ereignis.clientY > r.bottom;
    if (ausserhalb) schliesseBildPopup();
  });
}

if (typeof document !== "undefined") {
  start();
}
