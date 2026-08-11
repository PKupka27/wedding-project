"use client";
/**
 * GiftThanks — poděkování k fotografii darů.
 * PIN se ověřuje přes backend (/api/weddings/{slug}/verify-pin).
 * Text se ukládá přes /api/settings (nebo localStorage v demo módu).
 */

import { useState, useEffect } from "react";

interface Props {
  weddingId: string;      // MongoDB _id — klíč pro settings uložiště
  weddingSlug?: string;   // slug pro verify-pin endpoint
  defaultText?: string;
  apiUrl?: string;
  accentColor?: string;
  textColor?: string;
}

const PLACEHOLDER = "Milí hosté, moc vám děkujeme za krásné dary a hlavně za vaši přítomnost na našem dni. ♥";

export function GiftThanks({
  weddingId,
  weddingSlug,
  defaultText = "",
  apiUrl,
  accentColor = "#c9a84c",
  textColor = "#3d3d3d",
}: Props) {
  const [text, setText] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [pinStep, setPinStep] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const lsKey = `gifts_${weddingId}`;

  // Načtení uloženého textu
  useEffect(() => {
    if (apiUrl) {
      fetch(`${apiUrl}/settings?weddingId=${weddingId}&type=gifts`)
        .then((r) => r.json())
        .then((d) => setText(d.text ?? null))
        .catch(() => {});
    } else {
      try {
        const stored = localStorage.getItem(lsKey);
        if (stored) setText(stored);
      } catch {}
    }
  }, [weddingId, apiUrl, lsKey]);

  function startEdit() {
    setDraft(text ?? defaultText ?? PLACEHOLDER);
    if (!apiUrl && !weddingSlug) {
      // Template / demo mode — skip PIN, save to localStorage
      setEditing(true);
    } else {
      setPinStep(true);
      setPinInput("");
      setPinError("");
      setSaveError("");
    }
  }

  async function confirmPin() {
    if (!pinInput.trim()) { setPinError("Zadejte PIN."); return; }
    if (apiUrl && weddingSlug) {
      // Ověření přes backend
      setVerifying(true);
      try {
        const res = await fetch(`${apiUrl}/weddings/${weddingSlug}/verify-pin`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin: pinInput }),
        });
        if (res.ok) {
          setPinStep(false);
          setEditing(true);
        } else {
          setPinError("Nesprávný PIN.");
        }
      } catch {
        setPinError("Chyba připojení, zkuste znovu.");
      } finally {
        setVerifying(false);
      }
    } else {
      // Demo: přeskočíme PIN check, localStorage uložení
      setPinStep(false);
      setEditing(true);
    }
  }

  async function save() {
    if (!draft.trim()) return;
    setSaving(true);
    setSaveError("");
    if (apiUrl) {
      try {
        const res = await fetch(`${apiUrl}/settings`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ weddingId, type: "gifts", text: draft.trim() }),
        });
        if (!res.ok) {
          setSaveError("Chyba při ukládání, zkuste znovu.");
          setSaving(false);
          return;
        }
      } catch {
        setSaveError("Nepodařilo se uložit, zkuste znovu.");
        setSaving(false);
        return;
      }
    } else {
      try { localStorage.setItem(lsKey, draft.trim()); } catch {}
    }
    setText(draft.trim());
    setEditing(false);
    setSaving(false);
  }

  const displayText = text ?? defaultText;
  const isEmpty = !displayText;

  return (
    <div className="mt-4 rounded-xl px-5 py-4" style={{ backgroundColor: `${accentColor}12`, border: `1px solid ${accentColor}30` }}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 mb-2">
          <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill={accentColor}>
            <path d="M20 6h-2.18c.07-.44.18-.88.18-1a3 3 0 0 0-6 0 3 3 0 0 0-6 0c0 .12.11.56.18 1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2zm-8-4a1 1 0 0 1 1 1c0 .12-.11.56-.18 1h-1.64c-.07-.44-.18-.88-.18-1a1 1 0 0 1 1-1z" />
          </svg>
          <span className="text-[11px] font-semibold tracking-widest uppercase" style={{ color: accentColor }}>
            Poděkování za dary
          </span>
        </div>
        {!editing && !pinStep && (
          <button
            onClick={startEdit}
            title="Upravit poděkování (jen pro novomanžele)"
            className="p-1 rounded-full opacity-30 hover:opacity-70 transition-opacity"
            style={{ color: textColor }}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
            </svg>
          </button>
        )}
      </div>

      {pinStep && (
        <div className="flex items-end gap-2 mb-2">
          <div className="flex flex-col gap-1">
            <input
              type="password"
              value={pinInput}
              onChange={(e) => { setPinInput(e.target.value); setPinError(""); }}
              onKeyDown={(e) => { if (e.key === "Enter") confirmPin(); }}
              placeholder="••••"
              maxLength={10}
              autoFocus
              className="w-24 px-2 py-1.5 rounded-lg border border-stone-200 bg-white text-sm focus:outline-none"
            />
            {pinError && <p className="text-[10px] text-red-500">{pinError}</p>}
          </div>
          <button
            onClick={confirmPin}
            disabled={verifying}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white disabled:opacity-50"
            style={{ backgroundColor: accentColor }}
          >
            {verifying ? "…" : "OK"}
          </button>
          <button onClick={() => setPinStep(false)} className="px-2 py-1.5 text-xs opacity-40 hover:opacity-70">Zrušit</button>
        </div>
      )}

      {editing ? (
        <div className="flex flex-col gap-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={4}
            maxLength={800}
            autoFocus
            className="w-full px-3 py-2 rounded-lg border border-stone-200 bg-white text-sm leading-relaxed resize-none focus:outline-none"
            style={{ color: textColor, fontStyle: "italic" }}
          />
          {saveError && <p className="text-[10px] text-red-500">{saveError}</p>}
          <div className="flex gap-2">
            <button
              onClick={save}
              disabled={saving || !draft.trim()}
              className="flex-1 py-2 rounded-lg text-xs font-semibold text-white tracking-wider uppercase disabled:opacity-50"
              style={{ backgroundColor: accentColor }}
            >
              {saving ? "Ukládám…" : "Uložit"}
            </button>
            <button onClick={() => setEditing(false)} className="px-4 py-2 rounded-lg text-xs opacity-40 hover:opacity-70 border border-stone-200">
              Zrušit
            </button>
          </div>
        </div>
      ) : (
        <p
          className="text-sm leading-relaxed"
          style={{
            color: isEmpty ? `${textColor}50` : textColor,
            fontStyle: "italic",
          }}
        >
          {isEmpty ? "Novomanželé zde přidají poděkování za dary…" : displayText}
        </p>
      )}
    </div>
  );
}
