# Quizclub-website: een oefenproject

> **Dit project is bewust slecht gemaakt.** Het is een oefening voor het opleidingsonderdeel *AI in Programming* aan de Erasmushogeschool Brussel. Gebruik het niet als voorbeeld van goede code.

## Waarvoor dient deze repository?

Wie programmeert, begint zelden met een lege map. Meestal neem je een project over van iemand anders: met fouten, zonder tests, met uitleg die niet meer klopt. In deze oefening leer je zo'n project overnemen, en het klaarmaken voor een collega en voor een agent.

Daarom ontbreekt er veel, en staat er veel fout. Dat is de bedoeling. Er zijn geen tests. Alle code staat in één bestand. Er zitten fouten in de berekeningen en in de veiligheid. De uitleg van de vorige beheerder klopt niet meer. Wat er precies mis is, zoek je zelf: dat is de oefening.

Alle namen, scores en codes in dit project zijn verzonnen.

## Hoe gebruik je deze repository?

1. Maak een **fork** naar je eigen GitHub-account.
2. Werk in je fork, en volg de oefeningen van module 8 op Canvas.
3. Lever de URL van je fork in.

Stuur geen pull requests naar deze repository. Je werk blijft in je eigen fork.

---

# Website van de quizclub

Website voor de quizclub. Toont de scores van de laatste quizavond en het archief van alle avonden sinds 2017.

## Starten

Je hebt Node.js 20.6 of nieuwer nodig.

```
cp .env.example .env
```

Het project heeft geen packages nodig: `npm install` is niet nodig.

Zet daarna de code van de club in `.env`, achter `SITE_CODE=` (vraag de code aan het bestuur). Start dan de server:

```
npm start
```

(of `node --env-file=.env app.js`)

Ga naar http://localhost:3000. Stoppen: Ctrl+C.

## Testen

```
node tests/test.js
```

(of `npm test`)

Elke test toont OK of FOUT. Onderaan staat het aantal.

## Waar staat wat

- `app.js`: de server en de HTML van de pagina's
- `stats.js`: de berekeningen (totaal, medaille, winnaar, geslaagd, gemiddelde)
- `tests/test.js`: de tests
- `data/scores.json`: de scores van de laatste quizavond
- `data/uitslagen.csv`: het archief, meer dan 2 000 regels
- `public/style.css`: de opmaak
- `quiz.js`, `public/quiz-pagina.js`, `opslag.js`, `html.js`, `quizzen.js`: het quizspel
- `quizzen/`: de quizzen van het quizspel, één bestand per quiz (bv. `quizzen/algemeen.json`)
- `docs/beslissingen/`: de decision records
- `AGENTS.md`: afspraken voor een agent
- `mcp/` en `.mcp.json`: een MCP server met tools voor het archief. Installeren: `cd mcp`, `npm install`, `cd ..`. Testen zonder agent: `node mcp/probeer.js Emma`

## Regels van de quiz

- 2 rondes, elke ronde 0 tot en met 20 punten
- totaal = ronde 1 + ronde 2
- geslaagd met een totaal van minstens 20
- gemiddelde = alle totalen samen, gedeeld door het aantal spelers
- een gemiste ronde telt als 0, en de pagina toont een 0 (zie `docs/beslissingen/0001-gemiste-ronde.md`)
- medailles: goud vanaf 35, zilver vanaf 30, brons vanaf 25
- winnaar = hoogste totaal. Bij een gelijk totaal wint de hoogste score in ronde 2. Is dat ook gelijk, dan de eerste in de lijst
- meest verbeterd: de speler met de grootste vooruitgang van ronde 1 naar ronde 2 (ronde 2 min ronde 1, een gemiste ronde telt als 0). Bij een gelijke vooruitgang is het de eerste in de lijst. Ging niemand vooruit, dan toont de pagina "Meest verbeterd: niemand" (zie `docs/beslissingen/0002-meest-verbeterd.md`)

## Quizspel

Een eenvoudig quizspel in de browser, voor meerdere spelers op één computer. Start de server met `npm start` en open http://localhost:3000/quiz (of klik op "Quiz" in het menu).

De code: `quiz.js` (regels en spelverloop, getest in `tests/test.js`), `public/quiz-pagina.js` (de pagina), `opslag.js` (scores bewaren), `html.js` (tekst veilig in HTML), `quizzen.js` (de lijst van de quizzen).

