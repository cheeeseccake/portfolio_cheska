import { ArrowUp } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

const FOOTER_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#554638]/10 bg-[#F7F1E3]/80 py-10 sm:py-12">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="font-display text-xl font-semibold text-[#554638]">
              {PROFILE.brandTitle}
            </p>
            <p className="mt-1 text-xs text-[#705F50]">
              {PROFILE.fullName}
              <span className="mx-2 text-[#554638]/30" aria-hidden="true">·</span>
              {PROFILE.location}
            </p>
          </div>

          <nav
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#554638]/85"
            aria-label="Footer navigation"
          >
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.id);
                }}
                className="hover:text-[#536B4D] transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex min-h-[40px] self-start md:self-auto items-center gap-1.5 rounded-lg bg-[#FFFFFF] border border-[#554638]/14 px-3.5 py-2 text-xs font-medium text-[#554638] hover:border-[#536B4D]/50 hover:text-[#536B4D] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            Back to top
          </button>
        </div>

        <div className="mt-8 pt-6 border-t border-[#554638]/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#705F50]">
          <p>© {new Date().getFullYear()} {PROFILE.fullName}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a
              href={`mailto:${PROFILE.email}`}
              className="hover:text-[#536B4D] transition-colors"
            >
              Email
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#536B4D] transition-colors"
            >
              LinkedIn
            </a>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#536B4D] transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
