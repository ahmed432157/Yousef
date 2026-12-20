import {useEffect, useRef, useState} from 'react';
import {Music2, Pause, Play, RotateCcw, Upload, Volume2, VolumeX} from 'lucide-react';
import {MELODY_DURATION_SEC, NewYearMusicBox} from '../lib/musicBox';

interface AudioPlayerProps {
  songTitle: string;
  songArtist: string;
  customAudioUrl: string | null;
  customAudioName: string | null;
  onUploadAudio: (file: File) => void;
  onResetAudio: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function AudioPlayer({
  songTitle,
  songArtist,
  customAudioUrl,
  customAudioName,
  onUploadAudio,
  onResetAudio,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const musicBoxRef = useRef<NewYearMusicBox | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(MELODY_DURATION_SEC);

  const usingCustom = Boolean(customAudioUrl);

  // Stop & switch engines cleanly when customAudioUrl changes
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);

    if (musicBoxRef.current) {
      musicBoxRef.current.pause();
      musicBoxRef.current.seek(0);
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    if (!usingCustom) {
      setDuration(MELODY_DURATION_SEC);
    }
  }, [customAudioUrl, usingCustom]);

  useEffect(() => {
    const box = new NewYearMusicBox((cur, dur) => {
      setCurrentTime(cur);
      setDuration(dur);
    });
    musicBoxRef.current = box;
    return () => {
      box.dispose();
      musicBoxRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (musicBoxRef.current) {
      musicBoxRef.current.setMuted(isMuted);
    }
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const togglePlay = () => {
    if (usingCustom && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        void audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
      return;
    }

    if (!musicBoxRef.current) return;
    if (isPlaying) {
      musicBoxRef.current.pause();
      setIsPlaying(false);
    } else {
      musicBoxRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleSeek = (val: number) => {
    setCurrentTime(val);
    if (usingCustom && audioRef.current) {
      audioRef.current.currentTime = val;
    } else {
      musicBoxRef.current?.seek(val);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadAudio(file);
    }
    e.target.value = '';
  };

  const displayTitle = customAudioName ? customAudioName.replace(/\.[^/.]+$/, '') : songTitle;
  const displaySubtitle = customAudioName ? 'مقطع صوتي مخصص' : songArtist;
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="rounded-2xl bg-velvet-900/90 border border-amber-200/16 p-5 sm:p-7 flex flex-col md:flex-row md:items-center gap-6">
      {customAudioUrl && (
        <audio
          ref={audioRef}
          src={customAudioUrl}
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setDuration(d);
          }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onEnded={() => {
            setIsPlaying(false);
            setCurrentTime(0);
          }}
        />
      )}

      {/* Vinyl emblem */}
      <div className="flex items-center gap-4 shrink-0">
        <div
          className={`relative w-16 h-16 rounded-full bg-velvet-950 border border-amber-200/25 flex items-center justify-center shadow-inner ${
            isPlaying ? 'animate-vinyl-spin' : ''
          }`}
          aria-hidden="true"
        >
          <div className="absolute inset-2 rounded-full border border-white/8" />
          <div className="absolute inset-4 rounded-full border border-white/10" />
          <div className="w-6 h-6 rounded-full bg-champagne-300/90 flex items-center justify-center text-velvet-950">
            <Music2 className="w-3 h-3" />
          </div>
        </div>
        <div className="text-right min-w-0">
          <h3 className="font-display text-2xl leading-tight text-champagne-200 truncate max-w-[210px]">
            {displayTitle}
          </h3>
          <p className="text-xs text-rose-200/70 mt-1 truncate max-w-[210px]">{displaySubtitle}</p>
        </div>
      </div>

      {/* Transport & progress bar */}
      <div className="flex-1 flex items-center gap-4 min-w-0">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل الأغنية'}
          className="w-12 h-12 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-300"
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 -translate-x-0.5" />}
        </button>

        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <div className="relative h-2 flex items-center" dir="ltr">
            <div className="w-full h-1 rounded-full bg-white/12 overflow-hidden">
              <div
                className="h-full bg-champagne-300 rounded-full transition-[width] duration-150"
                style={{width: `${progressPct}%`}}
              />
            </div>
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.1}
              value={Math.min(currentTime, duration || 1)}
              onChange={(e) => handleSeek(Number(e.target.value))}
              aria-label="موضع التشغيل"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center justify-between text-[11px] tabular-nums-lining text-rose-200/65" dir="ltr">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsMuted((m) => !m)}
          aria-label={isMuted ? 'إلغاء الكتم' : 'كتم الصوت'}
          className="w-10 h-10 rounded-full text-rose-200/80 hover:text-champagne-200 hover:bg-white/6 flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-300"
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Upload / replace audio action */}
      <div className="flex items-center gap-2 shrink-0 border-t md:border-t-0 md:border-r border-white/10 pt-4 md:pt-0 md:pr-5">
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleFileChange}
          className="sr-only"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/8 hover:bg-white/14 text-champagne-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-300"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{usingCustom ? 'تغيير الأغنية' : 'ارفع أغنيتكم'}</span>
        </button>
        {usingCustom && (
          <button
            type="button"
            onClick={onResetAudio}
            title="العودة للنغمة المدمجة"
            aria-label="العودة للنغمة المدمجة"
            className="w-9 h-9 rounded-full bg-white/6 hover:bg-white/12 text-rose-200/80 hover:text-champagne-200 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
