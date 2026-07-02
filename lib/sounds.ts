/**
 * ────────────────────────────────────────────────────────────────
 *  SOUND-EFFEKTE (ohne Audio-Dateien!)
 * ────────────────────────────────────────────────────────────────
 *  Statt mp3/wav-Dateien zu laden, erzeugen wir die Töne live mit der
 *  Web-Audio-API. Vorteil: keine externen Assets, nichts kann "fehlen",
 *  und die Sounds sind trotzdem dezent & mutbar.
 *
 *  Die Aufrufe stehen in den Komponenten immer hinter einer Mute-Abfrage
 *  (z. B. `if (!muted) playCorrect()`), damit Ton komplett abschaltbar ist.
 * ────────────────────────────────────────────────────────────────
 */

let ctx: AudioContext | null = null;

/** Holt (oder erzeugt) den AudioContext. Browser erlauben das erst nach einer Nutzer-Interaktion – Klicks reichen. */
function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  // Falls der Context vom Browser pausiert wurde, wieder aufwecken.
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Spielt einen einzelnen Ton mit sanfter Aus-Blende. */
function tone(
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = "sine",
  gain = 0.08
) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + startOffset;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  // kleine Hüllkurve (Attack + Decay), damit es nicht klickt
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

/** Feld wird geöffnet – kurzer, heller Blip. */
export function playOpen() {
  tone(660, 0, 0.12, "sine", 0.06);
}

/** Richtige Antwort – fröhliche kleine Aufwärts-Melodie. */
export function playCorrect() {
  tone(523.25, 0, 0.12, "triangle", 0.08); // C5
  tone(659.25, 0.1, 0.12, "triangle", 0.08); // E5
  tone(783.99, 0.2, 0.18, "triangle", 0.09); // G5
}

/** Falsche Antwort – kurzer, tiefer "Buzz". */
export function playWrong() {
  tone(180, 0, 0.18, "sawtooth", 0.05);
  tone(120, 0.12, 0.22, "sawtooth", 0.05);
}

/** Bedenkzeit abgelaufen – markanter "X"-Buzzer wie im Quiz (zwei tiefe Blasts). */
export function playTimeUp() {
  tone(196, 0, 0.26, "square", 0.07); // G3
  tone(175, 0.24, 0.34, "square", 0.07); // knapp darunter → typischer "Ätsch"-Buzzer
}

/** Daily Double – spannendes, aufsteigendes Glitzern. */
export function playDaily() {
  tone(587.33, 0, 0.1, "square", 0.05);
  tone(880, 0.1, 0.1, "square", 0.05);
  tone(1174.66, 0.2, 0.22, "square", 0.06);
}

/** Sieg – kleine Fanfare (Arpeggio). */
export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C E G C
  notes.forEach((f, i) => tone(f, i * 0.14, 0.3, "triangle", 0.09));
  // kleiner Schlussakkord
  tone(1046.5, 0.6, 0.5, "sine", 0.06);
}
