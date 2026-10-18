"use client";
/**
 * Lajky u fotek bez registrace.
 * - s apiUrl → GET /likes + POST /likes/toggle (wedding-be)
 * - bez apiUrl (demo šablony) → jen localStorage, ať si to návštěvník může vyzkoušet
 *
 * Hosta identifikuje anonymní náhodné clientId v localStorage (žádné IP / fingerprint).
 */
import { useCallback, useEffect, useMemo, useState } from "react";

export interface PhotoLikesApi {
  count: (photoId: string) => number;
  liked: (photoId: string) => boolean;
  toggle: (photoId: string) => void;
}

const CLIENT_KEY = "dztn_client_id";

function getClientId(): string {
  try {
    let id = localStorage.getItem(CLIENT_KEY);
    if (!id) {
      id = typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(CLIENT_KEY, id);
    }
    return id;
  } catch {
    return "anon-no-storage";
  }
}

export function usePhotoLikes(weddingId: string, apiUrl?: string): PhotoLikesApi {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [mine, setMine] = useState<Set<string>>(new Set());
  const demoKey = `dztn_demo_likes_${weddingId}`;

  useEffect(() => {
    if (!apiUrl) {
      try {
        const ids: string[] = JSON.parse(localStorage.getItem(demoKey) ?? "[]");
        setMine(new Set(ids));
        setCounts(Object.fromEntries(ids.map((id) => [id, 1])));
      } catch { /* ignore */ }
      return;
    }
    const ctrl = new AbortController();
    fetch(`${apiUrl}/likes?weddingId=${encodeURIComponent(weddingId)}&clientId=${encodeURIComponent(getClientId())}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { counts: Record<string, number>; mine: string[] } | null) => {
        if (!d) return;
        setCounts(d.counts ?? {});
        setMine(new Set(d.mine ?? []));
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [apiUrl, weddingId, demoKey]);

  const toggle = useCallback((photoId: string) => {
    const wasLiked = mine.has(photoId);
    // optimistický update
    setMine((prev) => {
      const next = new Set(prev);
      if (wasLiked) next.delete(photoId); else next.add(photoId);
      if (!apiUrl) {
        try { localStorage.setItem(demoKey, JSON.stringify([...next])); } catch { /* ignore */ }
      }
      return next;
    });
    setCounts((prev) => ({ ...prev, [photoId]: Math.max(0, (prev[photoId] ?? 0) + (wasLiked ? -1 : 1)) }));

    if (!apiUrl) return;
    fetch(`${apiUrl}/likes/toggle`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weddingId, photoId, clientId: getClientId() }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { photoId: string; liked: boolean; count: number }) => {
        setCounts((prev) => ({ ...prev, [d.photoId]: d.count }));
        setMine((prev) => {
          const next = new Set(prev);
          if (d.liked) next.add(d.photoId); else next.delete(d.photoId);
          return next;
        });
      })
      .catch(() => {
        // rollback
        setMine((prev) => {
          const next = new Set(prev);
          if (wasLiked) next.add(photoId); else next.delete(photoId);
          return next;
        });
        setCounts((prev) => ({ ...prev, [photoId]: Math.max(0, (prev[photoId] ?? 0) + (wasLiked ? 1 : -1)) }));
      });
  }, [apiUrl, weddingId, mine, demoKey]);

  return useMemo(() => ({
    count: (id: string) => counts[id] ?? 0,
    liked: (id: string) => mine.has(id),
    toggle,
  }), [counts, mine, toggle]);
}
