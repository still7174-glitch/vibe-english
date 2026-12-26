import a1 from './grammar/a1.json';
import a2 from './grammar/a2.json';
import b1 from './grammar/b1.json';
import b2 from './grammar/b2.json';
import c1 from './grammar/c1.json';

function normalizeRule(rule, level, idx) {
  const examples = Array.isArray(rule?.examples) ? rule.examples : [];
  const practice = Array.isArray(rule?.practice) ? rule.practice : [];

  return {
    id: rule?.id || `${level.toLowerCase()}-g-${idx + 1}`,
    level,
    title: rule?.title || 'Untitled rule',
    titleRu: rule?.titleRu || '',
    formula: rule?.formula || '',
    summary: rule?.summary || '',
    summaryRu: rule?.summaryRu || '',
    notes: Array.isArray(rule?.notes) ? rule.notes : [],
    examples,
    practice,
  };
}

export const GRAMMAR_LIBRARY = {
  A1: (Array.isArray(a1) ? a1 : []).map((r, i) => normalizeRule(r, 'A1', i)),
  A2: (Array.isArray(a2) ? a2 : []).map((r, i) => normalizeRule(r, 'A2', i)),
  B1: (Array.isArray(b1) ? b1 : []).map((r, i) => normalizeRule(r, 'B1', i)),
  B2: (Array.isArray(b2) ? b2 : []).map((r, i) => normalizeRule(r, 'B2', i)),
  C1: (Array.isArray(c1) ? c1 : []).map((r, i) => normalizeRule(r, 'C1', i)),
};
