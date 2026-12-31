import type { CSSProperties } from 'react';
import type { TextStyle } from '../edit-text-toolbar';
import { STYLE, type TextBox } from './book';

export const STYLE_NAMES: Record<keyof TextStyle, string> = {
  font: 'font',
  size: 'font size',
  align: 'alignment',
  color: 'text color',
  bold: 'bold',
  italic: 'italic',
  underline: 'underline',
  lineHeight: 'line spacing',
  letterSpacing: 'letter spacing',
  paragraphSpacing: 'paragraph spacing',
  opacity: 'opacity',
  background: 'text background',
  shadow: 'text shadow',
};

export const STYLE_KEYS = Object.keys(STYLE) as (keyof TextStyle)[];

/** Keeps only the settings that every text box shares. */
export const sharedStyle = ([first, ...rest]: TextBox[]): Partial<TextStyle> =>
  first
    ? Object.fromEntries(
        STYLE_KEYS.filter((key) => rest.every((item) => item.style[key] === first.style[key])).map((key) => [
          key,
          first.style[key],
        ]),
      )
    : STYLE;

export const toCss = (style: TextStyle): CSSProperties => ({
  fontFamily: `'${style.font}', sans-serif`,
  fontSize: style.size,
  textAlign: style.align,
  color: style.color,
  fontWeight: style.bold ? 700 : 400,
  fontStyle: style.italic ? 'italic' : 'normal',
  textDecoration: style.underline ? 'underline' : 'none',
  lineHeight: style.lineHeight,
  letterSpacing: style.letterSpacing,
  paddingBottom: style.paragraphSpacing,
  opacity: style.opacity / 100,
  background: style.background ?? 'transparent',
  textShadow: style.shadow ? '0 2px 5px rgb(16 24 40 / 45%)' : 'none',
});

/**
 * Says if applying `next` to the whole book would replace a different choice made elsewhere.
 * `others` are the items outside the one being edited, or every item when nothing is selected.
 */
export function wouldReplace<Value>(
  all: readonly Value[],
  others: readonly Value[],
  next: Value,
  untouched: Value,
): boolean {
  const same = (a: Value, b: Value) => JSON.stringify(a) === JSON.stringify(b);
  if (all.every((item) => same(item, all[0]))) return false;
  if (others.every((item) => same(item, untouched))) return false;
  return others.some((item) => !same(item, next));
}
