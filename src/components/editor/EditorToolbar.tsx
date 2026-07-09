"use client";

import { useState } from "react";
import type { EditorStore, WeddingConfigPayload } from "@/types/editor";

interface Props {
  slug: string;
  templateId: string;
  store: EditorStore;
  apiUrl: string;
}

type UploadStatus = "idle" | "uploading" | "saving" | "done" | "error";

/** Požádá backend o presigned URL, uploadne soubor přímo na S3. */
async function uploadToS3(
  apiUrl: string,
  slug: string,
  slotId: string,
  file: File
): Promise<string> {
  const res = await fetch(`${apiUrl}/weddings/${slug}/presigned-upload`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slotId, fileName: file.name, contentType: file.type }),
  });
  if (!res.ok) throw new Error(`Presigned URL failed: ${res.status}`);
  const { uploadUrl, s3Url } = await res.json() as { uploadUrl: string; s3Url: string };

  const put = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  if (!put.ok) throw new Error(`S3 upload failed: ${put.status}`);

  return s3Url;
}

export function EditorToolbar({ slug, templateId, store, apiUrl }: Props) {
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");

  const { slots, library, getSlotPhoto } = store;

  // Sloty s přiřazenou fotkou (buď blob nebo už s3)
  const filledSlots = [...slots.entries()].filter(([, s]) => s.libraryPhotoId || s.s3Url);
  // Sloty čekající na upload (mají libraryPhotoId ale ne s3Url)
  const pendingCount = filledSlots.filter(([, s]) => s.libraryPhotoId && !s.s3Url).length;

  async function handleSave() {
    setStatus("uploading");
    setErrorMsg("");

    try {
      let done = 0;
      const total = filledSlots.length;
      const s3UrlMap = new Map<string, string>(); // slotId → s3Url

      for (const [slotId, slot] of filledSlots) {
        if (slot.libraryPhotoId && !slot.s3Url) {
          const photo = library.find((p) => p.id === slot.libraryPhotoId);
          if (photo) {
            const s3Url = await uploadToS3(apiUrl, slug, slotId, photo.file);
            s3UrlMap.set(slotId, s3Url);
          }
        } else if (slot.s3Url) {
          s3UrlMap.set(slotId, slot.s3Url);
        }
        done++;
        setProgress(Math.round((done / total) * 80));
      }

      setStatus("saving");

      const payload: WeddingConfigPayload = {
        slug,
        templateId,
        photos: filledSlots.map(([slotId, slot]) => {
          const photo = getSlotPhoto(slotId);
          return {
            slotId,
            s3Url: s3UrlMap.get(slotId) ?? slot.s3Url ?? "",
            crop: slot.crop,
            portrait: photo?.portrait,
          };
        }),
      };

      const saveRes = await fetch(`${apiUrl}/weddings/${slug}/config`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!saveRes.ok) throw new Error(`Save failed: ${saveRes.status}`);

      setProgress(100);
      setStatus("done");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Neznámá chyba");
      setStatus("error");
    }
  }

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 flex items-center justify-between gap-4 bg-black/90 px-6 py-3 backdrop-blur-md">
      <div className="text-sm text-white/70">
        {pendingCount > 0
          ? `${pendingCount} ${pendingCount === 1 ? "fotka čeká" : pendingCount < 5 ? "fotky čekají" : "fotek čeká"} na upload`
          : filledSlots.length > 0
          ? `${filledSlots.length} slotů připraveno`
          : "Žádné fotky ještě nejsou přiřazeny"}
      </div>

      <div className="flex items-center gap-3">
        {status === "uploading" && (
          <div className="flex items-center gap-2">
            <div className="h-1 w-32 overflow-hidden rounded-full bg-white/20">
              <div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-xs text-white/60">{progress}%</span>
          </div>
        )}
        {status === "error" && (
          <span className="text-xs text-red-400">{errorMsg}</span>
        )}
        {status === "done" && (
          <span className="text-sm font-medium text-emerald-400">✓ Uloženo</span>
        )}

        <button
          type="button"
          disabled={status === "uploading" || status === "saving" || filledSlots.length === 0}
          onClick={handleSave}
          className="rounded-lg bg-emerald-500 px-6 py-2 text-sm font-semibold text-white hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
        >
          {status === "uploading" ? "Nahrávám…" : status === "saving" ? "Ukládám…" : "Uložit a publikovat"}
        </button>
      </div>
    </div>
  );
}
