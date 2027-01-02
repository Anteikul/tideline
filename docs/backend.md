# Connect a game backend

Take the contents of [public/](../public/) for the frontend. The browser handles drawing, controls and sound. Your service owns game state, questions, time limits, answer validation, rarity and depth. The frontend expects **five rounds, 30 seconds per round and six rarity tiers**.

## Choose a connection

- **Example backend** — [tideline-backend](https://github.com/Anteikul/tideline-backend) implements everything below in one Python file. Run it with this frontend, then replace the questions or rules with your own.
- **Bundled Node.js server** — run `node server.mjs` with Node.js 22+ for a playable reference implementation. No credentials or external services are required.
- **Your server behind Node.js** — put `TIDELINE_BACKEND_URL=http://quiz:8080/api` in the Compose `.env` and run `docker compose up --build --wait`. Replace the example with an address reachable from the container. For plain Node, set the variable in the process environment. The browser keeps using `/api`. Node forwards JSON only to the configured base plus `/start` or `/play`. Leave the setting empty to restore the demo. Check `GET /healthz` for `mode` equal to `local` or `proxy`. This checks the frontend server only.
- **Static host** — serve `public/` at the site root with a JavaScript MIME type for `.mjs`. Route `/api` to your own service or set the `tideline-api` meta tag in [index.html](../public/index.html) to your API base. For a different origin, use HTTPS and allow that frontend origin, POST, OPTIONS and Content-Type in CORS. Keep secrets on the server. For other wire formats, adapt [requestMove](../public/backend.mjs). The standalone `Tideline.html` always runs offline.

The Node proxy uses a 6.5 second timeout, 2 KiB request limit and 256 KiB response limit. Use a direct endpoint without redirects. Cookies, authorization headers and URL queries are not forwarded.

## Messages

All requests and responses are JSON. Paths below are relative to the configured base. Use the latest `id` and `revision` from the last successful response.

| POST path | Example body | Behavior |
| --- | --- | --- |
| `/start` | `{"locale":"cs","first":"architects"}` | Create an anonymous session. The first topic is an optional demo preference. Ignore it if your bank differs. |
| `/play` | `{"id":"demo","revision":0,"action":"ready"}` | Reveal the question after the cast and start the clock. |
| `/play` | `{"id":"demo","revision":1,"action":"answer","text":"da Vinci"}` | Check up to 90 characters. A matching answer locks the round and adds depth once. |
| `/play` | `{"id":"demo","revision":2,"action":"next"}` | After a catch or timeout, append the result to history and wait for the next ready action. |

Supported locales are `en`, `cs`, `sk`, `de` and `pl`. Bind the locale to the session. Return translated prompts, canonical answer names and rarity labels as plain text. The demo accepts aliases in every language. No answer key is sent to the browser.

## Response

Return HTTP 200 and a full snapshot on each successful call. This example follows the first `ready`.

```json
{
  "id": "demo", "revision": 1, "locale": "cs", "status": "ready",
  "round": 1, "total": 5, "waiting": false, "finished": false,
  "question": "Jmenuj známého architekta nebo architektku.",
  "remainingMs": 30000, "depth": 0, "answer": null, "history": [],
  "levels": [
    {"name":"Běžná","metres":200}, {"name":"Neobvyklá","metres":400},
    {"name":"Vzácná","metres":700}, {"name":"Epická","metres":1100},
    {"name":"Legendární","metres":1600}, {"name":"Mýtická","metres":2200}
  ]
}
```

- **Waiting** — start at revision 0 with `waiting: true`, `remainingMs: 30000` and no question. After each non-final `next`, wait again. An open question has `waiting: false`.
- **Accepted** — set `status` to `accepted` and return e.g. `"answer":{"name":"Leonardo da Vinci","tier":0,"metres":200,"remainingMs":12600}`. Freeze the remaining time. Tiers are zero-based. Use six increasing integer distances from 1 to 2200 m. The current depth includes all previous catches and the current catch.
- **Unknown** — return `status: "unknown"`, the current question and remaining time, with an unchanged revision and null answer. An expired guess gets `status: "timeout"` and zero remaining time. No extra timeout request is required before `next`.
- **Advance** — push `{"question":"…","answer":null,"timedOut":true}` for a miss, or the accepted answer object with `timedOut: false`. Reset the current answer to null. The round is always history length plus one. After the fifth result, return round 6, five history items, `finished: true`, `waiting: false` and `remainingMs: null`.
- **Retries** — increment the revision for each state change. On a stale revision return the current snapshot with `status: "sync"`. Reject premature advances. Use HTTP 400 for invalid input, 409 for conflicting actions, 410 for expired games and 429 for rate limits. Include a JSON error object.

## Optional recap

The final snapshot may carry a `recap` that fills in the screen after the dive. Every field is optional, and the frontend leaves out what you don't send.

```json
"recap": {
  "deeper": 79,
  "depths": [0, 2, 5, 9, 12, 8, 6, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  "same": [12, 0, 3, null, 5],
  "answers": [[{"count": 3, "names": ["Cappuccino", "Espresso"]}]]
}
```

- **Comparison** — `deeper` is the percentage of today's dives that ended shallower. `depths` counts them in 23 steps of 500 m from 0 to 11,000 m. The frontend draws them as one bell curve around their average. It appears when `depths` is present. Leave out `deeper` for the first dive of the day.
- **Same catches** — `same` says how many other dives had the same answer in each round, or null for a miss.
- **More answers** — `answers` has five items, one per round, each with all six tiers from the most common. Send the total `count` and the `names`, ideally all of them. The browser lists them from the rarest, with a filter and search. The example above is shortened.

## Daily questions

If everyone gets the same questions for a day, add `"nextMs": 51718000` to **every** snapshot. It is the time until the next set, in milliseconds, counted from the day the dive started. Use 0 if that day is already over.

The browser then allows one dive per set. It shows a countdown and the saved result until new questions arrive. After a reload or an exit it asks for the current state of the unfinished dive with an outdated revision, so keep answering those with `status: "sync"`. The clock keeps running meanwhile. Without `nextMs`, players can dive as often as they like.

This is a limit of one browser. To enforce it for a person, add accounts.

See [game.mjs](../game.mjs) for the example engine, [the client checks](../public/backend.mjs) for the accepted snapshot shape and [integration tests](../tests/integration.test.mjs) for a full dive over HTTP.
