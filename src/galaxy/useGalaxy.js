import { useResource } from '../lib/api';
import { buildConstellations } from './constellations';
import { galaxyCells } from './instances';

const built = new WeakMap();

function constellationsOf(galaxy) {
  if (!built.has(galaxy)) built.set(galaxy, buildConstellations(galaxy.stars, galaxyCells(galaxy)));
  return built.get(galaxy);
}

// The galaxy and its constellations, fetched and built once for the whole app.
export function useGalaxy() {
  const { data: galaxy, error, loading } = useResource('/api/galaxy/');
  return { galaxy, constellations: galaxy && constellationsOf(galaxy), error, loading };
}
