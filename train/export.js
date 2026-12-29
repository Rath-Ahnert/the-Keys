/* Copies trained weights into scripts the game page can load.
 *   node train/export.js                      -> weights/standard.js  (window.KEYS_WEIGHTS)
 *   node train/export.js small-3 small-4 ...  -> weights/variants.js  (window.KEYS_W[name]) */
'use strict';
const fs = require('fs'), path = require('path');
const names = process.argv.slice(2), dir = path.join(__dirname, '..', 'weights');
const read = v => fs.readFileSync(path.join(dir, v + '.json'), 'utf8');
if (!names.length || (names.length === 1 && names[0] === 'standard')) {
  const j = read('standard');
  fs.writeFileSync(path.join(dir, 'standard.js'), 'window.KEYS_WEIGHTS = ' + j + ';\n');
  console.log('wrote weights/standard.js', (j.length / 1024).toFixed(0) + ' KB', 'generation', JSON.parse(j).gen);
} else {
  let out = 'window.KEYS_W = {};\n';
  for (const v of names) { const j = read(v); out += `window.KEYS_W[${JSON.stringify(v)}] = ${j};\n`; console.log(v, 'generation', JSON.parse(j).gen); }
  fs.writeFileSync(path.join(dir, 'variants.js'), out);
  console.log('wrote weights/variants.js', (out.length / 1024).toFixed(0) + ' KB');
}
