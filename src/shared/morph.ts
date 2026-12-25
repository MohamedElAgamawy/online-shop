import { flushSync } from "react-dom";
/** Lets the browser animate from the old screen to the new one (View Transitions). Without support, or with reduced motion, it just changes. */
export const morph = (change: () => void) => { if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) change(); else document.startViewTransition(() => flushSync(change)); };
