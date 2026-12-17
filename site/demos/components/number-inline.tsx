"use client";

import { useEffect, useState } from "react";
import { AuraNumber } from "@/lib/aura/number";

// The number sets no size of its own, so in a sentence it takes the text around it.
// Tabular digits mean the words after it never shift.
export default function NumberInline() {
  const [left, setLeft] = useState(12);
  useEffect(() => {
    const timer = setInterval(() => setLeft((n) => (n <= 1 ? 12 : n - 1)), 1400);
    return () => clearInterval(timer);
  }, []);

  return (
    <p className="max-w-sm text-center text-base leading-relaxed">
      I am reading your comments. <AuraNumber value={left} /> left, then I will draft replies to
      the ones that asked a question.
    </p>
  );
}
