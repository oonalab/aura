"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AuraNumber } from "@/lib/aura/number";

// Keep the same element and change `value`: each digit rolls, ones column first.
// Digits are keyed from the right, so 998 → 1,004 grows a column without a jump.
export default function NumberRolling() {
  const [followers, setFollowers] = useState(998);
  return (
    <div className="flex flex-col items-center gap-5">
      <AuraNumber value={followers} className="text-5xl" />
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => setFollowers((n) => n + 6)}>
          +6
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setFollowers((n) => n + 1250)}>
          +1,250
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setFollowers(998)}>
          Reset
        </Button>
      </div>
    </div>
  );
}
