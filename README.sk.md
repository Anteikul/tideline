<h1 align="center"><img src="public/fish.svg" width="32" height="32" alt=""> Tideline</h1>

<p align="center">
  <strong>Frontend pre vedomostnú hru s vlastným backendom.</strong><br>
  Ty vyberáš otázky, uznávané odpovede a ich vzácnosť. Tideline sa postará o ponor.<br>
  Nezávislá hra inšpirovaná hrou <a href="https://krillion.io/">Krillion</a>.
</p>

<p align="center">
  <a href="#vlastný-backend"><strong>Vlastný backend</strong></a> &nbsp;·&nbsp;
  <a href="#hra-bez-inštalácie">Hra bez inštalácie</a> &nbsp;·&nbsp;
  <a href="#docker-compose">Docker Compose</a> &nbsp;·&nbsp;
  <a href="#prečo">Prečo?</a> &nbsp;·&nbsp;
  <a href="LICENSE.md">Licencia</a>
</p>

<p align="center">
  <a href="README.md" title="English">🇬🇧</a> &nbsp; <a href="README.cs.md" title="Čeština">🇨🇿</a> &nbsp; <a href="README.sk.md" title="Slovenčina">🇸🇰</a> &nbsp; <a href="README.de.md" title="Deutsch">🇩🇪</a> &nbsp; <a href="README.pl.md" title="Polski">🇵🇱</a>
</p>

![Rybárska loď na hladine, atlas a tlačidlo na začatie ponoru.](docs/screenshots/surface.jpg)

## Vlastný backend

Na vlastnú hru ti stačí **frontend v priečinku [public/](public/)**. Obsahuje rozhranie, animácie, zvuky a atlas. Tvoj backend vyberá otázky, stráži čas, kontroluje odpovede a počíta hĺbku. [Server v Node.js](server.mjs) a offline verzia sú voliteľné ukážky.

