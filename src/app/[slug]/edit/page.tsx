"use client";

/**
 * /[slug]/edit — WYSIWYG editor svatebního alba.
 *
 * Průběh:
 *  1. PIN guard (ověří přes backend stejně jako GiftThanks)
 *  2. Renderuje šablonu zabalenou v EditorContext
 *  3. PhotoLibrary dole: hromadný upload + galerie nahraných fotek (přetáhni do slotu)
 *  4. EditorToolbar: upload na S3 + uložení konfigurace
 */

import { useState, useMemo } from "react";
import { use } from "react";
import { EditorContext } from "@/components/editor/EditorContext";
import { EditorToolbar } from "@/components/editor/EditorToolbar";
import { PhotoLibrary } from "@/components/editor/PhotoLibrary";
import { useEditorStore } from "@/components/editor/useEditorStore";
import type { EditorContextValue } from "@/types/editor";

// TODO: nahradit šablonou s PhotoSlot místo <Image> po adaptaci TomasMisaSvetlo
import { TomasMisaSvetlo } from "@/components/themes/TomasMisaSvetlo";
import { chaptersT176 } from "@/data/tomasMisaPhotos";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://api.dneszitranavzdy.cz/api";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function EditPage({ params }: PageProps) {
  const { slug } = use(params);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [authed, setAuthed] = useState(process.env.NODE_ENV === "development");
  const [verifying, setVerifying] = useState(false);

  const store = useEditorStore();

  // PIN verify
  async function verifyPin() {
    setVerifying(true);
    setPinError("");
    try {
      const res = await fetch(`${API_URL}/weddings/${slug}/verify-pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      if (res.ok) {
        setAuthed(true);
      } else {
        setPinError("Nesprávný PIN.");
      }
    } catch {
      setPinError("Chyba připojení.");
    } finally {
      setVerifying(false);
    }
  }

  const editorCtx = useMemo<EditorContextValue>(
    () => ({ isEditing: true, ...store }),
    [store]
  );

  // ── PIN guard ──────────────────────────────────────────────────────────────
  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-950">
        <div className="w-full max-w-sm rounded-2xl bg-neutral-900 p-8 shadow-2xl">
          <h1 className="mb-2 text-xl font-semibold text-white">Editor alba</h1>
          <p className="mb-6 text-sm text-white/50">Zadejte PIN pro přístup k editaci.</p>
          <input
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && verifyPin()}
            placeholder="PIN"
            className="mb-3 w-full rounded-lg bg-white/10 px-4 py-3 text-center text-lg tracking-widest text-white placeholder-white/30 outline-none focus:ring-2 focus:ring-white/30"
          />
          {pinError && <p className="mb-3 text-center text-sm text-red-400">{pinError}</p>}
          <button
            onClick={verifyPin}
            disabled={verifying || !pin}
            className="w-full rounded-lg bg-white py-3 text-sm font-semibold text-black hover:bg-white/90 disabled:opacity-40 transition-colors"
          >
            {verifying ? "Ověřuji…" : "Vstoupit do editoru"}
          </button>
        </div>
      </div>
    );
  }

  // ── Editor ──────────────────────────────────────────────────────────────────
  return (
    <EditorContext.Provider value={editorCtx}>
      {/* Edit banner */}
      <div className="fixed top-0 inset-x-0 z-50 flex items-center justify-center gap-2 bg-amber-500 py-1.5 text-xs font-semibold text-black">
        <span>✎ Režim editace</span>
        <span className="opacity-60">— tažením fotky z lišty přiřadíte do slotu, tažením v slotu nastavíte výřez</span>
      </div>

      {/* Šablona — pt-8 kvůli banneru, pb-[370px] kvůli PhotoLibrary + Toolbar */}
      <div className="pt-8 pb-[370px]">
        <TomasMisaSvetlo chapters={chaptersT176} />
      </div>

      {/* Galerie nahraných fotek */}
      <PhotoLibrary store={store} />

      {/* Toolbar dole */}
      <EditorToolbar
        slug={slug}
        templateId="tm-svetlo-176"
        store={store}
        apiUrl={API_URL}
      />
    </EditorContext.Provider>
  );
}
