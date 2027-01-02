<h1 align="center"><img src="public/fish.svg" width="32" height="32" alt=""> Tideline</h1>

<p align="center">
  <strong>A pixel art trivia frontend for your own backend.</strong><br>
  You choose the questions, decide which answers count and set their rarity. Tideline animates the dive.<br>
  An independent game inspired by <a href="https://krillion.io/">Krillion</a>.
</p>

<p align="center">
  <a href="#connect-your-backend"><strong>Connect your backend</strong></a> &nbsp;·&nbsp;
  <a href="#offline-demo">Try it offline</a> &nbsp;·&nbsp;
  <a href="#docker-compose">Docker Compose</a> &nbsp;·&nbsp;
  <a href="#why">Why?</a> &nbsp;·&nbsp;
  <a href="LICENSE.md">License</a>
</p>

<p align="center">
  <a href="README.md" title="English">🇬🇧</a> &nbsp; <a href="README.cs.md" title="Čeština">🇨🇿</a> &nbsp; <a href="README.sk.md" title="Slovenčina">🇸🇰</a> &nbsp; <a href="README.de.md" title="Deutsch">🇩🇪</a> &nbsp; <a href="README.pl.md" title="Polski">🇵🇱</a>
</p>

![Tideline title screen with a fishing boat, the Field Guide and Start diving.](docs/screenshots/surface.jpg)

## Connect your backend

To build your own game, take **just the frontend in [public/](public/)**. It handles the interface, animations, sound and Field Guide. You write the backend that picks questions, enforces the timer, checks answers and calculates depth.

