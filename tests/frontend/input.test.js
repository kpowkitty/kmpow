import { initialCamera } from '../../src/galaxy/camera';
import { applyInput, attachInput, createInputQueue, keyAction, wheelAction } from '../../src/galaxy/input';

const CELLS = { cols: 64, rows: 64 };

describe('wheelAction', () => {
  test.each([
    [0, 1],
    [1, 16],
    [2, 900],
  ])('deltaMode %i scales by %i', (deltaMode, scale) => {
    expect(wheelAction({ deltaMode, deltaX: 2, deltaY: 3 }, 900)).toEqual({ type: 'wheel', dx: 2 * scale, dy: 3 * scale });
  });
});

describe('keyAction', () => {
  const key = (k, extra = {}) => keyAction({ key: k, target: { tagName: 'DIV' }, ...extra });

  test('arrows map to directions', () => {
    expect(key('ArrowLeft')).toEqual({ type: 'key', dir: 'left' });
    expect(key('ArrowDown')).toEqual({ type: 'key', dir: 'down' });
  });

  test.each([
    ['another key', 'a', {}],
    ['typing in an input', 'ArrowLeft', { target: { tagName: 'INPUT' } }],
    ['typing in an editable element', 'ArrowLeft', { target: { tagName: 'DIV', isContentEditable: true } }],
    ['with a modifier', 'ArrowLeft', { metaKey: true }],
  ])('ignores %s', (_, k, extra) => {
    expect(key(k, extra)).toBeNull();
  });
});

describe('the queue', () => {
  test('stamps every action with one clock and drains in order', () => {
    let t = 0;
    const queue = createInputQueue(() => (t += 10));
    queue.push({ type: 'wheel', dx: 1, dy: 0 });
    queue.push({ type: 'drag-start', x: 5, y: 5 });
    expect(queue.drain()).toEqual([{ type: 'wheel', dx: 1, dy: 0, t: 10 }, { type: 'drag-start', x: 5, y: 5, t: 20 }]);
    expect(queue.drain()).toEqual([]);
  });
});

describe('applyInput', () => {
  test('applies the actions in order, then the glide', () => {
    const actions = [{ type: 'drag-start', x: 100, y: 100, t: 0 }, { type: 'drag-move', x: 130, y: 100, t: 16 }];
    const { camera, clicks } = applyInput(initialCamera(1000, 1000), actions, 16, CELLS);
    expect(camera).toMatchObject({ x: 970, y: 1000, dragging: true });
    expect(clicks).toEqual([]);
  });

  test('with no input, a released drag keeps gliding', () => {
    const released = applyInput(initialCamera(1000, 1000), [
      { type: 'drag-start', x: 100, y: 100, t: 0 },
      { type: 'drag-move', x: 140, y: 100, t: 16 },
      { type: 'drag-end', t: 20 },
    ], 0, CELLS).camera;
    expect(applyInput(released, [], 16, CELLS).camera.x).toBeLessThan(released.x);
  });

  test('a click survives the glide step that follows it in the same frame', () => {
    const { camera, clicks } = applyInput(initialCamera(1000, 1000), [
      { type: 'drag-start', x: 300, y: 200, t: 0 },
      { type: 'drag-end', t: 50 },
    ], 16, CELLS);
    expect(clicks).toEqual([{ x: 300, y: 200 }]);
    expect(camera.click).toBe(false);
  });

  test('a drag is not a click', () => {
    const { clicks } = applyInput(initialCamera(1000, 1000), [
      { type: 'drag-start', x: 300, y: 200, t: 0 },
      { type: 'drag-move', x: 340, y: 200, t: 16 },
      { type: 'drag-end', t: 20 },
    ], 16, CELLS);
    expect(clicks).toEqual([]);
  });
});

describe('attachInput', () => {
  let element;
  let win;
  let queue;
  let detach;

  const fire = (target, type, props = {}) => {
    const event = new Event(type, { cancelable: true });
    Object.assign(event, props);
    target.dispatchEvent(event);
    return event;
  };
  const pointer = (type, pointerId, x = 0, y = 0) => fire(element, type, { pointerId, button: 0, clientX: x, clientY: y });
  const types = () => queue.drain().map((a) => a.type);

  beforeEach(() => {
    element = document.body.appendChild(document.createElement('div')); // on the page, like the real canvas
    win = new EventTarget();
    queue = createInputQueue(() => 0);
    detach = attachInput(element, queue, win);
  });
  afterEach(() => {
    detach();
    element.remove();
  });

  test('a drag queues start, moves with positions, and end', () => {
    pointer('pointerdown', 1, 10, 20);
    pointer('pointermove', 1, 15, 20);
    pointer('pointerup', 1);
    expect(queue.drain()).toEqual([
      { type: 'drag-start', x: 10, y: 20, t: 0 },
      { type: 'drag-move', x: 15, y: 20, t: 0 },
      { type: 'drag-end', t: 0 },
    ]);
  });

  test('a second pointer cannot hijack the drag', () => {
    pointer('pointerdown', 1);
    pointer('pointerdown', 2);
    pointer('pointermove', 2, 50, 50);
    pointer('pointerup', 2);
    expect(types()).toEqual(['drag-start']);
  });

  test('only the main mouse button drags', () => {
    fire(element, 'pointerdown', { pointerId: 1, button: 2 });
    expect(types()).toEqual([]);
  });

  test.each(['pointercancel', 'lostpointercapture'])('%s ends the drag', (type) => {
    pointer('pointerdown', 1);
    pointer(type, 1);
    expect(types()).toEqual(['drag-start', 'drag-end']);
  });

  test('the window losing focus ends the drag', () => {
    pointer('pointerdown', 1);
    fire(win, 'blur');
    expect(types()).toEqual(['drag-start', 'drag-end']);
  });

  test('an end is only queued once', () => {
    pointer('pointerdown', 1);
    pointer('pointerup', 1);
    pointer('lostpointercapture', 1);
    expect(types()).toEqual(['drag-start', 'drag-end']);
  });

  test('wheel is queued and stops the page scrolling', () => {
    const event = fire(element, 'wheel', { deltaMode: 0, deltaX: 0, deltaY: 40 });
    expect(event.defaultPrevented).toBe(true);
    expect(queue.drain()).toEqual([{ type: 'wheel', dx: 0, dy: 40, t: 0 }]);
  });

  test('arrow keys are queued from the window', () => {
    fire(win, 'keydown', { key: 'ArrowUp' });
    expect(types()).toEqual(['key']);
  });

  test('the mouse position is tracked for hover; touch is not; leaving clears it', () => {
    fire(element, 'pointermove', { pointerId: 1, pointerType: 'mouse', clientX: 30, clientY: 40 });
    expect(queue.hover).toEqual({ x: 30, y: 40 });
    fire(element, 'pointermove', { pointerId: 2, pointerType: 'touch', clientX: 99, clientY: 99 });
    expect(queue.hover).toEqual({ x: 30, y: 40 });
    fire(element, 'pointerleave');
    expect(queue.hover).toBeNull();
  });

  test('detach ends an active drag and stops listening', () => {
    pointer('pointerdown', 1);
    detach();
    pointer('pointermove', 1, 99, 99);
    fire(win, 'keydown', { key: 'ArrowUp' });
    expect(types()).toEqual(['drag-start', 'drag-end']);
  });
});