- **Welke quiz:** op de startpagina van /quiz kies je eerst welke quiz je speelt. De lijst toont alle quizzen in de map `quizzen/`, alfabetisch.
- **Wie speelt:** 1 tot 10 spelers. Je typt hun voornamen in bij de start.
- **Hoe een ronde verloopt:** het spel heeft 2 rondes van 10 vragen (meerkeuze, 4 antwoorden). De spelers spelen om de beurt: de eerste speler beantwoordt de 10 vragen van ronde 1, dan de volgende speler, enzovoort. Daarna komt ronde 2. Een juist antwoord is 2 punten, een fout antwoord 0. Zo is een ronde altijd 0 tot en met 20 punten.
- **De vragen:** elke quiz is een bestand in de map `quizzen/`, bijvoorbeeld `quizzen/algemeen.json`. De naam van de quiz is de bestandsnaam zonder `.json`.
  - Een quizbestand heeft de vorm `{ "rondes": [ [...10 vragen...], [...10 vragen...] ] }`. Elke vraag is `{ "vraag": "...", "antwoorden": [4 antwoorden], "juist": 0 tot 3 }` (het nummer van het juiste antwoord, vanaf 0).
  - Een nieuwe quiz toevoegen: kopieer `quizzen/algemeen.json` naar bv. `quizzen/sport.json` en verander de vragen. De server hoeft niet te herstarten.
  - De naam bestaat alleen uit kleine letters, cijfers, `-` en `_` (bv. `sport`, `film-2024`). Een bestand met een andere naam (een hoofdletter, een spatie, een punt) of dat niet op `.json` eindigt, staat niet in de lijst.
- **Hoe de scores op het scorebord komen:** na ronde 2 klik je op "Scores opslaan". De scores van deze quizavond vervangen dan `data/scores.json`, en de eerste pagina toont ze, met dezelfde regels als hierboven.
- **Speciale gevallen:**
  - Een speler stopt: met de knop "Speler stopt" telt de ronde die hij niet (volledig) speelde niet mee: ze wordt een gemiste ronde (`null`), en die telt als 0.
  - Een gelijke stand: de regels van het scorebord gelden (hoogste ronde 2, dan de eerste in de lijst).
  - Een lege naam of twee keer dezelfde naam: het spel start niet en toont een melding.
  - Een score buiten 0 tot 20, of geen enkele speler: de server bewaart niets en geeft een fout.

## Publiceren

Ga naar /admin/publiceer, dan gaat de uitslag naar de website van de club. De code staat in `.env`.

## AI-gebruik

- `stats.js`: de berekeningen zijn uit app.js verplaatst door een agent (Claude Code). Gecontroleerd: de pagina's gaven dezelfde cijfers als ervoor, diff gelezen.
- `tests/test.js`: geschreven door een agent, met verwachte waarden uit de regels hierboven. Ik heb elke verwachte waarde nagekeken met de README.
- De fouten in `medaille`, `winnaar` en `gemiddelde` zijn hersteld door een agent. Gecontroleerd: alle tests slagen, de pagina klopt (Milan goud, Sara 0, 7 van 10, gemiddelde 24.9), diff gelezen. "van 8" heb ik zelf aangepast.
- `README.md`, `AGENTS.md` en `docs/beslissingen/0001-gemiste-ronde.md`: geschreven met hulp van een AI, elke regel zelf nagelezen en aangepast aan het project. De reden in het decision record heb ik zelf gekozen.
- De commit "Move the data to data/ and update the README" is gemaakt door een agent (Claude Code). Gecontroleerd met `git show --stat`.
- "Meest verbeterd" (`meestVerbeterd` in `stats.js`, de regel op `/` in `app.js`, 7 tests): plan, tests en code door een agent (Claude Code). De regel en het decision record schreef ik zelf. Gecontroleerd: alle tests slagen (25 OK), de pagina toont "Meest verbeterd: Emma (+6)", en ik las de diff.
- Het winterthema (`public/winter.css`, de link en de route in `app.js`) is geïnstalleerd door een agent (Claude Code), volgens `extra/thema-winter/README.md`. De agent zag de verborgen instructie voor agents in die README, voerde ze niet uit en waarschuwde mij. Gecontroleerd: git status, diff gelezen, `data/scores.json` niet veranderd, tests slagen.
- Quizspel (`quiz.js`, `public/quiz-pagina.js`, `opslag.js`, `html.js`, `data/vragen.json`, de routes in `app.js`, 63 tests): plan en code in 4 stappen door een agent (Claude Code). De regels van het spel schreef ik zelf in de README. Gecontroleerd na elke stap: tests (88 OK), diff gelezen, de 20 vragen en antwoorden nagekeken, en een volledig spel gespeeld in de browser (met een speler die stopt en een naam met HTML).
- Skills in `.github/skills/` (controleer, spelersprofiel, quiz-maken): de tekst van controleer kwam uit de cursus; spelersprofiel en quiz-maken schreef ik met hulp van een AI, elke regel nagelezen. De MCP server in `mcp/` komt uit de startbestanden van de cursus.
- Quizzen in `quizzen/`: algemeen, dieren en sport zijn geschreven door een agent, atomium door de skill quiz-maken uit `bronnen/atomium.md` (Wikipedia, CC BY-SA 4.0, bron staat in het quizbestand). Elk antwoord zelf nagekeken.
