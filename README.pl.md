<h1 align="center"><img src="public/fish.svg" width="32" height="32" alt=""> Tideline</h1>

<p align="center">
  <strong>Frontend do quizu w stylu pixel art z własnym backendem.</strong><br>
  Ty wybierasz pytania, ustalasz poprawne odpowiedzi i ich rzadkość. Tideline zajmuje się animacją zanurzenia.<br>
  Niezależna gra inspirowana grą <a href="https://krillion.io/">Krillion</a>.
</p>

<p align="center">
  <a href="#własny-backend"><strong>Własny backend</strong></a> &nbsp;·&nbsp;
  <a href="#graj-offline">Graj offline</a> &nbsp;·&nbsp;
  <a href="#docker-compose">Docker Compose</a> &nbsp;·&nbsp;
  <a href="#dlaczego">Dlaczego?</a> &nbsp;·&nbsp;
  <a href="LICENSE.md">Licencja</a>
</p>

<p align="center">
  <a href="README.md" title="English">🇬🇧</a> &nbsp; <a href="README.cs.md" title="Čeština">🇨🇿</a> &nbsp; <a href="README.sk.md" title="Slovenčina">🇸🇰</a> &nbsp; <a href="README.de.md" title="Deutsch">🇩🇪</a> &nbsp; <a href="README.pl.md" title="Polski">🇵🇱</a>
</p>

![Łódź rybacka na powierzchni, atlas i przycisk rozpoczęcia nurkowania.](docs/screenshots/surface.jpg)

## Własny backend

Do własnej gry wystarczy **frontend z katalogu [public/](public/)**. Znajdziesz tam interfejs, animacje, dźwięki i atlas. Twój backend wybiera pytania, pilnuje czasu, sprawdza odpowiedzi i oblicza głębokość. [Serwer Node.js](server.mjs) oraz plik offline to opcjonalne wersje demonstracyjne.

