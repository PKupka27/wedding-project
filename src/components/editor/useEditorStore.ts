"use client";

import { useCallback, useRef, useState } from "react";
import type { EditorStore, LibraryPhoto, PhotoCrop, SlotState } from "@/types/editor";

const DEFAULT_CROP: PhotoCrop = { x: 50, y: 50, scale: 1.0 };
const MAX_SIDE = 2400;
const COMPRESS_QUALITY = 0.82;

let idCounter = 0;
function nextId() { return `lib-${Date.now()}-${++idCounter}`; }

/** Komprimuje obrázek pokud je větší než MAX_SIDE. Vrátí blob URL + rozměry. */
async function processFile(file: File): Promise<LibraryPhoto> {
  const bmp = await createImageBitmap(file);
  const { width: w, height: h } = bmp;
  const scale = Math.min(1, MAX_SIDE / Math.max(w, h));

  let blobUrl: string;
  let resultFile = file;

  if (scale < 1) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((res) =>
      canvas.toBlob((b) => res(b!), "image/jpeg", COMPRESS_QUALITY)
    );
    resultFile = new File([blob], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" });
    blobUrl = URL.createObjectURL(blob);
  } else {
    blobUrl = URL.createObjectURL(file);
  }

  return {
    id: nextId(),
    blobUrl,
    file: resultFile,
    portrait: h > w,
    width: Math.round(w * scale),
    height: Math.round(h * scale),
  };
}

export function useEditorStore(): EditorStore {
  const [library, setLibrary] = useState<LibraryPhoto[]>([]);
  const [slots, setSlots] = useState<Map<string, SlotState>>(new Map());
  const blobUrls = useRef<Set<string>>(new Set());

  const addFilesToLibrary = useCallback(async (files: FileList | File[]): Promise<LibraryPhoto[]> => {
    const arr = Array.from(files);
    const results = await Promise.all(arr.map(processFile));
    results.forEach((r) => blobUrls.current.add(r.blobUrl));
    setLibrary((prev) => [...prev, ...results]);
    return results;
  }, []);

  const assignPhotoToSlot = useCallback((slotId: string, libraryPhotoId: string) => {
    setSlots((prev) => {
      const existing = prev.get(slotId);
      const next = new Map(prev);
      next.set(slotId, {
        ...existing,
        libraryPhotoId,
        // Reset crop při přiřazení nové fotky
        crop: existing?.libraryPhotoId === libraryPhotoId
          ? (existing?.crop ?? { ...DEFAULT_CROP })
          : { ...DEFAULT_CROP },
      });
      return next;
    });
  }, []);

  const setCrop = useCallback((slotId: string, patch: Partial<PhotoCrop>) => {
    setSlots((prev) => {
      const slot = prev.get(slotId);
      if (!slot) return prev;
      const next = new Map(prev);
      next.set(slotId, { ...slot, crop: { ...(slot.crop ?? DEFAULT_CROP), ...patch } });
      return next;
    });
  }, []);

  const clearSlot = useCallback((slotId: string) => {
    setSlots((prev) => {
      const next = new Map(prev);
      next.delete(slotId);
      return next;
    });
  }, []);

  const getSlotPhoto = useCallback(
    (slotId: string): LibraryPhoto | undefined => {
      const slot = slots.get(slotId);
      if (!slot?.libraryPhotoId) return undefined;
      return library.find((p) => p.id === slot.libraryPhotoId);
    },
    [slots, library]
  );

  const getSlotSrc = useCallback(
    (slotId: string): string | undefined => {
      const slot = slots.get(slotId);
      if (slot?.s3Url) return slot.s3Url;
      return getSlotPhoto(slotId)?.blobUrl;
    },
    [slots, getSlotPhoto]
  );

  return {
    library,
    slots,
    addFilesToLibrary,
    assignPhotoToSlot,
    setCrop,
    clearSlot,
    getSlotSrc,
    getSlotPhoto,
  };
}
