import { image } from './image';

export const Heading = ({ title, onOpenPanel }: { title: string; onOpenPanel: () => void }) => (
  <div className="heading">
    <button type="button" className="toggle-panel open" aria-label="Show spreads" onClick={onOpenPanel}>
      <img src={image('collapse.svg')} alt="" />
    </button>
    <h1>{title}</h1>
    <img src={image('info.svg')} alt="" />
    <span className="pill saved">Auto save on</span>
    <div className="select scene">
      <img src={image('scene.svg')} alt="" />
      <span>Go to scene</span>
      <img src={image('chevron.svg')} alt="" />
    </div>
    <span className="pill first">Border Art with Center Text</span>
    <span className="pill">Trim size: 11 × 8.5 in</span>
    <span className="pill">
      <img src={image('landscape.svg')} alt="" />
      Landscape
    </span>
  </div>
);
