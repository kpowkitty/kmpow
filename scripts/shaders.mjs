// Generates <name>.generated.js next to each <name>.glsl: the GLSL text plus a JS copy of its functions.
// Runs as a Vite plugin (vite.config.js), so dev, build and tests all generate the same way.
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import GLSL from 'glsl-transpiler';

const DECLARATION = /^\s*(?:void|bool|u?int|float|[biu]?vec[234]|mat[234])\s+(\w+)\s*\(/gm;
const GENERATED = '.generated.js';

// glsl-transpiler 4 gets these wrong, so a library's JS copy would silently differ from the GPU.
const MISTRANSLATED = [
  [/\bmod\s*\(/, 'mod() (JS % keeps the sign of negatives): write x - y * floor(x / y)'],
  [/\b(greaterThan|lessThan|greaterThanEqual|lessThanEqual|equal|notEqual)\s*\(/, 'vector comparisons (casting bvec to vec gives NaN): compare per component with if'],
];

const constName = (name) => `${name.replace(/\W+/g, '_').toUpperCase()}_GLSL`;
const declaredFunctions = (source) => [...new Set([...source.matchAll(DECLARATION)].map((m) => m[1]))];

// A full shader stage (declares main) only runs on the GPU, so it's exported as text; libraries also get a JS copy.
function generate(file, source) {
  const name = basename(file, '.glsl');
  const functions = declaredFunctions(source);
  if (!functions.length) throw new Error(`${file}: no functions found`);
  const header = [
    '/* eslint-disable */',
    `// Generated from ${name}.glsl by scripts/shaders.mjs. Don't edit; edit the .glsl instead.`,
    `export const ${constName(name)} = ${JSON.stringify(source)};`,
  ];
  if (functions.includes('main')) return [...header, ''].join('\n');
  for (const [pattern, advice] of MISTRANSLATED) {
    if (pattern.test(source)) throw new Error(`${file}: avoid ${advice}`);
  }
  return [...header, GLSL()(source), `export { ${functions.join(', ')} };`, ''].join('\n');
}

// Brings every generated file in line with its .glsl; returns the number of failures.
export function buildShaders(dir, { quiet = false } = {}) {
  const entries = existsSync(dir) ? readdirSync(dir).sort() : [];
  let failures = 0;
  for (const file of entries.filter((f) => f.endsWith('.glsl'))) {
    const out = join(dir, file.replace(/\.glsl$/, GENERATED));
    try {
      const code = generate(file, readFileSync(join(dir, file), 'utf8'));
      const changed = !existsSync(out) || readFileSync(out, 'utf8') !== code;
      if (changed) writeFileSync(out, code);
      if (changed || !quiet) console.log(`${file} → ${basename(out)}${changed ? '' : ' (unchanged)'}`);
    } catch (err) {
      failures++;
      console.error(`${file}: ${err.message} (kept the last good ${basename(out)})`);
    }
  }
  for (const file of entries.filter((f) => f.endsWith(GENERATED))) {
    if (entries.includes(file.replace(GENERATED, '.glsl'))) continue;
    rmSync(join(dir, file));
    console.log(`removed ${file} (its .glsl is gone)`);
  }
  return failures;
}

// Generates when Vite loads its config and again whenever its watcher sees a .glsl change. A failure stops
// builds and tests; the dev server keeps the last good output and keeps going.
export function shaders({ dir = 'src/galaxy/shaders' } = {}) {
  let folder;
  return {
    name: 'shaders',
    configResolved(config) {
      folder = resolve(config.root, dir);
      const failures = buildShaders(folder, { quiet: true });
      const strict = config.command === 'build' || config.mode === 'test';
      if (failures && strict) throw new Error(`${failures} shader file(s) failed to generate`);
    },
    configureServer(server) {
      server.watcher.on('all', (_, file) => {
        if (file.endsWith('.glsl') && dirname(file) === folder) buildShaders(folder, { quiet: true });
      });
    },
  };
}
