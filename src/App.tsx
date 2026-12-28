import { useCallback, useEffect, useState } from 'react';
import { Car, Check } from 'lucide-react';
import { AboutSection } from './components/AboutSection';
import { BackToTop } from './components/BackToTop';
import { ContactSection } from './components/ContactSection';
import { DestinationsSection } from './components/DestinationsSection';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProjectModal } from './components/ProjectModal';
import { ProjectsSection } from './components/ProjectsSection';
import { ResumeModal } from './components/ResumeModal';
import { SkillsSection } from './components/SkillsSection';
import { StorybookDivider } from './components/StorybookDivider';
import { InteractiveWorldView } from './components/world/InteractiveWorldView';
import type { ProjectItem } from './data/portfolioData';
import { triggerResumeDownload } from './utils/resumeDownload';

const SECTION_IDS = ['about', 'experience', 'skills', 'projects', 'contact'];

export default function App() {
  const [viewMode, setViewMode] = useState<'world' | 'classic'>('world');
  const [activeSection, setActiveSection] = useState<string>('');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState(false);

  // Track active section cleanly in Classic Scroll View
  useEffect(() => {
    if (viewMode !== 'classic') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    SECTION_IDS.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [viewMode]);

  const handleNavigate = useCallback((sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (!element) return;
    setActiveSection(sectionId);
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleDownloadResume = useCallback(() => {
    triggerResumeDownload();
    setDownloadNotice(true);
    window.setTimeout(() => setDownloadNotice(false), 3000);
  }, []);

  return (
    <div className="min-h-screen bg-[#FFFAF0] text-[#554638] flex flex-col">
      {viewMode === 'world' ? (
        <InteractiveWorldView
          onSwitchToClassic={() => setViewMode('classic')}
          onOpenResume={() => setResumeOpen(true)}
          onDownloadResume={handleDownloadResume}
          onOpenProject={(project) => setSelectedProject(project)}
        />
      ) : (
        <>
          <a
            href="#destinations"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#536B4D] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#FFFAF0]"
          >
            Skip to portfolio sections
          </a>

          <Header
            activeSection={activeSection}
            onNavigate={handleNavigate}
            onOpenResume={() => setResumeOpen(true)}
          />

          <main className="flex-1">
            <Hero
              onExplore={() => handleNavigate('destinations')}
              onConnect={() => handleNavigate('contact')}
              onDownloadResume={handleDownloadResume}
            />

            <DestinationsSection
              activeSection={activeSection}
              onSelectDestination={handleNavigate}
            />

            <StorybookDivider />

            <AboutSection />

            <ExperienceTimeline />

            <SkillsSection />

            <ProjectsSection onOpenProject={(project) => setSelectedProject(project)} />

            <ContactSection
              onDownloadResume={handleDownloadResume}
              onOpenResume={() => setResumeOpen(true)}
            />
          </main>

          <Footer onNavigate={handleNavigate} />

          <button
            type="button"
            onClick={() => {
              window.scrollTo({ top: 0 });
              setViewMode('world');
            }}
            className="fixed bottom-5 left-5 z-30 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#F2B8A6] px-4 py-2 text-xs font-semibold text-[#554638] shadow-[0_8px_20px_-6px_rgba(85,70,56,0.3)] hover:bg-[#e7a590] transition-colors no-print"
          >
            <Car className="w-4 h-4" aria-hidden="true" />
            Drive 3D World
          </button>

          <BackToTop />
        </>
      )}

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <ResumeModal
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
        onDownload={handleDownloadResume}
      />

      {/* Quiet resume download confirmation notice */}
      {downloadNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 rounded-xl bg-[#536B4D] px-4 py-2.5 text-sm font-medium text-[#FFFAF0] shadow-lg animate-modal-enter no-print"
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Resume downloaded (Maria_Cheska_Jalotjot_Resume.txt)</span>
        </div>
      )}
    </div>
  );
}
