import * as twgl from 'twgl.js';

import { blogCellMask, visibleSquare } from './background';
import {
  BG_STAR_COLOR, BG_STAR_MIN_GAP_PX, BG_STAR_SIZE, BG_STAR_TRIES, BLOG_CLEAR_PX, BLOG_STAR, CELL_PX, CONSTELLATION_LINE, DENSITY, EASE_IN_OUT,
  SPRITE_SCALE, TWINKLE, lensInvRadius,
} from './config';
import { wrap } from './grid';
import { galaxyCells, galaxyWorld, starCenters } from './instances';
import { hexToRgb, lineInstances, lineStrip } from './lines';
import { ANIMATION_GLSL } from './shaders/animation.generated';
import { BACKGROUND_GLSL } from './shaders/background.generated';
import { BACKGROUND_FRAG_GLSL } from './shaders/background.frag.generated';
import { BACKGROUND_VERT_GLSL } from './shaders/background.vert.generated';
import { GRID_GLSL } from './shaders/grid.generated';
import { LENS_GLSL } from './shaders/lens.generated';
import { LINE_GLSL } from './shaders/line.generated';
import { LINE_FRAG_GLSL } from './shaders/line.frag.generated';
import { LINE_VERT_GLSL } from './shaders/line.vert.generated';
import { STAR_FRAG_GLSL } from './shaders/star.frag.generated';
import { STAR_VERT_GLSL } from './shaders/star.vert.generated';
import { drawStarSprite } from './sprite';

const PRELUDE = '#version 300 es\nprecision highp float;\n';
const CORNERS = [-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]; // one quad as a triangle strip

function compile(gl, vertex, fragment) {
  const errors = [];
  const program = twgl.createProgramInfo(gl, [PRELUDE + vertex, PRELUDE + fragment], { errorCallback: (e) => errors.push(e) });
  if (!program) throw new Error(`galaxy shaders failed to compile:\n${errors.join('\n')}`);
  return program;
}

