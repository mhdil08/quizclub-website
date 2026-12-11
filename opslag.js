// scores van het quizspel opslaan (zie README.md, "Quizspel")
import fs from 'fs';
import { controleerScores } from './quiz.js';

// bewaart de scores in bestand, als ze goed zijn (zie controleerScores)
// geeft een melding terug als ze niet goed zijn: dan blijft het bestand onveranderd
// geeft null terug als ze bewaard zijn
// alleen naam, r1 en r2 worden bewaard, de naam zonder spaties vooraan en achteraan
export function bewaarScores(lijst, bestand) {
  let melding = controleerScores(lijst);
  if (melding) {
    return melding;
  }
  let schoon = [];
  for (let i = 0; i < lijst.length; i++) {
    schoon.push({ naam: lijst[i].naam.trim(), r1: lijst[i].r1, r2: lijst[i].r2 });
  }
  fs.writeFileSync(bestand, JSON.stringify(schoon, null, 2) + '\n');
  return null;
}
