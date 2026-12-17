"use client";

import { thinking } from "@oona/aura/actions/thinking";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [thinking] as const;

// If the agent draws and follows your text colour, the install worked.
export default function InstallCheck() {
  return (
    <p className="flex items-center gap-3 text-sm">
      <AuraAgent size={28} actions={ACTIONS} action="thinking" />
      <span>Aura is installed.</span>
    </p>
  );
}
