import { KNOW_MORE_BY_LEVEL } from '../data/mockData';
import IdiomsSection from './IdiomsSection';
import SlangSection from './SlangSection';
import StylesSection from './StylesSection';

export default function KnowMorePage({ level, sectionKey, defaultStyle, uiLang, onSaveToVocab }) {
  const isEn = uiLang === 'en';

  if (sectionKey === 'idioms') {
    return (
      <IdiomsSection
        level={level}
        uiLang={uiLang}
        onSaveToVocab={onSaveToVocab}
      />
    );
  }

  if (sectionKey === 'slang' || sectionKey === 'know:slang') {
    return (
      <SlangSection
        level={level}
        uiLang={uiLang}
        onSaveToVocab={onSaveToVocab}
      />
    );
  }

  if (sectionKey === 'styles') {
    return (
      <StylesSection
        level={level}
        defaultStyle={defaultStyle}
        uiLang={uiLang}
        onSaveToVocab={onSaveToVocab}
      />
    );
  }

  const levelPack = KNOW_MORE_BY_LEVEL[level] || KNOW_MORE_BY_LEVEL.B2;
  const items = levelPack[sectionKey] || levelPack.lexis;

  return (
    <div className="ve-surface rounded-2xl border p-5 space-y-3">
      <h2 className="text-lg font-semibold">{isEn ? 'Reference' : 'Справочник'} · {level}</h2>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.en} className="ve-card flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-sm">
            <div>
              <div className="font-medium">{item.en}</div>
              <div className="ve-muted text-xs">{item.ru}</div>
            </div>
            <button
              type="button"
              onClick={() => onSaveToVocab?.({ word: item.en, translation: item.ru, example: '', level })}
              className="ve-btn-ghost rounded-xl border px-3 py-1.5 text-xs"
            >
              + {isEn ? `Add to ${level}` : `В ${level}`}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
