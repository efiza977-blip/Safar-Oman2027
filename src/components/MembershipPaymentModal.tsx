import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  X,
  ArrowLeft,
  ArrowRight,
  CreditCard,
  Lock,
  Check,
  CheckCircle2,
  ShieldCheck,
  Store,
  Calendar,
  Receipt,
  Smartphone,
  Wallet,
  Globe,
  Building2,
} from 'lucide-react';
import type {
  Language,
  MembershipInvoiceEntry,
  MembershipSubscriptionState,
} from '../types';
import { UI_COPY } from '../i18n/translations';
import {
  appendMembershipInvoice,
  computeRenewalDateIso,
  saveMembershipReceipt,
  saveMembershipSubscription,
} from '../utils/offlineStorage';

export type PaidMembershipTier = 'plus' | 'family';
type CardKind = 'debit' | 'credit';
type PaymentChannel = 'card' | 'wallet_pay' | 'apple_pay' | 'other_ways';
type CardFieldFocus = 'name' | 'cardNumber' | 'expiry' | 'cvv' | 'omr' | null;

interface MembershipPaymentModalProps {
  open: boolean;
  lang: Language;
  tier: PaidMembershipTier;
  onBackToPlans?: () => void;
  onSubscriptionActivated: (result: {
    tier: PaidMembershipTier;
    subscription: MembershipSubscriptionState;
    invoice: MembershipInvoiceEntry;
  }) => void;
  onOpenManageSubscription?: () => void;
  onNavigateTab: (tab: 'marketplace' | 'planner') => void;
  onClose: () => void;
}

function formatOmr(val: number): string {
  return val.toFixed(3);
}

function detectCardBrand(digits: string, cardKind: CardKind): {
  label: string;
  isAmex: boolean;
  isTouristInternational: boolean;
} {
  if (digits.startsWith('34') || digits.startsWith('37')) {
    return { label: 'American Express', isAmex: true, isTouristInternational: true };
  }
  if (digits.startsWith('4')) {
    return {
      label: cardKind === 'debit' ? 'Visa Debit (OmanNet / Intl)' : 'Visa',
      isAmex: false,
      isTouristInternational: false,
    };
  }
  if (/^(5[1-5]|2[2-7])/.test(digits)) {
    return {
      label: cardKind === 'debit' ? 'Mastercard Debit (OmanNet / Intl)' : 'Mastercard',
      isAmex: false,
      isTouristInternational: false,
    };
  }
  if (digits.startsWith('6')) {
    return {
      label: 'UnionPay / Discover',
      isAmex: false,
      isTouristInternational: true,
    };
  }
  return {
    label:
      cardKind === 'debit'
        ? 'OmanNet Debit · Visa · Mastercard'
        : 'Visa · Mastercard · Amex',
    isAmex: false,
    isTouristInternational: false,
  };
}

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  const isAmex = digits.startsWith('34') || digits.startsWith('37');
  if (isAmex) {
    const trimmed = digits.slice(0, 15);
    const p1 = trimmed.slice(0, 4);
    const p2 = trimmed.slice(4, 10);
    const p3 = trimmed.slice(10, 15);
    return [p1, p2, p3].filter(Boolean).join(' ');
  }
  const trimmed = digits.slice(0, 16);
  return trimmed.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

function detectDeviceWallet(): 'apple' | 'samsung' | 'other' {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod|macintosh|mac os x/.test(ua) && !/windows|android/.test(ua)) {
    return 'apple';
  }
  if (/samsung|sm-|android/.test(ua)) {
    return 'samsung';
  }
  return 'other';
}

