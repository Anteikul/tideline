<h1 align="center"><img src="public/fish.svg" width="32" height="32" alt=""> Tideline</h1>

<p align="center">
  <strong>Frontend pro vědomostní hru s vlastním backendem.</strong><br>
  Ty určuješ otázky, uznávané odpovědi a jejich vzácnost. Tideline se postará o celý ponor.<br>
  Nezávislá hra inspirovaná hrou <a href="https://krillion.io/">Krillion</a>.
</p>

<p align="center">
  <a href="#vlastní-backend"><strong>Vlastní backend</strong></a> &nbsp;·&nbsp;
  <a href="#ukázka-bez-instalace">Vyzkoušet offline</a> &nbsp;·&nbsp;
  <a href="#docker-compose">Docker Compose</a> &nbsp;·&nbsp;
  <a href="#proč">Proč?</a> &nbsp;·&nbsp;
  <a href="LICENSE.md">Licence</a>
</p>

<p align="center">
  <a href="README.md" title="English">🇬🇧</a> &nbsp; <a href="README.cs.md" title="Čeština">🇨🇿</a> &nbsp; <a href="README.sk.md" title="Slovenčina">🇸🇰</a> &nbsp; <a href="README.de.md" title="Deutsch">🇩🇪</a> &nbsp; <a href="README.pl.md" title="Polski">🇵🇱</a>
</p>

![Tideline za denního světla. Rybářská loď na hladině, atlas a tlačítko pro zahájení ponoru.](docs/screenshots/surface.jpg)

## Vlastní backend

Pro vlastní hru ti stačí **frontend ze složky [public/](public/)**. Obsahuje herní obrazovku, animace, zvuky a atlas. Backend si napíšeš sám. Vybírá otázky, hlídá čas, vyhodnocuje odpovědi a počítá hloubku.

