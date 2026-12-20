import { useEffect } from 'react';

// Several things can hold the page still at once (the intro, a dialog on top of another).
// The page unlocks only when the last of them lets go, and goes back to how it was.
let lockCount = 0;
let saved: { html: string; body: string } | null = null;

const acquire = () => {
  if (lockCount === 0) {
    saved = { html: document.documentElement.style.overflow, body: document.body.style.overflow };
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }
  lockCount += 1;
};

const release = () => {
  lockCount = Math.max(lockCount - 1, 0);
  if (lockCount === 0 && saved) {
    document.documentElement.style.overflow = saved.html;
    document.body.style.overflow = saved.body;
    saved = null;
  }
};

/** Stops the page behind from scrolling while `active` is true. */
export const useScrollLock = (active: boolean) => {
  useEffect(() => {
    if (!active) return undefined;
    acquire();
    return release;
  }, [active]);
};