**Hľadáš príklad?** [tideline-backend](https://github.com/Anteikul/tideline-backend) je malý backend v Pythone bez balíčkov na inštaláciu. Jedným príkazom ho spustíš aj s hrou a vlastné otázky pridáš v jedinom súbore.

Obsah `public/` sprístupni v koreni webu. Hra potrebuje dve volania JSON.

| Požiadavka | Úloha servera |
| --- | --- |
| `POST /api/start` | Založí ponor v zvolenom jazyku. Čas ešte nebeží. |
| `POST /api/play` | Akcia `ready` otvorí otázku, `answer` vyhodnotí odpoveď a `next` posunie hru ďalej. |

Pri použití Docker Compose nastav v súbore `.env` napríklad `TIDELINE_BACKEND_URL=http://quiz:8080/api`. Použi adresu dostupnú z kontajnera a spusti `docker compose up --build --wait`. Prázdna hodnota zapne ukážkový server. Pri statickom hostingu nastav `tideline-api` v [index.html](public/index.html). Formát správ nájdeš v [návode k API](docs/backend.md). Iný protokol pripojíš úpravou [backend.mjs](public/backend.mjs).

## Hra bez inštalácie

1. [Stiahni ZIP](https://github.com/Anteikul/tideline/archive/refs/heads/main.zip) a rozbaľ ho.
2. V prehliadači otvor **Tideline.html**. Stačí ti tento jediný súbor.
3. Vlajkou vpravo hore vyber jazyk. Stlač <kbd>Enter</kbd>, napíš odpoveď a znova stlač <kbd>Enter</kbd>.

Hra si zapamätá tvoj jazyk. Odpovede v offline verzii zostávajú v zariadení. Obe ukážky fungujú bez účtu, AI, databázy a kľúčov API.

## Ako sa hrá

Päť otázok, na každú jedna odpoveď a 30 sekúnd. Čím vzácnejšia odpoveď, tým hlbšie návnada klesne. Šípka vpravo ukazuje zónu, farebné štvorčeky hore výsledky.

| Jedna odpoveď za 30 sekúnd | Hranice vzácnosti |
| :---: | :---: |
| [![Otázka na architekta s odpoveďou Leonardo da Vinci.](docs/screenshots/architects.jpg)](docs/screenshots/architects.jpg) | [![Návnada klesá popri farebných čiarach vzácnosti.](docs/screenshots/descent.jpg)](docs/screenshots/descent.jpg) |

**Enter** spustí hru, odošle odpoveď, dokončí animáciu alebo zatvorí výsledok. Prázdnu otázku ním nepreskočíš. Chybnú odpoveď môžeš prepísať. Čas beží aj v menu. Po vypršaní času sa na dve sekundy zobrazí **Čas vypršal** a **+0 m**. Hĺbka sa nezmení. Po piatej otázke uvidíš prehľad ponoru.

| Čas vypršal · stále 2 200 m | Atlas · 5 z 10 druhov |
| :---: | :---: |
| [![Čas na druhú otázku vypršal v hĺbke 2 200 m.](docs/screenshots/timeout.jpg)](docs/screenshots/timeout.jpg) | [![Päť objavených druhov a päť siluet v atlase.](docs/screenshots/guide.jpg)](docs/screenshots/guide.jpg) |

Živočícha odomkneš dosiahnutím jeho hĺbky v kvíze. **Tour hlbín** a **Zóny oceánu** zbierku nemenia. Prehliadač si pamätá najväčšiu hĺbku. Obnovením stránky sa vymaže denník a aktuálna hra. Vlajka na lodi mení farbu rámčeka otázky, tlačidla odoslania aj značky pri hĺbkomere. Zvuk vypneš reproduktorom a animácie voľbou **Obmedziť pohyb**.

## Vlastné otázky

Uprav [bank.mjs](bank.mjs). Každá téma má ID, otázku a šesť riadkov odpovedí. **Riadok určuje vzácnosť.** Zachovaj aspoň päť tém a jednu odpoveď v každom riadku.

| Riadok | Vzácnosť | Príklad | Zostup |
| ---: | --- | --- | ---: |
| 1 | Bežná | Leonardo da Vinci | 200 m |
| 2 | Nezvyčajná | Jan Kaplický | 400 m |
| 3 | Vzácna | Eva Jiřičná | 700 m |
| 4 | Epická | Josef Zítek | 1 100 m |
| 5 | Legendárna | Dušan Jurkovič | 1 600 m |
| 6 | Mýtická | Jan Letzel | 2 200 m |

Oddeľ odpovede znakom `|` a varianty lomkou `/`, napríklad `Leonardo da Vinci/da Vinci|Zaha Hadid/Hadid`. Hra ignoruje diakritiku, interpunkciu, medzery a veľkosť písmen. Od piatich písmen odpustí jeden preklep, od dvanástich dva. Preklady otázok uprav v [locales.mjs](public/locales.mjs) a názvy odpovedí v [answers.mjs](answers.mjs). Po zmenách vytvor novú offline verziu cez Node.js 22 alebo novší.

```sh
node build-offline.mjs
node build-offline.mjs --check
node --test tests/*.test.mjs
```

## Docker Compose

Na spustenie frontendu s ukážkovým backendom použi Docker s Compose v2. Ak už máš rozbalený ZIP, stačí posledný príkaz.

```sh
git clone https://github.com/Anteikul/tideline.git
cd tideline
docker compose up --build --wait
```

Otvor [http://127.0.0.1:3187](http://127.0.0.1:3187).

<details>
<summary><strong>Správa servera</strong></summary>

Súbor [.env.example](.env.example) skopíruj do `.env`. Port zmeníš cez `TIDELINE_PORT`. Pre vlastnú doménu použi reverzný proxy server s HTTPS. Aktualizáciu spustíš cez `git pull --ff-only && docker compose up --build --wait`. Stav overíš cez `curl -fsS http://127.0.0.1:3187/healthz`. Na vzdialený Linux môžeš použiť [install.sh](install.sh) cez `bash install.sh user@example.org 22`. Potrebuješ SSH, Docker a právo vytvoriť `/opt/tideline`. Bez Dockeru spusti `node server.mjs` v Node.js 22+. Ukážkový server uchováva hru v pamäti 30 minút od posledného úspešného ťahu. Reštart hry vymaže.

</details>

## Licencia

Podľa [nekomerčnej licencie Tideline](LICENSE.md) môžeš hru premenovať, ľubovoľne meniť kód, pripojiť vlastný backend, hru prevádzkovať aj zdieľať. Pri šírení zachovaj pôvodný údaj o autorstve a rovnakú licenciu.

**Originál aj každá upravená verzia musia zostať zadarmo.** Môžeš pridať nenápadné tlačidlo **Podporiť**. Dobrovoľné dary sú tvoje a môžeš ich minúť na čokoľvek, pokojne aj na seba. Kto neprispeje, musí mať úplne rovnaký zážitok z hry. Platený prístup, výhody za peniaze, umelé obmedzenia motivujúce k platbe a zárobky z reklám sú zakázané. Obsah môžeš odomykať hraním, nikdy platením.

## Prečo?

Naštvalo ma, že mi [Krillion](https://krillion.io/) neuznal Leonarda da Vinciho ako architekta. Chcel som zachovať vzhľad ponoru a rozhodovať o tom, ktoré odpovede platia. Preto som vytvoril Tideline, aby si každý mohol pripojiť vlastný backend a urobiť lepšiu hru, ktorú si ľudia zahrajú zadarmo.

Preto sa prvá otázka týka architektúry. Skús `da Vinci` a po obnovení stránky `Jan Letzel`. Platia obe odpovede.

| Leonardo da Vinci · Bežná · 200 m | Jan Letzel · Mýtická · 2 200 m |
| :---: | :---: |
| [![Pri návnade v hĺbke 200 m pláva klaun očkatý.](docs/screenshots/davinci.jpg)](docs/screenshots/davinci.jpg) | [![Jan Letzel poslal návnadu do hĺbky 2 200 m.](docs/screenshots/mythic.jpg)](docs/screenshots/mythic.jpg) |

## Ako prispieť

**Neuznala ti hra správnu odpoveď?** [Nahlás chybu](https://github.com/Anteikul/tideline/issues/new) a pridaj znenie otázky, jazyk hry a presný text odpovede. Pri iných chybách opíš, ako ich zopakovať a čo sa malo stať.

Ak chceš niečo opraviť, pridať otázku alebo vylepšiť preklad, [vytvor si fork](https://github.com/Anteikul/tideline/fork) a z vetvy `main` vytvor novú vetvu.

1. Otázky a vzácnosť odpovedí upravíš v [bank.mjs](bank.mjs), preklady odpovedí v [answers.mjs](answers.mjs) a texty rozhrania aj preklady otázok v [locales.mjs](public/locales.mjs).
2. S Node.js 22 alebo novším spusti `node server.mjs` a vyskúšaj zmenu na [localhost:3187](http://127.0.0.1:3187).
3. Ak sa zmena týka aj offline hry, spusti `node build-offline.mjs` a prilož aktualizovaný súbor `Tideline.html`. Potom spusti `node build-offline.mjs --check` a `node --test tests/*.test.mjs`.
4. Nahraj vetvu na GitHub a [otvor pull request](https://github.com/Anteikul/tideline/compare) do `main`. Stručne opíš zmenu a spôsob overenia. Pri vizuálnych úpravách pomôže snímka obrazovky.
