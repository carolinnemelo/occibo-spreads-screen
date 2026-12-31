export const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

/** Clamps to the range and removes floating point noise (0.1 + 0.2). */
export const clamp = (value: number, min: number, max: number) =>
  Math.round(Math.min(max, Math.max(min, value)) * 100) / 100;

/** Moves focus to the next or previous match inside a container, looping at the ends. */
export function moveFocus(container: HTMLElement, selector: string, step: 1 | -1) {
  const items = [...container.querySelectorAll<HTMLElement>(selector)];
  const current = items.indexOf(document.activeElement as HTMLElement);
  const next = current < 0 ? (step > 0 ? 0 : items.length - 1) : current + step;
  items[(next + items.length) % items.length]?.focus();
}
