import { useEffect, useState } from 'react';
import { ExternalLink, Image as ImageIcon, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

const DEMO_EMAIL = 'cheska.jalotjot@icloud.com';

function demoMailto(project: ProjectItem): string {
  const subject = encodeURIComponent(`Demo Request: ${project.title}`);
  const body = encodeURIComponent(
    `Hi Cheska,\n\nI would like to request a demo of the "${project.title}" project.\n\nBest regards`
  );
  return `mailto:${DEMO_EMAIL}?subject=${subject}&body=${body}`;
}
export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;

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
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#554638]/45 backdrop-blur-[3px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FFFAF0] border border-[#554638]/15 shadow-2xl animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-[#FFFAF0]/95 backdrop-blur-sm border-b border-[#554638]/10 px-6 py-4">
          <p className="font-pixel text-[10px] text-[#536B4D]">
            Project {project.number}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#554638] hover:bg-[#554638]/10 transition-colors"
            aria-label="Close project details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Illustrated project artwork */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F7F1E3] border-b border-[#554638]/10">
          {!imgError ? (
            <img
              src={project.image}
              alt={project.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#F7F1E3] via-[#DCE6D4]/55 to-[#C6E9EE]/45">
              <div className="w-14 h-14 rounded-xl bg-[#FFFFFF] border border-[#554638]/10 flex items-center justify-center text-[#536B4D] mb-4 shadow-sm">
                <ImageIcon className="w-6 h-6 stroke-[1.75]" aria-hidden="true" />
              </div>
              <p className="font-display text-lg font-medium text-[#554638]">
                {project.artworkCaption}
              </p>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-xs text-[#705F50] mb-1.5">{project.category}</p>
            <h3
              id="project-modal-title"
              className="font-display text-2xl sm:text-3xl font-semibold text-[#554638] leading-snug"
            >
              {project.title}
            </h3>
          </div>

          <p className="text-[15px] leading-[1.75] text-[#554638]">
            {project.description}
          </p>

          <p className="text-sm leading-[1.7] text-[#705F50]">
            {project.context}
          </p>

          <div className="pt-4 border-t border-[#554638]/10">
            <p className="text-xs text-[#705F50] mb-1.5">Technologies used</p>
            <p className="text-sm font-medium text-[#536B4D]">
              {project.technologies.join(' · ')}
            </p>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#536B4D] px-5 py-2 text-sm font-medium text-[#FFFAF0] hover:bg-[#42573D] transition-colors whitespace-nowrap shrink-0"
                >
                  Visit Live Site
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
              <a
                href={demoMailto(project)}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#536B4D] px-5 py-2 text-sm font-medium text-[#FFFAF0] hover:bg-[#42573D] transition-colors whitespace-nowrap shrink-0"
              >
                Request Demo
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#F7F1E3] px-5 py-2 text-sm font-medium text-[#554638] hover:bg-[#DCE6D4]/70 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
