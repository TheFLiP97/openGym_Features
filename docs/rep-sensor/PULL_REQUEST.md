# Rep-Sensor – Weg zum Pull Request ans Original-Projekt

Stand: 2026-11-06. Entscheidung von Philipp: **zwei getrennte Wege.**

| | Rep-Zählung | Studie / VBT |
|---|---|---|
| Ziel | Pull Request an `DuarteSantos8/openGym` | offen: was am Ende herauskommt, zeigen erst die Daten |
| Stand | fast fertig, wird gerade abgesichert | Daten sammeln, offline auswerten |
| Dokument | dieses hier, STUFE1_PLAN.md, AUTOMATIK.md | VBT_STUDIE.md |
| Im Pull Request | ja | **nein** |

Die Studie läuft im Fork weiter (Aufnahmen, Auswertung, später vielleicht weitere Personen über
die NAS). Nichts davon ist Voraussetzung für den Pull Request.

## Wann ist die Zählung bereit?

Vereinbart: ab dem 08.11. zwei Trainings ohne Änderung am Zähler messen. Mindestens 80 % der Sätze
exakt und fast alle höchstens 1 daneben: dann ist das Zählen fertig.

## Was vor dem Pull Request noch zu tun ist

Geprüft am 2026-11-06 (Fork gegen v1.4.4: 30 Dateien, ~8700 Zeilen, davon ~6000 Testdaten).

**Muss:**
- [ ] Vorab eine **Discussion unter "Ideas"** eröffnen (CONTRIBUTING.md, HANDOFF.md): passt das
      Feature zum Projekt, wie klein soll der erste Pull Request sein?
- [ ] **Texte:** alles in `SensorBar.jsx` und `SensorSettings.jsx` ist fest auf Deutsch. Für das
      Projekt: englische `t()`-Schlüssel, in alle 19 Sprachpakete. Die Prüfung läuft heute nur
      grün, weil die deutschen Texte kein `t()` benutzen.
- [ ] **Test-Werkzeuge raus:** `views/SensorTest.jsx` + Route, Debug-Aufnahmen
      (`motion-debug-store.js`, `motion-recording.js`, Export in den Einstellungen),
      `motion-integrate.js` falls unbenutzt, Python- und Plot-Skripte unter `docs/rep-sensor/`.
      Bleiben im Fork für die Studie (eigener Zweig).
- [ ] **Doku kürzen:** nur eine kurze Beschreibung für `docs/dev/`, nicht die Arbeitsnotizen.
- [ ] Keine echten Gym-Aufnahmen; die Tests laufen ohne sie (`skipIf`). Die Fixture
      `legext-55kg-10reps-60hz.csv` ist Philipps eigener Satz (prüfen, ob ok). Die ZIP mit
      Geräte-ID nie committen.
- [ ] **Tests und Checks grün auf Linux** (GitHub Actions), inkl. `check-locales`,
      `check-source-strings --strict`.
- [ ] **CLA** unterschreiben (`.github/workflows/cla.yml`).
- [ ] Mit dem dann aktuellen `main` des Originals zusammenführen.

**Klären (Frage an den Maintainer oder selbst testen):**
- [ ] Nur **Safari/PWA** getestet. Handy-Apps (Capacitor) und **Android** sind ungetestet; im
      Pull Request klar sagen oder dort abschalten.
- [ ] Seit 1.4.4 gibt es **Module** (Einstellungen → Module): sollte der Sensor eins sein?
- [ ] Profile liegen nur auf dem Gerät. Fürs Erste ok, Sync (`STAMPED_MAPS`, beide Kopien) wäre
      ein eigener Schritt.
- [ ] Soll der Automatik-Modus in den ersten Pull Request, oder erst nur der Start-Knopf?
      (Kleiner ist leichter zu prüfen.)
- [ ] Das Feld `sensor` am Satz: läuft durch Sync, Backup und Export, ohne etwas zu stören?

**Passt schon:** keine neue Abhängigkeit, Standard aus, nichts blockiert ohne Sensor, reine
Logik in `lib/` mit Tests daneben.
