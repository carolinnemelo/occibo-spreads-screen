import type { PageNumbersState, TextStyle } from '../edit-text-toolbar';

export type CardKind = 'title' | 'front' | 'spread' | 'missing' | 'locked';

export interface Card {
  kind: CardKind;
  name: string;
  pages: string;
  /** Number of the left page. */
  first: number;
}

export interface TextBox {
  id: number;
  /** Index of its card. */
  card: number;
  x: number;
  y: number;
  width: number;
  text: string;
  style: TextStyle;
  wrap: boolean;
}

export interface BookState {
  boxes: TextBox[];
  /** Page numbers of every generated spread, by card index. */
  numbers: Record<number, PageNumbersState>;
  selected: number | null;
  card: number;
}

/** Title page, front matter and 12 spreads: 14 in total. */
export const CARDS: readonly Card[] = [
  { kind: 'title', name: 'Title page', pages: 'Page 1', first: 0 },
  { kind: 'front', name: 'Front matter', pages: 'Pages 2–3', first: 2 },
  ...Array.from({ length: 12 }, (_, i): Card => {
    const first = 4 + i * 2;
    const kind = i < 2 ? 'spread' : i === 2 ? 'missing' : 'locked';
    return { kind, name: `Spread ${i + 1}`, pages: `Pages ${first}–${first + 1}`, first };
  }),
];

export const SPREADS = CARDS.flatMap((card, index) => (card.kind === 'spread' ? [index] : []));

const BOTH: PageNumbersState = { left: true, right: true };

export const STYLE: TextStyle = {
  font: 'Baloo 2',
  size: 20,
  align: 'left',
  color: '#101828',
  bold: false,
  italic: false,
  underline: false,
  lineHeight: 1.5,
  letterSpacing: 0,
  paragraphSpacing: 0,
  opacity: 100,
  background: null,
  shadow: false,
};

const TITLE: TextStyle = { ...STYLE, size: 24, align: 'center', bold: true };

/** Sample book. */
export const START: BookState = {
  boxes: [
    { id: 1, card: 2, x: 48, y: 59, width: 283, text: 'A window on the hill', style: TITLE, wrap: false },
    {
      id: 2,
      card: 2,
      x: 32,
      y: 130,
      width: 310,
      text: 'Milo lived in a small house at the top of a windy hill. Every night, before bed, he put a lamp in the window. “Just in case someone is lost,” he said.',
      style: STYLE,
      wrap: false,
    },
    {
      id: 3,
      card: 2,
      x: 414,
      y: 185,
      width: 305,
      text: 'One night the wind was louder than ever. The trees bent low and the gate went bang, bang, bang. Milo pulled up his blanket. Then he heard a very small knock. He held the lamp up high and opened the door. There, on the step, sat a little bear with rain on his ears. “Is this the house with the lamp?” he asked, very quietly.',
      style: STYLE,
      wrap: false,
    },
    { id: 4, card: 3, x: 48, y: 59, width: 283, text: 'The bear who was lost', style: TITLE, wrap: false },
    {
      id: 5,
      card: 3,
      x: 32,
      y: 197,
      width: 310,
      text: 'Milo wrapped the bear in his warmest blanket and gave him the soft side of the bed.',
      style: STYLE,
      wrap: false,
    },
    {
      id: 6,
      card: 3,
      x: 32,
      y: 313,
      width: 310,
      text: '“Are you far from home?” he asked. The bear nodded, and held his paw tight. “Very far,” he said, and closed his eyes.',
      style: STYLE,
      wrap: true,
    },
    {
      id: 7,
      card: 3,
      x: 452,
      y: 52,
      width: 305,
      text: '“Then tomorrow we will find it,” said Milo. The bear looked at the lamp in the window. It was the light he had followed, all the way up the hill, through the wind and the rain. He yawned a very big yawn for such a small bear. Outside, the wind went quiet, and one by one the stars came back. Inside, the lamp stayed on all night, just in case someone else was lost.',
      style: STYLE,
      wrap: false,
    },
  ],
  numbers: Object.fromEntries(SPREADS.map((index) => [index, BOTH])),
  selected: 5,
  card: 3,
};
