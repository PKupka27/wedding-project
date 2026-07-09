"use client";

/**
 * PhotoSlot — univerzální foto-slot pro view i edit mód.
 *
 * VIEW MÓD  (EditorContext = null):
 *   Renderuje Next.js <Image fill> s objectPosition + scale z crop metadat.
 *
 * EDIT MÓD  (EditorContext ≠ null):
 *   - drag-to-pan (myš / touch)
 *   - scroll-to-zoom (kolečko myši)
 *   - drop z PhotoLibrary (HTML5 DnD, data type "text/plain" = libraryPhotoId)
 *   - drop přímo ze systému (soubory z Finderu) → přidá do galerie + přiřadí
 *   - drag handle (⠿) → přesun / swap slotu s jiným slotem
 *   - "+ Foto" tlačítko → file input, ihned přiřadí do tohoto slotu
 */

import Image from "next/image";
import { CSSProperties, PointerEvent, useCallback, useRef, useState, WheelEvent } from "react";
import { useEditor } from "@/components/editor/EditorContext";
import type { PhotoCrop } from "@/types/editor";

interface Props {
  slotId: string;
  defaultSrc: string;
  alt?: string;
  priority?: boolean;
  sizes?: string;
  defaultCrop?: PhotoCrop;
  portrait?: boolean;
  className?: string;
}

const DEFAULT_CROP: PhotoCrop = { x: 50, y: 50, scale: 1.0 };

function cropToStyle(crop: PhotoCrop): CSSProperties {
  return {
    objectFit: "cover",
    objectPosition: `${crop.x}% ${crop.y}%`,
    transform: crop.scale !== 1 ? `scale(${crop.scale})` : undefined,
    transformOrigin: "center",
    transition: "transform 0.1s ease",
  };
}

export function PhotoSlot({
  slotId,
  defaultSrc,
  alt = "",
  priority,
  sizes,
  defaultCrop,
  portrait,
  className,
}: Props) {
  const editor = useEditor();
  const slotState = editor?.slots.get(slotId);
  const crop = slotState?.crop ?? defaultCrop ?? DEFAULT_CROP;
  const assignedSrc = editor?.getSlotSrc(slotId);

  if (!editor) {
    return (
      <Image
        src={defaultSrc}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes ?? "(max-width:768px) 100vw, 50vw"}
        className={className}
        style={cropToStyle(crop)}
      />
    );
  }

  return (
    <EditOverlay
      slotId={slotId}
      src={assignedSrc}
      alt={alt}
      priority={priority}
      sizes={sizes}
      crop={crop}
      portrait={portrait}
      className={className}
    />
  );
}

// ── EditOverlay ──────────────────────────────────────────────────────────────

interface OverlayProps extends Omit<Props, "defaultSrc" | "defaultCrop"> {
  src: string | undefined;
  crop: PhotoCrop;
}

