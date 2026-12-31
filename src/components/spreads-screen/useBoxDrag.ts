import { useState, type PointerEvent } from 'react';
import type { TextBox } from './book';
import { SPREAD } from './layout';

interface Drag {
  id: number;
  /** Side being resized, or `null` to move the box. */
  edge: 'left' | 'right' | null;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
}

const MIN_WIDTH = 80;

/** Part of a box that always stays on the spread, so it can be dragged back. */
const REACHABLE = 40;

const between = (min: number, value: number, max: number) => Math.min(max, Math.max(min, value));

const dragged = (box: TextBox, drag: Drag | null): TextBox => {
  if (!drag || drag.id !== box.id) return box;
  const dx = Math.round(drag.dx);
  if (drag.edge === null) {
    return {
      ...box,
      x: between(REACHABLE - box.width, box.x + dx, SPREAD.width - REACHABLE),
      y: between(0, box.y + Math.round(drag.dy), SPREAD.height - REACHABLE),
    };
  }
  const width = between(MIN_WIDTH, box.width + (drag.edge === 'left' ? -dx : dx), SPREAD.width);
  return { ...box, width, x: drag.edge === 'left' ? box.x + box.width - width : box.x };
};

/** Moves and resizes text boxes. The change is only saved, with `onDrop`, when the pointer is released. */
export function useBoxDrag(boxes: TextBox[], onDrop: (boxes: TextBox[]) => void) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const moved = boxes.map((item) => dragged(item, drag));

  const startDrag = (event: PointerEvent<HTMLElement>, item: TextBox) => {
    const edge = (event.target as HTMLElement).dataset.edge as Drag['edge'] | undefined;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ id: item.id, edge: edge ?? null, startX: event.clientX, startY: event.clientY, dx: 0, dy: 0 });
  };

  const moveDrag = (event: PointerEvent<HTMLElement>) => {
    if (!drag) return;
    // The page and the spread can be scaled, so screen pixels are converted to spread pixels.
    const element = event.currentTarget;
    const scale = element.getBoundingClientRect().width / element.offsetWidth;
    const dx = (event.clientX - drag.startX) / scale;
    const dy = (event.clientY - drag.startY) / scale;
    if (drag.dx === 0 && drag.dy === 0 && Math.hypot(dx, dy) < 3) return;
    setDrag({ ...drag, dx, dy });
  };

  const endDrag = () => {
    if (!drag) return;
    onDrop(moved);
    setDrag(null);
  };

  return { boxes: moved, startDrag, moveDrag, endDrag, cancelDrag: () => setDrag(null) };
}
