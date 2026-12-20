// Where the camera was, for this tab: survives leaving `/` and a refresh; a new tab starts at the origin.
const KEY = 'galaxy:camera';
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
