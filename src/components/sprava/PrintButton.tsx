"use client";

export function PrintButton() {
  return <button onClick={() => window.print()} className="rounded-full bg-stone-800 px-5 py-2 text-sm text-white hover:bg-stone-700">Vytisknout</button>;
}
