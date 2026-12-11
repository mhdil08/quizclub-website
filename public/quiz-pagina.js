// de pagina /quiz in de browser (zie README.md, "Quizspel")
// de regels staan in quiz.js; hier staat alleen wat je ziet en waarop je klikt
// tekst van spelers komt altijd via textContent op de pagina, nooit via innerHTML
import { MAX_SPELERS, controleerNamen, nieuwSpel, huidigeVraag, beantwoord, spelerStopt, uitslag } from '/quiz.js';

const vak = document.getElementById('quiz');
let quizzen = [];   // de namen van de quizzen in quizzen/ (van /quizzen.json)
let rondes = null;  // de rondes van de gekozen quiz
let spel = null;

// klein hulpje: maak een element met tekst (via textContent)
function maak(soort, tekst) {
  let el = document.createElement(soort);
  if (tekst !== undefined) el.textContent = tekst;
  return el;
}

function leegVak() {
  vak.replaceChildren();
}

// ---- scherm 1: de namen ----
function toonStart() {
  leegVak();
  let quizLabel = maak('label', 'Welke quiz? ');
  let keuze = maak('select');
  for (let naam of quizzen) {
    let optie = maak('option', naam);
    optie.value = naam;
    keuze.append(optie);
  }
  quizLabel.append(keuze);
  let quizP = maak('p');
  quizP.append(quizLabel);
  vak.append(quizP);

  vak.append(maak('p', 'Hoeveel spelers? (1 tot ' + MAX_SPELERS + ')'));
  let aantal = maak('input');
  aantal.type = 'number';
  aantal.min = 1;
  aantal.max = MAX_SPELERS;
  aantal.value = 2;
  vak.append(aantal);

  let namenVak = maak('div');
  vak.append(namenVak);

  function toonNaamvelden() {
    let n = Math.max(1, Math.min(MAX_SPELERS, Number(aantal.value) || 1));
    namenVak.replaceChildren();
    for (let i = 0; i < n; i++) {
      let label = maak('label', 'Speler ' + (i + 1) + ': ');
      let veld = maak('input');
      veld.type = 'text';
      veld.className = 'naam';
      label.append(veld);
      let p = maak('p');
      p.append(label);
      namenVak.append(p);
    }
  }
  aantal.addEventListener('change', toonNaamvelden);
  toonNaamvelden();

  let melding = maak('p');
  melding.className = 'melding';
  let start = maak('button', 'Start');
  start.addEventListener('click', async function () {
    let namen = [];
    for (let veld of namenVak.querySelectorAll('input.naam')) namen.push(veld.value);
    let fout = controleerNamen(namen);
    if (fout) {
      melding.textContent = fout;
      return;
    }
    // pas nu de vragen van de gekozen quiz ophalen
    start.disabled = true;
    melding.textContent = 'De vragen worden geladen...';
    try {
      let antwoord = await fetch('/quiz/vragen?naam=' + encodeURIComponent(keuze.value));
      if (!antwoord.ok) throw new Error('niet gevonden');
      rondes = (await antwoord.json()).rondes;
    } catch (e) {
      melding.textContent = 'De vragen van deze quiz konden niet geladen worden.';
      start.disabled = false;
      return;
    }
    spel = nieuwSpel(namen, rondes);
    toonVraag();
  });
  vak.append(start, melding);
}

// ---- scherm 2: een vraag ----
function toonVraag() {
  let nu = huidigeVraag(spel);
  if (nu == null) {
    toonEinde();
    return;
  }
  leegVak();
  vak.append(maak('h2', 'Ronde ' + nu.ronde + ': ' + nu.naam + ' is aan de beurt'));
  vak.append(maak('p', 'Vraag ' + nu.nummer + ' van ' + rondes[nu.ronde - 1].length));
  vak.append(maak('p', nu.vraag.vraag));

  let knoppen = maak('div');
  knoppen.className = 'antwoorden';
  for (let i = 0; i < nu.vraag.antwoorden.length; i++) {
    let knop = maak('button', nu.vraag.antwoorden[i]);
    knop.addEventListener('click', function () {
      beantwoord(spel, i);
      toonVraag();
    });
    knoppen.append(knop);
  }
  vak.append(knoppen);

  let stop = maak('button', 'Speler stopt');
  stop.className = 'stop';
  stop.addEventListener('click', function () {
    if (confirm(nu.naam + ' stopt: deze ronde telt niet mee en ' + nu.naam + ' speelt niet meer verder. Zeker?')) {
      spelerStopt(spel);
      toonVraag();
    }
  });
  vak.append(maak('p'), stop);
}

// ---- scherm 3: de uitslag en "Scores opslaan" ----
function toonEinde() {
  leegVak();
  vak.append(maak('h2', 'Klaar!'));
  let tabel = maak('table');
  let kop = maak('tr');
  kop.append(maak('th', 'Naam'), maak('th', 'Ronde 1'), maak('th', 'Ronde 2'));
  tabel.append(kop);
  let lijst = uitslag(spel);
  for (let p of lijst) {
    let rij = maak('tr');
    // een gemiste ronde (null) toont "gemist"; op de eerste pagina telt ze als 0
    rij.append(maak('td', p.naam), maak('td', p.r1 ?? 'gemist'), maak('td', p.r2 ?? 'gemist'));
    tabel.append(rij);
  }
  vak.append(tabel);

  let melding = maak('p');
  melding.className = 'melding';
  let opslaan = maak('button', 'Scores opslaan');
  opslaan.addEventListener('click', async function () {
    opslaan.disabled = true;
    melding.textContent = 'Bezig met opslaan...';
    try {
      let antwoord = await fetch('/quiz/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lijst),
      });
      let resultaat = await antwoord.json();
      if (antwoord.ok) {
        melding.textContent = 'De scores zijn opgeslagen. ';
        let link = maak('a', 'Bekijk het scorebord');
        link.href = '/';
        melding.append(link);
      } else {
        melding.textContent = 'Niet opgeslagen: ' + resultaat.fout;
        opslaan.disabled = false;
      }
    } catch (e) {
      melding.textContent = 'Niet opgeslagen: de server antwoordt niet.';
      opslaan.disabled = false;
    }
  });
  vak.append(opslaan, melding);
}

// ---- starten: eerst de lijst van de quizzen ophalen ----
try {
  let antwoord = await fetch('/quizzen.json');
  quizzen = await antwoord.json();
  if (quizzen.length == 0) {
    vak.textContent = 'Er staat geen enkele quiz in de map quizzen/.';
  } else {
    toonStart();
  }
} catch (e) {
  vak.textContent = 'De lijst van de quizzen kon niet geladen worden.';
}
