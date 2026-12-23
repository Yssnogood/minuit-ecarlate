// Guards the layering described in CLAUDE.md, so it cannot erode silently.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '../src');

function filesIn(folder) {
  const out = [];
  for (const name of readdirSync(folder)) {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) out.push(...filesIn(path));
    else if (name.endsWith('.js')) out.push(path);
  }
  return out;
}

/** Top-level src/ folders imported by a file. */
function importedLayers(file) {
  const code = readFileSync(file, 'utf8');
  const layers = new Set();
  for (const [, spec] of code.matchAll(/from\s+'([^']+)'/g)) {
    const target = relative(SRC, resolve(dirname(file), spec)).split(/[\\/]/)[0];
    layers.add(target);
  }
  return layers;
}

// Which layers each layer may import. Lower layers know nothing of upper ones.
const ALLOWED = {
  core: ['core'],
  data: ['data'],
  config: ['config'],
  game: ['core', 'game'],
  sprites: ['sprites'],
  render: ['core', 'game', 'sprites', 'render'],
  input: ['core', 'input'],
  ui: ['ui'],
  audio: ['audio'],
};

const DOM = /\b(document|window|localStorage|requestAnimationFrame|HTMLElement|ImageData)\b/;

for (const [layer, allowed] of Object.entries(ALLOWED)) {
  test(`${layer}/ only imports from ${allowed.join(', ')}`, () => {
    for (const file of filesIn(join(SRC, layer))) {
      for (const target of importedLayers(file)) {
        assert.ok(allowed.includes(target), `${relative(SRC, file)} imports from ${target}/`);
      }
    }
  });
}

for (const layer of ['core', 'game', 'data', 'config', 'sprites']) {
  test(`${layer}/ never touches the DOM`, () => {
    for (const file of filesIn(join(SRC, layer))) {
      const code = readFileSync(file, 'utf8').replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '');
      assert.ok(!DOM.test(code), `${relative(SRC, file)} uses a browser API`);
    }
  });
}
