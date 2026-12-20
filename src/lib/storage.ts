import type {GiftConfig} from '../types';

const CONFIG_KEY = 'ny_gift_2027_config_v1';
const DB_NAME = 'ny_gift_2027_media';
const DB_VERSION = 1;
const STORE_AUDIO = 'audio';
const AUDIO_KEY = 'custom_song';

function openMediaDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_AUDIO)) {
        db.createObjectStore(STORE_AUDIO);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function loadGiftConfig(fallback: GiftConfig): GiftConfig {
  try {
    const raw = window.localStorage.getItem(CONFIG_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<GiftConfig>;
    if (!parsed || !Array.isArray(parsed.months) || parsed.months.length !== 12) {
      return fallback;
    }
    return {
      ...fallback,
      ...parsed,
      months: parsed.months.map((m, idx) => ({
        ...fallback.months[idx],
        ...m,
      })),
    };
  } catch {
    return fallback;
  }
}

export function saveGiftConfig(config: GiftConfig): boolean {
  try {
    window.localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    return true;
  } catch {
    return false;
  }
}

export function clearGiftConfig(): void {
  try {
    window.localStorage.removeItem(CONFIG_KEY);
  } catch {
    // ignore storage errors
  }
}

export async function saveCustomAudio(file: File): Promise<{url: string; name: string}> {
  const db = await openMediaDB();
  const payload = {
    blob: file,
    name: file.name,
    type: file.type || 'audio/mpeg',
  };
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_AUDIO, 'readwrite');
    tx.objectStore(STORE_AUDIO).put(payload, AUDIO_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
  return {url: URL.createObjectURL(file), name: file.name};
}

export async function loadCustomAudio(): Promise<{url: string; name: string} | null> {
  try {
    const db = await openMediaDB();
    const record = await new Promise<{blob: Blob; name: string} | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_AUDIO, 'readonly');
      const req = tx.objectStore(STORE_AUDIO).get(AUDIO_KEY);
      req.onsuccess = () => resolve(req.result as {blob: Blob; name: string} | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (!record?.blob) return null;
    return {url: URL.createObjectURL(record.blob), name: record.name};
  } catch {
    return null;
  }
}

export async function deleteCustomAudio(): Promise<void> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_AUDIO, 'readwrite');
      tx.objectStore(STORE_AUDIO).delete(AUDIO_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore errors
  }
}

/**
 * Resizes and compresses a user-selected image file so up to 12 photos fit
 * comfortably in localStorage without hitting browser quota errors.
 */
export function compressImageFile(file: File, maxDimension = 900, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة الصورة'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('تعذر تحميل الصورة'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('تعذر معالجة الصورة'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
