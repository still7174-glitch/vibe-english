import general from './general.json';
import casual from './casual.json';
import academic from './academic.json';
import business from './business.json';

export const STYLE_LIST = [
  { key: 'general', labelRu: 'Общий', labelEn: 'General' },
  { key: 'casual', labelRu: 'Разговорный', labelEn: 'Casual' },
  { key: 'academic', labelRu: 'Академический', labelEn: 'Academic' },
  { key: 'business', labelRu: 'Деловой', labelEn: 'Business' },
];

const STYLES_BY_KEY = {
  general,
  casual,
  academic,
  business,
};

export function getStylePack(style = 'general', level = 'core') {
  const styleKey = STYLES_BY_KEY[style] ? style : 'general';
  const levelKey = level === 'advanced' ? 'advanced' : 'core';
  const pack = STYLES_BY_KEY[styleKey];

  return {
    style: styleKey,
    level: levelKey,
    titleRu: pack.titleRu,
    titleEn: pack.titleEn,
    ...(pack.levels?.[levelKey] || {
      summaryRu: '',
      summaryEn: '',
      vocab: [],
      patterns: [],
      tasks: [],
    }),
  };
}
