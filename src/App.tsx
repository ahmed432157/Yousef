/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Camera, Lock, SlidersHorizontal} from 'lucide-react';
import {AudioPlayer} from './components/AudioPlayer';
import {ConfettiCanvas} from './components/ConfettiCanvas';
import {CustomizeDrawer} from './components/CustomizeDrawer';
import {LightboxModal} from './components/LightboxModal';
import {LockScreen} from './components/LockScreen';
import {PolaroidCard} from './components/PolaroidCard';
import {
  DEFAULT_GIFT_CONFIG,
  HERO_VELVET_IMAGE,
  SEASON_LABELS,
} from './data/defaultGift';
import {
  clearGiftConfig,
  compressImageFile,
  deleteCustomAudio,
  loadCustomAudio,
  loadGiftConfig,
  saveCustomAudio,
  saveGiftConfig,
} from './lib/storage';
import type {GiftConfig, Season, TimeLeft} from './types';

function computeTimeLeft(targetIso: string): TimeLeft {
  const target = new Date(targetIso).getTime();
  if (Number.isNaN(target)) {
    return {days: 0, hours: 0, minutes: 0, seconds: 0, isUnlocked: false};
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    return {days: 0, hours: 0, minutes: 0, seconds: 0, isUnlocked: true};
  }
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isUnlocked: false,
  };
}

