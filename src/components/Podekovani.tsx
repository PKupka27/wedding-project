"use client";
/**
 * Poděkování novomanželů — sekce na konci alba.
 *
 * Zobrazuje poděkování páru hostům. Novomanželé ho mohou editovat kliknutím
 * na ikonu tužky a zadáním hesla (PIN). V demo verzi se ukládá do localStorage;
 * produkční verze může předat apiUrl pro uložení na server.
 */

import { useState, useEffect } from "react";

interface Props {
  /** Klíč pro localStorage / ID pro API */
  weddingId: string;
  /** PIN pro editaci (default "2025") */
  editPin?: string;
  /** Produkční API endpoint (volitelný) */
  apiUrl?: string;
  /** Barevné schéma */
  variant?: "navy" | "warm" | "dark";
}

const DEFAULT_TEXT =
  "Milí hosté, \n\nChceme vám ze srdce poděkovat, že jste byli součástí našeho nejkrásnějšího dne. Váš smích, slzy dojetí i vaše přítomnost udělaly tento den nezapomenutelným.\n\nS láskou,\nPetr & Bára";

export function Podekovani({ weddingId, editPin = "2025", apiUrl, variant = "navy" }: Props) {
  const [text, setText] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [pinStep, setPinStep] = useState(false);
  const [pinError, setPinError] = useState("");
  const [saving, setSaving] = useState(false);
  const lsKey = `podekovani_${weddingId}`;

  useEffect(() => {
    if (apiUrl) {
      fetch(`${apiUrl}?weddingId=${weddingId}&type=podekovani`)
        .then((r) => r.json())
        .then((d) => setText(d.text ?? null))
        .catch(() => {});
    } else {
      const stored = localStorage.getItem(lsKey);
      setText(stored ?? null);
    }
  }, [weddingId, apiUrl, lsKey]);

  function startEdit() {
    setDraft(text ?? DEFAULT_TEXT);
    setPinStep(true);
    setPinInput("");
    setPinError("");
  }

  function confirmPin() {
    if (pinInput === editPin) {
      setPinStep(false);
      setEditing(true);
    } else {
      setPinError("Nesprávný PIN.");
    }
  }

  async function save() {
    setSaving(true);
    if (apiUrl) {
      try {
        await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ weddingId, type: "podekovani", text: draft }),
        });
      } catch {}
    } else {
      localStorage.setItem(lsKey, draft);
    }
    setText(draft);
    setEditing(false);
    setSaving(false);
  }

  // Colours
  const isNavy = variant === "navy";
  const isWarm = variant === "warm";
  const isDark = variant === "dark";
  const bg = isNavy ? "bg-[#f4f1eb]" : isWarm ? "bg-[#faf8f3]" : "bg-[#111]";
  const borderColor = isNavy ? "#1e3355" : isWarm ? "#d97706" : "#333";
  const headingColor = isNavy ? "#1e3355" : isWarm ? "#78350f" : "#fff";
  const textColor = isNavy ? "#1e3355" : isWarm ? "#57534e" : "#ccc";
  const accentColor = isNavy ? "#c9a84c" : isWarm ? "#b45309" : "#c9a84c";
  const inputBg = isDark ? "#1a1a1a border-neutral-700 text-white" : "bg-white border-stone-200 text-stone-800";

  const displayText = text ?? DEFAULT_TEXT;

  return (
    <section className={`${bg} py-20 px-5`} id="podekovani">
      <div className="max-w-2xl mx-auto">

        {/* Divider */}
        <div className="flex items-center gap-4 mb-10">
          <div className="flex-1 h-px" style={{ backgroundColor: `${borderColor}20` }} />
          <svg viewBox="0 0 24 24" className="w-5 h-5 flex-shrink-0" fill={accentColor}>
            <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z" />
          </svg>
          <div className="flex-1 h-px" style={{ backgroundColor: `${borderColor}20` }} />
        </div>

        {/* Heading row */}
        <div className="flex items-start justify-between gap-3 mb-6">
          <div>
            <h2
              className="text-2xl md:text-3xl font-light"
              style={{ fontFamily: "var(--font-playfair)", color: headingColor, fontStyle: "italic" }}
            >
              Poděkování
            </h2>
            <p className="text-[11px] tracking-[0.3em] uppercase mt-1" style={{ color: accentColor }}>
              od novomanželů
            </p>
          </div>

          {/* Edit button */}
          {!editing && !pinStep && (
            <button
              onClick={startEdit}
              title="Upravit poděkování (jen pro novomanžele)"
              className="mt-1 p-2 rounded-full opacity-30 hover:opacity-70 transition-opacity"
              style={{ color: headingColor }}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
              </svg>
            </button>
          )}
        </div>

        {/* PIN prompt */}
        {pinStep && (
          <div className="mb-6 flex items-end gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] tracking-widest uppercase" style={{ color: textColor, opacity: 0.6 }}>
                PIN pro editaci
              </label>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => { setPinInput(e.target.value); setPinError(""); }}
                onKeyDown={(e) => e.key === "Enter" && confirmPin()}
                placeholder="••••"
                maxLength={10}
                autoFocus
                className="w-28 px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-stone-300 bg-white border-stone-200"
              />
              {pinError && <p className="text-[11px] text-red-500">{pinError}</p>}
            </div>
            <button
              onClick={confirmPin}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition"
              style={{ backgroundColor: accentColor }}
            >
              Potvrdit
            </button>
            <button
              onClick={() => setPinStep(false)}
              className="px-3 py-2 text-sm opacity-40 hover:opacity-70 transition"
              style={{ color: headingColor }}
            >
              Zrušit
            </button>
          </div>
        )}

        {/* Edit form */}
        {editing ? (
          <div className="flex flex-col gap-3">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={10}
              maxLength={2000}
              className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-white text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-stone-300"
              style={{ fontFamily: "var(--font-playfair)", color: "#374151", fontStyle: "italic" }}
            />
            <div className="flex gap-3">
              <button
                onClick={save}
                disabled={saving}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white tracking-widest uppercase transition disabled:opacity-50"
                style={{ backgroundColor: accentColor }}
              >
                {saving ? "Ukládám…" : "Uložit poděkování"}
              </button>
              <button
                onClick={() => setEditing(false)}
                className="px-5 py-2.5 rounded-xl text-sm opacity-50 hover:opacity-80 transition border"
                style={{ borderColor: `${borderColor}30`, color: headingColor }}
              >
                Zrušit
              </button>
            </div>
            {!apiUrl && (
              <p className="text-[10px] text-center opacity-30" style={{ color: headingColor }}>
                Uloženo lokálně v prohlížeči · PIN: {editPin}
              </p>
            )}
          </div>
        ) : (
          /* Display text */
          <div
            className="text-base leading-relaxed whitespace-pre-line"
            style={{
              fontFamily: "var(--font-playfair)",
              color: textColor,
              fontStyle: "italic",
              opacity: text ? 1 : 0.5,
            }}
          >
            {displayText}
          </div>
        )}

      </div>
    </section>
  );
}
