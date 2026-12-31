import { useLayoutEffect, useState, type RefObject } from 'react';
import { COLLAPSIBLE, TOOLS } from './options';

/** Counts how many collapsible tools do not fit in the space around the toolbar. */
export function useOverflow(toolbarRef: RefObject<HTMLElement>) {
  const [count, setCount] = useState(0);

  useLayoutEffect(() => {
    const toolbar = toolbarRef.current;
    const container = toolbar?.parentElement?.parentElement;
    if (!toolbar || !container) return;

    // Everything is in the bar on the first render, so each width is read once.
    const css = getComputedStyle(toolbar);
    const gap = parseFloat(css.columnGap);
    const widths = [...toolbar.children].map((group) => (group as HTMLElement).offsetWidth + gap);
    const edges =
      parseFloat(css.paddingLeft) + parseFloat(css.paddingRight) + toolbar.offsetWidth - toolbar.clientWidth;
    const total = edges - gap + widths.reduce((sum, width) => sum + width, 0);
    const collapsible = widths.slice(TOOLS.indexOf(COLLAPSIBLE[0])).slice(0, COLLAPSIBLE.length);

    const update = (available: number) => {
      let needed = total;
      let next = 0;
      while (needed > available && next < collapsible.length) {
        next += 1;
        needed -= collapsible[collapsible.length - next];
      }
      setCount(next);
    };

    const observer = new ResizeObserver(([entry]) => update(entry.contentRect.width));
    observer.observe(container);
    return () => observer.disconnect();
  }, [toolbarRef]);

  return count;
}
