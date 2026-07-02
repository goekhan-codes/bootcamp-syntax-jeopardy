"use client";

import { useEffect, useMemo, useState } from "react";
import { useGame } from "@/lib/store";
import { QUESTIONS, WIN_SCORE } from "@/data/questions";
import Avatar from "@/components/Avatar";
import { startFireworks } from "@/lib/confetti";
import { playWin } from "@/lib/sounds";
import type { Team } from "@/lib/types";

/**
 * Der Sieg-Screen: feiert das Gewinner-Team mit tanzenden Avataren & Feuerwerk.
 * Bei Gleichstand ("tie") gibt es zuerst eine Stichfrage.
 */
export default function VictoryScreen() {
  const winner = useGame((s) => s.winner);
  const teams = useGame((s) => s.teams);
  const answered = useGame((s) => s.answered);
  const muted = useGame((s) => s.muted);
  const resetGame = useGame((s) => s.resetGame);
  const resolveTie = useGame((s) => s.resolveTie);

  const isTie = winner === "tie";

  // Feuerwerk + Fanfare, sobald ein echtes Gewinner-Team feststeht.
  useEffect(() => {
    if (winner === "A" || winner === "B") {
      if (!muted) playWin();
      const stop = startFireworks(6500);
      return stop;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [winner]);

  if (isTie) {
    return <TieBreak teams={teams} answered={answered} onResolve={resolveTie} />;
  }

  const winTeam = winner ? teams[winner] : null;
  if (!winTeam) return null;

  const loseTeam = winner === "A" ? teams.B : teams.A;
  const reachedGoal = winTeam.score >= WIN_SCORE;
  const isRed = winTeam.color === "red";

  // Avatare: pro Mitglied einer, oder Ersatz-Avatare falls ohne Mitglieder gespielt wurde.
  const avatarNames =
    winTeam.members.length > 0
      ? winTeam.members.map((m) => m.name)
      : [winTeam.name, winTeam.name + " ⭐", winTeam.name + " 🎉"];

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-12 text-center">
      <div className="animate-bounce-in text-7xl sm:text-8xl">🏆</div>

      <p className="mt-4 text-lg font-semibold uppercase tracking-[0.2em] text-brand-textMuted">
        {reachedGoal ? "7.000 Punkte geknackt!" : "Zeit abgelaufen – vorne liegt:"}
      </p>

      <h1
        className={`mt-2 font-display text-6xl font-bold text-balance sm:text-8xl ${
          isRed ? "text-team-red" : "text-team-blue"
        }`}
      >
        {winTeam.name} gewinnt!
      </h1>

      {/* Tanzende Avatare */}
      <div className="mt-8 flex flex-wrap items-end justify-center gap-4">
        {avatarNames.map((name, i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <Avatar name={name} color={winTeam.color} size={84} animated delay={i * 0.15} />
            {winTeam.members.length > 0 && (
              <span className="max-w-[110px] truncate font-bold text-brand-primary">
                {name}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Endstand */}
      <div className="mt-10 flex items-center gap-4 rounded-2xl bg-white/80 px-6 py-4 shadow-card">
        <span className={`font-display text-3xl font-bold ${isRed ? "text-team-red" : "text-team-blue"}`}>
          {winTeam.score.toLocaleString("de-DE")}
        </span>
        <span className="text-brand-border">:</span>
        <span className="font-display text-3xl font-bold text-brand-textMuted">
          {loseTeam.score.toLocaleString("de-DE")}
        </span>
      </div>

      <p className="mt-6 max-w-xl text-brand-textMuted text-balance">
        Herzlichen Glückwunsch – und Respekt an <b>{loseTeam.name}</b> fürs Mitfiebern!
        Ein Jahr Bootcamp am Syntax Institut hat sich gelohnt. 🎓
      </p>

      <button
        onClick={resetGame}
        className="mt-8 rounded-2xl bg-brand-primary px-8 py-4 text-lg font-bold text-white shadow-deep transition hover:-translate-y-0.5 hover:brightness-110"
      >
        ✨ Neues Spiel starten
      </button>
    </main>
  );
}

/* ─────────────────────────── Stichfrage bei Gleichstand ─────────────────────────── */
function TieBreak({
  teams,
  answered,
  onResolve,
}: {
  teams: Record<"A" | "B", Team>;
  answered: string[];
  onResolve: (teamId: "A" | "B") => void;
}) {
  const [revealed, setRevealed] = useState(false);

  // Einmalig eine möglichst ungespielte Frage auswählen.
  const question = useMemo(() => {
    const open = QUESTIONS.filter((q) => !answered.includes(q.id));
    const pool = open.length > 0 ? open : QUESTIONS;
    return pool[Math.floor(Math.random() * pool.length)];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-12 text-center">
      <div className="animate-bounce-in text-6xl">🤝</div>
      <h1 className="mt-3 font-display text-5xl font-bold text-brand-primary">
        Unentschieden!
      </h1>
      <p className="mt-2 text-brand-textMuted">
        {teams.A.score.toLocaleString("de-DE")} : {teams.B.score.toLocaleString("de-DE")} —
        das entscheidet die <b>Stichfrage</b>.
      </p>

      <div className="mt-8 w-full max-w-2xl panel p-7">
        <p className="whitespace-pre-line font-display text-2xl font-bold text-brand-primary">
          {question.prompt}
        </p>

        {question.type === "mc" && question.options && (
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {question.options.map((opt, i) => {
              const correct = i === question.correctIndex;
              return (
                <div
                  key={i}
                  className={`rounded-xl border-2 px-4 py-2.5 text-left font-medium transition ${
                    revealed && correct
                      ? "border-brand-green bg-brand-green/10 text-brand-primary"
                      : revealed
                      ? "border-brand-bg bg-brand-bg/40 text-brand-textMuted opacity-60"
                      : "border-brand-bg bg-brand-bg/40 text-brand-primary"
                  }`}
                >
                  {opt} {revealed && correct && "✓"}
                </div>
              );
            })}
          </div>
        )}

        {revealed && question.type === "open" && (
          <p className="mt-4 rounded-xl border-2 border-brand-green bg-brand-green/10 px-4 py-3 text-lg font-bold text-brand-primary">
            {question.answer}
          </p>
        )}

        {!revealed ? (
          <button
            onClick={() => setRevealed(true)}
            className="mt-6 rounded-xl bg-brand-primary px-6 py-3 font-bold text-white shadow-card transition hover:brightness-110"
          >
            Lösung zeigen
          </button>
        ) : (
          <div className="mt-6">
            <p className="mb-3 text-sm font-semibold text-brand-textMuted">
              Wer hatte zuerst richtig? Team auswählen:
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => onResolve("A")}
                className="flex-1 rounded-xl bg-team-red px-4 py-3 font-bold text-white shadow-card transition hover:brightness-110"
              >
                🔴 {teams.A.name}
              </button>
              <button
                onClick={() => onResolve("B")}
                className="flex-1 rounded-xl bg-team-blue px-4 py-3 font-bold text-white shadow-card transition hover:brightness-110"
              >
                🔵 {teams.B.name}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
