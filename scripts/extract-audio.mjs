import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function normalizeAudioKey(text) {
  return String(text || '')
    .trim()
    .replace(/\s+/g, ' ');
}

function hashText(text) {
  return crypto.createHash('sha1').update(text).digest('hex').slice(0, 10);
}

const MALE_SPEAKERS = new Set([
  'camarero',
  'david',
  'carlos',
  'javier',
  'profesor',
  'pablo',
  'frutero',
  'vecino',
  'seguridad',
]);

// Build a temporary single-file CJS bundle with esbuild so we import the exact TS data
const tmpEntry = path.join(rootDir, 'scripts', '.tmp-entry.ts');
const tmpBundle = path.join(rootDir, 'scripts', '.tmp-bundle.cjs');

fs.writeFileSync(
  tmpEntry,
  `
export { ALL_LESSONS } from '../src/data/curriculum';
export { LEVEL_EXAMS } from '../src/data/exams';
export { SPANISH_ALPHABET, MINIMAL_PAIR_SETS } from '../src/data/phonetics';
export { ALL_VOCAB_BANK_ITEMS } from '../src/data/vocabBank';
export { TUTOR_SESSIONS } from '../src/data/tutorSessions';
export { VERB_BANK } from '../src/data/conjugations';
export { ERROR_DETECTIVE_ITEMS } from '../src/data/errorDetective';
export { LISTENING_EXAMS, SPEAKING_EXAMS, WRITING_EXAMS } from '../src/data/skillExams';
`
);

try {
  execFileSync(
    path.join(rootDir, 'node_modules', '.bin', 'esbuild'),
    [tmpEntry, '--bundle', '--platform=node', '--format=cjs', `--outfile=${tmpBundle}`],
    { stdio: 'inherit' }
  );

  const data = await import(`file://${tmpBundle}`);
  const mod = data.default ?? data;

  const entries = new Map(); // normalizedText -> { text, voice }
  const add = (raw, voice = 'es-ES-ElviraNeural') => {
    const clean = normalizeAudioKey(raw);
    if (!clean) return;
    if (!entries.has(clean)) {
      entries.set(clean, { text: clean, voice });
    }
  };

  // 1. All 42 Lessons
  for (const lesson of mod.ALL_LESSONS) {
    for (const v of lesson.vocab) {
      add(v.article ? `${v.article} ${v.es}` : v.es, 'es-ES-ElviraNeural');
      add(v.exampleEs, 'es-ES-ElviraNeural');
    }
    for (const g of lesson.grammar) {
      for (const ex of g.examples) {
        add(ex.es, 'es-ES-ElviraNeural');
      }
    }
    lesson.dialogue.lines.forEach((line, idx) => {
      const sp = line.speaker.toLowerCase();
      const isMale = MALE_SPEAKERS.has(sp) || (sp === 'recepcionista' && idx % 2 === 1);
      add(line.es, isMale ? 'es-ES-AlvaroNeural' : 'es-ES-ElviraNeural');
    });
    for (const ex of lesson.exercises) {
      if (ex.audioText) add(ex.audioText, 'es-ES-AlvaroNeural');
      if (ex.type === 'speaking') add(ex.targetEs, 'es-ES-ElviraNeural');
      if (ex.type === 'dialogue-complete') add(ex.lineAEs, 'es-ES-AlvaroNeural');
      if (ex.type === 'matching') {
        for (const p of ex.pairs) {
          if (p.speakLeft) add(p.left.replace(/（.*?）/g, ''), 'es-ES-ElviraNeural');
        }
      }
    }
  }

  // 2. Exams (listening + writing sample answers)
  for (const exam of mod.LEVEL_EXAMS) {
    for (const l of exam.listening) {
      add(l.audioText, 'es-ES-AlvaroNeural');
    }
    add(exam.writing.sampleAnswerEs, 'es-ES-ElviraNeural');
  }

  // 3. Phonetics (alphabet + minimal pairs)
  for (const item of mod.SPANISH_ALPHABET) {
    add(item.example.split(' / ')[0], 'es-ES-ElviraNeural');
    add(item.example.replace(/\//g, ', '), 'es-ES-ElviraNeural');
  }
  for (const set of mod.MINIMAL_PAIR_SETS) {
    for (const p of set.pairs) {
      add(p.a, 'es-ES-ElviraNeural');
      add(p.b, 'es-ES-ElviraNeural');
    }
    if (set.pairs[0]) {
      add(`${set.pairs[0].a}, ${set.pairs[0].b}`, 'es-ES-ElviraNeural');
    }
  }

  // 4. Thematic Vocab Bank (480 words + examples)
  for (const item of mod.ALL_VOCAB_BANK_ITEMS) {
    add(item.article ? `${item.article} ${item.es}` : item.es, 'es-ES-ElviraNeural');
    add(item.exampleEs, 'es-ES-ElviraNeural');
  }

  // 5. Tutor sessions useful phrases
  for (const s of mod.TUTOR_SESSIONS) {
    for (const ph of s.usefulPhrases) {
      add(ph.es, 'es-ES-ElviraNeural');
    }
  }

  // 6. Conjugations example sentences + key forms test sentence
  for (const v of mod.VERB_BANK) {
    add(v.exampleEs, 'es-ES-ElviraNeural');
  }
  add('¡Hola! ¿Cómo estás? Vamos a aprender español.', 'es-ES-ElviraNeural');

  // 7. Error detective corrected sentences
  for (const item of mod.ERROR_DETECTIVE_ITEMS) {
    add(item.correctedSentenceEs, 'es-ES-ElviraNeural');
  }

  // 8. Standalone skill exams (Listening scripts, Speaking targets, Writing sample answers)
  mod.LISTENING_EXAMS.forEach((exam, idx) => {
    add(exam.audioScriptEs, idx % 2 === 0 ? 'es-ES-ElviraNeural' : 'es-ES-AlvaroNeural');
  });
  for (const exam of mod.SPEAKING_EXAMS) {
    for (const task of exam.tasks) {
      add(task.targetEs, 'es-ES-ElviraNeural');
    }
  }
  for (const exam of mod.WRITING_EXAMS) {
    add(exam.sampleAnswerEs, 'es-ES-ElviraNeural');
  }

  const manifestList = [];
  for (const { text, voice } of entries.values()) {
    const file = `${hashText(text)}.mp3`;
    manifestList.push({ text, file, voice });
  }

  const outJson = path.join(rootDir, 'scripts', 'audio-items.json');
  fs.writeFileSync(outJson, JSON.stringify(manifestList, null, 2));
  console.log(`Extracted ${manifestList.length} unique Spanish audio clips to ${outJson}`);
} finally {
  fs.rmSync(tmpEntry, { force: true });
  fs.rmSync(tmpBundle, { force: true });
}
