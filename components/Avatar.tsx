"use client";

import type { TeamColor } from "@/lib/types";

/**
 * Abstrakter, generierter Avatar (bunter Blob mit Gesicht).
 * Das Aussehen (Augen, Mund, kleine Drehung) wird deterministisch aus dem
 * Namen abgeleitet – gleicher Name = gleicher Avatar, aber jede:r sieht anders aus.
 */

const COLORS: Record<TeamColor, { base: string; dark: string; light: string }> = {
  red: { base: "#fb2c36", dark: "#e40014", light: "#ffd0d3" },
  blue: { base: "#1885f9", dark: "#0b63c7", light: "#cae3fe" },
};

/** Sehr einfache, stabile Hash-Funktion (String → Zahl). */
function hash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export default function Avatar({
  name,
  color,
  size = 64,
  animated = false,
  delay = 0,
  className = "",
}: {
  name: string;
  color: TeamColor;
  size?: number;
  /** Lässt den Avatar tanzen (für den Sieg-Screen). */
  animated?: boolean;
  /** Versatz der Tanz-Animation in Sekunden (damit nicht alle synchron hüpfen). */
  delay?: number;
  className?: string;
}) {
  const h = hash(name || "?");
  const eyeStyle = h % 3; // 0 = Punkte, 1 = glücklich, 2 = groß
  const mouthStyle = (h >> 2) % 3; // verschiedene Lächeln
  const rot = ((h >> 4) % 11) - 5; // -5° .. +5°
  const c = COLORS[color];

  return (
    <div
      className={`${animated ? "animate-dance" : ""} ${className}`}
      style={{
        width: size,
        height: size,
        animationDelay: `${delay}s`,
        transform: `rotate(${rot}deg)`,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        {/* kleine Arme */}
        <circle cx="14" cy="60" r="7" fill={c.dark} />
        <circle cx="86" cy="60" r="7" fill={c.dark} />
        {/* Körper */}
        <circle cx="50" cy="52" r="38" fill={c.base} stroke={c.dark} strokeWidth="3" />
        {/* Glanzlicht */}
        <ellipse cx="37" cy="34" rx="13" ry="9" fill="#ffffff" opacity="0.25" />
        {/* Wangen */}
        <circle cx="31" cy="60" r="6" fill={c.light} opacity="0.7" />
        <circle cx="69" cy="60" r="6" fill={c.light} opacity="0.7" />

        {/* Augen */}
        {eyeStyle === 0 && (
          <>
            <circle cx="39" cy="47" r="5" fill="#0b1030" />
            <circle cx="61" cy="47" r="5" fill="#0b1030" />
          </>
        )}
        {eyeStyle === 1 && (
          <>
            <path d="M33 48 Q39 41 45 48" stroke="#0b1030" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M55 48 Q61 41 67 48" stroke="#0b1030" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </>
        )}
        {eyeStyle === 2 && (
          <>
            <circle cx="39" cy="47" r="7" fill="#fff" stroke="#0b1030" strokeWidth="2" />
            <circle cx="41" cy="48" r="3" fill="#0b1030" />
            <circle cx="61" cy="47" r="7" fill="#fff" stroke="#0b1030" strokeWidth="2" />
            <circle cx="63" cy="48" r="3" fill="#0b1030" />
          </>
        )}

        {/* Mund */}
        {mouthStyle === 0 && (
          <path d="M38 64 Q50 76 62 64" stroke="#0b1030" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        )}
        {mouthStyle === 1 && (
          <path d="M38 65 Q50 80 62 65 Q50 72 38 65 Z" fill="#0b1030" />
        )}
        {mouthStyle === 2 && (
          <circle cx="50" cy="68" r="6" fill="#0b1030" />
        )}
      </svg>
    </div>
  );
}
