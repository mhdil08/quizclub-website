// tests voor stats.js, zonder test framework
// de verwachte waarden komen uit de regels van de quiz in README.md
// uitvoeren: node tests/test.js
import { getTot, medaille, winnaar, aantalGeslaagd, gemiddelde, meestVerbeterd } from '../stats.js';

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

console.log('');
console.log(geslaagd + ' OK, ' + mislukt + ' FOUT');
