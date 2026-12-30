# Tideline

A word game in a pixel-art ocean. Find two different answers in each of five zones. Discover a pair without using a hint to earn an extra 10 points. **Free Dive** lets you explore the sea creatures without answering questions.

[Český návod](README.cs.md) · [Self-host with Docker](#start-with-docker-compose)

## Zone timer

Each zone gives you **15 seconds** by default. In **Settings → Zone timer**, choose **15s**, **30s**, **60s** or **Off**. Changes apply to the next dive in the current tab.

The question appears after the descent, when the clock starts. At 10 seconds the bar turns gold, then pink at 5. Menus and background tabs do not pause a running clock. Finish a pair to stop it. When time runs out, keep the points you earned and select **Go deeper** or **Finish dive**. Free Dive has no timer.

## Play offline

1. [Download Tideline as a ZIP](https://github.com/Anteikul/tideline/archive/refs/heads/main.zip) and extract it.
2. Double-click **Tideline.html** in the extracted folder to open it in your browser.
3. Choose **Start diving**, type `Leonardo da Vinci` and press Enter. Try `Gaudí` for the second answer.

You can keep just the HTML file. It includes the artwork, answer bank and game logic. Your guesses and score stay in the tab. Reloading or closing it clears the game. The interface is in English and many answers also work in Czech.

Both editions work without an account, AI, API keys or a database. Choose the server edition below to host a site with server-side scoring.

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

The first game after loading the page starts with architects. Try `Leonardo da Vinci`, then `Gaudí`. Additional dives shuffle all categories. Each match has five distinct topics. Each answer gives 10, 15 or 25 points according to its hand-assigned tier. The answer bank sets the value of each answer.

Edit [bank.mjs](bank.mjs) to add accepted answers. Each topic contains a stable ID, a prompt, a hint and three scoring lines, from 10 to 25 points. Use `|` between answers and `/` between spellings of the same answer. The first spelling is displayed. The index removes accents, case distinctions, spaces and punctuation. A close match requires player confirmation. Missing entries receive no points. Keep at least five topics and three unique entries per topic.

After changing the answer bank, game logic or web assets, run `node build-offline.mjs` in the repository root to regenerate `Tideline.html`. Run `node build-offline.mjs --check` to verify the file and test a round. For Docker, rebuild with `docker compose up --build --wait`.

## Server sessions

The server checks points, duplicates and the time of each submitted answer. Timed clients send `seconds` in `/api/start` and use the `ready` action in `/api/play` when they reach each zone. Sessions without a `seconds` field remain untimed for compatibility. Each anonymous game expires after 30 minutes without a successful move. All game state is in memory and restarts clear it. This version is designed for one server process. The safety limit of 600 request units per source address per minute is shared by clients behind the same reverse proxy. Starting a game costs ten units. All other API calls cost one.

## Optional future reviewer

`makeServer({reviewer})` accepts an asynchronous function receiving `{category, text, signal}`. There is no reviewer configured or imported in the shipped server. A future adapter can suggest an existing canonical answer after local lookup and typo matching fail. The server independently checks that suggestion, requires confirmation, and never accepts a score from an adapter. Errors and timeouts fall back to an unknown answer. Review data-handling notices before adding an external provider.

See [tests/game.test.mjs](tests/game.test.mjs) for an offline example. No external service receives guesses in the default configuration.
