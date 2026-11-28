// DompetKeluarga entry (Node 22, standard library only): the site is this
// directory's app/ folder, plain static files a browser opens at
// app/index.html (ES modules, CSS, no build step), its content held in its
// own files: nothing it runs, styles or shows loads over the network. The
// program hands it in: it copies app/ and screenshots/ from beside this
// file to /output and writes /output/dossier.json, the summary the judge
// reads (your screenshots, the first load's files and bytes, and your
// source), with the vendored make.fun library. Leave
// vendor/makefun-frontend.ts as it is: the scorer requires dossier.json to
// be byte for byte what its own copy writes.
//
// Serve it locally with a static server rooted at app/, then open
// app/index.html. Outside the grader's container, MAKEFUN_OUTPUT_DIR
// stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail fast with a clear message when the site itself is missing, instead
// of copying an empty folder and writing a dossier about nothing.
if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('missing app/index.html: the site has no entry page');
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });

// The scorer refuses more than 4 screenshots or one over 256 KiB, so check
// them here too and fail with the offending file's name instead of handing
// in an entry the gate would reject.
if (existsSync(join(here, 'screenshots'))) {
  const shots = readdirSync(join(here, 'screenshots')).filter((f) => !f.startsWith('.'));
  if (shots.length === 0) throw new Error('screenshots/ is empty: the entry needs 3 or 4 screenshots');
  if (shots.length > 4) throw new Error('too many screenshots: ' + shots.length + ' (max 4)');
  for (const shot of shots) {
    const size = statSync(join(here, 'screenshots', shot)).size;
    if (size > 262144) throw new Error('screenshot over 256 KiB: ' + shot + ' (' + size + ' bytes)');
  }
}
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
