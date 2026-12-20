import {useRef} from 'react';
import {RotateCcw, Upload, X} from 'lucide-react';
import type {GiftConfig} from '../types';

interface CustomizeDrawerProps {
  open: boolean;
  config: GiftConfig;
  customAudioName: string | null;
  onClose: () => void;
  onChange: (patch: Partial<GiftConfig>) => void;
  onUploadAudio: (file: File) => void;
  onResetAudio: () => void;
  onResetAll: () => void;
}

function toDatetimeLocalValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '2027-01-01T00:00';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function CustomizeDrawer({
  open,
  config,
  customAudioName,
  onClose,
  onChange,
  onUploadAudio,
  onResetAudio,
  onResetAll,
}: CustomizeDrawerProps) {
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-start bg-velvet-950/70 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="تخصيص الهدية"
    >
      <aside
        className="w-full max-w-md h-full bg-velvet-900 border-l border-amber-200/16 p-6 overflow-y-auto flex flex-col justify-between gap-6 shadow-2xl text-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
            <h2 className="font-display text-3xl text-champagne-200">تخصيص الهدية</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق لوحة التخصيص"
              className="w-9 h-9 rounded-full bg-white/8 hover:bg-white/14 text-rose-100 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col gap-4">
            <label className="text-xs text-rose-200/80">
              عنوان الهدية
              <input
                type="text"
                value={config.title}
                onChange={(e) => onChange({title: e.target.value})}
                className="mt-1.5 w-full rounded-lg bg-velvet-950 border border-amber-200/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-champagne-300"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="text-xs text-rose-200/80">
                اسم المُهدى إليه
                <input
                  type="text"
                  value={config.recipientName}
                  onChange={(e) => onChange({recipientName: e.target.value})}
                  className="mt-1.5 w-full rounded-lg bg-velvet-950 border border-amber-200/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-champagne-300"
                />
              </label>
              <label className="text-xs text-rose-200/80">
                التوقيع (اسمك)
                <input
                  type="text"
                  value={config.senderName}
                  onChange={(e) => onChange({senderName: e.target.value})}
                  className="mt-1.5 w-full rounded-lg bg-velvet-950 border border-amber-200/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-champagne-300"
                />
              </label>
            </div>

            <label className="text-xs text-rose-200/80">
              موعد الفتح التلقائي
              <input
                type="datetime-local"
                dir="ltr"
                value={toDatetimeLocalValue(config.targetIsoDate)}
                onChange={(e) => {
                  if (e.target.value) {
                    onChange({targetIsoDate: `${e.target.value}:00`});
                  }
                }}
                className="mt-1.5 w-full rounded-lg bg-velvet-950 border border-amber-200/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-champagne-300 text-right tabular-nums-lining"
              />
            </label>

            <label className="text-xs text-rose-200/80">
              عنوان الرسالة
              <input
                type="text"
                value={config.letterHeading}
                onChange={(e) => onChange({letterHeading: e.target.value})}
                className="mt-1.5 w-full rounded-lg bg-velvet-950 border border-amber-200/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-champagne-300"
              />
            </label>

            <label className="text-xs text-rose-200/80">
              نص الرسالة
              <textarea
                rows={6}
                value={config.letterBody}
                onChange={(e) => onChange({letterBody: e.target.value})}
                className="mt-1.5 w-full rounded-lg bg-velvet-950 border border-amber-200/20 px-3.5 py-2.5 text-sm leading-relaxed text-white focus:outline-none focus:border-champagne-300 resize-y"
              />
            </label>

            <label className="text-xs text-rose-200/80">
              جملة الختام
              <input
                type="text"
                value={config.letterSignature}
                onChange={(e) => onChange({letterSignature: e.target.value})}
                className="mt-1.5 w-full rounded-lg bg-velvet-950 border border-amber-200/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-champagne-300"
              />
            </label>
          </div>

          {/* Audio section */}
          <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
            <span className="text-xs font-medium text-champagne-200">الأغنية المرفقة</span>
            <p className="text-xs text-rose-200/70">
              {customAudioName
                ? `الملف الحالي: ${customAudioName}`
                : 'يتم تشغيل نغمة العام الجديد المدمجة حالياً.'}
            </p>
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadAudio(file);
                e.target.value = '';
              }}
              className="sr-only"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => audioInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-champagne-300 hover:bg-champagne-200 text-velvet-950 text-xs font-semibold cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>اختيار ملف صوتي (MP3)</span>
              </button>
              {customAudioName && (
                <button
                  type="button"
                  onClick={onResetAudio}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/8 hover:bg-white/14 text-rose-100 text-xs cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>استرجاع النغمة</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
          <p className="text-[11px] text-rose-200/55">
            تُحفظ جميع التعديلات والصور تلقائياً على هذا الجهاز.
          </p>
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white text-sm font-medium cursor-pointer"
            >
              تم الحفظ
            </button>
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1.5 text-xs text-rose-200/75 hover:text-rose-100 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>استرجاع الافتراضي</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
