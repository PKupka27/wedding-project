"use client";

/**
 * PhotoLibrary — spodní lišta s galerii nahraných fotek.
 *
 * - Drop zone / file input pro hromadný upload
 * - Mřížka miniatur všech LibraryPhoto (draggable → přetáhni do PhotoSlot)
 * - Vizuálně označí fotky, které jsou už přiřazeny do slotu
 */

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import type { EditorStore, LibraryPhoto } from "@/types/editor";

interface Props {
  store: EditorStore;
}

export function PhotoLibrary({ store }: Props) {
  const { library, slots, addFilesToLibrary } = store;
  const [draggingOver, setDraggingOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Množina ID fotek přiřazených do nějakého slotu
  const assignedIds = new Set(
    [...slots.values()]
      .map((s) => s.libraryPhotoId)
      .filter(Boolean) as string[]
  );

  // ── Drop zone ──────────────────────────────────────────────────────────────
  const handleDrop = useCallback(
    async (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDraggingOver(false);
      const files = e.dataTransfer.files;
      if (!files.length) return;
      setLoading(true);
      try {
        await addFilesToLibrary(files);
      } finally {
        setLoading(false);
      }
    },
    [addFilesToLibrary]
  );

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files?.length) return;
      setLoading(true);
      try {
        await addFilesToLibrary(files);
      } finally {
        setLoading(false);
        e.target.value = "";
      }
    },
    [addFilesToLibrary]
  );

  // ── Drag fotek do slotů ───────────────────────────────────────────────────
  const onThumbDragStart = useCallback(
    (e: React.DragEvent<HTMLDivElement>, photo: LibraryPhoto) => {
      e.dataTransfer.setData("text/plain", photo.id);
      e.dataTransfer.effectAllowed = "copy";
    },
    []
  );

  return (
    <div
      className="fixed bottom-14 inset-x-0 z-40 bg-neutral-900/95 backdrop-blur-md border-t border-white/10"
      style={{ maxHeight: "200px" }}
    >
      <div className="flex h-full items-stretch">
        {/* Drop zone / Upload button */}
        <div
          className={`flex-shrink-0 w-36 flex flex-col items-center justify-center gap-2 border-r border-white/10 cursor-pointer transition-colors ${
            draggingOver ? "bg-white/10" : "hover:bg-white/5"
          }`}
          onDragOver={(e) => { e.preventDefault(); setDraggingOver(true); }}
          onDragLeave={() => setDraggingOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          {loading ? (
            <svg className="h-6 w-6 animate-spin text-white/40" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
          ) : (
            <svg className="h-6 w-6 text-white/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
          )}
          <span className="text-center text-[10px] text-white/50 leading-snug px-2">
            {library.length === 0 ? "Přidej fotky" : "Přidat další"}
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {/* Galerie miniatur */}
        {library.length === 0 ? (
          <div className="flex flex-1 items-center justify-center text-sm text-white/30">
            Přetáhněte fotky sem nebo klikněte vlevo →
          </div>
        ) : (
          <div className="flex flex-1 items-center gap-2 overflow-x-auto px-3 py-2">
            {library.map((photo) => {
              const assigned = assignedIds.has(photo.id);
              return (
                <div
                  key={photo.id}
                  draggable
                  onDragStart={(e) => onThumbDragStart(e, photo)}
                  className={`relative flex-shrink-0 h-[140px] rounded overflow-hidden cursor-grab active:cursor-grabbing transition-opacity ${
                    assigned ? "ring-2 ring-emerald-400" : "ring-1 ring-white/10"
                  }`}
                  style={{ width: photo.portrait ? "93px" : "210px" }}
                  title={assigned ? "Přiřazeno do slotu" : "Přetáhni do slotu"}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.blobUrl}
                    alt=""
                    className="h-full w-full object-cover"
                    draggable={false}
                  />
                  {assigned && (
                    <div className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[9px] text-white font-bold">
                      ✓
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Počet fotek */}
        {library.length > 0 && (
          <div className="flex-shrink-0 flex items-center justify-center px-3 text-xs text-white/30">
            {library.length} {library.length === 1 ? "fotka" : library.length < 5 ? "fotky" : "fotek"}
          </div>
        )}
      </div>
    </div>
  );
}