function formatDateDisplay(iso: string | null, lang: Language): string {
  if (!iso) return lang === 'ar' ? 'غير محدد' : 'N/A';
  try {
    return new Date(iso).toLocaleDateString(lang === 'ar' ? 'ar-OM' : 'en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function MembershipPaymentModal({
  open,
  lang,
  tier,
  onBackToPlans,
  onSubscriptionActivated,
  onOpenManageSubscription,
  onNavigateTab,
  onClose,
}: MembershipPaymentModalProps) {
  const isAr = lang === 'ar';
  const currency = UI_COPY[lang].currency;
  const t = UI_COPY[lang].safarPlus;

  const [billingCycle, setBillingCycle] = useState<'trip' | 'monthly'>('trip');
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);

  // Muscat / Oman Debit vs Credit & Device Wallet State
  const [cardKind, setCardKind] = useState<CardKind>('debit');
  const [paymentChannel, setPaymentChannel] = useState<PaymentChannel>('card');
  const [focusedField, setFocusedField] = useState<CardFieldFocus>(null);

  // Mock Credit/Debit Card Entry Form + OMR Validation state
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [omrAuthorizedAmount, setOmrAuthorizedAmount] = useState('3.900');

  const [formError, setFormError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [confirmedInvoice, setConfirmedInvoice] = useState<MembershipInvoiceEntry | null>(null);
  const [confirmedSub, setConfirmedSub] = useState<MembershipSubscriptionState | null>(null);

  const deviceWallet = useMemo(() => detectDeviceWallet(), []);

  const basePriceOmr =
    tier === 'family' ? 6.9 : billingCycle === 'monthly' ? 2.5 : 3.9;
  const promoDiscountOmr = promoApplied ? Number((basePriceOmr * 0.1).toFixed(3)) : 0;
  const finalTotalOmr = Number(Math.max(0, basePriceOmr - promoDiscountOmr).toFixed(3));

  // Keep OMR validation field synchronized whenever tier, cycle, or promo updates
  useEffect(() => {
    setOmrAuthorizedAmount(formatOmr(finalTotalOmr));
  }, [finalTotalOmr]);

  useEffect(() => {
    if (open) {
      setBillingCycle('trip');
      setPromoCode('');
      setPromoApplied(false);
      setCardKind('debit');
      setPaymentChannel('card');
      setFocusedField(null);
      setFormError(null);
      setProcessing(false);
      setConfirmedInvoice(null);
      setConfirmedSub(null);
    }
  }, [open, tier]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !processing) onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, processing, onClose]);

  if (!open) return null;

  const tierCopy = t.tiers[tier];
  const cardDigits = cardNumber.replace(/\D/g, '');
  const cardBrandInfo = detectCardBrand(cardDigits, cardKind);

  // CRITICAL UX RULE: Only show "Other ways to pay" when Card Number is focused/active;
  // never show it when Expiry, CVV, Name, or OMR field is clicked.
  const showOtherWaysInCardNumber =
    paymentChannel === 'card' && focusedField === 'cardNumber';

  const handleApplyPromo = () => {
    const clean = promoCode.trim().toUpperCase();
    if (clean === 'OMAN2026' || clean === 'SAFAR10') {
      setPromoApplied(true);
      setFormError(null);
    } else {
      setPromoApplied(false);
      setFormError(
        isAr
          ? 'رمز الخصم غير صالح (جرّب OMAN2026 لخصم ١٠٪).'
          : 'Invalid promo code (try OMAN2026 for 10% off).'
      );
    }
  };

  const handleFillDemoCard = (preset: 'oman_debit' | 'oman_credit' | 'tourist_amex') => {
    setPaymentChannel('card');
    if (preset === 'oman_debit') {
      setCardKind('debit');
      setCardName('Tariq Al-Busaidi');
      setCardNumber('4532 8910 2456 7810');
      setCardExpiry('09/29');
      setCardCvv('428');
    } else if (preset === 'oman_credit') {
      setCardKind('credit');
      setCardName('Huda Al-Harthy');
      setCardNumber('5412 7512 3412 3456');
      setCardExpiry('11/28');
      setCardCvv('619');
    } else {
      setCardKind('credit');
      setCardName('Clara Vance');
      setCardNumber('3782 822463 10005');
      setCardExpiry('08/29');
      setCardCvv('7842');
    }
    setOmrAuthorizedAmount(formatOmr(finalTotalOmr));
    setFormError(null);
  };

  const handleSelectWallet = (wallet: 'apple_pay' | 'wallet_pay') => {
    setPaymentChannel(wallet);
    setFocusedField(null);
    setFormError(null);
  };

  const validateAndSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (processing) return;

    if (paymentChannel === 'card') {
      // 1. Validate Cardholder Name
      if (cardName.trim().length < 2) {
        setFormError(
          isAr
            ? 'يرجى إدخال الاسم المطبوع على البطاقة.'
            : 'Please enter the cardholder name (or click Fill Demo Card).'
        );
        return;
      }

      // 2. Validate Card Number (15 digits for Amex, 16 for Visa/MC/OmanNet/UnionPay)
      const minLen = cardBrandInfo.isAmex ? 15 : 13;
      if (cardDigits.length < minLen || cardDigits.length > 19) {
        setFormError(
          isAr
            ? 'يرجى إدخال رقم بطاقة صحيح (١٥ رقماً لـ Amex أو ١٦ رقماً لباقي البطاقات).'
            : 'Please enter a valid card number (15 digits for Amex, 16 digits for Visa/Mastercard/OmanNet).'
        );
        return;
      }

      // 3. Validate Expiry MM/YY
      const expMatch = /^(\d{2})\/(\d{2})$/.exec(cardExpiry.trim());
      if (!expMatch) {
        setFormError(
          isAr
            ? 'يرجى إدخال تاريخ انتهاء صالح بصيغة MM/YY.'
            : 'Please enter a valid card expiry date in MM/YY format.'
        );
        return;
      }
      const expMonth = Number(expMatch[1]);
      const expYear = 2000 + Number(expMatch[2]);
      if (expMonth < 1 || expMonth > 12 || expYear < 2026) {
        setFormError(
          isAr
            ? 'تاريخ انتهاء البطاقة غير صالح أو منتهي.'
            : 'Card expiry month must be 01–12 and year must be 2026 or later.'
        );
        return;
      }

      // 4. Validate CVV / CID
      const expectedCvvLen = cardBrandInfo.isAmex ? 4 : 3;
      if (cardCvv.trim().length < expectedCvvLen) {
        setFormError(
          isAr
            ? `يرجى إدخال رمز الأمان (${expectedCvvLen} أرقام).`
            : `Please enter a valid ${expectedCvvLen}-digit security code (${cardBrandInfo.isAmex ? 'Amex CID' : 'CVV'}).`
        );
        return;
      }
    }

    // 5. OMR Currency & 3-Decimal Amount Validation
    const cleanOmr = omrAuthorizedAmount.trim();
    if (!/^\d+(\.\d{1,3})?$/.test(cleanOmr)) {
      setFormError(
        isAr
          ? 'خطأ في التحقق من الريال العُماني: يجب أن يكون المبلغ بصيغة رقمية صحيحة (حتى ٣ خانات عشرية).'
          : `OMR validation failed: Enter a valid OMR amount with up to 3 decimals (expected ${formatOmr(finalTotalOmr)} OMR).`
      );
      return;
    }
    const parsedOmr = Number(cleanOmr);
    if (!Number.isFinite(parsedOmr) || Math.abs(parsedOmr - finalTotalOmr) > 0.001) {
      setFormError(
        isAr
          ? `فشل التحقق من مبلغ الريال العُماني: يجب أن يطابق المبلغ المعتمد ${formatOmr(finalTotalOmr)} ${currency}.`
          : `OMR validation failed: Authorized amount must match ${formatOmr(finalTotalOmr)} OMR.`
      );
      return;
    }

    setFormError(null);
    setProcessing(true);

    window.setTimeout(() => {
      const now = new Date();
      const cycle = tier === 'family' ? 'trip' : billingCycle;
      const renewalIso = computeRenewalDateIso(cycle, now);
      const last4 =
        paymentChannel === 'card'
          ? cardDigits.slice(-4)
          : paymentChannel === 'apple_pay'
            ? '8841'
            : paymentChannel === 'wallet_pay'
              ? '6209'
              : '4012';
      const randNum = Math.floor(100000 + Math.random() * 900000);

      const kindTag = cardKind === 'debit' ? (isAr ? 'خصم مباشر' : 'Debit') : isAr ? 'ائتمان' : 'Credit';
      const methodLabel =
        paymentChannel === 'apple_pay'
          ? isAr
            ? `Apple Pay · بطاقة ${kindTag} (مسقط)`
            : `Apple Pay · ${kindTag} (Muscat)`
          : paymentChannel === 'wallet_pay'
            ? isAr
              ? `Wallet Pay · المحفظة الرقمية (مسقط)`
              : `Wallet Pay · Samsung / Oman Mobile`
            : paymentChannel === 'other_ways'
              ? isAr
                ? `طرق دفع أخرى · OmanNet / تحويل بنكي`
                : `Other Ways · OmanNet / Bank Pay`
              : isAr
                ? `بطاقة ${kindTag} (${cardBrandInfo.label})`
                : `${kindTag} Card (${cardBrandInfo.label})`;

      const subscription: MembershipSubscriptionState = {
        tier,
        status: 'active',
        billingCycle: cycle,
        activatedAt: now.toISOString(),
        renewalDate: renewalIso,
        autoRenew: cycle === 'monthly',
      };

      const invoice: MembershipInvoiceEntry = {
        invoiceId: `SF-INV-${randNum}`,
        tier,
        billingCycle: cycle,
        amountOmr: finalTotalOmr,
        methodLabel,
        last4,
        status: 'paid',
        paidAt: now.toISOString(),
        renewalDate: renewalIso,
      };

      saveMembershipReceipt({
        receiptId: `SF-PAY-${randNum}`,
        tier,
        billingCycle: cycle,
        amountOmr: finalTotalOmr,
        methodLabel,
        last4,
        paidAt: now.toISOString(),
      });
      saveMembershipSubscription(subscription);
      appendMembershipInvoice(invoice);

      onSubscriptionActivated({ tier, subscription, invoice });
      setConfirmedSub(subscription);
      setConfirmedInvoice(invoice);
      setProcessing(false);
    }, 850);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="membership-payment-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 dark:bg-black/80 backdrop-blur-xs"
      onClick={() => {
        if (!processing) onClose();
      }}
    >
      <div
        className="bg-[#FBF9F5] dark:bg-[#13191B] rounded-2xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 max-w-4xl w-full shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 py-4 sm:px-7 sm:py-5 border-b border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 flex items-start justify-between gap-4 bg-gradient-to-r from-[#0E4D52]/8 via-transparent to-[#B56E37]/10 dark:from-[#146B72]/22 dark:to-[#B56E37]/15">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B56E37] dark:text-[#E4B887]">
              <Lock className="w-3.5 h-3.5" />
              <span>
                {confirmedInvoice
                  ? isAr
                    ? 'تم تأكيد الاشتراك بنجاح'
                    : 'Subscription Active · Payment Confirmed'
                  : isAr
                    ? 'بوابة دفع مسقط وعُمان (OmanNet & البطاقات الدولية)'
                    : 'Muscat & Oman Checkout (OmanNet · Wallets · Tourist Cards)'}
              </span>
            </div>
            <h2
              id="membership-payment-modal-title"
              className="font-display-serif text-xl sm:text-2xl lg:text-3xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]"
            >
              {confirmedInvoice
                ? isAr
                  ? `تم تفعيل ${tierCopy.name}`
                  : `${tierCopy.name} Is Now Active`
                : isAr
                  ? `الدفع وتفعيل: ${tierCopy.name}`
                  : `Checkout: ${tierCopy.name}`}
            </h2>
            <p className="text-xs sm:text-sm text-[#5C554C] dark:text-[#BDB4A6]">
              {confirmedInvoice
                ? isAr
                  ? 'تم تحديث حالة عضويتك إلى "نشط" وإصدار الفاتورة في لوحة سفري.'
                  : 'Your membership status is now Active and your OMR invoice has been recorded.'
                : isAr
                  ? 'يدعم بطاقات الخصم والائتمان العُمانية (OmanNet) وبطاقات السياح الدولية (Visa وMastercard وAmex).'
                  : 'Supports Oman local Debit/Credit (OmanNet) and international tourist bank cards (Visa, Mastercard, American Express).'}
            </p>
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={onClose}
            aria-label={t.closeBtn}
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 bg-white dark:bg-[#1B2326] text-[#5C554C] dark:text-[#BDB4A6] hover:bg-[#EFE9DF] dark:hover:bg-[#222C30] shrink-0 cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {confirmedInvoice && confirmedSub ? (
          /* CONFIRMED SUBSCRIPTION VIEW */
          <div className="p-4 sm:p-8 max-w-xl mx-auto text-center space-y-5">
            <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-600 dark:text-emerald-400" />
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-600 text-white text-xs font-semibold">
                <Check className="w-3.5 h-3.5" />
                <span>{isAr ? 'حالة الاشتراك: نشط' : 'Membership Status: Active'}</span>
              </div>
              <h3 className="font-display-serif text-2xl font-bold text-[#1D1B18] dark:text-[#F4EFE6] pt-1">
                {tierCopy.name}
              </h3>
              <p className="text-xs sm:text-sm text-[#5C554C] dark:text-[#BDB4A6]">
                {isAr
                  ? 'جميع خصومات مشاريع الجبل الأخضر ومزايا مخطط صديق مفعّلة الآن.'
                  : 'Your Jebel SME partner discounts and Sadeeq planner perks are now unlocked across the app.'}
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#151C1E] border border-[#1D1B18]/12 dark:border-[#F4EFE6]/12 p-4 space-y-2.5 text-xs text-start">
              <div className="flex items-center justify-between">
                <span className="text-[#5C554C] dark:text-[#BDB4A6]">
                  {isAr ? 'رقم الفاتورة' : 'Invoice Reference'}
                </span>
                <span className="font-mono font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                  #{confirmedInvoice.invoiceId}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5C554C] dark:text-[#BDB4A6]">
                  {isAr ? 'المبلغ المدفوع (OMR)' : 'Amount Paid (OMR)'}
                </span>
                <span className="font-mono tabular-nums font-bold text-[#1D1B18] dark:text-[#F4EFE6]">
                  {formatOmr(confirmedInvoice.amountOmr)} {currency}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5C554C] dark:text-[#BDB4A6]">
                  {isAr ? 'تاريخ التجديد / الصلاحية' : 'Renewal / Valid Until'}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-[#1D1B18] dark:text-[#F4EFE6]">
                  <Calendar className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887]" />
                  <span>{formatDateDisplay(confirmedSub.renewalDate, lang)}</span>
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5C554C] dark:text-[#BDB4A6]">
                  {isAr ? 'وسيلة الدفع' : 'Payment Method'}
                </span>
                <span className="font-medium text-[#1D1B18] dark:text-[#F4EFE6]">
                  {confirmedInvoice.methodLabel}
                  {confirmedInvoice.last4 ? ` •••• ${confirmedInvoice.last4}` : ''}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              {onOpenManageSubscription && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenManageSubscription();
                    onClose();
                  }}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#0E4D52]/35 bg-[#0E4D52]/8 hover:bg-[#0E4D52]/15 text-[#0E4D52] dark:border-[#5DC2C9]/35 dark:bg-[#146B72]/25 dark:text-[#9BE2E6] text-xs font-semibold cursor-pointer"
                >
                  <Receipt className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إدارة الاشتراك والفواتير' : 'Manage Subscription'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onNavigateTab('marketplace');
                  onClose();
                }}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-white hover:bg-[#EFE9DF] dark:bg-[#1B2326] dark:hover:bg-[#222C30] text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6] cursor-pointer"
              >
                <Store className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887]" />
                <span>{t.jumpMarketplaceBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onNavigateTab('planner');
                  onClose();
                }}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-xs font-semibold cursor-pointer"
              >
                <span>{t.jumpPlannerBtn}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </button>
            </div>
          </div>
        ) : (
          /* PAYMENT & OMR VALIDATION FORM */
          <div className="p-4 sm:p-7 space-y-5">
            {onBackToPlans && (
              <button
                type="button"
                onClick={onBackToPlans}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                <span>{isAr ? 'العودة لاختيار الباقة' : 'Back to Membership Plans'}</span>
              </button>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: Plan Order Summary */}
              <div className="lg:col-span-5 bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 pb-3">
                  <div>
                    <div className="text-[11px] font-semibold text-[#B56E37] dark:text-[#E4B887]">
                      {isAr ? 'ملخص الاشتراك' : 'Subscription Summary'}
                    </div>
                    <h3 className="font-display-serif text-xl font-bold text-[#1D1B18] dark:text-[#F4EFE6]">
                      {tierCopy.name}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-[#0E4D52]/10 text-[#0E4D52] dark:bg-[#146B72]/30 dark:text-[#5DC2C9] font-mono tabular-nums text-xs font-bold">
                    {tier === 'family' ? '-20% / -15%' : '-15% SME'}
                  </span>
                </div>

                {tier === 'plus' && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                      {isAr ? 'خطة الفوترة' : 'Billing Cycle'}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setBillingCycle('trip')}
                        className={`p-2.5 rounded-xl border text-start transition-colors cursor-pointer ${
                          billingCycle === 'trip'
                            ? 'border-[#0E4D52] bg-[#0E4D52]/8 dark:border-[#5DC2C9] dark:bg-[#146B72]/25'
                            : 'border-[#1D1B18]/12 bg-[#FBF9F5] dark:border-[#F4EFE6]/12 dark:bg-[#1B2326]'
                        }`}
                      >
                        <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                          {isAr ? 'تذكرة رحلة' : 'Single Trip Pass'}
                        </div>
                        <div className="font-mono tabular-nums text-xs font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                          3.900 {currency}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setBillingCycle('monthly')}
                        className={`p-2.5 rounded-xl border text-start transition-colors cursor-pointer ${
                          billingCycle === 'monthly'
                            ? 'border-[#0E4D52] bg-[#0E4D52]/8 dark:border-[#5DC2C9] dark:bg-[#146B72]/25'
                            : 'border-[#1D1B18]/12 bg-[#FBF9F5] dark:border-[#F4EFE6]/12 dark:bg-[#1B2326]'
                        }`}
                      >
                        <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                          {isAr ? 'اشتراك شهري' : 'Monthly Plan'}
                        </div>
                        <div className="font-mono tabular-nums text-xs font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                          2.500 {currency}
                        </div>
                      </button>
                    </div>
                  </div>
                )}

                {/* Promo Code */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                    {isAr ? 'رمز الخصم (جرّب OMAN2026)' : 'Promo Code (try OMAN2026)'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="OMAN2026"
                      className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-xs font-mono uppercase text-[#1D1B18] dark:text-[#F4EFE6]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#0E4D52]/30 bg-[#0E4D52]/8 hover:bg-[#0E4D52]/15 text-[#0E4D52] dark:border-[#5DC2C9]/35 dark:bg-[#146B72]/25 dark:text-[#9BE2E6] text-xs font-semibold cursor-pointer"
                    >
                      {isAr ? 'تطبيق' : 'Apply'}
                    </button>
                  </div>
                </div>

                {/* Totals */}
                <div className="pt-3 border-t border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-[#5C554C] dark:text-[#BDB4A6]">
                    <span>{isAr ? 'سعر الباقة' : 'Pass Subtotal'}</span>
                    <span className="font-mono tabular-nums">
                      {formatOmr(basePriceOmr)} {currency}
                    </span>
                  </div>
                  {promoApplied && (
                    <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-300 font-medium">
                      <span>{isAr ? 'خصم OMAN2026 (١٠٪)' : 'Promo OMAN2026 (-10%)'}</span>
                      <span className="font-mono tabular-nums">
                        -{formatOmr(promoDiscountOmr)} {currency}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-[#5C554C] dark:text-[#BDB4A6]">
                    <span>{isAr ? 'ضريبة القيمة المضافة (٥٪)' : 'Oman VAT (5% Included)'}</span>
                    <span>{isAr ? 'مشمولة' : 'Included'}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 text-sm font-bold text-[#1D1B18] dark:text-[#F4EFE6]">
                    <span>{isAr ? 'الإجمالي المستحق (OMR)' : 'Total Due Today (OMR)'}</span>
                    <span className="font-mono tabular-nums text-lg text-[#0E4D52] dark:text-[#5DC2C9]">
                      {formatOmr(finalTotalOmr)} {currency}
                    </span>
                  </div>
                </div>

                {/* Accepted Oman & Tourist Cards Note */}
                <div className="rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 p-3 space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isAr
                        ? 'دعم البنوك العُمانية وبطاقات السياح الدولية'
                        : 'Oman Banks & International Tourist Cards'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
                    {isAr
                      ? 'عُمان: شبكة OmanNet (بنك مسقط، البنك الوطني العُماني، صحار الدولي، ظفار، ميثاق). السياح: Visa وMastercard وAmerican Express وUnionPay صادرة من بنوك بلدك.'
                      : 'Local (Muscat): OmanNet Debit (Bank Muscat, NBO, Sohar Intl, Bank Dhofar, Meethaq). Tourists: Home-bank Visa, Mastercard, American Express & UnionPay.'}
                  </p>
                </div>

                <div className="rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] p-3 space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                    {isAr ? 'يُفعّل فوراً بعد الدفع:' : 'Unlocks Immediately:'}
                  </div>
                  <ul className="space-y-1 text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                    {tierCopy.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-1.5">
                        <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Right Column: Card Type (Debit vs Credit) + Form + Card-Number-Only "Other Ways to Pay" */}
              <form
                onSubmit={validateAndSubmit}
                className="lg:col-span-7 bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 pb-3">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-[#0E4D52] dark:text-[#5DC2C9]" />
                    <h3 className="text-base font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                      {isAr ? 'تفاصيل الدفع بالبطاقة أو المحفظة' : 'Card & Muscat Payment Details'}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleFillDemoCard(cardKind === 'debit' ? 'oman_debit' : 'oman_credit')
                    }
                    className="text-xs font-semibold text-[#B56E37] dark:text-[#E4B887] hover:underline cursor-pointer"
                  >
                    {isAr ? 'تعبئة بطاقة تجريبية' : 'Fill Demo Test Card'}
                  </button>
                </div>

                {/* Card Type & Payment Options Selector */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                    {isAr ? 'نوع البطاقة وخيارات الدفع (عُمان والسياح)' : 'Card Type (Oman & Tourist)'}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentChannel('card');
                        setCardKind('debit');
                        setFormError(null);
                      }}
                      className={`p-2.5 rounded-xl border text-start transition-colors cursor-pointer ${
                        paymentChannel === 'card' && cardKind === 'debit'
                          ? 'border-[#0E4D52] bg-[#0E4D52]/8 dark:border-[#5DC2C9] dark:bg-[#146B72]/25'
                          : 'border-[#1D1B18]/12 bg-[#FBF9F5] dark:border-[#F4EFE6]/12 dark:bg-[#1B2326]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                        <Building2 className="w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0" />
                        <span>{isAr ? 'بطاقة خصم' : 'Debit Card'}</span>
                      </div>
                      <div className="text-[10px] text-[#5C554C] dark:text-[#BDB4A6] mt-0.5 truncate">
                        {isAr ? 'OmanNet · بنوك محلية' : 'OmanNet · Intl Debit'}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPaymentChannel('card');
                        setCardKind('credit');
                        setFormError(null);
                      }}
                      className={`p-2.5 rounded-xl border text-start transition-colors cursor-pointer ${
                        paymentChannel === 'card' && cardKind === 'credit'
                          ? 'border-[#0E4D52] bg-[#0E4D52]/8 dark:border-[#5DC2C9] dark:bg-[#146B72]/25'
                          : 'border-[#1D1B18]/12 bg-[#FBF9F5] dark:border-[#F4EFE6]/12 dark:bg-[#1B2326]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                        <CreditCard className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887] shrink-0" />
                        <span>{isAr ? 'بطاقة ائتمان' : 'Credit Card'}</span>
                      </div>
                      <div className="text-[10px] text-[#5C554C] dark:text-[#BDB4A6] mt-0.5 truncate">
                        {isAr ? 'Visa · MC · Amex' : 'Visa · MC · Amex'}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectWallet('wallet_pay')}
                      className={`p-2.5 rounded-xl border text-start transition-colors cursor-pointer ${
                        paymentChannel === 'wallet_pay'
                          ? 'border-[#0E4D52] bg-[#0E4D52]/8 dark:border-[#5DC2C9] dark:bg-[#146B72]/25'
                          : 'border-[#1D1B18]/12 bg-[#FBF9F5] dark:border-[#F4EFE6]/12 dark:bg-[#1B2326]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                        <Smartphone className="w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9] shrink-0" />
                        <span>{isAr ? 'محفظة الهاتف' : 'Wallet Pay'}</span>
                      </div>
                      <div className="text-[10px] text-[#5C554C] dark:text-[#BDB4A6] mt-0.5 truncate">
                        {isAr ? 'Samsung · محافظ عُمان' : 'Samsung · Mobile Wallet'}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectWallet('apple_pay')}
                      className={`p-2.5 rounded-xl border text-start transition-colors cursor-pointer ${
                        paymentChannel === 'apple_pay'
                          ? 'border-[#0E4D52] bg-[#0E4D52]/8 dark:border-[#5DC2C9] dark:bg-[#146B72]/25'
                          : 'border-[#1D1B18]/12 bg-[#FBF9F5] dark:border-[#F4EFE6]/12 dark:bg-[#1B2326]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                        <Wallet className="w-3.5 h-3.5 text-[#1D1B18] dark:text-[#F4EFE6] shrink-0" />
                        <span>Apple Pay</span>
                      </div>
                      <div className="text-[10px] text-[#5C554C] dark:text-[#BDB4A6] mt-0.5 truncate">
                        {isAr ? 'الدفع السريع iOS' : 'Apple Wallet Express'}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPaymentChannel('other_ways');
                        setFocusedField(null);
                        setFormError(null);
                      }}
                      className={`col-span-2 p-2.5 rounded-xl border text-start transition-colors cursor-pointer ${
                        paymentChannel === 'other_ways'
                          ? 'border-[#0E4D52] bg-[#0E4D52]/8 dark:border-[#5DC2C9] dark:bg-[#146B72]/25'
                          : 'border-[#1D1B18]/12 bg-[#FBF9F5] dark:border-[#F4EFE6]/12 dark:bg-[#1B2326]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                        <Globe className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887] shrink-0" />
                        <span>{isAr ? 'طرق دفع أخرى' : 'Other Ways to Pay'}</span>
                      </div>
                      <div className="text-[10px] text-[#5C554C] dark:text-[#BDB4A6] mt-0.5 truncate">
                        {isAr
                          ? 'تحويل بنك مسقط · الثواني · بطاقات السياح الدولية'
                          : 'Oman Bank Transfer · Thawani · Tourist Amex & UnionPay'}
                      </div>
                    </button>
                  </div>
                </div>

                {paymentChannel !== 'card' ? (
                  /* Express Device Wallet or Other Ways to Pay Panel */
                  <div className="rounded-xl border border-[#0E4D52]/30 dark:border-[#5DC2C9]/35 bg-[#0E4D52]/6 dark:bg-[#146B72]/20 p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-[#0E4D52] dark:bg-[#146B72] text-white flex items-center justify-center shrink-0">
                          {paymentChannel === 'apple_pay' ? (
                            <Wallet className="w-4 h-4" />
                          ) : paymentChannel === 'wallet_pay' ? (
                            <Smartphone className="w-4 h-4" />
                          ) : (
                            <Globe className="w-4 h-4" />
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#1D1B18] dark:text-[#F4EFE6]">
                            {paymentChannel === 'apple_pay'
                              ? isAr
                                ? 'Apple Pay (الدفع الفوري في مسقط)'
                                : 'Apple Pay (Muscat Express Pay)'
                              : paymentChannel === 'wallet_pay'
                                ? isAr
                                  ? 'Wallet Pay (Samsung Wallet ومحافظ عُمان)'
                                  : 'Wallet Pay (Samsung Wallet & Oman Mobile)'
                                : isAr
                                  ? 'طرق الدفع البديلة (عُمان والسياح)'
                                  : 'Other Ways to Pay (Muscat & Tourist Options)'}
                          </div>
                          <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                            {paymentChannel === 'other_ways'
                              ? isAr
                                ? 'ادفع عبر حساب بنك مسقط / NBO / الثواني أو اختر بطاقة سائح سريعة'
                                : 'Pay via OmanNet Bank Direct (Bank Muscat / NBO / Sohar) or pick a quick tourist card'
                              : cardKind === 'debit'
                                ? isAr
                                  ? 'مرتبطة ببطاقة خصم (بنك مسقط / NBO / صحار / أو بنك السائح)'
                                  : 'Linked Debit Card (Bank Muscat, NBO, Sohar Intl, or Tourist Bank)'
                                : isAr
                                  ? 'مرتبطة ببطاقة ائتمان (Visa / Mastercard / Amex)'
                                  : 'Linked Credit Card (Visa, Mastercard, or American Express)'}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setPaymentChannel('card');
                          setFocusedField('cardNumber');
                        }}
                        className="text-[11px] font-semibold text-[#0E4D52] dark:text-[#5DC2C9] hover:underline whitespace-nowrap cursor-pointer"
                      >
                        {isAr ? 'استخدام رقم البطاقة' : 'Use Card Number'}
                      </button>
                    </div>

                    {paymentChannel === 'other_ways' && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#0E4D52]/15 dark:border-[#5DC2C9]/20">
                        <button
                          type="button"
                          onClick={() => handleFillDemoCard('oman_debit')}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#151C1E] border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 text-[11px] font-semibold text-[#0E4D52] dark:text-[#5DC2C9] hover:bg-[#EFE9DF] cursor-pointer"
                        >
                          {isAr ? 'بطاقة خصم OmanNet' : 'OmanNet Bank Card'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFillDemoCard('tourist_amex')}
                          className="px-2.5 py-1 rounded-lg bg-[#B56E37]/12 dark:bg-[#B56E37]/25 border border-[#B56E37]/30 text-[11px] font-semibold text-[#8B4E20] dark:text-[#E4B887] hover:bg-[#B56E37]/20 cursor-pointer"
                        >
                          {isAr ? 'بطاقة سائح (Amex)' : 'Tourist Amex / UnionPay'}
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                        {isAr ? 'الاسم على البطاقة' : 'Cardholder Name'}
                      </span>
                      <input
                        type="text"
                        value={cardName}
                        onFocus={() => setFocusedField('name')}
                        onChange={(e) => setCardName(e.target.value)}
                        placeholder={isAr ? 'طارق البوسعيدي / اسم السائح' : 'Tariq Al-Busaidi / Traveler Name'}
                        className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-sm text-[#1D1B18] dark:text-[#F4EFE6] focus:outline-none focus:ring-2 focus:ring-[#0E4D52] dark:focus:ring-[#5DC2C9]"
                      />
                    </label>

                    {/* CARD NUMBER FIELD — ONLY HERE ARE "OTHER WAYS TO PAY" SHOWN */}
                    <div className="space-y-1.5">
                      <label className="block space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                            {isAr ? 'رقم البطاقة' : 'Card Number'}
                          </span>
                          <span className="text-[11px] font-medium text-[#5C554C] dark:text-[#BDB4A6]">
                            {cardBrandInfo.label}
                          </span>
                        </div>
                        <input
                          type="text"
                          dir="ltr"
                          inputMode="numeric"
                          value={cardNumber}
                          onFocus={() => setFocusedField('cardNumber')}
                          onClick={() => setFocusedField('cardNumber')}
                          onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                          placeholder="4532 8910 2456 7810"
                          className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-sm font-mono text-[#1D1B18] dark:text-[#F4EFE6] focus:outline-none focus:ring-2 focus:ring-[#0E4D52] dark:focus:ring-[#5DC2C9]"
                        />
                      </label>

                      {/* Other ways to pay — ONLY visible when Card Number is focused/active, hidden when Expiry is clicked */}
                      {showOtherWaysInCardNumber && (
                        <div className="rounded-xl border border-[#0E4D52]/25 dark:border-[#5DC2C9]/30 bg-[#FBF9F5] dark:bg-[#1B2326] p-3 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                              {isAr
                                ? 'طرق دفع أخرى في مسقط (حسب نوع جهازك)'
                                : 'Other ways to pay in Muscat (by device & card)'}
                            </span>
                            <span className="text-[10px] text-[#5C554C] dark:text-[#BDB4A6]">
                              {deviceWallet === 'apple'
                                ? isAr
                                  ? 'جهاز Apple مكتشف · Apple Wallet'
                                  : 'Apple device detected · Apple Wallet'
                                : deviceWallet === 'samsung'
                                  ? isAr
                                    ? 'جهاز Samsung / Android مكتشف · Samsung Wallet'
                                    : 'Samsung / Android detected · Samsung Wallet'
                                  : isAr
                                    ? 'Apple Wallet (iOS) · Samsung Wallet (Galaxy)'
                                    : 'Apple Wallet (iOS) · Samsung Wallet (Galaxy)'}
                            </span>
                          </div>

                          {/* Device Wallets */}
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => handleSelectWallet('apple_pay')}
                              className={`min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                                deviceWallet === 'apple'
                                  ? 'bg-[#1D1B18] text-white border-[#1D1B18] dark:bg-[#F4EFE6] dark:text-[#1D1B18]'
                                  : 'bg-white hover:bg-[#EFE9DF] border-[#1D1B18]/15 text-[#1D1B18] dark:bg-[#151C1E] dark:hover:bg-[#222C30] dark:border-[#F4EFE6]/15 dark:text-[#F4EFE6]'
                              }`}
                            >
                              <Wallet className="w-3.5 h-3.5 shrink-0" />
                              <span>Apple Pay</span>
                            </button>

                            <button
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => handleSelectWallet('wallet_pay')}
                              className={`min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                                deviceWallet === 'samsung'
                                  ? 'bg-[#0E4D52] text-white border-[#0E4D52] dark:bg-[#146B72]'
                                  : 'bg-white hover:bg-[#EFE9DF] border-[#1D1B18]/15 text-[#1D1B18] dark:bg-[#151C1E] dark:hover:bg-[#222C30] dark:border-[#F4EFE6]/15 dark:text-[#F4EFE6]'
                              }`}
                            >
                              <Smartphone className="w-3.5 h-3.5 shrink-0" />
                              <span>Wallet Pay</span>
                            </button>
                          </div>

                          {/* Quick Oman & Tourist Card Presets */}
                          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#1D1B18]/8 dark:border-[#F4EFE6]/10">
                            <span className="text-[10px] font-medium text-[#5C554C] dark:text-[#BDB4A6] me-1">
                              {isAr ? 'تجربة سريعة:' : 'Quick fill:'}
                            </span>
                            <button
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => handleFillDemoCard('oman_debit')}
                              className="px-2 py-1 rounded-md bg-white dark:bg-[#151C1E] border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 text-[10px] font-semibold text-[#0E4D52] dark:text-[#5DC2C9] hover:bg-[#EFE9DF] cursor-pointer"
                            >
                              {isAr ? 'خصم OmanNet (بنك مسقط)' : 'OmanNet Debit'}
                            </button>
                            <button
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => handleFillDemoCard('oman_credit')}
                              className="px-2 py-1 rounded-md bg-white dark:bg-[#151C1E] border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 text-[10px] font-semibold text-[#1D1B18] dark:text-[#F4EFE6] hover:bg-[#EFE9DF] cursor-pointer"
                            >
                              {isAr ? 'ائتمان عُمان (Mastercard)' : 'Oman Credit'}
                            </button>
                            <button
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => handleFillDemoCard('tourist_amex')}
                              className="px-2 py-1 rounded-md bg-[#B56E37]/12 dark:bg-[#B56E37]/25 border border-[#B56E37]/30 text-[10px] font-semibold text-[#8B4E20] dark:text-[#E4B887] hover:bg-[#B56E37]/20 cursor-pointer"
                            >
                              {isAr ? 'بطاقة سائح (American Express)' : 'Tourist Amex'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* EXPIRY & CVV — Clicking Expiry hides "Other ways to pay" */}
                    <div className="grid grid-cols-2 gap-3">
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                          {isAr ? 'تاريخ الانتهاء (MM/YY)' : 'Expiry (MM/YY)'}
                        </span>
                        <input
                          type="text"
                          dir="ltr"
                          maxLength={5}
                          value={cardExpiry}
                          onFocus={() => setFocusedField('expiry')}
                          onClick={() => setFocusedField('expiry')}
                          onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                          placeholder="09/29"
                          className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-sm font-mono text-[#1D1B18] dark:text-[#F4EFE6] focus:outline-none focus:ring-2 focus:ring-[#0E4D52] dark:focus:ring-[#5DC2C9]"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                          {cardBrandInfo.isAmex ? 'CID (4 digits)' : 'CVV'}
                        </span>
                        <input
                          type="password"
                          dir="ltr"
                          maxLength={4}
                          value={cardCvv}
                          onFocus={() => setFocusedField('cvv')}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder={cardBrandInfo.isAmex ? '7842' : '428'}
                          className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-sm font-mono text-[#1D1B18] dark:text-[#F4EFE6] focus:outline-none focus:ring-2 focus:ring-[#0E4D52] dark:focus:ring-[#5DC2C9]"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {/* OMR Charge Validation Field */}
                <div className="p-3.5 rounded-xl bg-[#0E4D52]/6 dark:bg-[#146B72]/20 border border-[#0E4D52]/20 dark:border-[#5DC2C9]/30 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="omr-charge-confirm"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9]"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {isAr
                          ? 'تأكيد مبلغ الخصم بالريال العُماني (OMR)'
                          : 'OMR Billing Authorization & Validation'}
                      </span>
                    </label>
                    <span className="text-[11px] font-mono tabular-nums font-semibold text-[#8B4E20] dark:text-[#E4B887]">
                      {isAr ? 'الدقة: ٣ خانات عشرية' : 'Precision: 0.000 OMR'}
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      id="omr-charge-confirm"
                      type="text"
                      dir="ltr"
                      inputMode="decimal"
                      value={omrAuthorizedAmount}
                      onFocus={() => setFocusedField('omr')}
                      onChange={(e) => setOmrAuthorizedAmount(e.target.value)}
                      className="w-full min-h-[40px] px-3.5 py-1.5 pe-14 rounded-xl border border-[#0E4D52]/25 dark:border-[#5DC2C9]/30 bg-white dark:bg-[#151C1E] font-mono tabular-nums text-sm font-bold text-[#1D1B18] dark:text-[#F4EFE6] focus:outline-none focus:ring-2 focus:ring-[#0E4D52] dark:focus:ring-[#5DC2C9]"
                    />
                    <span className="absolute inset-y-0 end-3.5 flex items-center text-xs font-bold text-[#0E4D52] dark:text-[#5DC2C9] pointer-events-none">
                      OMR
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                    {isAr
                      ? `يتم التحقق من مطابقة المبلغ (${formatOmr(finalTotalOmr)} ر.ع) قبل تفعيل الاشتراك.`
                      : `Validates exact 3-decimal Omani Rial charge (${formatOmr(finalTotalOmr)} OMR) before activating your pass.`}
                  </p>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/60 px-3 py-2 text-xs font-medium text-red-700 dark:text-red-300"
                  >
                    {formError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={processing}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-sm font-semibold transition-colors disabled:opacity-65 cursor-pointer"
                >
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>
                    {processing
                      ? isAr
                        ? 'جاري تأكيد الدفع عبر بوابة عُمان...'
                        : 'Processing OMR Payment...'
                      : paymentChannel === 'apple_pay'
                        ? isAr
                          ? `تأكيد عبر Apple Pay · ${formatOmr(finalTotalOmr)} ${currency}`
                          : `Confirm with Apple Pay · ${formatOmr(finalTotalOmr)} OMR`
                        : paymentChannel === 'wallet_pay'
                          ? isAr
                            ? `تأكيد عبر Wallet Pay · ${formatOmr(finalTotalOmr)} ${currency}`
                            : `Confirm with Wallet Pay · ${formatOmr(finalTotalOmr)} OMR`
                          : isAr
                            ? `تأكيد الاشتراك · ${formatOmr(finalTotalOmr)} ${currency}`
                            : `Confirm Subscription · ${formatOmr(finalTotalOmr)} OMR`}
                  </span>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