function EditOverlay({ slotId, src, alt, priority, sizes, crop, portrait, className }: OverlayProps) {
  const editor = useEditor()!;
  const dragRef = useRef<{ startX: number; startY: number; cropX: number; cropY: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dropOver, setDropOver] = useState(false);

  // ── Drag-to-pan ──────────────────────────────────────────────────────────
  const onPointerDown = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = { startX: e.clientX, startY: e.clientY, cropX: crop.x, cropY: crop.y };
    },
    [crop.x, crop.y]
  );

  const onPointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current) return;
      const container = containerRef.current;
      if (!container) return;
      const { width, height } = container.getBoundingClientRect();
      const dx = ((e.clientX - dragRef.current.startX) / width) * 100;
      const dy = ((e.clientY - dragRef.current.startY) / height) * 100;
      editor.setCrop(slotId, {
        x: Math.min(100, Math.max(0, dragRef.current.cropX - dx)),
        y: Math.min(100, Math.max(0, dragRef.current.cropY - dy)),
      });
    },
    [editor, slotId]
  );

  const onPointerUp = useCallback(() => { dragRef.current = null; }, []);

  // ── Scroll-to-zoom ───────────────────────────────────────────────────────
  const onWheel = useCallback(
    (e: WheelEvent<HTMLDivElement>) => {
      e.preventDefault();
      const newScale = Math.min(3, Math.max(1, crop.scale + (-e.deltaY * 0.001)));
      editor.setCrop(slotId, { scale: newScale });
    },
    [editor, slotId, crop.scale]
  );

  // ── DnD příjem ───────────────────────────────────────────────────────────
  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    setDropOver(true);
  }, []);

  const onDragLeave = useCallback(() => setDropOver(false), []);

  const onDrop = useCallback(
    async (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDropOver(false);

      // 1. Slot → slot (swap / přesun)
      const sourceSlotId = e.dataTransfer.getData("slot-id");
      if (sourceSlotId && sourceSlotId !== slotId) {
        const sourcePhotoId = editor.slots.get(sourceSlotId)?.libraryPhotoId;
        const targetPhotoId = editor.slots.get(slotId)?.libraryPhotoId;
        if (sourcePhotoId) editor.assignPhotoToSlot(slotId, sourcePhotoId);
        else editor.clearSlot(slotId);
        if (targetPhotoId) editor.assignPhotoToSlot(sourceSlotId, targetPhotoId);
        else editor.clearSlot(sourceSlotId);
        return;
      }

      // 2. Galerie (library thumbnail) → slot
      const libraryPhotoId = e.dataTransfer.getData("text/plain");
      if (libraryPhotoId) {
        editor.assignPhotoToSlot(slotId, libraryPhotoId);
        return;
      }

      // 3. Přímý drop souborů z Finderu
      if (e.dataTransfer.files.length > 0) {
        const added = await editor.addFilesToLibrary(e.dataTransfer.files);
        if (added.length > 0) editor.assignPhotoToSlot(slotId, added[0].id);
      }
    },
    [editor, slotId]
  );

  // ── File input (+ Foto) → ihned přiřadí do tohoto slotu ─────────────────
  const onFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files?.length) {
        const added = await editor.addFilesToLibrary(files);
        if (added.length > 0) editor.assignPhotoToSlot(slotId, added[0].id);
      }
      e.target.value = "";
    },
    [editor, slotId]
  );

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden select-none transition-shadow ${
        dropOver ? "ring-4 ring-inset ring-sky-400 cursor-copy" : "cursor-grab active:cursor-grabbing"
      }`}
      style={{ position: "absolute", inset: 0 }}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onWheel={onWheel}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {/* Foto nebo prázdný placeholder */}
      {src ? (
        <Image
          src={src as string}
          alt={alt ?? ""}
          fill
          priority={priority}
          sizes={sizes ?? "(max-width:768px) 100vw, 50vw"}
          className={className}
          style={cropToStyle(crop)}
          draggable={false}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-neutral-100">
          <svg className="h-8 w-8 text-neutral-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path strokeLinecap="round" d="M21 15l-5-5L5 21" />
          </svg>
          <span className="text-[10px] text-neutral-400">Přetáhni fotku sem</span>
        </div>
      )}

      {/* Drop highlight */}
      {dropOver && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-sky-500/20">
          <span className="rounded-full bg-sky-500/80 px-3 py-1 text-xs font-semibold text-white">Sem</span>
        </div>
      )}

      {/* Bílá obruba — vizuální indikátor slotu */}
      <div className="pointer-events-none absolute inset-0 ring-2 ring-inset ring-white/20" />

      {/* Drag handle — přesun / swap slotu (jen když je fotka přiřazena) */}
      {src && (
        <div
          draggable
          onDragStart={(e) => {
            e.stopPropagation();
            e.dataTransfer.setData("slot-id", slotId);
            e.dataTransfer.effectAllowed = "move";
          }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="absolute top-2 left-2 z-10 flex cursor-move items-center justify-center rounded bg-black/60 p-1.5 backdrop-blur-sm hover:bg-black/80 transition-colors"
          title="Přetáhni pro přesun nebo swap slotu"
        >
          {/* ⠿ 6-dot grid icon */}
          <svg className="h-3 w-3 text-white" viewBox="0 0 12 12" fill="currentColor">
            <circle cx="3"  cy="2" r="1.2"/><circle cx="9"  cy="2" r="1.2"/>
            <circle cx="3"  cy="6" r="1.2"/><circle cx="9"  cy="6" r="1.2"/>
            <circle cx="3" cy="10" r="1.2"/><circle cx="9" cy="10" r="1.2"/>
          </svg>
        </div>
      )}

      {/* + Foto — přidá soubor z disku a ihned přiřadí do tohoto slotu */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute bottom-2 right-2 z-10 rounded-full bg-black/60 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-sm hover:bg-black/80 transition-colors"
        title="Vybrat fotku pro tento slot"
      >
        + Foto
      </button>

      <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={onFileChange} />
    </div>
  );
}
