import { useEffect, useRef, useState } from 'react';

interface MusicTrack {
  artist: string;
  title: string;
}

interface NowPlayingFlashProps {
  track: MusicTrack | null;
  visible: boolean;
  onHide: () => void;
}

export function NowPlayingFlash({ track, visible, onHide }: NowPlayingFlashProps) {
  const [isVisible, setIsVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!track || !visible) {
      setIsVisible(false);
      return;
    }

    setIsVisible(true);

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setIsVisible(false);
      onHide();
    }, 3000);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [track, visible, onHide]);

  if (!track || !isVisible) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex items-center gap-3 rounded-full bg-[#3F3126] px-4 py-2 shadow-[0_10px_40px_-10px_rgba(63,49,38,0.5)] border border-[#554638]/30 animate-island-flash">
      <div className="w-3 h-3 rounded-full bg-[#E88F74] animate-pulse" />
      <div className="text-right">
        <p className="text-[10px] font-medium text-[#E88F74]/80 tracking-wider uppercase">Now Playing</p>
        <p className="text-xs font-display font-bold text-[#F7EFE0] leading-none">{track.title}</p>
        <p className="text-[10px] text-[#B89A80] leading-none">{track.artist}</p>
      </div>
    </div>
  );
}
