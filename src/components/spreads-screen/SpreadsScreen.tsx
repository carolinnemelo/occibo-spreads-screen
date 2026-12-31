import { useEffect, useState } from 'react';
import { EditTextToolbar } from '../edit-text-toolbar';
import { CARDS, SPREADS } from './book';
import { Header } from './Header';
import { Heading } from './Heading';
import { image } from './image';
import { ReplaceDialog } from './ReplaceDialog';
import { Sidebar } from './Sidebar';
import { SpreadCanvas } from './SpreadCanvas';
import { useBookEditor } from './useBookEditor';
import './spreads-screen.css';

/** A click anywhere else clears the selection. */
const KEEPS_SELECTION = '.ett-shell, .box, .panel, .toggle-panel, .zoom, .next, .ett-dialog';

export function SpreadsScreen() {
  const editor = useBookEditor();
  const { focus, cancelCopy } = editor;
  const { boxes, card } = editor.state;
  const copying = editor.toolbar.copyingStyle;
  const [outside, setOutside] = useState<number[]>([]);
  /** `null` follows the screen: the list is open on a wide one and closed on a narrow one. */
  const [panelOpen, setPanelOpen] = useState<boolean | null>(null);

  const review = SPREADS.filter((index) => boxes.some((item) => item.card === index && outside.includes(item.id)));
  const closeFloatingPanel = () => setPanelOpen((open) => (open ? null : open));

  useEffect(() => {
    const clearOnOutsideClick = (event: MouseEvent) => {
      // The path still has the elements that the click removed from the page.
      const path = event.composedPath().filter((node): node is Element => node instanceof Element);
      if (!path.some((node) => node.matches('.panel, .toggle-panel'))) closeFloatingPanel();
      if (path.some((node) => node.matches(KEEPS_SELECTION))) return;
      cancelCopy();
      focus(null);
    };
    const cancelOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && cancelCopy();
    document.addEventListener('click', clearOnOutsideClick);
    document.addEventListener('keydown', cancelOnEscape);
    return () => {
      document.removeEventListener('click', clearOnOutsideClick);
      document.removeEventListener('keydown', cancelOnEscape);
    };
  }, [cancelCopy, focus]);

  const openCard = (index: number) => {
    closeFloatingPanel();
    if (index !== card) focus(null, index);
  };

  const className = [
    'screen',
    copying && 'copying',
    panelOpen === true && 'panel-open',
    panelOpen === false && 'panel-closed',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="screen-container">
      <div className={className}>
        <Header />
        <Sidebar current={card} review={review} onOpen={openCard} onClose={() => setPanelOpen(false)} />

        <main>
          <Heading title={CARDS[card].name} onOpenPanel={() => setPanelOpen(true)} />
          <EditTextToolbar
            {...editor.toolbar}
            canAddText={CARDS[card].kind === 'spread'}
            note="57 story pages · 68–76 recommended"
          />
          <SpreadCanvas
            state={editor.state}
            copying={copying}
            outside={outside}
            onOutsideChange={setOutside}
            onSelect={focus}
            onPress={editor.pressBox}
            onBoxesChange={editor.saveBoxes}
          />
          <p className="disclaimer">AI can make mistakes. Check each illustration.</p>
        </main>

        <footer>
          <span className="back">
            <img src={image('back.svg')} alt="" />
            Back to chapters
          </span>
          <button
            type="button"
            className="next"
            disabled={card === CARDS.length - 1}
            onClick={() => openCard(card + 1)}
          >
            Next Spread
            <img src={image('next.svg')} alt="" />
          </button>
        </footer>

        {editor.replacement && (
          <ReplaceDialog
            subject={editor.replacement.subject}
            scope={editor.replacement.scope}
            onCancel={editor.cancelReplacement}
            onReplace={editor.confirmReplacement}
          />
        )}
      </div>
    </div>
  );
}