**Looking for an example?** [tideline-backend](https://github.com/Anteikul/tideline-backend) is a small backend in Python with no packages to install. One command starts it together with this game, and you add your own questions in a single file.

Serve the contents of `public/` at your site’s root and handle two JSON requests on the same origin.

| Request | What your backend does |
| --- | --- |
| `POST /api/start` | Create a dive and return the initial game state. Leave the timer stopped. |
| `POST /api/play` | Handle `ready` to open a question, `answer` to check a guess or `next` to advance. Return the updated game state. |

**Connect your own service without editing the game** by setting `TIDELINE_BACKEND_URL` in the Compose `.env` file. For example, set `TIDELINE_BACKEND_URL=http://quiz:8080/api` and run `docker compose up --build --wait`. Use an address reachable from the container. Leave it empty for the Node.js demo. Static hosts can set `tideline-api` in [index.html](public/index.html). See the [API guide](docs/backend.md) for language codes, JSON examples and the round lifecycle. Adapt [backend.mjs](public/backend.mjs) for other protocols.

The [example server](server.mjs) and **Tideline.html** are optional demos. You can use the frontend independently of both.

## Offline demo

1. [Download the ZIP](https://github.com/Anteikul/tideline/archive/refs/heads/main.zip) and extract it.
2. Open **Tideline.html** in a browser. You can keep just that file.
3. Choose a language with the flag at the top right. Press <kbd>Enter</kbd> to start, type your answer and press <kbd>Enter</kbd> again.

The file includes the game, artwork and answer bank. Guesses stay on your device. Both demos work without an account, AI, API keys or a database. Tideline follows your browser language and remembers your selection. All five languages share one answer bank. For example, `Prague`, `Praha`, `Prag` and `Praga` all count for the same depth.

## How to play the demo

Each dive draws five different topics. One accepted answer sends the lure down past the colored lines. The arrow on the right tracks your depth across five ocean zones. The five squares at the top record your results.

| One answer in 30 seconds | Passing the rarity lines |
| :---: | :---: |
| [![The opening question with Leonardo da Vinci in the answer field.](docs/screenshots/architects.jpg)](docs/screenshots/architects.jpg) | [![The lure descending through colored depth markers.](docs/screenshots/descent.jpg)](docs/screenshots/descent.jpg) |

**Enter** submits your guess. During a cast or descent it finishes the animation. On the result screen it moves on. An empty field never skips a live question.

If a guess is rejected, type another one before the clock runs out. Opening a menu keeps the clock running too. Each result stays on screen for two seconds. **Time’s up** gives you **+0 m** and keeps your depth. The next question gets a fresh 30 seconds. After the fifth result you see the full dive.

| Time’s up · still at 2,200 m | Field Guide · 5 of 10 discovered |
| :---: | :---: |
| [![The second question expires. The lure stays at 2,200 m.](docs/screenshots/timeout.jpg)](docs/screenshots/timeout.jpg) | [![Five unlocked creatures and five silhouettes with their required depths.](docs/screenshots/guide.jpg)](docs/screenshots/guide.jpg) |

Reach a creature’s depth in a quiz to unlock it. **Ocean Tour** and **Ocean Zones** let you explore without changing the collection. Your browser remembers your deepest dive when local storage is available. Reloading clears the current game and logbook.

The boat flag sets the color of the question border, submit button and depth marker. The speaker mutes all locally generated sound effects. **Reduce motion** shows the result without the descent animation.

## Customize the demo questions

Fork the repository and edit [bank.mjs](bank.mjs). Each topic has an ID, a prompt and six lines of answers. **The line sets the rarity.** Move an architect to a different line and you change how far the lure drops.

| Line | Rarity | Example | Descent |
| ---: | --- | --- | ---: |
| 1 | Common | Leonardo da Vinci | 200 m |
| 2 | Uncommon | Jan Kaplický | 400 m |
| 3 | Rare | Eva Jiřičná | 700 m |
| 4 | Epic | Josef Zítek | 1,100 m |
| 5 | Legendary | Dušan Jurkovič | 1,600 m |
| 6 | Mythic | Jan Letzel | 2,200 m |

Use `|` between different answers and `/` between aliases. For example, `Leonardo da Vinci/da Vinci|Zaha Hadid/Hadid` defines two architects. The first spelling of each is displayed. The game ignores case, spacing, punctuation and accents. It also forgives one typo in names of five or more letters and two from twelve letters up. Keep at least five topics and at least one answer per line.

Edit the translated prompts and UI in [locales.mjs](public/locales.mjs). Add localized answers and aliases to [answers.mjs](answers.mjs), keyed by topic ID and canonical answer.

After changing the bank, web assets or game logic, use Node.js 22 or newer in the project root to rebuild the offline file and test a round.

```sh
node build-offline.mjs
node build-offline.mjs --check
node --test tests/*.test.mjs
```

Share **Tideline.html** with your friends. If you host the game, restart the Node process or rebuild the container.

## Docker Compose

To run the example backend and frontend together, install Docker Engine with Compose v2 or Docker Desktop. If you already extracted the ZIP, run only the last command inside the extracted folder.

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

The server listens on `127.0.0.1:3187`. Set `HOST` or `PORT` in the process environment to change it. In Compose, `BIND_ADDRESS` and `TIDELINE_PORT` control the host binding.

</details>

<details>
<summary><strong>Server sessions and optional answer review</strong></summary>

Send `POST /api/start` to create a dive. Send actions to `POST /api/play` with the current game ID and revision. After the cast, `ready` opens the question and starts the clock. An accepted `answer` locks it. Use `next` after the reveal or timeout, then `ready` for the next question.

One server process keeps anonymous games in memory. Restarting clears them. Sessions expire after 30 minutes without a successful move. The limit is 600 request units per source address per minute. Starting a game costs ten units and other calls cost one. Clients behind the same reverse proxy share a limit.

`makeServer({reviewer})` accepts an optional async function receiving `{category, text, signal}`. It can map an unknown guess to an existing entry in that topic. The server assigns rarity and depth. Errors and timeouts leave the guess unrecognized. By default no external service receives guesses. See [the reviewer test](tests/game.test.mjs) and review data handling before connecting an external service.

</details>

## License

The [Tideline Non-Commercial Software License](LICENSE.md) lets you rename the game, change any part of the code, connect your own backend, host it and share it. Keep the original copyright notice and the same license when distributing copies.

**The original game and every fork must stay free.** An unobtrusive **Support** button is fine. You can keep voluntary donations and spend them on anything, including yourself. Players who give nothing get exactly the same experience. No paywalls, paid perks, artificial limits to encourage payment or advertising revenue. Gameplay can unlock content. Money cannot.

## Why?

I got pissed off when [Krillion](https://krillion.io/) wouldn’t accept Leonardo da Vinci as an architect. I wanted to keep the look of the dive and have a say in which answers counted. I built Tideline so anyone could plug in their own backend, make a better version and let people play for free.

That’s why the demo opens with **“Name a famous architect.”** Try `da Vinci`, then reload and try `Jan Letzel`. Both count. On your own backend, you decide how deep each one goes.

| Leonardo da Vinci · Common · 200 m | Jan Letzel · Mythic · 2,200 m |
| :---: | :---: |
| [![Da Vinci is accepted. A clownfish swims beside the lure at 200 m.](docs/screenshots/davinci.jpg)](docs/screenshots/davinci.jpg) | [![Jan Letzel takes the lure to the Midnight zone at 2,200 m.](docs/screenshots/mythic.jpg)](docs/screenshots/mythic.jpg) |

## How to contribute

**Did Tideline reject a valid answer?** [Open an issue](https://github.com/Anteikul/tideline/issues/new) with the question, the language you played in and the exact answer you typed. For other bugs, include the steps to reproduce them and what you expected to happen.

To contribute a fix, a question or a translation, [fork the repository](https://github.com/Anteikul/tideline/fork) and create a branch from `main`.

1. Edit [bank.mjs](bank.mjs) for questions and rarity, [answers.mjs](answers.mjs) for localized answers or [locales.mjs](public/locales.mjs) for interface text and translated questions.
2. With Node.js 22 or newer, run `node server.mjs` and try your change at [localhost:3187](http://127.0.0.1:3187).
3. If your change affects offline play, run `node build-offline.mjs` and include the updated `Tideline.html`. Run `node build-offline.mjs --check` and `node --test tests/*.test.mjs`.
4. Push your branch and [open a pull request](https://github.com/Anteikul/tideline/compare) against `main`. Describe what changed and how you tested it. A screenshot helps with visual changes.
