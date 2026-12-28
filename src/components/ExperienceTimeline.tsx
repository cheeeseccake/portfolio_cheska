import { EXPERIENCE_LIST, SUPPORT_FOCUS_AREAS } from '../data/portfolioData';

export function ExperienceTimeline() {
  return (
    <section
      id="experience"
      className="scroll-mt-20 py-16 sm:py-24 bg-[#F7F1E3]/70 border-y border-[#554638]/8"
      aria-labelledby="experience-heading"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Sticky-like intro column */}
          <div className="lg:col-span-4">
            <p className="font-pixel text-[10px] text-[#536B4D] tracking-wide mb-3">
              02 · Professional Experience
            </p>
            <h2
              id="experience-heading"
              className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-tight text-[#554638]"
            >
              The Support Trail
            </h2>
            <p className="mt-4 text-[15px] leading-[1.7] text-[#705F50]">
              A timeline of customer and technical support roles across seasonal and full-time teams, building steady experience in clear communication and issue resolution.
            </p>

            <div className="mt-8 pt-6 border-t border-[#554638]/12">
              <h3 className="text-xs font-semibold text-[#536B4D] tracking-wide mb-3">
                Core Support Areas
              </h3>
              <ul className="space-y-2 text-sm text-[#554638]">
                {SUPPORT_FOCUS_AREAS.map((area) => (
                  <li key={area} className="flex items-start gap-2.5">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#8DA77B]"
                      aria-hidden="true"
                    />
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Clean vertical timeline */}
          <div className="lg:col-span-8">
            <ol className="relative space-y-6 before:absolute before:left-[11px] before:top-3 before:bottom-3 before:w-px before:bg-[#8DA77B]/45">
              {EXPERIENCE_LIST.map((item, index) => (
                <li key={item.id} className="relative pl-10 sm:pl-12">
                  {/* Small timeline node */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-[5px] top-6 h-[13px] w-[13px] rounded-full border-2 ${
                      index === 0
                        ? 'border-[#536B4D] bg-[#F2B8A6]'
                        : 'border-[#536B4D]/75 bg-[#FFFAF0]'
                    }`}
                  />

                  <article className="card-paper rounded-2xl border border-[#554638]/10 p-5 sm:p-6 transition-colors duration-200 hover:border-[#8DA77B]/65">
                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5 sm:gap-4">
                      <h3 className="font-display text-xl font-semibold text-[#554638] leading-snug">
                        {item.role}
                      </h3>
                      <p className="text-xs sm:text-[13px] font-medium text-[#536B4D] tabular-nums whitespace-nowrap shrink-0">
                        {item.period}
                      </p>
                    </div>

                    <p className="mt-1.5 text-[15px] font-medium text-[#705F50]">
                      {item.company}
                    </p>

                    <p className="mt-3 pt-3 border-t border-[#554638]/8 text-sm text-[#705F50] leading-relaxed">
                      {item.channelFocus}
                    </p>
                  </article>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
