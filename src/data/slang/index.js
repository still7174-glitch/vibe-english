import b1 from './b1.json';
import a1a2 from './a1-a2.json';
import b2 from './b2.json';
import c1 from './c1.json';

const A1_A2_ITEMS = Array.isArray(a1a2) ? a1a2 : [];
const SLANG_BY_LEVEL = {
  A1: A1_A2_ITEMS,
  A2: A1_A2_ITEMS,
  B1: Array.isArray(b1) ? b1 : [],
  B2: Array.isArray(b2) ? b2 : [],
  C1: Array.isArray(c1) ? c1 : [],
};

const SAFE_REGISTERS = new Set(['colloquial', 'slang']);

export function getSlangByLevel(level = 'B1', options = {}) {
  const { safeOnly = false, category = null } = options;
  const key = String(level || 'B1').toUpperCase();
  const baseItems = SLANG_BY_LEVEL[key] || SLANG_BY_LEVEL.B1;

  return baseItems.filter((item) => {
    const matchesCategory = !category || category === 'all' || item.category === category;
    const matchesSafety = !safeOnly || SAFE_REGISTERS.has(item.register);
    return matchesCategory && matchesSafety;
  });
}

export function getAllSlang(options = {}) {
  const { safeOnly = false, category = null } = options;

  return Object.entries(SLANG_BY_LEVEL)
    .flatMap(([level, items]) =>
      (Array.isArray(items) ? items : []).map((item) => ({
        ...item,
        level: item.level || level,
      }))
    )
    .filter((item) => {
      const matchesCategory = !category || category === 'all' || item.category === category;
      const matchesSafety = !safeOnly || SAFE_REGISTERS.has(item.register);
      return matchesCategory && matchesSafety;
    });
}

export function registerSlangLevel(level, items) {
  const key = String(level || '').toUpperCase();
  if (!Object.prototype.hasOwnProperty.call(SLANG_BY_LEVEL, key)) {
    return;
  }
  SLANG_BY_LEVEL[key] = Array.isArray(items) ? items : [];
}

export default SLANG_BY_LEVEL;
