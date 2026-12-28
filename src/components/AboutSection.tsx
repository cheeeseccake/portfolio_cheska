import { BookOpen, Compass, HeartHandshake } from 'lucide-react';
import { ABOUT_CONTENT } from '../data/portfolioData';

const HIGHLIGHT_ICONS = [HeartHandshake, Compass, BookOpen];

export function AboutSection() {
  return (
    <section
      id="about"
      className="scroll-mt-20 py-16 sm:py-24 bg-[#FFFAF0]"
      aria-labelledby="about-heading"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-12">
          <p className="font-pixel text-[10px] text-[#536B4D] tracking-wide mb-3">
            01 · About Me
          </p>
          <h2
            id="about-heading"
            className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-tight text-[#554638]"
          >
            The First Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Narrative introduction */}
          <div className="lg:col-span-7 space-y-6">
            <p className="text-base sm:text-lg leading-[1.75] text-[#554638]">
              {ABOUT_CONTENT.intro}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#554638] mb-2.5">
                  Approach to Work
                </h3>
                <p className="text-[15px] leading-[1.7] text-[#705F50]">
                  {ABOUT_CONTENT.approach}
                </p>
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold text-[#554638] mb-2.5">
                  Career Interests
                </h3>
                <p className="text-[15px] leading-[1.7] text-[#705F50]">
                  {ABOUT_CONTENT.interests}
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-[#554638]/12 grid grid-cols-1 sm:grid-cols-3 gap-6">
              {ABOUT_CONTENT.highlights.map((item, idx) => {
                const Icon = HIGHLIGHT_ICONS[idx] ?? BookOpen;
                return (
                  <div key={item.title} className="space-y-2">
                    <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#DCE6D4]/75 text-[#536B4D]">
                      <Icon className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    </div>
                    <h4 className="font-display text-base font-semibold text-[#554638]">
                      {item.title}
                    </h4>
                    <p className="text-sm leading-relaxed text-[#705F50]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Education card */}
          <div className="lg:col-span-5">
            <div className="card-paper rounded-2xl border border-[#554638]/10 overflow-hidden">
              <div className="bg-[#DCE6D4]/55 px-6 sm:px-7 py-5 border-b border-[#554638]/10 flex items-center gap-4">
                <img src="/bcp-logo.png" alt="Bestlink College of the Philippines logo" className="h-12 w-12 object-contain" />
                <div>
                  <p className="text-xs font-medium text-[#536B4D] tracking-wide">
                    Educational Background
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-semibold text-[#554638]">
                    {ABOUT_CONTENT.education.institution}
                  </h3>
                </div>
              </div>

              <div className="px-6 sm:px-7 py-6 space-y-4">
                <div>
                  <p className="text-xs text-[#705F50] mb-1">Program</p>
                  <p className="text-[15px] font-medium text-[#554638]">
                    {ABOUT_CONTENT.education.program}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#554638]/10">
                  <p className="text-xs text-[#705F50] mb-1">Coursework Completed</p>
                  <p className="text-[15px] text-[#554638] leading-relaxed">
                    {ABOUT_CONTENT.education.detail}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#554638]/10">
                  <p className="text-sm leading-relaxed text-[#705F50]">
                    Coursework provided a practical grounding in information systems, relational databases, and web-based module development.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
