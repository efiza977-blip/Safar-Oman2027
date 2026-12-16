import { useEffect } from 'react';
import {
  X,
  PhoneCall,
  ShieldAlert,
  Database,
  MapPin,
  Store,
  BarChart3,
  Compass,
} from 'lucide-react';
import type { Language } from '../types';
import { OMAN_REAL_FACTS } from '../data/omanData';
import { UI_COPY } from '../i18n/translations';

interface AboutSafetyModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
}

export function AboutSafetyModal({ open, lang, onClose }: AboutSafetyModalProps) {
  const t = UI_COPY[lang].aboutSafety;
  const isAr = lang === 'ar';

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-safety-modal-title"
      className="fixed inset-0 z-50 bg-black/50 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FBF9F5] dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 max-w-2xl w-full max-h-[88vh] overflow-y-auto p-5 sm:p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 pb-3.5">
          <h2
            id="about-safety-modal-title"
            className="font-display-serif text-xl sm:text-2xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]"
          >
            {t.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl border border-[#1D1B18]/15 bg-white text-[#1D1B18] hover:bg-[#EFE9DF] dark:border-[#F4EFE6]/15 dark:bg-[#1B2326] dark:text-[#F4EFE6] dark:hover:bg-[#222C30] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Emergency Disclaimer */}
          <div className="p-4 rounded-xl bg-red-50/80 dark:bg-red-950/35 border border-red-200 dark:border-red-800/45 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-red-900 dark:text-red-200">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{t.emergencyHeading}</span>
            </div>
            <p className="text-base text-red-950/85 dark:text-red-100/90 leading-relaxed">
              {t.emergencyBody}
            </p>
            <a
              href="tel:9999"
              className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-sm font-semibold"
            >
              <PhoneCall className="w-4 h-4 shrink-0" />
              <span>{t.emergencyCta}</span>
            </a>
          </div>

          {/* How Safar Oman Works */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#8B4E20] dark:text-[#E4B887]">
              <Store className="w-4 h-4 shrink-0" />
              <span>{t.businessModelHeading}</span>
            </div>
            <p className="text-base text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
              {t.businessModelBody}
            </p>
          </div>

          {/* Real Sourced Oman Facts */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span>{t.realFactsHeading}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {OMAN_REAL_FACTS.map((fact) => (
                <div
                  key={fact.id}
                  className="p-3 rounded-xl bg-[#FBF9F5] dark:bg-[#151C1E] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/10 space-y-1"
                >
                  <div className="font-mono text-2xl font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                    {fact.stat}
                  </div>
                  <div className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                    {isAr ? fact.labelAr : fact.labelEn}
                  </div>
                  <div className="text-xs text-[#5C554C] dark:text-[#BDB4A6] leading-snug">
                    {isAr ? fact.sourceAr : fact.sourceEn}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Data Sources */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
              <Database className="w-4 h-4 shrink-0" />
              <span>{t.dataSourcesHeading}</span>
            </div>
            <p className="text-base text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
              {t.dataSourcesBody}
            </p>
          </div>

          {/* Sample & Draft Disclaimer */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#8B4E20] dark:text-[#E4B887]">
              <Compass className="w-4 h-4 shrink-0" />
              <span>{t.accuracyHeading}</span>
            </div>
            <p className="text-base text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
              {t.accuracyBody}
            </p>
          </div>

          {/* Location Privacy Note */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>{t.privacyHeading}</span>
            </div>
            <p className="text-base text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
              {t.privacyBody}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
