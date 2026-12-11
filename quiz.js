// regels van het quizspel (zie README.md, "Quizspel")
// geen fs of http hier: de browser laadt dit bestand later ook

export const MAX_SPELERS = 10;
export const PUNTEN_PER_JUIST = 2;

// geeft een melding terug als de namen niet goed zijn, anders null
// spaties vooraan en achteraan tellen niet mee, "Sara" en "sara" zijn dezelfde naam
export function controleerNamen(namen) {
  if (!Array.isArray(namen) || namen.length == 0) {
    return 'Geef minstens 1 speler in.';
  }
  if (namen.length > MAX_SPELERS) {
    return 'Hoogstens ' + MAX_SPELERS + ' spelers.';
  }
  let gezien = [];
  for (let i = 0; i < namen.length; i++) {
    let naam = String(namen[i] ?? '').trim();
    if (naam == '') {
      return 'Een naam is leeg.';
    }
    let klein = naam.toLowerCase();
    if (gezien.includes(klein)) {
      return 'De naam ' + naam + ' staat er twee keer in.';
    }
    gezien.push(klein);
  }
  return null;
}

// score van één ronde: 2 punten per juist antwoord, 0 per fout antwoord
// antwoorden[i] is het nummer van het gekozen antwoord bij vragen[i]
export function rondeScore(antwoorden, vragen) {
  let score = 0;
  for (let i = 0; i < vragen.length; i++) {
    if (antwoorden[i] === vragen[i].juist) {
      score += PUNTEN_PER_JUIST;
    }
  }
  return score;
}

function geldigeRonde(r) {
  return r === null || (Number.isInteger(r) && r >= 0 && r <= 20);
}

// controle voor de server: geeft een melding terug als de scores niet goed zijn, anders null
// een ronde is een geheel getal van 0 tot en met 20, of null (gemiste ronde)
export function controleerScores(lijst) {
  if (!Array.isArray(lijst) || lijst.length == 0) {
    return 'Geen enkele speler.';
  }
  for (let i = 0; i < lijst.length; i++) {
    let p = lijst[i];
    if (p == null || typeof p.naam != 'string' || p.naam.trim() == '') {
      return 'Speler ' + (i + 1) + ' heeft geen naam.';
    }
    if (!geldigeRonde(p.r1) || !geldigeRonde(p.r2)) {
      return 'Score van ' + p.naam + ' moet een geheel getal van 0 tot 20 zijn, of null.';
    }
  }
  return null;
}

// ---- spelverloop ----
// de spelers spelen om de beurt: speler 1 beantwoordt de 10 vragen van ronde 1, dan speler 2, ...
// daarna komt ronde 2. Een ronde die nog niet (volledig) gespeeld is, blijft null.

// rondes = de rondes van een quiz uit quizzen/, bv. quizzen/algemeen.json (vragen.rondes)
// geeft een fout als de namen niet goed zijn (zie controleerNamen)
export function nieuwSpel(namen, rondes) {
  let melding = controleerNamen(namen);
  if (melding) {
    throw new Error(melding);
  }
  let spelers = [];
  for (let i = 0; i < namen.length; i++) {
    spelers.push({ naam: String(namen[i]).trim(), r1: null, r2: null, gestopt: false });
  }
  return { rondes: rondes, spelers: spelers, ronde: 0, speler: 0, antwoorden: [], klaar: false };
}

// welke vraag nu aan de beurt is, of null als het spel klaar is
export function huidigeVraag(spel) {
  if (spel.klaar) return null;
  return {
    naam: spel.spelers[spel.speler].naam,
    ronde: spel.ronde + 1,
    nummer: spel.antwoorden.length + 1,
    vraag: spel.rondes[spel.ronde][spel.antwoorden.length],
  };
}

// de huidige speler kiest antwoord nummer keuze (0 tot 3)
// na de laatste vraag van de ronde krijgt hij zijn score en gaat de beurt verder
export function beantwoord(spel, keuze) {
  if (spel.klaar) return spel;
  let vragen = spel.rondes[spel.ronde];
  spel.antwoorden.push(keuze);
  if (spel.antwoorden.length == vragen.length) {
    let score = rondeScore(spel.antwoorden, vragen);
    if (spel.ronde == 0) {
      spel.spelers[spel.speler].r1 = score;
    } else {
      spel.spelers[spel.speler].r2 = score;
    }
    volgendeBeurt(spel);
  }
  return spel;
}

// knop "Speler stopt": de ronde die hij niet volledig speelde blijft null (een gemiste ronde),
// en daarna wordt hij overgeslagen. Stopt hij in ronde 1, dan zijn r1 en r2 allebei null.
export function spelerStopt(spel) {
  if (spel.klaar) return spel;
  spel.spelers[spel.speler].gestopt = true;
  volgendeBeurt(spel);
  return spel;
}

// de volgende speler die niet gestopt is; na de laatste speler de volgende ronde
function volgendeBeurt(spel) {
  spel.antwoorden = [];
  let volgende = zoekSpeler(spel, spel.speler + 1);
  if (volgende != -1) {
    spel.speler = volgende;
    return;
  }
  spel.ronde++;
  let eerste = zoekSpeler(spel, 0);
  if (spel.ronde >= spel.rondes.length || eerste == -1) {
    spel.klaar = true;
    return;
  }
  spel.speler = eerste;
}

function zoekSpeler(spel, vanaf) {
  for (let i = vanaf; i < spel.spelers.length; i++) {
    if (!spel.spelers[i].gestopt) return i;
  }
  return -1;
}

// de scores voor het scorebord, in de volgorde van de start
export function uitslag(spel) {
  let lijst = [];
  for (let i = 0; i < spel.spelers.length; i++) {
    let p = spel.spelers[i];
    lijst.push({ naam: p.naam, r1: p.r1, r2: p.r2 });
  }
  return lijst;
}
