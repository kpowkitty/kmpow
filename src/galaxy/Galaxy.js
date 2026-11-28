import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { initialCamera } from './camera';
import { BLOG_STAR, lensInvRadius } from './config';
import { buildConstellations } from './constellations';
import GalaxyLinks from './GalaxyLinks';
import { cellCenter } from './grid';
import { createHoverStates } from './hover';
import { applyInput, attachInput, createInputQueue } from './input';
import { galaxyCells, galaxyWorld, originCamera, starCenters } from './instances';
import { interact, tooltipAnchor } from './interaction';
import { projectStars } from './pick';
import { createRenderer } from './renderer';

// touch-action: none lets touch drags pan the galaxy instead of scrolling the page (not needed for the fallback list).
const LAYER = { position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 1 };

// The old page's tooltip styles; anchored at the star's center (tooltipAnchor), not the old icon corner.
const TOOLTIP = {
  position: 'fixed', transform: 'translate(-50%, 30px)', backgroundColor: '#000', color: '#9b3dff', padding: '4px 8px',
  borderRadius: '4px', whiteSpace: 'nowrap', pointerEvents: 'none', fontSize: '12px', zIndex: 10, opacity: 1,
};

// Exports only this component, so Fast Refresh treats it as the hot-update boundary: editing a shader or config.js
// re-runs the effect below (new renderer) while the camera and input queue refs survive.
export default function Galaxy() {
  const layer = useRef(null);
  const canvas = useRef(null);
  const tooltip = useRef(null);
  const camera = useRef(null);
  const input = useRef(null);
  const navigateTo = useNavigate();
  const navigate = useRef(navigateTo);
  navigate.current = navigateTo; // the frame loop always uses the latest without re-running the effect
  const [galaxy, setGalaxy] = useState(null);
  const [label, setLabel] = useState(null); // { title, left, top } of the hovered star
  const [failed, setFailed] = useState(false); // no WebGL2 (or shaders didn't compile): the link list is the page
  const constellations = useMemo(() => galaxy && buildConstellations(galaxy.stars, galaxyCells(galaxy)), [galaxy]);
  const starIndex = useMemo(() => new Map(galaxy?.stars.map((star, i) => [star.slug, i])), [galaxy]);

  const focusPost = (slug) => {
    const i = starIndex.get(slug);
    const star = galaxy.stars[i];
    input.current.focused = i;
    input.current.push({ type: 'center', ...cellCenter(star.grid_col, star.grid_row) });
  };
  const blurPost = (slug) => {
    if (input.current.focused === starIndex.get(slug)) input.current.focused = -1;
  };

  useEffect(() => {
    let live = true;
    fetch('/api/galaxy/')
      .then((res) => res.json())
      .then((data) => live && setGalaxy(data))
      .catch((error) => console.error('galaxy: could not load /api/galaxy/', error));
    return () => { live = false; };
  }, []);

  useEffect(() => {
    if (!galaxy) return undefined;
    const origin = originCamera(galaxy);
    camera.current ??= initialCamera(origin.x, origin.y);
    input.current ??= createInputQueue();
    const cells = galaxyCells(galaxy);
    const world = galaxyWorld(galaxy);
    const centers = starCenters(galaxy.stars);
    const states = createHoverStates(galaxy.stars.length, BLOG_STAR);
    const stateData = new Float32Array(galaxy.stars.length * 2);
    let wasAnimating = false;
    let renderer;

    const onFrame = (dt, now) => {
      const frame = applyInput(camera.current, input.current.drain(), dt, cells);
      camera.current = frame.camera;
      const viewport = { width: layer.current.clientWidth, height: layer.current.clientHeight };
      const projected = projectStars(centers, camera.current, world, viewport, lensInvRadius(viewport));
      const { hovered, changed, clicked } = interact({
        camera: camera.current,
        hover: input.current.hover,
        focused: input.current.focused,
        clicks: frame.clicks,
        projected,
        states,
        now,
        iconPx: BLOG_STAR.iconPx,
      });

      const animating = states.animating(now);
      if (changed || animating || wasAnimating) renderer.setStarStates(states.write(stateData, now));
      wasAnimating = animating;

      const anchor = hovered >= 0 ? tooltipAnchor(projected, hovered, BLOG_STAR.iconPx) : null;
      if (changed) {
        layer.current.style.cursor = hovered >= 0 ? 'pointer' : '';
        setLabel(anchor && { title: galaxy.stars[hovered].title, ...anchor });
      } else if (anchor && tooltip.current) {
        tooltip.current.style.left = `${anchor.left}px`;
        tooltip.current.style.top = `${anchor.top}px`;
      }
      if (clicked >= 0) navigate.current(`/content/${galaxy.stars[clicked].slug}`);
    };

    try {
      renderer = createRenderer(canvas.current, { galaxy, edges: constellations.edges, getCamera: () => camera.current, onFrame });
    } catch (error) {
      console.error('galaxy:', error);
      setFailed(true);
      return undefined;
    }
    setFailed(false);
    const detach = attachInput(layer.current, input.current);
    return () => {
      detach();
      renderer.destroy();
      setLabel(null);
    };
  }, [galaxy, constellations]);

  return (
    <div ref={layer} style={failed ? LAYER : { ...LAYER, touchAction: 'none' }}>
      <canvas ref={canvas} style={{ display: failed ? 'none' : 'block', width: '100%', height: '100%' }} />
      {constellations && <GalaxyLinks groups={constellations.groups} visible={failed} onFocusPost={focusPost} onBlurPost={blurPost} />}
      {label && (
        <div ref={tooltip} style={{ ...TOOLTIP, left: `${label.left}px`, top: `${label.top}px` }}>
          {label.title}
        </div>
      )}
    </div>
  );
}
