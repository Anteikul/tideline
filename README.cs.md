# Tideline česky

V každé z pěti zón najdi dvě různé odpovědi. Za každou dostaneš podle obtížnosti 10, 15 nebo 25 bodů. Za dvojici bez nápovědy získáš 10 bodů navíc. V režimu **Free Dive** si můžeš prohlédnout oceán bez otázek.

## Čas na odpovědi

Ve výchozím nastavení máš na každou zónu **15 sekund**. V **Settings → Zone timer** si můžeš zvolit **15, 30 nebo 60 sekund**, případně odpočet vypnout pomocí **Off**. Nastavení se použije od dalšího ponoru v otevřené kartě.

Čas se spustí se zobrazením otázky po ponoru. Při posledních 10 sekundách proužek zežloutne, při 5 sekundách zrůžoví. V menu i na pozadí odpočet běží dál. Jakmile najdeš dvojici, zastaví se. Když čas vyprší, získané body ti zůstanou. Přes **Go deeper** pokračuj do další zóny, po páté zóně zvol **Finish dive**. Ve **Free Dive** se čas neměří.

## Hraní bez instalace

1. [Stáhni ZIP z GitHubu](https://github.com/Anteikul/tideline/archive/refs/heads/main.zip) a rozbal ho.
2. Ve složce `tideline-main` otevři dvojklikem **Tideline.html** v prohlížeči.
3. Klikni na **Start diving**. První otázka je na známé architekty. Zadej třeba `Leonardo da Vinci`, potvrď Enterem a pak zkus `Gaudí`.

Stačí si nechat samotný soubor `Tideline.html`. Funguje i bez internetu. Odpovědi a skóre zůstávají v otevřené kartě. Obnovením nebo zavřením stránky se hra vymaže.

Rozhraní je anglicky, u řady otázek fungují i české odpovědi. Hra ignoruje mezery, diakritiku i velikost písmen. Za dva různé zápisy stejného jména dostaneš body jen jednou. Pokud hra nabídne opravu překlepu, musíš ji potvrdit.

## Instalace přes Docker Compose

Pokud chceš hru provozovat jako web, použij Docker s Compose v2. V této verzi odpovědi a skóre vyhodnocuje server. V rozbalené složce se souborem `compose.yaml` otevři terminál a spusť tento příkaz.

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

V souboru [bank.mjs](bank.mjs) odděluj různé zápisy stejné odpovědi lomítkem a samostatné odpovědi znakem `|`. Změny v offline verzi se projeví po spuštění `node build-offline.mjs` ve složce projektu s Node.js 22 nebo novějším. Výsledek ověříš příkazem `node build-offline.mjs --check`. U verze v Dockeru zopakuj `docker compose up --build --wait`.

Podrobnosti o bodování, testech, aktualizacích a volitelném rozhraní pro budoucí ověřování najdeš v [anglickém návodu](README.md).
