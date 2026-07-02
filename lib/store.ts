import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Phase, Team, Winner } from "./types";
import { QUESTIONS, WIN_SCORE } from "@/data/questions";

/**
 * ────────────────────────────────────────────────────────────────
 *  GLOBALER SPIELZUSTAND (Zustand-Store)
 * ────────────────────────────────────────────────────────────────
 *  Der komplette Spielstand liegt hier. Über die `persist`-Middleware
 *  wird alles automatisch in den localStorage geschrieben – dadurch
 *  überlebt das Spiel einen Reload ("Spiel fortsetzen?").
 *
 *  Das UI liest nur Werte und ruft Aktionen auf – so bleibt die Logik
 *  sauber vom Aussehen getrennt.
 * ────────────────────────────────────────────────────────────────
 */

/** Wie viele Felder sollen zufällig zu "Daily Doubles" werden? (1 oder 2) */
function pickDailyDoubleCount(): number {
  return Math.random() < 0.5 ? 1 : 2;
}

/** Erzeugt ein frisches Team-Objekt. */
function makeTeam(id: "A" | "B", name: string, color: "red" | "blue"): Team {
  return { id, name, color, members: [], score: 0, memberIndex: 0 };
}

/** Kleine ID-Hilfe für neue Mitglieder. */
function uid(): string {
  return Math.random().toString(36).slice(2, 9);
}

/** Der Ausgangszustand – wird auch beim "Neues Spiel" wiederhergestellt. */
function initialGameData() {
  return {
    phase: "start" as Phase,
    setupStep: 0, // 0=Teams, 1=Mitglieder, 2=Zeit, 3=Zusammenfassung
    teams: {
      A: makeTeam("A", "Team Rot", "red"),
      B: makeTeam("B", "Team Blau", "blue"),
    } as Record<"A" | "B", Team>,
    currentTeam: "A" as "A" | "B",
    timeLimitMin: 30,
    timeRemaining: 30 * 60, // Sekunden
    timerRunning: false,
    answered: [] as string[], // IDs bereits gespielter Fragen
    dailyDoubles: [] as string[], // IDs der Überraschungsfelder
    winner: null as Winner,
    // Nicht persistiert (siehe partialize weiter unten):
    activeQuestionId: null as string | null,
  };
}

interface GameStore extends ReturnType<typeof initialGameData> {
  muted: boolean;

  // ── Setup / Navigation ─────────────────────────────
  goToSetup: () => void;
  setSetupStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;

  setTeamName: (teamId: "A" | "B", name: string) => void;
  addMember: (teamId: "A" | "B") => void;
  updateMember: (teamId: "A" | "B", memberId: string, name: string) => void;
  removeMember: (teamId: "A" | "B", memberId: string) => void;
  skipMembers: () => void;

  setTimeLimit: (minutes: number) => void;

  // ── Spielablauf ────────────────────────────────────
  beginGame: () => void;
  openQuestion: (questionId: string) => void;
  closeQuestion: () => void;
  /**
   * Schließt eine Frage ab und bucht ggf. Punkte.
   * @param correct  Wurde (von `scorer`) richtig geantwortet?
   * @param scorer   Welches Team bekommt bei "richtig" die Punkte?
   *                 Ohne Angabe das aktuell antwortende Team – beim
   *                 "Klauen" wird hier das gegnerische Team übergeben.
   */
  answer: (correct: boolean, scorer?: "A" | "B") => void;
  tick: () => void;
  declareWinnerByTime: () => void;
  resolveTie: (teamId: "A" | "B") => void;

  // ── Sonstiges ──────────────────────────────────────
  toggleMute: () => void;
  resetGame: () => void;
}

