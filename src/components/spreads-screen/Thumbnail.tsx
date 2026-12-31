import type { CardKind } from './book';
import { image } from './image';

const IMAGES = { title: image('title-thumb.svg'), front: image('front-thumb.svg'), spread: image('text-thumb.svg') };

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
        <img src={image('lock.svg')} alt="" />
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
