# Tideline česky

Loď nahodí návnadu. Na každou z pěti otázek stačí **jedna správná odpověď**. Čím vzácnější odpověď zvolíš, tím hlouběji se návnada ponoří.

## Jak hrát

Na odpověď máš **15 sekund** od zobrazení otázky. V menu čas běží dál. Když se spleteš, můžeš odpověď do vypršení času opravit. Když čas vyprší, návnada zůstane na místě. Hra krátce označí nezodpovězenou otázku a sama přejde na další. Po páté otázce se zobrazí výsledky.

Při sestupu míjí návnada barevné čáry. Jejich rozestupy odpovídají metrům v tabulce. Šipka vpravo ukazuje, ve které z pěti zón se návnada nachází. Políčka nahoře se zbarví podle vzácnosti odpovědi. Křížek znamená, že vypršel čas. Jakmile se návnada zastaví, na dvě sekundy se ukáže vzácnost odpovědi, její znění a počet získaných metrů. Pak se automaticky otevře další otázka s plnými 15 sekundami.

Zvuky nahození, šplouchnutí, navijáku, bublinek, odpočtu i odpovědí vytváří prohlížeč. Všechny můžeš vypnout ikonou reproduktoru.

| Vzácnost | Sestup |
| --- | ---: |
| Common | 200 m |
| Uncommon | 400 m |
| Rare | 700 m |
| Epic | 1 100 m |
| Legendary | 1 600 m |
| Mythic | 2 200 m |

V **Field Guide** najdeš deset tvorů. U každé siluety vidíš, do jaké hloubky se musíš dostat. Prohlížeč si při povoleném místním úložišti pamatuje nejhlubší dosažený ponor. Prohlídky přes **Free Dive** a **Ocean Zones** sbírku nemění.

## Hraní bez instalace

1. [Stáhni ZIP z GitHubu](https://github.com/Anteikul/tideline/archive/refs/heads/main.zip) a rozbal ho.
2. Ve složce `tideline-main` otevři dvojklikem **Tideline.html** v prohlížeči.
3. Klikni na **Start diving**. První otázka je na známé architekty. Zkus třeba `Leonardo da Vinci` pro 200 m nebo `Jan Letzel` pro 2 200 m a potvrď Enterem.

Stačí si nechat samotný soubor `Tideline.html`. Funguje i bez internetu. Odpovědi zůstanou v zařízení. Obnovením stránky se smaže rozehraná hra a deník.

Rozhraní je anglicky, u řady otázek fungují i české odpovědi. Hra ignoruje mezery, diakritiku i velikost písmen.

## Instalace přes Docker Compose

Pokud chceš hru provozovat jako web, použij Docker s Compose v2. V této verzi odpovědi, čas i hloubku vyhodnocuje server. V rozbalené složce se souborem `compose.yaml` otevři terminál a spusť tento příkaz.

```sh
docker compose up --build --wait
```

Na stejném počítači otevři [http://127.0.0.1:3187](http://127.0.0.1:3187). Hra používá lokální seznam odpovědí. Nepotřebuješ účet ani klíč k AI. Na počítači s Node.js 22 nebo novějším můžeš místo Dockeru použít `node server.mjs`.

## Instalace na vzdálený server

Z rozbalené složky můžeš přes SSH spustit `bash install.sh user@example.org 22`. Doplň své uživatelské jméno, adresu serveru a port SSH. Účet musí mít přístup k Dockeru a právo vytvořit složku `/opt/tideline`. Skript stávající instalaci nepřepíše.

Služba poslouchá jen na serveru. Pro připojení domény nastav reverzní proxy nebo Cloudflare Tunnel na stejném hostiteli s cílem `http://127.0.0.1:3187`. U samostatného kontejneru proxy použij sdílenou síť a adresu `http://tideline:3187`. Skript nemění DNS, firewall ani certifikáty.

## Správa serveru

- Stav ověříš příkazem `curl -fsS http://127.0.0.1:3187/healthz`.
- Výpis posledních událostí zobrazíš přes `docker compose logs --tail=80 tideline`.
- Hru zastavíš přes `docker compose down`. Restart zruší rozehrané hry.
- Pro trvalou změnu portu zkopíruj `.env.example` do `.env` a změň `TIDELINE_PORT`.

## Vlastní odpovědi

V souboru [bank.mjs](bank.mjs) má každá otázka šest řádků odpovědí seřazených od Common po Mythic. Vzácnost určuje zařazení do řádku. Odděluj různé zápisy stejné odpovědi lomítkem a samostatné odpovědi znakem `|`. Změny v offline verzi se projeví po spuštění `node build-offline.mjs` ve složce projektu s Node.js 22 nebo novějším. Výsledek ověříš příkazem `node build-offline.mjs --check`. U verze v Dockeru zopakuj `docker compose up --build --wait`.

Podrobnosti o pravidlech, testech, aktualizacích a volitelném rozhraní pro budoucí ověřování najdeš v [anglickém návodu](README.md).
