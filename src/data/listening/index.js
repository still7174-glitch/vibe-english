import a1Pack from './a1.json';
import a2Pack from './a2.json';
import b1Pack from './b1.json';
import b2Pack from './b2.json';

const rawPacks = { A1: a1Pack, A2: a2Pack, B1: b1Pack, B2: b2Pack };

function normalizePack(pack) {
  if (!pack) return { clips: [] };
  if (Array.isArray(pack)) return { clips: pack };
  if (Array.isArray(pack.clips)) return { clips: pack.clips };
  return { clips: [] };
}

export const LISTENING_PACKS_BY_LEVEL = Object.fromEntries(
  Object.entries(rawPacks).map(([level, pack]) => [level, normalizePack(pack)])
);

export function getListeningClips(level = 'A1') {
  const normalized = String(level || 'A1').trim().toUpperCase();
  return LISTENING_PACKS_BY_LEVEL[normalized]?.clips || [];
}

export default LISTENING_PACKS_BY_LEVEL;
