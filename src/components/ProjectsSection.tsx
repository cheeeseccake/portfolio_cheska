import { PROJECTS_LIST, type ProjectItem } from '../data/portfolioData';
import { ProjectCard } from './ProjectCard';

interface ProjectsSectionProps {
  onOpenProject: (project: ProjectItem) => void;
}

export function ProjectsSection({ onOpenProject }: ProjectsSectionProps) {
  return (
    <section
      id="projects"
      className="scroll-mt-20 py-16 sm:py-24 bg-[#DCE6D4]/32 border-y border-[#554638]/8"
      aria-labelledby="projects-heading"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12">
          <div>
            <p className="font-pixel text-[10px] text-[#536B4D] tracking-wide mb-3">
              04 · Projects &amp; Development Work
            </p>
            <h2
              id="projects-heading"
              className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-tight text-[#554638]"
            >
              The Project Peaks
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#705F50] max-w-md leading-relaxed">
            Web-based modules built within the Bestlink College of the Philippines HRMS environment. Screenshot frames are left as replaceable placeholders.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 items-stretch">
          {PROJECTS_LIST.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpenModal={onOpenProject}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
