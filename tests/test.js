// tests voor stats.js, quiz.js, opslag.js, html.js en quizzen.js, zonder test framework
// de verwachte waarden komen uit de regels van de quiz in README.md
// uitvoeren: node tests/test.js
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { getTot, medaille, winnaar, aantalGeslaagd, gemiddelde, meestVerbeterd } from '../stats.js';
import { controleerNamen, rondeScore, controleerScores, nieuwSpel, huidigeVraag, beantwoord, spelerStopt, uitslag } from '../quiz.js';
import { bewaarScores } from '../opslag.js';
import { veilig } from '../html.js';
import { lijstQuizzen, leesQuiz, geldigeQuizNaam } from '../quizzen.js';

let geslaagd = 0;
let mislukt = 0;

function check(naam, gekregen, verwacht) {
  if (gekregen === verwacht) {
    console.log('OK   ' + naam);
    geslaagd++;
  } else {
    console.log('FOUT ' + naam + ' (verwacht: ' + verwacht + ', gekregen: ' + gekregen + ')');
    mislukt++;
  }
}

// totaal = ronde 1 + ronde 2
check('totaal 14 + 17', getTot({ naam: 'A', r1: 14, r2: 17 }), 31);
check('totaal 0 + 0', getTot({ naam: 'A', r1: 0, r2: 0 }), 0);
check('totaal 20 + 20', getTot({ naam: 'A', r1: 20, r2: 20 }), 40);

// een gemiste ronde telt als 0
check('gemiste ronde 2 (null)', getTot({ naam: 'Sara', r1: 18, r2: null }), 18);
check('gemiste ronde 1 (null)', getTot({ naam: 'Sara', r1: null, r2: 15 }), 15);

// medailles: goud vanaf 35, zilver vanaf 30, brons vanaf 25
check('medaille bij 40', medaille(40), 'goud');
check('medaille bij precies 35', medaille(35), 'goud');
check('medaille bij 34', medaille(34), 'zilver');
check('medaille bij precies 30', medaille(30), 'zilver');
check('medaille bij 29', medaille(29), 'brons');
check('medaille bij precies 25', medaille(25), 'brons');
check('medaille bij 24', medaille(24), '');

// winnaar = hoogste totaal
let lijst1 = [
  { naam: 'A', r1: 10, r2: 10 },
  { naam: 'B', r1: 18, r2: 17 },
  { naam: 'C', r1: 15, r2: 15 },
];
check('winnaar met hoogste totaal', winnaar(lijst1).naam, 'B');

// gelijk totaal: de hoogste score in ronde 2 wint
let lijst2 = [
  { naam: 'A', r1: 20, r2: 10 },
  { naam: 'B', r1: 10, r2: 20 },
];
check('gelijk totaal, hoogste ronde 2 wint', winnaar(lijst2).naam, 'B');

// gelijk totaal en gelijke ronde 2: de eerste in de lijst wint
let lijst3 = [
  { naam: 'A', r1: 15, r2: 15 },
  { naam: 'B', r1: 15, r2: 15 },
];
check('gelijk totaal en ronde 2, eerste wint', winnaar(lijst3).naam, 'A');

// geslaagd met een totaal van minstens 20
let lijst4 = [
  { naam: 'A', r1: 10, r2: 10 }, // 20: geslaagd
  { naam: 'B', r1: 10, r2: 9 },  // 19: niet geslaagd
  { naam: 'C', r1: 18, r2: 17 }, // 35: geslaagd
];
check('aantal geslaagden (grens 20)', aantalGeslaagd(lijst4), 2);
check('aantal geslaagden met gemiste ronde', aantalGeslaagd([{ naam: 'Sara', r1: 18, r2: null }]), 0);

// gemiddelde = alle totalen samen, gedeeld door het aantal spelers
let lijst5 = [
  { naam: 'A', r1: 10, r2: 10 }, // 20
  { naam: 'B', r1: 15, r2: 15 }, // 30
  { naam: 'C', r1: 20, r2: 20 }, // 40
];
check('gemiddelde van drie spelers', gemiddelde(lijst5), 30);

