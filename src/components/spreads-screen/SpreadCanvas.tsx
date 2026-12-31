import { useLayoutEffect, useRef, useState } from 'react';
import { BookTextBox } from './BookTextBox';
import { CARDS, SPREADS, type BookState, type TextBox } from './book';
import { image } from './image';
import { PICTURE, SPREAD, isOutside } from './layout';
import { Thumbnail } from './Thumbnail';
import { useBoxDrag } from './useBoxDrag';

/** Space of the canvas around the spread, as in the Figma screen. */
const MARGIN = { x: 53, y: 45 };

/** Below this width the zoom buttons go under the spread, so the spread can use the full width. */
const NARROW = 600;

const ZOOM = { min: 0.5, max: 2, step: 0.25 };

interface SpreadCanvasProps {
  state: BookState;
  /** A copied style waits for a box, so boxes do not move. */
  copying: boolean;
  /** Ids of the text boxes that leave the safe zone. */
  outside: number[];
  onOutsideChange: (update: (previous: number[]) => number[]) => void;
  onSelect: (id: number) => void;
  onPress: (id: number) => void;
  onBoxesChange: (boxes: TextBox[]) => void;
}

export function SpreadCanvas({
  state,
  copying,
  outside,
  onOutsideChange,
  onSelect,
  onPress,
  onBoxesChange,
}: SpreadCanvasProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(863);
  const [zoom, setZoom] = useState(1);
  const [fontLoads, setFontLoads] = useState(0);
  const { boxes, startDrag, moveDrag, endDrag, cancelDrag } = useBoxDrag(state.boxes, onBoxesChange);

  const { card, numbers, selected } = state;
  const open = CARDS[card];
  const isNarrow = width < NARROW;
  const fit = Math.min(1, (width - (isNarrow ? 24 : MARGIN.x * 2)) / SPREAD.width);
  const scale = fit * zoom;
  const height = SPREAD.height * fit + (isNarrow ? 132 : MARGIN.y * 2);

  useLayoutEffect(() => {
    if (!areaRef.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(areaRef.current);
    return () => observer.disconnect();
  }, []);

  // The browser only loads a font when a text uses it, and the text can change height then.
  useLayoutEffect(() => {
    const checkAgain = () => setFontLoads((count) => count + 1);
    document.fonts.addEventListener('loadingdone', checkAgain);
    return () => document.fonts.removeEventListener('loadingdone', checkAgain);
  }, []);

  // Runs on every move, because the text height is only known after the browser draws it.
  useLayoutEffect(() => {
    const items = [...(bookRef.current?.querySelectorAll<HTMLElement>('.box') ?? [])];
    const next = items.filter(isOutside).map((item) => Number(item.dataset.id));
    onOutsideChange((previous) => (previous.join() === next.join() ? previous : next));
  }, [boxes, fontLoads, onOutsideChange]);

  const changeZoom = (step: number) => setZoom(Math.min(ZOOM.max, Math.max(ZOOM.min, zoom + step)));

  return (
    <div ref={areaRef} className={isNarrow ? 'canvas-area narrow' : 'canvas-area'} style={{ height }}>
      <div className="canvas">
        <div className="sheet" style={{ width: SPREAD.width * scale, height: SPREAD.height * scale }}>
          <div ref={bookRef} className="book" style={{ transform: `scale(${scale})` }}>
            {/* Every spread stays in the page, so its text can be checked while another one is open. */}
            {SPREADS.map((index) => (
              <section key={index} className="open-spread" hidden={index !== card} aria-label={CARDS[index].name}>
                <div className="safe left" />
                <div className="safe right" />
                <div className="fold" />
                {index === PICTURE.card && (
                  <img
                    className="picture"
                    src={image('picture.png')}
                    alt="Milo tucks the bear into bed"
                    style={{ left: PICTURE.x, top: PICTURE.y, width: PICTURE.width, height: PICTURE.height }}
                  />
                )}
                {boxes
                  .filter((item) => item.card === index)
                  .map((item) => (
                    <BookTextBox
                      key={item.id}
                      box={item}
                      selected={item.id === selected}
                      outside={outside.includes(item.id)}
                      onPress={() => onPress(item.id)}
                      onDragStart={(event) => {
                        if (copying || event.button !== 0) return;
                        onSelect(item.id);
                        startDrag(event, item);
                      }}
                      onDragMove={moveDrag}
                      onDragEnd={endDrag}
                      onDragCancel={cancelDrag}
                    />
                  ))}
                {numbers[index].left && <span className="number left">{CARDS[index].first}</span>}
                {numbers[index].right && <span className="number right">{CARDS[index].first + 1}</span>}
              </section>
            ))}
            {open.kind !== 'spread' && (
              <section className={`open-spread preview ${open.kind}`} aria-label={open.name}>
                <Thumbnail kind={open.kind} />
              </section>
            )}
          </div>
        </div>
      </div>
      <div className="zoom">
        <button
          type="button"
          aria-label="Zoom out"
          disabled={zoom <= ZOOM.min}
          onClick={() => changeZoom(-ZOOM.step)}
        />
        <button
          type="button"
          aria-label="Zoom in"
          disabled={zoom >= ZOOM.max}
          onClick={() => changeZoom(ZOOM.step)}
        />
        <button type="button" aria-label="Fit to view" onClick={() => setZoom(1)} />
      </div>
    </div>
  );
}
