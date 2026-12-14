import { useEffect, useState, type FormEvent } from 'react';
import {
  X,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Send,
  Calendar,
} from 'lucide-react';
import type { Language, PilotWaitlistEntry } from '../types';
import { UI_COPY } from '../i18n/translations';
import { savePilotWaitlistEntry } from '../utils/offlineStorage';

export type PaidMembershipTier = 'plus' | 'family';

interface MembershipPaymentModalProps {
  open: boolean;
  lang: Language;
  tier?: PaidMembershipTier;
  onBackToPlans?: () => void;
  onWaitlistJoined?: (entry: PilotWaitlistEntry) => void;
  onNavigateTab?: (tab: 'marketplace' | 'planner') => void;
  onClose: () => void;
}

export function MembershipPaymentModal({
  open,
  lang,
  onBackToPlans,
  onWaitlistJoined,
  onClose,
}: MembershipPaymentModalProps) {
  const t = UI_COPY[lang].safarPlus.waitlistModal;
  const isAr = lang === 'ar';

  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [tripTiming, setTripTiming] = useState<string>(
    t.timingOptions[0] ?? 'Next 30 days'
  );
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedEntry, setSubmittedEntry] = useState<PilotWaitlistEntry | null>(null);

  useEffect(() => {
    setTripTiming((prev) =>
      (t.timingOptions as readonly string[]).includes(prev)
        ? prev
        : t.timingOptions[0] ?? prev
    );
  }, [lang, t.timingOptions]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedContact = contact.trim();

    if (!trimmedName || !trimmedContact) {
      setErrorMsg(t.validationError);
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);

    let entry: PilotWaitlistEntry = {
      id: `WL-OM-${Math.floor(1000 + Math.random() * 9000)}`,
      name: trimmedName,
      contact: trimmedContact,
      tripTiming,
      note: note.trim() || undefined,
      createdAt: new Date().toISOString(),
      synced: false,
    };

    if (typeof navigator === 'undefined' || navigator.onLine) {
      try {
        const res = await fetch('/api/waitlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: trimmedName,
            contact: trimmedContact,
            tripTiming,
            note: note.trim(),
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            ok?: boolean;
            entry?: { id?: string; submittedAt?: string };
          };
          entry = {
            ...entry,
            id: data.entry?.id || entry.id,
            createdAt: data.entry?.submittedAt || entry.createdAt,
            synced: true,
          };
        }
      } catch {
        // Fallback cleanly to local persistence when offline or backend unavailable
      }
    }

    savePilotWaitlistEntry(entry);
    setSubmittedEntry(entry);
    onWaitlistJoined?.(entry);
    setSubmitting(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pilot-waitlist-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 dark:bg-black/80 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-[#FBF9F5] dark:bg-[#13191B] rounded-2xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 max-w-lg w-full shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            {onBackToPlans && !submittedEntry && (
              <button
                type="button"
                onClick={onBackToPlans}
                aria-label={t.backBtn}
                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 bg-white dark:bg-[#1B2326] text-[#1D1B18] dark:text-[#F4EFE6] hover:bg-[#EFE9DF] dark:hover:bg-[#222C30] shrink-0 cursor-pointer"
              >
                {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              </button>
            )}
            <div className="space-y-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B56E37] dark:text-[#E4B887]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{t.passLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{t.passPrice}</span>
              </div>
              <h2
                id="pilot-waitlist-title"
                className="font-display-serif text-xl sm:text-2xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]"
              >
                {t.title}
              </h2>
              <p className="text-xs text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
                {t.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 bg-white dark:bg-[#1B2326] text-[#5C554C] dark:text-[#BDB4A6] hover:bg-[#EFE9DF] dark:hover:bg-[#222C30] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6">
          {submittedEntry ? (
            <div className="rounded-2xl bg-emerald-50/85 dark:bg-emerald-950/35 border border-emerald-300 dark:border-emerald-700/50 p-5 text-center space-y-3.5">
              <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-700 dark:text-emerald-400" />
              <h3 className="font-display-serif text-xl font-semibold text-emerald-950 dark:text-emerald-100">
                {t.successTitle}
              </h3>
              <p className="text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 leading-relaxed">
                {t.successBody}
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-[#151C1E] border border-emerald-200 dark:border-emerald-800/60 text-xs">
                <span className="text-[#5C554C] dark:text-[#BDB4A6]">{t.refLabel}:</span>
                <span className="font-mono font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                  #{submittedEntry.id}
                </span>
              </div>
              {!submittedEntry.synced && (
                <p className="text-[11px] text-amber-800 dark:text-amber-300">{t.offlineNote}</p>
              )}
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                {onBackToPlans && (
                  <button
                    type="button"
                    onClick={onBackToPlans}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-white dark:bg-[#151C1E] text-xs font-medium text-[#1D1B18] dark:text-[#F4EFE6] cursor-pointer"
                  >
                    {t.backBtn}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  {t.closeBtn}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                  {t.fullNameLabel} *
                </span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.fullNamePlaceholder}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-white dark:bg-[#1B2326] text-sm text-[#1D1B18] dark:text-[#F4EFE6] placeholder:text-[#8E8477]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                  {t.contactLabel} *
                </span>
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder={t.contactPlaceholder}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-white dark:bg-[#1B2326] text-sm text-[#1D1B18] dark:text-[#F4EFE6] placeholder:text-[#8E8477]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9]" />
                  <span>{t.timingLabel}</span>
                </span>
                <select
                  value={tripTiming}
                  onChange={(e) => setTripTiming(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-white dark:bg-[#1B2326] text-sm text-[#1D1B18] dark:text-[#F4EFE6]"
                >
                  {t.timingOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                  {t.noteLabel}
                </span>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t.notePlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-white dark:bg-[#1B2326] text-sm text-[#1D1B18] dark:text-[#F4EFE6] placeholder:text-[#8E8477]"
                />
              </label>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/60 px-3 py-2 text-xs font-medium text-red-700 dark:text-red-300"
                >
                  {errorMsg}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                {onBackToPlans && (
                  <button
                    type="button"
                    onClick={onBackToPlans}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 text-xs font-medium text-[#1D1B18] dark:text-[#F4EFE6] hover:bg-[#EFE9DF] dark:hover:bg-[#1B2326] cursor-pointer"
                  >
                    {t.backBtn}
                  </button>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-xs sm:text-sm font-semibold disabled:opacity-60 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? t.submittingBtn : t.submitBtn}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
