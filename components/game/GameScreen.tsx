"use client";

import GameHeader from "./GameHeader";
import GameBoard from "./GameBoard";
import QuestionModal from "./QuestionModal";

/** Setzt den Spiel-Bildschirm zusammen: Header (Punkte/Timer) + Brett + Frage-Modal. */
export default function GameScreen() {
  return (
    <main className="min-h-screen pb-8">
      <GameHeader />
      <GameBoard />
      <QuestionModal />
    </main>
  );
}
