import {useEffect, useRef, useState} from 'react';
import {Camera, ChevronLeft, ChevronRight, RotateCcw, X} from 'lucide-react';
import type {MonthMemory} from '../types';
import {SeasonalMotif} from './SeasonalMotif';

interface LightboxModalProps {
  month: MonthMemory | null;
  totalCount: number;
  hasDefaultImage: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onUpdateCaption: (caption: string, dateNote: string) => void;
  onUploadPhoto: (file: File) => void;
  onRemovePhoto: () => void;
}

export function LightboxModal({
  month,
  totalCount,
  hasDefaultImage,
  onClose,
  onPrev,
  onNext,
  onUpdateCaption,
  onUploadPhoto,
  onRemovePhoto,
}: LightboxModalProps) {
  const [imgError, setImgError] = useState(false);
  const [captionDraft, setCaptionDraft] = useState('');
  const [dateDraft, setDateDraft] = useState('');
  const [editing, setEditing] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!month) return;
    setImgError(false);
    setCaptionDraft(month.caption);
    setDateDraft(month.dateNote);
    setEditing(false);
  }, [month]);

  useEffect(() => {
    if (!month) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onPrev();
      if (e.key === 'ArrowLeft') onNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [month, onClose, onPrev, onNext]);

  if (!month) return null;

  const showImage = Boolean(month.imageUrl) && !imgError;

  const handleSave = () => {
    onUpdateCaption(captionDraft.trim() || month.caption, dateDraft.trim() || month.dateNote);
    setEditing(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-velvet-950/92 backdrop-blur-sm animate-reveal"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`ذكرى شهر ${month.name}`}
    >
      <div
        className="relative w-full max-w-4xl rounded-2xl bg-velvet-900 border border-amber-200/18 overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute top-4 left-4 z-20 w-10 h-10 rounded-full bg-velvet-950/75 hover:bg-velvet-950 text-champagne-200 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-champagne-300"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Media viewer */}
        <div className="md:col-span-7 relative bg-velvet-950 aspect-[4/3] md:aspect-auto md:min-h-[420px]">
          {showImage ? (
            <img
              src={month.imageUrl as string}
              alt={`${month.name} — ${month.caption}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <SeasonalMotif
              monthId={month.id}
              monthName={month.name}
              season={month.season}
              motif={month.motif}
            />
          )}

          {/* Previous / Next arrows */}
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between pointer-events-none">
            <button
              type="button"
              onClick={onPrev}
              aria-label="الشهر السابق"
              className="pointer-events-auto w-10 h-10 rounded-full bg-velvet-950/75 hover:bg-velvet-950 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="الشهر التالي"
              className="pointer-events-auto w-10 h-10 rounded-full bg-velvet-950/75 hover:bg-velvet-950 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Details & edit panel */}
        <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 text-right">
          <div>
            <div className="text-xs text-rose-200/70 tabular-nums-lining mb-2">
              <span>{month.dateNote}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>
                {String(month.id).padStart(2, '0')} / {totalCount}
              </span>
            </div>
            <h2 className="font-display text-4xl text-champagne-200 mb-5">{month.name}</h2>

            {editing ? (
              <div className="flex flex-col gap-3">
                <label className="text-xs text-rose-200/80">
                  التاريخ أو المناسبة
                  <input
                    type="text"
                    value={dateDraft}
                    onChange={(e) => setDateDraft(e.target.value)}
                    className="mt-1.5 w-full rounded-lg bg-velvet-950 border border-amber-200/20 px-3 py-2 text-sm text-white focus:outline-none focus:border-champagne-300"
                  />
                </label>
                <label className="text-xs text-rose-200/80">
                  وصف الذكرى
                  <textarea
                    rows={4}
                    value={captionDraft}
                    onChange={(e) => setCaptionDraft(e.target.value)}
                    className="mt-1.5 w-full rounded-lg bg-velvet-950 border border-amber-200/20 px-3 py-2 text-sm leading-relaxed text-white focus:outline-none focus:border-champagne-300 resize-none"
                  />
                </label>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleSave}
                    className="px-4 py-2 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white text-xs font-medium cursor-pointer"
                  >
                    حفظ التعديل
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="px-4 py-2 rounded-full bg-white/8 hover:bg-white/14 text-rose-100 text-xs font-medium cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-base leading-[1.9] text-rose-100/85">{month.caption}</p>
            )}
          </div>

          <div className="flex flex-col gap-3 pt-5 border-t border-white/10">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setImgError(false);
                  onUploadPhoto(file);
                }
                e.target.value = '';
              }}
              className="sr-only"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-champagne-300 hover:bg-champagne-200 text-velvet-950 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{showImage ? 'استبدال الصورة' : 'ارفع صورة للشهر'}</span>
              </button>

              {!editing && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="px-4 py-2 rounded-full bg-white/8 hover:bg-white/14 text-champagne-200 text-xs font-medium transition-colors cursor-pointer"
                >
                  تعديل الوصف
                </button>
              )}

              {(month.isCustomImage || (showImage && !hasDefaultImage)) && (
                <button
                  type="button"
                  onClick={onRemovePhoto}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/6 hover:bg-white/12 text-rose-200/85 text-xs transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>إزالة</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
