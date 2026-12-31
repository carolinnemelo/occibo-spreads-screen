import { useCallback, useRef, useState } from 'react';
import type {
  EditTextToolbarProps,
  PageNumbersState,
  PageSide,
  Scope,
  StyleChange,
  TextStyle,
  WrapTarget,
} from '../edit-text-toolbar';
import { SPREADS, START, STYLE, type BookState, type TextBox } from './book';
import { STYLE_KEYS, STYLE_NAMES, sharedStyle, wouldReplace } from './textStyle';

/** A change that waits for the person to accept it. */
interface Replacement {
  subject: string;
  scope: Scope;
  patch: Partial<BookState>;
}

interface Timeline {
  history: BookState[];
  at: number;
  /** Setting being dragged or picked now. Its next values replace the current step instead of adding one. */
  live: string | null;
}

const SIDES: readonly PageSide[] = ['left', 'right'];
const NO_NUMBERS: PageNumbersState = { left: false, right: false };

/** `null` when there are no text boxes. */
const isWrapped = (list: TextBox[]) => (list.length > 0 ? list.every((item) => item.wrap) : null);

/** The book, its undo history and everything the toolbar can change in it. */
export function useBookEditor() {
  const [{ history, at, live }, setTimeline] = useState<Timeline>({ history: [START], at: 0, live: null });
  const [copied, setCopied] = useState<TextStyle | null>(null);
  const [replacement, setReplacement] = useState<Replacement | null>(null);
  /** Replacement of a live change. It is only asked when the gesture ends. */
  const liveReplacement = useRef<Replacement | null>(null);

  const state = history[at];
  const { boxes, numbers, selected, card } = state;
  const current = boxes.find((item) => item.id === selected);
  const others = boxes.filter((item) => item.id !== selected);

  /** Any edit also ends a pending style copy. Edits that change nothing do not create an undo step. */
  const save = (patch: Partial<BookState>, liveSetting: string | null = null) => {
    setCopied(null);
    const next = { ...state, ...patch };
    if (JSON.stringify(next) === JSON.stringify(state)) return;
    const step = liveSetting !== null && liveSetting === live ? at : at + 1;
    setTimeline({ history: [...history.slice(0, step), next], at: step, live: liveSetting });
  };

  const saveOrAsk = (ask: boolean, subject: string, patch: Partial<BookState>, scope: Scope = 'book') =>
    ask ? setReplacement({ subject, scope, patch }) : save(patch);

  const move = (step: number) => {
    setCopied(null);
    setTimeline({ history, at: Math.min(history.length - 1, Math.max(0, at + step)), live: null });
  };

  /** Selecting is not an edit, so it does not create an undo step. */
  const focus = useCallback((id: number | null, index?: number) => {
    setTimeline((timeline) => ({
      ...timeline,
      live: null,
      history: timeline.history.map((entry, i) =>
        i === timeline.at ? { ...entry, selected: id, card: index ?? entry.card } : entry,
      ),
    }));
  }, []);

  const cancelCopy = useCallback(() => setCopied(null), []);

  /** Clicking a box selects it, or gives it the copied style. */
  const pressBox = (id: number) => {
    if (!copied) return focus(id);
    save({ boxes: boxes.map((item) => (item.id === id ? { ...item, style: copied } : item)), selected: id });
  };

  /** Without a selection the change reaches every box. The + and - buttons keep the differences, so they never ask. */
  const changeStyle = (change: StyleChange, isLive = false) => {
    const patch = {
      boxes: boxes.map((item) =>
        !current || item.id === selected
          ? { ...item, style: { ...item.style, ...(typeof change === 'function' ? change(item.style) : change) } }
          : item,
      ),
    };
    const replaced =
      current || typeof change === 'function'
        ? undefined
        : STYLE_KEYS.find((key) => key in change && !(key in sharedStyle(boxes)));
    if (!replaced) return save(patch, isLive ? Object.keys(change).join() : null);

    const ask: Replacement = { subject: STYLE_NAMES[replaced], scope: 'book', patch };
    if (isLive) liveReplacement.current = ask;
    else setReplacement(ask);
  };

  const endChange = () => {
    if (liveReplacement.current) setReplacement(liveReplacement.current);
    liveReplacement.current = null;
    setTimeline((timeline) => (timeline.live === null ? timeline : { ...timeline, live: null }));
  };

  const changeWrap = (on: boolean, target: WrapTarget) => {
    const isTarget = (item: TextBox) =>
      target === 'book' || (target === 'spread' ? item.card === card : item.id === selected);
    const wraps = (list: TextBox[]) => list.map((item) => item.wrap);
    const ask = target === 'book' && wouldReplace(wraps(boxes), wraps(others), on, false);
    saveOrAsk(ask, 'text wrap', {
      boxes: boxes.map((item) => (isTarget(item) ? { ...item, wrap: on } : item)),
    });
  };

  const allNumbers = SPREADS.map((index) => numbers[index]);

  /** Without a selection, a side counts as on only when every spread shows it. */
  const shown: PageNumbersState = current
    ? numbers[card]
    : { left: allNumbers.every((sides) => sides.left), right: allNumbers.every((sides) => sides.right) };

  const setAllNumbers = (update: (sides: PageNumbersState) => PageNumbersState) => ({
    numbers: Object.fromEntries(SPREADS.map((index) => [index, update(numbers[index])])),
  });

  const changeNumbers = (next: PageNumbersState, from: 'button' | 'menu') => {
    // The button sets both pages, so it asks before replacing a spread that shows only one number.
    const replacesOnePage = (list: PageNumbersState[]) =>
      from === 'button' && list.some((sides) => sides.left !== sides.right);

    if (current) {
      const patch = { numbers: { ...numbers, [card]: next } };
      return saveOrAsk(replacesOnePage([numbers[card]]), 'page numbers', patch, 'spread');
    }

    // Only the pages that changed are replaced, the other ones keep their differences.
    const changed = SIDES.filter((side) => next[side] !== shown[side]);
    const pagesDiffer = changed.some((side) => {
      const values = allNumbers.map((sides) => sides[side]);
      return wouldReplace(values, values, next[side], false);
    });
    const patch = Object.fromEntries(changed.map((side) => [side, next[side]]));
    saveOrAsk(
      pagesDiffer || replacesOnePage(allNumbers),
      'page numbers',
      setAllNumbers((sides) => ({ ...sides, ...patch })),
    );
  };

  const applyNumbers = () => {
    const rest = SPREADS.filter((index) => index !== card).map((index) => numbers[index]);
    const ask = wouldReplace(allNumbers, rest, numbers[card], NO_NUMBERS);
    saveOrAsk(ask, 'page numbers', setAllNumbers(() => numbers[card]));
  };

  const applyStyle = (scope: Scope) => {
    // A copied style can also be applied after opening another spread, with nothing selected.
    const style = copied ?? current?.style;
    if (!style) return;
    setCopied(null);
    const styles = (list: TextBox[]) => list.map((item) => item.style);
    const ask = scope === 'book' && wouldReplace(styles(boxes), styles(others), style, STYLE);
    saveOrAsk(ask, 'text style', {
      boxes: boxes.map((item) => (scope === 'book' || item.card === card ? { ...item, style } : item)),
    });
  };

  const addText = () => {
    const id = Math.max(0, ...boxes.map((item) => item.id)) + 1;
    const added: TextBox = {
      id,
      card,
      x: current?.x ?? 32,
      y: Math.min(430, (current?.y ?? 90) + 30),
      width: current?.width ?? 310,
      text: 'New text',
      style: current?.style ?? STYLE,
      wrap: false,
    };
    save({ boxes: [...boxes, added], selected: id });
  };

  const toolbar: EditTextToolbarProps = {
    value: current?.style ?? sharedStyle(boxes),
    onChange: changeStyle,
    onChangeEnd: endChange,
    hasSelection: current !== undefined,
    wrapText: {
      box: current?.wrap ?? null,
      spread: isWrapped(boxes.filter((item) => item.card === card)),
      book: isWrapped(boxes),
    },
    onWrapTextChange: changeWrap,
    pageNumbers: shown,
    onPageNumbersChange: changeNumbers,
    onApplyPageNumbers: applyNumbers,
    copyingStyle: copied !== null,
    onCopyStyle: () => setCopied(copied ? null : (current?.style ?? null)),
    onApplyStyle: applyStyle,
    onAddText: addText,
    onDelete: () => save({ boxes: others, selected: null }),
    onUndo: () => move(-1),
    onRedo: () => move(1),
    canUndo: at > 0,
    canRedo: at < history.length - 1,
  };

  return {
    state,
    toolbar,
    replacement,
    focus,
    pressBox,
    cancelCopy,
    saveBoxes: (next: TextBox[]) => save({ boxes: next }),
    cancelReplacement: () => setReplacement(null),
    confirmReplacement: () => {
      if (replacement) save(replacement.patch);
      setReplacement(null);
    },
  };
}
