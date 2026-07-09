"use client";

/**
 * PhotoSlot — univerzální foto-slot pro view i edit mód.
 *
 * VIEW MÓD  (EditorContext = null):
 *   Renderuje Next.js <Image fill> s objectPosition + scale z crop metadat.
 *   Identická CSS logika jako v edit módu → perfektní WYSIWYG.
 *
 * EDIT MÓD  (EditorContext ≠ null):
 *   Stejný rendering + průhledný overlay se:
 *   - drag-to-pan (myš / touch)
 *   - zoom slider (scroll kolečko nebo pinch)
 *   - drop přijetí z PhotoLibrary (HTML5 DnD)
 *   - klik na tlačítko pro výměnu fotky (file input)
 */

import Image from "next/image";
import { CSSProperties, PointerEvent, useCallback, useRef, useState, WheelEvent } from "react";
import { useEditor } from "@/components/editor/EditorContext";
import type { PhotoCrop } from "@/types/editor";

interface Props {
  slotId: string;
  /** Výchozí src (z dat šablony) — v edit módu přepíše blobUrl/s3Url */
  defaultSrc: string;
  alt?: string;
  priority?: boolean;
  sizes?: string;
  /** Výchozí crop z DB (view mód) nebo fallback v edit módu */
  defaultCrop?: PhotoCrop;
  /** Předáme portrait flag pro file input / store */
  portrait?: boolean;
  className?: string;
}

const DEFAULT_CROP: PhotoCrop = { x: 50, y: 50, scale: 1.0 };

/** Převede crop data na CSS styly shodné v obou módech. */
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
  const assignedSrc = editor?.getSlotSrc(slotId); // undefined = slot prázdný

  if (!editor) {
    // ── VIEW MÓD ──────────────────────────────────────────────────────────────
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

  // ── EDIT MÓD ──────────────────────────────────────────────────────────────
  return (
    <EditOverlay
      slotId={slotId}
      src={assignedSrc}  // undefined = prázdný slot → zobrazí placeholder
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

  // ── Drag-to-pan ─────────────────────────────────────────────────────────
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
      const newX = Math.min(100, Math.max(0, dragRef.current.cropX - dx));
      const newY = Math.min(100, Math.max(0, dragRef.current.cropY - dy));
      editor.setCrop(slotId, { x: newX, y: newY });
    },
    [editor, slotId]
  );

  const onPointerUp = useCallback(() => {
    dragRef.current = null;
  }, []);

  // ── Scroll-to-zoom ───────────────────────────────────────────────────────
  const onWheel = useCallback(
    (e: WheelEvent<HTMLDivElement>) => {
      e.preventDefault();
      const delta = -e.deltaY * 0.001;
      const newScale = Math.min(3, Math.max(1, crop.scale + delta));
      editor.setCrop(slotId, { scale: newScale });
    },
    [editor, slotId, crop.scale]
  );

  // ── DnD příjem z PhotoLibrary ────────────────────────────────────────────
  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    setDropOver(true);
  }, []);

  const onDragLeave = useCallback(() => {
    setDropOver(false);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDropOver(false);
      const photoId = e.dataTransfer.getData("text/plain");
      if (photoId) {
        editor.assignPhotoToSlot(slotId, photoId);
      }
    },
    [editor, slotId]
  );

  // ── File input (tlačítko Změnit foto) ───────────────────────────────────
  const onFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        await editor.addFilesToLibrary([file]);
        // Nová fotka dostane ID = poslední v library — přiřadíme ji ihned
        // (store zaručuje append order, takže čekáme na setState)
        // Jednoduší: přidáme přes addFilesToLibrary a UI nechá uživatele přiřadit z lišty.
      }
      e.target.value = "";
    },
    [editor]
  );

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden select-none transition-shadow ${
        dropOver
          ? "ring-4 ring-inset ring-sky-400 cursor-copy"
          : "cursor-grab active:cursor-grabbing"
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

      {/* Drop highlight overlay */}
      {dropOver && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-sky-500/20">
          <span className="rounded-full bg-sky-500/80 px-3 py-1 text-xs font-semibold text-white">
            Sem
          </span>
        </div>
      )}

      {/* Tlačítko výměny fotky */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute bottom-2 right-2 z-10 rounded-full bg-black/60 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-sm hover:bg-black/80 transition-colors"
        title="Přidat fotku do galerie"
      >
        + Foto
      </button>

      {/* Indikátor crop módu */}
      <div className="pointer-events-none absolute inset-0 ring-2 ring-inset ring-white/20" />
      <div className="pointer-events-none absolute top-2 left-2 rounded bg-black/50 px-2 py-0.5 text-[10px] text-white/70">
        {Math.round(crop.x)}% · {Math.round(crop.y)}%  ×{crop.scale.toFixed(2)}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onFileChange}
      />
    </div>
  );
}
