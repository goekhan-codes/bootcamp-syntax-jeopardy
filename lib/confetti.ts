import confetti from "canvas-confetti";

/**
 * ────────────────────────────────────────────────────────────────
 *  KONFETTI & FEUERWERK  (via canvas-confetti)
 * ────────────────────────────────────────────────────────────────
 *  Zwei Einsätze:
 *   - kleiner Partikel-Burst bei jeder richtigen Antwort
 *   - großes, andauerndes Feuerwerk auf dem Sieg-Screen
 * ────────────────────────────────────────────────────────────────
 */

// Marken- & Team-Farben fürs Konfetti
const RED = ["#fb2c36", "#e40014", "#ffa3a3"];
const BLUE = ["#1885f9", "#0b63c7", "#cae3fe"];
const BRAND = ["#fff250", "#ad9afe", "#9178fd", "#00c758"];

/** Kleiner Freuden-Burst bei einer richtigen Antwort. Farbe passend zum Team. */
export function burstCorrect(teamColor: "red" | "blue") {
  if (typeof window === "undefined") return;
  const colors = [...(teamColor === "red" ? RED : BLUE), ...BRAND];
  confetti({
    particleCount: 70,
    spread: 70,
    startVelocity: 45,
    origin: { y: 0.7 },
    colors,
    scalar: 0.9,
    disableForReducedMotion: true,
  });
}

/**
 * Großes Sieg-Feuerwerk: läuft mehrere Sekunden, schießt Partikel
 * von beiden Seiten in Team- und Marken-Farben.
 * Gibt eine Funktion zurück, mit der man es vorzeitig stoppen kann.
 */
export function startFireworks(durationMs = 6000): () => void {
  if (typeof window === "undefined") return () => {};
  const end = Date.now() + durationMs;
  const allColors = [...RED, ...BLUE, ...BRAND];
  let raf = 0;

  const frame = () => {
    // Von links
    confetti({
      particleCount: 5,
      angle: 60,
      spread: 65,
      origin: { x: 0, y: 0.9 },
      colors: allColors,
      disableForReducedMotion: true,
    });
    // Von rechts
    confetti({
      particleCount: 5,
      angle: 120,
      spread: 65,
      origin: { x: 1, y: 0.9 },
      colors: allColors,
      disableForReducedMotion: true,
    });
    if (Date.now() < end) {
      raf = requestAnimationFrame(frame);
    }
  };
  frame();

  // Zusätzlich ein paar zentrale "Raketen"
  const rocket = setInterval(() => {
    if (Date.now() > end) {
      clearInterval(rocket);
      return;
    }
    confetti({
      particleCount: 120,
      spread: 100,
      startVelocity: 55,
      origin: { x: 0.5, y: 0.6 },
      colors: allColors,
      scalar: 1.1,
      disableForReducedMotion: true,
    });
  }, 900);

  return () => {
    cancelAnimationFrame(raf);
    clearInterval(rocket);
  };
}
