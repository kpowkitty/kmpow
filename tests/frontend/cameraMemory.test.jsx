import { act } from '@testing-library/react';
import Galaxy from '../../src/galaxy/Galaxy';
import { loadCamera, loadFound, saveCamera, saveFound } from '../../src/galaxy/cameraMemory';
import { originCamera } from '../../src/galaxy/instances';
import { createRenderer } from '../../src/galaxy/renderer';
import { mockApi, readSnapshot } from './support/mockApi';
import { renderAt } from './support/render';

// jsdom has no WebGL; the stand-in only exposes the camera Galaxy gives the renderer.
vi.mock('../../src/galaxy/renderer', () => ({ createRenderer: vi.fn(() => ({ destroy() {}, setStarStates() {} })) }));

// Each test file gets its own jsdom, so only this file's tests share storage. Before, not after: the shared
// cleanup unmounts the galaxy after this file's afterEach, and unmounting saves.
beforeEach(() => sessionStorage.clear());

const ORIGIN = originCamera(readSnapshot('/api/galaxy/'));
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));
const position = (camera) => ({ x: camera.x, y: camera.y });

const mountGalaxy = async () => {
  mockApi();
  let view;
  await act(async () => { view = renderAt(<Galaxy />); });
  await settle();
  const { getCamera } = createRenderer.mock.calls.at(-1)[1];
  return { view, camera: () => position(getCamera()) };
};

describe('loadCamera / saveCamera', () => {
  test('a saved position comes back', () => {
    saveCamera({ x: 12.5, y: -3, vx: 9, dragging: true });
    expect(loadCamera()).toEqual({ x: 12.5, y: -3 });
  });

  test.each([
    ['nothing saved', null],
    ['not JSON', '{oops'],
    ['not numbers', JSON.stringify({ x: 'a', y: null })],
  ])('%s gives no position', (_, stored) => {
    if (stored !== null) sessionStorage.setItem('galaxy:camera', stored);
    expect(loadCamera()).toBeNull();
  });

  test('blocked storage neither throws nor remembers', () => {
    const blocked = () => { throw new DOMException('denied', 'SecurityError'); };
    expect(() => saveCamera({ x: 1, y: 2 }, blocked)).not.toThrow();
    expect(loadCamera(blocked)).toBeNull();
  });
});

describe('loadFound / saveFound', () => {
  test('saved categories come back', () => {
    saveFound(new Set(['Linux', 'FreeBSD']));
    expect(loadFound()).toEqual(new Set(['Linux', 'FreeBSD']));
  });

  test.each([
    ['nothing saved', null],
    ['not JSON', '{oops'],
    ['not a list', JSON.stringify({ Linux: true })],
  ])('%s: nothing found yet', (_, stored) => {
    if (stored !== null) sessionStorage.setItem('galaxy:found', stored);
    expect(loadFound()).toEqual(new Set());
  });

  test('non-text entries are dropped', () => {
    sessionStorage.setItem('galaxy:found', JSON.stringify(['Linux', 3, null]));
    expect(loadFound()).toEqual(new Set(['Linux']));
  });

  test('blocked storage neither throws nor remembers', () => {
    const blocked = () => { throw new DOMException('denied', 'SecurityError'); };
    expect(() => saveFound(new Set(['Linux']), blocked)).not.toThrow();
    expect(loadFound(blocked)).toEqual(new Set());
  });
});

describe('Galaxy remembers the camera', () => {
  test('starts at the origin when nothing is saved', async () => {
    const { camera } = await mountGalaxy();
    expect(camera()).toEqual(ORIGIN);
  });

  test('starts where it was left', async () => {
    saveCamera({ x: 123, y: 456 });
    const { camera } = await mountGalaxy();
    expect(camera()).toEqual({ x: 123, y: 456 });
  });

  test('leaving the galaxy saves where the camera is', async () => {
    saveCamera({ x: 10, y: 20 });
    const { view } = await mountGalaxy();
    sessionStorage.clear();
    view.unmount();
    expect(loadCamera()).toEqual({ x: 10, y: 20 });
  });

  test('a refresh or closed tab (pagehide) saves it too', async () => {
    await mountGalaxy();
    window.dispatchEvent(new Event('pagehide'));
    expect(loadCamera()).toEqual(ORIGIN);
  });
});
