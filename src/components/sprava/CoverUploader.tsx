"use client";

import { useRef, useState } from "react";
import type { ArrangeResult } from "@/app/[slug]/sprava/actions";
import { isHeic, toDecodableImage, HEIC_FAIL_MSG } from "@/lib/heic";

export type CoverActions = {
  uploadUrl: (contentType: string, size: number) => Promise<ArrangeResult<{ key: string; uploadUrl: string }>>;
  set: (key: string) => Promise<ArrangeResult<{ coverUrl?: string | null }>>;
  remove: () => Promise<ArrangeResult<{ coverUrl?: string | null }>>;
};

/** Zmenší fotku v prohlížeči (delší strana 2000 px, JPEG) a nahraje ji přes presigned PUT do S3. */
async function shrink(file: Blob): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("toBlob"))), "image/jpeg", 0.85));
}

export function CoverUploader({ initialUrl, actions }: { initialUrl: string | null; actions: CoverActions }) {
  const [url, setUrl] = useState(initialUrl);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    setBusy(true); setError(null);
    try {
      // BE přijímá jen jpeg/png/webp — HEIC nejdřív převedeme (stejný pipeline jako PhotoUploader).
      let src: Blob;
      try {
        src = await toDecodableImage(file);
      } catch {
        setError(isHeic(file) ? HEIC_FAIL_MSG : "Tuhle fotku neumíme otevřít. Zkuste JPEG, PNG nebo HEIC z iPhonu.");
        return;
      }
      let blob: Blob;
      try { blob = await shrink(src); } catch {
        setError("Tuhle fotku neumíme otevřít. Zkuste JPEG, PNG nebo HEIC z iPhonu.");
        return;
      }
      const t = await actions.uploadUrl("image/jpeg", blob.size);
      if (!t.ok) { setError(t.error); return; }
      const put = await fetch(t.data.uploadUrl, { method: "PUT", body: blob, headers: { "Content-Type": "image/jpeg" } });
      if (!put.ok) { setError("Nahrání se nepovedlo, zkuste to znovu."); return; }
      const r = await actions.set(t.data.key);
      if (!r.ok) { setError(r.error); return; }
      setUrl(r.data?.coverUrl ?? null);
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex h-28 w-20 items-center justify-center overflow-hidden rounded-lg bg-stone-100 text-center text-[10px] text-stone-400">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {url ? <img src={url} alt="Vaše titulní fotka" className="h-full w-full object-cover" /> : "ukázková fotka"}
      </div>
      <div className="space-y-2 text-sm">
        <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" className="hidden" id="coverFile"
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        <label htmlFor="coverFile" className={`inline-block cursor-pointer rounded-full border border-stone-300 px-4 py-1.5 text-stone-700 hover:bg-stone-100 ${busy ? "pointer-events-none opacity-50" : ""}`}>
          {busy ? "Nahrávám…" : url ? "Vyměnit fotku" : "Nahrát fotku"}
        </label>
        {url && !busy && (
          <button type="button" className="ml-3 text-xs text-stone-500 hover:text-red-700"
            onClick={async () => { setBusy(true); const r = await actions.remove(); setBusy(false); if (r.ok) setUrl(null); else setError(r.error); }}>
            Vrátit ukázkovou
          </button>
        )}
        <p className="text-xs text-stone-500">JPEG, PNG, WebP i HEIC z iPhonu. Před nahráním fotku zmenšíme a HEIC převedeme na JPEG.</p>
        {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
      </div>
    </div>
  );
}
