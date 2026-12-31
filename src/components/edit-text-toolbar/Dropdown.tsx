import { useLayoutEffect, useRef, type ComponentType, type KeyboardEvent, type ReactNode } from 'react';
import { ToolButton } from './controls';
import { ChevronDownIcon } from './icons';
import { cx, moveFocus } from './utils';

interface PopoverProps {
  label: string;
  role: 'menu' | 'dialog';
  width: number;
  className?: string;
  children: ReactNode;
}

/** Opens aligned to the left of its button and never passes the right edge of the toolbar. */
function Popover({ label, role, width, className, children }: PopoverProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Runs on every render, because the toolbar can change width while the menu is open.
  useLayoutEffect(() => {
    const popover = ref.current;
    const dropdown = popover?.parentElement;
    const toolbar = popover?.closest<HTMLElement>('.ett');
    if (!popover || !dropdown || !toolbar) return;

    const space = toolbar.offsetWidth - toolbar.clientLeft - dropdown.offsetLeft - width;
    popover.style.left = `${Math.min(0, space)}px`;
    // A tall menu scrolls instead of leaving the window.
    popover.style.maxHeight = `${Math.max(240, window.innerHeight - popover.getBoundingClientRect().top - 16)}px`;
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (role !== 'menu' || !event.key.startsWith('Arrow')) return;
    event.preventDefault();
    const isNext = event.key === 'ArrowDown' || event.key === 'ArrowRight';
    moveFocus(event.currentTarget, 'button', isNext ? 1 : -1);
  };

  return (
    <div
      ref={ref}
      role={role}
      aria-label={label}
      className={cx('ett-popover', className)}
      style={{ width }}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
}

interface DropdownProps extends PopoverProps {
  open: boolean;
  onToggle: () => void;
  icon?: ComponentType;
  /** Replaces the default icon + chevron button content. */
  trigger?: ReactNode;
  triggerClassName?: string;
  tooltip?: boolean;
  disabled?: boolean;
  /** Splits the button: this part acts at once and the chevron opens the menu. */
  action?: { active: boolean; onClick: () => void };
}

export function Dropdown({
  open,
  onToggle,
  icon,
  trigger,
  triggerClassName,
  tooltip,
  disabled,
  action,
  ...popover
}: DropdownProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!open || !ref.current) return;
    if (event.key === 'Escape') {
      onToggle();
      ref.current.querySelector<HTMLElement>('[aria-expanded]')?.focus();
    } else if (event.key === 'ArrowDown' && (event.target as HTMLElement).hasAttribute('aria-expanded')) {
      event.preventDefault();
      moveFocus(ref.current, '.ett-popover button, .ett-popover input', 1);
    }
  };

  return (
    <div ref={ref} className={cx('ett-dropdown', action && 'ett-dropdown--split')} onKeyDown={handleKeyDown}>
      {action && (
        <ToolButton
          label={popover.label}
          icon={icon}
          className="ett-button--action"
          disabled={disabled}
          aria-pressed={action.active}
          onClick={action.onClick}
        />
      )}
      <ToolButton
        label={action ? `${popover.label} options` : popover.label}
        icon={action ? undefined : icon}
        tooltip={action ? false : tooltip}
        className={action ? 'ett-button--chevron' : (triggerClassName ?? 'ett-button--menu')}
        disabled={disabled}
        aria-haspopup={popover.role}
        aria-expanded={open && !disabled}
        onClick={onToggle}
      >
        {trigger ?? <ChevronDownIcon />}
      </ToolButton>
      {open && !disabled && <Popover {...popover} />}
    </div>
  );
}
