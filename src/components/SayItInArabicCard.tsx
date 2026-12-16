import { useState } from 'react';
import { ChevronDown, ChevronUp, Languages } from 'lucide-react';
import type { Language } from '../types';
import { SAY_IT_IN_ARABIC_PHRASES } from '../data/omanData';
import { UI_COPY } from '../i18n/translations';

interface SayItInArabicCardProps {
  lang: Language;
  defaultOpen?: boolean;
}

export function SayItInArabicCard({ lang, defaultOpen = false }: SayItInArabicCardProps) {
  const [open, setOpen] = useState(defaultOpen);
  const t = UI_COPY[lang].sayIt;

  return (
    <section
      aria-label={t.title}
      className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full min-h-[56px] px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-start hover:bg-[#FBF9F5] dark:hover:bg-[#1B2326] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#B56E37]/12 dark:bg-[#B56E37]/25 text-[#8B4E20] dark:text-[#E4B887] flex items-center justify-center shrink-0">
            <Languages className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
              {t.title}
            </div>
            <div className="text-sm text-[#5C554C] dark:text-[#BDB4A6] truncate">
              {t.subtitle}
            </div>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9] shrink-0">
          <span>{open ? t.toggleHide : t.toggleShow}</span>
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {open && (
        <div className="px-4 pb-4 pt-2 sm:px-5 sm:pb-5 border-t border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SAY_IT_IN_ARABIC_PHRASES.map((phrase) => (
            <div
              key={phrase.id}
              className="p-3.5 rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="text-base font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                  {phrase.english}
                </div>
                <div className="text-sm font-mono text-[#0E4D52] dark:text-[#5DC2C9]">
                  {phrase.transliteration}
                </div>
              </div>
              <div
                dir="rtl"
                className="text-lg font-bold text-[#8B4E20] dark:text-[#E4B887] shrink-0"
              >
                {phrase.arabic}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
