import {
  X,
  ShieldCheck,
  Check,
  RotateCcw,
  CheckCheck,
  Car,
  Fuel,
  Gauge,
  Wrench,
  Droplets,
  Compass,
} from 'lucide-react';
import type { Language } from '../types';

interface FourByFourChecklistModalProps {
  open: boolean;
  lang: Language;
  checkedIds: string[];
  onToggleItem: (id: string) => void;
  onCheckAll: (allIds: string[]) => void;
  onResetAll: () => void;
  onClose: () => void;
}

export interface ChecklistGearItem {
  id: string;
  icon: typeof Wrench;
  titleEn: string;
  titleAr: string;
  detailEn: string;
  detailAr: string;
  critical: boolean;
}

export const FOUR_BY_FOUR_CHECKLIST_ITEMS: ChecklistGearItem[] = [
  {
    id: 'recovery-boards',
    icon: Car,
    titleEn: 'Recovery Boards / Sand Tracks (Pair)',
    titleAr: 'ألواح الإنقاذ للرمال والوحل (زوج)',
    detailEn: 'Essential self-recovery traction for soft Wahiba Sands dunes and loose wadi gravel beds.',
    detailAr: 'ضرورية للخروج الذاتي من الرمال الناعمة في وهيبة أو حصى الأودية الرخو.',
    critical: true,
  },
  {
    id: 'tire-gauge-compressor',
    icon: Gauge,
    titleEn: 'Tire Pressure Gauge & 12V Air Compressor',
    titleAr: 'مقياس ضغط الإطارات ومنفاخ هواء 12V',
    detailEn: 'Deflate to 16–18 PSI for desert sand and re-inflate to highway PSI before asphalt return.',
    detailAr: 'لتنسيم الإطارات إلى ١٦–١٨ PSI على الكثبان وإعادة نفخها قبل العودة للطريق المعبد.',
    critical: true,
  },
  {
    id: 'spare-fuel',
    icon: Fuel,
    titleEn: 'Spare Fuel Jerry Can (+20 L) & Coolant',
    titleAr: 'جالون وقود احتياطي (+٢٠ لتر) ومبرد',
    detailEn: 'Safety reserve for remote stretches across Empty Quarter, Jebel Shams, and Wadi Bani Awf.',
    detailAr: 'احتياطي أمان للمسافات الطويلة في الربع الخالي وجبل شمس ووادي بني عوف.',
    critical: true,
  },
  {
    id: 'low-range-4l',
    icon: Compass,
    titleEn: 'Low-Range (4L) Engagement & Spare Tire Checked',
    titleAr: 'فحص الدبل الثقيل (4L) والإطار الاحتياطي',
    detailEn: 'Royal Oman Police inspect 4L capability at the Birkat Al Mouz checkpoint for Jebel Akhdar.',
    detailAr: 'تفحص شرطة عُمان السلطانية جاهزية 4L في نقطة بركة الموز للصعود للجبل الأخضر.',
    critical: true,
  },
  {
    id: 'tow-strap-shackles',
    icon: Wrench,
    titleEn: '8-Ton Kinetic Tow Strap, Rated Shackles & Shovel',
    titleAr: 'حبل سحب ٨ طن، أقفال معدنية ومجرفة',
    detailEn: 'Never hook onto plastic bumpers; verify rated front & rear recovery points before departure.',
    detailAr: 'تأكد من نقاط السحب الحديدية الأمامية والخلفية قبل الانطلاق ولا تربط أبداً بالصدام.',
    critical: false,
  },
  {
    id: 'water-gpx-rop',
    icon: Droplets,
    titleEn: '4L Water / Person, First-Aid & Offline GPX Loaded',
    titleAr: '٤ لتر ماء/شخص، حقيبة إسعاف وخرائط GPX',
    detailEn: 'Helpful in low-signal canyons and heatwaves; dial 9999 (needs mobile signal) in any mountain emergency.',
    detailAr: 'لضمان الأمان في المناطق المنقطعة التغطية؛ طوارئ شرطة عُمان السلطانية 9999.',
    critical: true,
  },
];

