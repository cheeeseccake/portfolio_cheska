import { useCallback, useEffect, useRef } from 'react';

interface MusicTrack {
  src: string;
  artist: string;
  title: string;
}

const MUSIC_TRACKS: MusicTrack[] = [
  { src: '/bg-music/Beabadoobee - Ripples [GLQrfzMWiZg].mp3', artist: 'Beabadoobee', title: 'Ripples' },
  { src: '/bg-music/Money Trees [Iy-dJwHVX84].mp3', artist: 'Kendrick Lamar', title: 'Money Trees' },
  { src: '/bg-music/NIKI - Anaheim (Official Lyric Video) [XAJyKHFe0ME].mp3', artist: 'NIKI', title: 'Anaheim' },
  { src: '/bg-music/NIKI - Tsunami (Official Lyric Video) [KZG1PO9Crh8].mp3', artist: 'NIKI', title: 'Tsunami' },
];

interface BackgroundMusicProps {
  enabled: boolean;
  onTrackChange?: (track: MusicTrack) => void;
}

export function BackgroundMusic({ enabled, onTrackChange }: BackgroundMusicProps) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const started = useRef(false);

  const pickTrack = useCallback((): MusicTrack => {
    return MUSIC_TRACKS[Math.floor(Math.random() * MUSIC_TRACKS.length)];
  }, []);

  const playRandom = useCallback(() => {
    if (!audio.current) return;
    const track = pickTrack();
    audio.current.src = track.src;
    audio.current.play().catch(() => {});
    onTrackChange?.(track);
  }, [pickTrack, onTrackChange]);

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
