"use client";

import { useGame } from "@/lib/store";
import { WIN_SCORE } from "@/data/questions";

/** Der erste Bildschirm: Titel, Feier-Subline und "Spiel starten". */
export default function StartScreen() {
  const goToSetup = useGame((s) => s.goToSetup);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-12">
      {/* Dekorative, schwebende Blobs im Markenlook */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[8%] top-[15%] h-40 w-40 animate-float-slow rounded-full bg-brand-purple/40 blur-2xl" />
        <div className="absolute right-[10%] top-[20%] h-52 w-52 animate-float rounded-full bg-brand-accent/40 blur-2xl" />
        <div className="absolute bottom-[12%] left-[20%] h-44 w-44 animate-float-slow rounded-full bg-team-blue/30 blur-2xl" />
        <div className="absolute bottom-[18%] right-[18%] h-36 w-36 animate-float rounded-full bg-team-red/20 blur-2xl" />
      </div>

      {/* Kleiner Marken-Badge */}
      <div className="mb-6 flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-5 py-2 text-sm font-semibold text-brand-medium shadow-soft backdrop-blur">
        <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-brand-green" />
        Syntax Institut Berlin · Web Development Bootcamp
      </div>

      <h1 className="text-center text-6xl font-bold leading-[0.95] text-balance sm:text-7xl md:text-8xl">
        <span className="text-gradient">Bootcamp</span>
        <br />
        <span className="text-brand-primary">Jeopardy</span>
        <span className="ml-3 inline-block animate-wiggle text-5xl sm:text-6xl">🎉</span>
      </h1>

      <p className="mt-6 max-w-2xl text-center text-lg text-brand-textMuted text-balance sm:text-xl">
        Ein Jahr Code, Kaffee & Commits – jetzt wird gefeiert! Tretet in zwei
        Teams gegeneinander an und beweist, was ihr in einem Jahr gelernt habt.
      </p>

      <button
        onClick={goToSetup}
        className="group mt-10 flex items-center gap-3 rounded-2xl bg-brand-primary px-10 py-5 text-2xl font-bold text-white shadow-deep transition hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0"
      >
        Spiel starten
        <span className="transition-transform group-hover:translate-x-1">→</span>
      </button>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-brand-textMuted">
        <span className="flex items-center gap-1.5">🏆 Ziel: <b className="text-brand-primary">{WIN_SCORE.toLocaleString("de-DE")} Punkte</b> zum Sofort-Sieg</span>
        <span className="flex items-center gap-1.5">⏱️ Oder: Wer bei Zeitablauf vorne liegt</span>
        <span className="flex items-center gap-1.5">⭐ Mit versteckten Daily Doubles</span>
      </div>
    </main>
  );
}
