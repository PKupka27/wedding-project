"use client";

/** Tlačítko Smazat s potvrzením (příspěvek nelze obnovit). */
export function DeletePostButton({ className }: { className?: string }) {
  return (
    <button className={className}
      onClick={(e) => { if (!window.confirm("Opravdu smazat tento příspěvek? Nelze to vrátit.")) e.preventDefault(); }}>
      Smazat
    </button>
  );
}