**Hledáš příklad?** [tideline-backend](https://github.com/Anteikul/tideline-backend) je malý backend v Pythonu bez balíčků k instalaci. Jedním příkazem ho spustíš i s hrou a vlastní otázky přidáš v jediném souboru.

Na svém webu zpřístupni obsah `public/` v kořeni a na stejné doméně obsluž dvě volání API.

| Požadavek | Co udělá tvůj backend |
| --- | --- |
| `POST /api/start` | Založí ponor a vrátí první stav hry. Čas ještě neběží. |
| `POST /api/play` | Podle akce `ready`, `answer` nebo `next` otevře otázku, vyhodnotí odpověď nebo posune hru dál. Vrátí aktuální stav. |

**Vlastní server bez úprav hry** připojíš přes `TIDELINE_BACKEND_URL` v souboru `.env`. Nastav třeba `TIDELINE_BACKEND_URL=http://quiz:8080/api` a spusť `docker compose up --build --wait`. Adresa musí být dostupná z kontejneru. Prázdná hodnota zapne ukázkový backend v Node.js. Pro samostatný frontend můžeš nastavit `tideline-api` v [index.html](public/index.html). Formát zpráv včetně `locale` a příklad odpovědi najdeš v [návodu k API](docs/backend.md). Pro jiné rozhraní uprav [backend.mjs](public/backend.mjs).

Přibalený [ukázkový server](server.mjs) a **Tideline.html** slouží k vyzkoušení hry. Pro vlastní backend je nepotřebuješ.

## Ukázka bez instalace

1. [Stáhni ZIP](https://github.com/Anteikul/tideline/archive/refs/heads/main.zip) a rozbal ho.
2. Otevři v prohlížeči **Tideline.html**. Stačí si nechat tenhle jeden soubor.
3. Vlaječkou vpravo nahoře vyber jazyk. Stiskni <kbd>Enter</kbd> pro zahájení ponoru. Napiš odpověď a znovu stiskni <kbd>Enter</kbd>.

Ukázka funguje bez internetu a odpovědi zůstávají na tvém zařízení. Obě ukázkové verze fungují bez účtu, AI, API klíčů a databáze. Tideline se řídí jazykem prohlížeče a pamatuje si tvou volbu. Všech pět jazyků sdílí databázi odpovědí. Za `Praha`, `Prague`, `Prag` i `Praga` získáš stejnou hloubku.

## Jak se hraje ukázka

Při každém ponoru dostaneš pět různých témat. Na každou otázku stačí jedna správná odpověď. Návnada při sestupu míjí barevné čáry. Šipka vpravo ukazuje, ve které z pěti zón se nacházíš. Políčka nahoře se zbarví podle vzácnosti odpovědí.

| Jedna odpověď za 15 sekund | Návnada míjí hranice vzácnosti |
| :---: | :---: |
| [![Otázka na architekta s vyplněnou odpovědí Leonardo da Vinci.](docs/screenshots/architects.jpg)](docs/screenshots/architects.jpg) | [![Sestup návnady kolem barevných čar a ukazatele zón.](docs/screenshots/descent.jpg)](docs/screenshots/descent.jpg) |

**Enter** odešle odpověď. Při nahození nebo sestupu dokončí animaci, na vyhodnocení tě posune dál. Prázdnou otázku jím nepřeskočíš.

Chybnou odpověď můžeš přepsat, dokud běží čas. Ten se nezastaví ani v menu. Po každé otázce na dvě sekundy uvidíš výsledek. Když nestihneš odpovědět, ukáže se **Čas vypršel** a **+0 m**. Návnada zůstane na místě. Na další otázku máš opět celých 15 sekund. Po páté uvidíš přehled ponoru.

| Čas vypršel · pořád 2 200 m | Atlas · 5 z 10 objevených tvorů |
| :---: | :---: |
| [![Čas u druhé otázky vypršel. Návnada zůstává v hloubce 2 200 m.](docs/screenshots/timeout.jpg)](docs/screenshots/timeout.jpg) | [![Pět objevených tvorů a pět siluet s hloubkou potřebnou k odemčení.](docs/screenshots/guide.jpg)](docs/screenshots/guide.jpg) |

Tvora v atlasu odemkneš, když se díky odpovědím dostaneš do jeho hloubky. V částech **Tour hlubin** a **Zóny oceánu** si můžeš moře prohlédnout bez změny sbírky. Pokud máš povolené místní úložiště, prohlížeč si pamatuje nejhlubší ponor. Obnovením stránky se smaže rozehraná hra a deník.

Barva vlajky určuje i barvu rámečku otázky, tlačítka pro odeslání a čárky u hloubkoměru. Ikonou reproduktoru vypneš všechny zvuky. V nastavení **Omezit pohyb** můžeš vypnout animaci sestupu.

## Vlastní otázky v ukázce

Udělej si fork repozitáře a otevři [bank.mjs](bank.mjs). Každé téma má vlastní ID, otázku a šest řádků odpovědí. **Vzácnost určuje řádek.** Když třeba přesuneš Evu Jiřičnou ze třetího řádku na pátý, získáš za ni 1 600 metrů místo 700.

| Řádek | Vzácnost | Příklad | Sestup |
| ---: | --- | --- | ---: |
| 1 | Běžná | Leonardo da Vinci | 200 m |
| 2 | Neobvyklá | Jan Kaplický | 400 m |
| 3 | Vzácná | Eva Jiřičná | 700 m |
| 4 | Epická | Josef Zítek | 1 100 m |
| 5 | Legendární | Dušan Jurkovič | 1 600 m |
| 6 | Mýtická | Jan Letzel | 2 200 m |

Různé odpovědi odděluj znakem `|`, varianty stejné odpovědi lomítkem. Zápis `Leonardo da Vinci/da Vinci|Zaha Hadid/Hadid` tak definuje dva architekty. Hra zobrazí první zápis každého jména. Při hledání ignoruje velikost písmen, mezery, interpunkci a diakritiku. Od pěti písmen odpustí jeden překlep, od dvanácti dva. Nech ve hře alespoň pět témat a v každém řádku aspoň jednu odpověď.

Překlady otázek a textů jsou v [locales.mjs](public/locales.mjs). Přeložené odpovědi a jejich další varianty patří do [answers.mjs](answers.mjs). Klíčem je ID tématu a původní název odpovědi.

Po úpravách si vytvoř nový soubor **Tideline.html**. Ve složce projektu s Node.js 22 nebo novějším spusť sestavení a testy.

```sh
node build-offline.mjs
node build-offline.mjs --check
node --test tests/*.test.mjs
```

Kamarádům stačí poslat samotný **Tideline.html**. Pokud hru provozuješ na serveru, restartuj proces Node.js nebo znovu sestav kontejner.

## Docker Compose

Ukázkový backend i frontend můžeš spustit společně. Použij Docker s Compose v2 nebo Docker Desktop. Pokud už máš rozbalený ZIP, stačí ve složce projektu spustit poslední příkaz.

```sh
git clone https://github.com/Anteikul/tideline.git
cd tideline
docker compose up --build --wait
```

Na stejném počítači otevři [http://127.0.0.1:3187](http://127.0.0.1:3187). Server ověřuje odpovědi, čas i hloubku.

<details>
<summary><strong>Správa serveru a vlastní doména</strong></summary>

| Úkol | Příkaz |
| --- | --- |
| Stav služby | `curl -fsS http://127.0.0.1:3187/healthz` |
| Poslední události | `docker compose logs --tail=80 tideline` |
| Zastavení | `docker compose down` |
| Aktualizace z Gitu | `git pull --ff-only && docker compose up --build --wait` |
| Změna portu | `TIDELINE_PORT=4187 docker compose up --build --wait` |

Při restartu se rozehrané hry smažou. Pro trvalou změnu portu zkopíruj [.env.example](.env.example) do `.env` a změň `TIDELINE_PORT`.

Ve výchozím nastavení je hra dostupná jen na serveru. Pro vlastní doménu použij reverzní proxy nebo Cloudflare Tunnel na stejném hostiteli s cílem `http://127.0.0.1:3187`. U samostatného kontejneru proxy použij sdílenou síť a adresu `http://tideline:3187`.

</details>

<details>
<summary><strong>Instalace na vzdálený Linux přes SSH</strong></summary>

Z místní složky projektu spusť [install.sh](install.sh). Doplň vlastní účet, adresu serveru a port SSH. Účet musí mít přístup k Dockeru a právo vytvořit adresář `/opt/tideline`.

```sh
bash install.sh user@example.org 22
```

Skript stávající instalaci nepřepíše. DNS, certifikáty a firewall nechá beze změny. Pro aktualizaci zkopíruj nové soubory do stejného adresáře, zachovej místní `.env` a spusť `docker compose up --build --wait`.

</details>

<details>
<summary><strong>Spuštění bez Dockeru</strong></summary>

Stačí Node.js 22 nebo novější. Žádné balíčky se neinstalují.

```sh
node --test tests/*.test.mjs
node server.mjs
```

Hru otevřeš na [http://127.0.0.1:3187](http://127.0.0.1:3187). Chování serveru a volitelné ověřování odpovědí popisuje [anglický návod](README.md).

</details>

## Licence

Podle [nekomerční licence Tideline](LICENSE.md) můžeš hru přejmenovat, libovolně změnit kód, připojit vlastní backend, hru provozovat i sdílet. Při šíření zachovej původní údaj o autorství a stejnou licenci.

**Originál i každá upravená verze musí zůstat zdarma.** Můžeš přidat nenápadné tlačítko **Podpořit**. Dobrovolné dary jsou tvoje a můžeš je utratit za cokoli, klidně i pro sebe. Kdo nepřispěje, musí mít úplně stejný zážitek ze hry. Placený přístup, výhody za peníze, umělá omezení motivující k platbě a výdělky z reklam jsou zakázané. Obsah můžeš odemykat hraním, nikdy placením.

## Proč?

Tideline vznikl poté, co [Krillion](https://krillion.io/) neuznal Leonarda da Vinciho jako architekta. S Tideline si může každý vytvořit vlastní bezplatný kvíz a sám určit, které odpovědi platí.

Proto se první otázka v ukázce týká architektury. Zkus `da Vinci` a při dalším načtení `Jan Letzel`. Obě odpovědi platí. Jak hluboko tě každá z nich dostane, si ve vlastní verzi určíš sám.

| Leonardo da Vinci · Běžná · 200 m | Jan Letzel · Mýtická · 2 200 m |
| :---: | :---: |
| [![Hra uznala da Vinciho. Vedle návnady v hloubce 200 m plave klaun.](docs/screenshots/davinci.jpg)](docs/screenshots/davinci.jpg) | [![Jan Letzel poslal návnadu do zóny Půlnoc v hloubce 2 200 m.](docs/screenshots/mythic.jpg)](docs/screenshots/mythic.jpg) |

## Jak přispět

**Neuznala ti hra správnou odpověď?** [Nahlas chybu](https://github.com/Anteikul/tideline/issues/new) a přidej znění otázky, jazyk hry a přesný text odpovědi. U ostatních chyb popiš, jak je zopakovat a co se mělo stát.

Pokud chceš něco opravit, přidat otázku nebo vylepšit překlad, [vytvoř si fork](https://github.com/Anteikul/tideline/fork) a z větve `main` založ novou větev.

1. Otázky a vzácnost odpovědí upravíš v [bank.mjs](bank.mjs), překlady odpovědí v [answers.mjs](answers.mjs) a texty rozhraní i překlady otázek v [locales.mjs](public/locales.mjs).
2. S Node.js 22 nebo novějším spusť `node server.mjs` a vyzkoušej změnu na [localhost:3187](http://127.0.0.1:3187).
3. Pokud se změna týká i offline hry, spusť `node build-offline.mjs` a přilož aktualizovaný soubor `Tideline.html`. Pak spusť `node build-offline.mjs --check` a `node --test tests/*.test.mjs`.
4. Nahraj větev na GitHub a [otevři pull request](https://github.com/Anteikul/tideline/compare) do `main`. Stručně popiš změnu a způsob ověření. U vizuálních úprav pomůže snímek obrazovky.
