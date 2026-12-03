import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_VOLUME, GhoulSound, isGhoulSoundSupported, type CallKind } from '../audio/ghoul';

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
}

export interface HauntSettings {
  motionOn: boolean;
  soundOn: boolean;
  /** Set when the player tried to turn sound on but the browser could not provide it. */
  soundUnavailable: boolean;
  /** Ghoul volume in [0, 1]. Defaults to 0.65. Can be set before sound is started. */
  volume: number;
  setVolume: (volume: number) => void;
  /** Play one rotating call immediately. Returns its kind, or null when sound is off or too soon. */
  summon: () => CallKind | null;
  toggleMotion: () => boolean;
  /** Must be called from a click handler: the audio context starts here and nowhere else. */
  toggleSound: () => boolean;
}

/**
 * Motion and sound are independent. Motion starts off when the OS asks for reduced motion;
 * sound always starts off and only starts after a click on its toggle.
 */
export function useHauntSettings(): HauntSettings {
  const [motionOn, setMotionOn] = useState(() => !prefersReducedMotion());
  const [soundOn, setSoundOn] = useState(false);
  const [soundUnavailable, setSoundUnavailable] = useState(false);
  const [volume, setVolumeState] = useState(DEFAULT_VOLUME);
  const volumeRef = useRef(DEFAULT_VOLUME);
  const soundRef = useRef<GhoulSound | null>(null);
  const soundOnRef = useRef(false);
  const motionRef = useRef(motionOn);
  motionRef.current = motionOn;

  // Release the audio context when the app unmounts.
  useEffect(
    () => () => {
      soundRef.current?.dispose();
      soundRef.current = null;
      soundOnRef.current = false;
    },
    [],
  );

  const toggleMotion = useCallback(() => {
    const next = !motionRef.current;
    setMotionOn(next);
    return next;
  }, []);

  const toggleSound = useCallback(() => {
    if (soundOnRef.current) {
      soundRef.current?.stop();
      soundOnRef.current = false;
      setSoundOn(false);
      return false;
    }
    if (!isGhoulSoundSupported()) {
      setSoundUnavailable(true);
      return false;
    }
    soundRef.current ??= new GhoulSound({
      volume: volumeRef.current,
      // Playback failed after start (for example resume() was rejected): never leave the UI on "On".
      onError: () => {
        soundOnRef.current = false;
        setSoundOn(false);
        setSoundUnavailable(true);
      },
    });
    soundRef.current.setVolume(volumeRef.current);
    const started = soundRef.current.start();
    soundOnRef.current = started;
    setSoundOn(started);
    setSoundUnavailable(!started);
    return started;
  }, []);

  const setVolume = useCallback((next: number) => {
    const clamped = Number.isFinite(next) ? Math.min(1, Math.max(0, next)) : DEFAULT_VOLUME;
    volumeRef.current = clamped;
    setVolumeState(clamped);
    soundRef.current?.setVolume(clamped); // live, smoothly ramped
  }, []);

  const summon = useCallback((): CallKind | null => {
    if (!soundOnRef.current) return null;
    return soundRef.current?.summon() ?? null;
  }, []);

  return { motionOn, soundOn, soundUnavailable, volume, setVolume, summon, toggleMotion, toggleSound };
}
