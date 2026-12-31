import type { ButtonHTMLAttributes, ComponentType, ReactNode } from 'react';
import { MinusIcon, PlusIcon, StepperMinusIcon, StepperPlusIcon } from './icons';
import { MIXED_NUMBER, SIZE, type MenuOption } from './options';
import { clamp, cx } from './utils';

interface ToolButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  icon?: ComponentType;
  tooltip?: boolean;
}

/** Icon button. `aria-pressed` and `aria-expanded` drive its look. */
export function ToolButton({
  label,
  icon: IconComponent,
  tooltip = true,
  children,
  className,
  ...props
}: ToolButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cx('ett-button', className)}
      data-toolbar-item
      {...props}
    >
      {IconComponent && <IconComponent />}
      {children}
      {tooltip && <Tooltip>{label}</Tooltip>}
    </button>
  );
}

export const Tooltip = ({ children }: { children: string }) => (
  <span className="ett-tooltip" aria-hidden="true">
    {children}
  </span>
);

interface SwitchListProps<Value extends string> {
  options: readonly MenuOption<Value>[];
  state: Record<Value, boolean | null>;
  onChange: (enabled: boolean, value: Value) => void;
}

export const SwitchList = <Value extends string>({ options, state, onChange }: SwitchListProps<Value>) => (
  <>
    {options.map(({ value, label, icon: OptionIcon }) => (
      <label key={value} className="ett-menu-item">
        <OptionIcon />
        {label}
        <input
          type="checkbox"
          role="switch"
          className="ett-switch ett-switch--small"
          disabled={state[value] === null}
          checked={state[value] ?? false}
          onChange={(event) => onChange(event.target.checked, value)}
        />
      </label>
    ))}
  </>
);

interface StepperProps {
  label: string;
  value: number | undefined;
  step: number;
  onStep: (delta: number) => void;
}

export function Stepper({ label, value, step, onStep }: StepperProps) {
  return (
    <div className="ett-spacing-row">
      {label}
      <div className="ett-stepper" role="group" aria-label={`${label} spacing`}>
        <button type="button" aria-label={`Decrease ${label}`} onClick={() => onStep(-step)}>
          <StepperMinusIcon />
        </button>
        <output>{value ?? MIXED_NUMBER}</output>
        <button type="button" aria-label={`Increase ${label}`} onClick={() => onStep(step)}>
          <StepperPlusIcon />
        </button>
      </div>
    </div>
  );
}

interface SizeFieldProps {
  value: number | undefined;
  disabled: boolean;
  onChange: (value: number) => void;
  onStep: (delta: number) => void;
}

export function SizeField({ value, disabled, onChange, onStep }: SizeFieldProps) {
  const shown = String(value ?? MIXED_NUMBER);

  const commit = (input: HTMLInputElement) => {
    const typed = Number(input.value);
    // Shows the current size again until the change is accepted.
    input.value = shown;
    if (!typed) return;
    const size = clamp(typed, SIZE.min, SIZE.max);
    if (size !== value) onChange(size);
  };

  return (
    <>
      <ToolButton
        label="Decrease size"
        icon={MinusIcon}
        tooltip={false}
        disabled={disabled || (value !== undefined && value <= SIZE.min)}
        onClick={() => onStep(-1)}
      />
      <input
        // Remounts when the size changes from outside, so typing stays free until commit.
        key={shown}
        className="ett-size"
        aria-label="Font size"
        inputMode="decimal"
        disabled={disabled}
        defaultValue={shown}
        onFocus={(event) => event.currentTarget.select()}
        onBlur={(event) => commit(event.currentTarget)}
        onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
      />
      <ToolButton
        label="Increase size"
        icon={PlusIcon}
        tooltip={false}
        disabled={disabled || (value !== undefined && value >= SIZE.max)}
        onClick={() => onStep(1)}
      />
    </>
  );
}

/** Every group after the first one draws its own separator (see the CSS). */
export const Group = ({ children }: { children: ReactNode }) => <div className="ett-group">{children}</div>;
