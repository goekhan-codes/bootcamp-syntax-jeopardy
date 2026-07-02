"use client";

import { useGame } from "@/lib/store";

/** Wandelt Sekunden in "M:SS" um. */
function formatTime(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/**
 * Der Spiel-Timer im Header.
 * - Farbwechsel Grün → Gelb → Rot je nach Restzeit
 * - Leichtes Wackeln der Uhr (Cartoon-Effekt)
 * - Pulsierender roter Rand in der letzten Minute
 * - Bei 0:00 erscheint an gleicher Stelle "Gewinner erklären"
 */
export default function Timer() {
  const timeRemaining = useGame((s) => s.timeRemaining);
  const declareWinnerByTime = useGame((s) => s.declareWinnerByTime);

  // Zeit ist um → Button zum Gewinner erklären
  if (timeRemaining <= 0) {
    return (
      <button
        onClick={declareWinnerByTime}
        className="animate-bounce-in rounded-2xl bg-team-red px-6 py-2.5 text-lg font-bold text-white shadow-card transition hover:brightness-110"
      >
        🏁 Gewinner erklären
      </button>
    );
  }

  const danger = timeRemaining <= 60; // letzte Minute
  const warn = !danger && timeRemaining <= 180; // letzte 3 Minuten

  const color = danger
    ? "text-team-red"
    : warn
    ? "text-[#d98a00]"
    : "text-brand-green";

  return (
    <div
      className={`relative flex items-center gap-2 rounded-2xl bg-white/85 px-5 py-2 shadow-soft ${
        danger ? "ring-4 ring-team-red/60 animate-pulse" : ""
      }`}
    >
      <span className="animate-wiggle text-2xl" role="img" aria-label="Uhr">
        ⏰
      </span>
      <span className={`font-display text-3xl font-bold tabular-nums ${color}`}>
        {formatTime(timeRemaining)}
      </span>
    </div>
  );
}
