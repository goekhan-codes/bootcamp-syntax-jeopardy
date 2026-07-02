"use client";

import { useGame } from "@/lib/store";
import { WIN_SCORE } from "@/data/questions";

/**
 * Punktestand-Karte für EIN Team (wird zweimal verwendet: Rot & Blau).
 * Zeigt Name, aktuelle Punkte und einen Fortschrittsbalken Richtung 7000.
 * Ist das Team gerade am Zug, wird die Karte hervorgehoben.
 */
export default function TeamScore({
  teamId,
  align = "left",
}: {
  teamId: "A" | "B";
  align?: "left" | "right";
}) {
  const team = useGame((s) => s.teams[teamId]);
  const isCurrent = useGame(
    (s) => s.currentTeam === teamId && s.phase === "playing"
  );

  const isRed = team.color === "red";
  const pct = Math.min(100, (team.score / WIN_SCORE) * 100);
  const barColor = isRed ? "bg-team-red" : "bg-team-blue";
  const ringColor = isRed ? "ring-team-red" : "ring-team-blue";

  return (
    <div
      className={`min-w-0 flex-1 rounded-2xl bg-white/85 p-3 shadow-soft transition sm:p-4 ${
        isCurrent ? `ring-2 ${ringColor} shadow-card` : ""
      }`}
    >
      <div
        className={`flex items-center gap-2 ${
          align === "right" ? "flex-row-reverse text-right" : ""
        }`}
      >
        <span
          className={`h-3 w-3 shrink-0 rounded-full ${
            isRed ? "bg-team-red" : "bg-team-blue"
          } ${isCurrent ? "animate-pulse" : ""}`}
        />
        <span className="truncate font-bold text-brand-primary">{team.name}</span>
      </div>

      <div
        className={`mt-1 flex items-baseline gap-1 ${
          align === "right" ? "justify-end" : ""
        }`}
      >
        {/* key={score} lässt die Zahl bei jeder Änderung kurz "poppen" */}
        <span
          key={team.score}
          className={`animate-pop font-display text-3xl font-bold tabular-nums sm:text-4xl ${
            isRed ? "text-team-red" : "text-team-blue"
          }`}
        >
          {team.score.toLocaleString("de-DE")}
        </span>
        <span className="text-xs font-medium text-brand-border">
          / {WIN_SCORE.toLocaleString("de-DE")}
        </span>
      </div>

      {/* Fortschrittsbalken Richtung Sieg */}
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-brand-bg">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
