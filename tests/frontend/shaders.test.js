/**
 * @vitest-environment node
 */
// Runs scripts/shaders.mjs against a temp folder.
import { EventEmitter } from 'events';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { buildShaders, shaders } from '../../scripts/shaders.mjs';

const GOOD = 'float twice(float x) { return x * 2.0; }\nvec2 flip(vec2 v) { return v.yx; }\n';
const BAD = 'float twice( {';

let dir;
let output;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'shaders-'));
  output = '';
  const capture = (...args) => { output += `${args.join(' ')}\n`; };
  vi.spyOn(console, 'log').mockImplementation(capture);
  vi.spyOn(console, 'error').mockImplementation(capture);
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const put = (name, source) => writeFileSync(join(dir, name), source);
const read = (name) => readFileSync(join(dir, name), 'utf8');

describe('buildShaders', () => {
  test('writes a generated module with the GLSL text and every declared function', () => {
    put('my-math.glsl', GOOD);
    expect(buildShaders(dir)).toBe(0);
    expect(output).toContain('my-math.glsl → my-math.generated.js');
    const out = read('my-math.generated.js');
    expect(out).toMatch(/^\/\* eslint-disable \*\//);
    expect(out).toContain(`export const MY_MATH_GLSL = ${JSON.stringify(GOOD)};`);
    expect(out).toContain('export { twice, flip };');
  });

  test('functions of every return type are exported', () => {
    put('types.glsl', 'uint u(uint x) { return x; }\nint i(int x) { return x; }\nivec2 iv(ivec2 x) { return x; }\nbool b(bool x) { return x; }\n');
    expect(buildShaders(dir)).toBe(0);
    expect(read('types.generated.js')).toContain('export { u, i, iv, b };');
  });

  test('a second run changes nothing', () => {
    put('a.glsl', GOOD);
    buildShaders(dir);
    const before = statSync(join(dir, 'a.generated.js')).mtimeMs;
    buildShaders(dir);
    expect(output).toContain('(unchanged)');
    expect(statSync(join(dir, 'a.generated.js')).mtimeMs).toBe(before);
  });

  test('bad GLSL counts as a failure and keeps the last good output', () => {
    put('a.glsl', GOOD);
    buildShaders(dir);
    const good = read('a.generated.js');
    put('a.glsl', BAD);
    expect(buildShaders(dir)).toBe(1);
    expect(output).toContain('a.glsl:');
    expect(read('a.generated.js')).toBe(good);
  });

  test('a full shader stage (declares main) is exported as text only', () => {
    const stage = 'in vec2 a_pos;\nvoid main() { gl_Position = vec4(a_pos, 0.0, 1.0); }\n';
    put('star.vert.glsl', stage);
    expect(buildShaders(dir)).toBe(0);
    const out = read('star.vert.generated.js');
    expect(out).toContain(`export const STAR_VERT_GLSL = ${JSON.stringify(stage)};`);
    expect(out).not.toContain('function main');
    expect(out).not.toContain('export {');
  });

  test.each([
    ['mod', 'vec2 f(vec2 a, vec2 b) { return mod(a, b); }\n', 'mod()'],
    ['a vector comparison', 'vec2 f(vec2 a) { return vec2(greaterThan(a, vec2(0.0))); }\n', 'vector comparisons'],
  ])('a library using %s (mistranslated to JS) is refused', (_, source, message) => {
    put('lib.glsl', source);
    expect(buildShaders(dir)).toBe(1);
    expect(output).toContain(message);
  });

  test('a full shader stage may use them: it never becomes JS', () => {
    put('stage.frag.glsl', 'out vec4 c;\nvoid main() { c = vec4(mod(1.0, 2.0)); }\n');
    expect(buildShaders(dir)).toBe(0);
  });

  test('a file with no functions is an error', () => {
    put('empty.glsl', '// nothing here\n');
    expect(buildShaders(dir)).toBe(1);
    expect(output).toContain('no functions found');
  });

  test('generated files whose .glsl is gone are removed', () => {
    put('old.generated.js', '// stale');
    expect(buildShaders(dir)).toBe(0);
    expect(existsSync(join(dir, 'old.generated.js'))).toBe(false);
  });

  test('a missing folder is fine', () => {
    const missing = join(dir, 'nope');
    expect(buildShaders(missing)).toBe(0);
    expect(existsSync(missing)).toBe(false);
  });
});

describe('Vite plugin', () => {
  const start = (command, mode = 'development') => {
    const plugin = shaders({ dir });
    plugin.configResolved({ root: '/', command, mode });
    return plugin;
  };

  test('generates when Vite starts', () => {
    put('a.glsl', GOOD);
    start('serve');
    expect(existsSync(join(dir, 'a.generated.js'))).toBe(true);
  });

  test('a bad shader fails a build and a test run', () => {
    put('a.glsl', BAD);
    expect(() => start('build', 'production')).toThrow('failed to generate');
    expect(() => start('serve', 'test')).toThrow('failed to generate');
  });

  test('a bad shader does not stop the dev server', () => {
    put('a.glsl', BAD);
    expect(() => start('serve')).not.toThrow();
  });

  test('the dev server regenerates on change, survives bad GLSL, and cleans up deletes', () => {
    const watcher = new EventEmitter();
    start('serve').configureServer({ watcher });
    const changed = (event, name) => watcher.emit('all', event, join(dir, name));

    put('live.glsl', GOOD);
    changed('add', 'live.glsl');
    const good = read('live.generated.js');

    put('live.glsl', BAD);
    changed('change', 'live.glsl');
    expect(read('live.generated.js')).toBe(good);

    put('live.glsl', 'float thrice(float x) { return x * 3.0; }\n');
    changed('change', 'live.glsl');
    expect(read('live.generated.js')).toContain('thrice');

    rmSync(join(dir, 'live.glsl'));
    changed('unlink', 'live.glsl');
    expect(existsSync(join(dir, 'live.generated.js'))).toBe(false);
  });

  test('other files are ignored', () => {
    const watcher = new EventEmitter();
    start('serve').configureServer({ watcher });
    put('x.glsl', GOOD);
    watcher.emit('all', 'change', join(dir, 'notes.txt'));
    expect(existsSync(join(dir, 'x.generated.js'))).toBe(false);
  });
});
