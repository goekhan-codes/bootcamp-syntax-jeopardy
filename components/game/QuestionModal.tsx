"use client";

import { useEffect, useRef, useState } from "react";
import { useGame } from "@/lib/store";
import { QUESTIONS, MODULES } from "@/data/questions";
import { playCorrect, playWrong, playDaily, playTimeUp } from "@/lib/sounds";
import { burstCorrect } from "@/lib/confetti";
import type { Team } from "@/lib/types";

/**
 * Reine Bedenkzeit in Sekunden. Läuft herunter, hat aber KEINE Folge außer
 * einem "X"-Ton bei 0. Geantwortet werden darf jederzeit – auch vorher.
 */
const THINK_SECONDS = 10;
/** Wie lange das "Daily Double"-Intro angezeigt wird (ms). */
const DAILY_SPLASH_MS = 1900;

const LETTERS = ["A", "B", "C", "D"];

type Stage = "daily" | "reading" | "revealed";

/**
 * Sub-Zustand der Multiple-Choice-Runde:
 *  - "answering": das aktive Team wählt eine Option
 *  - "steal":     das aktive Team lag falsch → das andere Team darf klauen
 *  - "done":      aufgelöst, nur noch "Weiter"
 */
type McPhase = "answering" | "steal" | "done";

/**
 * Das große Frage-Modal.
 *
 * Multiple-Choice: Das antwortende Team klickt JEDERZEIT eine der vier
 * Optionen an (unabhängig von der Bedenkzeit). Richtig → grün. Falsch → rot,
 * und das gegnerische Team darf aus den restlichen Optionen einmal "klauen".
 *
 * Offene Fragen: unverändert – der Quizmaster deckt auf und bewertet mit
 * "Richtig" / "Falsch".
 */
