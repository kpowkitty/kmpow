import { cameraStep } from './camera';

const LINE_PX = 16; // wheel deltaMode 1 (lines), as in Firefox and some mice
const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
const TYPING = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

export function wheelAction(event, pagePx) {
  const scale = event.deltaMode === 1 ? LINE_PX : event.deltaMode === 2 ? pagePx : 1;
  return { type: 'wheel', dx: event.deltaX * scale, dy: event.deltaY * scale };
}

export function keyAction(event) {
  const dir = KEYS[event.key];
  const typing = event.target && (TYPING.has(event.target.tagName) || event.target.isContentEditable);
  if (!dir || typing || event.altKey || event.ctrlKey || event.metaKey) return null;
  return { type: 'key', dir };
}

// Input is only recorded here; the frame loop drains it, so the camera has a single writer. One clock stamps everything.
// `hover` is the mouse/pen position over the galaxy (null if none) and `focused` the blog star whose hidden link has
// keyboard focus (-1 if none); the frame loop reads both.
export function createInputQueue(now = () => performance.now()) {
  let actions = [];
  return {
    hover: null,
    focused: -1,
    push(action) { actions.push({ ...action, t: now() }); },
    drain() {
      const drained = actions;
      actions = [];
      return drained;
    },
  };
}

// One frame: every queued action in order, then the glide. A click only exists on the step that ends the drag,
// so clicks (with where they happened) are collected as they occur and returned beside the camera.
export function applyInput(camera, actions, dt, cells) {
  const clicks = [];
  let state = camera;
  for (const action of [...actions, { type: 'tick', dt }]) {
    state = cameraStep(state, action, cells);
    if (state.click) clicks.push(state.pointer);
  }
  return { camera: state, clicks };
}

// Wires drag (mouse/touch/pen), wheel and arrow keys into `queue`. Only the pointer that started a drag counts.
// Every way a drag can end queues drag-end, including detach(), so the camera is never left dragging.
export function attachInput(element, queue, win = window) {
  let pointerId = null;
  const end = () => {
    if (pointerId === null) return;
    pointerId = null;
    queue.push({ type: 'drag-end' });
  };
  const endIfOurs = (event) => { if (event.pointerId === pointerId) end(); };

  const onElement = {
    pointerdown: (event) => {
      if (pointerId !== null || event.button !== 0) return;
      pointerId = event.pointerId;
      element.setPointerCapture?.(event.pointerId);
      queue.push({ type: 'drag-start', x: event.clientX, y: event.clientY });
    },
    pointermove: (event) => {
      if (event.pointerType !== 'touch') queue.hover = { x: event.clientX, y: event.clientY };
      if (event.pointerId === pointerId) queue.push({ type: 'drag-move', x: event.clientX, y: event.clientY });
    },
    pointerleave: () => { queue.hover = null; },
    pointerup: endIfOurs,
    pointercancel: endIfOurs,
    lostpointercapture: endIfOurs,
    wheel: (event) => {
      event.preventDefault();
      queue.push(wheelAction(event, element.clientHeight));
    },
  };
  const onWindow = {
    keydown: (event) => {
      const action = keyAction(event);
      if (!action) return;
      event.preventDefault();
      queue.push(action);
    },
    blur: end,
  };

  Object.entries(onElement).forEach(([type, fn]) => element.addEventListener(type, fn, { passive: false }));
  Object.entries(onWindow).forEach(([type, fn]) => win.addEventListener(type, fn));
  return function detach() {
    end();
    queue.hover = null;
    Object.entries(onElement).forEach(([type, fn]) => element.removeEventListener(type, fn, { passive: false }));
    Object.entries(onWindow).forEach(([type, fn]) => win.removeEventListener(type, fn));
  };
}
