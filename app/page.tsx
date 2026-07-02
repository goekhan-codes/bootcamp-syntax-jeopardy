import GameShell from "@/components/GameShell";

/**
 * Einstiegspunkt der App (Route "/").
 * Diese Server-Komponente rendert nur die Client-Komponente <GameShell/>,
 * in der die gesamte Spiel-Logik & UI lebt.
 */
export default function Page() {
  return <GameShell />;
}