// Draws the galaxy into `canvas` every frame until destroy(). Per frame only uniforms change, except blog stars'
// hover states (a few floats each, uploaded only while they change). The camera is read through getCamera() so it
// outlives the renderer (a hot edit rebuilds the renderer, not the camera).
// onFrame(dt, now) runs first each frame: the one place the camera and hover are updated.
// `edges` are the constellation lines from buildConstellations.
export function createRenderer(canvas, { galaxy, edges, getCamera, onFrame = () => {} }) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) throw new Error('WebGL2 is unavailable');

  const program = compile(gl, GRID_GLSL + LENS_GLSL + STAR_VERT_GLSL, STAR_FRAG_GLSL);
  const spriteTexture = (glowPx) => {
    const sprite = drawStarSprite({ ...BLOG_STAR, glowPx, scale: SPRITE_SCALE });
    const texture = twgl.createTexture(gl, { src: sprite.canvas, premultiplyAlpha: 1, min: gl.LINEAR_MIPMAP_LINEAR, mag: gl.LINEAR });
    return { texture, quadPx: sprite.quadPx };
  };
  const sprite = spriteTexture(BLOG_STAR.glowPx);
  const hoverSprite = spriteTexture(BLOG_STAR.hoverGlowPx);
  const count = galaxy.stars.length;
  const idle = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) idle[i * 2] = 1; // scale 1, not hovered
  const buffers = twgl.createBufferInfoFromArrays(gl, {
    a_corner: { numComponents: 2, data: CORNERS },
    a_center: { numComponents: 2, data: starCenters(galaxy.stars), divisor: 1 },
    a_state: { numComponents: 2, data: idle, divisor: 1, drawType: gl.DYNAMIC_DRAW },
  });
  const stars = twgl.createVertexArrayInfo(gl, program, buffers);
  const world = galaxyWorld(galaxy);

  const lineProgram = compile(gl, GRID_GLSL + LENS_GLSL + LINE_GLSL + LINE_VERT_GLSL, LINE_GLSL + ANIMATION_GLSL + LINE_FRAG_GLSL);
  const lineData = lineInstances(edges);
  const strip = lineStrip(CONSTELLATION_LINE.pieces);
  const lineBuffers = twgl.createBufferInfoFromArrays(gl, {
    a_along: { numComponents: 2, data: strip },
    a_start: { numComponents: 2, data: lineData.start, divisor: 1 },
    a_delta: { numComponents: 2, data: lineData.delta, divisor: 1 },
    a_index: { numComponents: 1, data: lineData.index, divisor: 1 },
  });
  const lines = twgl.createVertexArrayInfo(gl, lineProgram, lineBuffers);
  const { low, baseSec, spread, staggerSec } = CONSTELLATION_LINE.shimmer;

  const backgroundProgram = compile(gl, GRID_GLSL + LENS_GLSL + BACKGROUND_GLSL + ANIMATION_GLSL + BACKGROUND_VERT_GLSL, BACKGROUND_FRAG_GLSL);
  const cells = galaxyCells(galaxy);
  const blogCells = galaxy.stars.map((star) => ({ col: star.grid_col, row: star.grid_row }));
  const blogCellTexture = twgl.createTexture(gl, {
    src: blogCellMask(blogCells, cells), width: cells.cols, height: cells.rows,
    internalFormat: gl.R8, format: gl.RED, type: gl.UNSIGNED_BYTE, min: gl.NEAREST, mag: gl.NEAREST, wrap: gl.CLAMP_TO_EDGE, auto: false,
  });
  const backgroundSprite = twgl.createTexture(gl, {
    src: drawStarSprite({ iconPx: BG_STAR_SIZE.max, glowPx: 0, color: BG_STAR_COLOR, scale: SPRITE_SCALE }).canvas,
    premultiplyAlpha: 1, min: gl.LINEAR_MIPMAP_LINEAR, mag: gl.LINEAR,
  });
  const backgroundBuffers = twgl.createBufferInfoFromArrays(gl, { a_corner: { numComponents: 2, data: CORNERS } });
  const background = twgl.createVertexArrayInfo(gl, backgroundProgram, backgroundBuffers);

  let started = null;
  let previous = null;
  let frame = requestAnimationFrame(function draw(now) {
    onFrame(previous === null ? 0 : now - previous, now);
    started ??= now;
    previous = now;
    twgl.resizeCanvasToDisplaySize(canvas, window.devicePixelRatio || 1);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const viewport = { width: canvas.clientWidth, height: canvas.clientHeight };
    const camera = getCamera();
    const view = {
      u_camera: [camera.x, camera.y],
      u_world: [world.width, world.height],
      u_viewport: [viewport.width, viewport.height],
      u_invR: lensInvRadius(viewport),
    };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (edges.length) {
      gl.useProgram(lineProgram.program);
      twgl.setBuffersAndAttributes(gl, lineProgram, lines);
      twgl.setUniforms(lineProgram, {
        ...view,
        u_step: 1 / CONSTELLATION_LINE.pieces,
        u_widthPx: CONSTELLATION_LINE.widthPx,
        u_glowSigma: [CONSTELLATION_LINE.glow * viewport.width, CONSTELLATION_LINE.glow * viewport.height],
        u_color: hexToRgb(CONSTELLATION_LINE.color),
        u_seconds: (now - started) / 1000,
        u_shimmer: [low, baseSec, spread, staggerSec],
        u_ease: EASE_IN_OUT,
      });
      twgl.drawBufferInfo(gl, lines, gl.TRIANGLE_STRIP, strip.length / 2, 0, edges.length);
    }
    const square = visibleSquare(viewport, view.u_invR, cells);
    gl.useProgram(backgroundProgram.program);
    twgl.setBuffersAndAttributes(gl, backgroundProgram, background);
    twgl.setUniforms(backgroundProgram, {
      ...view,
      u_cells: [cells.cols, cells.rows],
      u_firstCell: [
        wrap(Math.floor(camera.x / CELL_PX) - Math.floor(square.cols / 2), cells.cols),
        wrap(Math.floor(camera.y / CELL_PX) - Math.floor(square.rows / 2), cells.rows),
      ],
      u_square: [square.cols, square.rows],
      u_slots: DENSITY.max,
      u_seed: galaxy.seed,
      u_cellPx: CELL_PX,
      u_density: [DENSITY.min, DENSITY.max],
      u_size: [BG_STAR_SIZE.min, BG_STAR_SIZE.max],
      u_minGap: BG_STAR_MIN_GAP_PX,
      u_tries: BG_STAR_TRIES,
      u_clearPx: BLOG_CLEAR_PX,
      u_blogCells: blogCellTexture,
      u_seconds: (now - started) / 1000,
      u_twinkle: [TWINKLE.low, TWINKLE.minSec, TWINKLE.maxSec],
      u_ease: EASE_IN_OUT,
      u_sprite: backgroundSprite,
    });
    twgl.drawBufferInfo(gl, background, gl.TRIANGLE_STRIP, 4, 0, square.cols * square.rows * DENSITY.max);
    if (count) {
      gl.useProgram(program.program);
      twgl.setBuffersAndAttributes(gl, program, stars);
      twgl.setUniforms(program, {
        ...view,
        u_quadPx: sprite.quadPx,
        u_hoverQuadPx: hoverSprite.quadPx,
        u_sprite: sprite.texture,
        u_hoverSprite: hoverSprite.texture,
      });
      twgl.drawBufferInfo(gl, stars, gl.TRIANGLE_STRIP, 4, 0, count);
    }
    frame = requestAnimationFrame(draw);
  });

  return {
    // (hover scale, hovered) per blog star, in galaxy.stars order.
    setStarStates(states) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.attribs.a_state.buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, states);
    },
    destroy() {
      cancelAnimationFrame(frame);
      gl.deleteVertexArray(stars.vertexArrayObject);
      gl.deleteVertexArray(lines.vertexArrayObject);
      gl.deleteVertexArray(background.vertexArrayObject);
      [buffers, lineBuffers, backgroundBuffers].forEach((info) => Object.values(info.attribs).forEach((attrib) => gl.deleteBuffer(attrib.buffer)));
      [sprite.texture, hoverSprite.texture, backgroundSprite, blogCellTexture].forEach((texture) => gl.deleteTexture(texture));
      [program, lineProgram, backgroundProgram].forEach((info) => gl.deleteProgram(info.program));
    },
  };
}
