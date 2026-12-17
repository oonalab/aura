// The brand agent in the top bar reacts to what the reader does (searching, a copy that
// worked). Anything can signal it without a shared React context: a window event.

export type BrandAction = "resting" | "searching" | "done";

const EVENT = "aura:brand";

/** Tell the brand agent what is happening. `hold` returns it to rest after that many ms. */
export function signalBrand(action: BrandAction, hold?: number) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { action, hold } }));
}

export function onBrandSignal(listener: (action: BrandAction, hold?: number) => void) {
  const handle = (event: Event) => {
    const { action, hold } = (event as CustomEvent<{ action: BrandAction; hold?: number }>).detail;
    listener(action, hold);
  };
  window.addEventListener(EVENT, handle);
  return () => window.removeEventListener(EVENT, handle);
}
