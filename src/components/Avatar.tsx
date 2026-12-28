import { useState } from 'react';
import { UserRound } from 'lucide-react';
import { AVATAR_IMAGE_SRC, PROFILE } from '../data/portfolioData';

export function Avatar() {
  const [imageError, setImageError] = useState(false);
  const showCustomImage = Boolean(AVATAR_IMAGE_SRC) && !imageError;

  return (
    <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[330px] md:max-w-[350px] select-none">
      {/* Stationary decorative peach portrait frame — must NOT animate or scale */}
      <div
        className="relative rounded-[28px] bg-[#F2B8A6] p-3.5 sm:p-4 shadow-[0_14px_34px_-12px_rgba(85,70,56,0.22)]"
        aria-hidden="false"
      >
        {/* Subtle stationary inner botanical pixel corner flourishes */}
        <span
          className="absolute top-2.5 left-2.5 w-2 h-2 bg-[#FFFAF0]/80 pointer-events-none"
          aria-hidden="true"
        />
        <span
          className="absolute top-2.5 right-2.5 w-2 h-2 bg-[#FFFAF0]/80 pointer-events-none"
          aria-hidden="true"
        />
        <span
          className="absolute bottom-2.5 left-2.5 w-2 h-2 bg-[#FFFAF0]/80 pointer-events-none"
          aria-hidden="true"
        />
        <span
          className="absolute bottom-2.5 right-2.5 w-2 h-2 bg-[#FFFAF0]/80 pointer-events-none"
          aria-hidden="true"
        />

        {/* Stationary cream recessed matting */}
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[18px] bg-[#FFFAF0] flex items-center justify-center border border-[#554638]/10">
          {/* Gentle idle float applies ONLY to the inner avatar content; NEVER scales on hover */}
          <div className="animate-float-gentle w-full h-full flex items-center justify-center">
            {showCustomImage ? (
              <img
                src={AVATAR_IMAGE_SRC}
                alt={`Portrait of ${PROFILE.fullName}`}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-center px-6 py-8">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#DCE6D4]/75 border border-[#8DA77B]/35 flex items-center justify-center mb-5 text-[#536B4D]">
                  <UserRound className="w-12 h-12 sm:w-14 sm:h-14 stroke-[1.5]" aria-hidden="true" />
                </div>
                <p className="font-display text-lg font-medium text-[#554638]">
                  Portrait Placeholder
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#705F50] max-w-[190px]">
                  Ready for Cheska&apos;s personal photo or illustration
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stationary quiet caption below the frame */}
      <p className="mt-4 text-center text-xs text-[#554638]/80 tracking-wide">
        {PROFILE.fullName}
        <span className="mx-2 text-[#554638]/40" aria-hidden="true">·</span>
        {PROFILE.location}
      </p>
    </div>
  );
}
