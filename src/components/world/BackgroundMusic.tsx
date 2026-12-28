import { useCallback, useEffect, useRef, useState } from 'react';

const MUSIC_TRACKS = [
  '/bg-music/Beabadoobee - Ripples [GLQrfzMWiZg].mp3',
  '/bg-music/Money Trees [Iy-dJwHVX84].mp3',
  '/bg-music/NIKI - Anaheim (Official Lyric Video) [XAJyKHFe0ME].mp3',
  '/bg-music/NIKI - Tsunami (Official Lyric Video) [KZG1PO9Crh8].mp3',
];

export function BackgroundMusic({ enabled }: { enabled: boolean }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const started = useRef(false);
  const pickTrack = useCallback(() => {
    return MUSIC_TRACKS[Math.floor(Math.random() * MUSIC_TRACKS.length)];
  }, []);

  const playRandom = useCallback(() => {
    if (!audio.current) return;
    const track = pickTrack();
    audio.current.src = track;
    audio.current.play().catch(() => {});
  }, [pickTrack]);

  const handleGesture = useCallback(() => {
    if (started.current || !enabled || !audio.current) return;
    started.current = true;
    playRandom();
    audio.current.addEventListener('ended', playRandom);
  }, [enabled, playRandom]);

  useEffect(() => {
    if (!enabled) {
      audio.current?.pause();
      audio.current = null;
      started.current = false;
      return;
    }
    const el = new Audio();
    el.loop = false;
    el.volume = 0.35;
    el.preload = 'none';
    el.crossOrigin = 'anonymous';
    audio.current = el;

    window.addEventListener('click', handleGesture, { once: true });
    window.addEventListener('keydown', handleGesture, { once: true });
    window.addEventListener('pointerdown', handleGesture, { once: true });

    return () => {
      window.removeEventListener('click', handleGesture);
      window.removeEventListener('keydown', handleGesture);
      window.removeEventListener('pointerdown', handleGesture);
      el.pause();
      el.src = '';
      audio.current = null;
      started.current = false;
    };
  }, [enabled, handleGesture]);

  return null;
}
