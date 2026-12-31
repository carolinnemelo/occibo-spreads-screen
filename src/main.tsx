import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ResizableFrame } from './components/resizable-frame/ResizableFrame';
import { SpreadsScreen } from './components/spreads-screen/SpreadsScreen';
import './global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ResizableFrame>
      <SpreadsScreen />
    </ResizableFrame>
  </StrictMode>,
);
