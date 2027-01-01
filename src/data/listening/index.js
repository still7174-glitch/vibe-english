import a1Pack from './a1.json';

const rawPacks = {
  A1: a1Pack,
};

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
  return LISTENING_PACKS_BY_LEVEL[level]?.clips || [];
}

export default LISTENING_PACKS_BY_LEVEL;