// meest verbeterd: grootste vooruitgang van ronde 1 naar ronde 2 (ronde 2 min ronde 1)
let lijst6 = [
  { naam: 'A', r1: 10, r2: 12 }, // +2
  { naam: 'B', r1: 9, r2: 15 },  // +6
  { naam: 'C', r1: 15, r2: 14 }, // -1
];
check('meest verbeterd: naam', meestVerbeterd(lijst6).speler.naam, 'B');
check('meest verbeterd: vooruitgang', meestVerbeterd(lijst6).vooruitgang, 6);

// gelijke vooruitgang: de eerste in de lijst
let lijst7 = [
  { naam: 'A', r1: 10, r2: 11 }, // +1
  { naam: 'B', r1: 8, r2: 12 },  // +4
  { naam: 'C', r1: 5, r2: 9 },   // +4
];
check('meest verbeterd bij gelijke vooruitgang, eerste wint', meestVerbeterd(lijst7).speler.naam, 'B');

// niemand ging vooruit: niemand
let lijst8 = [
  { naam: 'A', r1: 10, r2: 10 }, // 0
  { naam: 'B', r1: 12, r2: 8 },  // -4
];
check('meest verbeterd: niemand ging vooruit', meestVerbeterd(lijst8), null);

// een gemiste ronde telt als 0
let lijst9 = [
  { naam: 'A', r1: 10, r2: 13 },   // +3
  { naam: 'Sara', r1: null, r2: 15 }, // 15 - 0 = +15
];
check('meest verbeterd met gemiste ronde 1', meestVerbeterd(lijst9).speler.naam, 'Sara');
check('meest verbeterd met gemiste ronde 1: vooruitgang', meestVerbeterd(lijst9).vooruitgang, 15);
let lijst10 = [
  { naam: 'Sara', r1: 18, r2: null }, // 0 - 18 = -18
  { naam: 'A', r1: 10, r2: 11 },      // +1
];
check('meest verbeterd met gemiste ronde 2', meestVerbeterd(lijst10).speler.naam, 'A');

// ---- quizspel (README.md, "Quizspel") ----

// een juist antwoord is 2 punten, een fout antwoord 0
let tienVragen = [];
for (let i = 0; i < 10; i++) tienVragen.push({ vraag: 'v' + i, antwoorden: ['a', 'b', 'c', 'd'], juist: i % 4 });
let alleJuist = tienVragen.map(v => v.juist);
let alleFout = tienVragen.map(v => (v.juist + 1) % 4);
let zevenJuist = alleJuist.slice(0, 7).concat(alleFout.slice(7));
check('ronde: 10 juist = 20', rondeScore(alleJuist, tienVragen), 20);
check('ronde: 0 juist = 0', rondeScore(alleFout, tienVragen), 0);
check('ronde: 7 juist = 14', rondeScore(zevenJuist, tienVragen), 14);

