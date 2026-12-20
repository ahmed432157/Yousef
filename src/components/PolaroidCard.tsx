import {useRef, useState} from 'react';
import {Camera} from 'lucide-react';
import type {MonthMemory} from '../types';
import {SeasonalMotif} from './SeasonalMotif';

interface PolaroidCardProps {
  month: MonthMemory;
  customizeMode: boolean;
  onOpen: () => void;
  onUploadPhoto: (file: File) => void;
}

export function PolaroidCard({month, customizeMode, onOpen, onUploadPhoto}: PolaroidCardProps) {
  const [imgError, setImgError] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const showImage = Boolean(month.imageUrl) && !imgError;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImgError(false);
      onUploadPhoto(file);
    }
    e.target.value = '';
  };

  return (
    <article
      className="polaroid-card rounded-[4px] p-3 pb-4 flex flex-col cursor-pointer select-none group relative focus-within:ring-2 focus-within:ring-champagne-300"
      style={{transform: `rotate(${month.tiltDeg}deg)`}}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      aria-label={`فتح ذكرى شهر ${month.name}`}
    >
      {/* Subtle tape hint at top */}
      <div
        className="w-12 h-3 bg-amber-100/45 absolute -top-1.5 left-1/2 -translate-x-1/2 rounded-[1px] pointer-events-none"
        aria-hidden="true"
      />

      {/* Image frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-velvet-900 rounded-[2px]">
        {showImage ? (
          <img
            src={month.imageUrl as string}
            alt={`${month.name} — ${month.caption}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <SeasonalMotif
            monthId={month.id}
            monthName={month.name}
            season={month.season}
            motif={month.motif}
            compact
          />
        )}

        {customizeMode && (
          <div className="absolute inset-0 bg-velvet-950/50 flex items-center justify-center">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              onClick={(e) => e.stopPropagation()}
              className="sr-only"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                inputRef.current?.click();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-champagne-300 text-velvet-950 text-xs font-semibold hover:bg-champagne-200 transition-colors cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{showImage ? 'تغيير الصورة' : 'إضافة صورة'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Archival caption area */}
      <div className="pt-3.5 px-1 text-right flex flex-col gap-1 text-parchment-ink">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-xl leading-none font-bold text-velvet-950">
            {month.name}
          </h3>
          <span className="text-[11px] tabular-nums-lining text-neutral-500">
            {String(month.id).padStart(2, '0')} / 12
          </span>
        </div>
        <p className="text-xs leading-relaxed text-neutral-600 line-clamp-2 min-h-[2.4em]">
          {month.caption}
        </p>
      </div>
    </article>
  );
}
