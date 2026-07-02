"use client";

import { useGame } from "@/lib/store";
import Avatar from "@/components/Avatar";

/**
 * Zeigt gut sichtbar an, welches Team (und welche Person) gerade dran ist.
 * Bei jedem Wechsel gleitet der Inhalt neu herein (animate-slide-in),
 * inklusive des passenden Avatars.
 */
export default function TurnIndicator() {
  const currentTeam = useGame((s) => s.currentTeam);
  const team = useGame((s) => s.teams[currentTeam]);

  const member =
    team.members.length > 0
      ? team.members[team.memberIndex % team.members.length]
      : null;

  const isRed = team.color === "red";
  // Der key erzwingt bei jedem Zugwechsel eine neue Slide-in-Animation.
  const animKey = `${currentTeam}-${team.memberIndex}`;

  return (
    <div
      className={`flex items-center justify-center gap-3 rounded-2xl px-5 py-2.5 text-white shadow-soft ${
        isRed ? "bg-team-red" : "bg-team-blue"
      }`}
    >
      <div key={animKey} className="flex animate-slide-in items-center gap-3">
        <Avatar name={member ? member.name : team.name} color={team.color} size={40} />
        <p className="text-lg font-semibold sm:text-xl">
          Team <span className="font-bold">{team.name}</span> ist dran
          {member && (
            <>
              {" "}— <span className="font-bold underline decoration-white/50 decoration-2 underline-offset-4">{member.name}</span> wählt
            </>
          )}
        </p>
      </div>
    </div>
  );
}
