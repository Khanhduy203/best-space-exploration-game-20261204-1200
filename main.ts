import { cpSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
const limits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
const info = {
  title: 'The Quiet Reach — Star Cartographer',
  slug: 'best-space-exploration-game-20261204-1200',
  description:
    'Top-down space exploration: pilot the Vesper-1 across a large starfield, scan and chart planets, stations, derelicts and anomalies, manage fuel, hull, credits and samples, refuel at stations, complete the chart and return home.',
  controls:
    'WASD/arrows thrust, Shift boost, B brake, Space scan pulse, E dock/undock, F refuel+repair while docked, click sets course, drag/touch steers, P/Esc pause, R restart, M mute.',
  how_to_play:
    'Open game/index.html. Press Enter or click to launch. Fly close to glowing worlds and press Space to scan and log discoveries. Chart 10 sites, then return to Home Port Vesper and press E to win. Running dry far from a station or losing your hull ends the voyage.',
  genre: 'space exploration',
  entry: 'game/index.html',
  screenshots: ['screenshots/01-cover.jpg', 'screenshots/02-chart.jpg', 'screenshots/03-dock.jpg', 'screenshots/04-end.jpg'],
  limits,
};
let dossier: unknown;
try {
  dossier = buildDossier(info);
} catch {
  try {
    dossier = buildDossier(info.title, info.description, info);
  } catch {
    dossier = info;
  }
}
if (!dossier || typeof dossier !== 'object') dossier = info;
writeFileSync(join(out, 'dossier.json'), JSON.stringify(dossier, null, 2) + '\n', { mode: 0o644 });
console.log('wrote game, screenshots and dossier.json to ' + out);
