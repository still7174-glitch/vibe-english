import a1 from './a1.json';
import a2 from './a2.json';
import b1 from './b1.json';
import b2 from './b2.json';
import c1 from './c1.json';
const IDIOMS_BY_LEVEL = {
  A1: Array.isArray(a1) ? a1 : [],
  A2: Array.isArray(a2) ? a2 : [],
  B1: Array.isArray(b1) ? b1 : [],
  B2: Array.isArray(b2) ? b2 : [],
  C1: Array.isArray(c1) ? c1 : [],
};

export function getIdiomsByLevel(level = 'A1') {
  const key = String(level || 'A1').toUpperCase();
  return IDIOMS_BY_LEVEL[key] || IDIOMS_BY_LEVEL.A1;
}

export function getAllIdioms() {
  return Object.entries(IDIOMS_BY_LEVEL).flatMap(([level, items]) =>
    items.map((item) => ({ ...item, level: item.level || level }))
  );
}

export default IDIOMS_BY_LEVEL;
