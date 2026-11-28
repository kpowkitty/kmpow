// Background stars, generated per cell from its hash, so nothing is stored. The GPU and the generated JS copy compute
// identical stars. The randomness lives here too: a library's JS copy is built from its own file alone.

// Integer coordinates → well-mixed uint, for seeding one sequence per grid cell.
uint hash2(int col, int row, uint seed) {
  uint h = seed ^ (uint(col) * 0x27d4eb2du) ^ (uint(row) * 0x165667b1u);
  h = (h ^ (h >> 15u)) * 0x85ebca6bu;
  h = (h ^ (h >> 13u)) * 0xc2b2ae35u;
  return h ^ (h >> 16u);
}

// mulberry32: advances `state` and returns a float in [0, 1). Uses the top 24 bits, which a GPU float holds exactly
// (all 32 would round the largest values up to 1.0).
float nextRandom(inout uint state) {
  state = state + 0x6d2b79f5u;
  uint t = state;
  t = (t ^ (t >> 15u)) * (t | 1u);
  t = t ^ (t + (t ^ (t >> 7u)) * (t | 61u));
  t = t ^ (t >> 14u);
  return float(t >> 8u) / 16777216.0;
}

// The `index`-th value (from 0) of the sequence seeded with `seed`.
float randomAt(uint seed, int index) {
  uint state = seed;
  float value = nextRandom(state);
  for (int i = 0; i < index; i++) value = nextRandom(state);
  return value;
}

const int MAX_STARS_PER_CELL = 8;

int maxStarsPerCell() {
  return MAX_STARS_PER_CELL;
}

// Star `slot` of a cell as (x, y world px, size px, twinkle phase 0..1); size 0 means the slot is empty (sizes must be
// positive). Each star gets `tries` attempts to keep `minGap` px from the cell's earlier stars and `clearPx` px from
// the cell's center (where a blog star sits; 0 when it has none), then is dropped.
// density: (min, max) stars per cell; size: (min, max) px.
vec4 backgroundStar(int col, int row, uint seed, int slot, float cellPx, vec2 density, vec2 size, float minGap, int tries, float clearPx) {
  vec2 center = (vec2(float(col), float(row)) + 0.5) * cellPx;
  uint state = hash2(col, row, seed);
  int count = int(density.x) + int(floor(nextRandom(state) * (density.y - density.x + 1.0)));
  vec4 placed[MAX_STARS_PER_CELL];
  int n = 0;
  for (int i = 0; i < MAX_STARS_PER_CELL; i++) {
    if (i >= count || n > slot) break;
    for (int t = 0; t < tries; t++) {
      vec2 p = vec2((float(col) + nextRandom(state)) * cellPx, (float(row) + nextRandom(state)) * cellPx);
      bool clear = distance(p, center) >= clearPx;
      for (int j = 0; j < MAX_STARS_PER_CELL; j++) {
        if (j >= n) break;
        if (distance(placed[j].xy, p) < minGap) clear = false;
      }
      if (!clear) continue;
      float s = size.x + nextRandom(state) * (size.y - size.x);
      placed[n] = vec4(p, s, nextRandom(state));
      n++;
      break;
    }
  }
  if (slot >= n) return vec4(0.0);
  return placed[slot];
}

// How long star `slot` of a cell takes to twinkle once, between minSec and maxSec. Drawn from its own sequence (the
// cell's hash under a different seed), so it never shifts where stars are placed.
float twinkleSeconds(int col, int row, uint seed, int slot, float minSec, float maxSec) {
  return mix(minSec, maxSec, randomAt(hash2(col, row, seed ^ 0x9e3779b9u), slot));
}
