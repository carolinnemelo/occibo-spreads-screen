export type TextAlign = 'left' | 'center' | 'right' | 'justify';

/** Where an action applies: the current spread or the whole book. */
export type Scope = 'spread' | 'book';

export type WrapTarget = 'box' | Scope;

/** What is wrapped: the selected text box, the spread, the book. `null` means there is no box there. */
export type WrapState = Record<WrapTarget, boolean | null>;

export type PageSide = 'left' | 'right';

/** Which pages show a number. */
export type PageNumbersState = Record<PageSide, boolean>;

export interface TextStyle {
  font: string;
  size: number;
  align: TextAlign;
  color: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  lineHeight: number;
  letterSpacing: number;
  paragraphSpacing: number;
  /** 0 to 100 */
  opacity: number;
  /** `null` means no background */
  background: string | null;
  shadow: boolean;
}

/** New values, or a function that works them out for each text box (the + and - buttons). */
export type StyleChange = Partial<TextStyle> | ((style: TextStyle) => Partial<TextStyle>);

export interface EditTextToolbarProps {
  /** Style of the selected text box, or what all boxes have in common. A missing key means they differ. */
  value: Partial<TextStyle>;
  /** `live` is true while the person drags a slider or picks a color. Those changes are one single edit. */
  onChange: (change: StyleChange, live?: boolean) => void;
  /** The live changes ended. */
  onChangeEnd: () => void;
  /** Without a selected text box, every change applies to the whole book. */
  hasSelection: boolean;

  wrapText: WrapState;
  onWrapTextChange: (enabled: boolean, target: WrapTarget) => void;

  /** Pages of the current spread. Without a selection, a page is on only when every spread shows it. */
  pageNumbers: PageNumbersState;
  /** `from` is the # button, which sets both pages at once, or one switch of its menu. */
  onPageNumbersChange: (next: PageNumbersState, from: 'button' | 'menu') => void;
  /** Copies the page numbers of the current spread to the whole book. */
  onApplyPageNumbers: () => void;

  /** True while the copied style waits for the text box that will receive it. */
  copyingStyle: boolean;
  onCopyStyle: () => void;
  onApplyStyle: (scope: Scope) => void;

  onAddText: () => void;
  canAddText?: boolean;
  onDelete: () => void;

  onUndo: () => void;
  onRedo: () => void;
  canUndo?: boolean;
  canRedo?: boolean;

  /** Text on the right of the line under the bar, for example the number of pages. */
  note?: string;
}
