import { useEffect } from 'react';
import { Download, Printer, X } from 'lucide-react';
import {
  ABOUT_CONTENT,
  EXPERIENCE_LIST,
  PROFILE,
  PROJECTS_LIST,
  SKILL_CATEGORIES,
} from '../data/portfolioData';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
  onDownload: () => void;
}

export function ResumeModal({ open, onClose, onDownload }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#554638]/45 backdrop-blur-[3px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FFFAF0] border border-[#554638]/15 shadow-2xl animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header toolbar */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 bg-[#FFFAF0]/95 backdrop-blur-sm border-b border-[#554638]/10 px-6 py-4 no-print">
          <p className="font-display text-lg font-semibold text-[#554638]">
            Resume Summary
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#536B4D] px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[#FFFAF0] hover:bg-[#42573D] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Download (.pdf)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#F7F1E3] px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[#554638] hover:bg-[#DCE6D4]/70 transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              Print
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#554638] hover:bg-[#554638]/10 transition-colors"
              aria-label="Close resume preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable resume sheet */}
        <div className="p-6 sm:p-10 space-y-8 bg-[#FFFFFF]">
          <header className="pb-6 border-b border-[#554638]/12">
            <h2
              id="resume-modal-title"
              className="font-display text-3xl font-bold text-[#554638]"
            >
              {PROFILE.fullName}
            </h2>
            <p className="mt-1.5 text-sm font-medium text-[#536B4D]">
              {PROFILE.roleLine}
            </p>
            <p className="mt-3 text-xs sm:text-sm text-[#705F50]">
              {PROFILE.location}
              <span className="mx-2 text-[#554638]/30" aria-hidden="true">·</span>
              {PROFILE.email}
              <span className="mx-2 text-[#554638]/30" aria-hidden="true">·</span>
              <span className="tabular-nums">{PROFILE.phoneDisplay}</span>
            </p>
          </header>

          <section>
            <h3 className="text-xs font-semibold tracking-wider text-[#536B4D] uppercase mb-2.5">
              Profile
            </h3>
            <p className="text-sm leading-relaxed text-[#554638]">
              {PROFILE.shortIntro}
            </p>
          </section>

          <section>
            <h3 className="text-xs font-semibold tracking-wider text-[#536B4D] uppercase mb-3">
              Professional Experience
            </h3>
            <div className="space-y-4">
              {EXPERIENCE_LIST.map((exp) => (
                <div key={exp.id} className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[#554638]">{exp.role}</p>
                    <p className="text-xs text-[#705F50]">{exp.company}</p>
                  </div>
                  <p className="text-xs text-[#536B4D] tabular-nums shrink-0">{exp.period}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold tracking-wider text-[#536B4D] uppercase mb-3">
              Skills
            </h3>
            <div className="space-y-2 text-sm">
              {SKILL_CATEGORIES.map((cat) => (
                <p key={cat.id} className="text-[#554638]">
                  <span className="font-semibold">{cat.title}:</span>{' '}
                  <span className="text-[#705F50]">{cat.skills.join(', ')}</span>
                </p>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold tracking-wider text-[#536B4D] uppercase mb-3">
              Projects
            </h3>
            <div className="space-y-3">
              {PROJECTS_LIST.map((proj) => (
                <div key={proj.id}>
                  <p className="text-sm font-semibold text-[#554638]">{proj.title}</p>
                  <p className="text-xs text-[#705F50] mt-0.5 leading-relaxed">
                    {proj.description}
                  </p>
                  <p className="text-xs text-[#536B4D] mt-1">
                    {proj.technologies.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold tracking-wider text-[#536B4D] uppercase mb-2">
              Education
            </h3>
            <p className="text-sm font-semibold text-[#554638]">
              {ABOUT_CONTENT.education.institution}
            </p>
            <p className="text-sm text-[#705F50]">
              {ABOUT_CONTENT.education.program} — {ABOUT_CONTENT.education.detail}
            </p>
          </section>

          <p className="pt-4 border-t border-[#554638]/10 text-xs text-[#705F50]">
            Tip: You can replace the downloadable resume file in src/utils/resumeDownload.ts with your own PDF resume placed in the public directory.
          </p>
        </div>
      </div>
    </div>
  );
}
