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
