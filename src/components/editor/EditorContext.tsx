"use client";

import { createContext, useContext } from "react";
import type { EditorContextValue } from "@/types/editor";

export const EditorContext = createContext<EditorContextValue | null>(null);

export function useEditor() {
  return useContext(EditorContext);
}
