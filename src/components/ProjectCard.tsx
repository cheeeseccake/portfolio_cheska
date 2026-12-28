import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, Image as ImageIcon, Maximize2 } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';

interface ProjectCardProps {
  project: ProjectItem;
  onOpenModal: (project: ProjectItem) => void;
}

const DEMO_EMAIL = 'cheska.jalotjot@icloud.com';

function demoMailto(project: ProjectItem): string {
  const subject = encodeURIComponent(`Demo Request: ${project.title}`);
  const body = encodeURIComponent(
    `Hi Cheska,\n\nI would like to request a demo of the "${project.title}" project.\n\nBest regards`
  );
  return `mailto:${DEMO_EMAIL}?subject=${subject}&body=${body}`;
}

export function ProjectCard({ project, onOpenModal }: ProjectCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [imgError, setImgError] = useState(false);

  return (
    <article className="card-paper rounded-2xl border border-[#554638]/10 overflow-hidden flex flex-col transition-all duration-200 hover:border-[#8DA77B]/65">
      {/* Illustrated project artwork with resilient fallback */}
      <button
        type="button"
        onClick={() => onOpenModal(project)}
        className="group relative aspect-[16/10] w-full overflow-hidden bg-[#F7F1E3] border-b border-[#554638]/10 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#536B4D]"
        aria-label={`View details for ${project.title}`}
      >
        {!imgError ? (
          <>
            <img
              src={project.image}
              alt={project.imageAlt}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
            <span
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#3F3126]/35 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              aria-hidden="true"
            />
            <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-[#FFFAF0]/95 px-2.5 py-1.5 text-xs font-medium text-[#3F3126] opacity-0 shadow-sm transition-opacity duration-200 group-hover:opacity-100">
              <Maximize2 className="w-3.5 h-3.5 text-[#536B4D]" aria-hidden="true" />
              View artwork
            </span>
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F7F1E3] via-[#DCE6D4]/55 to-[#C6E9EE]/45">
            <div className="w-12 h-12 rounded-xl bg-[#FFFFFF] border border-[#554638]/10 flex items-center justify-center text-[#536B4D] mb-3 shadow-sm">
              <ImageIcon className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
            </div>
            <p className="font-display text-base font-medium text-[#554638]">
              {project.artworkCaption}
            </p>
          </div>
        )}
      </button>

      {/* Content */}
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <p className="text-xs text-[#705F50] mb-2">
          <span>Project {project.number}</span>
          <span className="mx-2 text-[#554638]/30" aria-hidden="true">·</span>
          <span>{project.category}</span>
        </p>

        <h3 className="font-display text-2xl font-semibold text-[#554638] leading-snug">
          {project.title}
        </h3>

        <p className="mt-3 text-[15px] leading-[1.7] text-[#705F50]">
          {project.description}
        </p>

        {/* Clean unboxed tech stack */}
        <p className="mt-5 pt-4 border-t border-[#554638]/8 text-xs sm:text-[13px] font-medium text-[#536B4D] leading-relaxed">
          {project.technologies.join(' · ')}
        </p>

        {/* Expandable context details */}
        {expanded && (
          <div className="mt-4 rounded-xl bg-[#FFFAF0] border border-[#554638]/10 p-4 text-sm leading-relaxed text-[#554638] animate-panel-reveal">
            <p className="font-medium text-[#536B4D] mb-1">Project Context</p>
            <p>{project.context}</p>
            <p className="mt-2.5 text-xs text-[#705F50]">
              {project.artworkCaption}
            </p>
          </div>
        )}

        {/* Working action row */}
        <div className="mt-auto pt-6 flex flex-wrap items-center gap-3">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#536B4D] px-4 py-2 text-sm font-medium text-[#FFFAF0] hover:bg-[#42573D] transition-colors whitespace-nowrap shrink-0"
            >
              Visit Live Site
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}

          <a
            href={demoMailto(project)}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#536B4D] px-4 py-2 text-sm font-medium text-[#FFFAF0] hover:bg-[#42573D] transition-colors whitespace-nowrap shrink-0"
          >
            Request Demo
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#F7F1E3] px-4 py-2 text-sm font-medium text-[#554638] hover:bg-[#DCE6D4]/70 transition-colors whitespace-nowrap shrink-0"
          >
            {expanded ? 'Hide details' : 'More details'}
            {expanded ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenModal(project)}
            className="inline-flex min-h-[40px] items-center justify-center px-2 text-sm font-medium text-[#536B4D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Quick view
          </button>
        </div>
      </div>
    </article>
  );
}
