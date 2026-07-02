/**
 * Zentrale Typdefinitionen für das ganze Spiel.
 * Wenn du hier etwas änderst, hilft dir TypeScript im ganzen Projekt,
 * die passenden Stellen ebenfalls anzupassen.
 */

/** Ein Modul = eine Spalte auf dem Spielbrett (Kategorie). */
export interface GameModule {
  /** Index 0..3 – verweist auf die Position in MODULES. */
  id: number;
  /** Anzeigename der Kategorie. */
  title: string;
  /** Kurzer Zusatztext unter dem Titel. */
  subtitle: string;
  /** Emoji-Icon im Marken-Stil (runde, bunte Icons auf der Website). */
  icon: string;
}

/** Fragetyp: Multiple Choice oder offene Frage mit verdeckter Lösung. */
export type QuestionType = "mc" | "open";

/** Eine einzelne Frage auf dem Spielbrett. */
export interface Question {
  /** Stabile, eindeutige ID, z. B. "m1-100". */
  id: string;
  /** Zu welchem Modul (0..3) gehört die Frage? */
  moduleId: number;
  /** Punktwert 100..1000 – bestimmt zugleich die Zeile im Raster. */
  points: number;
  /** Multiple Choice ("mc") oder offene Frage ("open"). */
  type: QuestionType;
  /** Der Fragetext (wird groß im Modal angezeigt). */
  prompt: string;
  /** Antwortoptionen (nur bei type === "mc"). */
  options?: string[];
  /** Index der richtigen Option in `options` (nur bei "mc"). */
  correctIndex?: number;
  /** Die aufgelöste, korrekte Antwort im Klartext. */
  answer: string;
  /** Optionale Kurz-Erklärung, die beim Auflösen erscheint. */
  note?: string;
}

/** Ein Team-Mitglied. */
export interface Member {
  id: string;
  name: string;
}

/** Team-Farbschema. */
export type TeamColor = "red" | "blue";

/** Ein Team (Rot oder Blau). */
export interface Team {
  id: "A" | "B";
  name: string;
  color: TeamColor;
  members: Member[];
  score: number;
  /** Index des aktuell "dran" seienden Mitglieds (rotiert reihum). */
  memberIndex: number;
}

/** In welcher Phase befindet sich das Spiel gerade? */
export type Phase = "start" | "setup" | "playing" | "victory";

/** Wer hat gewonnen? "tie" = Gleichstand. */
export type Winner = "A" | "B" | "tie" | null;
