<h1 align="center"><img src="public/fish.svg" width="32" height="32" alt=""> Tideline</h1>

<p align="center">
  <strong>Five questions. Fifteen seconds each. How deep can you go?</strong><br>
  A free pixel art trivia game. Rarer answers take your lure deeper.
</p>

<p align="center">
  <a href="https://github.com/Anteikul/tideline/archive/refs/heads/main.zip"><strong>Download game (ZIP)</strong></a> &nbsp;·&nbsp;
  <a href="#make-your-own">Make your own</a> &nbsp;·&nbsp;
  <a href="#docker-compose">Docker Compose</a> &nbsp;·&nbsp;
  <a href="README.cs.md">Česky</a>
</p>

![Tideline title screen with a fishing boat, the Field Guide and Start diving.](docs/screenshots/surface.jpg)

## Yes, da Vinci counts

I got pissed off when [Krillion](https://krillion.io/) wouldn't take da Vinci as an architect. So I built Tideline. Make your own version, fix the answers that annoy you and let people play for free.

> Nasral jsem se, že mi to nevzalo da Vinciho jako architekta, a proto jsem udělal stejný vizuál pro lidi, aby si mohli udělat svůj vlastní Krillion, kterej je lepší a kde po nich nikdo nechce prachy za vědomostní hru.

The first question after a reload is **“Name a famous architect.”** Here are two answers to that exact question.

| Leonardo da Vinci · Common · 200 m | Jan Letzel · Mythic · 2,200 m |
| :---: | :---: |
| [![Da Vinci is accepted. A clownfish swims beside the lure at 200 m.](docs/screenshots/davinci.jpg)](docs/screenshots/davinci.jpg) | [![Jan Letzel takes the lure to the Midnight zone at 2,200 m.](docs/screenshots/mythic.jpg)](docs/screenshots/mythic.jpg) |

## Play offline

1. [Download the ZIP](https://github.com/Anteikul/tideline/archive/refs/heads/main.zip) and extract it.
2. Open **Tideline.html** in a browser. You can keep just that file.
3. Choose **Start diving**, type `da Vinci` and press <kbd>Enter</kbd>.

The file includes the game, artwork and answer bank. Guesses stay on your device. Both the offline and server editions work without an account, AI, API keys or a database. The interface is in English and the game accepts many Czech answers too.

## How to play

Each dive draws five different topics. One accepted answer sends the lure down past the colored lines. The arrow on the right tracks your depth across five ocean zones. The five squares at the top record your results.

| One answer in 15 seconds | Passing the rarity lines |
| :---: | :---: |
| [![The opening question with Leonardo da Vinci in the answer field.](docs/screenshots/architects.jpg)](docs/screenshots/architects.jpg) | [![The lure descending through colored depth markers.](docs/screenshots/descent.jpg)](docs/screenshots/descent.jpg) |

**Enter** submits your guess. During a cast or descent it finishes the animation. On the result screen it moves on. An empty field never skips a live question.

If a guess is rejected, type another one before the clock runs out. Opening a menu keeps the clock running too. Each result stays on screen for two seconds. **Time’s up** gives you **+0 m** and keeps your depth. The next question gets a fresh 15 seconds. After the fifth result you see the full dive.

| Time’s up · still at 2,200 m | Field Guide · 5 of 10 discovered |
| :---: | :---: |
| [![The second question expires. The lure stays at 2,200 m.](docs/screenshots/timeout.jpg)](docs/screenshots/timeout.jpg) | [![Five unlocked creatures and five silhouettes with their required depths.](docs/screenshots/guide.jpg)](docs/screenshots/guide.jpg) |

Reach a creature’s depth in a quiz to unlock it. **Free Dive** and **Ocean Zones** let you explore without changing the collection. Your browser remembers your deepest dive when local storage is available. Reloading clears the current game and logbook.

The boat flag sets the color of the question border, submit button and depth marker. The speaker mutes all locally generated sound effects. **Reduce motion** shows the result without the descent animation.

## Make your own

Fork the repository and edit [bank.mjs](bank.mjs). Each topic has an ID, a prompt and six lines of answers. **The line sets the rarity.** Move an architect to a different line and you change how far the lure drops.

| Line | Rarity | Example | Descent |
| ---: | --- | --- | ---: |
| 1 | Common | Leonardo da Vinci | 200 m |
| 2 | Uncommon | Jan Kaplický | 400 m |
| 3 | Rare | Eva Jiřičná | 700 m |
| 4 | Epic | Josef Zítek | 1,100 m |
| 5 | Legendary | Dušan Jurkovič | 1,600 m |
| 6 | Mythic | Jan Letzel | 2,200 m |

Use `|` between different answers and `/` between aliases. For example, `Leonardo da Vinci/da Vinci|Zaha Hadid/Hadid` defines two architects. The first spelling of each is displayed. The game ignores case, spacing, punctuation and accents. Keep at least five topics and at least one answer per line.

After changing the bank, web assets or game logic, use Node.js 22 or newer in the project root to rebuild the offline file and test a round.

```sh
node build-offline.mjs
node build-offline.mjs --check
node --test tests/*.test.mjs
```

Share **Tideline.html** with your friends. If you host the game, restart the Node process or rebuild the container.

## Docker Compose

Install Docker Engine with Compose v2 or Docker Desktop. If you already extracted the ZIP, run only the last command inside the extracted folder.

```sh
git clone https://github.com/Anteikul/tideline.git
cd tideline
docker compose up --build --wait
```

Open [http://127.0.0.1:3187](http://127.0.0.1:3187) on the host. The build pulls Node 24 Alpine and runs the tests. The server checks answers, depth and deadlines.

<details>
<summary><strong>Updates, health checks and hosting on a domain</strong></summary>

| Task | Command |
| --- | --- |
| Health check | `curl -fsS http://127.0.0.1:3187/healthz` |
| Logs | `docker compose logs --tail=80 tideline` |
| Stop | `docker compose down` |
| Update a Git checkout | `git pull --ff-only && docker compose up --build --wait` |
| Change port | `TIDELINE_PORT=4187 docker compose up --build --wait` |

For persistent settings, copy [.env.example](.env.example) to `.env` and edit the copy. The default binding is loopback. A reverse proxy on the same host can terminate HTTPS and forward to `http://127.0.0.1:3187`. For a separate proxy container, use a shared Docker network and `http://tideline:3187`. Apply request limits at the proxy for a public installation.

</details>

<details>
<summary><strong>Install on a remote Linux host</strong></summary>

Run [install.sh](install.sh) locally with Bash, tar and SSH. Replace the example account, host and SSH port. The account needs Docker access and permission to create `/opt/tideline`.

```sh
bash install.sh user@example.org 22
```

The installer copies the server files, builds the container and checks its health. It stops before overwriting an installation. DNS, certificates and firewall rules stay unchanged. To test from your laptop, run `ssh -L 3187:127.0.0.1:3187 -N user@example.org` and open the localhost URL above.

For updates, copy the new project files to the same directory, preserve your local `.env` and run `docker compose up --build --wait` there. For Git-based updates, clone the repository directly on the host.

</details>

<details>
<summary><strong>Run without Docker</strong></summary>

Use Node.js 22 or newer. There are no packages to install.

```sh
node --test tests/*.test.mjs
node server.mjs
```

The server listens on `127.0.0.1:3187`. Set `HOST` or `PORT` in the process environment to change it. The Compose variables control the Docker host binding only.

</details>

<details>
<summary><strong>Server sessions and optional answer review</strong></summary>

Send `POST /api/start` to create a dive. Send actions to `POST /api/play` with the current game ID and revision. After the cast, `ready` opens the question and starts the clock. An accepted `answer` locks it. Use `next` after the reveal or timeout, then `ready` for the next question.

One server process keeps anonymous games in memory. Restarting clears them. Sessions expire after 30 minutes without a successful move. The limit is 600 request units per source address per minute. Starting a game costs ten units and other calls cost one. Clients behind the same reverse proxy share a limit.

`makeServer({reviewer})` accepts an optional async function receiving `{category, text, signal}`. It can map an unknown guess to an existing entry in that topic. The server assigns rarity and depth. Errors and timeouts leave the guess unrecognized. By default no external service receives guesses. See [the reviewer test](tests/game.test.mjs) and review data handling before connecting an external service.

</details>
