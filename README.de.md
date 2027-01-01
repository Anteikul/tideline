<h1 align="center"><img src="public/fish.svg" width="32" height="32" alt=""> Tideline</h1>

<p align="center">
  <strong>Ein Pixelart-Frontend für dein Quiz mit eigenem Backend.</strong><br>
  Du wählst die Fragen, legst gültige Antworten fest und bestimmst ihre Seltenheit. Tideline animiert den Tauchgang.<br>
  Ein unabhängiges Spiel, inspiriert von <a href="https://krillion.io/">Krillion</a>.
</p>

<p align="center">
  <a href="#eigenes-backend"><strong>Eigenes Backend</strong></a> &nbsp;·&nbsp;
  <a href="#offline-spielen">Offline spielen</a> &nbsp;·&nbsp;
  <a href="#docker-compose">Docker Compose</a> &nbsp;·&nbsp;
  <a href="#warum">Warum?</a> &nbsp;·&nbsp;
  <a href="LICENSE.md">Lizenz</a>
</p>

<p align="center">
  <a href="README.md" title="English">🇬🇧</a> &nbsp; <a href="README.cs.md" title="Čeština">🇨🇿</a> &nbsp; <a href="README.sk.md" title="Slovenčina">🇸🇰</a> &nbsp; <a href="README.de.md" title="Deutsch">🇩🇪</a> &nbsp; <a href="README.pl.md" title="Polski">🇵🇱</a>
</p>

![Ein Fischerboot auf dem Meer, der Artenatlas und die Schaltfläche zum Abtauchen.](docs/screenshots/surface.jpg)

## Eigenes Backend

Für dein eigenes Spiel brauchst du **nur das Frontend in [public/](public/)**. Es enthält die Bedienoberfläche, Animationen, Geräusche und den Artenatlas. Dein Backend wählt Fragen aus, überwacht die Zeit, prüft Antworten und berechnet die Tiefe. Der [Node.js-Server](server.mjs) und die Offline-Datei sind optionale Demos.

