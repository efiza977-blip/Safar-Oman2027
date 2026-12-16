import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Crown,
  Heart,
  MapPin,
  MessageCircle,
  Search,
  Sparkles,
  Store,
  Tag,
  X,
} from 'lucide-react';
import type {
  Language,
  ShopBusinessType,
  ShopCategoryId,
  ShopRegionId,
  ShopTabId,
  SmePartnerApplication,
  SmePartnerCraftCategory,
  SmeProduct,
  UserShopListing,
} from '../types';
import { OMAN_REAL_FACTS, SHOP_CATEGORIES, SHOP_REGIONS } from '../data/omanData';
import { UI_COPY } from '../i18n/translations';
import {
  SAFAR_STATE_EVENT,
  appendSmePartnerApplication,
  appendUserShopListing,
  incrementConfirmedShopSale,
  readAllShopProducts,
  readUserShopListings,
  toggleFeatureUserShopListing,
} from '../utils/offlineStorage';
import { ImageWithFallback } from './ImageWithFallback';

interface MarketplaceTabProps {
  lang: Language;
  isOffline?: boolean;
  shopTab: ShopTabId;
  onChangeShopTab: (tab: ShopTabId) => void;
  initialCategory?: ShopCategoryId;
  initialRegion?: ShopRegionId;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  focusedProductId: string | null;
  onClearFocusedProduct: () => void;
  onClearExternalFilter?: () => void;
}

function formatOmr(val: number): string {
  return val.toFixed(3);
}

