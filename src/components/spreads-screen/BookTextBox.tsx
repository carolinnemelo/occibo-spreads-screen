import type { PointerEvent } from 'react';
import type { TextBox } from './book';
import { wrapShape } from './layout';
import { toCss } from './textStyle';

const HANDLES = ['0 0', '50% 0', '100% 0', '0 50%', '100% 50%', '0 100%', '50% 100%', '100% 100%'];

interface BookTextBoxProps {
  box: TextBox;
  selected: boolean;
  outside: boolean;
  onPress: () => void;
  onDragStart: (event: PointerEvent<HTMLElement>) => void;
  onDragMove: (event: PointerEvent<HTMLElement>) => void;
  onDragEnd: () => void;
  onDragCancel: () => void;
}

export function BookTextBox({
  box,
  selected,
  outside,
  onPress,
  onDragStart,
  onDragMove,
  onDragEnd,
  onDragCancel,
}: BookTextBoxProps) {
  const shape = wrapShape(box);

  return (
    <div
      data-id={box.id}
      className={outside ? 'box outside' : 'box'}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      style={{ left: box.x, top: box.y, width: box.width }}
      onPointerDown={onDragStart}
      onPointerMove={onDragMove}
      onPointerUp={onDragEnd}
      onPointerCancel={onDragCancel}
      onClick={onPress}
      onKeyDown={(event) => event.key === 'Enter' && onPress()}
    >
      <p style={toCss(box.style)}>
        {shape && <span style={shape} />}
        {box.text}
      </p>
      {selected &&
        HANDLES.map((spot) => {
          const [left, top] = spot.split(' ');
          const edge = left === '0' ? 'left' : left === '100%' ? 'right' : undefined;
          return <i key={spot} data-edge={edge} style={{ left, top }} />;
        })}
    </div>
  );
}
