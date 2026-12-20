/**
 * Gentle Web Audio API music-box synthesizer inspired by warm New Year chimes.
 * Plays smoothly when no custom MP3 song has been uploaded yet.
 */
export interface MusicNote {
  freq: number;
  time: number; // seconds from start
  duration: number;
  gain?: number;
}

// Warm nostalgic pentatonic melody in F major / D minor (approx 32s loop)
const MELODY: MusicNote[] = [
  // Phrase 1
  {freq: 261.63, time: 0.0, duration: 1.6, gain: 0.14}, // C4
  {freq: 349.23, time: 0.8, duration: 2.2, gain: 0.18}, // F4
  {freq: 174.61, time: 0.8, duration: 3.0, gain: 0.09}, // F3 bass
  {freq: 349.23, time: 2.0, duration: 1.1, gain: 0.13}, // F4
  {freq: 349.23, time: 2.6, duration: 1.4, gain: 0.15}, // F4
  {freq: 440.0, time: 3.4, duration: 2.2, gain: 0.17}, // A4
  {freq: 220.0, time: 3.4, duration: 2.8, gain: 0.08}, // A3 bass
  {freq: 392.0, time: 4.6, duration: 1.8, gain: 0.15}, // G4
  {freq: 349.23, time: 5.8, duration: 1.1, gain: 0.13}, // F4
  {freq: 392.0, time: 6.4, duration: 1.5, gain: 0.14}, // G4

  // Phrase 2
  {freq: 440.0, time: 7.4, duration: 1.8, gain: 0.16}, // A4
  {freq: 174.61, time: 7.4, duration: 3.0, gain: 0.09}, // F3 bass
  {freq: 349.23, time: 8.6, duration: 1.6, gain: 0.15}, // F4
  {freq: 349.23, time: 9.8, duration: 1.3, gain: 0.14}, // F4
  {freq: 440.0, time: 10.6, duration: 1.6, gain: 0.16}, // A4
  {freq: 523.25, time: 11.6, duration: 2.8, gain: 0.19}, // C5
  {freq: 261.63, time: 11.6, duration: 3.2, gain: 0.08}, // C4 bass
  {freq: 587.33, time: 13.6, duration: 2.6, gain: 0.17}, // D5
  {freq: 233.08, time: 13.6, duration: 3.2, gain: 0.09}, // Bb3 bass

  // Phrase 3
  {freq: 587.33, time: 15.6, duration: 1.4, gain: 0.16}, // D5
  {freq: 523.25, time: 16.6, duration: 2.0, gain: 0.17}, // C5
  {freq: 261.63, time: 16.6, duration: 2.8, gain: 0.09}, // C4 bass
  {freq: 440.0, time: 18.0, duration: 1.4, gain: 0.15}, // A4
  {freq: 349.23, time: 19.0, duration: 1.8, gain: 0.16}, // F4
  {freq: 392.0, time: 20.2, duration: 2.0, gain: 0.16}, // G4
  {freq: 196.0, time: 20.2, duration: 2.8, gain: 0.08}, // G3 bass
  {freq: 349.23, time: 21.6, duration: 1.2, gain: 0.14}, // F4
  {freq: 392.0, time: 22.3, duration: 1.4, gain: 0.15}, // G4

  // Phrase 4 (soft resolution)
  {freq: 440.0, time: 23.4, duration: 2.0, gain: 0.16}, // A4
  {freq: 220.0, time: 23.4, duration: 2.8, gain: 0.08}, // A3 bass
  {freq: 349.23, time: 24.8, duration: 1.6, gain: 0.14}, // F4
  {freq: 293.66, time: 26.0, duration: 1.8, gain: 0.14}, // D4
  {freq: 261.63, time: 27.2, duration: 2.0, gain: 0.13}, // C4
  {freq: 349.23, time: 28.6, duration: 3.4, gain: 0.18}, // F4 final
  {freq: 440.0, time: 28.65, duration: 3.4, gain: 0.1}, // A4 chord
  {freq: 523.25, time: 28.72, duration: 3.4, gain: 0.09}, // C5 chord
  {freq: 174.61, time: 28.6, duration: 3.4, gain: 0.09}, // F3 bass
];

export const MELODY_DURATION_SEC = 32;

export class NewYearMusicBox {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timerId: number | null = null;
  private startOffset = 0;
  private startedAt = 0;
  private muted = false;
  private playing = false;
  private onProgress?: (currentSec: number, durationSec: number) => void;
  private activeOscs: OscillatorNode[] = [];

  constructor(onProgress?: (currentSec: number, durationSec: number) => void) {
    this.onProgress = onProgress;
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.7;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private scheduleFrom(offsetSec: number): void {
    const ctx = this.ensureContext();
    if (!this.master) return;
    this.stopOscillators();
    this.startOffset = offsetSec % MELODY_DURATION_SEC;
    this.startedAt = ctx.currentTime;

    const now = ctx.currentTime;
    for (const note of MELODY) {
      if (note.time + note.duration < this.startOffset) continue;
      const delay = Math.max(0, note.time - this.startOffset);
      const startTime = now + delay;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const env = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, startTime);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(note.freq * 2, startTime);

      const peak = note.gain ?? 0.14;
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.exponentialRampToValueAtTime(peak, startTime + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + note.duration);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.value = 0.14;

      osc.connect(env);
      overtone.connect(overtoneGain);
      overtoneGain.connect(env);
      env.connect(this.master);

      osc.start(startTime);
      overtone.start(startTime);
      osc.stop(startTime + note.duration + 0.05);
      overtone.stop(startTime + note.duration + 0.05);

      this.activeOscs.push(osc, overtone);
    }
  }

  private stopOscillators(): void {
    for (const osc of this.activeOscs) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // already ended
      }
    }
    this.activeOscs = [];
  }

  play(fromSec?: number): void {
    if (this.playing && fromSec === undefined) return;
    const offset = fromSec ?? this.startOffset;
    this.playing = true;
    this.scheduleFrom(offset);

    if (this.timerId !== null) window.clearInterval(this.timerId);
    this.timerId = window.setInterval(() => {
      if (!this.ctx || !this.playing) return;
      const elapsed = this.startOffset + (this.ctx.currentTime - this.startedAt);
      if (elapsed >= MELODY_DURATION_SEC) {
        this.scheduleFrom(0);
        this.onProgress?.(0, MELODY_DURATION_SEC);
      } else {
        this.onProgress?.(elapsed, MELODY_DURATION_SEC);
      }
    }, 150);
  }

  pause(): void {
    if (!this.playing) return;
    if (this.ctx) {
      this.startOffset = (this.startOffset + (this.ctx.currentTime - this.startedAt)) % MELODY_DURATION_SEC;
    }
    this.playing = false;
    this.stopOscillators();
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  seek(sec: number): void {
    const clamped = Math.max(0, Math.min(MELODY_DURATION_SEC, sec));
    this.startOffset = clamped;
    if (this.playing) {
      this.scheduleFrom(clamped);
    }
    this.onProgress?.(clamped, MELODY_DURATION_SEC);
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.7, this.ctx.currentTime, 0.04);
    }
  }

  dispose(): void {
    this.pause();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
