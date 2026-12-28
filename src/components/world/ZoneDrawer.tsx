import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Gamepad2, Lock, X } from 'lucide-react';
import {
  SIDE_QUESTS,
  WORLD_ZONES,
  type QuestStatus,
  type SideQuest,
  type ZoneId,
} from '../../world/constants';
import {
  ABOUT_CONTENT,
  EXPERIENCE_LIST,
  PROFILE,
  PROJECTS_LIST,
  SKILL_CATEGORIES,
  SUPPORT_FOCUS_AREAS,
  type ProjectItem,
} from '../../data/portfolioData';
import { ProjectCard } from '../ProjectCard';
import { ContactSection } from '../ContactSection';

interface ZoneDrawerProps {
  zoneId: ZoneId | null;
  unlockedMaxOrder: number;
  questStatuses: Record<string, QuestStatus>;
  onClose: () => void;
  onNavigateZone: (zoneId: ZoneId) => void;
  onOpenSideQuest: (quest: SideQuest) => void;
  onIgnoreSideQuest: (quest: SideQuest) => void;
  onContinueNext: (currentZoneId: ZoneId) => void;
  onOpenProject: (project: ProjectItem) => void;
  onDownloadResume: () => void;
  onOpenResume: () => void;
}

export function ZoneDrawer({
  zoneId,
  unlockedMaxOrder,
  questStatuses,
  onClose,
  onNavigateZone,
  onOpenSideQuest,
  onIgnoreSideQuest,
  onContinueNext,
  onOpenProject,
  onDownloadResume,
  onOpenResume,
}: ZoneDrawerProps) {
  useEffect(() => {
    if (!zoneId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoneId, onClose]);

  if (!zoneId) return null;

  const currentIdx = WORLD_ZONES.findIndex((z) => z.id === zoneId);
  const current = WORLD_ZONES[currentIdx];
  const prevZone = currentIdx > 0 ? WORLD_ZONES[currentIdx - 1] : null;
  const nextZone = currentIdx < WORLD_ZONES.length - 1 ? WORLD_ZONES[currentIdx + 1] : null;
  const levelQuest = SIDE_QUESTS.find((q) => q.id === current.sideQuestId)!;
  const questStatus: QuestStatus = questStatuses[levelQuest.id] ?? 'pending';
  const nextUnlocked = nextZone ? nextZone.order <= unlockedMaxOrder : false;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-[#554638]/35"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="zone-drawer-title"
    >
      <aside
        className="relative flex h-full w-full max-w-2xl flex-col bg-[#FFFAF0] text-[#554638] shadow-2xl border-l border-[#554638]/12 overflow-hidden animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[#554638]/12 bg-[#FFFAF0] px-5 sm:px-7 py-4 shrink-0">
          <div className="min-w-0">
            <p className="font-pixel text-[10px] text-[#536B4D]">
              {current.number} · {current.subtitle}
            </p>
            <h2
              id="zone-drawer-title"
              className="mt-1 font-display text-2xl font-semibold text-[#554638] truncate"
            >
              {current.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#554638] hover:bg-[#554638]/10 transition-colors shrink-0"
            aria-label="Close panel and return to 3D world"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable editorial content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-5 sm:px-7 py-6 sm:py-7 space-y-6">
          {zoneId === 'about' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl bg-[#F7F1E3] border border-[#554638]/10 p-4 sm:p-5">
                <img
                  src="/assets/aistudio/me_cdaef6b3.jpg"
                  alt={PROFILE.fullName}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-2xl object-cover object-top border-2 border-[#F2B8A6] shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-semibold text-[#554638]">
                    {PROFILE.fullName}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#536B4D] leading-relaxed">
                    {PROFILE.roleLine}
                  </p>
                  <p className="mt-1 text-xs text-[#705F50]">{PROFILE.location}</p>
                </div>
              </div>

              <p className="text-[15px] leading-[1.75] text-[#554638]">
                {ABOUT_CONTENT.intro}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                <div>
                  <h4 className="font-display text-lg font-semibold text-[#554638] mb-1.5">
                    Approach to Work
                  </h4>
                  <p className="text-sm leading-relaxed text-[#705F50]">
                    {ABOUT_CONTENT.approach}
                  </p>
                </div>
                <div>
                  <h4 className="font-display text-lg font-semibold text-[#554638] mb-1.5">
                    Career Interests
                  </h4>
                  <p className="text-sm leading-relaxed text-[#705F50]">
                    {ABOUT_CONTENT.interests}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#FFFFFF] border border-[#554638]/12 p-5 space-y-2">
                <img src="/bcp-logo.png" alt="Bestlink College of the Philippines logo" className="h-12 w-12 object-contain" />
                <p className="text-xs font-semibold text-[#536B4D]">
                  Educational Background
                </p>
                <p className="font-display text-xl font-semibold text-[#554638]">
                  {ABOUT_CONTENT.education.institution}
                </p>
                <p className="text-sm font-medium text-[#554638]">
                  {ABOUT_CONTENT.education.program}
                </p>
                <p className="text-sm text-[#705F50]">
                  {ABOUT_CONTENT.education.detail}
                </p>
              </div>
            </div>
          )}

          {zoneId === 'experience' && (
            <div className="space-y-6">
              <p className="text-[15px] leading-relaxed text-[#705F50]">
                {SUPPORT_FOCUS_AREAS.join(' · ')}
              </p>

              <ol className="relative space-y-4 before:absolute before:left-[9px] before:top-3 before:bottom-3 before:w-px before:bg-[#8DA77B]/50">
                {EXPERIENCE_LIST.map((item, idx) => (
                  <li key={item.id} className="relative pl-8">
                    <span
                      aria-hidden="true"
                      className={`absolute left-[3px] top-5 h-3 w-3 rounded-full border-2 ${
                        idx === 0
                          ? 'border-[#536B4D] bg-[#F2B8A6]'
                          : 'border-[#536B4D]/75 bg-[#FFFAF0]'
                      }`}
                    />
                    <article className="rounded-2xl bg-[#FFFFFF] border border-[#554638]/10 p-4 sm:p-5">
                      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-x-4 gap-y-1">
                        <h3 className="font-display text-lg font-semibold text-[#554638] min-w-0">
                          {item.role}
                        </h3>
                        <p className="text-xs font-medium text-[#536B4D] tabular-nums shrink-0 whitespace-nowrap">
                          {item.period}
                        </p>
                      </div>
                      <p className="mt-1 text-sm font-medium text-[#705F50]">
                        {item.company}
                      </p>
                      <p className="mt-2.5 pt-2.5 border-t border-[#554638]/8 text-xs text-[#705F50]">
                        {item.channelFocus}
                      </p>
                    </article>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {zoneId === 'skills' && (
            <div className="space-y-5">
              {SKILL_CATEGORIES.map((category) => (
                <div
                  key={category.id}
                  className="rounded-2xl bg-[#FFFFFF] border border-[#554638]/10 p-5"
                >
                  <h3 className="font-display text-xl font-semibold text-[#554638]">
                    {category.title}
                  </h3>
                  <p className="text-xs text-[#705F50] mt-0.5 mb-4">
                    {category.subtitle}
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[#554638]">
                    {category.skills.map((skill) => (
                      <li key={skill} className="flex items-center gap-2.5">
                        <span className="w-1.5 h-1.5 bg-[#8DA77B] shrink-0" aria-hidden="true" />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {zoneId === 'projects' && (
            <div className="space-y-6">
              {PROJECTS_LIST.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onOpenModal={onOpenProject}
                />
              ))}
            </div>
          )}

          {zoneId === 'contact' && (
            <ContactSection
              compact
              onDownloadResume={onDownloadResume}
              onOpenResume={onOpenResume}
            />
          )}
          {/* Per-level optional mini-game Side Quest card */}
          <div className="rounded-2xl bg-[#F7F1E3] border border-[#554638]/14 p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold" style={{ color: levelQuest.accentCss }}>
                  {levelQuest.number} · Optional Mini-Game Side Quest
                </p>
                <h4 className="font-display text-lg font-semibold text-[#3F3126] mt-0.5">
                  {levelQuest.title}
                </h4>
                <p className="text-xs leading-relaxed text-[#705F50] mt-0.5">
                  {levelQuest.shortGoal}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {questStatus === 'completed' ? (
                  <>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#3E5939]">
                      <CheckCircle2 className="w-4 h-4" />
                      Completed
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenSideQuest(levelQuest)}
                      className="inline-flex h-9 items-center rounded-lg bg-[#FFFFFF] border border-[#3F3126]/14 px-3 text-xs font-medium text-[#3F3126] hover:bg-[#EFE4CF] transition-colors whitespace-nowrap"
                    >
                      Replay
                    </button>
                  </>
                ) : questStatus === 'skipped' ? (
                  <>
                    <span className="text-xs font-medium text-[#705F50]">Ignored</span>
                    <button
                      type="button"
                      onClick={() => onOpenSideQuest(levelQuest)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#FFFFFF] border border-[#3F3126]/14 px-3 text-xs font-medium text-[#3F3126] hover:bg-[#EFE4CF] transition-colors whitespace-nowrap"
                    >
                      <Gamepad2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Play
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenSideQuest(levelQuest)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium text-[#FFFAF0] hover:opacity-92 transition-opacity whitespace-nowrap"
                      style={{ backgroundColor: levelQuest.accentCss }}
                    >
                      <Gamepad2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Play Quest
                    </button>
                    <button
                      type="button"
                      onClick={() => onIgnoreSideQuest(levelQuest)}
                      className="inline-flex h-9 items-center rounded-lg bg-[#FFFFFF] border border-[#3F3126]/14 px-3 text-xs font-medium text-[#5E4E40] hover:bg-[#EFE4CF] transition-colors whitespace-nowrap"
                    >
                      Ignore
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer sequential chapter navigation */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#554638]/12 bg-[#F7F1E3] px-5 sm:px-7 py-3.5 shrink-0">
          {prevZone ? (
            <button
              type="button"
              onClick={() => onNavigateZone(prevZone.id)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#FFFFFF] border border-[#554638]/14 px-3 py-1.5 text-xs font-medium text-[#554638] hover:border-[#536B4D]/50 transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              {prevZone.subtitle}
            </button>
          ) : (
            <span className="w-16" aria-hidden="true" />
          )}

          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-[#3D5938] hover:underline underline-offset-4 whitespace-nowrap"
          >
            Back to map
          </button>

          {nextZone ? (
            <button
              type="button"
              onClick={() => onContinueNext(current.id)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#536B4D] px-3 py-1.5 text-xs font-medium text-[#FFFAF0] hover:bg-[#42573D] transition-colors whitespace-nowrap"
            >
              {!nextUnlocked && questStatus === 'pending' && (
                <Lock className="w-3 h-3 opacity-85" aria-hidden="true" />
              )}
              Next: {nextZone.subtitle}
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#536B4D] px-3 py-1.5 text-xs font-medium text-[#FFFAF0] hover:bg-[#42573D] transition-colors whitespace-nowrap"
            >
              Finish Tour
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
