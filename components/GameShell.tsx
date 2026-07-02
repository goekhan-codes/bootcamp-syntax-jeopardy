"use client";

import { useEffect, useState } from "react";
import { useGame } from "@/lib/store";
import StartScreen from "./StartScreen";
import SetupFlow from "./SetupFlow";
import GameScreen from "./game/GameScreen";
import VictoryScreen from "./VictoryScreen";
import RehydratePrompt from "./RehydratePrompt";

/**
 * Zentrale Steuerung der App:
 *  - zeigt je nach Spielphase den passenden Bildschirm
 *  - fragt nach einem Reload, ob ein gespeichertes Spiel fortgesetzt werden soll
 *  - lässt den Timer im Spiel jede Sekunde ticken
 *
 * Der "mounted"-Trick verhindert Hydration-Fehler: Server und erster
 * Client-Render zeigen denselben Ladezustand, erst danach wird der aus dem
 * localStorage geladene Zustand angezeigt.
 */
export default function GameShell() {
  const [mounted, setMounted] = useState(false);
  const [askResume, setAskResume] = useState(false);

  const phase = useGame((s) => s.phase);
  const resetGame = useGame((s) => s.resetGame);

  // Nach dem ersten Client-Render: gibt es ein gespeichertes Spiel?
  useEffect(() => {
    setMounted(true);
    if (useGame.getState().phase !== "start") {
      setAskResume(true);
    }
  }, []);

  // Timer-Herzschlag: 1×/Sekunde tick() – nur im Spiel und nicht,
  // während der Fortsetzen-Dialog offen ist.
  useEffect(() => {
    if (!mounted || askResume || phase !== "playing") return;
    const id = setInterval(() => useGame.getState().tick(), 1000);
    return () => clearInterval(id);
  }, [mounted, askResume, phase]);

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-3 text-brand-textMuted">
          <span className="h-4 w-4 animate-ping rounded-full bg-brand-purple" />
          Lädt …
        </div>
      </div>
    );
  }

  return (
    <>
      {phase === "start" && <StartScreen />}
      {phase === "setup" && <SetupFlow />}
      {phase === "playing" && <GameScreen />}
      {phase === "victory" && <VictoryScreen />}

      {askResume && (
        <RehydratePrompt
          onResume={() => setAskResume(false)}
          onNew={() => {
            resetGame();
            setAskResume(false);
          }}
        />
      )}
    </>
  );
}