function buildWhatsAppOrderUrl(product: SmeProduct, lang: Language): string {
  const phone = (product.whatsappPhone || '96891234001').replace(/\D/g, '');
  const code = product.safarCode || 'SAFAR-100';
  const text =
    lang === 'ar'
      ? `مرحباً ${product.artisanAr}، أتواصل عبر تطبيق سفر عُمان [${code}] للاستفسار عن "${product.nameAr}" (${formatOmr(product.priceOmr)} ر.ع).`
      : `Marhaba ${product.artisanEn}, I found "${product.nameEn}" (${formatOmr(product.priceOmr)} OMR) on Safar Oman [${code}] and would like to ask about buying it.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function MarketplaceTab({
  lang,
  isOffline = false,
  shopTab,
  onChangeShopTab,
  initialCategory = 'all',
  initialRegion = 'all',
  wishlistIds,
  onToggleWishlist,
  focusedProductId,
  onClearFocusedProduct,
  onClearExternalFilter,
}: MarketplaceTabProps) {
  const t = UI_COPY[lang].shopLocal;
  const currency = UI_COPY[lang].currency;
  const isAr = lang === 'ar';

  const [allProducts, setAllProducts] = useState<SmeProduct[]>(() => readAllShopProducts());
  const [userListings, setUserListings] = useState<UserShopListing[]>(() =>
    readUserShopListings()
  );

  const [selectedCategory, setSelectedCategory] = useState<ShopCategoryId>(initialCategory);
  const [selectedRegion, setSelectedRegion] = useState<ShopRegionId>(initialRegion);
  const [searchQuery, setSearchQuery] = useState('');
  const [storyProduct, setStoryProduct] = useState<SmeProduct | null>(null);

  // Free Business Join Form State
  const joinSectionRef = useRef<HTMLDivElement | null>(null);
  const [joinFormOpen, setJoinFormOpen] = useState(false);
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState<ShopBusinessType>('maker');
  const [joinRegionId, setJoinRegionId] = useState<Exclude<ShopRegionId, 'all'>>('jebel-akhdar');
  const [shortDescription, setShortDescription] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [sampleItemName, setSampleItemName] = useState('');
  const [samplePriceInput, setSamplePriceInput] = useState('5.000');
  const [crOrRiyadaNumber, setCrOrRiyadaNumber] = useState('');
  const [featureRequested, setFeatureRequested] = useState(true);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [submittingJoin, setSubmittingJoin] = useState(false);
  const [justSubmittedCode, setJustSubmittedCode] = useState<string | null>(null);

  useEffect(() => {
    const syncCatalog = () => {
      setAllProducts(readAllShopProducts());
      setUserListings(readUserShopListings());
    };
    window.addEventListener(SAFAR_STATE_EVENT, syncCatalog);
    return () => window.removeEventListener(SAFAR_STATE_EVENT, syncCatalog);
  }, []);

  useEffect(() => {
    if (initialCategory !== 'all') {
      setSelectedCategory(initialCategory);
      onClearExternalFilter?.();
    }
  }, [initialCategory, onClearExternalFilter]);

  useEffect(() => {
    if (initialRegion !== 'all') {
      setSelectedRegion(initialRegion);
      onClearExternalFilter?.();
    }
  }, [initialRegion, onClearExternalFilter]);

  useEffect(() => {
    if (focusedProductId) {
      const found = allProducts.find((p) => p.id === focusedProductId);
      if (found) {
        setStoryProduct(found);
      }
      onClearFocusedProduct();
    }
  }, [focusedProductId, allProducts, onClearFocusedProduct]);

  const featuredProducts = useMemo(() => {
    const featured = allProducts.filter((p) => p.featuredPartner);
    return featured.length > 0 ? featured : allProducts.slice(0, 4);
  }, [allProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProducts.filter((item) => {
      if (selectedCategory !== 'all' && item.shopCategory !== selectedCategory) return false;
      if (selectedRegion !== 'all' && item.shopRegionId !== selectedRegion) return false;
      if (!q) return true;
      const haystack = [
        item.nameEn,
        item.nameAr,
        item.artisanEn,
        item.artisanAr,
        item.regionLabelEn,
        item.regionLabelAr,
        item.categoryLabelEn,
        item.categoryLabelAr,
        item.shortDescEn,
        item.shortDescAr,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allProducts, selectedCategory, selectedRegion, searchQuery]);

  const savedProducts = useMemo(
    () => allProducts.filter((p) => wishlistIds.includes(p.id)),
    [allProducts, wishlistIds]
  );

  const otherItemsFromMaker = useMemo(() => {
    if (!storyProduct) return [];
    return allProducts.filter(
      (p) => p.artisanEn === storyProduct.artisanEn && p.id !== storyProduct.id
    );
  }, [allProducts, storyProduct]);

  const shopFacts = useMemo(() => OMAN_REAL_FACTS.filter((f) => f.featuredInShop), []);

  const handlePickCategory = (catId: ShopCategoryId) => {
    setSelectedCategory(catId);
    onChangeShopTab('browse');
  };

  const handlePickRegion = (regId: ShopRegionId) => {
    setSelectedRegion(regId);
    onChangeShopTab('browse');
  };

  const handleScrollToJoin = () => {
    setJoinFormOpen(true);
    setJustSubmittedCode(null);
    onChangeShopTab('home');
    window.setTimeout(() => {
      joinSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleJoinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = businessName.trim();
    const cleanWa = whatsappNumber.trim();
    const cleanDesc = shortDescription.trim();
    if (!cleanName || !cleanWa || !joinRegionId) {
      setJoinError(t.joinCard.validationError);
      return;
    }

    setJoinError(null);
    setSubmittingJoin(true);

    const regionMeta = SHOP_REGIONS.find((r) => r.id === joinRegionId) ?? SHOP_REGIONS[0];
    const generatedCode = `SAFAR-${Math.floor(200 + Math.random() * 799)}`;
    const parsedPrice = Math.max(0.5, Number(samplePriceInput) || 5);
    const craftCatMap: Record<ShopBusinessType, SmePartnerCraftCategory> = {
      maker: 'pottery',
      guide: 'guide',
      rental: 'rental',
      camp: 'camp',
    };

    let synced = false;
    let finalCode = generatedCode;
    let finalId = `user-shop-${Date.now()}`;

    if (!isOffline) {
      try {
        const res = await fetch('/api/sme-partner', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            businessName: cleanName,
            businessType,
            region: regionMeta.labelEn,
            villageWilayat: regionMeta.labelEn,
            shortDescription: cleanDesc || `${cleanName} · ${regionMeta.labelEn}`,
            whatsappNumber: cleanWa,
            crOrRiyadaNumber: crOrRiyadaNumber.trim(),
            sampleItemName: sampleItemName.trim() || cleanName,
            samplePriceOmr: parsedPrice,
            featureRequested,
            safarCode: generatedCode,
            craftCategory: craftCatMap[businessType],
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            application?: { id?: string; safarCode?: string };
          };
          synced = true;
          if (data.application?.id) finalId = data.application.id;
          if (data.application?.safarCode) finalCode = data.application.safarCode;
        }
      } catch {
        // Save locally on device
      }
    }

    const newListing: UserShopListing = {
      id: finalId,
      safarCode: finalCode,
      businessName: cleanName,
      businessType,
      regionId: joinRegionId,
      regionLabelEn: regionMeta.labelEn,
      regionLabelAr: regionMeta.labelAr,
      shortDescription:
        cleanDesc ||
        (isAr
          ? `${cleanName} — مشروع محلي في ${regionMeta.labelAr}`
          : `${cleanName} — local business in ${regionMeta.labelEn}`),
      whatsappNumber: cleanWa,
      crOrRiyadaNumber: crOrRiyadaNumber.trim() || undefined,
      sampleItemName: sampleItemName.trim() || cleanName,
      samplePriceOmr: parsedPrice,
      featuredRequested: featureRequested,
      listingStatus: 'pending',
      confirmedSalesCount: 0,
      submittedAt: new Date().toISOString(),
      synced,
    };

    const appEntry: SmePartnerApplication = {
      id: finalId,
      safarCode: finalCode,
      businessName: cleanName,
      businessType,
      villageWilayat: regionMeta.labelEn,
      region: regionMeta.labelEn,
      shortDescription: newListing.shortDescription,
      craftCategory: craftCatMap[businessType],
      crOrRiyadaNumber: newListing.crOrRiyadaNumber,
      sampleItemName: newListing.sampleItemName,
      samplePriceOmr: newListing.samplePriceOmr,
      featureRequested,
      listingStatus: 'Pending check',
      whatsappNumber: cleanWa,
      notes: cleanDesc,
      submittedAt: newListing.submittedAt,
      synced,
    };

    appendSmePartnerApplication(appEntry);
    const updatedListings = appendUserShopListing(newListing);
    setUserListings(updatedListings);
    setAllProducts(readAllShopProducts());
    setJustSubmittedCode(finalCode);
    setSubmittingJoin(false);
    setBusinessName('');
    setShortDescription('');
    setWhatsappNumber('');
    setSampleItemName('');
    setCrOrRiyadaNumber('');
  };

  const renderProductCard = (product: SmeProduct) => {
    const isSaved = wishlistIds.includes(product.id);
    const waHref = buildWhatsAppOrderUrl(product, lang);
    const isPending = product.listingStatus === 'pending';

    return (
      <article
        key={product.id}
        className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
      >
        <div>
          <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFE9DF] dark:bg-[#1B2326] relative">
            <ImageWithFallback
              src={product.imageUrl}
              alt={isAr ? product.nameAr : product.nameEn}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  isPending
                    ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
                    : 'bg-[#0E4D52]/10 text-[#0E4D52] dark:bg-[#146B72]/30 dark:text-[#9BE2E6]'
                }`}
              >
                <Tag className="w-3 h-3 shrink-0" />
                <span>{isPending ? t.pendingCheckTag : t.sampleListingTag}</span>
              </span>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-pressed={isSaved}
                className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  isSaved
                    ? 'bg-[#B56E37] border-[#B56E37] text-white'
                    : 'bg-[#FBF9F5] border-[#1D1B18]/15 text-[#1D1B18] hover:bg-[#EFE9DF] dark:bg-[#1B2326] dark:border-[#F4EFE6]/15 dark:text-[#F4EFE6]'
                }`}
              >
                <Heart className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                <span>{isSaved ? t.savedToTripBtn : t.saveToTripBtn}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C554C] dark:text-[#BDB4A6]">
              <span className="font-semibold text-[#8B4E20] dark:text-[#E4B887] truncate">
                {isAr ? product.artisanAr : product.artisanEn}
              </span>
              <span className="inline-flex items-center gap-1 shrink-0">
                <MapPin className="w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9]" />
                <span>
                  {t.madeInPrefix} {isAr ? product.regionLabelAr : product.regionLabelEn}
                </span>
              </span>
            </div>

            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold text-[#1D1B18] dark:text-[#F4EFE6] leading-snug">
                {isAr ? product.nameAr : product.nameEn}
              </h3>
              <div className="text-end shrink-0">
                <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                  {t.samplePriceLabel}
                </div>
                <div className="font-mono tabular-nums text-base font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                  {formatOmr(product.priceOmr)} {currency}
                </div>
              </div>
            </div>

            <p className="text-sm text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed line-clamp-2">
              {isAr ? product.shortDescAr : product.shortDescEn}
            </p>
          </div>
        </div>

        <div className="px-4 pb-4 pt-3 border-t border-[#1D1B18]/8 dark:border-[#F4EFE6]/10 space-y-2.5">
          <button
            type="button"
            onClick={() => setStoryProduct(product)}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] hover:bg-[#EFE9DF] dark:bg-[#1B2326] dark:hover:bg-[#222C30] text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6] cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[#B56E37] dark:text-[#E4B887]" />
            <span>{t.makerStoryBtn}</span>
          </button>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] dark:hover:bg-[#197F87] text-white text-sm font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>{t.askBuyWhatsappBtn}</span>
          </a>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Sub-Navigation inside Shop Local (Home | Browse | Saved) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 p-1 rounded-2xl bg-[#EBE3D5]/85 dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12">
          {(
            [
              { id: 'home', label: UI_COPY[lang].nav.shopHome },
              { id: 'browse', label: UI_COPY[lang].nav.shopBrowse },
              {
                id: 'saved',
                label: `${UI_COPY[lang].nav.shopSaved} (${wishlistIds.length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeShopTab(tab.id)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                shopTab === tab.id
                  ? 'bg-[#0E4D52] dark:bg-[#146B72] text-white'
                  : 'text-[#5C554C] hover:text-[#1D1B18] dark:text-[#BDB4A6] dark:hover:text-[#F4EFE6]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {shopTab !== 'home' && (
          <button
            type="button"
            onClick={() => onChangeShopTab('home')}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-white dark:bg-[#151C1E] text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{UI_COPY[lang].nav.shopHome}</span>
          </button>
        )}
      </div>

      {/* VIEW 1: SHOP HOME */}
      {shopTab === 'home' && (
        <div className="space-y-6">
          {/* Hero: Made in Oman + Prominent Business CTA */}
          <section className="rounded-3xl bg-gradient-to-br from-[#0E4D52] via-[#0E4D52] to-[#163B3F] text-white p-6 sm:p-8 space-y-5 shadow-md">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#E4B887]">
                <Store className="w-4 h-4" />
                <span>{UI_COPY[lang].doors.shopFull}</span>
              </div>
              <h1 className="font-display-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
                {t.heroTitle}
              </h1>
              <p className="text-base text-white/90 leading-relaxed">
                {t.heroSubtitle}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={handleScrollToJoin}
                className="min-h-[52px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#B56E37] hover:bg-[#9E5E2D] text-white text-base font-semibold transition-colors cursor-pointer"
              >
                <Sparkles className="w-5 h-5 shrink-0" />
                <span>{t.joinHeroBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => onChangeShopTab('browse')}
                className="min-h-[52px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white/14 hover:bg-white/24 border border-white/30 text-white text-base font-semibold transition-colors cursor-pointer"
              >
                <span>{t.browseAllBtn}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
          </section>

          {/* Featured Makers & Hosts Strip (at the TOP!) */}
          <section aria-label={t.featuredTitle} className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2">
                <Crown className="w-5 h-5 text-[#B56E37] dark:text-[#E4B887]" />
                <h2 className="font-display-serif text-2xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                  {t.featuredTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onChangeShopTab('browse')}
                className="min-h-[44px] inline-flex items-center gap-1 text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9] hover:underline cursor-pointer"
              >
                <span>{t.browseAllBtn}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {featuredProducts.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white dark:bg-[#151C1E] border border-[#B56E37]/25 dark:border-[#E4B887]/25 overflow-hidden flex flex-col justify-between"
                >
                  <button
                    type="button"
                    onClick={() => setStoryProduct(item)}
                    className="text-start cursor-pointer"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#EFE9DF] dark:bg-[#1B2326]">
                      <ImageWithFallback
                        src={item.imageUrl}
                        alt={isAr ? item.nameAr : item.nameEn}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B4E20] dark:text-[#E4B887]">
                          <Crown className="w-3 h-3 shrink-0" />
                          <span>{t.featuredTag}</span>
                        </span>
                        <span className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                          {isAr ? item.regionLabelAr : item.regionLabelEn}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-[#1D1B18] dark:text-[#F4EFE6] truncate">
                        {isAr ? item.nameAr : item.nameEn}
                      </h3>
                      <div className="font-mono text-sm font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                        {formatOmr(item.priceOmr)} {currency}
                      </div>
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* 6 Picture Categories */}
          <section aria-label={t.categoriesTitle} className="space-y-3">
            <h2 className="font-display-serif text-2xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
              {t.categoriesTitle}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {SHOP_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handlePickCategory(cat.id)}
                  className="group rounded-2xl overflow-hidden bg-white dark:bg-[#151C1E] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 hover:border-[#0E4D52] dark:hover:border-[#5DC2C9] text-start transition-all cursor-pointer"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFE9DF] dark:bg-[#1B2326]">
                    <ImageWithFallback
                      src={cat.imageUrl}
                      alt={isAr ? cat.labelAr : cat.labelEn}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-3 min-h-[48px] flex items-center">
                    <span className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6] leading-snug">
                      {isAr ? cat.labelAr : cat.labelEn}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 6 Region Chips + Quick Search */}
          <section className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4">
            <h2 className="font-display-serif text-xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
              {t.regionsTitle}
            </h2>
            <div className="flex flex-wrap gap-2">
              {SHOP_REGIONS.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => handlePickRegion(reg.id)}
                  className="min-h-[48px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FBF9F5] hover:bg-[#0E4D52] hover:text-white border border-[#1D1B18]/12 dark:bg-[#1B2326] dark:border-[#F4EFE6]/12 dark:hover:bg-[#146B72] text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6] transition-colors cursor-pointer"
                >
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span>{isAr ? reg.labelAr : reg.labelEn}</span>
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                onChangeShopTab('browse');
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <div className="relative flex-1 flex items-center">
                <Search className="w-4 h-4 text-[#5C554C] dark:text-[#BDB4A6] absolute start-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full min-h-[48px] ps-10 pe-4 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-base text-[#1D1B18] dark:text-[#F4EFE6]"
                />
              </div>
              <button
                type="submit"
                className="min-h-[48px] px-5 py-2 rounded-xl bg-[#0E4D52] hover:bg-[#093539] text-white text-sm font-semibold cursor-pointer"
              >
                {t.browseAllBtn}
              </button>
            </form>
          </section>

          {/* Why Safar Oman Strip (2 Sourced Facts Only) */}
          <section
            aria-label={t.whyTitle}
            className="rounded-2xl bg-[#EBE3D5]/65 dark:bg-[#151C1E] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-5 space-y-4"
          >
            <div className="space-y-1">
              <h2 className="font-display-serif text-2xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                {t.whyTitle}
              </h2>
              <p className="text-base text-[#5C554C] dark:text-[#BDB4A6]">{t.whySubtitle}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {shopFacts.map((fact) => (
                <div
                  key={fact.id}
                  className="p-4 rounded-2xl bg-white dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/10 space-y-1"
                >
                  <div className="font-mono text-3xl font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                    {fact.stat}
                  </div>
                  <div className="text-base font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                    {isAr ? fact.labelAr : fact.labelEn}
                  </div>
                  <div className="text-xs text-[#5C554C] dark:text-[#BDB4A6] leading-snug">
                    {isAr ? fact.sourceAr : fact.sourceEn}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Are You a Business? Join Free Card + Form + My Business Area */}
          <div
            ref={joinSectionRef}
            className="bg-white dark:bg-[#151C1E] rounded-3xl border-2 border-[#B56E37]/35 dark:border-[#E4B887]/35 p-5 sm:p-7 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <h2 className="font-display-serif text-2xl sm:text-3xl font-bold text-[#1D1B18] dark:text-[#F4EFE6]">
                  {t.joinCard.title}
                </h2>
                <p className="text-base text-[#5C554C] dark:text-[#BDB4A6] leading-relaxed">
                  {t.joinCard.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setJoinFormOpen((prev) => !prev)}
                className="min-h-[52px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#B56E37] hover:bg-[#9E5E2D] text-white text-base font-semibold whitespace-nowrap cursor-pointer shrink-0"
              >
                <Store className="w-5 h-5" />
                <span>{t.joinCard.ctaBtn}</span>
              </button>
            </div>

            {justSubmittedCode && (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700/60 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-700 dark:text-emerald-300 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-base font-semibold text-emerald-950 dark:text-emerald-100">
                    {t.joinCard.successNote}:{' '}
                    <span className="font-mono font-bold">{justSubmittedCode}</span>
                  </p>
                </div>
              </div>
            )}

            {joinFormOpen && (
              <form
                onSubmit={handleJoinSubmit}
                className="pt-4 border-t border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                      {t.joinCard.businessNameLabel} *
                    </span>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder={t.joinCard.businessNamePlaceholder}
                      className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-base text-[#1D1B18] dark:text-[#F4EFE6]"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                      {t.joinCard.businessTypeLabel}
                    </span>
                    <select
                      value={businessType}
                      onChange={(e) => setBusinessType(e.target.value as ShopBusinessType)}
                      className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-base text-[#1D1B18] dark:text-[#F4EFE6]"
                    >
                      <option value="maker">{t.joinCard.businessTypes.maker}</option>
                      <option value="guide">{t.joinCard.businessTypes.guide}</option>
                      <option value="rental">{t.joinCard.businessTypes.rental}</option>
                      <option value="camp">{t.joinCard.businessTypes.camp}</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                      {t.joinCard.regionLabel} *
                    </span>
                    <select
                      value={joinRegionId}
                      onChange={(e) =>
                        setJoinRegionId(e.target.value as Exclude<ShopRegionId, 'all'>)
                      }
                      className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-base text-[#1D1B18] dark:text-[#F4EFE6]"
                    >
                      {SHOP_REGIONS.map((reg) => (
                        <option key={reg.id} value={reg.id}>
                          {isAr ? reg.labelAr : reg.labelEn}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                      {t.joinCard.whatsappLabel} *
                    </span>
                    <input
                      type="tel"
                      dir="ltr"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder={t.joinCard.whatsappPlaceholder}
                      className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] font-mono text-base text-[#1D1B18] dark:text-[#F4EFE6]"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                    {t.joinCard.shortDescLabel}
                  </span>
                  <textarea
                    rows={2}
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    placeholder={t.joinCard.shortDescPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-base text-[#1D1B18] dark:text-[#F4EFE6]"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                      {t.joinCard.sampleItemLabel}
                    </span>
                    <input
                      type="text"
                      value={sampleItemName}
                      onChange={(e) => setSampleItemName(e.target.value)}
                      placeholder={t.joinCard.sampleItemPlaceholder}
                      className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-base text-[#1D1B18] dark:text-[#F4EFE6]"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                      {t.joinCard.samplePriceLabel}
                    </span>
                    <input
                      type="number"
                      step="any"
                      min="0.5"
                      value={samplePriceInput}
                      onChange={(e) => setSamplePriceInput(e.target.value)}
                      className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] font-mono text-base text-[#1D1B18] dark:text-[#F4EFE6]"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                      {t.joinCard.crNumberLabel}
                    </span>
                    <input
                      type="text"
                      value={crOrRiyadaNumber}
                      onChange={(e) => setCrOrRiyadaNumber(e.target.value)}
                      placeholder={t.joinCard.crNumberPlaceholder}
                      className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-base text-[#1D1B18] dark:text-[#F4EFE6]"
                    />
                  </label>
                </div>

                <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featureRequested}
                    onChange={(e) => setFeatureRequested(e.target.checked)}
                    className="w-5 h-5 accent-[#0E4D52]"
                  />
                  <span className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                    {t.joinCard.featureToggleLabel}
                  </span>
                </label>

                {joinError && (
                  <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
                    {joinError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submittingJoin}
                  className="min-h-[52px] w-full sm:w-auto px-6 py-3 rounded-2xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] text-white text-base font-semibold cursor-pointer disabled:opacity-60"
                >
                  {submittingJoin ? t.joinCard.submittingBtn : t.joinCard.submitBtn}
                </button>
              </form>
            )}

            {/* My Business Area (with SAFAR-XXX tracking + Feature toggle + Demo Sale Confirmed) */}
            <div className="pt-4 border-t border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 space-y-3">
              <div>
                <h3 className="text-lg font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                  {t.myBusiness.title}
                </h3>
                <p className="text-sm text-[#5C554C] dark:text-[#BDB4A6]">
                  {t.myBusiness.subtitle}
                </p>
              </div>

              {userListings.length === 0 ? (
                <p className="text-sm text-[#5C554C] dark:text-[#BDB4A6] bg-[#FBF9F5] dark:bg-[#1B2326] p-4 rounded-xl">
                  {t.myBusiness.empty}
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {userListings.map((biz) => (
                    <div
                      key={biz.id}
                      className="p-4 rounded-2xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/12 dark:border-[#F4EFE6]/12 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-base font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                            {biz.businessName}
                          </div>
                          <div className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                            {isAr ? biz.regionLabelAr : biz.regionLabelEn} ·{' '}
                            {t.joinCard.businessTypes[biz.businessType]}
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200 text-xs font-semibold shrink-0">
                          {t.myBusiness.statusPending}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                          {t.myBusiness.trackingCodeLabel}: {biz.safarCode}
                        </span>
                        <span className="font-mono text-[#8B4E20] dark:text-[#E4B887]">
                          {t.myBusiness.confirmedSalesLabel}: {biz.confirmedSalesCount}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const next = toggleFeatureUserShopListing(biz.id);
                            setUserListings(next);
                            setAllProducts(readAllShopProducts());
                          }}
                          className={`min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                            biz.featuredRequested
                              ? 'bg-[#B56E37] border-[#B56E37] text-white'
                              : 'bg-white border-[#1D1B18]/15 text-[#1D1B18] dark:bg-[#151C1E] dark:text-[#F4EFE6]'
                          }`}
                        >
                          <Crown className="w-3.5 h-3.5" />
                          <span>
                            {biz.featuredRequested
                              ? t.myBusiness.featuredActiveBtn
                              : t.myBusiness.featureBtn}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const next = incrementConfirmedShopSale(biz.id);
                            setUserListings(next);
                          }}
                          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0E4D52] text-white text-xs font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{t.myBusiness.saleConfirmedBtn}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: SHOP BROWSE */}
      {shopTab === 'browse' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 flex items-center">
                <Search className="w-4 h-4 text-[#5C554C] dark:text-[#BDB4A6] absolute start-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full min-h-[48px] ps-10 pe-4 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 bg-[#FBF9F5] dark:bg-[#1B2326] text-base text-[#1D1B18] dark:text-[#F4EFE6]"
                />
              </div>

              {(selectedCategory !== 'all' || selectedRegion !== 'all' || searchQuery.trim()) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setSelectedRegion('all');
                    setSearchQuery('');
                  }}
                  className="min-h-[48px] px-4 py-2 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 text-sm font-semibold text-[#0E4D52] dark:text-[#5DC2C9] cursor-pointer"
                >
                  {t.clearFilters}
                </button>
              )}
            </div>

            {/* Category Filter Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-[#0E4D52] text-white'
                    : 'bg-[#FBF9F5] dark:bg-[#1B2326] text-[#5C554C] dark:text-[#BDB4A6]'
                }`}
              >
                {t.allCategoriesChip}
              </button>
              {SHOP_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-[#0E4D52] text-white'
                      : 'bg-[#FBF9F5] dark:bg-[#1B2326] text-[#5C554C] dark:text-[#BDB4A6]'
                  }`}
                >
                  {isAr ? cat.labelAr : cat.labelEn}
                </button>
              ))}
            </div>

            {/* Region Filter Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedRegion('all')}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  selectedRegion === 'all'
                    ? 'bg-[#B56E37] text-white'
                    : 'bg-[#FBF9F5] dark:bg-[#1B2326] text-[#5C554C] dark:text-[#BDB4A6]'
                }`}
              >
                {t.allRegionsChip}
              </button>
              {SHOP_REGIONS.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => setSelectedRegion(reg.id)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    selectedRegion === reg.id
                      ? 'bg-[#B56E37] text-white'
                      : 'bg-[#FBF9F5] dark:bg-[#1B2326] text-[#5C554C] dark:text-[#BDB4A6]'
                  }`}
                >
                  {isAr ? reg.labelAr : reg.labelEn}
                </button>
              ))}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 p-8 text-center space-y-3">
              <Compass className="w-8 h-8 mx-auto text-[#B56E37]" />
              <p className="text-base text-[#5C554C] dark:text-[#BDB4A6]">{t.noResults}</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedRegion('all');
                  setSearchQuery('');
                }}
                className="min-h-[48px] px-5 py-2 rounded-xl bg-[#0E4D52] text-white text-sm font-semibold cursor-pointer"
              >
                {t.clearFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProducts.map(renderProductCard)}
            </div>
          )}
        </div>
      )}

      {/* VIEW 3: SHOP SAVED */}
      {shopTab === 'saved' && (
        <div className="space-y-5">
          <div className="space-y-1">
            <h2 className="font-display-serif text-2xl sm:text-3xl font-bold text-[#1D1B18] dark:text-[#F4EFE6]">
              {t.savedTitle}
            </h2>
            <p className="text-base text-[#5C554C] dark:text-[#BDB4A6]">{t.savedSubtitle}</p>
          </div>

          {savedProducts.length === 0 ? (
            <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-8 text-center space-y-3">
              <Heart className="w-9 h-9 mx-auto text-[#B56E37]/70" />
              <div className="text-xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                {t.savedEmptyTitle}
              </div>
              <p className="text-base text-[#5C554C] dark:text-[#BDB4A6] max-w-md mx-auto">
                {t.savedEmptyBody}
              </p>
              <button
                type="button"
                onClick={() => onChangeShopTab('browse')}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0E4D52] text-white text-base font-semibold cursor-pointer"
              >
                {t.browseAllBtn}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedProducts.map(renderProductCard)}
            </div>
          )}
        </div>
      )}

      {/* MAKER STORY MODAL */}
      {storyProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="maker-story-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 dark:bg-black/75 backdrop-blur-xs"
          onClick={() => setStoryProduct(null)}
        >
          <div
            className="bg-white dark:bg-[#151C1E] rounded-3xl border border-[#1D1B18]/12 dark:border-[#F4EFE6]/15 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[16/9] w-full bg-[#EFE9DF] dark:bg-[#1B2326] relative">
              <ImageWithFallback
                src={storyProduct.placeImageUrl || storyProduct.imageUrl}
                alt={isAr ? storyProduct.artisanAr : storyProduct.artisanEn}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setStoryProduct(null)}
                aria-label={t.storyModal.closeBtn}
                className="absolute top-3 end-3 min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-2xl bg-black/60 hover:bg-black/80 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-[#8B4E20] dark:text-[#E4B887]">
                  {isAr ? storyProduct.artisanAr : storyProduct.artisanEn} ·{' '}
                  {isAr ? storyProduct.villageAr : storyProduct.villageEn}
                </div>
                <div className="flex items-start justify-between gap-3">
                  <h3
                    id="maker-story-modal-title"
                    className="font-display-serif text-2xl sm:text-3xl font-bold text-[#1D1B18] dark:text-[#F4EFE6]"
                  >
                    {isAr ? storyProduct.nameAr : storyProduct.nameEn}
                  </h3>
                  <div className="text-end shrink-0">
                    <div className="text-xs text-[#5C554C] dark:text-[#BDB4A6]">
                      {t.samplePriceLabel}
                    </div>
                    <div className="font-mono text-xl font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                      {formatOmr(storyProduct.priceOmr)} {currency}
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-base text-[#1D1B18]/90 dark:text-[#F4EFE6]/90 leading-relaxed whitespace-pre-line">
                {isAr ? storyProduct.storyAr : storyProduct.storyEn}
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/10 space-y-1">
                <div className="text-xs font-semibold text-[#0E4D52] dark:text-[#5DC2C9]">
                  {t.storyModal.pickupTitle}
                </div>
                <div className="text-sm text-[#5C554C] dark:text-[#BDB4A6]">
                  {(isAr
                    ? storyProduct.pickupDeliveryOptionsAr
                    : storyProduct.pickupDeliveryOptionsEn
                  ).join(' · ')}
                </div>
              </div>

              {otherItemsFromMaker.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#1D1B18]/10 dark:border-[#F4EFE6]/12">
                  <div className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                    {t.storyModal.otherItemsTitle}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {otherItemsFromMaker.map((other) => (
                      <button
                        key={other.id}
                        type="button"
                        onClick={() => setStoryProduct(other)}
                        className="p-2.5 rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/10 flex items-center gap-3 text-start cursor-pointer"
                      >
                        <ImageWithFallback
                          src={other.imageUrl}
                          alt={isAr ? other.nameAr : other.nameEn}
                          className="w-12 h-12 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6] truncate">
                            {isAr ? other.nameAr : other.nameEn}
                          </div>
                          <div className="font-mono text-xs font-bold text-[#0E4D52] dark:text-[#5DC2C9]">
                            {formatOmr(other.priceOmr)} {currency}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onToggleWishlist(storyProduct.id)}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#1D1B18]/15 dark:border-[#F4EFE6]/15 text-sm font-semibold text-[#1D1B18] dark:text-[#F4EFE6] cursor-pointer"
                >
                  <Heart
                    className="w-4 h-4 text-[#B56E37]"
                    fill={wishlistIds.includes(storyProduct.id) ? 'currentColor' : 'none'}
                  />
                  <span>
                    {wishlistIds.includes(storyProduct.id) ? t.savedToTripBtn : t.saveToTripBtn}
                  </span>
                </button>

                <a
                  href={buildWhatsAppOrderUrl(storyProduct, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] text-white text-base font-semibold"
                >
                  <MessageCircle className="w-5 h-5 shrink-0" />
                  <span>{t.askBuyWhatsappBtn}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
