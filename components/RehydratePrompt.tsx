"use client";

import { useGame } from "@/lib/store";

/**
 * Wird beim Neuladen der Seite gezeigt, wenn ein gespeichertes Spiel existiert.
 * Der/die Nutzer:in kann fortsetzen oder neu starten.
 */
export default function RehydratePrompt({
  onResume,
  onNew,
}: {
  onResume: () => void;
  onNew: () => void;
}) {
  const teams = useGame((s) => s.teams);
  const phase = useGame((s) => s.phase);

  const label =
    phase === "victory"
      ? "Ein beendetes Spiel wurde gefunden."
      : "Ein laufendes Spiel wurde gefunden.";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-primary/60 p-4 backdrop-blur-md">
      <div className="w-full max-w-lg animate-bounce-in panel p-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-surface text-3xl">
          💾
        </div>
        <h2 className="text-3xl font-bold text-brand-primary">Willkommen zurück!</h2>
        <p className="mt-2 text-brand-textMuted">{label}</p>

        <div className="mt-5 flex items-center justify-center gap-4 rounded-xl bg-brand-bg/70 p-4 text-sm">
          <span className="font-bold text-team-red">
            {teams.A.name}: {teams.A.score}
          </span>
          <span className="text-brand-border">vs.</span>
          <span className="font-bold text-team-blue">
            {teams.B.name}: {teams.B.score}
          </span>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={onResume}
            className="flex-1 rounded-xl bg-brand-primary px-5 py-4 text-lg font-bold text-white shadow-card transition hover:brightness-110"
          >
            ▶ Spiel fortsetzen
          </button>
          <button
            onClick={onNew}
            className="flex-1 rounded-xl border-2 border-brand-border/40 bg-white px-5 py-4 text-lg font-semibold text-brand-textMuted transition hover:bg-brand-bg"
          >
            ✨ Neues Spiel starten
          </button>
        </div>
      </div>
    </div>
  );
}