export default function QuestionModal() {
  const activeId = useGame((s) => s.activeQuestionId);
  const dailyDoubles = useGame((s) => s.dailyDoubles);
  const currentId = useGame((s) => s.currentTeam);
  const currentTeam = useGame((s) => s.teams[s.currentTeam]);
  const otherTeam = useGame((s) => s.teams[s.currentTeam === "A" ? "B" : "A"]);
  const muted = useGame((s) => s.muted);
  const answer = useGame((s) => s.answer);
  const closeQuestion = useGame((s) => s.closeQuestion);

  const question = activeId ? QUESTIONS.find((q) => q.id === activeId) : undefined;
  const isDouble = activeId ? dailyDoubles.includes(activeId) : false;
  const otherId = currentId === "A" ? "B" : "A";

  const [stage, setStage] = useState<Stage>("reading");
  const [count, setCount] = useState(THINK_SECONDS);
  // Merkt sich, ob der "X"-Ton für diese Frage schon erklungen ist.
  const timeUpPlayed = useRef(false);

  // ── Multiple-Choice-Zustand ────────────────────────────────────
  const [mcPhase, setMcPhase] = useState<McPhase>("answering");
  // Von welchem Team gewählte Option (Index) – null = noch nicht gewählt.
  const [firstPick, setFirstPick] = useState<number | null>(null);
  const [stealPick, setStealPick] = useState<number | null>(null);

  // Beim Öffnen einer NEUEN Frage: alles zurücksetzen (bewusst nur bei activeId).
  useEffect(() => {
    if (!activeId) return;
    if (isDouble) {
      setStage("daily");
      if (!muted) playDaily();
    } else {
      setStage("reading");
    }
    setCount(THINK_SECONDS);
    timeUpPlayed.current = false;
    setMcPhase("answering");
    setFirstPick(null);
    setStealPick(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  // Daily-Double-Intro nach kurzer Zeit ausblenden.
  useEffect(() => {
    if (stage !== "daily") return;
    const t = setTimeout(() => setStage("reading"), DAILY_SPLASH_MS);
    return () => clearTimeout(t);
  }, [stage]);

  // Bedenkzeit läuft nur herunter – es wird NICHT automatisch aufgelöst.
  useEffect(() => {
    if (stage !== "reading" || count <= 0) return;
    const t = setTimeout(() => setCount((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [stage, count]);

  // Erreicht der Counter 0, ertönt genau einmal der "X"-Ton (sonst keine Folge).
  useEffect(() => {
    if (stage === "reading" && count === 0 && !timeUpPlayed.current) {
      timeUpPlayed.current = true;
      if (!muted) playTimeUp();
    }
  }, [stage, count, muted]);

  // Tastatur-Shortcuts für den Quizmaster (nur für offene Fragen relevant).
  useEffect(() => {
    if (!activeId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeQuestion();
        return;
      }
      // Shortcuts nur für den Auflöse-Ablauf offener Fragen.
      if (!question || question.type !== "open") return;
      if (stage === "reading" && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        setStage("revealed");
      } else if (stage === "revealed") {
        if (["r", "R", "ArrowRight", "Enter"].includes(e.key)) {
          e.preventDefault();
          grade(true);
        } else if (["f", "F", "ArrowLeft", "Backspace"].includes(e.key)) {
          e.preventDefault();
          grade(false);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, stage, question]);

  if (!activeId || !question) return null;

  const gameModule = MODULES[question.moduleId];
  const points = question.points * (isDouble ? 2 : 1);
  const isMc = question.type === "mc" && !!question.options;

  // Bewertung offener Fragen durch den Quizmaster → Ton, ggf. Konfetti.
  function grade(correct: boolean) {
    if (!muted) (correct ? playCorrect : playWrong)();
    if (correct) burstCorrect(currentTeam.color);
    answer(correct);
  }

  // Buchung einer richtigen Antwort für ein bestimmtes Team (Feedback + Store).
  function bookCorrect(team: Team) {
    if (!muted) playCorrect();
    burstCorrect(team.color);
    setMcPhase("done");
  }

  // Klick auf eine MC-Option durch das AKTIVE Team.
  function pickFirst(index: number) {
    if (mcPhase !== "answering") return;
    setFirstPick(index);
    if (index === question!.correctIndex) {
      bookCorrect(currentTeam); // richtig → grün, Punkte fürs aktive Team
    } else {
      // falsch → rot, gegnerisches Team darf klauen
      if (!muted) playWrong();
      setMcPhase("steal");
    }
  }

  // Klick auf eine MC-Option durch das KLAUENDE (gegnerische) Team.
  function pickSteal(index: number) {
    if (mcPhase !== "steal" || index === firstPick) return;
    setStealPick(index);
    if (index === question!.correctIndex) {
      bookCorrect(otherTeam); // geklaut → grün, Punkte fürs andere Team
    } else {
      if (!muted) playWrong(); // auch daneben → niemand punktet
      setMcPhase("done");
    }
  }

  // "Weiter": Ergebnis in den Store schreiben und Frage schließen.
  function finishMc() {
    const stolen = stealPick !== null && stealPick === question!.correctIndex;
    const solvedByCurrent = firstPick === question!.correctIndex;
    if (stolen) {
      answer(true, otherId); // Punkte fürs klauende Team
    } else {
      answer(solvedByCurrent); // richtig fürs aktive Team ODER niemand
    }
  }

  // Das Team, das gerade an der Reihe ist zu antworten (fürs Kopf-Label).
  const answeringTeam = mcPhase === "steal" ? otherTeam : currentTeam;
  const correctIndex = question.correctIndex;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-brand-primary/70 p-3 backdrop-blur-md sm:p-6">
      <div className="relative w-full max-w-4xl animate-bounce-in overflow-hidden rounded-3xl bg-white shadow-deep">
        {/* Farbiger Kopfbalken */}
        <div className="flex items-center justify-between gap-3 bg-brand-primary px-5 py-3 text-white sm:px-7 sm:py-4">
          <div className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl">{gameModule.icon}</span>
            <span className="font-bold sm:text-lg">{gameModule.title}</span>
          </div>
          <div
            className={`rounded-full px-4 py-1.5 font-display text-lg font-bold sm:text-xl ${
              isDouble ? "bg-brand-accent text-brand-primary" : "bg-white/15 text-brand-accent"
            }`}
          >
            {isDouble ? `⭐ 2× = ${points}` : `${points}`}
          </div>
        </div>

        {/* Wer antwortet gerade? (beim Klauen: das gegnerische Team) */}
        <div className="flex items-center justify-center gap-2 border-b border-brand-bg py-2 text-sm">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              answeringTeam.color === "red" ? "bg-team-red" : "bg-team-blue"
            }`}
          />
          <span className="font-semibold text-brand-textMuted">
            {mcPhase === "steal"
              ? `${answeringTeam.name} darf klauen`
              : `${answeringTeam.name} antwortet`}
          </span>
        </div>

        {/* Frage-Inhalt */}
        <div className="px-5 py-6 sm:px-10 sm:py-8">
          <p className="whitespace-pre-line text-center font-display text-2xl font-bold leading-snug text-brand-primary text-balance sm:text-3xl">
            {question.prompt}
          </p>

          {/* Multiple-Choice-Optionen – jederzeit anklickbar */}
          {isMc && question.options && (
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {question.options.map((opt, i) => {
                const isCorrect = i === correctIndex;
                const pickedWrongFirst = firstPick === i && !isCorrect;
                const pickedWrongSteal = stealPick === i && !isCorrect;
                // Die richtige Option wird grün, sobald sie gewählt wurde ODER
                // die Runde vorbei ist (damit am Ende alle die Lösung sehen).
                const showCorrect =
                  isCorrect &&
                  (firstPick === i || stealPick === i || mcPhase === "done");
                const isWrongLocked = pickedWrongFirst || pickedWrongSteal;

                // Wer darf diese Option (noch) klicken?
                const clickable =
                  (mcPhase === "answering" && firstPick === null) ||
                  (mcPhase === "steal" && i !== firstPick);

                // Farbgebung: grün (richtig) · rot (falsch gewählt) · neutral.
                let look =
                  "border-brand-bg bg-brand-bg/40 text-brand-primary";
                if (showCorrect) {
                  look = "border-brand-green bg-brand-green/10 text-brand-primary";
                } else if (isWrongLocked) {
                  look = "border-team-red bg-team-red/10 text-brand-primary";
                } else if (mcPhase !== "answering") {
                  // Runde läuft weiter, diese Option ist nicht (mehr) im Spiel.
                  look = "border-brand-bg bg-brand-bg/40 opacity-50";
                }

                return (
                  <button
                    key={i}
                    type="button"
                    disabled={!clickable}
                    onClick={() =>
                      mcPhase === "answering" ? pickFirst(i) : pickSteal(i)
                    }
                    className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition ${look} ${
                      clickable
                        ? "cursor-pointer hover:border-brand-purple hover:shadow-card active:scale-[0.98]"
                        : "cursor-default"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-bold ${
                        showCorrect
                          ? "bg-brand-green text-white"
                          : isWrongLocked
                          ? "bg-team-red text-white"
                          : "bg-white text-brand-textMuted"
                      }`}
                    >
                      {LETTERS[i]}
                    </span>
                    <span className="font-medium">{opt}</span>
                    {showCorrect && (
                      <span className="ml-auto text-xl text-brand-green">✓</span>
                    )}
                    {isWrongLocked && (
                      <span className="ml-auto text-xl text-team-red">✗</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Offene Frage: Lösung erst beim Auflösen */}
          {question.type === "open" && stage === "revealed" && (
            <div className="mt-6 rounded-xl border-2 border-brand-green bg-brand-green/10 px-5 py-4 text-center">
              <p className="text-sm font-semibold uppercase tracking-wide text-brand-green">
                Lösung
              </p>
              <p className="mt-1 text-xl font-bold text-brand-primary">
                {question.answer}
              </p>
            </div>
          )}

          {/* Kurze Erklärung nach dem Auflösen */}
          {((question.type === "open" && stage === "revealed") ||
            (isMc && mcPhase === "done")) &&
            question.note && (
              <p className="mx-auto mt-4 max-w-2xl text-center text-sm text-brand-textMuted">
                💡 {question.note}
              </p>
            )}

          {/* Steuerbereich unten */}
          <div className="mt-7">
            {isMc ? renderMcControls() : renderOpenControls()}
          </div>
        </div>

        {/* Daily-Double-Intro als Overlay */}
        {stage === "daily" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-brand-primary text-center">
            <div className="animate-bounce-in text-6xl sm:text-7xl">⭐</div>
            <h2 className="animate-pop font-display text-4xl font-bold text-brand-accent sm:text-6xl">
              DAILY DOUBLE!
            </h2>
            <p className="text-lg font-semibold text-white sm:text-2xl">
              Doppelte Punkte für {currentTeam.name}!
            </p>
          </div>
        )}
      </div>
    </div>
  );

  // ── Steuerbereiche als kleine Helfer (schließen über den Scope) ──────────

  /** Unterer Bereich für Multiple-Choice: Hinweis/Banner + "Weiter". */
  function renderMcControls() {
    // Ergebnis-Zeile für die abgeschlossene Runde.
    const stolen = stealPick !== null && stealPick === correctIndex;
    const solvedByCurrent = firstPick === correctIndex;

    if (mcPhase === "answering") {
      return (
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-3 text-brand-textMuted">
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-full ${
                count === 0
                  ? "bg-team-red/15 ring-2 ring-team-red"
                  : "bg-brand-surface"
              }`}
            >
              <span
                className={`font-display text-3xl font-bold ${
                  count === 0
                    ? "text-team-red"
                    : "animate-count-pulse text-brand-primary"
                }`}
              >
                {count}
              </span>
            </div>
            <span className="text-sm">
              {count === 0
                ? "Zeit abgelaufen – trotzdem antworten"
                : "Bedenkzeit läuft … (jederzeit antworten per Klick)"}
            </span>
          </div>
          <p className="text-xs text-brand-border">
            {currentTeam.name}: klickt die Antwort an · <b>Esc</b> = schließen
          </p>
        </div>
      );
    }

    if (mcPhase === "steal") {
      return (
        <div className="flex flex-col items-center gap-2 text-center">
          <div
            className={`rounded-full px-5 py-2 text-lg font-bold text-white ${
              otherTeam.color === "red" ? "bg-team-red" : "bg-team-blue"
            }`}
          >
            🕵️ {otherTeam.name} darf klauen!
          </div>
          <p className="text-sm text-brand-textMuted">
            Wählt eine der übrigen Optionen – richtig bringt {points} Punkte.
          </p>
        </div>
      );
    }

    // mcPhase === "done"
    return (
      <div className="flex flex-col items-center gap-3">
        {stolen ? (
          <p className="font-display text-xl font-bold text-brand-green">
            🕵️ Geklaut! +{points} für {otherTeam.name}
          </p>
        ) : solvedByCurrent ? (
          <p className="font-display text-xl font-bold text-brand-green">
            ✓ Richtig! +{points} für {currentTeam.name}
          </p>
        ) : (
          <p className="font-display text-xl font-bold text-team-red">
            ✗ Niemand punktet
          </p>
        )}
        <button
          onClick={finishMc}
          className="rounded-xl bg-brand-primary px-8 py-2.5 font-bold text-white shadow-card transition hover:brightness-110 active:scale-95"
        >
          Weiter →
        </button>
      </div>
    );
  }

  /** Unterer Bereich für offene Fragen: unveränderter Quizmaster-Ablauf. */
  function renderOpenControls() {
    if (stage === "reading") {
      return (
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-3 text-brand-textMuted">
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-full ${
                count === 0
                  ? "bg-team-red/15 ring-2 ring-team-red"
                  : "bg-brand-surface"
              }`}
            >
              <span
                className={`font-display text-3xl font-bold ${
                  count === 0
                    ? "text-team-red"
                    : "animate-count-pulse text-brand-primary"
                }`}
              >
                {count}
              </span>
            </div>
            <span className="text-sm">
              {count === 0
                ? "Zeit abgelaufen – auflösen, wenn ihr bereit seid"
                : "Bedenkzeit läuft … (auflösen jederzeit per Klick)"}
            </span>
          </div>
          <button
            onClick={() => setStage("revealed")}
            className="rounded-xl bg-brand-primary px-6 py-2.5 font-bold text-white shadow-card transition hover:brightness-110"
          >
            Lösung anzeigen 👀
          </button>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center gap-3">
        <div className="flex w-full max-w-md gap-3">
          <button
            onClick={() => grade(false)}
            className="flex-1 rounded-xl bg-team-red px-4 py-4 text-xl font-bold text-white shadow-card transition hover:brightness-110 active:scale-95"
          >
            ✗ Falsch
          </button>
          <button
            onClick={() => grade(true)}
            className="flex-1 rounded-xl bg-brand-green px-4 py-4 text-xl font-bold text-white shadow-card transition hover:brightness-110 active:scale-95"
          >
            ✓ Richtig
          </button>
        </div>
        <p className="text-xs text-brand-border">
          Tastatur: <b>R</b> / → = richtig · <b>F</b> / ← = falsch · <b>Esc</b> = schließen
        </p>
      </div>
    );
  }
}
