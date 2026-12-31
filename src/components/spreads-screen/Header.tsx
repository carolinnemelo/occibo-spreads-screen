import { image } from './image';

const STEPS = ['Book', 'Page plan', 'Characters', 'Scenes', 'Spread', 'Cover', 'Preview'];
const CURRENT_STEP = 4;

export const Header = () => (
  <header>
    <ol className="steps">
      {STEPS.map((step, index) => (
        <li
          key={step}
          className={index < CURRENT_STEP ? 'done' : undefined}
          aria-current={index === CURRENT_STEP ? 'step' : undefined}
        >
          <i>{index < CURRENT_STEP ? <img src={image('check.svg')} alt="Done" /> : index + 1}</i>
          <span>{step}</span>
        </li>
      ))}
    </ol>
    <div className="select credits">
      Credits: 5 000
      <img src={image('credits-chevron.svg')} alt="" />
    </div>
    <div className="avatar">AP</div>
  </header>
);
