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
    <div className="fixed bottom-4 right-4 z-[60] flex items-end gap-3 p-2 shadow-[0_10px_40px_-10px_rgba(63,49,38,0.5)] animate-island-flash">
      <div className="relative w-12 h-12 flex-shrink-0">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-full h-full rounded-full bg-[#554638]/40 border border-[#554638]/20 animate-disc-spin" />
          <div className="w-8 h-8 rounded-full bg-[#3F3126] border-2 border-[#E88F74]/40 animate-disc-inner" />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-[10px] font-display font-bold text-[#E88F74]/90">{track.title[0]?.toUpperCase() ?? 'M'}</span>
          </div>
        </div>
      </div>
      <div className="text-right flex flex-col justify-end gap-0.5 min-w-0">
        <p className="text-[10px] font-medium text-[#E88F74]/80 tracking-wider uppercase truncate">Now Playing</p>
        <p className="text-xs font-display font-bold text-[#F7EFE0] leading-none truncate">{track.title}</p>
        <p className="text-[10px] text-[#B89A80] leading-none truncate">{track.artist}</p>
      </div>
    </div>
  );
}
