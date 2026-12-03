import { Ghost, Mail, Skull, Sparkles, Volume2, VolumeX, Wind } from 'lucide-react';
import { APP_TEXT } from '../data/content';

interface HeaderProps {
  onHelp: () => void;
  onRestart: () => void;
  motionOn: boolean;
  soundOn: boolean;
  soundUnavailable: boolean;
  /** Ghoul volume in [0, 1]. */
  volume: number;
  onVolumeChange: (volume: number) => void;
  onSummon: () => void;
  onToggleMotion: () => void;
  onToggleSound: () => void;
}

export function Header({
  onHelp,
  onRestart,
  motionOn,
  soundOn,
  soundUnavailable,
  volume,
  onVolumeChange,
  onSummon,
  onToggleMotion,
  onToggleSound,
}: HeaderProps) {
  const percent = Math.round(volume * 100);
  return (
    <>
      <header className="site-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <Mail size={40} strokeWidth={1.5} />
            <Sparkles className="brand-spark" size={16} strokeWidth={1.6} />
          </span>
          <span className="brand-name">Phantom Inbox</span>
        </div>
        <nav className="header-actions" aria-label="Game controls">
          <button type="button" className="text-btn toggle-btn" aria-pressed={motionOn} aria-label="Haunting motion" onClick={onToggleMotion}>
            {motionOn ? <Ghost aria-hidden="true" size={18} strokeWidth={1.7} /> : <Wind aria-hidden="true" size={18} strokeWidth={1.7} />}
            <span>Haunting: {motionOn ? 'On' : 'Off'}</span>
          </button>
          <button type="button" className="text-btn toggle-btn" aria-pressed={soundOn} aria-label="Ghoul sound" onClick={onToggleSound}>
            {soundOn ? <Volume2 aria-hidden="true" size={18} strokeWidth={1.7} /> : <VolumeX aria-hidden="true" size={18} strokeWidth={1.7} />}
            <span>Ghoul sound: {soundOn ? 'On' : 'Off'}</span>
          </button>
          <button type="button" className="text-btn" onClick={onHelp}>
            How to play
          </button>
          <button type="button" className="text-btn" onClick={onRestart}>
            Restart
          </button>
        </nav>
      </header>
      <div className="sound-controls" role="group" aria-label="Ghoul sound controls">
        <label htmlFor="ghoul-volume">Ghoul volume</label>
        <input
          id="ghoul-volume"
          type="range"
          min={0}
          max={100}
          step={1}
          value={percent}
          aria-valuetext={`${percent} percent`}
          onChange={(event) => onVolumeChange(Number(event.target.value) / 100)}
        />
        <span className="sound-value" aria-hidden="true">{percent}%</span>
        {soundOn ? (
          <button type="button" className="btn btn-outline btn-sm" onClick={onSummon}>
            <Skull aria-hidden="true" size={18} strokeWidth={1.7} />
            <span>Summon a scare</span>
          </button>
        ) : null}
      </div>
      {soundUnavailable ? (
        <p className="sound-note" role="note">
          Ghoul sound isn’t available in this browser. Everything else works without it.
        </p>
      ) : null}
      <div className="hero">
        <p className="night-shift">The night shift never ends</p>
        <h1>{APP_TEXT.heroTitle}</h1>
        <p>{APP_TEXT.heroSub}</p>
      </div>
    </>
  );
}
