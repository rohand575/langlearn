/**
 * Pre-generate neural audio for every German phrase in the curriculum so the
 * whole course plays instantly (and offline). Run with: npm run tts:cache
 * Requires OPENAI_API_KEY in server/.env. Safe to re-run — cached phrases are skipped.
 */
import fs from 'fs';
import path from 'path';
import { synthesize, isCached, ttsEnabled, resolveVoice } from '../src/services/tts';

const CURRICULUM_DIR = path.resolve(__dirname, '../../content/curriculum');

function collectGermanStrings(): string[] {
  const set = new Set<string>();
  const files = fs.readdirSync(CURRICULUM_DIR).filter((f) => f.endsWith('.json'));
  for (const file of files) {
    const unit = JSON.parse(fs.readFileSync(path.join(CURRICULUM_DIR, file), 'utf-8'));
    for (const skill of unit.skills) {
      for (const w of skill.vocab || []) if (w.de) set.add(w.de);
      for (const lesson of skill.lessons) {
        for (const ex of lesson.exercises) {
          switch (ex.type) {
            case 'listen_type':
              if (ex.audioText) set.add(ex.audioText);
              break;
            case 'match_pairs':
              for (const p of ex.pairs) set.add(p.de);
              break;
            case 'fill_blank':
              set.add(String(ex.sentence).replace('___', ex.correct));
              break;
            case 'select_translation':
            case 'type_translation':
            case 'word_bank':
              if (ex.promptLang === 'de' && ex.prompt) set.add(ex.prompt);
              break;
          }
        }
      }
    }
  }
  return [...set];
}

async function main() {
  if (!ttsEnabled()) {
    console.error('✗ TTS is not configured. Add OPENAI_API_KEY to server/.env and try again.');
    process.exit(1);
  }
  const voice = resolveVoice();
  const phrases = collectGermanStrings();
  console.log(`🔊  Caching audio for ${phrases.length} German phrases (voice: ${voice})…`);

  let done = 0;
  let skipped = 0;
  let failed = 0;
  for (const text of phrases) {
    if (isCached(text, voice)) {
      skipped++;
    } else {
      try {
        await synthesize(text, voice);
        done++;
      } catch (e: any) {
        failed++;
        console.error(`  ✗ "${text.slice(0, 40)}": ${e?.message}`);
      }
    }
    const n = done + skipped + failed;
    if (n % 25 === 0 || n === phrases.length) {
      process.stdout.write(`\r  progress: ${n}/${phrases.length} (new ${done}, cached ${skipped}, failed ${failed})`);
    }
  }
  console.log(`\n✅  Done. Generated ${done}, already cached ${skipped}, failed ${failed}.`);
}

main();
