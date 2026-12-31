import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import './resizable-frame.css';

const WIDTH = { min: 320, max: 1280 };
const KEY_STEP = 20;

/** How far the handles go outside the frame when there is room. */
const OUTSIDE = 20;

const SIDES = [
  { side: 'left', direction: -1 },
  { side: 'right', direction: 1 },
] as const;

/** Shows its content at any width: drag a side, use the arrow keys, or double-click to go back to full width. */
export function ResizableFrame({ children }: { children: ReactNode }) {
  const areaRef = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState(WIDTH.max);
  /** `null` uses all the space there is. */
  const [chosen, setChosen] = useState<number | null>(null);
  const [drag, setDrag] = useState<{ x: number; width: number } | null>(null);

  useLayoutEffect(() => {
    if (!areaRef.current) return;
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
    observer.observe(areaRef.current);
    return () => observer.disconnect();
  }, []);

  const max = Math.min(WIDTH.max, available);
  const width = Math.min(max, chosen ?? max);
  const offset = 4 - Math.min(OUTSIDE, (available - width) / 2);

  const resize = (next: number) => setChosen(next >= max ? null : Math.max(WIDTH.min, Math.round(next)));

  const start = (event: PointerEvent<HTMLElement>) => {
    // Keeps the open menu and the selected text box while resizing.
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ x: event.clientX, width });
  };

  const handleKeyDown = (event: KeyboardEvent, direction: 1 | -1) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    resize(width + (event.key === 'ArrowRight' ? KEY_STEP : -KEY_STEP) * direction);
  };

  return (
    <div ref={areaRef} className={drag ? 'frame-area resizing' : 'frame-area'}>
      <div className="frame" style={{ width }}>
        {children}
        {SIDES.map(({ side, direction }) => (
          <div
            key={side}
            role="separator"
            tabIndex={0}
            aria-label="Resize screen"
            aria-orientation="vertical"
            aria-valuemin={WIDTH.min}
            aria-valuemax={Math.round(max)}
            aria-valuenow={Math.round(width)}
            className="handle"
            style={{ [side]: offset }}
            onPointerDown={start}
            // The frame is centered, so each side moves by half of the change.
            onPointerMove={(event) => drag && resize(drag.width + (event.clientX - drag.x) * 2 * direction)}
            onPointerUp={() => setDrag(null)}
            onPointerCancel={() => setDrag(null)}
            onClick={(event) => event.stopPropagation()}
            onDoubleClick={() => setChosen(null)}
            onKeyDown={(event) => handleKeyDown(event, direction)}
          >
            <span className="grip" />
          </div>
        ))}
      </div>
      {drag && <output className="frame-width">{Math.round(width)} px</output>}
    </div>
  );
}
