// Scans public/ and writes src/manifest.json — lets components know which
// frames/audio actually exist so slates/silence degrade gracefully.
import {readdirSync, statSync, writeFileSync} from 'node:fs';
import {join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const pub = join(root, 'public');

const walk = (dir) => {
  let out = [];
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out = out.concat(walk(p));
    else out.push(relative(pub, p).split('\\').join('/'));
  }
  return out;
};

let files = [];
try { files = walk(pub).sort(); } catch { files = []; }
writeFileSync(join(root, 'src', 'manifest.json'), JSON.stringify({files}, null, 2) + '\n');
console.log(`manifest: ${files.length} files`);
