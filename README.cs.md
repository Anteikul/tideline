<h1 align="center"><img src="public/fish.svg" width="32" height="32" alt=""> Tideline</h1>

<p align="center">
  <strong>Pět otázek. Na každou 15 sekund. Kam až dostaneš návnadu?</strong><br>
  Vědomostní hra zdarma. Čím vzácnější odpověď, tím hlubší ponor.
</p>

<p align="center">
  <a href="https://github.com/Anteikul/tideline/archive/refs/heads/main.zip"><strong>Stáhnout hru (ZIP)</strong></a> &nbsp;·&nbsp;
  <a href="#vlastní-otázky">Vlastní otázky</a> &nbsp;·&nbsp;
  <a href="#docker-compose">Docker Compose</a> &nbsp;·&nbsp;
  <a href="README.md">English</a>
</p>

![Tideline za denního světla. Rybářská loď na hladině, atlas a tlačítko Start diving.](docs/screenshots/surface.jpg)

## Jo, da Vinci se počítá

> Nasral jsem se, že mi to nevzalo da Vinciho jako architekta, a proto jsem udělal stejný vizuál pro lidi, aby si mohli udělat svůj vlastní [Krillion](https://krillion.io/), kterej je lepší a kde po nich nikdo nechce prachy za vědomostní hru.

První otázka po načtení Tideline zní **„Jmenuj známého architekta.“** Takhle v Tideline dopadnou dvě různé odpovědi na stejnou otázku.

| Leonardo da Vinci · Common · 200 m | Jan Letzel · Mythic · 2 200 m |
| :---: | :---: |
| [![Hra uznala da Vinciho. Vedle návnady v hloubce 200 m plave klaun.](docs/screenshots/davinci.jpg)](docs/screenshots/davinci.jpg) | [![Jan Letzel poslal návnadu do zóny Midnight v hloubce 2 200 m.](docs/screenshots/mythic.jpg)](docs/screenshots/mythic.jpg) |

## Hraní bez instalace

1. [Stáhni ZIP](https://github.com/Anteikul/tideline/archive/refs/heads/main.zip) a rozbal ho.
2. Otevři v prohlížeči **Tideline.html**. Stačí si nechat tenhle jeden soubor.
3. Klikni na **Start diving**, napiš `da Vinci` a stiskni <kbd>Enter</kbd>.

Hra funguje i bez internetu. V offline verzi zůstávají odpovědi na tvém zařízení. Ani k provozu vlastního serveru nepotřebuješ účet ve hře, AI, API klíč nebo databázi. Rozhraní je anglicky, spoustu odpovědí můžeš napsat česky.

## Jak hrát

Při každém ponoru dostaneš pět různých témat. Na každou otázku stačí jedna správná odpověď. Návnada při sestupu míjí barevné čáry. Šipka vpravo ukazuje, ve které z pěti zón se nacházíš. Políčka nahoře se zbarví podle vzácnosti odpovědí.

| Jedna odpověď za 15 sekund | Návnada míjí hranice vzácnosti |
| :---: | :---: |
| [![Otázka na architekta s vyplněnou odpovědí Leonardo da Vinci.](docs/screenshots/architects.jpg)](docs/screenshots/architects.jpg) | [![Sestup návnady kolem barevných čar a ukazatele zón.](docs/screenshots/descent.jpg)](docs/screenshots/descent.jpg) |

**Enter** odešle odpověď. Při nahození nebo sestupu dokončí animaci, na vyhodnocení tě posune dál. Prázdnou otázku jím nepřeskočíš.

Chybnou odpověď můžeš přepsat, dokud běží čas. Ten se nezastaví ani v menu. Po každé otázce na dvě sekundy uvidíš výsledek. Když nestihneš odpovědět, ukáže se **Time’s up** a **+0 m**. Návnada zůstane na místě. Na další otázku máš opět celých 15 sekund. Po páté uvidíš přehled ponoru.

| Čas vypršel · pořád 2 200 m | Field Guide · 5 z 10 objevených tvorů |
| :---: | :---: |
| [![Čas u druhé otázky vypršel. Návnada zůstává v hloubce 2 200 m.](docs/screenshots/timeout.jpg)](docs/screenshots/timeout.jpg) | [![Pět objevených tvorů a pět siluet s hloubkou potřebnou k odemčení.](docs/screenshots/guide.jpg)](docs/screenshots/guide.jpg) |

Tvora v atlasu odemkneš, když se díky odpovědím dostaneš do jeho hloubky. V **Free Dive** a **Ocean Zones** si můžeš moře prohlédnout bez změny sbírky. Pokud máš povolené místní úložiště, prohlížeč si pamatuje nejhlubší ponor. Obnovením stránky se smaže rozehraná hra a deník.

Barva vlajky určuje i barvu rámečku otázky, tlačítka pro odeslání a čárky u hloubkoměru. Ikonou reproduktoru vypneš všechny zvuky. V nastavení **Reduce motion** můžeš vypnout animaci sestupu.

## Vlastní otázky

Udělej si fork repozitáře a otevři [bank.mjs](bank.mjs). Každé téma má vlastní ID, otázku a šest řádků odpovědí. **Vzácnost určuje řádek.** Když třeba přesuneš Evu Jiřičnou ze třetího řádku na pátý, získáš za ni 1 600 metrů místo 700.

| Řádek | Vzácnost | Příklad | Sestup |
| ---: | --- | --- | ---: |
| 1 | Common | Leonardo da Vinci | 200 m |
| 2 | Uncommon | Jan Kaplický | 400 m |
| 3 | Rare | Eva Jiřičná | 700 m |
| 4 | Epic | Josef Zítek | 1 100 m |
| 5 | Legendary | Dušan Jurkovič | 1 600 m |
| 6 | Mythic | Jan Letzel | 2 200 m |

Různé odpovědi odděluj znakem `|`, varianty stejné odpovědi lomítkem. Zápis `Leonardo da Vinci/da Vinci|Zaha Hadid/Hadid` tak definuje dva architekty. Hra zobrazí první zápis každého jména. Při hledání ignoruje velikost písmen, mezery, interpunkci a diakritiku. Nech ve hře alespoň pět témat a v každém řádku aspoň jednu odpověď.

Po úpravách si vytvoř nový soubor **Tideline.html**. Ve složce projektu s Node.js 22 nebo novějším spusť sestavení a testy.

```sh
node build-offline.mjs
node build-offline.mjs --check
node --test tests/*.test.mjs
```

Kamarádům stačí poslat samotný **Tideline.html**. Pokud hru provozuješ na serveru, restartuj proces Node.js nebo znovu sestav kontejner.

## Docker Compose

Použij Docker s Compose v2 nebo Docker Desktop. Pokud už máš rozbalený ZIP, stačí ve složce projektu spustit poslední příkaz.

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
