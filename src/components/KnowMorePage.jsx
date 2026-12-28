import { FUNCTIONAL_STYLES, KNOW_MORE_BY_LEVEL } from '../data/mockData';
import IdiomsSection from './IdiomsSection';
import SlangSection from './SlangSection';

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
      <div className="ve-surface rounded-2xl border p-5 space-y-3">
        <h2 className="text-lg font-semibold">{isEn ? 'Functional Styles' : 'Функциональные стили речи'}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {FUNCTIONAL_STYLES.map((style) => (
            <div
              key={style.id}
              className={`rounded-xl border p-4 space-y-1.5 ${
                style.id === defaultStyle ? 've-pill-active' : 've-card'
              }`}
            >
              <div className="font-semibold">{isEn ? style.titleEn : style.titleRu}</div>
              <div className="ve-muted text-xs">{isEn ? style.descEn : style.descRu}</div>
              <div className="ve-surface rounded-lg border p-2.5 text-xs">{style.example}</div>
            </div>
          ))}
        </div>
      </div>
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
