import { HINT } from './config';
import './HintArrow.css';

// A guide only: not clickable, not focusable and hidden from screen readers (GalaxyLinks lists every post for them).
// Galaxy writes its position and rotation onto `ref` every frame, so following the camera never re-renders.
// `shown` fades it in or out; the inner layer breathes while it's there.
export default function HintArrow({ ref, shown }) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-testid="hint-arrow"
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        width: HINT.sizePx,
        height: HINT.sizePx,
        pointerEvents: 'none',
        zIndex: 5,
        opacity: shown ? HINT.opacity : 0,
        transition: `opacity ${shown ? HINT.fadeInMs : HINT.fadeOutMs}ms ease-in-out`,
      }}
    >
      <svg
        viewBox="0 0 24 24"
        width="100%"
        height="100%"
        style={{
          display: 'block',
          filter: `drop-shadow(0 0 ${HINT.glowPx}px ${HINT.color})`,
          '--hint-low': HINT.pulseLow,
          animation: `hint-breathe ${HINT.pulseSec}s ease-in-out infinite`,
        }}
      >
        <path d="M3 4.5 21 12 3 19.5 7.5 12z" fill={HINT.color} />
      </svg>
    </div>
  );
}
