"use strict";

// ============================================================
// --- CSV und Sortierung (reine Hilfsfunktionen) ---
// ============================================================

const TITELZEILE = ["Name", "Vorname", "Telefonnummer", "E-Mail"];
const TRENNZEICHEN = ";";

// Vergleicht deutsch: Umlaute richtig, Groß/klein egal
const vergleicher = new Intl.Collator("de", { sensitivity: "base" });

// Sortiert nach Name, bei gleichem Namen nach Vorname
function sortiere(liste) {
  liste.sort(function (a, b) {
    return vergleicher.compare(a.name, b.name) ||
           vergleicher.compare(a.vorname, b.vorname);
  });
}

// Setzt ein Feld in Anführungszeichen, wenn nötig
function csvFeld(wert) {
  if (/[";\r\n]/.test(wert)) {
    return '"' + wert.replace(/"/g, '""') + '"';
  }
  return wert;
}

// Macht aus der Teilnehmerliste den Text für liste.csv
function alsCsv(liste) {
  const zeilen = [TITELZEILE];
  liste.forEach(function (t) {
    zeilen.push([t.name, t.vorname, t.telefon, t.email]);
  });
  return zeilen.map(function (z) {
    return z.map(csvFeld).join(TRENNZEICHEN);
  }).join("\r\n") + "\r\n";
}

// Liest den Text aus liste.csv und macht daraus eine Liste von Zeilen
function csvZeilen(text) {
  text = text.replace(/^\uFEFF/, ""); // unsichtbares BOM-Zeichen entfernen
  const zeilen = [];
  let zeile = [];
  let feld = "";
  let inAnfuehrung = false;

  for (let i = 0; i < text.length; i++) {
    const z = text[i];
    if (inAnfuehrung) {
      if (z === '"' && text[i + 1] === '"') { feld += '"'; i++; }
      else if (z === '"') { inAnfuehrung = false; }
      else { feld += z; }
    } else if (z === '"') {
      inAnfuehrung = true;
    } else if (z === TRENNZEICHEN) {
      zeile.push(feld); feld = "";
    } else if (z === "\n" || z === "\r") {
      if (z === "\r" && text[i + 1] === "\n") i++;
      zeile.push(feld); zeilen.push(zeile);
      zeile = []; feld = "";
    } else {
      feld += z;
    }
  }
  if (feld !== "" || zeile.length > 0) {
    zeile.push(feld); zeilen.push(zeile);
  }
  // Leere Zeilen weglassen
  return zeilen.filter(function (z) {
    return z.some(function (f) { return f.trim() !== ""; });
  });
}

// Macht aus dem Text von liste.csv eine Teilnehmerliste
function ausCsv(text) {
  const zeilen = csvZeilen(text);
  // Titelzeile überspringen
  if (zeilen.length > 0 && zeilen[0][0].trim().toLowerCase() === "name") {
    zeilen.shift();
  }
  return zeilen.map(function (z) {
    return {
      name: (z[0] || "").trim(),
      vorname: (z[1] || "").trim(),
      telefon: (z[2] || "").trim(),
      email: (z[3] || "").trim()
    };
  });
}

// Prüft die Eingaben. Gibt eine Liste mit Fehlern zurück (leer = alles gut).
function pruefe(daten) {
  const fehler = [];
  if (!daten.name) fehler.push({ feld: "name", text: "Bitte den Namen eingeben." });
  if (!daten.vorname) fehler.push({ feld: "vorname", text: "Bitte den Vornamen eingeben." });
  if (!daten.telefon) {
    fehler.push({ feld: "telefon", text: "Bitte die Telefonnummer eingeben." });
  } else if (!/^[0-9 +\-\/]+$/.test(daten.telefon) || !/[0-9]/.test(daten.telefon)) {
    fehler.push({ feld: "telefon", text: "Die Telefonnummer darf nur Ziffern, Leerzeichen, +, - und / enthalten." });
  }
  if (!daten.email) {
    fehler.push({ feld: "email", text: "Bitte die E-Mail-Adresse eingeben." });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(daten.email)) {
    fehler.push({ feld: "email", text: "Die E-Mail-Adresse sieht nicht richtig aus (Beispiel: anna@example.de)." });
  }
  return fehler;
}

// ============================================================
// --- Oberfläche ---
// ============================================================

let teilnehmer = [];      // Alle Einträge
let naechsteId = 1;       // Jeder Eintrag bekommt eine Nummer, damit man ihn wiederfindet
let dateiHandle = null;   // Verbindung zur Datei liste.csv
let bearbeiteId = null;   // Nummer des Eintrags, der gerade bearbeitet wird
let speicherKette = Promise.resolve(); // Speichervorgänge laufen nacheinander

const FELDER = ["name", "vorname", "telefon", "email"];
const CSV_TYP = [{ description: "CSV-Datei", accept: { "text/csv": [".csv"] } }];

const el = function (id) { return document.getElementById(id); };

function mitIds(liste) {
  return liste.map(function (t) {
    t.id = naechsteId++;
    return t;
  });
}

// --- Datei öffnen, anlegen, speichern ---

async function dateiOeffnen() {
  try {
    const handles = await window.showOpenFilePicker({ types: CSV_TYP, multiple: false });
    const handle = handles[0];
    // Gleich um Erlaubnis zum Speichern bitten
    const erlaubnis = await handle.requestPermission({ mode: "readwrite" });
    if (erlaubnis !== "granted") {
      zeigeDateiStatus("Ohne Erlaubnis zum Speichern kann die App nicht arbeiten. Bitte erneut öffnen.", false);
      return;
    }
    const text = await (await handle.getFile()).text();
    teilnehmer = mitIds(ausCsv(text));
    sortiere(teilnehmer);
    verbinde(handle);
  } catch (fehler) {
    if (fehler.name === "AbortError") return; // Nutzer hat abgebrochen
    zeigeDateiStatus("Die Datei konnte nicht geöffnet werden: " + fehler.message, false);
  }
}

async function dateiAnlegen() {
  try {
    const handle = await window.showSaveFilePicker({ suggestedName: "liste.csv", types: CSV_TYP });
    teilnehmer = [];
    verbinde(handle);
    speichere();
  } catch (fehler) {
    if (fehler.name === "AbortError") return;
    zeigeDateiStatus("Die Datei konnte nicht angelegt werden: " + fehler.message, false);
  }
}

function verbinde(handle) {
  dateiHandle = handle;
  bearbeitenBeenden();
  el("eingabe").disabled = false;
  zeigeDateiStatus("Verbunden mit " + handle.name + ". Jede Änderung wird automatisch gespeichert.", true);
  zeigeTabelle();
  el("name").focus();
}

// Schreibt die ganze Liste in die Datei. Mehrere Aufrufe laufen nacheinander.
function speichere() {
  const handle = dateiHandle;
  const inhalt = "\uFEFF" + alsCsv(teilnehmer);
  speicherKette = speicherKette.then(async function () {
    const schreiber = await handle.createWritable();
    await schreiber.write(inhalt);
    await schreiber.close();
    zeigeDateiStatus("Gespeichert in " + handle.name + " (" + new Date().toLocaleTimeString("de-DE") + ").", true);
  }).catch(function (fehler) {
    zeigeDateiStatus(
      "Speichern fehlgeschlagen! Ist " + handle.name + " vielleicht in Excel geöffnet? " +
      "Bitte Excel schließen und die Änderung wiederholen. (" + fehler.message + ")", false);
  });
}

function zeigeDateiStatus(text, ok) {
  const status = el("datei-status");
  status.textContent = text;
  status.className = ok ? "ok" : "fehler";
}

// --- Tabelle ---

function zeigeTabelle() {
  const tbody = el("liste");
  tbody.textContent = "";

  teilnehmer.forEach(function (t) {
    const tr = document.createElement("tr");
    if (t.id === bearbeiteId) tr.className = "in-bearbeitung";

    [t.name, t.vorname, t.telefon, t.email].forEach(function (wert) {
      const td = document.createElement("td");
      td.textContent = wert; // textContent: Eingaben werden nie als HTML ausgeführt
      tr.appendChild(td);
    });

    const aktionen = document.createElement("td");
    aktionen.appendChild(knopf("Bearbeiten", function () { bearbeitenStarten(t.id); }));
    aktionen.appendChild(knopf("Löschen", function () { loesche(t.id); }));
    tr.appendChild(aktionen);

    tbody.appendChild(tr);
  });

  el("anzahl").textContent = teilnehmer.length + " Teilnehmer";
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
  return daten;
}

function formularAbschicken(ereignis) {
  ereignis.preventDefault();
  if (!dateiHandle) return;

  const daten = leseFormular();
  const fehler = pruefe(daten);

  FELDER.forEach(function (f) { el(f).removeAttribute("aria-invalid"); });
  if (fehler.length > 0) {
    fehler.forEach(function (f) { el(f.feld).setAttribute("aria-invalid", "true"); });
    el("hinweis").textContent = fehler.map(function (f) { return f.text; }).join(" ");
    el(fehler[0].feld).focus();
    return;
  }

  if (bearbeiteId !== null) {
    const t = teilnehmer.find(function (x) { return x.id === bearbeiteId; });
    if (t) Object.assign(t, daten);
  } else {
    daten.id = naechsteId++;
    teilnehmer.push(daten);
  }

  sortiere(teilnehmer);
  bearbeitenBeenden();
  zeigeTabelle();
  speichere();
  el("name").focus();
}

function bearbeitenStarten(id) {
  const t = teilnehmer.find(function (x) { return x.id === id; });
  if (!t) return;
  bearbeiteId = id;
  FELDER.forEach(function (f) {
    el(f).value = t[f];
    el(f).removeAttribute("aria-invalid");
  });
  el("hinweis").textContent = "";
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
  FELDER.forEach(function (f) { el(f).removeAttribute("aria-invalid"); });
  el("hinweis").textContent = "";
  el("formular-titel").textContent = "Neu eintragen";
  el("btn-eintragen").textContent = "Eintragen";
  el("btn-abbrechen").hidden = true;
}

function loesche(id) {
  const t = teilnehmer.find(function (x) { return x.id === id; });
  if (!t) return;
  if (!confirm(t.vorname + " " + t.name + " wirklich löschen?")) return;
  teilnehmer = teilnehmer.filter(function (x) { return x.id !== id; });
  if (bearbeiteId === id) bearbeitenBeenden();
  zeigeTabelle();
  speichere();
}

// --- Start ---

function start() {
  if (!("showOpenFilePicker" in window) || !("showSaveFilePicker" in window)) {
    el("browser-hinweis").hidden = false;
    el("btn-oeffnen").disabled = true;
    el("btn-neu").disabled = true;
    el("datei-status").textContent = "";
    return;
  }
  el("btn-oeffnen").addEventListener("click", dateiOeffnen);
  el("btn-neu").addEventListener("click", dateiAnlegen);
  el("formular").addEventListener("submit", formularAbschicken);
  el("btn-abbrechen").addEventListener("click", function () {
    bearbeitenBeenden();
    zeigeTabelle();
  });
}

if (typeof document !== "undefined") {
  start();
}
