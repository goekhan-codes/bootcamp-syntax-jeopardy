# 🎉 Bootcamp Jeopardy · Syntax Institut Edition

Ein Jeopardy-Quiz zum Abschluss des einjährigen Web-Development-Bootcamps am
**Syntax Institut Berlin**. Zwei Teams (Rot vs. Blau) treten gegeneinander an –
Beamer-tauglich, ohne Backend, komplett im Browser (inkl. `localStorage`).

Das Design (Farben, Schriften, Radien, Schatten) wurde direkt aus dem
Corporate Design von [syntax-institut.de](https://www.syntax-institut.de)
abgeleitet: Navy `#060f38`, Signalgelb `#fff250`, Lavendel `#ad9afe` sowie die
Original-Schriften **Clash Display** & **Clash Grotesk** (via Fontshare-API).

---

## 🚀 Setup

Voraussetzung: **Node.js 18+** und npm.

```bash
# 1. Abhängigkeiten installieren
npm install

# 2. Entwicklungsserver starten
npm run dev
```

Dann im Browser **http://localhost:3000** öffnen.
Für die Projektion am Beamer: Vollbild über den ⛶-Button im Header oder mit `F11`.

### Weitere Befehle

```bash
npm run build   # Produktions-Build erstellen
npm start       # Produktions-Build starten (nach npm run build)
```

---

## 🎮 Spielablauf

1. **Startscreen** → „Spiel starten“.
2. **Setup** (4 Schritte): Team-Namen → Mitglieder (optional, „Überspringen“ möglich)
   → Zeitlimit (20/30/40/50/60 Min. oder frei) → Zusammenfassung.
3. **Spielbrett**: 4 Module × 10 Punktfelder (100–1000). Feld anklicken → Frage.
4. **Frage**: kurze Bedenkzeit, dann Auflösung. Der/die **Quizmaster:in** bewertet
   mit „Richtig“/„Falsch“ – Punkte gehen automatisch ans Team, das gerade dran ist.
5. **Sieg**:
   - **7.000 Punkte** → sofortiger Sieg-Screen, **oder**
   - **Zeit abgelaufen** → „Gewinner erklären“ (bei Gleichstand: Stichfrage).

### ⌨️ Tastatur-Shortcuts (im Frage-Modal)

| Taste | Aktion |
|------|--------|
| `Leertaste` / `Enter` | Frage auflösen |
| `R` oder `→` | Richtig (Punkte gutschreiben) |
| `F` oder `←` | Falsch |
| `Esc` | Frage schließen (ohne Wertung) |

---

## ✨ Extras

- **Daily Doubles**: 1–2 zufällig versteckte Felder pro Spiel geben **doppelte Punkte**
  (mit Überraschungs-Intro).
- **Konfetti** bei jeder richtigen Antwort + großes **Feuerwerk** beim Sieg.
- **Tanzende Avatare** (generierte SVGs in Teamfarbe) auf dem Sieg-Screen.
- **Sound-Effekte** – live per Web-Audio-API erzeugt (keine Audio-Dateien nötig),
  jederzeit über den 🔊/🔇-Button stummschaltbar.
- **Auto-Save**: Der komplette Spielstand liegt im `localStorage`. Nach einem
  Reload fragt die App „Spiel fortsetzen?“.
- **Reset** jederzeit über das ⟲-Icon im Header (mit Sicherheitsabfrage).

---

## 🗂️ Projektstruktur

```
bootcamp-jeopardy/
├── app/
│   ├── globals.css        # Tailwind + CSS-Variablen (Markenfarben)
│   ├── layout.tsx         # Lädt die Clash-Schriften (Fontshare)
│   └── page.tsx           # Einstiegspunkt → <GameShell/>
├── components/
│   ├── GameShell.tsx      # Phasen-Steuerung + Fortsetzen-Dialog + Timer-Tick
│   ├── StartScreen.tsx
│   ├── SetupFlow.tsx      # Mehrstufiger Einrichtungs-Assistent
│   ├── VictoryScreen.tsx  # Sieg-Screen + Stichfrage
│   ├── Avatar.tsx         # Generierte SVG-Avatare
│   ├── RehydratePrompt.tsx
│   ├── ConfirmDialog.tsx
│   └── game/
│       ├── GameScreen.tsx # Header + Brett + Modal
│       ├── GameHeader.tsx # Punkte, Timer, Steuerung
│       ├── GameBoard.tsx  # Das 4×10-Raster
│       ├── QuestionModal.tsx
│       ├── Timer.tsx
│       ├── TeamScore.tsx
│       └── TurnIndicator.tsx
├── data/
│   └── questions.ts       # ► ALLE Fragen & Kategorien (hier anpassen!)
├── lib/
│   ├── types.ts           # TypeScript-Typen
│   ├── store.ts           # Zustand-Store (Spiel-Logik + localStorage)
│   ├── sounds.ts          # Sound-Effekte (Web-Audio-API)
│   └── confetti.ts        # Konfetti & Feuerwerk
└── tailwind.config.ts     # Marken-Theme (Farben, Radien, Animationen)
```

---

## ✏️ Fragen anpassen

Alle Inhalte stehen in **`data/questions.ts`** – sauber typisiert, nicht im UI
hardcodiert. Eine Frage sieht so aus:

```ts
{
  id: "m1-100",        // eindeutig: "m<Modul>-<Punkte>"
  moduleId: 1,          // 0..3 (siehe MODULES)
  points: 100,          // steuert auch die Zeile im Brett
  type: "mc",           // "mc" (Multiple Choice) oder "open" (offene Frage)
  prompt: "Wofür steht „HTML“?",
  options: ["…", "…", "…", "…"], // nur bei "mc"
  correctIndex: 0,                // nur bei "mc"
  answer: "HyperText Markup Language",
  note: "Kurze Erklärung beim Auflösen (optional)",
}
```

Es gibt **4 Module × 10 Punktstufen = 40 Fragen**. Solange pro Modul jede
Punktstufe (100…1000) genau einmal vorkommt, passt alles automatisch ins Brett.

---

## 🛠️ Tech-Stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** (Theme aus dem Syntax-Corporate-Design)
- **Zustand** (State-Management, sauber vom UI getrennt) mit `persist`-Middleware
- **canvas-confetti** (Feuerwerk)
- Sounds via **Web-Audio-API** (keine externen Assets)

Viel Spaß beim Feiern – ihr habt es euch verdient! 🎓
