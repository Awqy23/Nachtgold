# NACHTGOLD · Doppelschicht

Tannbruch, 2003. Baue Erz ab, fertige Schmuck an und finde heraus, wer nachts vor deiner Kassa steht.

[Direkt im Browser spielen](https://nightgold-tannbruch.officialaway.chatgpt.site/play.html) · [Windows-Download, Trailer und Spielbilder](https://nightgold-tannbruch.officialaway.chatgpt.site/)

## Version 0.6.0

© 2026 Diamond Productions. Gameplay-Videos und Streams sind willkommen. Für die Weitergabe bitte die offizielle Website verlinken. Die veröffentlichten Prüfsummen beziehen sich auf die entpackte EXE und die Webdateien.

## Online-Koop für zwei Spieler

Beide starten Version 0.6.0. P1 wählt im Hauptmenü Online-Koop und erstellt einen Raum oder setzt die letzte Koop-Schicht fort. P2 tippt im selben Menü die acht Ziffern ein und wählt Beitreten. Den Code privat weitergeben. P1 kann ihn in der Pause erneut anzeigen.

Ihr teilt euch die Kassa, das Erz im Laden und den Schmuck. Hunger, Durst, Essen, Wasser, Werkzeuge und Munition sind getrennt. Wer Vorräte bestellt, bezahlt aus der gemeinsamen Kassa und holt die eigene Lieferung vor der Tür ab. Beide können schürfen, schmieden, wiegen und ausstellen. P1 übernimmt Einrichtung und Ausbau. Am Laptop unter Ausbau kann jeder die zweite Kassa einmalig für 200 € kaufen. Zwei Stücke ausstellen und auf OPEN drehen. Links kassiert P1, rechts P2. Jeder prüft und bedient seine eigenen Kunden und räumt danach selbst auf.

Der Raum bleibt offen, solange P1 verbunden ist. P1 speichert den gemeinsamen Laden und die Vorräte des zweiten Platzes lokal, separat vom Solospiel. P2 startet nach dem Wiedereinstieg am Eingang. Nicht abgeliefertes Erz und offene Kundenvorgänge von P2 bleiben beim Aussteigen zurück. Vor dem Verlassen erst in den Laden zurückkehren und auf die Buchung warten. Beim Fortsetzen gibt es einen neuen Raumcode. Der Browser und der Windows-Download nutzen denselben Raumdienst. Für Koop ist eine Internetverbindung nötig.

Vier seltene Gäste erweitern die Besetzung auf 68 Figuren. Vico gibt bei korrekter Abrechnung Trinkgeld. Mit der rechten Maustaste kannst du vor dem Scannen die Gesichter und Hände genauer betrachten. Achte während der Gewitter auch auf das Schaufenster. Tief in der Mine gibt es schwarze Diamanten. Du verarbeitest sie wie alle anderen Edelsteine. Die Schichten und Spielstände aus 0.5.2 bleiben erhalten.

## Spielen

Die Webversion läuft mit WebGL 2, Maus und Tastatur. Der Spielstand gehört zum jeweiligen Browser. Für die Windows-Version gilt Folgendes. Hol dir pro PC einen eigenen kostenlosen Download. Entpacke das ZIP vollständig. Lass `Nightgold.pass` neben `Nightgold.exe` und bestätige den ersten Start im Browser des Downloads. Danach kannst du offline spielen.

## Dieses Repository

Hier liegt der Webcode zur Version 0.6.0. Die öffentliche Seite läuft mit einem Worker und einer D1-Datenbank für die einmalige Freischaltung. Die Spielmedien, die Windows-Dateien, der private Signierschlüssel und das Godot-Projekt werden getrennt verwaltet.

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

## Raumdienst testen

Mit Node 24 startet `node tests/coop.mjs` die Tests mit einer lokalen SQLite-Datenbank. `node tests/coop.mjs --serve` startet zusätzlich den Testdienst auf 127.0.0.1 an Port 17861. Die Live-Version verwendet die D1-Migrationen und POST /api/coop. Die Raumcodes sind für Freunde gedacht. Die Simulation läuft auf dem Gerät von P1.
