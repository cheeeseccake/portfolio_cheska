import { useState } from 'react';
import { ArrowDownRight } from 'lucide-react';
import type { Destination } from '../data/portfolioData';

interface DestinationCardProps {
  destination: Destination;
  isActive: boolean;
  onSelect: (id: string) => void;
}

export function DestinationCard({ destination, isActive, onSelect }: DestinationCardProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <button
      type="button"
      onClick={() => onSelect(destination.id)}
      className={`group flex flex-col h-full w-full text-left rounded-2xl overflow-hidden transition-all duration-200 border focus-visible:ring-2 focus-visible:ring-[#536B4D] ${
        isActive
          ? 'bg-[#FFFFFF] border-[#536B4D]/55 shadow-[0_10px_28px_-10px_rgba(83,107,77,0.22)] -translate-y-0.5'
          : 'bg-[#FFFFFF] border-[#554638]/12 shadow-[0_2px_12px_-4px_rgba(85,70,56,0.08)] hover:border-[#8DA77B]/70 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-10px_rgba(85,70,56,0.16)]'
      }`}
    >
      {/* Storybook vignette image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#DCE6D4]/55">
        {!imageError ? (
          <img
            src={destination.image}
            alt={destination.imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className={`w-full h-full object-cover transition-transform duration-300 ${
              destination.cropBleed
                ? 'scale-[1.12] group-hover:scale-[1.16]'
                : 'group-hover:scale-[1.04]'
            }`}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#C6E9EE] via-[#DCE6D4] to-[#F2B8A6]/40 flex items-center justify-center">
            <span className="font-pixel text-xs text-[#536B4D]">{destination.number}</span>
          </div>
        )}
      </div>

      {/* Card copy */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="font-pixel text-[10px] text-[#536B4D] tracking-wide">
            {destination.number}
          </span>
          <ArrowDownRight
            className="w-4 h-4 text-[#705F50]/70 group-hover:text-[#536B4D] group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-all duration-150 shrink-0"
            aria-hidden="true"
          />
        </div>

        <h3 className="font-display text-lg font-semibold text-[#554638] leading-snug group-hover:text-[#536B4D] transition-colors">
          {destination.title}
        </h3>
        <p className="mt-1 text-xs font-medium text-[#536B4D]">
          {destination.subtitle}
        </p>
        <p className="mt-2.5 text-sm leading-relaxed text-[#705F50]">
          {destination.summary}
        </p>
      </div>
    </button>
  );
}
