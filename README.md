# Tideline

Cast a line from a fishing boat and see how deep you can go in five questions. Each correct answer lowers the lure. Unusual answers take you deeper. Collect ten sea creatures along the way.

[Český návod](README.cs.md) · [Self-host with Docker](#start-with-docker-compose)

## How to play

You have **15 seconds** per question. The clock starts when the question opens and keeps running in menus. Enter one answer. A wrong guess lets you try again until time runs out. If time runs out, the lure stays at its current depth. The game briefly marks the missed question and automatically opens the next question or the final results.

During a descent, the colored lines pass the lure at distances set by the answer bank. The arrow on the right tracks the lure through five zones. Each square at the top takes the color of the answer or shows a cross for a timeout. Once the lure settles, the game shows the rarity, accepted answer and metres gained for two seconds. The next question then opens automatically with a full 15 seconds.

The sound control mutes the cast, splash, reel, bubbles, clock and answer effects together. The browser generates them locally using Web Audio.

| Rarity | Descent |
| --- | ---: |
| Common | 200 m |
| Uncommon | 400 m |
| Rare | 700 m |
| Epic | 1,100 m |
| Legendary | 1,600 m |
| Mythic | 2,200 m |

**Field guide** shows silhouettes with the depth required for each species. Only answers in the game unlock species. Free Dive and Ocean Zones let you explore without changing your collection. The browser remembers your deepest catch when local storage is available. The logbook and current game reset on reload.

## Play offline

1. [Download Tideline as a ZIP](https://github.com/Anteikul/tideline/archive/refs/heads/main.zip) and extract it.
2. Double-click **Tideline.html** in the extracted folder to open it in your browser.
3. Choose **Start diving**, type `Leonardo da Vinci` and press Enter. Try a less familiar architect on a new run to go deeper.

You can keep just the HTML file. It includes the artwork, answer bank and game logic. Your answers stay on your device. The interface is in English and many answers also work in Czech.

Both editions work without an account, AI, API keys or a database. Choose the server edition below to host a site with server-side depth and timer checks.

## Start with Docker Compose

Install Docker Engine with Compose v2 or Docker Desktop. Run these commands in a terminal. If you already extracted the ZIP, open its folder in a terminal and run only the last command.

```sh
git clone https://github.com/Anteikul/tideline.git
cd tideline
docker compose up --build --wait
```

Open [http://127.0.0.1:3187](http://127.0.0.1:3187) on the Docker host. The first build pulls Node 24 Alpine and runs the tests. If the build cannot finish, check the test output. If a running service is unhealthy, use `docker compose logs --tail=80 tideline`.

| Task | Command |
| --- | --- |
| Check health | `curl -fsS http://127.0.0.1:3187/healthz` |
| Stop | `docker compose down` |
| Update a Git checkout | `git pull --ff-only && docker compose up --build --wait` |
| Use a different port | `TIDELINE_PORT=4187 docker compose up --build --wait` |

For persistent port settings copy `.env.example` to `.env` and edit the copy. The default binding is loopback. A reverse proxy on the same host can terminate HTTPS and forward to `http://127.0.0.1:3187`. In a separate proxy container, loopback points to the proxy itself. Use a shared Docker network and `http://tideline:3187` instead. For a public installation apply request limits at the proxy. The game has no admin login or user accounts.

## Install on a remote Linux host

From a local copy with Bash, tar and SSH, run the following command using your own server name and SSH port. The account needs Docker access and permission to create `/opt/tideline`.

```sh
bash install.sh user@example.org 22
```

The installer copies the project, builds it and checks container health. It stops before overwriting an existing installation. It leaves DNS, TLS and firewall rules unchanged. To test from your laptop without opening a new server port, use `ssh -L 3187:127.0.0.1:3187 -N user@example.org` and visit the localhost URL above.

For an installation made by the script, update from a new download by copying the project files to the same directory, keeping any local `.env`, and running `docker compose up --build --wait` there. For Git-based updates, clone the repository directly on the host instead.

## Run without Docker

Use Node.js 22 or newer. There are no packages to install.

```sh
node --test tests/*.test.mjs
node server.mjs
```

The server listens on `127.0.0.1:3187`. Override `HOST` or `PORT` in the process environment if needed. The Compose variables configure the Docker host binding only.

## Play and customize

The first dive after loading starts with architects. Try `Leonardo da Vinci` for 200 m or `Jan Letzel` for 2,200 m. Later dives shuffle all categories. Each match has five distinct topics.

Edit [bank.mjs](bank.mjs) to add accepted answers. Each topic contains a stable ID, a prompt and six nonempty lines from Common to Mythic. Use `|` between answers and `/` between spellings of the same answer. The first spelling is displayed. The index removes accents, case distinctions, spaces and punctuation. Keep at least five topics and provide an answer in every tier for each topic.

After changing the answer bank, game logic or web assets, run `node build-offline.mjs` in the repository root to regenerate `Tideline.html`. Run `node build-offline.mjs --check` to verify the file and test a round. For Docker, rebuild with `docker compose up --build --wait`.

## Server sessions

The server checks rarity, depth and the arrival time of each submitted answer. Send `/api/start` to create a dive, then send the `ready` action to `/api/play` after the cast. The server reveals the prompt and starts a fixed 15-second clock. One accepted answer locks the question. Use `next` after the catch reveal or timeout, then `ready` to open the following question. Each anonymous game expires after 30 minutes without a successful move. All game state is in memory and restarts clear it. This version is designed for one server process. The safety limit of 600 request units per source address per minute is shared by clients behind the same reverse proxy. Starting a game costs ten units. All other API calls cost one.

## Optional future reviewer

`makeServer({reviewer})` accepts an asynchronous function receiving `{category, text, signal}`. There is no reviewer configured or imported in the shipped server. A future adapter can map an unknown input to a catalog entry. A match in the current category counts as an answer. The server alone assigns its rarity and depth. Errors and timeouts fall back to an unknown answer. Review data-handling notices before adding an external provider.

See [tests/game.test.mjs](tests/game.test.mjs) for an offline example. No external service receives guesses in the default configuration.
