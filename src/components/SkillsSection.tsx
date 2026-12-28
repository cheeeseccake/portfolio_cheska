import { Code2, Database, Headset } from 'lucide-react';
import { SKILL_CATEGORIES } from '../data/portfolioData';

const CATEGORY_ICONS = [Code2, Database, Headset];

export function SkillsSection() {
  return (
    <section
      id="skills"
      className="scroll-mt-20 py-16 sm:py-24 bg-[#FFFAF0]"
      aria-labelledby="skills-heading"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12">
          <div>
            <p className="font-pixel text-[10px] text-[#536B4D] tracking-wide mb-3">
              03 · Technical Skills
            </p>
            <h2
              id="skills-heading"
              className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-tight text-[#554638]"
            >
              The Builder&apos;s Bridge
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#705F50] max-w-md leading-relaxed">
            Tools and strengths connecting user-facing technical support with practical web development.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {SKILL_CATEGORIES.map((category, idx) => {
            const Icon = CATEGORY_ICONS[idx] ?? Code2;
            const accentSurface =
              idx === 0
                ? 'bg-[#C6E9EE]/45 text-[#536B4D]'
                : idx === 1
                  ? 'bg-[#DCE6D4]/70 text-[#536B4D]'
                  : 'bg-[#FAE1D8]/80 text-[#554638]';

            return (
              <div
                key={category.id}
                className="card-paper rounded-2xl border border-[#554638]/10 p-6 sm:p-7 flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8DA77B]/65"
              >
                <div className="flex items-center gap-3.5 mb-5">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${accentSurface}`}
                  >
                    <Icon className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#554638] leading-tight">
                      {category.title}
                    </h3>
                    <p className="text-xs text-[#705F50] mt-0.5">
                      {category.subtitle}
                    </p>
                  </div>
                </div>

                <ul className="flex-1 divide-y divide-[#554638]/8 border-t border-[#554638]/8">
                  {category.skills.map((skill) => (
                    <li
                      key={skill}
                      className="py-3 text-[15px] text-[#554638] flex items-center justify-between gap-3 transition-colors hover:text-[#536B4D]"
                    >
                      <span>{skill}</span>
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 bg-[#8DA77B]/55 shrink-0"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
