"use client";

import { useState } from "react";
import { useGame } from "@/lib/store";
import Timer from "./Timer";
import TeamScore from "./TeamScore";
import TurnIndicator from "./TurnIndicator";
import ConfirmDialog from "@/components/ConfirmDialog";
import { WIN_SCORE } from "@/data/questions";

/** Kleiner, dezenter Icon-Button für die Steuerung (Ton, Vollbild, Reset). */
function IconButton({
  onClick,
  title,
  children,
}: {
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-label={title}
      className="flex h-8 w-8 items-center justify-center rounded-lg text-base text-brand-textMuted transition hover:bg-white/80 hover:text-brand-primary"
    >
      {children}
    </button>
  );
}

/** Der oben "klebende" Header mit Punktestand, Timer, Zug-Anzeige & Steuerung. */
export default function GameHeader() {
  const muted = useGame((s) => s.muted);
  const toggleMute = useGame((s) => s.toggleMute);
  const resetGame = useGame((s) => s.resetGame);
  const [showReset, setShowReset] = useState(false);

  function toggleFullscreen() {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/50 bg-brand-bg/80 px-3 py-2 backdrop-blur sm:px-5">
      <div className="mx-auto max-w-7xl">
        {/* Steuerleiste (rechts, klein & unauffällig) */}
        <div className="flex justify-end gap-1">
          <IconButton onClick={toggleMute} title={muted ? "Ton an" : "Ton aus"}>
            {muted ? "🔇" : "🔊"}
          </IconButton>
          <IconButton onClick={toggleFullscreen} title="Vollbild umschalten">
            ⛶
          </IconButton>
          <IconButton onClick={() => setShowReset(true)} title="Spiel zurücksetzen">
            ⟲
          </IconButton>
        </div>

        {/* Punktestände + Timer */}
        <div className="mt-1 flex items-stretch gap-2 sm:gap-4">
          <TeamScore teamId="A" align="left" />
          <div className="flex shrink-0 flex-col items-center justify-center gap-1 px-1">
            <Timer />
            <span className="text-[11px] font-semibold text-brand-border">
              🏆 Ziel: {WIN_SCORE.toLocaleString("de-DE")}
            </span>
          </div>
          <TeamScore teamId="B" align="right" />
        </div>

        {/* Wer ist dran? */}
        <div className="mt-2 flex justify-center">
          <TurnIndicator />
        </div>
      </div>

      <ConfirmDialog
        open={showReset}
        danger
        title="Spiel zurücksetzen?"
        message="Der aktuelle Punktestand und Fortschritt gehen verloren und ihr landet wieder auf dem Startbildschirm."
        confirmLabel="Ja, zurücksetzen"
        onConfirm={() => {
          resetGame();
          setShowReset(false);
        }}
        onCancel={() => setShowReset(false)}
      />
    </header>
  );
}