**Szukasz przykładu?** [tideline-backend](https://github.com/Anteikul/tideline-backend) to mały backend w Pythonie bez dodatkowych pakietów. Jedno polecenie uruchamia go razem z grą, a własne pytania dodasz w jednym pliku.

Umieść zawartość `public/` w głównym katalogu witryny. Frontend wysyła dwa rodzaje żądań w formacie JSON.

| Żądanie | Zadanie serwera |
| --- | --- |
| `POST /api/start` | Utworzenie sesji w wybranym języku. Zegar jeszcze nie rusza. |
| `POST /api/play` | Akcja `ready` otwiera pytanie, `answer` sprawdza odpowiedź, a `next` kończy rundę. |

W pliku `.env` dla Docker Compose ustaw np. `TIDELINE_BACKEND_URL=http://quiz:8080/api`. Podaj adres dostępny z kontenera i uruchom `docker compose up --build --wait`. Pusta wartość włącza serwer demonstracyjny. Na hostingu statycznym ustaw `tideline-api` w [index.html](public/index.html). Przykłady komunikatów zawiera [opis API](docs/backend.md). Inny protokół możesz obsłużyć w [backend.mjs](public/backend.mjs).

## Graj offline

1. [Pobierz ZIP](https://github.com/Anteikul/tideline/archive/refs/heads/main.zip) i rozpakuj archiwum.
2. Otwórz **Tideline.html** w przeglądarce. Wystarczy ten jeden plik.
3. Kliknij flagę w prawym górnym rogu i wybierz język. Naciśnij <kbd>Enter</kbd>, wpisz odpowiedź i ponownie naciśnij <kbd>Enter</kbd>.

Przeglądarka zapamiętuje język. W trybie offline odpowiedzi pozostają na urządzeniu. Obie wersje demonstracyjne działają bez konta, AI, bazy danych i kluczy API.

## Jak grać

Pięć pytań, po jednej odpowiedzi i 15 sekund na każde. Im rzadsza odpowiedź, tym głębiej opada przynęta. Strzałka po prawej pokazuje strefę, a kolorowe kwadraty u góry pokazują wyniki.

| Jedna odpowiedź w 15 sekund | Linie rzadkości |
| :---: | :---: |
| [![Pierwsze pytanie z odpowiedzią Leonardo da Vinci.](docs/screenshots/architects.jpg)](docs/screenshots/architects.jpg) | [![Przynęta opada obok kolorowych linii rzadkości.](docs/screenshots/descent.jpg)](docs/screenshots/descent.jpg) |

**Enter** rozpoczyna grę, wysyła odpowiedź, kończy animację lub zamyka wynik. Pustego pytania nie da się pominąć. Błędną odpowiedź możesz poprawić, dopóki płynie czas. Zegar działa również w menu. Po upływie czasu przez dwie sekundy widzisz **Koniec czasu** i **+0 m**. Głębokość się nie zmienia. Po piątym pytaniu pojawia się podsumowanie.

| Koniec czasu · nadal 2 200 m | Atlas · odkryto 5 z 10 gatunków |
| :---: | :---: |
| [![Czas minął. Przynęta pozostaje na głębokości 2 200 m.](docs/screenshots/timeout.jpg)](docs/screenshots/timeout.jpg) | [![Pięć odkrytych zwierząt i pięć sylwetek w atlasie.](docs/screenshots/guide.jpg)](docs/screenshots/guide.jpg) |

Dotrzyj w quizie na głębokość danego zwierzęcia, aby odblokować je w atlasie. **Rejs w głąb** i **Strefy morza** pozwalają zwiedzać ocean bez zmiany kolekcji. Przeglądarka pamięta rekord głębokości. Odświeżenie czyści dziennik i kończy grę. Flaga łodzi ustala kolor ramki pytania, przycisku wysyłania i znacznika głębokości. Ikona głośnika wycisza dźwięki, a opcja **Ogranicz ruch** pomija animację.

## Własne pytania

Edytuj [bank.mjs](bank.mjs). Każdy temat ma identyfikator, pytanie i sześć wierszy odpowiedzi. **Wiersz określa rzadkość.** Zachowaj co najmniej pięć tematów i jedną odpowiedź w każdym wierszu.

| Wiersz | Rzadkość | Przykład | Zanurzenie |
| ---: | --- | --- | ---: |
| 1 | Pospolita | Leonardo da Vinci | 200 m |
| 2 | Nietypowa | Jan Kaplický | 400 m |
| 3 | Rzadka | Eva Jiřičná | 700 m |
| 4 | Epicka | Josef Zítek | 1 100 m |
| 5 | Legendarna | Dušan Jurkovič | 1 600 m |
| 6 | Mityczna | Jan Letzel | 2 200 m |

Oddzielaj odpowiedzi znakiem `|`, a warianty ukośnikiem `/`, np. `Leonardo da Vinci/da Vinci|Zaha Hadid/Hadid`. Gra ignoruje wielkość liter, spacje, interpunkcję i znaki diakrytyczne. Od pięciu liter wybacza jedną literówkę, od dwunastu dwie. Tłumaczenia pytań znajdziesz w [locales.mjs](public/locales.mjs), a odpowiedzi w [answers.mjs](answers.mjs). Po zmianach wygeneruj plik offline w Node.js 22 lub nowszym.

```sh
node build-offline.mjs
node build-offline.mjs --check
node --test tests/*.test.mjs
```

## Docker Compose

Uruchom frontend i serwer demonstracyjny za pomocą Dockera z Compose v2. W rozpakowanym katalogu ZIP wystarczy ostatnie polecenie.

```sh
git clone https://github.com/Anteikul/tideline.git
cd tideline
docker compose up --build --wait
```

Otwórz [http://127.0.0.1:3187](http://127.0.0.1:3187).

<details>
<summary><strong>Zarządzanie serwerem</strong></summary>

Skopiuj [.env.example](.env.example) do `.env`. Port zmienisz przez `TIDELINE_PORT`. Dla własnej domeny użyj odwrotnego proxy z HTTPS. Aktualizację wykonasz poleceniem `git pull --ff-only && docker compose up --build --wait`. Stan sprawdzisz przez `curl -fsS http://127.0.0.1:3187/healthz`. Na zdalnym serwerze Linux użyj [install.sh](install.sh) przez `bash install.sh user@example.org 22`. Potrzebujesz SSH, Dockera i uprawnień do utworzenia `/opt/tideline`. Bez Dockera uruchom `node server.mjs` w Node.js 22+. Serwer demonstracyjny trzyma grę w pamięci przez 30 minut od ostatniego udanego ruchu. Restart usuwa sesje.

</details>

## Licencja

[Niekomercyjna licencja Tideline](LICENSE.md) pozwala zmienić nazwę gry, dowolnie modyfikować kod, podłączyć własny backend, hostować grę i ją udostępniać. Przy rozpowszechnianiu zachowaj oryginalną informację o prawach autorskich i tę samą licencję.

**Oryginał i każda zmodyfikowana wersja muszą pozostać bezpłatne.** Możesz dodać dyskretny przycisk **Wesprzyj**. Dobrowolne wpłaty należą do Ciebie i możesz je wydać na dowolny cel, również prywatny. Osoby, które nic nie wpłacą, muszą mieć takie same warunki gry. Zabronione są płatny dostęp, przywileje za opłatą, sztuczne ograniczenia zachęcające do płatności i zarabianie na reklamach. Treści można odblokować postępami w grze, nigdy płatnością.

## Dlaczego?

Wkurzyłem się, kiedy [Krillion](https://krillion.io/) nie uznał Leonarda da Vinci za architekta. Chciałem zachować wygląd nurkowania i samemu decydować, które odpowiedzi się liczą. Dlatego stworzyłem Tideline, żeby każdy mógł podłączyć własny backend i zrobić lepszy quiz, w który ludzie zagrają za darmo.

Stąd pierwsze pytanie o architekturę. Wpisz `da Vinci`, a po odświeżeniu `Jan Letzel`. Obie odpowiedzi się liczą.

| Leonardo da Vinci · Pospolita · 200 m | Jan Letzel · Mityczna · 2 200 m |
| :---: | :---: |
| [![Błazenek przy przynęcie na głębokości 200 m.](docs/screenshots/davinci.jpg)](docs/screenshots/davinci.jpg) | [![Dzięki odpowiedzi Jan Letzel przynęta dociera na 2 200 m.](docs/screenshots/mythic.jpg)](docs/screenshots/mythic.jpg) |

## Jak pomóc w rozwoju projektu

**Gra odrzuciła poprawną odpowiedź?** [Zgłoś błąd](https://github.com/Anteikul/tideline/issues/new) i podaj treść pytania, język gry oraz dokładną pisownię odpowiedzi. Przy innych błędach opisz, jak je odtworzyć i jaki powinien być wynik.

Aby zaproponować poprawkę, pytanie lub tłumaczenie, [utwórz fork repozytorium](https://github.com/Anteikul/tideline/fork) i nową gałąź na podstawie `main`.

1. Pytania i poziomy rzadkości znajdziesz w [bank.mjs](bank.mjs), tłumaczenia odpowiedzi w [answers.mjs](answers.mjs), a teksty interfejsu i tłumaczenia pytań w [locales.mjs](public/locales.mjs).
2. W Node.js 22 lub nowszym uruchom `node server.mjs` i sprawdź zmianę na [localhost:3187](http://127.0.0.1:3187).
3. Jeśli zmiana dotyczy też gry offline, uruchom `node build-offline.mjs` i dołącz zaktualizowany plik `Tideline.html`. Następnie uruchom `node build-offline.mjs --check` i `node --test tests/*.test.mjs`.
4. Wyślij gałąź na GitHub i [otwórz pull request](https://github.com/Anteikul/tideline/compare) do `main`. Krótko opisz zmianę i sposób jej sprawdzenia. Przy zmianach wyglądu przyda się zrzut ekranu.
