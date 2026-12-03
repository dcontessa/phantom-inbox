import { useEffect, useRef, useState } from 'react';
import { Music2 } from 'lucide-react';

/** Self-hosted recording. Loading/playback starts only from the player's button. */
export function OperaPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const wantedRef = useRef(false);
  const playRequestRef = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.65);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const audio = audioRef.current!;
    const stop = () => {
      playRequestRef.current += 1;
      wantedRef.current = false;
      if (!audio.paused) audio.pause();
      setPlaying(false);
    };
    const onVisibility = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      playRequestRef.current += 1;
      wantedRef.current = false;
      if (!audio.paused) audio.pause();
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current!;
    const request = ++playRequestRef.current;
    if (wantedRef.current) {
      wantedRef.current = false;
      audio.pause();
      setPlaying(false);
      return;
    }
    wantedRef.current = true;
    setUnavailable(false);
    audio.volume = volume;
    // Set the source on this user gesture, not on initial render.
    if (!audio.getAttribute('src')) audio.src = `${import.meta.env.BASE_URL}audio/night-shift-opera.mp3`;
    setPlaying(true);
    void audio.play().then(() => {
      if (!wantedRef.current || document.hidden) audio.pause();
    }).catch(() => {
      if (wantedRef.current && request === playRequestRef.current) {
        wantedRef.current = false;
        setPlaying(false);
        setUnavailable(true);
      }
    });
  };

  return (
    <div className="opera-player">
      <audio ref={audioRef} preload="none" loop aria-label="The Night Shift Never Ends soundtrack"
        onPause={() => {
          // An older pause event can arrive after a rapid off/on toggle.
          if (audioRef.current?.paused) {
            wantedRef.current = false;
            setPlaying(false);
          }
        }}
        onError={() => { wantedRef.current = false; setPlaying(false); setUnavailable(true); }} />
      <button type="button" className="text-btn toggle-btn" aria-label="Opera score" aria-pressed={playing} onClick={toggle}>
        <Music2 aria-hidden="true" size={18} /><span>Opera: {playing ? 'On' : 'Off'}</span>
      </button>
      {playing ? <>
        <label htmlFor="opera-volume">Opera volume</label>
        <input id="opera-volume" type="range" min="0" max="100" value={Math.round(volume * 100)}
          aria-valuetext={`${Math.round(volume * 100)} percent`}
          onChange={event => {
            const next = Number(event.target.value) / 100;
            setVolume(next);
            if (audioRef.current) audioRef.current.volume = next;
          }} />
      </> : <span className="opera-credit">An original haunted-office opera · created with Suno</span>}
      {unavailable ? <p role="note">The opera could not play. Try again; the game and ghoul effects still work.</p> : null}
    </div>
  );
}
