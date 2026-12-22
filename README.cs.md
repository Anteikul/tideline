# Tideline česky

V každé z pěti zón najdi dvě různé odpovědi. Za každou dostaneš podle obtížnosti 10, 15 nebo 25 bodů. Za dvojici bez nápovědy získáš 10 bodů navíc. V režimu **Free Dive** si můžeš prohlédnout oceán bez otázek.

První otázka po načtení stránky se týká architektů. Vyzkoušej třeba **Leonardo da Vinci** a **Gaudí**. Hra ignoruje mezery, diakritiku i velikost písmen. Za dva různé zápisy stejného jména dostaneš body jen jednou. Hra u nejasného překlepu nabídne opravu, kterou musíš potvrdit.

## Instalace

Potřebuješ Docker s Compose v2. [Stáhni ZIP](https://github.com/Anteikul/tideline/archive/refs/heads/main.zip), rozbal ho a ve složce se souborem `compose.yaml` spusť následující příkaz.

```sh
docker compose up --build --wait
```

Na stejném počítači otevři [http://127.0.0.1:3187](http://127.0.0.1:3187). Hra používá lokální seznam odpovědí. Nepotřebuješ účet ani klíč k AI. Na počítači s Node.js 22 nebo novějším můžeš místo Dockeru použít `node server.mjs`.

## Vlastní server

Z rozbalené složky můžeš přes SSH spustit `bash install.sh uživatel@server 22`. Nahraď adresu a port skutečnými hodnotami. Účet musí mít přístup k Dockeru a právo vytvořit složku `/opt/tideline`. Skript stávající instalaci nepřepíše.

Služba poslouchá jen na serveru. Pro připojení domény nastav reverzní proxy nebo Cloudflare Tunnel na stejném hostiteli s cílem `http://127.0.0.1:3187`. U samostatného kontejneru proxy použij sdílenou síť a adresu `http://tideline:3187`. Skript nemění DNS, firewall ani certifikáty.

## Správa

- Stav ověříš příkazem `curl -fsS http://127.0.0.1:3187/healthz`.
- Výpis posledních událostí zobrazíš přes `docker compose logs --tail=80 tideline`.
- Hru zastavíš přes `docker compose down`. Restart zruší rozehrané hry.
- Další varianty odpovědí přidej do [bank.mjs](bank.mjs) za lomítko. Nové odpovědi odděluj znakem `|`. Pak zopakuj příkaz pro instalaci přes Compose.
- Pro trvalou změnu portu zkopíruj `.env.example` do `.env` a změň `TIDELINE_PORT`.

Podrobnosti o bodování, testech, aktualizacích a volitelném rozhraní pro budoucí ověřování najdeš v [anglickém návodu](README.md).
