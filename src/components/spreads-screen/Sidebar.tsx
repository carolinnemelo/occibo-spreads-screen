import { useEffect, useRef } from 'react';
import { CARDS, SPREADS } from './book';
import { image } from './image';
import { Thumbnail } from './Thumbnail';

interface SidebarProps {
  current: number;
  /** Card indexes that need review. */
  review: number[];
  onOpen: (index: number) => void;
  onClose: () => void;
}

export function Sidebar({ current, review, onOpen, onClose }: SidebarProps) {
  const listRef = useRef<HTMLDivElement>(null);
  // The title page and the front matter are always done.
  const done = 2 + SPREADS.length - review.length;

  useEffect(() => {
    const list = listRef.current;
    const card = list?.children[current] as HTMLElement | undefined;
    if (!list || !card) return;
    const bottom = card.offsetTop + card.offsetHeight + 56 - list.clientHeight;
    if (card.offsetTop < list.scrollTop) list.scrollTop = card.offsetTop;
    else if (current > 5 && bottom > list.scrollTop) list.scrollTop = bottom;
  }, [current]);

  return (
    <nav className="panel" aria-label="Spreads">
      <h2>
        Milo and the Bear
        <button type="button" className="toggle-panel" aria-label="Hide spreads" onClick={onClose}>
          <img src={image('collapse.svg')} alt="" />
        </button>
      </h2>
      <p className="summary">
        <span>SPREADS</span>
        {done} of {CARDS.length} done
        {review.length > 0 && (
          <strong>
            <img src={image('alert.svg')} alt="" />
            {review.length} {review.length === 1 ? 'needs' : 'need'} review
          </strong>
        )}
      </p>
      <div ref={listRef} className="cards">
        {CARDS.map(({ kind, name, pages }, index) => (
          <button
            key={name}
            type="button"
            className={`card ${kind}`}
            aria-current={index === current}
            onClick={() => onOpen(index)}
          >
            <Thumbnail kind={kind} />
            <span className="info">
              <span className="name">
                {name}
                {review.includes(index) && <em className="tag">Review needed</em>}
                {kind === 'locked' && (
                  <em className="tag grey">
                    <img src={image('lock-small.svg')} alt="" />
                    Locked
                  </em>
                )}
              </span>
              <span className="pages">{pages}</span>
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
