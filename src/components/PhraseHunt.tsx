import { useState } from 'react';
import { Ghost } from 'lucide-react';
import { HUNT_PHRASES, type HuntPhrase } from '../data/content';

interface PhraseHuntProps {
  /** Motion on: one phrase at a time weaves and vanishes. Motion off: all targets stay put. */
  motionOn: boolean;
  onAnnounce?: (message: string) => void;
}

type Status = 'idle' | 'running' | 'done';

/**
 * Optional "peekaboo" game. It lives inside the dark desk rail in normal document flow, inside
 * a bounded arena with overflow hidden, so a target can never cover the email, an evidence
 * button or a link. It has its own counter and never touches the training score or state.
 */
export function PhraseHunt({ motionOn, onAnnounce }: PhraseHuntProps) {
  const [status, setStatus] = useState<Status>('idle');
  const [caught, setCaught] = useState<readonly string[]>([]);
  const [current, setCurrent] = useState(0); // index into the uncaught list (motion on)
  const [round, setRound] = useState(0); // restarts the CSS animation for each appearance
  const [paused, setPaused] = useState(false);
  const [reveal, setReveal] = useState<HuntPhrase | null>(null);

  const uncaught = HUNT_PHRASES.filter((p) => !caught.includes(p.id));
  const target = uncaught.length > 0 ? uncaught[current % uncaught.length] : undefined;

  const start = () => {
    setCaught([]);
    setCurrent(0);
    setRound((n) => n + 1);
    setReveal(null);
    setStatus('running');
    onAnnounce?.('Phrase hunt started. Catch the haunted statements. This is optional and does not affect your score.');
  };

  const end = () => {
    setStatus('idle');
    setPaused(false);
    setReveal(null);
    onAnnounce?.('Phrase hunt ended.');
  };

  const catchPhrase = (phrase: HuntPhrase) => {
    if (caught.includes(phrase.id)) return;
    const next = [...caught, phrase.id];
    setCaught(next);
    setReveal(phrase);
    setPaused(false);
    setRound((n) => n + 1);
    if (next.length === HUNT_PHRASES.length) {
      setStatus('done');
      onAnnounce?.(`Caught: ${phrase.text}. ${phrase.cue} All ${HUNT_PHRASES.length} statements caught.`);
    } else {
      onAnnounce?.(`Caught: ${phrase.text}. ${phrase.cue}`);
    }
  };

  // A weaving target vanished before it was caught: bring the next uncaught one.
  const missed = () => {
    setCurrent((n) => n + 1);
    setRound((n) => n + 1);
  };

  const targetButton = (phrase: HuntPhrase, className: string, key: string, onEnd?: () => void) => (
    <button
      key={key}
      type="button"
      className={`hunt-target ${className}`}
      data-paused={paused ? 'true' : 'false'}
      onClick={() => catchPhrase(phrase)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onAnimationEnd={onEnd}
    >
      <Ghost aria-hidden="true" size={18} strokeWidth={1.7} />
      <span>
        <span className="sr-only">Catch: </span>
        {phrase.text}
      </span>
    </button>
  );

  return (
    <section className="hunt" aria-labelledby="hunt-heading">
      <h3 id="hunt-heading">Phrase hunt</h3>
      <p className="hunt-sub">Optional. Catch the haunted statements. It doesn’t change your score.</p>

      <div className="hunt-bar">
        {status === 'running' ? (
          <button type="button" className="btn btn-outline btn-sm" onClick={end}>
            End hunt
          </button>
        ) : (
          <button type="button" className="btn btn-outline btn-sm" onClick={start}>
            {status === 'done' ? 'Hunt again' : 'Start hunt'}
          </button>
        )}
        <span className="hunt-count">
          Caught {caught.length} of {HUNT_PHRASES.length}
        </span>
      </div>

      <div className="hunt-arena" data-status={status} data-motion={motionOn ? 'on' : 'off'}>
        {status === 'running' && motionOn && target
          ? targetButton(target, 'is-weaving', `${target.id}-${round}`, missed)
          : null}
        {status === 'running' && !motionOn ? (
          <div className="hunt-still">
            {uncaught.map((phrase) => targetButton(phrase, 'is-still', phrase.id))}
          </div>
        ) : null}
        {status === 'idle' && caught.length === 0 ? <p className="hunt-empty">Press Start hunt to wake them.</p> : null}
        {status === 'idle' && caught.length > 0 ? <p className="hunt-empty">Hunt ended. Press Start hunt to try again.</p> : null}
        {status === 'done' ? <p className="hunt-empty">All caught. The office is quiet, for now.</p> : null}
      </div>

      <p className="hunt-reveal">
        {reveal ? (
          <>
            <strong>Boo, caught!</strong> {reveal.cue}
          </>
        ) : null}
      </p>
    </section>
  );
}
