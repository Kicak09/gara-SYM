import type { AppState } from '../types';
import { hydrate } from './state';

const KEY = 'wolf-sb125ni-garage';

export function loadState(): AppState {
  try {
    return hydrate(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch {
    return hydrate(null);
  }
}

/** false = przeglądarka nie zapisuje danych (tryb prywatny, brak miejsca). */
export function saveState(state: AppState): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export interface HotspotPos { x: number; y: number }
export interface StoredPhoto { id: string; blob: Blob; addedAt: string; hotspots: Record<string, HotspotPos> }

const memory = new Map<string, StoredPhoto>();
let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  dbPromise ??= new Promise((resolve) => {
    try {
      const req = indexedDB.open('wolf-garage', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('photos', { keyPath: 'id' });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>, fallback: () => T): Promise<T> {
  const db = await openDb();
  if (!db) return fallback();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('photos', mode);
    const req = fn(tx.objectStore('photos'));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export const listPhotos = () => run<StoredPhoto[]>('readonly', (s) => s.getAll(), () => [...memory.values()]);
export const putPhoto = (p: StoredPhoto) => run<IDBValidKey>('readwrite', (s) => s.put(p), () => { memory.set(p.id, p); return p.id; });
export const deletePhoto = (id: string) => run<undefined>('readwrite', (s) => s.delete(id), () => { memory.delete(id); return undefined; });

/** Zmniejsza zdjęcie i zapisuje od nowa, co usuwa EXIF razem z lokalizacją GPS. */
export async function preparePhoto(file: Blob, max = 1600): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * k);
  canvas.height = Math.round(bmp.height * k);
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob'))), 'image/jpeg', 0.85));
}

const toDataUrl = (b: Blob) => new Promise<string>((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(r.result as string);
  r.onerror = () => reject(r.error);
  r.readAsDataURL(b);
});

function fromDataUrl(url: string): Blob | null {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(url);
  if (!m) return null;
  return new Blob([Uint8Array.from(atob(m[2]!), (c) => c.charCodeAt(0))], { type: m[1]! });
}

export async function exportJson(state: AppState, withPhotos: boolean): Promise<string> {
  const photos = withPhotos
    ? await Promise.all((await listPhotos()).map(async (p) => ({ id: p.id, addedAt: p.addedAt, hotspots: p.hotspots, data: await toDataUrl(p.blob) })))
    : [];
  return JSON.stringify({ app: KEY, exportedAt: new Date().toISOString(), state, photos }, null, 2);
}

/** Sprawdza plik, zanim cokolwiek nadpisze. */
export function parseImport(text: string): { state: AppState; photos: StoredPhoto[] } {
  const raw = JSON.parse(text) as { app?: unknown; state?: unknown; photos?: unknown };
  if (raw?.app !== KEY || typeof raw.state !== 'object' || raw.state === null) throw new Error('To nie jest plik z tej aplikacji.');
  const photos = (Array.isArray(raw.photos) ? raw.photos : []).flatMap((p: Record<string, unknown>) => {
    const blob = typeof p?.data === 'string' ? fromDataUrl(p.data) : null;
    if (!blob || typeof p.id !== 'string') return [];
    const hotspots: Record<string, HotspotPos> = {};
    for (const [k, v] of Object.entries((p.hotspots ?? {}) as Record<string, HotspotPos>)) {
      if (Number.isFinite(v?.x) && Number.isFinite(v?.y)) hotspots[k] = { x: v.x, y: v.y };
    }
    return [{ id: p.id, blob, addedAt: String(p.addedAt ?? ''), hotspots }];
  });
  return { state: hydrate(raw.state), photos };
}
