"use client";
import { createContext, useContext, type ReactNode } from "react";
import { themeInfo } from "./info";

export type ThemeInfo = ReturnType<typeof themeInfo>;

/** Údaje páru pro vnořené části klientských šablon (obálka, poslední strana, …). Výchozí = demo. */
const Ctx = createContext<ThemeInfo>(themeInfo(undefined, undefined, "demo"));

export function ThemeInfoProvider({ value, children }: { value: ThemeInfo; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useThemeInfo(): ThemeInfo {
  return useContext(Ctx);
}
