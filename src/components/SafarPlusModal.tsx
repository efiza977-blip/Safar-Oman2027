import { useEffect } from 'react';
import { Check, CheckCircle2, Crown, Lock, Sparkles, X } from 'lucide-react';
import type { Language } from '../types';
import { UI_COPY } from '../i18n/translations';

interface SafarPlusModalProps {
  open: boolean;
  lang: Language;
  isPlusActive: boolean;
  isDemoMode?: boolean;
  onSubscribeDemo: () => void;
  onResetDemoFree: () => void;
  onClose: () => void;
}

export function SafarPlusModal({
  open,
  lang,
  isPlusActive,
  isDemoMode = false,
  onSubscribeDemo,
  onResetDemoFree,
  onClose,
}: SafarPlusModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const t = UI_COPY[lang].safarPlus;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="safar-plus-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 dark:bg-black/75 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-[#FBF9F5] dark:bg-[#13191B] rounded-3xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 max-w-xl w-full shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 flex items-start justify-between gap-4 bg-gradient-to-r from-[#0E4D52]/8 to-[#B56E37]/10">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B4E20] dark:text-[#E4B887]">
              <Crown className="w-4 h-4" />
              <span>{t.modalKicker}</span>
            </div>
            <h2
              id="safar-plus-modal-title"
              className="font-display-serif text-2xl font-bold text-[#1D1B18] dark:text-[#F4EFE6]"
            >
              {t.modalTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-2xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 bg-white dark:bg-[#1B2326] text-[#1D1B18] dark:text-[#F4EFE6] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-base text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
            {t.modalSubtitle}
          </p>

          <div className="rounded-2xl bg-white dark:bg-[#151C1E] border border-[#0E4D52]/25 dark:border-[#5DC2C9]/30 p-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-xl font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                {t.priceTag}
              </div>
              <div className="text-xs text-[#8B4E20] dark:text-[#E4B887] font-medium">
                {t.demoNote}
              </div>
            </div>

            {isPlusActive && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>{t.subscribedBadge}</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-2xl bg-white dark:bg-[#151C1E] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 space-y-2.5">
              <div className="text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                {t.freeHeading}
              </div>
              <ul className="space-y-2">
                {t.freeList.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-sm text-[#5C554C] dark:text-[#BDB4A6]"
                  >
                    <Check className="w-4 h-4 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#151C1E] border border-[#B56E37]/30 dark:border-[#E4B887]/30 space-y-2.5">
              <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8B4E20] dark:text-[#E4B887]">
                {isPlusActive ? <Sparkles className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                <span>{t.plusHeading}</span>
              </div>
              <ul className="space-y-2">
                {t.plusList.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-sm text-[#1D1B18]/90 dark:text-[#F4EFE6]/90"
                  >
                    <Check className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-2 space-y-2.5">
            {!isPlusActive ? (
              <button
                type="button"
                onClick={() => {
                  onSubscribeDemo();
                  onClose();
                }}
                className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-base font-semibold cursor-pointer transition-colors"
              >
                <Sparkles className="w-5 h-5 shrink-0" />
                <span>{t.subscribeDemoBtn}</span>
              </button>
            ) : !isDemoMode ? (
              <button
                type="button"
                onClick={() => {
                  onResetDemoFree();
                  onClose();
                }}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-white dark:bg-[#1B2326] text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6] cursor-pointer"
              >
                <span>{t.resetDemoBtn}</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
