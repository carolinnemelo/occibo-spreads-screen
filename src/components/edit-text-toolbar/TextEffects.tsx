import type { CSSProperties } from 'react';
import { AddColorIcon, NoColorIcon } from './icons';
import { BACKGROUNDS, MIXED } from './options';
import type { EditTextToolbarProps } from './types';
import { cx } from './utils';

/** Opacity, background and shadow. These settings are always in the More menu. */
export function TextEffects({ value, onChange }: Pick<EditTextToolbarProps, 'value' | 'onChange'>) {
  const isCustomBackground =
    typeof value.background === 'string' && !BACKGROUNDS.some((option) => option.value === value.background);

  return (
    <>
      <section>
        <div className="ett-row">
          Opacity
          <output>{value.opacity === undefined ? MIXED : `${value.opacity}%`}</output>
        </div>
        <input
          type="range"
          aria-label="Opacity"
          className="ett-slider"
          value={value.opacity ?? 100}
          style={{ '--ett-fill': `${value.opacity ?? 100}%` } as CSSProperties}
          onChange={(event) => onChange({ opacity: Number(event.target.value) })}
        />
      </section>

      <section>
        <div className="ett-row">Text background</div>
        <div className="ett-swatches">
          <button
            type="button"
            className="ett-swatch"
            aria-label="No background"
            aria-pressed={value.background === null}
            onClick={() => onChange({ background: null })}
          >
            <NoColorIcon />
          </button>
          {BACKGROUNDS.map(({ value: background, label }) => (
            <button
              key={background}
              type="button"
              className="ett-swatch"
              aria-label={label}
              aria-pressed={value.background === background}
              style={{ background }}
              onClick={() => onChange({ background })}
            />
          ))}
          <label className={cx('ett-swatch ett-swatch--custom', isCustomBackground && 'is-selected')}>
            <input
              type="color"
              aria-label="Custom background color"
              value={value.background ?? '#ffffff'}
              onChange={(event) => onChange({ background: event.target.value })}
            />
            <AddColorIcon />
          </label>
        </div>
      </section>

      <section>
        <label className="ett-row">
          Text shadow
          <input
            type="checkbox"
            role="switch"
            className="ett-switch"
            checked={value.shadow ?? false}
            onChange={(event) => onChange({ shadow: event.target.checked })}
          />
        </label>
      </section>
    </>
  );
}