export function FourByFourChecklistModal({
  open,
  lang,
  checkedIds,
  onToggleItem,
  onCheckAll,
  onResetAll,
  onClose,
}: FourByFourChecklistModalProps) {
  if (!open) return null;

  const isAr = lang === 'ar';
  const totalCount = FOUR_BY_FOUR_CHECKLIST_ITEMS.length;
  const checkedCount = FOUR_BY_FOUR_CHECKLIST_ITEMS.filter((item) =>
    checkedIds.includes(item.id)
  ).length;
  const progressPct = Math.round((checkedCount / totalCount) * 100);
  const allReady = checkedCount === totalCount;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checklist-4x4-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55 dark:bg-black/75 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-[#FBF9F5] dark:bg-[#13191B] rounded-2xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#B56E37] dark:text-[#E4B887]">
              <Car className="w-3.5 h-3.5" />
              <span>{isAr ? 'جاهزية الأودية والصحاري' : 'Remote Wadi & Desert Readiness'}</span>
            </div>
            <h2
              id="checklist-4x4-modal-title"
              className="font-display-serif text-xl sm:text-2xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]"
            >
              {isAr ? 'قائمة الفحص قبل الانطلاق بالدفع الرباعي' : '4x4 Pre-Flight Checklist'}
            </h2>
            <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">
              {isAr
                ? 'تحقق من توفر المعدات الأساسية قبل التوجه إلى الأودية الجبلية أو رمال وهيبة.'
                : 'Verify essential recovery, tire, fuel, and safety gear before heading to remote Omani wadis.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 bg-white dark:bg-[#1B2326] text-[#5C554C] dark:text-[#BDB4A6] hover:bg-[#EFE9DF] dark:hover:bg-[#222C30] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* Progress Bar + Ready Banner */}
          <div className="rounded-xl bg-white dark:bg-[#151C1E] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                {allReady
                  ? isAr
                    ? 'المركبة جاهزة تماماً للأودية البعيدة'
                    : 'All Gear Verified — Ready for Remote Wadis'
                  : isAr
                    ? 'تقدم فحص الجاهزية'
                    : 'Pre-Flight Gear Progress'}
              </span>
              <span className="font-mono tabular-nums font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                {checkedCount} / {totalCount} ({progressPct}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#EFE9DF] dark:bg-[#1B2326] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  allReady ? 'bg-emerald-600' : 'bg-[#0E4D52] dark:bg-[#5DC2C9]'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Checklist Items */}
          <div className="space-y-2">
            {FOUR_BY_FOUR_CHECKLIST_ITEMS.map((item) => {
              const Icon = item.icon;
              const isChecked = checkedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  role="checkbox"
                  aria-checked={isChecked}
                  onClick={() => onToggleItem(item.id)}
                  className={`w-full text-start p-3.5 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer ${
                    isChecked
                      ? 'bg-emerald-50/70 border-emerald-300 dark:bg-emerald-950/30 dark:border-emerald-700/50'
                      : 'bg-white border-[#1D1B18]/10 hover:bg-[#EFE9DF]/50 dark:bg-[#151C1E] dark:border-[#F4EFE6]/12 dark:hover:bg-[#1B2326]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 mt-0.5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      isChecked
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-[#1D1B18]/25 dark:border-[#F4EFE6]/30 bg-[#FBF9F5] dark:bg-[#1B2326]'
                    }`}
                  >
                    {isChecked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </div>

                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-xs sm:text-sm font-semibold ${
                          isChecked
                            ? 'text-emerald-950 dark:text-emerald-100 line-through decoration-emerald-600/40'
                            : 'text-[#1D1B18] dark:text-[#F4EFE6]'
                        }`}
                      >
                        {isAr ? item.titleAr : item.titleEn}
                      </span>
                      <Icon className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887] shrink-0" />
                    </div>
                    <p className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
                      {isAr ? item.detailAr : item.detailEn}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Footer Controls */}
          <div className="pt-2 border-t border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onCheckAll(FOUR_BY_FOUR_CHECKLIST_ITEMS.map((i) => i.id))}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#0E4D52]/30 bg-[#0E4D52]/8 hover:bg-[#0E4D52]/15 text-[#0E4D52] dark:border-[#5DC2C9]/35 dark:bg-[#146B72]/20 dark:text-[#9BE2E6] text-xs font-semibold cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>{isAr ? 'تحديد الكل' : 'Check All'}</span>
              </button>

              <button
                type="button"
                onClick={onResetAll}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 text-[#5C554C] dark:text-[#BDB4A6] hover:bg-[#EFE9DF] dark:hover:bg-[#1B2326] text-xs font-medium cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isAr ? 'إعادة ضبط' : 'Reset'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isAr ? 'حفظ والعودة للرحلة' : 'Done & Return to Plan'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
