import {useState} from 'react';
import {Gift, Lock, SlidersHorizontal} from 'lucide-react';
import {HERO_VELVET_IMAGE} from '../data/defaultGift';
import type {TimeLeft} from '../types';

interface LockScreenProps {
  title: string;
  recipientName: string;
  targetIsoDate: string;
  timeLeft: TimeLeft;
  onPreviewOpen: () => void;
  onOpenCustomize: () => void;
}

function formatArabicDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '1 يناير 2027';
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return '1 يناير 2027';
  }
}

export function LockScreen({
  title,
  recipientName,
  targetIsoDate,
  timeLeft,
  onPreviewOpen,
  onOpenCustomize,
}: LockScreenProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const units = [
    {label: 'يوم', value: String(timeLeft.days).padStart(2, '0')},
    {label: 'ساعة', value: String(timeLeft.hours).padStart(2, '0')},
    {label: 'دقيقة', value: String(timeLeft.minutes).padStart(2, '0')},
    {label: 'ثانية', value: String(timeLeft.seconds).padStart(2, '0')},
  ];

  return (
    <main className="min-h-screen flex flex-col justify-between px-5 sm:px-8 lg:px-12 py-8 lg:py-10">
      <div className="w-full max-w-6xl mx-auto flex items-center justify-between gap-6">
        <span className="font-display text-2xl text-champagne-200 whitespace-nowrap shrink-0">
          {title}
        </span>
        <button
          type="button"
          onClick={onOpenCustomize}
          className="inline-flex items-center gap-2 text-sm text-rose-200/80 hover:text-champagne-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-300"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>تخصيص الهدية</span>
        </button>
      </div>

      <section className="w-full max-w-6xl mx-auto my-auto py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Primary editorial countdown column */}
          <div className="lg:col-span-6 flex flex-col justify-center text-right animate-reveal">
            <div className="flex items-center gap-2 text-xs text-rose-200/75 mb-5">
              <Lock className="w-3.5 h-3.5 text-champagne-300/90" aria-hidden="true" />
              <span>مؤقتة حتى {formatArabicDate(targetIsoDate)}</span>
              {recipientName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>إلى {recipientName}</span>
                </>
              )}
            </div>

            <h1 className="font-display text-[clamp(2.6rem,5.2vw,4.25rem)] leading-[1.15] text-champagne-200 mb-5 [text-wrap:balance]">
              {title}
            </h1>

            <p className="text-base sm:text-lg text-rose-100/80 leading-[1.85] max-w-lg mb-9">
              الهدية مقفولة وهتفتح تلقائياً أول لحظة في 1 يناير 2027. استعد لرسالة خاصة وأغنية
              وألبوم ذكريات يجمعنا طوال العام.
            </p>

            {/* Clean tabular countdown */}
            <div
              className="grid grid-cols-4 border-y border-amber-200/18 divide-x divide-x-reverse divide-amber-200/14 py-6 mb-9 max-w-xl"
              role="timer"
              aria-live="polite"
              aria-label="العد التنازلي لفتح هدية 2027"
            >
              {units.map((unit) => (
                <div key={unit.label} className="flex flex-col items-center justify-center px-2">
                  <span className="tabular-nums-lining font-semibold text-3xl sm:text-4xl lg:text-[2.65rem] leading-none text-white">
                    {unit.value}
                  </span>
                  <span className="mt-2.5 text-xs sm:text-sm text-rose-200/75">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onPreviewOpen}
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white font-medium text-sm sm:text-base px-7 py-3.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-300"
              >
                <Gift className="w-4 h-4" />
                <span>معاينة سريعة ليك أنت</span>
              </button>
              <span className="text-xs sm:text-sm text-rose-200/65">
                تفتح تلقائياً بدون أي ضغط عند منتصف الليل
              </span>
            </div>
          </div>

          {/* Framed velvet keepsake hero photograph */}
          <div className="lg:col-span-6 flex items-stretch animate-reveal">
            <div className="relative w-full min-h-[300px] lg:min-h-[440px] rounded-2xl overflow-hidden bg-velvet-900 border border-amber-200/15 shadow-2xl">
              {!imageFailed ? (
                <img
                  src={HERO_VELVET_IMAGE}
                  alt="صندوق هدية مخملي أحمر داكن مربوط بشريط ذهبي مع ختم شمعي دافئ"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-velvet-800 to-velvet-950">
                  <Gift className="w-12 h-12 text-champagne-300/75 mb-4" />
                  <span className="font-display text-3xl text-champagne-200">{title}</span>
                </div>
              )}
              <div
                className="absolute inset-0 bg-gradient-to-t from-velvet-950/75 via-transparent to-velvet-950/15 pointer-events-none"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4 text-xs text-champagne-200/90">
                <span className="font-display text-lg">مختومة حتى منتصف الليل</span>
                <span className="tabular-nums-lining text-rose-100/75">2027 · 01 · 01</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="w-full max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-rose-200/55 pt-4 border-t border-white/8">
        <span>صُمّمت خصيصاً لبداية عام 2027</span>
        <span>يمكنك تعديل الرسالة والصور والأغنية في أي وقت</span>
      </footer>
    </main>
  );
}