**Suchst du ein Beispiel?** [tideline-backend](https://github.com/Anteikul/tideline-backend) ist ein kleines Backend in Python ohne zusätzliche Pakete. Ein Befehl startet es zusammen mit dem Spiel, eigene Fragen kommen in eine einzige Datei.

Stelle den Inhalt von `public/` im Stammverzeichnis der Website bereit. Das Frontend sendet zwei Arten von JSON-Anfragen.

| Anfrage | Aufgabe des Servers |
| --- | --- |
| `POST /api/start` | Einen Tauchgang in der gewählten Sprache anlegen. Die Uhr bleibt stehen. |
| `POST /api/play` | Mit `ready` die Frage öffnen, mit `answer` die Antwort prüfen und mit `next` zur nächsten Runde wechseln. |

Setze in der Compose-Datei `.env` zum Beispiel `TIDELINE_BACKEND_URL=http://quiz:8080/api`. Die Adresse muss vom Container aus erreichbar sein. Starte dann `docker compose up --build --wait`. Ein leerer Wert aktiviert den Demo-Server. Bei statischem Hosting kannst du `tideline-api` in [index.html](public/index.html) ändern. Der [API-Leitfaden](docs/backend.md) erklärt die Nachrichten. Andere Protokolle lassen sich in [backend.mjs](public/backend.mjs) anbinden.

## Offline spielen

1. [ZIP herunterladen](https://github.com/Anteikul/tideline/archive/refs/heads/main.zip) und entpacken.
2. **Tideline.html** im Browser öffnen. Du brauchst nur diese Datei.
3. Über die Flagge oben rechts eine Sprache wählen. Mit <kbd>Enter</kbd> starten, eine Antwort eingeben und erneut <kbd>Enter</kbd> drücken.

Der Browser merkt sich die Sprache. Offline bleiben deine Antworten auf deinem Gerät. Beide Demos laufen ohne Konto, KI, Datenbank oder API-Schlüssel.

## Spielregeln

Pro Tauchgang gibt es fünf Fragen. Du hast jeweils 15 Sekunden für eine Antwort. Je seltener die Antwort, desto tiefer sinkt der Köder. Rechts zeigt ein Pfeil deine Zone an. Die farbigen Quadrate oben zeigen die Ergebnisse.

| Eine Antwort in 15 Sekunden | Markierungen für die Seltenheit |
| :---: | :---: |
| [![Die erste Frage mit Leonardo da Vinci im Antwortfeld.](docs/screenshots/architects.jpg)](docs/screenshots/architects.jpg) | [![Der Köder sinkt an farbigen Markierungen vorbei.](docs/screenshots/descent.jpg)](docs/screenshots/descent.jpg) |

**Enter** startet das Spiel, sendet eine Antwort, beendet die Animation oder schließt die Auswertung. Ein leeres Feld überspringt keine Frage. Du kannst bis zum Ablauf der Zeit erneut raten. Die Uhr läuft auch im Menü weiter. Bei **Zeit vorbei** siehst du zwei Sekunden lang **+0 m**. Die Tiefe bleibt gleich. Nach der fünften Frage erscheint die Übersicht.

| Zeit vorbei · weiterhin 2.200 m | Artenatlas · 5 von 10 entdeckt |
| :---: | :---: |
| [![Die Zeit läuft ab. Der Köder bleibt bei 2.200 m.](docs/screenshots/timeout.jpg)](docs/screenshots/timeout.jpg) | [![Fünf entdeckte Tiere und fünf Silhouetten im Artenatlas.](docs/screenshots/guide.jpg)](docs/screenshots/guide.jpg) |

Erreiche im Quiz die Tiefe eines Tiers, um es freizuschalten. **Tiefseetour** und **Meereszonen** ändern deine Sammlung nicht. Der Browser speichert den Tiefenrekord. Beim Neuladen werden Spiel und Logbuch gelöscht. Die Bootsflagge bestimmt die Farbe von Fragenrahmen, Sendetaste und Tiefenmarkierung. Über den Lautsprecher schaltest du den Ton aus. **Weniger Bewegung** überspringt die Animation.

## Eigene Fragen

Bearbeite [bank.mjs](bank.mjs). Jedes Thema hat eine ID, eine Frage und sechs Zeilen mit Antworten. **Die Zeile bestimmt die Seltenheit.** Behalte mindestens fünf Themen und eine Antwort pro Zeile.

| Zeile | Seltenheit | Beispiel | Tiefe |
| ---: | --- | --- | ---: |
| 1 | Häufig | Leonardo da Vinci | 200 m |
| 2 | Ungewöhnlich | Jan Kaplický | 400 m |
| 3 | Selten | Eva Jiřičná | 700 m |
| 4 | Episch | Josef Zítek | 1.100 m |
| 5 | Legendär | Dušan Jurkovič | 1.600 m |
| 6 | Mythisch | Jan Letzel | 2.200 m |

Trenne Antworten mit `|` und Schreibweisen mit `/`, etwa `Leonardo da Vinci/da Vinci|Zaha Hadid/Hadid`. Großschreibung, Leerzeichen, Satzzeichen und Akzente spielen keine Rolle. Ab fünf Buchstaben ist ein Tippfehler erlaubt, ab zwölf sind es zwei. Übersetzte Fragen stehen in [locales.mjs](public/locales.mjs), Antworten in [answers.mjs](answers.mjs). Erzeuge nach Änderungen mit Node.js 22 oder neuer die Offline-Datei erneut.

```sh
node build-offline.mjs
node build-offline.mjs --check
node --test tests/*.test.mjs
```

## Docker Compose

Mit Docker und Compose v2 laufen Frontend und Beispielserver zusammen. Im entpackten ZIP genügt der letzte Befehl.

```sh
git clone https://github.com/Anteikul/tideline.git
cd tideline
docker compose up --build --wait
```

Öffne [http://127.0.0.1:3187](http://127.0.0.1:3187).

<details>
<summary><strong>Server verwalten</strong></summary>

Kopiere [.env.example](.env.example) nach `.env`. Mit `TIDELINE_PORT` änderst du den Port. Verwende für eine eigene Domain einen Reverse Proxy mit HTTPS. Aktualisiere das Git-Verzeichnis mit `git pull --ff-only && docker compose up --build --wait`. Prüfe den Status mit `curl -fsS http://127.0.0.1:3187/healthz`. Für einen Linux-Server gibt es [install.sh](install.sh). Der Befehl `bash install.sh user@example.org 22` benötigt SSH, Docker und Schreibrechte für `/opt/tideline`. Ohne Docker reicht `node server.mjs` mit Node.js 22+. Der Beispielserver speichert Partien bis 30 Minuten nach dem letzten erfolgreichen Zug im Arbeitsspeicher. Ein Neustart löscht sie.

</details>

## Lizenz

Die [nichtkommerzielle Tideline-Lizenz](LICENSE.md) erlaubt dir, das Spiel umzubenennen, den Code beliebig zu ändern, ein eigenes Backend anzubinden und das Spiel zu hosten und weiterzugeben. Behalte bei der Weitergabe den ursprünglichen Urhebervermerk und dieselbe Lizenz bei.

**Das Original und alle abgeleiteten Versionen müssen kostenlos bleiben.** Ein dezenter Button zum **Unterstützen** ist erlaubt. Freiwillige Spenden gehören dir. Du darfst sie für beliebige Zwecke ausgeben, auch privat. Wer nichts spendet, muss dasselbe Spielerlebnis haben. Bezahlschranken, gekaufte Vorteile, künstliche Einschränkungen als Zahlungsanreiz und Werbeeinnahmen sind verboten. Spielfortschritt darf Inhalte freischalten, Geld niemals.

## Warum?

Ich war stinksauer, weil [Krillion](https://krillion.io/) Leonardo da Vinci als Architekten abgelehnt hat. Ich wollte die Optik des Tauchgangs behalten und selbst entscheiden, welche Antworten zählen. Deshalb habe ich Tideline gebaut. Damit kann jeder ein eigenes Backend anschließen und ein besseres Quiz entwickeln, das alle kostenlos spielen können.

Deshalb geht es in der ersten Frage um Architektur. Probier `da Vinci` und nach dem Neuladen `Jan Letzel`. Beides zählt.

| Leonardo da Vinci · Häufig · 200 m | Jan Letzel · Mythisch · 2.200 m |
| :---: | :---: |
| [![Ein Clownfisch neben dem Köder in 200 m Tiefe.](docs/screenshots/davinci.jpg)](docs/screenshots/davinci.jpg) | [![Mit Jan Letzel erreicht der Köder 2.200 m.](docs/screenshots/mythic.jpg)](docs/screenshots/mythic.jpg) |

## So kannst du mitmachen

**Hat Tideline eine richtige Antwort abgelehnt?** [Melde den Fehler](https://github.com/Anteikul/tideline/issues/new) mit der Frage, der Spielsprache und dem genauen Wortlaut deiner Eingabe. Beschreibe bei anderen Fehlern, wie sie sich reproduzieren lassen und was du erwartet hast.

Für eine Korrektur, eine neue Frage oder eine Übersetzung kannst du [einen Fork erstellen](https://github.com/Anteikul/tideline/fork) und von `main` einen neuen Branch abzweigen.

1. Fragen und Seltenheitsstufen findest du in [bank.mjs](bank.mjs), übersetzte Antworten in [answers.mjs](answers.mjs) und die Texte der Oberfläche sowie übersetzte Fragen in [locales.mjs](public/locales.mjs).
2. Starte mit Node.js 22 oder neuer `node server.mjs` und teste deine Änderung auf [localhost:3187](http://127.0.0.1:3187).
3. Betrifft die Änderung auch die Offline-Version, führe `node build-offline.mjs` aus und nimm die aktualisierte Datei `Tideline.html` in den Commit auf. Prüfe danach alles mit `node build-offline.mjs --check` und `node --test tests/*.test.mjs`.
4. Lade den Branch auf GitHub hoch und [öffne einen Pull Request](https://github.com/Anteikul/tideline/compare) für `main`. Beschreibe kurz die Änderung und deine Tests. Bei visuellen Änderungen hilft ein Screenshot.
