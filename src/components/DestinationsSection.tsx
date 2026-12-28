import { DESTINATIONS } from '../data/portfolioData';
import { DestinationCard } from './DestinationCard';

interface DestinationsSectionProps {
  activeSection: string;
  onSelectDestination: (id: string) => void;
}

export function DestinationsSection({
  activeSection,
  onSelectDestination,
}: DestinationsSectionProps) {
  return (
    <section
      id="destinations"
      className="relative py-14 sm:py-20 bg-[#FFFAF0]"
      aria-labelledby="destinations-heading"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <p className="font-pixel text-[10px] tracking-[0.08em] text-[#536B4D] mb-2.5">
              Portfolio guide
            </p>
            <h2
              id="destinations-heading"
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#554638]"
            >
              Choose where to begin
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#705F50] max-w-md leading-relaxed">
            Five open chapters covering my background, support experience, technical toolkit, projects, and contact details.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5 items-stretch">
          {DESTINATIONS.map((destination) => (
            <DestinationCard
              key={destination.id}
              destination={destination}
              isActive={activeSection === destination.id}
              onSelect={onSelectDestination}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
