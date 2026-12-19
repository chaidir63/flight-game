import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const entryRoot = resolve(import.meta.dirname);
const outputRoot = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const screenshotRoot = resolve(entryRoot, 'screenshots');

function copyPlayableFiles() {
  mkdirSync(outputRoot, { recursive: true });
  cpSync(resolve(entryRoot, 'game'), resolve(outputRoot, 'game'), { recursive: true });
  cpSync(screenshotRoot, resolve(outputRoot, 'screenshots'), { recursive: true });
  console.log('Bingo Dawn files staged for the dawn route.');
}

function writeEntryDossier() {
  const caps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_path_max_bytes: 1000,
    game_max_files: 993,
    game_max_bytes: 50331648
  };
  const dossier = buildDossier(outputRoot, caps);
  writeFileSync(resolve(outputRoot, 'dossier.json'), dossier);
  console.log(`Dawn route dossier written (${Buffer.byteLength(dossier)} bytes).`);
}

function announceDawnRoute(): void {
  console.log('Bingo Dawn: twelve sorties, four aircraft, eighteen refits, seven lit gauges.');
}

function stageEntry() {
  if (!existsSync(resolve(entryRoot, 'game/index.html'))) {
    throw new Error('game/index.html is required before packaging.');
  }
  for (const screenshot of ['01-cover.jpg', '02-career.jpg', '03-storm.jpg', '04-landing.jpg']) {
    if (!existsSync(resolve(screenshotRoot, screenshot))) {
      throw new Error(`Required screenshot is missing: screenshots/${screenshot}`);
    }
  }
  if (outputRoot === entryRoot) {
    throw new Error('Choose an output directory separate from the entry root.');
  }
  announceDawnRoute();
  copyPlayableFiles();
  writeEntryDossier();
}

stageEntry();
