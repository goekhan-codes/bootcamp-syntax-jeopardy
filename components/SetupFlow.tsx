"use client";

import { useGame } from "@/lib/store";
import { WIN_SCORE } from "@/data/questions";
import type { Team } from "@/lib/types";

const STEP_LABELS = ["Teams", "Mitglieder", "Zeit", "Start"];
const TIME_CHIPS = [20, 30, 40, 50, 60];

/** Mehrstufiger Einrichtungs-Assistent vor dem Spiel. */
export default function SetupFlow() {
  const step = useGame((s) => s.setupStep);
  const nextStep = useGame((s) => s.nextStep);
  const prevStep = useGame((s) => s.prevStep);
  const skipMembers = useGame((s) => s.skipMembers);
  const beginGame = useGame((s) => s.beginGame);

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col px-5 py-8">
      {/* Fortschritts-Anzeige */}
      <Stepper current={step} />

      <div key={step} className="mt-8 flex-1 animate-slide-up">
        {step === 0 && <StepTeams />}
        {step === 1 && <StepMembers />}
        {step === 2 && <StepTime />}
        {step === 3 && <StepSummary />}
      </div>

      {/* Navigationsleiste */}
      <div className="mt-8 flex items-center justify-between gap-3">
        <button
          onClick={prevStep}
          disabled={step === 0}
          className="rounded-xl px-5 py-3 font-semibold text-brand-textMuted transition enabled:hover:bg-white/70 disabled:opacity-0"
        >
          ← Zurück
        </button>

        <div className="flex gap-3">
          {step === 1 && (
            <button
              onClick={skipMembers}
              className="rounded-xl border-2 border-brand-border/40 bg-white px-6 py-3 font-semibold text-brand-textMuted transition hover:bg-brand-bg"
            >
              Überspringen
            </button>
          )}
          {step < 3 ? (
            <button
              onClick={nextStep}
              className="rounded-xl bg-brand-primary px-8 py-3 font-bold text-white shadow-card transition hover:brightness-110"
            >
              Weiter →
            </button>
          ) : (
            <button
              onClick={beginGame}
              className="rounded-xl bg-brand-green px-8 py-3 text-lg font-bold text-white shadow-card transition hover:brightness-110"
            >
              Los geht&rsquo;s! 🚀
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

/* ─────────────────────────── Fortschritts-Balken ─────────────────────────── */
function Stepper({ current }: { current: number }) {
  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4">
      {STEP_LABELS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={label} className="flex items-center gap-2 sm:gap-4">
            <div className="flex flex-col items-center gap-1">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition ${
                  active
                    ? "bg-brand-primary text-white shadow-card"
                    : done
                    ? "bg-brand-green text-white"
                    : "bg-white/70 text-brand-border"
                }`}
              >
                {done ? "✓" : i + 1}
              </div>
              <span
                className={`text-xs font-semibold ${
                  active ? "text-brand-primary" : "text-brand-border"
                }`}
              >
                {label}
              </span>
            </div>
            {i < STEP_LABELS.length - 1 && (
              <div
                className={`h-0.5 w-8 rounded-full sm:w-14 ${
                  done ? "bg-brand-green" : "bg-white/70"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─────────────────────────── Schritt 1: Team-Namen ─────────────────────────── */
function StepTeams() {
  const teams = useGame((s) => s.teams);
  const setTeamName = useGame((s) => s.setTeamName);

  return (
    <section>
      <h2 className="text-center text-3xl font-bold text-brand-primary">
        Wie heißen eure Teams?
      </h2>
      <p className="mt-2 text-center text-brand-textMuted">
        Gebt euren beiden Teams einen Namen (oder behaltet die Vorschläge).
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {(["A", "B"] as const).map((id) => {
          const t = teams[id];
          const isRed = t.color === "red";
          return (
            <div
              key={id}
              className="panel p-6"
              style={{
                borderTopWidth: 6,
                borderTopColor: isRed ? "var(--team-red)" : "var(--team-blue)",
              }}
            >
              <div
                className={`mb-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-bold text-white ${
                  isRed ? "bg-team-red" : "bg-team-blue"
                }`}
              >
                {isRed ? "🔴 Team Rot" : "🔵 Team Blau"}
              </div>
              <input
                value={t.name}
                onChange={(e) => setTeamName(id, e.target.value)}
                placeholder={isRed ? "Team Rot" : "Team Blau"}
                maxLength={24}
                className="w-full rounded-xl border-2 border-brand-border/30 bg-white px-4 py-3 text-lg font-semibold text-brand-primary outline-none transition focus:border-brand-purple"
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ─────────────────────────── Schritt 2: Mitglieder ─────────────────────────── */
function StepMembers() {
  const teams = useGame((s) => s.teams);

  return (
    <section>
      <h2 className="text-center text-3xl font-bold text-brand-primary">
        Wer spielt mit?
      </h2>
      <p className="mt-2 text-center text-brand-textMuted">
        Tragt die Mitglieder ein – so wird nach jeder Frage automatisch reihum
        gewechselt. Kein Bock auf Namen?{" "}
        <b className="text-brand-primary">Überspringen</b> – dann spielt ihr als
        ganzes Team.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {(["A", "B"] as const).map((id) => (
          <MemberColumn key={id} team={teams[id]} teamId={id} />
        ))}
      </div>
    </section>
  );
}

function MemberColumn({ team, teamId }: { team: Team; teamId: "A" | "B" }) {
  const addMember = useGame((s) => s.addMember);
  const updateMember = useGame((s) => s.updateMember);
  const removeMember = useGame((s) => s.removeMember);
  const isRed = team.color === "red";

  return (
    <div
      className="panel p-5"
      style={{
        borderTopWidth: 6,
        borderTopColor: isRed ? "var(--team-red)" : "var(--team-blue)",
      }}
    >
      <div
        className={`mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-bold text-white ${
          isRed ? "bg-team-red" : "bg-team-blue"
        }`}
      >
        {team.name}
      </div>

      <div className="space-y-2">
        {team.members.length === 0 && (
          <p className="rounded-lg bg-brand-bg/60 px-3 py-2 text-sm text-brand-border">
            Noch keine Mitglieder – füge welche hinzu oder überspringe.
          </p>
        )}
        {team.members.map((m, i) => (
          <div key={m.id} className="flex items-center gap-2">
            <span className="w-6 text-center text-sm font-bold text-brand-border">
              {i + 1}
            </span>
            <input
              value={m.name}
              autoFocus={m.name === ""}
              onChange={(e) => updateMember(teamId, m.id, e.target.value)}
              placeholder="Name…"
              maxLength={20}
              className="flex-1 rounded-lg border-2 border-brand-border/30 bg-white px-3 py-2 font-medium text-brand-primary outline-none transition focus:border-brand-purple"
            />
            <button
              onClick={() => removeMember(teamId, m.id)}
              aria-label="Mitglied entfernen"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-brand-border transition hover:bg-team-red/10 hover:text-team-red"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={() => addMember(teamId)}
        className={`mt-4 w-full rounded-lg border-2 border-dashed py-2.5 text-sm font-bold transition ${
          isRed
            ? "border-team-red/40 text-team-red hover:bg-team-red/5"
            : "border-team-blue/40 text-team-blue hover:bg-team-blue/5"
        }`}
      >
        + Mitglied hinzufügen
      </button>
    </div>
  );
}

/* ─────────────────────────── Schritt 3: Zeitlimit ─────────────────────────── */
function StepTime() {
  const timeLimitMin = useGame((s) => s.timeLimitMin);
  const setTimeLimit = useGame((s) => s.setTimeLimit);
  const isChip = TIME_CHIPS.includes(timeLimitMin);

  return (
    <section>
      <h2 className="text-center text-3xl font-bold text-brand-primary">
        Wie lange soll gespielt werden?
      </h2>
      <p className="mt-2 text-center text-brand-textMuted">
        Wählt ein Zeitlimit – oder gebt eine eigene Minutenzahl ein.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {TIME_CHIPS.map((min) => (
          <button
            key={min}
            onClick={() => setTimeLimit(min)}
            className={`rounded-2xl px-7 py-5 text-xl font-bold transition ${
              timeLimitMin === min
                ? "bg-brand-primary text-white shadow-card scale-105"
                : "bg-white/80 text-brand-primary shadow-soft hover:bg-white"
            }`}
          >
            {min}
            <span className="ml-1 text-sm font-medium opacity-70">Min</span>
          </button>
        ))}
      </div>

      <div className="mx-auto mt-8 max-w-xs panel p-5 text-center">
        <label className="text-sm font-semibold text-brand-textMuted">
          Eigene Minutenzahl
        </label>
        <div className="mt-2 flex items-center justify-center gap-2">
          <input
            type="number"
            min={1}
            max={999}
            value={timeLimitMin}
            onChange={(e) => setTimeLimit(e.target.valueAsNumber)}
            className={`w-28 rounded-xl border-2 bg-white px-4 py-3 text-center text-2xl font-bold text-brand-primary outline-none transition focus:border-brand-purple ${
              isChip ? "border-brand-border/30" : "border-brand-purple"
            }`}
          />
          <span className="text-lg font-semibold text-brand-textMuted">Min</span>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── Schritt 4: Zusammenfassung ─────────────────────────── */
function StepSummary() {
  const teams = useGame((s) => s.teams);
  const timeLimitMin = useGame((s) => s.timeLimitMin);

  return (
    <section>
      <h2 className="text-center text-3xl font-bold text-brand-primary">
        Alles bereit? 🎯
      </h2>
      <p className="mt-2 text-center text-brand-textMuted">
        Ein kurzer Überblick, dann kann es losgehen.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {(["A", "B"] as const).map((id) => {
          const t = teams[id];
          const isRed = t.color === "red";
          return (
            <div
              key={id}
              className="panel p-6"
              style={{
                borderTopWidth: 6,
                borderTopColor: isRed ? "var(--team-red)" : "var(--team-blue)",
              }}
            >
              <div
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-bold text-white ${
                  isRed ? "bg-team-red" : "bg-team-blue"
                }`}
              >
                {t.name}
              </div>
              {t.members.filter((m) => m.name.trim()).length > 0 ? (
                <ul className="mt-4 space-y-1.5">
                  {t.members
                    .filter((m) => m.name.trim())
                    .map((m) => (
                      <li key={m.id} className="flex items-center gap-2 text-brand-primary">
                        <span className={isRed ? "text-team-red" : "text-team-blue"}>•</span>
                        {m.name}
                      </li>
                    ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-brand-border">
                  Spielt als ganzes Team (keine Einzel-Rotation).
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl bg-white/70 p-5 text-center shadow-soft sm:flex-row sm:justify-center sm:gap-8">
        <span className="text-brand-primary">
          ⏱️ Zeitlimit: <b>{timeLimitMin} Minuten</b>
        </span>
        <span className="text-brand-primary">
          🏆 Sofort-Sieg bei <b>{WIN_SCORE.toLocaleString("de-DE")} Punkten</b>
        </span>
        <span className="text-brand-primary">⭐ Daily Doubles sind versteckt</span>
      </div>
    </section>
  );
}
