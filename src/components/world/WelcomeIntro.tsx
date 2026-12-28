import { ArrowRight, BookOpen, Hand } from 'lucide-react';
import { PROFILE } from '../../data/portfolioData';

interface WelcomeIntroProps {
  onEnterMap: () => void;
  onSwitchToClassic: () => void;
}

export function WelcomeIntro({ onEnterMap, onSwitchToClassic }: WelcomeIntroProps) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 sm:p-6 bg-[#3F3126]/32"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-intro-heading"
    >
      <div className="relative w-full max-w-lg rounded-3xl bg-[#F7EFE0] border-2 border-[#E88F74]/70 p-7 sm:p-9 text-center shadow-[0_24px_60px_-20px_rgba(40,30,20,0.45)] animate-modal-enter">
        {/* Subtle decorative pixel corner dots */}
        <span className="absolute top-3.5 left-3.5 w-2 h-2 bg-[#E88F74]" aria-hidden="true" />
        <span className="absolute top-3.5 right-3.5 w-2 h-2 bg-[#E88F74]" aria-hidden="true" />
        <span className="absolute bottom-3.5 left-3.5 w-2 h-2 bg-[#6D8E5F]" aria-hidden="true" />
        <span className="absolute bottom-3.5 right-3.5 w-2 h-2 bg-[#6D8E5F]" aria-hidden="true" />

        {/* Cheska's portrait avatar with stationary peach frame + gentle waving hand badge */}
        <div className="relative mx-auto w-32 h-32 sm:w-36 sm:h-36 mb-5">
          <div className="w-full h-full rounded-full bg-[#E88F74] p-2 shadow-[0_10px_26px_-10px_rgba(63,49,38,0.3)]">
            <div className="w-full h-full rounded-full overflow-hidden bg-[#F7EFE0] border-2 border-[#F7EFE0]">
              <img
                src="/assets/aistudio/me_cdaef6b3.jpg"
                alt={PROFILE.fullName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          <span
            aria-hidden="true"
            className="absolute -bottom-1 -right-1 flex h-11 w-11 items-center justify-center rounded-full bg-[#3E5939] text-[#F7EFE0] border-[3px] border-[#F7EFE0] shadow-md"
          >
            <Hand className="w-5 h-5 animate-wave-hello" />
          </span>
        </div>

        {/* Speech-style welcoming intro */}
        <p className="font-pixel text-[10px] tracking-[0.12em] text-[#3E5939] mb-2">
          Hello there!
        </p>

        <h1
          id="welcome-intro-heading"
          className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#3F3126]"
        >
          I&apos;m {PROFILE.firstName}
        </h1>

        <p className="mt-2 text-xs sm:text-[13px] font-medium text-[#B85A42]">
          {PROFILE.roleLine}
        </p>

        <div className="mt-5 rounded-2xl bg-[#FFFFFF] border border-[#3F3126]/10 px-5 py-4 text-left sm:text-center">
          <p className="text-sm sm:text-[15px] leading-[1.68] text-[#3F3126]">
            &ldquo;Welcome to my interactive world! I&apos;m {PROFILE.fullName}, a curious problem-solver who enjoys helping people and building useful web experiences. Head onto the map and click any level to explore my story.&rdquo;
          </p>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={onEnterMap}
            className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#3E5939] px-7 py-3 text-sm font-semibold text-[#F7EFE0] hover:bg-[#2F462B] transition-colors shadow-[0_6px_18px_-6px_rgba(62,89,57,0.5)] whitespace-nowrap"
          >
            Explore the Map
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onSwitchToClassic}
            className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] border border-[#3F3126]/15 px-5 py-3 text-sm font-medium text-[#3F3126] hover:bg-[#E7DAC1]/55 transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-[#3E5939]" aria-hidden="true" />
            Classic View
          </button>
        </div>
      </div>
    </div>
  );
}
