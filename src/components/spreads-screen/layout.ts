import type { CSSProperties } from 'react';
import type { TextBox } from './book';

/** Sizes of the open spread, in pixels, as in the Figma screen. */
export const SPREAD = { width: 757, height: 503 };
const FOLD = 379;
const SAFE = { left: { x: 24, width: 331 }, right: { x: 403, width: 330 }, y: 24, height: 454 };
export const PICTURE = { card: 3, x: 38, y: 380, width: 95, height: 82, gap: 15 };

/** Empty shape that pushes the text away from the picture. `null` when they do not touch. */
export function wrapShape(box: TextBox): CSSProperties | null {
  const padding = 6;
  const left = PICTURE.x - box.x - padding;
  const right = left + PICTURE.width;
  const top = Math.max(0, PICTURE.y - box.y - padding);
  const bottom = PICTURE.y + PICTURE.height - box.y;
  const inner = box.width - padding * 2;
  if (!box.wrap || box.card !== PICTURE.card || right <= 0 || left >= inner || bottom <= 0) return null;

  const onLeft = left + right < inner;
  const width = (onLeft ? right : inner - left) + PICTURE.gap;
  return {
    float: onLeft ? 'left' : 'right',
    width: Math.min(inner, width),
    height: bottom,
    shapeOutside: `inset(${top}px 0 0 0)`,
  };
}

/** A text box needs review when it leaves the safe zone of its page. */
export function isOutside({ offsetLeft: x, offsetTop: y, offsetWidth: width, offsetHeight: height }: HTMLElement) {
  const safe = SAFE[x + width / 2 < FOLD ? 'left' : 'right'];
  return x < safe.x || y < SAFE.y || x + width > safe.x + safe.width || y + height > SAFE.y + SAFE.height;
}
