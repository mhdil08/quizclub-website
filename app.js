// quizclub website
// alles staat hier, dan moet je niet zoeken
import http from 'http';
import fs from 'fs';
import { getTot, medaille, winnaar, aantalGeslaagd, gemiddelde, meestVerbeterd } from './stats.js';
import { bewaarScores } from './opslag.js';
import { veilig } from './html.js';
import { lijstQuizzen, leesQuiz } from './quizzen.js';

const SITE_CODE = process.env.SITE_CODE;
if (!SITE_CODE) {
  console.log('SITE_CODE ontbreekt!! zie README');
  process.exit(1);
}

let data = JSON.parse(fs.readFileSync('data/scores.json', 'utf8'));
console.log('data geladen', data.length);

// POST /quiz/scores: de scores van het quizspel vervangen data/scores.json
function ontvangScores(req, res) {
  let body = '';
  let teGroot = false;
  req.on('data', function (stuk) {
    body += stuk;
    if (body.length > 10000) teGroot = true;
  });
  req.on('end', function () {
    let melding = null;
    if (teGroot) {
      melding = 'Te veel gegevens.';
    } else {
      try {
        melding = bewaarScores(JSON.parse(body), 'data/scores.json');
      } catch (e) {
        melding = 'Geen geldige JSON.';
      }
    }
    res.writeHead(melding ? 400 : 200, { 'Content-Type': 'application/json; charset=utf-8' });
    if (melding) {
      res.end(JSON.stringify({ fout: melding }));
      return;
    }
    // de eerste pagina toont meteen de nieuwe scores
    data = JSON.parse(fs.readFileSync('data/scores.json', 'utf8'));
    res.end(JSON.stringify({ ok: true }));
  });
}

function leesArchief() {
  let tekst = fs.readFileSync('data/uitslagen.csv', 'utf8');
  let regels = tekst.split('\n');
  let res = [];
  for (let i = 1; i < regels.length; i++) {
    let d = regels[i].split(',');
    if (d.length < 4) continue;
    res.push({ datum: d[0], naam: d[1], r1: Number(d[2]), r2: Number(d[3]) });
  }
  return res;
}

function kop(titel) {
  return '<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><title>' + titel +
    '</title><link rel="stylesheet" href="/style.css">' +
    '<link rel="stylesheet" href="/winter.css"></head><body>' +
    '<nav><a href="/">Laatste quizavond</a> <a href="/archief">Archief</a> <a href="/quiz">Quiz</a></nav>';
}

function voet() {
  return '<footer>Quizclub - de code van deze website staat onder de MIT-licentie (zie LICENSE)</footer></body></html>';
}