export default function App() {
  const [config, setConfig] = useState<GiftConfig>(() => loadGiftConfig(DEFAULT_GIFT_CONFIG));
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeTimeLeft(config.targetIsoDate));
  const [previewUnlocked, setPreviewUnlocked] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const [seasonFilter, setSeasonFilter] = useState<'all' | Season>('all');
  const [photoEditMode, setPhotoEditMode] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeMonthId, setActiveMonthId] = useState<number | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customAudioName, setCustomAudioName] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const audioUrlRef = useRef<string | null>(null);
  const wasUnlockedRef = useRef<boolean>(false);

  const showNotice = useCallback((text: string) => {
    setNotice(text);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 2800);
    return () => window.clearTimeout(t);
  }, [notice]);

  // Load saved custom audio from IndexedDB
  useEffect(() => {
    let active = true;
    void loadCustomAudio().then((saved) => {
      if (!active || !saved) return;
      audioUrlRef.current = saved.url;
      setCustomAudioUrl(saved.url);
      setCustomAudioName(saved.name);
    });
    return () => {
      active = false;
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, []);

  // Persist config changes
  useEffect(() => {
    const ok = saveGiftConfig(config);
    if (!ok) {
      showNotice('مساحة التخزين ممتلئة، حاول استخدام صور أصغر حجماً.');
    }
  }, [config, showNotice]);

  // Sync document title with user-customized gift title
  useEffect(() => {
    document.title = config.title ? `${config.title} — هدية السنة الجديدة` : 'هدية السنة الجديدة 2027';
  }, [config.title]);

  // Tick countdown every second
  useEffect(() => {
    const tick = () => setTimeLeft(computeTimeLeft(config.targetIsoDate));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [config.targetIsoDate]);

  const isRevealed = previewUnlocked || timeLeft.isUnlocked;

  // Trigger celebratory confetti burst once when transitioning into unlocked state
  useEffect(() => {
    if (isRevealed && !wasUnlockedRef.current) {
      setConfettiKey((k) => k + 1);
    }
    wasUnlockedRef.current = isRevealed;
  }, [isRevealed]);

  const handlePreviewOpen = () => {
    setPreviewUnlocked(true);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleLockBack = () => {
    setPreviewUnlocked(false);
    setPhotoEditMode(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleUpdateConfig = (patch: Partial<GiftConfig>) => {
    setConfig((prev) => ({...prev, ...patch}));
  };

  const handleUploadAudio = async (file: File) => {
    try {
      const saved = await saveCustomAudio(file);
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
      audioUrlRef.current = saved.url;
      setCustomAudioUrl(saved.url);
      setCustomAudioName(saved.name);
      showNotice('تم حفظ الأغنية المخصصة.');
    } catch {
      showNotice('تعذر حفظ الملف الصوتي.');
    }
  };

  const handleResetAudio = async () => {
    await deleteCustomAudio();
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setCustomAudioUrl(null);
    setCustomAudioName(null);
    showNotice('تم الرجوع إلى النغمة المدمجة.');
  };

  const handleUploadMonthPhoto = async (monthId: number, file: File) => {
    try {
      const dataUrl = await compressImageFile(file);
      setConfig((prev) => ({
        ...prev,
        months: prev.months.map((m) =>
          m.id === monthId ? {...m, imageUrl: dataUrl, isCustomImage: true} : m
        ),
      }));
      showNotice('تم حفظ صورة الشهر.');
    } catch {
      showNotice('تعذر تحميل الصورة المختارة.');
    }
  };

  const handleRemoveMonthPhoto = (monthId: number) => {
    const defaultMonth = DEFAULT_GIFT_CONFIG.months.find((m) => m.id === monthId);
    setConfig((prev) => ({
      ...prev,
      months: prev.months.map((m) =>
        m.id === monthId
          ? {
              ...m,
              imageUrl: m.isCustomImage ? (defaultMonth?.imageUrl ?? null) : null,
              isCustomImage: false,
            }
          : m
      ),
    }));
    showNotice('تم تحديث صورة الشهر.');
  };

  const handleUpdateMonthCaption = (monthId: number, caption: string, dateNote: string) => {
    setConfig((prev) => ({
      ...prev,
      months: prev.months.map((m) => (m.id === monthId ? {...m, caption, dateNote} : m)),
    }));
    showNotice('تم حفظ وصف الذكرى.');
  };

  const handleResetAll = async () => {
    clearGiftConfig();
    await deleteCustomAudio();
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setCustomAudioUrl(null);
    setCustomAudioName(null);
    setConfig(DEFAULT_GIFT_CONFIG);
    setSeasonFilter('all');
    setPhotoEditMode(false);
    setDrawerOpen(false);
    showNotice('تم استرجاع الإعدادات الافتراضية.');
  };

  const filteredMonths = useMemo(() => {
    if (seasonFilter === 'all') return config.months;
    return config.months.filter((m) => m.season === seasonFilter);
  }, [config.months, seasonFilter]);

  const activeMonth = useMemo(
    () => config.months.find((m) => m.id === activeMonthId) ?? null,
    [config.months, activeMonthId]
  );

  const activeHasDefaultImage = useMemo(() => {
    if (!activeMonth) return false;
    const def = DEFAULT_GIFT_CONFIG.months.find((m) => m.id === activeMonth.id);
    return Boolean(def?.imageUrl);
  }, [activeMonth]);

  const handleStepMonth = (direction: 'prev' | 'next') => {
    if (activeMonthId === null) return;
    const idx = config.months.findIndex((m) => m.id === activeMonthId);
    if (idx === -1) return;
    const nextIdx =
      direction === 'next'
        ? (idx + 1) % config.months.length
        : (idx - 1 + config.months.length) % config.months.length;
    setActiveMonthId(config.months[nextIdx].id);
  };

  const letterParagraphs = useMemo(
    () =>
      config.letterBody
        .split(/\n+/)
        .map((line) => line.trim())
        .filter(Boolean),
    [config.letterBody]
  );

  const photosCount = config.months.filter((m) => Boolean(m.imageUrl)).length;

  return (
    <div className="min-h-screen relative">
      <ConfettiCanvas triggerKey={confettiKey} />

      {!isRevealed ? (
        <LockScreen
          title={config.title}
          recipientName={config.recipientName}
          targetIsoDate={config.targetIsoDate}
          timeLeft={timeLeft}
          onPreviewOpen={handlePreviewOpen}
          onOpenCustomize={() => setDrawerOpen(true)}
        />
      ) : (
        <div className="min-h-screen flex flex-col">
          {/* Clean 3-zone top navigation bar */}
          <header className="sticky top-0 z-30 bg-velvet-950/88 backdrop-blur-md border-b border-amber-200/12">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
              <a
                href="#top"
                className="font-display text-2xl text-champagne-200 whitespace-nowrap shrink-0"
              >
                {config.title}
              </a>

              <nav
                className="hidden md:flex items-center gap-7 text-sm text-rose-100/80"
                aria-label="أقسام الهدية"
              >
                <a
                  href="#letter"
                  className="hover:text-champagne-200 transition-colors whitespace-nowrap shrink-0"
                >
                  الرسالة
                </a>
                <a
                  href="#song"
                  className="hover:text-champagne-200 transition-colors whitespace-nowrap shrink-0"
                >
                  الأغنية
                </a>
                <a
                  href="#memories"
                  className="hover:text-champagne-200 transition-colors whitespace-nowrap shrink-0"
                >
                  الذكريات
                </a>
              </nav>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-300"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>تخصيص الهدية</span>
              </button>
            </div>
          </header>

          <main id="top" className="flex-1">
            {/* Editorial reveal hero */}
            <section className="relative w-full max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-12">
              <div className="relative rounded-3xl overflow-hidden bg-velvet-900 border border-amber-200/16 min-h-[280px] sm:min-h-[340px] flex items-end p-7 sm:p-12 shadow-2xl animate-reveal">
                {!heroImgFailed && (
                  <img
                    src={HERO_VELVET_IMAGE}
                    alt="هدية مخملية احتفالية بمناسبة العام الجديد 2027"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
                  />
                )}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-velvet-950 via-velvet-950/65 to-velvet-950/25"
                  aria-hidden="true"
                />
                <div className="relative z-10 max-w-2xl text-right">
                  <p className="text-xs sm:text-sm text-champagne-200/85 mb-3">
                    <span>إلى {config.recipientName}</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="tabular-nums-lining">1 يناير 2027</span>
                    {!timeLeft.isUnlocked && (
                      <>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span>معاينة مسبقة</span>
                      </>
                    )}
                  </p>
                  <h1 className="font-display text-[clamp(2.4rem,5vw,4rem)] leading-[1.15] text-champagne-200 mb-3 [text-wrap:balance]">
                    {config.letterHeading}
                  </h1>
                  <p className="text-sm sm:text-base text-rose-100/85 leading-[1.8]">
                    ألبوم صغير يجمع رسالة من القلب، وأغنية دافية، واثني عشر شهراً من الذكريات.
                  </p>
                </div>
              </div>
            </section>

            {/* Keepsake parchment letter */}
            <section
              id="letter"
              className="w-full max-w-4xl mx-auto px-5 sm:px-8 py-8 sm:py-12 scroll-mt-20 animate-reveal"
            >
              <article className="paper-texture text-parchment-ink rounded-2xl px-7 sm:px-14 py-10 sm:py-14 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)] relative">
                <div className="flex items-center justify-between gap-4 pb-6 mb-7 border-b border-velvet-900/12 text-xs text-velvet-800/70">
                  <span>رسالة بداية العام</span>
                  <span className="tabular-nums-lining">2027</span>
                </div>

                <p className="font-display text-2xl sm:text-3xl text-velvet-900 mb-6">
                  {config.recipientName}،
                </p>

                <div className="space-y-5 font-display text-xl sm:text-[1.4rem] leading-[2.05] text-parchment-ink/95">
                  {letterParagraphs.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>

                <div className="mt-10 pt-6 border-t border-velvet-900/12 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <p className="font-display text-xl text-velvet-900">
                      {config.letterSignature}
                    </p>
                    <p className="text-sm text-velvet-800/75 mt-1">{config.senderName}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    className="text-xs text-velvet-800/70 hover:text-crimson-600 underline underline-offset-4 transition-colors self-start sm:self-auto cursor-pointer"
                  >
                    تعديل نص الرسالة
                  </button>
                </div>
              </article>
            </section>

            {/* Audio keepsake section */}
            <section
              id="song"
              className="w-full max-w-4xl mx-auto px-5 sm:px-8 py-6 sm:py-8 scroll-mt-20"
            >
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <h2 className="font-display text-2xl sm:text-3xl text-champagne-200">
                  موسيقى الذكريات
                </h2>
                <span className="text-xs text-rose-200/65">
                  شغّل النغمة أو أضف أغنيتكم المفضلة
                </span>
              </div>
              <AudioPlayer
                songTitle={config.songTitle}
                songArtist={config.songArtist}
                customAudioUrl={customAudioUrl}
                customAudioName={customAudioName}
                onUploadAudio={(f) => void handleUploadAudio(f)}
                onResetAudio={() => void handleResetAudio()}
              />
            </section>

            {/* 12-month polaroid memory gallery */}
            <section
              id="memories"
              className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16 scroll-mt-20"
            >
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-10 border-b border-amber-200/14">
                <div className="text-right">
                  <div className="text-xs text-rose-200/70 mb-2 tabular-nums-lining">
                    <span>12 شهراً</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>{photosCount} صور محفوظة</span>
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl text-champagne-200">
                    ألبوم شهور 2027
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Interactive season filter segmented control */}
                  <div
                    className="inline-flex items-center gap-1 p-1 rounded-full bg-velvet-900 border border-white/10"
                    role="tablist"
                    aria-label="تصفية حسب الفصل"
                  >
                    {(['all', 'winter', 'spring', 'summer', 'autumn'] as const).map((key) => (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={seasonFilter === key}
                        onClick={() => setSeasonFilter(key)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          seasonFilter === key
                            ? 'bg-champagne-300 text-velvet-950'
                            : 'text-rose-100/75 hover:text-white'
                        }`}
                      >
                        {SEASON_LABELS[key]}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setPhotoEditMode((v) => !v)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      photoEditMode
                        ? 'bg-crimson-500 text-white'
                        : 'bg-white/8 hover:bg-white/14 text-champagne-200'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{photoEditMode ? 'إنهاء تعديل الصور' : 'تغيير الصور'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 sm:gap-9 pt-2">
                {filteredMonths.map((month) => (
                  <PolaroidCard
                    key={month.id}
                    month={month}
                    customizeMode={photoEditMode}
                    onOpen={() => setActiveMonthId(month.id)}
                    onUploadPhoto={(file) => void handleUploadMonthPhoto(month.id, file)}
                  />
                ))}
              </div>
            </section>
          </main>

          {/* Quiet footer */}
          <footer className="border-t border-white/10 mt-10">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-rose-200/65">
              <span>{config.title} · كل سنة وإنت بخير</span>
              <div className="flex items-center gap-6">
                {!timeLeft.isUnlocked && (
                  <button
                    type="button"
                    onClick={handleLockBack}
                    className="inline-flex items-center gap-1.5 hover:text-champagne-200 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>العودة للعد التنازلي</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="hover:text-champagne-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  تخصيص الهدية
                </button>
              </div>
            </div>
          </footer>
        </div>
      )}

      <LightboxModal
        month={activeMonth}
        totalCount={config.months.length}
        hasDefaultImage={activeHasDefaultImage}
        onClose={() => setActiveMonthId(null)}
        onPrev={() => handleStepMonth('prev')}
        onNext={() => handleStepMonth('next')}
        onUpdateCaption={(caption, dateNote) => {
          if (activeMonth) handleUpdateMonthCaption(activeMonth.id, caption, dateNote);
        }}
        onUploadPhoto={(file) => {
          if (activeMonth) void handleUploadMonthPhoto(activeMonth.id, file);
        }}
        onRemovePhoto={() => {
          if (activeMonth) handleRemoveMonthPhoto(activeMonth.id);
        }}
      />

      <CustomizeDrawer
        open={drawerOpen}
        config={config}
        customAudioName={customAudioName}
        onClose={() => setDrawerOpen(false)}
        onChange={handleUpdateConfig}
        onUploadAudio={(file) => void handleUploadAudio(file)}
        onResetAudio={() => void handleResetAudio()}
        onResetAll={() => void handleResetAll()}
      />

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-champagne-200 text-velvet-950 text-xs sm:text-sm font-medium shadow-xl whitespace-nowrap"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
