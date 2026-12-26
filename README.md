# NACHTGOLD · Sturmnacht

Tannbruch, 2003. Baue Erz ab, fertige Schmuck an und finde heraus, wer nachts vor deiner Kassa steht.

[Direkt im Browser spielen](https://nightgold-tannbruch.officialaway.chatgpt.site/play.html) · [Windows-Download, Trailer und Spielbilder](https://nightgold-tannbruch.officialaway.chatgpt.site/)

## Version 0.5.3

© 2026 Diamond Productions. Gameplay-Videos und Streams sind willkommen. Für die Weitergabe bitte die offizielle Website verlinken. Die veröffentlichten Prüfsummen beziehen sich auf die entpackte EXE und die Webdateien.

Vier seltene Gäste erweitern die Besetzung auf 68 Figuren. Vico gibt bei korrekter Abrechnung Trinkgeld. Mit der rechten Maustaste kannst du vor dem Scannen die Gesichter und Hände genauer betrachten. Achte während der Gewitter auch auf das Schaufenster. Tief in der Mine gibt es schwarze Diamanten. Du verarbeitest sie wie alle anderen Edelsteine. Die Schichten und Spielstände aus 0.5.2 bleiben erhalten.

## Spielen

Die Webversion läuft mit WebGL 2, Maus und Tastatur. Der Spielstand gehört zum jeweiligen Browser. Für die Windows-Version gilt Folgendes. Hol dir pro PC einen eigenen kostenlosen Download. Entpacke das ZIP vollständig. Lass `Nightgold.pass` neben `Nightgold.exe` und bestätige den ersten Start im Browser des Downloads. Danach kannst du offline spielen.

## Dieses Repository

Hier liegt der Webcode zur Version 0.5.3. Die öffentliche Seite läuft mit einem Worker und einer D1-Datenbank für die einmalige Freischaltung. Die Spielmedien, die Windows-Dateien, der private Signierschlüssel und das Godot-Projekt werden getrennt verwaltet.

Für die Weitergabe in Discord bitte den Link zur Downloadseite verwenden.

## Website lokal ansehen

Die Website unterstützt Deutsch, Englisch und Italienisch. Die Galerie bietet acht Aufnahmen aus dem Spiel und einen Gameplay-Trailer. Für einen lokalen Test mit Node.js 24 und npm im Repository ausführen

```sh
npm install
npm run dev
```

Der lokale Einstieg lädt beim Start die öffentlichen Bilder, Schriften und den Trailer vom Spielserver. Als Vorschau leitet er die Windows-Downloads auf die offizielle Seite weiter. Mit `npm run build` lässt sich diese Vorschau statisch bauen. Mit `npm test` werden die Freischaltung, Wiederholung, falsche Browser und Zweitgeräte mit einem temporären Testschlüssel und einer In-Memory-Datenbank geprüft.

## Produktion

Die Live-Seite verwendet die Dateien aus `app/` und `lib/` mit einem serverseitigen Worker und der Migration in `drizzle/`. Die Datenbank heißt `DB`. `NIGHTGOLD_SIGNER` gehört ausschließlich in die geschützte Laufzeitumgebung des Workers. Der Produktionsbetrieb verwaltet die Medien und gerätegebundenen Windows-Pakete separat. Änderungen in diesem Repository führen zu keiner automatischen Veröffentlichung.

Die Website verwendet Cormorant Garamond, DM Mono und Inter. Die zugehörigen Lizenztexte werden mit den Medien geladen.