export const useGame = create<GameStore>()(
  persist(
    (set, get) => ({
      ...initialGameData(),
      muted: false,

      // ─────────────────────────── Setup ───────────────────────────
      goToSetup: () => set({ phase: "setup", setupStep: 0 }),

      setSetupStep: (step) => set({ setupStep: step }),
      nextStep: () => set((s) => ({ setupStep: Math.min(s.setupStep + 1, 3) })),
      prevStep: () => set((s) => ({ setupStep: Math.max(s.setupStep - 1, 0) })),

      setTeamName: (teamId, name) =>
        set((s) => ({
          teams: { ...s.teams, [teamId]: { ...s.teams[teamId], name } },
        })),

      addMember: (teamId) =>
        set((s) => {
          const team = s.teams[teamId];
          const members = [...team.members, { id: uid(), name: "" }];
          return { teams: { ...s.teams, [teamId]: { ...team, members } } };
        }),

      updateMember: (teamId, memberId, name) =>
        set((s) => {
          const team = s.teams[teamId];
          const members = team.members.map((m) =>
            m.id === memberId ? { ...m, name } : m
          );
          return { teams: { ...s.teams, [teamId]: { ...team, members } } };
        }),

      removeMember: (teamId, memberId) =>
        set((s) => {
          const team = s.teams[teamId];
          const members = team.members.filter((m) => m.id !== memberId);
          return { teams: { ...s.teams, [teamId]: { ...team, members } } };
        }),

      // "Überspringen": Mitglieder verwerfen und weiter – Teams spielen als Ganzes.
      skipMembers: () =>
        set((s) => ({
          setupStep: 2,
          teams: {
            A: { ...s.teams.A, members: [] },
            B: { ...s.teams.B, members: [] },
          },
        })),

      setTimeLimit: (minutes) => {
        const m = Math.max(1, Math.round(minutes || 0));
        set({ timeLimitMin: m, timeRemaining: m * 60 });
      },

      // ─────────────────────────── Spielstart ───────────────────────────
      beginGame: () =>
        set((s) => {
          // Team-Namen aufräumen und leere Mitglieder herausfiltern
          const clean = (t: Team, fallback: string): Team => ({
            ...t,
            name: t.name.trim() || fallback,
            members: t.members
              .map((m) => ({ ...m, name: m.name.trim() }))
              .filter((m) => m.name.length > 0),
            score: 0,
            memberIndex: 0,
          });

          // 1–2 zufällige Felder als "Daily Double" markieren
          const count = pickDailyDoubleCount();
          const pool = [...QUESTIONS];
          const doubles: string[] = [];
          for (let i = 0; i < count && pool.length > 0; i++) {
            const idx = Math.floor(Math.random() * pool.length);
            doubles.push(pool.splice(idx, 1)[0].id);
          }

          return {
            phase: "playing",
            teams: {
              A: clean(s.teams.A, "Team Rot"),
              B: clean(s.teams.B, "Team Blau"),
            },
            currentTeam: "A",
            timeRemaining: s.timeLimitMin * 60,
            timerRunning: true,
            answered: [],
            dailyDoubles: doubles,
            winner: null,
            activeQuestionId: null,
          };
        }),

      openQuestion: (questionId) => set({ activeQuestionId: questionId }),

      closeQuestion: () => set({ activeQuestionId: null }),

      // Bewertung: correct = "Richtig", false = "Falsch".
      // `scorer` bekommt die Punkte (Standard = aktuelles Team; beim
      // Klauen das gegnerische Team). Der Zug rotiert immer vom Team,
      // das ursprünglich dran war.
      answer: (correct, scorer) =>
        set((s) => {
          const qId = s.activeQuestionId;
          if (!qId) return {};
          const question = QUESTIONS.find((q) => q.id === qId);
          if (!question) return {};

          const isDouble = s.dailyDoubles.includes(qId);
          const gained = correct ? question.points * (isDouble ? 2 : 1) : 0;

          // Wer punktet? Beim Klauen das andere Team, sonst das aktive.
          const cur = s.currentTeam;
          const scoringTeamId = scorer ?? cur;
          const scoringTeam = s.teams[scoringTeamId];
          const newScore = scoringTeam.score + gained;

          const teams = {
            ...s.teams,
            [scoringTeamId]: { ...scoringTeam, score: newScore },
          };

          const answered = [...s.answered, qId];

          // Sofort-Sieg bei 7000 Punkten?
          if (newScore >= WIN_SCORE) {
            return {
              teams,
              answered,
              activeQuestionId: null,
              timerRunning: false,
              winner: scoringTeamId,
              phase: "victory" as Phase,
            };
          }

          // Sonst: Zug rotieren – erst Mitglied des aktuellen Teams weiterdrehen,
          // dann zum anderen Team wechseln.
          const curTeam = s.teams[cur];
          const rotatedCurrent =
            curTeam.members.length > 0
              ? {
                  ...teams[cur],
                  memberIndex:
                    (curTeam.memberIndex + 1) % curTeam.members.length,
                }
              : teams[cur];

          const next: "A" | "B" = cur === "A" ? "B" : "A";

          return {
            teams: { ...teams, [cur]: rotatedCurrent },
            answered,
            activeQuestionId: null,
            currentTeam: next,
          };
        }),

      // Wird jede Sekunde vom Timer aufgerufen.
      tick: () =>
        set((s) => {
          if (!s.timerRunning || s.phase !== "playing") return {};
          if (s.timeRemaining <= 1) {
            return { timeRemaining: 0, timerRunning: false };
          }
          return { timeRemaining: s.timeRemaining - 1 };
        }),

      // Zeit ist um → Quizmaster erklärt den Gewinner (nach Punktestand).
      declareWinnerByTime: () =>
        set((s) => {
          const a = s.teams.A.score;
          const b = s.teams.B.score;
          const winner: Winner = a > b ? "A" : b > a ? "B" : "tie";
          return { phase: "victory" as Phase, winner, timerRunning: false };
        }),

      // Stichfrage bei Gleichstand aufgelöst.
      resolveTie: (teamId) => set({ winner: teamId }),

      // ─────────────────────────── Sonstiges ───────────────────────────
      toggleMute: () => set((s) => ({ muted: !s.muted })),

      resetGame: () =>
        set((s) => ({ ...initialGameData(), muted: s.muted })),
    }),
    {
      name: "bootcamp-jeopardy-v1",
      version: 1,
      // Auf dem Server (SSR) gibt es kein localStorage → sichere Attrappe.
      storage: createJSONStorage(() => {
        if (typeof window === "undefined") {
          return {
            getItem: () => null,
            setItem: () => {},
            removeItem: () => {},
          };
        }
        return window.localStorage;
      }),
      // Das offene Frage-Modal wird bewusst NICHT gespeichert,
      // damit nach einem Reload kein Modal über dem Fortsetzen-Dialog liegt.
      partialize: (s) => ({
        phase: s.phase,
        setupStep: s.setupStep,
        teams: s.teams,
        currentTeam: s.currentTeam,
        timeLimitMin: s.timeLimitMin,
        timeRemaining: s.timeRemaining,
        timerRunning: s.timerRunning,
        answered: s.answered,
        dailyDoubles: s.dailyDoubles,
        winner: s.winner,
        muted: s.muted,
      }),
    }
  )
);
