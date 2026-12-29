import { useCallback, useEffect, useState } from 'react';
import { deletePhoto, listPhotos, preparePhoto, putPhoto, type StoredPhoto } from '../engine/storage';
import { bundledPhoto, PHOTO_SLOTS, type PhotoSlot } from '../data/photos';
import { now } from './app';

export interface PhotoView { slot: PhotoSlot; url: string | null; own: boolean; hotspots: Record<string, { x: number; y: number }> }

const changed = new EventTarget();
/** Odświeża wszystkie widoki po zmianie zdjęć (dodanie, import, usunięcie). */
export const notifyPhotos = () => changed.dispatchEvent(new Event('change'));

export function usePhotos() {
  const [stored, setStored] = useState<{ photo: StoredPhoto; url: string }[]>([]);
  useEffect(() => {
    let urls: string[] = [];
    let alive = true;
    const load = async () => {
      const list = await listPhotos().catch(() => []);
      if (!alive) return;
      const next = list.map((photo) => ({ photo, url: URL.createObjectURL(photo.blob) }));
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls = next.map((n) => n.url);
      setStored(next);
    };
    void load();
    changed.addEventListener('change', load);
    return () => { alive = false; changed.removeEventListener('change', load); urls.forEach((u) => URL.revokeObjectURL(u)); };
  }, []);

  const views: PhotoView[] = PHOTO_SLOTS.map((slot) => {
    const mine = stored.find((s) => s.photo.id === slot.id);
    if (mine) return { slot, url: mine.url, own: true, hotspots: mine.photo.hotspots };
    return { slot, url: bundledPhoto(slot), own: false, hotspots: slot.hotspots ?? {} };
  });

  const add = useCallback(async (slotId: string, file: File) => {
    await putPhoto({ id: slotId, blob: await preparePhoto(file), addedAt: now(), hotspots: {} });
    notifyPhotos();
  }, []);
  const remove = useCallback(async (slotId: string) => { await deletePhoto(slotId); notifyPhotos(); }, []);
  const setHotspot = useCallback(async (view: PhotoView, id: string, pos: { x: number; y: number }) => {
    const mine = stored.find((s) => s.photo.id === view.slot.id)?.photo;
    // Poprawka punktu na zdjęciu z paczki tworzy jego własną kopię w telefonie.
    const blob = mine?.blob ?? (view.url ? await (await fetch(view.url)).blob() : null);
    if (!blob) return;
    await putPhoto({ id: view.slot.id, blob, addedAt: mine?.addedAt ?? now(), hotspots: { ...view.hotspots, [id]: pos } });
    notifyPhotos();
  }, [stored]);
  return { views, add, remove, setHotspot };
}
