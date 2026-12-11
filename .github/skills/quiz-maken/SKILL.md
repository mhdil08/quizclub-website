---
name: quiz-maken
description: Maakt een nieuwe quiz voor het quizspel in quizzen/, over een onderwerp of over een tekst in bronnen/. Gebruik dit als de gebruiker een nieuwe quiz, nieuwe quizvragen of vragen over een tekst vraagt.
argument-hint: een onderwerp (zoals sport) of een bestand in bronnen/ (zoals bronnen/atomium.md)
---

# Een nieuwe quiz maken

1. Lees quizzen/algemeen.json als voorbeeld van de vorm. Lees geen andere quizzen.
2. Maak een nieuw bestand quizzen/<naam>.json. De naam is het onderwerp in kleine
   letters, zonder spaties (alleen a-z, cijfers, - en _), zoals quizzen/sport.json.
   Bestaat het bestand al, overschrijf het dan niet: vraag een andere naam.
3. De vorm: { "bron": "...", "rondes": [ [10 vragen], [10 vragen] ] }.
   Elke vraag: { "vraag": "...", "antwoorden": [4 antwoorden], "juist": 0 tot 3 }.
   Precies één juist antwoord per vraag, en het juiste antwoord staat niet altijd
   op dezelfde plaats. Eenvoudige vragen, in het Nederlands.
4. Gaat de quiz over een tekst in bronnen/:
   - Elk juist antwoord moet letterlijk in die tekst staan. Verzin niets en gebruik
     niets wat je zelf weet.
   - Zet in "bron" de bron en de licentie die bovenaan de tekst staan.
   - Gaat de quiz over een onderwerp, zet dan in "bron": "eigen vragen".
5. Voer `node tests/test.js` uit.
6. Verander geen andere bestanden en maak geen commit. Geef in je antwoord voor
   elke vraag het juiste antwoord, en bij een tekst de zin waar het staat.
