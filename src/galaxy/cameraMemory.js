// What the galaxy remembers for this tab: survives leaving `/` and a refresh; a new tab starts fresh.
//   camera: where it was (a new tab starts at the origin)
//   found:  the categories the visitor has seen, so the hint arrow guides to the others
const KEY = 'galaxy:camera';
const FOUND_KEY = 'galaxy:found';
const session = () => window.sessionStorage; // just reading it throws when the browser blocks storage

export function loadCamera(storage = session) {
  try {
    const { x, y } = JSON.parse(storage().getItem(KEY)) ?? {};
    return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
  } catch {
    return null;
  }
}

export function saveCamera({ x, y }, storage = session) {
  try {
    storage().setItem(KEY, JSON.stringify({ x, y }));
  } catch {
    // blocked or full: the galaxy just won't remember
  }
}

export function loadFound(storage = session) {
  try {
    const found = JSON.parse(storage().getItem(FOUND_KEY));
    return new Set(Array.isArray(found) ? found.filter((category) => typeof category === 'string') : []);
  } catch {
    return new Set();
  }
}

export function saveFound(found, storage = session) {
  try {
    storage().setItem(FOUND_KEY, JSON.stringify([...found]));
  } catch {
    // blocked or full: the hunt just starts over next time
  }
}
