/**
 * Decorative haunting for the whole screen. Back layer (behind the page): a fixed full-viewport
 * cursed-office backdrop, drifting fog, creeping vines and a cobweb. Front layer: watching eyes
 * and a broom dragon that weaves along curved paths and fades in and out of the shadows.
 *
 * Everything here is aria-hidden and pointer-events:none, so it never takes focus or blocks a
 * control. Animation is driven only by data-motion on the app root (see styles/haunt.css).
 */
const BASE = import.meta.env.BASE_URL;

function Vine({ className }: { className: string }) {
  return (
    <svg className={`vine ${className}`} viewBox="0 0 200 200" fill="none" strokeLinecap="round">
      <path className="vine-main" pathLength="1" d="M200 200 C150 192 158 132 112 122 S58 70 72 16" />
      <path className="vine-twig t1" pathLength="1" d="M112 122 C96 128 84 118 80 104" />
      <path className="vine-twig t2" pathLength="1" d="M158 168 C176 150 168 132 186 124" />
      <path className="vine-twig t3" pathLength="1" d="M72 16 C84 22 96 18 100 8" />
      <path className="vine-leaf" d="M80 104 q-12 -2 -14 -14 q12 0 14 14z" />
      <path className="vine-leaf" d="M186 124 q10 -8 8 -20 q-12 6 -8 20z" />
      <path className="vine-leaf" d="M100 8 q10 -2 14 8 q-12 2 -14 -8z" />
    </svg>
  );
}

function Cobweb({ className }: { className: string }) {
  return (
    <svg className={`cobweb ${className}`} viewBox="0 0 100 100" fill="none" strokeLinecap="round">
      <path d="M100 0 L0 0 M100 0 L8 44 M100 0 L30 76 M100 0 L62 98 M100 0 L100 100" />
      <path d="M72 0 Q70 22 100 28 M46 0 Q44 42 100 54 M20 0 Q20 62 100 82" />
    </svg>
  );
}

function Eyes({ className }: { className: string }) {
  return (
    <span className={`eyes ${className}`}>
      <i />
      <i />
    </span>
  );
}

export function HauntedStage() {
  return (
    <>
      <div className="haunt haunt-back" aria-hidden="true" data-testid="haunt-back">
        <div className="world" style={{ backgroundImage: `url(${BASE}images/haunted-office-world.png)` }} />
        <div className="world-tint" />
        <div className="fog fog-a" />
        <div className="fog fog-b" />
        <div className="fog fog-c" />
        <Vine className="vine-br" />
        <Vine className="vine-bl" />
        <Vine className="vine-r" />
        <Cobweb className="cobweb-tr" />
      </div>
      <div className="haunt haunt-front" aria-hidden="true" data-testid="haunt-front">
        <div className="looming-banshee">
          <img src={`${BASE}images/roaming-banshee.png`} alt="" decoding="async" draggable={false} />
        </div>
        <div className="fog fog-d" />
        <Eyes className="eyes-1" />
        <Eyes className="eyes-2" />
        <Eyes className="eyes-3" />
        <Eyes className="eyes-4" />
        <div className="ghost-cat">
          <img src={`${BASE}images/ghost-cat.png`} alt="" decoding="async" draggable={false} />
        </div>
        {['one', 'two', 'three'].map((id) => (
          <div key={id} className={`apparition apparition-${id}`}>
            <img src={`${BASE}images/roaming-banshee.png`} alt="" decoding="async" draggable={false} />
          </div>
        ))}
        <div className="dragon">
          <div className="dragon-bob">
            <svg className="dragon-trail" viewBox="0 0 220 60" fill="none" strokeLinecap="round">
              <path className="trail-a" d="M218 30 C170 6 150 54 104 30 S40 8 2 34" />
              <path className="trail-b" d="M218 36 C176 58 148 14 108 40 S44 52 8 26" />
            </svg>
            <img src={`${BASE}images/broom-dragon.png`} alt="" decoding="async" draggable={false} />
          </div>
        </div>
      </div>
    </>
  );
}
