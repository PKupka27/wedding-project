"use client";

import { useState, useMemo } from "react";
import { use } from "react";
import { useSearchParams } from "next/navigation";
import { EditorContext } from "@/components/editor/EditorContext";
import { EditorToolbar } from "@/components/editor/EditorToolbar";
import { PhotoLibrary } from "@/components/editor/PhotoLibrary";
import { useEditorStore } from "@/components/editor/useEditorStore";
import type { EditorContextValue } from "@/types/editor";

import { TomasMisaSvetlo } from "@/components/themes/TomasMisaSvetlo";
import { TomasMisaZlato }  from "@/components/themes/TomasMisaZlato";
import { TomasMisaLouka }  from "@/components/themes/TomasMisaLouka";
import { BookTheme }       from "@/components/themes/BookTheme";
import { ClassicTheme }    from "@/components/themes/ClassicTheme";
import { ModernTheme }     from "@/components/themes/ModernTheme";
import { RomanticTheme }   from "@/components/themes/RomanticTheme";

import { chaptersT176, chaptersT100, chaptersT50 } from "@/data/tomasMisaPhotos";
import { chapters as demoChapters } from "@/data/photos";

const TEMPLATES: Record<string, { label: string; id: string; node: React.ReactNode }> = {
  "tm-svetlo":  { label: "TM Světlo (176)",  id: "tm-svetlo-176",  node: <TomasMisaSvetlo chapters={chaptersT176} /> },
  "tm-zlato":   { label: "TM Zlato (100)",   id: "tm-zlato-100",   node: <TomasMisaZlato  chapters={chaptersT100} /> },
  "tm-louka":   { label: "TM Louka (50)",    id: "tm-louka-50",    node: <TomasMisaLouka  chapters={chaptersT50}  /> },
  "klasicky":   { label: "Klasický",          id: "klasicky",        node: <ClassicTheme    chapters={demoChapters} /> },
  "moderni":    { label: "Moderní",           id: "moderni",         node: <ModernTheme     chapters={demoChapters} /> },
  "romanticke": { label: "Romantické",        id: "romanticke",      node: <RomanticTheme   chapters={demoChapters} /> },
  "kniha":      { label: "Kniha",             id: "kniha",           node: <BookTheme       chapters={demoChapters} /> },
};

const DEFAULT_TEMPLATE = "tm-svetlo";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://api.dneszitranavzdy.cz/api";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function EditPage({ params }: PageProps) {
  const { slug } = use(params);
  const searchParams = useSearchParams();
  const templateKey = searchParams.get("t") ?? DEFAULT_TEMPLATE;
  const tpl = TEMPLATES[templateKey] ?? TEMPLATES[DEFAULT_TEMPLATE];

  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [authed, setAuthed] = useState(process.env.NODE_ENV === "development");
  const [verifying, setVerifying] = useState(false);

  const store = useEditorStore();

  async function verifyPin() {
    setVerifying(true);
    setPinError("");
    try {
      const res = await fetch(`${API_URL}/weddings/${slug}/verify-pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      if (res.ok) { setAuthed(true); }
      else { setPinError("Nesprávný PIN."); }
    } catch { setPinError("Chyba připojení."); }
    finally { setVerifying(false); }
  }

  const editorCtx = useMemo<EditorContextValue>(
    () => ({ isEditing: true, ...store }),
    [store]
  );

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-950">
        <div className="w-full max-w-sm rounded-2xl bg-neutral-900 p-8 shadow-2xl">
          <h1 className="mb-2 text-xl font-semibold text-white">Editor alba</h1>
          <p className="mb-6 text-sm text-white/50">Zadejte PIN pro přístup k editaci.</p>
          <input type="password" inputMode="numeric" value={pin}
            onChange={(e) => setPin(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && verifyPin()}
            placeholder="PIN"
            className="mb-3 w-full rounded-lg bg-white/10 px-4 py-3 text-center text-lg tracking-widest text-white placeholder-white/30 outline-none focus:ring-2 focus:ring-white/30" />
          {pinError && <p className="mb-3 text-center text-sm text-red-400">{pinError}</p>}
          <button onClick={verifyPin} disabled={verifying || !pin}
            className="w-full rounded-lg bg-white py-3 text-sm font-semibold text-black hover:bg-white/90 disabled:opacity-40 transition-colors">
            {verifying ? "Ověřuji…" : "Vstoupit do editoru"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <EditorContext.Provider value={editorCtx}>
      {/* Banner */}
      <div className="fixed top-0 inset-x-0 z-50 flex items-center justify-between bg-amber-500 px-4 py-1.5 text-xs font-semibold text-black">
        <span>✎ {tpl.label}</span>
        {/* Přepínač šablon */}
        <div className="flex gap-1">
          {Object.entries(TEMPLATES).map(([key, t]) => (
            <a key={key} href={`/${slug}/edit?t=${key}`}
              className={`rounded px-2 py-0.5 text-[10px] font-bold transition-colors ${templateKey === key ? "bg-black/20" : "hover:bg-black/10"}`}>
              {t.label}
            </a>
          ))}
        </div>
        <span className="opacity-60 text-[10px]">přetáhni fotku z lišty do slotu</span>
      </div>

      <div className="pt-8 pb-[370px]">
        {tpl.node}
      </div>

      <PhotoLibrary store={store} />

      <EditorToolbar slug={slug} templateId={tpl.id} store={store} apiUrl={API_URL} />
    </EditorContext.Provider>
  );
}
