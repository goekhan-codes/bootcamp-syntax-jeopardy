"use client";

import { useGame } from "@/lib/store";
import { MODULES, POINT_VALUES, getQuestion } from "@/data/questions";
import { playOpen } from "@/lib/sounds";

/**
 * Das Spielbrett: 4 Spalten (Module) × 10 Zeilen (Punktwerte 100–1000).
 * Bereits gespielte Felder werden ausgegraut und sind nicht mehr klickbar.
 * Daily Doubles sehen absichtlich aus wie normale Felder (Überraschung!).
 */
export default function GameBoard() {
  const answered = useGame((s) => s.answered);
  const openQuestion = useGame((s) => s.openQuestion);
  const muted = useGame((s) => s.muted);

  function handleOpen(questionId: string) {
    if (!muted) playOpen();
    openQuestion(questionId);
  }

  return (
    <div className="mx-auto max-w-7xl px-3 py-4 sm:px-5">
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {/* Kopfzeile: die 4 Kategorien */}
        {MODULES.map((m) => (
          <div
            key={m.id}
            className="flex flex-col items-center justify-center rounded-xl bg-brand-surface px-2 py-3 text-center shadow-soft"
          >
            <span className="text-2xl sm:text-3xl">{m.icon}</span>
            <h3 className="mt-1 text-sm font-bold leading-tight text-brand-primary sm:text-base">
              {m.title}
            </h3>
            <p className="hidden text-[11px] text-brand-textMuted sm:block">
              {m.subtitle}
            </p>
          </div>
        ))}

        {/* Für jeden Punktwert eine Zeile mit je einem Feld pro Modul */}
        {POINT_VALUES.map((points) =>
          MODULES.map((m) => {
            const q = getQuestion(m.id, points);
            const isAnswered = q ? answered.includes(q.id) : false;

            if (!q) {
              return <div key={`${m.id}-${points}`} />;
            }

            if (isAnswered) {
              return (
                <div
                  key={q.id}
                  className="flex items-center justify-center rounded-xl bg-brand-primary/10 py-4 text-brand-border sm:py-6"
                  aria-label="Bereits gespielt"
                >
                  <span className="text-xl sm:text-2xl">✓</span>
                </div>
              );
            }

            return (
              <button
                key={q.id}
                onClick={() => handleOpen(q.id)}
                className="group flex items-center justify-center rounded-xl bg-brand-primary py-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-deep hover:ring-2 hover:ring-brand-purple sm:py-6"
              >
                <span className="font-display text-2xl font-bold text-brand-accent transition group-hover:scale-110 sm:text-4xl">
                  {points}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
