// de quizzen van het quizspel (zie README.md, "Quizspel")
// elke quiz is een bestand in de map quizzen/, bv. quizzen/algemeen.json
// de naam van een quiz is de bestandsnaam zonder .json
import fs from 'fs';
import path from 'path';

// een quiznaam bestaat alleen uit kleine letters, cijfers, - en _
// zo kan een naam als ../.env nooit een ander bestand openen
export function geldigeQuizNaam(naam) {
  return typeof naam == 'string' && /^[a-z0-9_-]+$/.test(naam);
}

// de namen van alle quizzen in map, alfabetisch
// bestanden die niet op .json eindigen of een ongeldige naam hebben, tellen niet mee
export function lijstQuizzen(map) {
  let namen = [];
  for (let bestand of fs.readdirSync(map)) {
    if (!bestand.endsWith('.json')) continue;
    let naam = bestand.slice(0, -'.json'.length);
    if (geldigeQuizNaam(naam)) namen.push(naam);
  }
  return namen.sort();
}

// de inhoud (tekst) van quiz naam uit map, of null als de naam ongeldig is of de quiz niet bestaat
export function leesQuiz(map, naam) {
  if (!geldigeQuizNaam(naam) || !lijstQuizzen(map).includes(naam)) {
    return null;
  }
  return fs.readFileSync(path.join(map, naam + '.json'), 'utf8');
}
