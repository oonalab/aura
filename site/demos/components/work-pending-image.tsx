"use client";

import { useEffect, useState } from "react";

// Put the fill on the box that sizes the image, not on the img: an img has no content to hide.
export default function WorkPendingImage() {
  const [pending, setPending] = useState(true);
  useEffect(() => {
    const timer = setInterval(() => setPending((p) => !p), 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div aria-busy={pending} data-live={pending || undefined} className={`${pending ? "aura-pending" : ""} aspect-video w-full max-w-sm overflow-hidden rounded-xl`}>
      {!pending && <div role="img" aria-label="Cover frame" className="aura-field aura-media aura-enter size-full" data-field="dawn" />}
    </div>
  );
}