// namen: 1 tot 10 spelers, geen lege naam, geen twee keer dezelfde naam
check('namen: 1 speler is goed', controleerNamen(['Sara']), null);
check('namen: 10 spelers is goed', controleerNamen(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']), null);
check('namen: geen enkele speler geeft een melding', controleerNamen([]) !== null, true);
check('namen: 11 spelers geeft een melding', controleerNamen(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K']) !== null, true);
check('namen: lege naam geeft een melding', controleerNamen(['Sara', '']) !== null, true);
check('namen: alleen spaties geeft een melding', controleerNamen(['Sara', '   ']) !== null, true);
check('namen: twee keer dezelfde naam geeft een melding', controleerNamen(['Sara', 'Milan', 'Sara']) !== null, true);
check('namen: Sara en sara is dezelfde naam', controleerNamen(['Sara', 'sara']) !== null, true);
check('namen: spaties tellen niet mee', controleerNamen(['Sara', ' Sara ']) !== null, true);

// scores voor de server: gehele getallen van 0 tot en met 20, of null; minstens 1 speler
check('scores: 0, 20 en null zijn goed', controleerScores([{ naam: 'A', r1: 0, r2: 20 }, { naam: 'B', r1: 14, r2: null }]), null);
check('scores: geen enkele speler is fout', controleerScores([]) !== null, true);
check('scores: 21 is fout', controleerScores([{ naam: 'A', r1: 21, r2: 10 }]) !== null, true);
check('scores: -1 is fout', controleerScores([{ naam: 'A', r1: 10, r2: -1 }]) !== null, true);
check('scores: 12.5 is fout', controleerScores([{ naam: 'A', r1: 12.5, r2: 10 }]) !== null, true);
check('scores: tekst "12" is fout', controleerScores([{ naam: 'A', r1: '12', r2: 10 }]) !== null, true);
check('scores: ontbrekende ronde is fout', controleerScores([{ naam: 'A', r1: 10 }]) !== null, true);

// elke quiz in quizzen/: 2 rondes van 10 vragen, elk 4 antwoorden en een geldig juist antwoord
const quizMap = fileURLToPath(new URL('../quizzen/', import.meta.url));
let alleQuizzen = lijstQuizzen(quizMap);
check('quizzen/: algemeen staat in de lijst', alleQuizzen.includes('algemeen'), true);
check('quizzen/: elk .json-bestand staat in de lijst', alleQuizzen.length, fs.readdirSync(quizMap).filter(b => b.endsWith('.json')).length);
for (let quiz of alleQuizzen) {
  let vragen = JSON.parse(leesQuiz(quizMap, quiz));
  check(quiz + '.json: 2 rondes', vragen.rondes.length, 2);
  for (let r = 0; r < vragen.rondes.length; r++) {
    let ronde = vragen.rondes[r];
    check(quiz + '.json: ronde ' + (r + 1) + ' heeft 10 vragen', ronde.length, 10);
    let fouten = 0;
    for (let v of ronde) {
      let goed = typeof v.vraag == 'string' && v.vraag != '' && Array.isArray(v.antwoorden) &&
        v.antwoorden.length == 4 && Number.isInteger(v.juist) && v.juist >= 0 && v.juist <= 3;
      if (!goed) fouten++;
    }
    check(quiz + '.json: ronde ' + (r + 1) + ' elke vraag 4 antwoorden en een juist antwoord', fouten, 0);
  }
}

// ---- de lijst van de quizzen (README.md, "Quizspel") ----
// een eigen tijdelijke map met quizbestanden, zodat quizzen/ niet verandert
let quizTestMap = fs.mkdtempSync(path.join(os.tmpdir(), 'quizzen-'));
fs.writeFileSync(path.join(quizTestMap, 'sport.json'), '{"rondes":[]}');
fs.writeFileSync(path.join(quizTestMap, 'algemeen.json'), '{"rondes":[[]]}');
fs.writeFileSync(path.join(quizTestMap, 'notities.txt'), 'geen quiz');
fs.writeFileSync(path.join(quizTestMap, 'Met Spatie.json'), '{}');
check('quizlijst: alleen .json met een geldige naam, alfabetisch', JSON.stringify(lijstQuizzen(quizTestMap)), JSON.stringify(['algemeen', 'sport']));
check('quizlijst: een quiz lezen geeft de inhoud van het bestand', leesQuiz(quizTestMap, 'sport'), '{"rondes":[]}');
check('quizlijst: een quiz die niet bestaat geeft null', leesQuiz(quizTestMap, 'geschiedenis'), null);
check('quizlijst: een .txt-bestand is geen quiz', leesQuiz(quizTestMap, 'notities'), null);
check('quizlijst: ../ in de naam geeft null', leesQuiz(quizTestMap, '../package'), null);
check('quizlijst: geen naam geeft null', leesQuiz(quizTestMap, null), null);
check('quiznaam: algemeen is goed', geldigeQuizNaam('algemeen'), true);
check('quiznaam: kleine letters, cijfers, - en _ zijn goed', geldigeQuizNaam('sport_2-b'), true);
check('quiznaam: een punt is fout', geldigeQuizNaam('a.b'), false);
check('quiznaam: / is fout', geldigeQuizNaam('a/b'), false);
check('quiznaam: hoofdletters zijn fout', geldigeQuizNaam('Sport'), false);
check('quiznaam: leeg is fout', geldigeQuizNaam(''), false);
fs.rmSync(quizTestMap, { recursive: true });

// ---- spelverloop (README.md, "Quizspel") ----
// eigen testvragen: 2 rondes van 10, het juiste antwoord is altijd 0
let testRondes = [tienVragen.map(v => ({ ...v, juist: 0 })), tienVragen.map(v => ({ ...v, juist: 0 }))];

// een speler beantwoordt een hele ronde: aantalJuist keer antwoord 0, de rest antwoord 1
function speelRonde(spel, aantalJuist) {
  for (let i = 0; i < 10; i++) beantwoord(spel, i < aantalJuist ? 0 : 1);
}

// om de beurt: na 10 antwoorden is de volgende speler aan de beurt
let spel1 = nieuwSpel(['Amira', 'Jonas'], testRondes);
check('start: eerste speler, ronde 1, vraag 1', huidigeVraag(spel1).naam + ' ' + huidigeVraag(spel1).ronde + ' ' + huidigeVraag(spel1).nummer, 'Amira 1 1');
for (let i = 0; i < 9; i++) beantwoord(spel1, 0);
check('na 9 antwoorden nog dezelfde speler, vraag 10', huidigeVraag(spel1).naam + ' ' + huidigeVraag(spel1).nummer, 'Amira 10');
beantwoord(spel1, 0);
check('na 10 antwoorden de volgende speler, vraag 1', huidigeVraag(spel1).naam + ' ' + huidigeVraag(spel1).nummer, 'Jonas 1');
check('na een volledige ronde staat de score: 10 juist = 20', spel1.spelers[0].r1, 20);

// na de laatste speler komt ronde 2, na ronde 2 is het spel klaar
speelRonde(spel1, 3); // Jonas ronde 1: 6
check('na de laatste speler: ronde 2 met de eerste speler', huidigeVraag(spel1).naam + ' ' + huidigeVraag(spel1).ronde, 'Amira 2');
speelRonde(spel1, 5); // Amira ronde 2: 10
check('ronde 2: daarna de tweede speler', huidigeVraag(spel1).naam + ' ' + huidigeVraag(spel1).ronde, 'Jonas 2');
speelRonde(spel1, 10); // Jonas ronde 2: 20
check('na ronde 2 is het spel klaar', spel1.klaar, true);
check('na ronde 2 geen vraag meer', huidigeVraag(spel1), null);
check('uitslag na een volledig spel', JSON.stringify(uitslag(spel1)),
  JSON.stringify([{ naam: 'Amira', r1: 20, r2: 10 }, { naam: 'Jonas', r1: 6, r2: 20 }]));

// namen: spaties vooraan en achteraan vallen weg; foute namen: het spel start niet
check('namen zonder spaties in de uitslag', uitslag(nieuwSpel([' Sara '], testRondes))[0].naam, 'Sara');
let startFout = null;
try { nieuwSpel(['Sara', 'sara'], testRondes); } catch (e) { startFout = e.message; }
check('dezelfde naam twee keer: het spel start niet', startFout !== null, true);
startFout = null;
try { nieuwSpel([], testRondes); } catch (e) { startFout = e.message; }
check('geen enkele speler: het spel start niet', startFout !== null, true);

// speler stopt halverwege ronde 1: r1 en r2 null, en hij wordt overgeslagen
let spel2 = nieuwSpel(['A', 'B', 'C'], testRondes);
speelRonde(spel2, 4);           // A ronde 1: 8
for (let i = 0; i < 5; i++) beantwoord(spel2, 0);
spelerStopt(spel2);             // B stopt na 5 vragen
check('speler stopt: de volgende speler is aan de beurt', huidigeVraag(spel2).naam + ' ' + huidigeVraag(spel2).nummer, 'C 1');
speelRonde(spel2, 6);           // C ronde 1: 12
check('ronde 2 begint met de eerste speler', huidigeVraag(spel2).naam, 'A');
speelRonde(spel2, 7);           // A ronde 2: 14
check('ronde 2: wie stopte wordt overgeslagen', huidigeVraag(spel2).naam, 'C');
speelRonde(spel2, 8);           // C ronde 2: 16
check('spel klaar zonder de gestopte speler', spel2.klaar, true);
check('stopt in ronde 1: r1 en r2 null', JSON.stringify(uitslag(spel2)[1]), JSON.stringify({ naam: 'B', r1: null, r2: null }));
check('uitslag met gestopte speler (volgorde van de start)', JSON.stringify(uitslag(spel2)),
  JSON.stringify([{ naam: 'A', r1: 8, r2: 14 }, { naam: 'B', r1: null, r2: null }, { naam: 'C', r1: 12, r2: 16 }]));

// speler stopt in ronde 2: ronde 1 blijft staan, ronde 2 is null
let spel3 = nieuwSpel(['A', 'B'], testRondes);
speelRonde(spel3, 9);           // A ronde 1: 18
speelRonde(spel3, 5);           // B ronde 1: 10
for (let i = 0; i < 3; i++) beantwoord(spel3, 0);
spelerStopt(spel3);             // A stopt in ronde 2
check('stopt in ronde 2: de volgende speler', huidigeVraag(spel3).naam + ' ' + huidigeVraag(spel3).ronde, 'B 2');
speelRonde(spel3, 6);           // B ronde 2: 12
check('stopt in ronde 2: r1 blijft, r2 null', JSON.stringify(uitslag(spel3)[0]), JSON.stringify({ naam: 'A', r1: 18, r2: null }));
check('stopt in ronde 2: gemiste ronde telt als 0 in het totaal', getTot(uitslag(spel3)[0]), 18);
check('stopt in ronde 2: de uitslag is geldig voor de server', controleerScores(uitslag(spel3)), null);

// iedereen stopt: het spel is klaar
let spel4 = nieuwSpel(['A'], testRondes);
spelerStopt(spel4);
check('enige speler stopt: spel klaar', spel4.klaar, true);
check('enige speler stopt: r1 en r2 null', JSON.stringify(uitslag(spel4)), JSON.stringify([{ naam: 'A', r1: null, r2: null }]));

// gelijke stand: de regels van het scorebord (hoogste ronde 2, dan de eerste in de lijst)
let spel5 = nieuwSpel(['A', 'B', 'C'], testRondes);
speelRonde(spel5, 9); speelRonde(spel5, 6); speelRonde(spel5, 6);   // ronde 1: 18, 12, 12
speelRonde(spel5, 6); speelRonde(spel5, 9); speelRonde(spel5, 9);   // ronde 2: 12, 18, 18
check('gelijke stand: hoogste ronde 2 wint, dan de eerste in de lijst', winnaar(uitslag(spel5)).naam, 'B');

// ---- scores opslaan (README.md, "Quizspel") ----
// op een tijdelijk bestand, nooit op data/scores.json
let tijdelijkeMap = fs.mkdtempSync(path.join(os.tmpdir(), 'quiz-test-'));
let tijdelijk = path.join(tijdelijkeMap, 'scores.json');
let oudeInhoud = '[{"naam":"Oud","r1":1,"r2":2}]';

// goede scores vervangen het bestand
fs.writeFileSync(tijdelijk, oudeInhoud);
let goed = [{ naam: 'Amira', r1: 20, r2: 10 }, { naam: 'Jonas', r1: 6, r2: null }];
check('opslaan: goede scores geven geen melding', bewaarScores(goed, tijdelijk), null);
check('opslaan: het bestand bevat de nieuwe scores', JSON.stringify(JSON.parse(fs.readFileSync(tijdelijk, 'utf8'))), JSON.stringify(goed));

// alleen naam, r1 en r2 worden bewaard, de naam zonder spaties
bewaarScores([{ naam: ' Sara ', r1: 18, r2: null, extra: 'x' }], tijdelijk);
check('opslaan: alleen naam, r1 en r2, naam zonder spaties', JSON.stringify(JSON.parse(fs.readFileSync(tijdelijk, 'utf8'))),
  JSON.stringify([{ naam: 'Sara', r1: 18, r2: null }]));

// foute scores of geen enkele speler: niets bewaren en een fout geven
let fouteLijsten = [
  ['score 21', [{ naam: 'A', r1: 21, r2: 10 }]],
  ['score -1', [{ naam: 'A', r1: 10, r2: -1 }]],
  ['geen enkele speler', []],
  ['geen lijst', { naam: 'A', r1: 10, r2: 10 }],
];
for (let [naam, lijst] of fouteLijsten) {
  fs.writeFileSync(tijdelijk, oudeInhoud);
  check('opslaan met ' + naam + ': een melding', bewaarScores(lijst, tijdelijk) !== null, true);
  check('opslaan met ' + naam + ': bestand onveranderd', fs.readFileSync(tijdelijk, 'utf8'), oudeInhoud);
}
fs.rmSync(tijdelijkeMap, { recursive: true });

// ---- namen veilig in de HTML ----
check('veilig: <script> wordt gewone tekst', veilig('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;');
check('veilig: & " en \' worden gewone tekst', veilig('Tom & "Jerry" \'x\''), 'Tom &amp; &quot;Jerry&quot; &#39;x&#39;');
check('veilig: een gewone naam blijft hetzelfde', veilig('Amira'), 'Amira');

console.log('');
console.log(geslaagd + ' OK, ' + mislukt + ' FOUT');
