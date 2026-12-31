import { isVisible, raf, useEvent } from '@rc-component/util';
import * as React from 'react';

const SPEED_PTG = 1 / 3;

export default function useScrollTo(
  ulRef: React.RefObject<HTMLUListElement>,
  value: number | string,
): [syncScroll: VoidFunction, clearScroll: VoidFunction, isScrolling: () => boolean] {
  // ========================= Scroll =========================
  const scrollingRef = React.useRef<boolean>(false);
  const scrollRafRef = React.useRef<number>(null);
  const scrollDistRef = React.useRef<number>(null);

  const isScrolling = () => scrollingRef.current;

  const stopScroll = () => {
    raf.cancel(scrollRafRef.current);
    scrollingRef.current = false;
  };

  const scrollRafTimesRef = React.useRef<number | undefined>(undefined);

  const startScroll = () => {
    const ul = ulRef.current;
    scrollDistRef.current = null;
    scrollRafTimesRef.current = 0;

    if (ul) {
      const targetLi = ul.querySelector<HTMLLIElement>(`[data-value="${value}"]`);
      const firstLi = ul.querySelector<HTMLLIElement>(`li`);

      const doScroll = () => {
        stopScroll();
        scrollingRef.current = true;
        scrollRafTimesRef.current += 1;

        const { scrollTop: currentTop } = ul;

        const firstLiTop = firstLi.offsetTop;
        const targetLiTop = targetLi.offsetTop;
        const targetTop = targetLiTop - firstLiTop;

        // Wait for element exist. 5 frames is enough
        if ((targetLiTop === 0 && targetLi !== firstLi) || !isVisible(ul)) {
          if (scrollRafTimesRef.current <= 5) {
            scrollRafRef.current = raf(doScroll);
          } else {
            // Reconnecting with a hidden popup must not leave user scrolling locked.
            stopScroll();
          }
          return;
        }

        // Rounding, clamping or user scrolling can prevent the actual position from advancing.
        const remaining = Math.abs(targetTop - currentTop);
        if (scrollDistRef.current !== null && scrollDistRef.current <= remaining) {
          stopScroll();
          return;
        }
        scrollDistRef.current = remaining;

        const nextTop = currentTop + (targetTop - currentTop) * SPEED_PTG;
        if (Math.abs(targetTop - nextTop) <= 1) {
          ul.scrollTop = targetTop;
          stopScroll();
          return;
        }

        // IE not support `scrollTo`
        ul.scrollTop = nextTop;

        scrollRafRef.current = raf(doScroll);
      };

      if (targetLi && firstLi) {
        doScroll();
      }
    }
  };

  // ======================== Trigger =========================
  const syncScroll = useEvent(startScroll);

  return [syncScroll, stopScroll, isScrolling];
}