const server = http.createServer(function (req, res) {
  console.log(req.url);
  let url = new URL(req.url, 'http://localhost');

  if (url.pathname == '/') {
    let html = kop('Quizavond december');
    html += '<h1>Quizavond december</h1>';
    html += '<table><tr><th>Naam</th><th>Ronde 1</th><th>Ronde 2</th><th>Totaal</th><th>Medaille</th></tr>';
    for (let i = 0; i < data.length; i++) {
      let p = data[i];
      let t = getTot(p);
      let kleur = t >= 20 ? 'groen' : 'rood';
      html += '<tr class="' + kleur + '"><td>' + veilig(p.naam) + '</td><td>' + (p.r1 ?? 0) + '</td><td>' + (p.r2 ?? 0) +
        '</td><td>' + t + '</td><td>' + medaille(t) + '</td></tr>';
    }
    html += '</table>';
    let w = winnaar(data);
    html += '<p class="winnaar">Winnaar: ' + veilig(w.naam) + ' (' + getTot(w) + ')</p>';
    let mv = meestVerbeterd(data);
    if (mv) {
      html += '<p>Meest verbeterd: ' + veilig(mv.speler.naam) + ' (+' + mv.vooruitgang + ')</p>';
    } else {
      html += '<p>Meest verbeterd: niemand</p>';
    }
    html += '<p>Geslaagd: ' + aantalGeslaagd(data) + ' van ' + data.length + '</p>';
    html += '<p>Gemiddelde: ' + gemiddelde(data) + '</p>';
    html += voet();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } else if (url.pathname == '/archief') {
    let arch = leesArchief();
    let spelers = {};
    for (let i = 0; i < arch.length; i++) {
      let r = arch[i];
      if (!spelers[r.naam]) spelers[r.naam] = { avonden: 0, goud: 0 };
      spelers[r.naam].avonden++;
      if (medaille(getTot(r)) == 'goud') spelers[r.naam].goud++;
    }
    let namen = Object.keys(spelers).sort();
    let html = kop('Archief');
    html += '<h1>Archief sinds 2017</h1><table><tr><th>Speler</th><th>Quizavonden</th><th>Goud</th></tr>';
    for (let i = 0; i < namen.length; i++) {
      let n = namen[i];
      html += '<tr><td><a href="/speler?naam=' + n + '">' + n + '</a></td><td>' + spelers[n].avonden +
        '</td><td>' + spelers[n].goud + '</td></tr>';
    }
    html += '</table>' + voet();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } else if (url.pathname == '/speler') {
    let naam = url.searchParams.get('naam');
    let arch = leesArchief();
    let html = kop('Speler');
    html += '<h1>Resultaten van ' + naam + '</h1><table><tr><th>Datum</th><th>Ronde 1</th><th>Ronde 2</th><th>Totaal</th></tr>';
    for (let i = 0; i < arch.length; i++) {
      if (arch[i].naam == naam) {
        let t = getTot(arch[i]);
        html += '<tr><td>' + arch[i].datum + '</td><td>' + arch[i].r1 + '</td><td>' + arch[i].r2 + '</td><td>' + t + '</td></tr>';
      }
    }
    html += '</table>' + voet();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } else if (url.pathname == '/quiz/scores' && req.method == 'POST') {
    ontvangScores(req, res);
  } else if (url.pathname == '/quiz') {
    // de pagina zelf maakt public/quiz-pagina.js; hier staat geen tekst van spelers
    let html = kop('Quiz');
    html += '<h1>Quiz</h1><div id="quiz"><p>De quiz wordt geladen...</p></div>';
    html += '<script type="module" src="/quiz-pagina.js"></script>';
    html += voet();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } else if (url.pathname == '/quiz.js') {
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
    res.end(fs.readFileSync('quiz.js'));
  } else if (url.pathname == '/quiz-pagina.js') {
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
    res.end(fs.readFileSync('public/quiz-pagina.js'));
  } else if (url.pathname == '/quizzen.json') {
    // de lijst van de quizzen in quizzen/, voor de startpagina van /quiz
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(lijstQuizzen('quizzen')));
  } else if (url.pathname == '/quiz/vragen') {
    // de vragen van één quiz: /quiz/vragen?naam=algemeen
    let inhoud = leesQuiz('quizzen', url.searchParams.get('naam'));
    if (inhoud == null) {
      res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ fout: 'Deze quiz bestaat niet.' }));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(inhoud);
  } else if (url.pathname == '/admin/publiceer') {
    console.log('publiceren');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(kop('Publiceren') + '<p>Uitslag verstuurd naar de website van de club.</p>' + voet());
  } else if (url.pathname == '/style.css') {
    res.writeHead(200, { 'Content-Type': 'text/css' });
    res.end(fs.readFileSync('public/style.css'));
  } else if (url.pathname == '/winter.css') {
    res.writeHead(200, { 'Content-Type': 'text/css' });
    res.end(fs.readFileSync('public/winter.css'));
  } else {
    res.writeHead(404);
    res.end('niet gevonden');
  }
});

// alleen op deze computer bereikbaar (127.0.0.1), niet vanaf het netwerk
server.listen(3000, '127.0.0.1');
console.log('server draait op http://localhost:3000');
