import { Fragment, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Group, LiveInput, SizeField, Stepper, SwitchList, ToolButton, Tooltip } from './controls';
import { Dropdown } from './Dropdown';
import {
  AddTextIcon,
  AlignIcon,
  CheckIcon,
  ChevronDownIcon,
  LayersIcon,
  MoreIcon,
  PageNumbersIcon,
  RedoIcon,
  SpacingIcon,
  TextBoxIcon,
  TextStyleIcon,
  TrashIcon,
  UndoIcon,
  WrapTextIcon,
} from './icons';
import {
  ALIGNMENTS,
  COLLAPSIBLE,
  FONTS,
  FORMATS,
  MIXED,
  PAGES,
  SCOPES,
  SIZE,
  SPACINGS,
  TOOLS,
  type ToolId,
} from './options';
import { TextEffects } from './TextEffects';
import type { EditTextToolbarProps } from './types';
import { useOverflow } from './useOverflow';
import { clamp, moveFocus } from './utils';
import './edit-text-toolbar.css';

type MenuId = 'font' | 'align' | 'spacing' | 'style' | 'wrap' | 'pages' | 'more';

export function EditTextToolbar({
  value,
  onChange,
  onChangeEnd,
  hasSelection,
  wrapText,
  onWrapTextChange,
  pageNumbers,
  onPageNumbersChange,
  onApplyPageNumbers,
  copyingStyle,
  onCopyStyle,
  onApplyStyle,
  onAddText,
  canAddText = true,
  onDelete,
  onUndo,
  onRedo,
  canUndo = true,
  canRedo = true,
  note,
}: EditTextToolbarProps) {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const hiddenCount = useOverflow(toolbarRef);
  const hidden: readonly ToolId[] = COLLAPSIBLE.slice(COLLAPSIBLE.length - hiddenCount);
  /** An open menu that moves into More opens More instead. */
  const visibleMenu = hidden.includes(openMenu as ToolId) ? 'more' : openMenu;

  useEffect(() => {
    if (!openMenu) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      const dropdown = toolbarRef.current?.querySelector('[aria-expanded="true"]')?.parentElement;
      if (!dropdown?.contains(event.target as Node)) setOpenMenu(null);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [openMenu]);

  const menu = (id: MenuId) => ({
    open: visibleMenu === id,
    onToggle: () => setOpenMenu(visibleMenu === id ? null : id),
  });

  /** Runs a menu action, closes the menu and gives focus back to its button. More stays open. */
  const choose = (action: () => void) => {
    action();
    if (visibleMenu === 'more') return;
    toolbarRef.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
    setOpenMenu(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const isToolbarItem = (event.target as HTMLElement).hasAttribute('data-toolbar-item');
    if (!isToolbarItem || (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft')) return;
    event.preventDefault();
    moveFocus(event.currentTarget, '[data-toolbar-item]:not(:disabled)', event.key === 'ArrowRight' ? 1 : -1);
  };

  const noBox = !hasSelection;
  /** The book has no text boxes, so there is nothing to style. */
  const noText = wrapText.book === null;
  const bothPages = pageNumbers.left && pageNumbers.right;
  const isWrapped = (noBox ? wrapText.book : wrapText.box) ?? false;

  const alignIcon =
    ALIGNMENTS.find((option) => option.value !== 'left' && option.value === value.align)?.icon ?? AlignIcon;

  /* Options used both in the bar and in the More menu */

  const sizeField = (
    <SizeField
      value={value.size}
      disabled={noText}
      onChange={(size) => onChange({ size })}
      onStep={(delta) => onChange((style) => ({ size: clamp(style.size + delta, SIZE.min, SIZE.max) }))}
    />
  );

  const colorButton = (
    <label className="ett-button">
      <LiveInput
        type="color"
        aria-label="Text color"
        data-toolbar-item
        disabled={noText}
        value={value.color ?? '#000000'}
        onLive={(color) => onChange({ color }, true)}
        onEnd={onChangeEnd}
      />
      <span className="ett-color-dot" style={value.color ? { background: value.color } : undefined} />
      <Tooltip>Text color</Tooltip>
    </label>
  );

  const alignOptions = ALIGNMENTS.map(({ value: align, label, icon: OptionIcon }) => (
    <button
      key={align}
      type="button"
      role="menuitemradio"
      aria-label={label}
      aria-checked={align === value.align}
      onClick={() => choose(() => onChange({ align }))}
    >
      <OptionIcon />
    </button>
  ));

  const spacingOptions = SPACINGS.map(({ key, label, min, max, step }) => (
    <Stepper
      key={key}
      label={label}
      step={step}
      value={value[key]}
      onStep={(delta) => onChange((style) => ({ [key]: clamp(style[key] + delta, min, max) }))}
    />
  ));

  const formatButtons = FORMATS.map(({ key, label, icon }) => (
    <ToolButton
      key={key}
      label={label}
      icon={icon}
      disabled={noText}
      aria-pressed={value[key] ?? 'mixed'}
      onClick={() => onChange({ [key]: !value[key] })}
    />
  ));

  const styleOptions = SCOPES.map(({ value: scope, label, icon: ScopeIcon }) => (
    <button
      key={scope}
      type="button"
      role="menuitem"
      className="ett-menu-item"
      disabled={noBox && !copyingStyle}
      onClick={() => choose(() => onApplyStyle(scope))}
    >
      <ScopeIcon />
      {label}
    </button>
  ));

  const pageOptions = (
    <>
      <SwitchList
        options={PAGES}
        state={pageNumbers}
        onChange={(enabled, side) => onPageNumbersChange({ ...pageNumbers, [side]: enabled }, 'menu')}
      />
      <button
        type="button"
        className="ett-menu-item"
        disabled={noBox}
        onClick={() => choose(onApplyPageNumbers)}
      >
        <LayersIcon />
        Apply to all spreads
      </button>
    </>
  );

  const tools: Record<ToolId, ReactNode> = {
    history: (
      <>
        <ToolButton label="Undo" icon={UndoIcon} disabled={!canUndo} onClick={onUndo} />
        <ToolButton label="Redo" icon={RedoIcon} disabled={!canRedo} onClick={onRedo} />
      </>
    ),
    font: (
      <Dropdown
        {...menu('font')}
        disabled={noText}
        label="Font"
        role="menu"
        width={160}
        className="ett-popover--font"
        tooltip={false}
        triggerClassName="ett-button--font"
        trigger={
          <>
            <span className="ett-font-name">{value.font ?? MIXED}</span>
            <ChevronDownIcon />
          </>
        }
      >
        {FONTS.map(({ name, previewSize }) => (
          <button
            key={name}
            type="button"
            role="menuitemradio"
            aria-checked={name === value.font}
            className="ett-menu-item"
            style={{ fontFamily: `'${name}', sans-serif`, fontSize: previewSize }}
            onClick={() => choose(() => onChange({ font: name }))}
          >
            {name}
            {name === value.font && <CheckIcon />}
          </button>
        ))}
      </Dropdown>
    ),
    size: sizeField,
    align: (
      <Dropdown
        {...menu('align')}
        disabled={noText}
        label="Align"
        role="menu"
        width={128}
        className="ett-popover--align"
        icon={alignIcon}
      >
        {alignOptions}
      </Dropdown>
    ),
    spacing: (
      <Dropdown
        {...menu('spacing')}
        disabled={noText}
        label="Spacing"
        role="dialog"
        width={173}
        className="ett-popover--spacing"
        icon={SpacingIcon}
      >
        <p className="ett-title">Spacing</p>
        {spacingOptions}
      </Dropdown>
    ),
    color: colorButton,
    format: formatButtons,
    text: (
      <ToolButton
        label="Add text"
        icon={AddTextIcon}
        tooltip={false}
        className="ett-button--text"
        disabled={!canAddText}
        onClick={onAddText}
      >
        Text
      </ToolButton>
    ),
    style: (
      <Dropdown
        {...menu('style')}
        label="Apply text style"
        role="menu"
        width={184}
        className="ett-popover--scope"
        icon={TextStyleIcon}
        disabled={noBox && !copyingStyle}
        action={{ active: copyingStyle, onClick: onCopyStyle }}
      >
        <p className="ett-title">Apply text style</p>
        {styleOptions}
      </Dropdown>
    ),
    wrap: (
      <Dropdown
        {...menu('wrap')}
        label="Wrap text"
        role="dialog"
        width={184}
        className="ett-popover--scope"
        icon={WrapTextIcon}
        disabled={noText}
        action={{
          active: isWrapped,
          onClick: () => onWrapTextChange(!isWrapped, noBox ? 'book' : 'box'),
        }}
      >
        <p className="ett-title">Wrap text</p>
        <SwitchList options={SCOPES} state={wrapText} onChange={onWrapTextChange} />
      </Dropdown>
    ),
    pages: (
      <Dropdown
        {...menu('pages')}
        label="Page numbers"
        role="dialog"
        width={184}
        className="ett-popover--scope"
        icon={PageNumbersIcon}
        action={{
          active: pageNumbers.left || pageNumbers.right,
          onClick: () => onPageNumbersChange({ left: !bothPages, right: !bothPages }, 'button'),
        }}
      >
        <p className="ett-title">Page numbers</p>
        {pageOptions}
      </Dropdown>
    ),
    delete: (
      <ToolButton label="Delete" icon={TrashIcon} disabled={noBox} onClick={onDelete} />
    ),
  };

  /** The same tools inside the More menu, with their options already open. */
  const sections: Partial<Record<ToolId, ReactNode>> = {
    text: (
      <section className="ett-list">
        <button type="button" className="ett-menu-item" disabled={!canAddText} onClick={onAddText}>
          <AddTextIcon />
          Add text
        </button>
      </section>
    ),
    pages: (
      <section className="ett-list">
        <p className="ett-row">Page numbers</p>
        {pageOptions}
      </section>
    ),
    // The other tools change text, so they need at least one text box.
    ...(!noText && {
      size: (
        <section>
          <div className="ett-row">
            Size
            <div className="ett-inline">{sizeField}</div>
          </div>
        </section>
      ),
      align: (
        <section>
          <div className="ett-row">
            Align
            <div className="ett-inline ett-align">{alignOptions}</div>
          </div>
        </section>
      ),
      spacing: (
        <section className="ett-list">
          <p className="ett-row">Spacing</p>
          {spacingOptions}
        </section>
      ),
      color: (
        <section>
          <div className="ett-row">
            Text color
            {colorButton}
          </div>
        </section>
      ),
      format: (
        <section>
          <div className="ett-row">
            Format
            <div className="ett-inline">{formatButtons}</div>
          </div>
        </section>
      ),
      style: (
        <section className="ett-list">
          <p className="ett-row">Apply text style</p>
          <button
            type="button"
            className="ett-menu-item"
            disabled={noBox && !copyingStyle}
            onClick={() => {
              onCopyStyle();
              // Closes, so the text box that receives the style can be clicked.
              setOpenMenu(null);
            }}
          >
            <TextBoxIcon />
            Another text box
          </button>
          {styleOptions}
        </section>
      ),
      wrap: (
        <section className="ett-list">
          <label className="ett-row">
            Wrap text
            {!noBox && (
              <input
                type="checkbox"
                role="switch"
                className="ett-switch ett-switch--small"
                checked={isWrapped}
                onChange={(event) => onWrapTextChange(event.target.checked, 'box')}
              />
            )}
          </label>
          <SwitchList options={SCOPES} state={wrapText} onChange={onWrapTextChange} />
        </section>
      ),
    }),
  };

  return (
    <div className="ett-shell">
      <div ref={toolbarRef} role="toolbar" aria-label="Edit text" className="ett" onKeyDown={handleKeyDown}>
        {TOOLS.filter((id) => !hidden.includes(id)).map((id) => (
          <Group key={id}>{tools[id]}</Group>
        ))}

        <Group>
          <Dropdown
            {...menu('more')}
            disabled={noText && hiddenCount === 0}
            label="More"
            role="dialog"
            width={280}
            className="ett-popover--more"
            triggerClassName="ett-button--more"
            trigger={<MoreIcon />}
          >
            {!noText && <TextEffects value={value} onChange={onChange} onChangeEnd={onChangeEnd} />}
            {hidden.map((id) => (
              <Fragment key={id}>{sections[id]}</Fragment>
            ))}
          </Dropdown>
        </Group>
      </div>

      <p className="ett-scope" role="status">
        {noBox ? <LayersIcon /> : <TextBoxIcon />}
        {noBox ? 'Editing all spreads' : 'Editing selected text box'}
        {note && <span className="ett-note">{note}</span>}
      </p>
    </div>
  );
}
