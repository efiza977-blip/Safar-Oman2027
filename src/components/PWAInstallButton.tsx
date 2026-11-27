import { useState } from 'react';
import { Download, X } from 'lucide-react';
import type { Language } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang: Language;
}

export function PWAInstallButton({ lang }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const isAr = lang === 'ar';

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#0E4D52]/30 bg-[#0E4D52]/8 hover:bg-[#0E4D52]/15 text-[#0E4D52] dark:border-[#5DC2C9]/35 dark:bg-[#146B72]/20 dark:hover:bg-[#146B72]/35 dark:text-[#9BE2E6] text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{isAr ? 'تثبيت التطبيق' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#1D1B18]/15 bg-white hover:bg-[#EFE9DF] text-[#1D1B18] dark:border-[#F4EFE6]/15 dark:bg-[#1B2326] dark:hover:bg-[#222C30] dark:text-[#F4EFE6] text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>{isAr ? 'تثبيت على iOS' : 'Install on iOS'}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#151C1E] border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display-serif text-lg font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                  {isAr ? 'تثبيت سفر عُمان على الآيفون' : 'Install Safar Oman on iPhone / iPad'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={isAr ? 'إغلاق' : 'Close'}
                  className="p-1.5 rounded-lg text-[#5C554C] hover:text-[#1D1B18] dark:text-[#BDB4A6] dark:hover:text-[#F4EFE6] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs sm:text-sm text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
                {isAr ? (
                  <>
                    ١. اضغط على زر <strong>المشاركة</strong> في شريط سفاري.
                    <br />
                    ٢. مرّر للأسفل واختر <strong>إضافة إلى الشاشة الرئيسية</strong>.
                  </>
                ) : (
                  <>
                    1. Tap the <strong>Share</strong> button in your Safari toolbar.
                    <br />
                    2. Scroll down and tap <strong>Add to Home Screen</strong>.
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[40px] rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] text-white text-xs font-semibold cursor-pointer"
              >
                {isAr ? 'حسناً' : 'Got it'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
