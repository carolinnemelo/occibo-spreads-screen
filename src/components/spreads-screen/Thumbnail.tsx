import type { CardKind } from './book';

const IMAGES = { title: '/images/title-thumb.svg', front: '/images/front-thumb.svg', spread: '/images/text-thumb.svg' };

export function Thumbnail({ kind }: { kind: CardKind }) {
  if (kind === 'missing') {
    return (
      <span className="thumb missing">
        <b>Not generated yet</b>
      </span>
    );
  }
  if (kind === 'locked') {
    return (
      <span className="thumb locked">
        <img src="/images/lock.svg" alt="" />
        Unlocks after payment
      </span>
    );
  }
  return (
    <span className="thumb">
      <img src={IMAGES[kind]} alt="" />
    </span>
  );
}
