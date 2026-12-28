import { useState } from 'react';
import { ArrowDown, Download, Mail } from 'lucide-react';
import { HERO_LANDSCAPE_SRC, PROFILE } from '../data/portfolioData';
import { Avatar } from './Avatar';

interface HeroProps {
  onExplore: () => void;
  onConnect: () => void;
  onDownloadResume: () => void;
}

export function Hero({ onExplore, onConnect, onDownloadResume }: HeroProps) {
  const [bgError, setBgError] = useState(false);

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#C6E9EE] pt-12 pb-20 sm:pt-16 sm:pb-28 lg:pt-20 lg:pb-32"
      aria-label="Introduction"
    >
      {/* Illustrated storybook landscape backdrop */}
      {!bgError ? (
        <img
          src={HERO_LANDSCAPE_SRC}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBgError(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom select-none"
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#C6E9EE] via-[#DCEEF0] to-[#8DA77B]/65"
        />
      )}

      {/* Gentle soft readability veil across the sky area so typography stays WCAG AA crisp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#C6E9EE]/55 via-[#FFFAF0]/35 to-transparent"
      />

      {/* Smooth seamless melt into the cream canvas below */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 sm:h-36 bg-gradient-to-t from-[#FFFAF0] via-[#FFFAF0]/75 to-transparent"
      />

      {/* Subtle floating clouds (compositor-only transforms) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-[6%] w-28 sm:w-40 opacity-80 animate-cloud-left"
      >
        <svg viewBox="0 0 180 60" fill="none" className="w-full h-auto">
          <path
            d="M36 52H144C158.36 52 170 42.15 170 30C170 18.87 160.22 9.67 147.55 8.21C142.34 3.24 134.86 0 126.5 0C114.61 0 104.56 6.75 100.32 16.36C96.71 14.23 92.42 13 87.8 13C74.85 13 64.18 22.07 62.26 33.89C59.31 32.68 56.04 32 52.6 32C40.67 32 31 39.84 31 49.5C31 50.36 31.08 51.19 31.23 52H36Z"
            fill="#FFFAF0"
            fillOpacity="0.88"
          />
        </svg>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 right-[10%] hidden sm:block w-32 md:w-44 opacity-75 animate-cloud-right"
      >
        <svg viewBox="0 0 200 64" fill="none" className="w-full h-auto">
          <path
            d="M28 56H168C183.46 56 196 45.25 196 32C196 20.1 185.88 10.22 172.61 8.34C166.91 3.19 158.95 0 150.1 0C137.41 0 126.64 6.69 121.6 16.31C116.84 12.95 110.89 11 104.45 11C89.56 11 77.31 21.84 75.72 35.71C71.95 33.99 67.69 33 63.15 33C49.26 33 38 42.4 38 54C38 54.68 38.04 55.34 38.11 56H28Z"
            fill="#FFFAF0"
            fillOpacity="0.85"
          />
        </svg>
      </div>

      {/* Main split hero content */}
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Introduction */}
          <div className="lg:col-span-7 text-center lg:text-left">
            <div className="mx-auto lg:mx-0 max-w-xl rounded-3xl bg-[#FFFAF0]/68 backdrop-blur-[6px] px-6 py-8 sm:px-9 sm:py-10 shadow-[0_10px_32px_-16px_rgba(85,70,56,0.16)] border border-[#FFFAF0]/80">
              <p className="font-pixel text-[10px] sm:text-[11px] tracking-[0.14em] text-[#536B4D] mb-4">
                {PROFILE.greeting}
              </p>

              <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.25rem] font-bold tracking-tight text-[#554638] leading-[1.06]">
                {PROFILE.firstName}
              </h1>

              <p className="mt-4 text-sm sm:text-[15px] font-medium text-[#536B4D] leading-relaxed">
                Currently working in {PROFILE.roleLine}
              </p>

              <p className="mt-5 text-base sm:text-[17px] leading-[1.7] text-[#554638] max-w-[54ch] mx-auto lg:mx-0">
                {PROFILE.shortIntro}
              </p>

              <div className="mt-8 flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-3.5">
                <button
                  type="button"
                  onClick={onExplore}
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#536B4D] px-6 py-3 text-sm font-medium text-[#FFFAF0] hover:bg-[#42573D] active:translate-y-px transition-all duration-150 whitespace-nowrap shrink-0 shadow-[0_4px_14px_-4px_rgba(83,107,77,0.45)]"
                >
                  Explore My Portfolio
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onDownloadResume}
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-6 py-3 text-sm font-medium text-[#554638] border border-[#554638]/18 hover:border-[#536B4D]/50 hover:bg-[#FFFAF0] active:translate-y-px transition-all duration-150 whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4 text-[#536B4D]" aria-hidden="true" />
                  Download Resume
                </button>
              </div>

              <div className="mt-5 flex items-center justify-center lg:justify-start">
                <button
                  type="button"
                  onClick={onConnect}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#554638] hover:text-[#536B4D] underline underline-offset-4 decoration-[#F2B8A6] hover:decoration-[#536B4D] transition-colors"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  Let&apos;s Connect
                </button>
              </div>
            </div>
          </div>

          {/* Right column: Stationary peach frame + gently floating placeholder avatar */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <Avatar />
          </div>
        </div>
      </div>
    </section>
  );
}
