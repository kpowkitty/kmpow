import { CLICK_THRESHOLD_PX } from './config';
import { pickStar } from './pick';

// One frame of blog-star interaction. Hover follows the mouse and turns off once a press has moved far enough to be a
// drag; the hit box is the icon box, growing with the hover scale (as CSS hit-tests the transformed icon).
// `clicks` are this frame's click positions from applyInput. A keyboard-focused star (`focused`) shows as hovered,
// ahead of the mouse.
export function interact({ camera, hover, focused = -1, clicks, projected, states, now, iconPx, clickThreshold = CLICK_THRESHOLD_PX }) {
  const halfSize = (i) => (iconPx / 2) * states.scale(i, now);
  const panning = camera.dragging && camera.travel >= clickThreshold;
  const pointed = hover && !panning ? pickStar(projected, hover, halfSize) : -1;
  const target = focused >= 0 ? focused : pointed;
  const changed = states.setHovered(target, now);
  const clicked = clicks.length ? pickStar(projected, clicks[clicks.length - 1], halfSize) : -1;
  return { hovered: states.hovered(), changed, clicked };
}

// Where the tooltip hangs: centered under the star's icon box (it then shifts by translate(-50%, 30px)).
export function tooltipAnchor(projected, i, iconPx) {
  const half = (iconPx / 2) * projected[i * 3 + 2];
  return { left: projected[i * 3], top: projected[i * 3 + 1] - half };
}
