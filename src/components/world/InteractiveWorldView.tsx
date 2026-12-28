import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  FileText,
  Gamepad2,
  Lock,
  Map as MapIcon,
  PartyPopper,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PROFILE, type ProjectItem } from '../../data/portfolioData';
import {
  SIDE_QUESTS,
  WORLD_ZONES,
  type QuestStatus,
  type SideQuest,
  type SideQuestId,
  type WorldZone,
  type ZoneId,
} from '../../world/constants';
import { PortfolioWorldEngine, type CameraMode } from '../../world/PortfolioWorldEngine';
import { ConfettiBurst } from './ConfettiBurst';
import { SideQuestGameModal } from './SideQuestGameModal';
import { WelcomeIntro } from './WelcomeIntro';
import { ZoneDrawer } from './ZoneDrawer';
import { BackgroundMusic } from './BackgroundMusic';
import { NowPlayingFlash } from './NowPlayingFlash';

const JOURNEY_STORAGE_KEY = 'cheska_journey_v2';
const UI_STORAGE_KEY = 'cheska_ui_v2';

interface SavedJourney {
  unlockedMaxOrder: number;
  questStatuses: Record<string, QuestStatus>;
  exploredLevels: ZoneId[];
  finaleShown?: boolean;
}

interface SavedUI {
  soundOn?: boolean;
  cameraMode?: CameraMode;
  activeZone?: ZoneId | null;
}

function loadJourney(): SavedJourney {
  try {
    const raw = window.localStorage.getItem(JOURNEY_STORAGE_KEY);
    if (!raw) return { unlockedMaxOrder: 0, questStatuses: {}, exploredLevels: [] };
    const parsed = JSON.parse(raw) as Partial<SavedJourney>;
    const maxOrder =
      typeof parsed.unlockedMaxOrder === 'number'
        ? Math.max(0, Math.min(WORLD_ZONES.length - 1, Math.floor(parsed.unlockedMaxOrder)))
        : 0;
    const statuses: Record<string, QuestStatus> = {};
    if (parsed.questStatuses && typeof parsed.questStatuses === 'object') {
      SIDE_QUESTS.forEach((q) => {
        const val = parsed.questStatuses![q.id];
        if (val === 'completed' || val === 'skipped' || val === 'pending') {
          statuses[q.id] = val;
        }
      });
    }
    const validZones = new Set<string>(WORLD_ZONES.map((z) => z.id));
    const explored = Array.isArray(parsed.exploredLevels)
      ? parsed.exploredLevels.filter((id): id is ZoneId => typeof id === 'string' && validZones.has(id))
      : [];
    return {
      unlockedMaxOrder: maxOrder,
      questStatuses: statuses,
      exploredLevels: explored,
      finaleShown: Boolean(parsed.finaleShown),
    };
  } catch {
    return { unlockedMaxOrder: 0, questStatuses: {}, exploredLevels: [] };
  }
}

function saveJourney(journey: SavedJourney): void {
  try {
    window.localStorage.setItem(JOURNEY_STORAGE_KEY, JSON.stringify(journey));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function loadUI(): SavedUI {
  try {
    const raw = window.localStorage.getItem(UI_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<SavedUI>;
  } catch {
    return {};
  }
}

function saveUI(next: Partial<SavedUI>): void {
  try {
    const current = loadUI();
    window.localStorage.setItem(UI_STORAGE_KEY, JSON.stringify({ ...current, ...next }));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

interface InteractiveWorldViewProps {
  onSwitchToClassic: () => void;
  onOpenResume: () => void;
  onDownloadResume: () => void;
  onOpenProject: (project: ProjectItem) => void;
}

interface LevelSuccessBanner {
  completedZone: WorldZone;
  nextZone: WorldZone;
}

export function InteractiveWorldView({
  onSwitchToClassic,
  onOpenResume,
  onDownloadResume,
  onOpenProject,
}: InteractiveWorldViewProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<PortfolioWorldEngine | null>(null);
  const lockNoticeTimer = useRef<number | null>(null);

  const initialJourney = useRef<SavedJourney>(loadJourney()).current;
  const savedUI = loadUI();

  const [showIntro, setShowIntro] = useState(true);
  const [showLevels, setShowLevels] = useState(false);
  const [showQuestsMenu, setShowQuestsMenu] = useState(false);
  const [cameraMode, setCameraMode] = useState<CameraMode>(savedUI.cameraMode ?? 'closeup');
  const [currentBiome, setCurrentBiome] = useState<WorldZone>(WORLD_ZONES[0]);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [hoveredZone, setHoveredZone] = useState<ZoneId | null>(null);
  const [openZone, setOpenZone] = useState<ZoneId | null>(savedUI.activeZone ?? null);
  const [activeZone, setActiveZone] = useState<ZoneId | null>(savedUI.activeZone ?? 'about');

  const [unlockedMaxOrder, setUnlockedMaxOrder] = useState<number>(initialJourney.unlockedMaxOrder);
  const [questStatuses, setQuestStatuses] = useState<Record<string, QuestStatus>>(
    initialJourney.questStatuses
  );
  const [exploredLevels, setExploredLevels] = useState<ZoneId[]>(initialJourney.exploredLevels);
  const [finaleShown, setFinaleShown] = useState<boolean>(Boolean(initialJourney.finaleShown));

  const [activeSideQuest, setActiveSideQuest] = useState<SideQuest | null>(null);
  const [pendingAdvanceTo, setPendingAdvanceTo] = useState<ZoneId | null>(null);
  const [levelSuccess, setLevelSuccess] = useState<LevelSuccessBanner | null>(null);
  const [showFinaleModal, setShowFinaleModal] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const [confettiActive, setConfettiActive] = useState(false);

  const [lockNotice, setLockNotice] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(savedUI.soundOn ?? true);
  const [currentTrack, setCurrentTrack] = useState<{ artist: string; title: string } | null>(null);
  const [flashVisible, setFlashVisible] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const showNotice = useCallback((msg: string) => {
    setLockNotice(msg);
    if (lockNoticeTimer.current) window.clearTimeout(lockNoticeTimer.current);
    lockNoticeTimer.current = window.setTimeout(() => setLockNotice(null), 3200);
  }, []);

  const persist = useCallback(
    (
      nextOrder: number,
      nextStatuses: Record<string, QuestStatus>,
      nextExplored: ZoneId[],
      nextFinaleShown: boolean
    ) => {
      saveJourney({
        unlockedMaxOrder: nextOrder,
        questStatuses: nextStatuses,
        exploredLevels: nextExplored,
        finaleShown: nextFinaleShown,
      });
    },
    []
  );

  const triggerFinale = useCallback(
    (nextOrder: number, nextStatuses: Record<string, QuestStatus>, nextExplored: ZoneId[]) => {
      setLevelSuccess(null);
      setOpenZone(null);
      setActiveSideQuest(null);
      setFinaleShown(true);
      setShowFinaleModal(true);
      setConfettiActive(true);
      setConfettiKey((k) => k + 1);
      engineRef.current?.celebrateJourneyComplete();
      persist(nextOrder, nextStatuses, nextExplored, true);
    },
    [persist]
  );

  const markLevelExplored = useCallback(
    (
      zoneId: ZoneId,
      opts?: {
        nextOrderOverride?: number;
        nextStatusesOverride?: Record<string, QuestStatus>;
        showBanner?: boolean;
      }
    ) => {
      const nextOrder = opts?.nextOrderOverride ?? unlockedMaxOrder;
      const nextStatuses = opts?.nextStatusesOverride ?? questStatuses;

      const updatedExplored = exploredLevels.includes(zoneId)
        ? exploredLevels
        : [...exploredLevels, zoneId];

      if (updatedExplored !== exploredLevels) {
        setExploredLevels(updatedExplored);
      }

      const allExplored = WORLD_ZONES.every((z) => updatedExplored.includes(z.id));
      if (allExplored && !finaleShown) {
        triggerFinale(nextOrder, nextStatuses, updatedExplored);
        return;
      }

      persist(nextOrder, nextStatuses, updatedExplored, finaleShown);

      const current = WORLD_ZONES.find((z) => z.id === zoneId);
      if (!current) return;
      const nextZone = WORLD_ZONES.find((z) => z.order === current.order + 1);
      if (nextZone && nextZone.order <= nextOrder) {
        engineRef.current?.setGuideTarget(nextZone.id);
        if (opts?.showBanner) {
          setLevelSuccess({ completedZone: current, nextZone });
        }
      }
    },
    [exploredLevels, finaleShown, persist, questStatuses, triggerFinale, unlockedMaxOrder]
  );

  const unlockNextAfter = useCallback(
    (zoneId: ZoneId, nextStatuses: Record<string, QuestStatus>, nextExplored?: ZoneId[]) => {
      const z = WORLD_ZONES.find((item) => item.id === zoneId);
      if (!z) return unlockedMaxOrder;
      const targetOrder = Math.min(WORLD_ZONES.length - 1, z.order + 1);
      const nextOrder = Math.max(unlockedMaxOrder, targetOrder);
      setUnlockedMaxOrder(nextOrder);
      engineRef.current?.setUnlockedLevelOrder(nextOrder);
      persist(nextOrder, nextStatuses, nextExplored ?? exploredLevels, finaleShown);
      return nextOrder;
    },
    [exploredLevels, finaleShown, persist, unlockedMaxOrder]
  );

  const handleZoneOpen = useCallback((zoneId: ZoneId) => {
    setLevelSuccess(null);
    setActiveZone(zoneId);
    setOpenZone(zoneId);
    setExploredLevels((prev) => (prev.includes(zoneId) ? prev : [...prev, zoneId]));
    // Clear trail once visitor arrives at its destination
    engineRef.current?.setGuideTarget(null);
  }, []);

  const handleZoneHover = useCallback((label: string | null, zoneId: ZoneId | null) => {
    setHoverLabel(label);
    setHoveredZone(zoneId);
  }, []);

  const handleBiomeChange = useCallback((zone: WorldZone) => {
    setCurrentBiome(zone);
  }, []);

  const handleSideQuestOpen = useCallback((quest: SideQuest) => {
    setLevelSuccess(null);
    setShowQuestsMenu(false);
    setPendingAdvanceTo(null);
    setActiveSideQuest(quest);
  }, []);

  const handleLockedAttempt = useCallback(
    (target: WorldZone, required: WorldZone) => {
      showNotice(
        `Complete ${required.number} ${required.subtitle} first to unlock ${target.number} ${target.subtitle}.`
      );
    },
    [showNotice]
  );

  const handleCameraModeChange = useCallback((mode: CameraMode) => {
    setCameraMode(mode);
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const saved = loadJourney();
    const resolvedIds = SIDE_QUESTS.filter(
      (q) => saved.questStatuses[q.id] === 'completed' || saved.questStatuses[q.id] === 'skipped'
    ).map((q) => q.id);

    const engine = new PortfolioWorldEngine(mount, {
      onZoneOpen: handleZoneOpen,
      onZoneHover: handleZoneHover,
      onBiomeChange: handleBiomeChange,
      onSideQuestOpen: handleSideQuestOpen,
      onLockedAttempt: handleLockedAttempt,
      onCameraModeChange: handleCameraModeChange,
      onContextLost: () => setContextLost(true),
    });
    engine.setUnlockedLevelOrder(saved.unlockedMaxOrder);
    engine.setResolvedSideQuests(resolvedIds);
    engineRef.current = engine;

    return () => {
      if (lockNoticeTimer.current) window.clearTimeout(lockNoticeTimer.current);
      engine.dispose();
      engineRef.current = null;
    };
  }, [
    handleZoneOpen,
    handleZoneHover,
    handleBiomeChange,
    handleSideQuestOpen,
    handleLockedAttempt,
    handleCameraModeChange,
  ]);

  useEffect(() => {
    engineRef.current?.setInputLocked(
      showIntro || openZone !== null || activeSideQuest !== null || showFinaleModal
    );
  }, [showIntro, openZone, activeSideQuest, showFinaleModal]);

  useEffect(() => {
    saveUI({ activeZone });
  }, [activeZone]);

  const handleToggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      engineRef.current?.setSoundEnabled(next);
      saveUI({ soundOn: next });
      return next;
    });
  };

  const handleToggleCameraMode = () => {
    const next: CameraMode = cameraMode === 'closeup' ? 'overview' : 'closeup';
    setCameraMode(next);
    saveUI({ cameraMode: next });
    engineRef.current?.setCameraMode(next);
  };

  const handleSelectLevel = (zoneId: ZoneId) => {
    const target = WORLD_ZONES.find((z) => z.id === zoneId);
    if (!target) return;

    if (target.order > unlockedMaxOrder) {
      const required = WORLD_ZONES[unlockedMaxOrder];
      handleLockedAttempt(target, required);
      return;
    }

    setShowIntro(false);
    saveUI({ activeZone: zoneId });
    setShowQuestsMenu(false);
    setLevelSuccess(null);
    setActiveZone(zoneId);
    setOpenZone(null);
    engineRef.current?.selectLevel(zoneId, true);
  };

  const handleSelectSideQuest = (questId: SideQuestId) => {
    const q = SIDE_QUESTS.find((item) => item.id === questId);
    if (!q) return;
    const parent = WORLD_ZONES.find((z) => z.id === q.zoneId);
    if (parent && parent.order > unlockedMaxOrder) {
      const required = WORLD_ZONES[unlockedMaxOrder];
      handleLockedAttempt(parent, required);
      return;
    }
    setShowIntro(false);
    saveUI({});
    setShowQuestsMenu(false);
    setLevelSuccess(null);
    setOpenZone(null);
    engineRef.current?.selectSideQuest(questId);
  };

  const handleCloseDrawer = () => {
    const closingId = openZone;
    setOpenZone(null);
    if (closingId) {
      markLevelExplored(closingId, { showBanner: true });
    }
  };

  const handleCompleteQuest = (quest: SideQuest) => {
    const nextStatuses: Record<string, QuestStatus> = {
      ...questStatuses,
      [quest.id]: 'completed',
    };
    setQuestStatuses(nextStatuses);
    const updatedExplored = exploredLevels.includes(quest.zoneId)
      ? exploredLevels
      : [...exploredLevels, quest.zoneId];
    setExploredLevels(updatedExplored);
    const nextOrder = unlockNextAfter(quest.zoneId, nextStatuses, updatedExplored);
    engineRef.current?.celebrateSideQuest(quest.id);

    const z = WORLD_ZONES.find((item) => item.id === quest.zoneId);
    const nextZ = z ? WORLD_ZONES.find((item) => item.order === z.order + 1) : undefined;
    if (nextZ && nextZ.order <= nextOrder) {
      engineRef.current?.setGuideTarget(nextZ.id);
    }
  };

  const handleIgnoreQuest = (quest: SideQuest) => {
    const nextStatuses: Record<string, QuestStatus> = {
      ...questStatuses,
      [quest.id]: questStatuses[quest.id] === 'completed' ? 'completed' : 'skipped',
    };
    setQuestStatuses(nextStatuses);
    const updatedExplored = exploredLevels.includes(quest.zoneId)
      ? exploredLevels
      : [...exploredLevels, quest.zoneId];
    setExploredLevels(updatedExplored);
    const nextOrder = unlockNextAfter(quest.zoneId, nextStatuses, updatedExplored);
    const resolvedIds = SIDE_QUESTS.filter(
      (q) => nextStatuses[q.id] === 'completed' || nextStatuses[q.id] === 'skipped'
    ).map((q) => q.id);
    engineRef.current?.setResolvedSideQuests(resolvedIds);

    const advanceId = pendingAdvanceTo;
    setActiveSideQuest(null);
    setPendingAdvanceTo(null);

    if (advanceId) {
      const target = WORLD_ZONES.find((z) => z.id === advanceId);
      if (target && target.order <= nextOrder) {
        setOpenZone(null);
        setActiveZone(advanceId);
        engineRef.current?.selectLevel(advanceId, true);
      }
      return;
    }

    markLevelExplored(quest.zoneId, {
      nextOrderOverride: nextOrder,
      nextStatusesOverride: nextStatuses,
      showBanner: true,
    });
  };

  const handleCloseQuestModal = () => {
    const finishedQuest = activeSideQuest;
    const advanceId = pendingAdvanceTo;
    setActiveSideQuest(null);
    setPendingAdvanceTo(null);

    if (advanceId) {
      const target = WORLD_ZONES.find((z) => z.id === advanceId);
      if (target && target.order <= unlockedMaxOrder) {
        setOpenZone(null);
        setActiveZone(advanceId);
        engineRef.current?.selectLevel(advanceId, true);
      }
      return;
    }

    if (finishedQuest) {
      markLevelExplored(finishedQuest.zoneId, { showBanner: true });
    }
  };

  const handleContinueNextFromDrawer = (currentZoneId: ZoneId) => {
    const idx = WORLD_ZONES.findIndex((z) => z.id === currentZoneId);
    if (idx < 0 || idx >= WORLD_ZONES.length - 1) return;
    const current = WORLD_ZONES[idx];
    const nextZone = WORLD_ZONES[idx + 1];
    const quest = SIDE_QUESTS.find((q) => q.id === current.sideQuestId)!;
    const status = questStatuses[quest.id] ?? 'pending';

    if (status === 'pending' && nextZone.order > unlockedMaxOrder) {
      setOpenZone(null);
      setPendingAdvanceTo(nextZone.id);
      setActiveSideQuest(quest);
      return;
    }

    const updatedExplored = exploredLevels.includes(currentZoneId)
      ? exploredLevels
      : [...exploredLevels, currentZoneId];
    setExploredLevels(updatedExplored);
    const nextOrder = unlockNextAfter(currentZoneId, questStatuses, updatedExplored);
    if (nextZone.order <= nextOrder) {
      setOpenZone(null);
      setLevelSuccess({ completedZone: current, nextZone });
      engineRef.current?.setGuideTarget(nextZone.id);
      setActiveZone(nextZone.id);
      engineRef.current?.selectLevel(nextZone.id, true);
    }
  };

  const handleResetProgress = () => {
    const empty: Record<string, QuestStatus> = {};
    setUnlockedMaxOrder(0);
    setQuestStatuses(empty);
    setExploredLevels([]);
    setFinaleShown(false);
    setShowFinaleModal(false);
    setConfettiActive(false);
    setLevelSuccess(null);
    persist(0, empty, [], false);
    setOpenZone(null);
    setActiveSideQuest(null);
    setPendingAdvanceTo(null);
    setShowQuestsMenu(false);
    engineRef.current?.setGuideTarget(null);
    engineRef.current?.setUnlockedLevelOrder(0);
    engineRef.current?.setResolvedSideQuests([]);
    engineRef.current?.selectLevel('about', false);
    showNotice('Journey reset — starting fresh at Level 01 · About.');
  };

  const completedCount = SIDE_QUESTS.filter((q) => questStatuses[q.id] === 'completed').length;
  const resolvedCount = SIDE_QUESTS.filter(
    (q) => questStatuses[q.id] === 'completed' || questStatuses[q.id] === 'skipped'
  ).length;
  const allWorldsExplored = WORLD_ZONES.every((z) => exploredLevels.includes(z.id));

  const modalNextLevel = activeSideQuest
    ? (() => {
        const idx = WORLD_ZONES.findIndex((z) => z.id === activeSideQuest.zoneId);
        return idx >= 0 && idx < WORLD_ZONES.length - 1 ? WORLD_ZONES[idx + 1].subtitle : undefined;
      })()
    : undefined;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#9ED7E3] select-none">
      {/* Full-viewport 3D canvas container */}
      <div ref={mountRef} className="h-full w-full" aria-label="Interactive 3D portfolio world" />

      {/* Celebratory Confetti Overlay once all 5 worlds are explored */}
      <ConfettiBurst active={confettiActive} triggerKey={confettiKey} />

      {/* Minimal Top-Left Brand Mark */}
      <div className="fixed top-4 left-4 z-20 flex items-center gap-3 rounded-2xl bg-[#F7EFE0]/95 border border-[#3F3126]/14 px-3.5 py-2 shadow-[0_6px_20px_-8px_rgba(63,49,38,0.24)]">
        <img
          src="/assets/aistudio/me_cdaef6b3.jpg"
          alt={PROFILE.fullName}
          referrerPolicy="no-referrer"
          className="h-9 w-9 rounded-full object-cover object-top border-2 border-[#E88F74] shrink-0"
        />
        <div className="leading-tight">
          <p className="font-display text-sm sm:text-base font-semibold text-[#3F3126] whitespace-nowrap">
            {PROFILE.brandTitle}
          </p>
          <p className="text-[11px] text-[#5E4E40] whitespace-nowrap">
            {PROFILE.fullName}
          </p>
        </div>
      </div>

      {/* Top-Center Biome & Progress Indicator */}
      {!showIntro && !openZone && !showFinaleModal && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-20 hidden md:flex items-center gap-2 rounded-full bg-[#F7EFE0]/95 border border-[#3F3126]/14 px-4 py-2 shadow-[0_6px_18px_-8px_rgba(63,49,38,0.22)] pointer-events-none">
          <span
            className="text-[11px] font-semibold tabular-nums"
            style={{ color: currentBiome.accentCss }}
          >
            {currentBiome.biome.name}
          </span>
          <span className="text-[#3F3126]/30 text-xs" aria-hidden="true">·</span>
          <span className="text-[11px] text-[#5E4E40] whitespace-nowrap tabular-nums">
            Explored {exploredLevels.length}/{WORLD_ZONES.length}
          </span>
        </div>
      )}

      {/* Minimal Top-Right Utilities */}
      <div className="fixed top-4 right-4 z-20 flex items-center gap-2">
        {!showIntro && (
          <button
            type="button"
            onClick={handleToggleCameraMode}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#F7EFE0]/95 border border-[#3F3126]/14 px-3 text-xs font-medium text-[#3F3126] hover:bg-[#FFFFFF] transition-colors shadow-[0_6px_18px_-8px_rgba(63,49,38,0.24)] whitespace-nowrap"
          >
            {cameraMode === 'closeup' ? (
              <>
                <MapIcon className="w-3.5 h-3.5 text-[#3E5939]" aria-hidden="true" />
                <span className="hidden sm:inline">Overview</span>
              </>
            ) : (
              <>
                <Compass className="w-3.5 h-3.5 text-[#B35332]" aria-hidden="true" />
                <span className="hidden sm:inline">Follow Car</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={handleToggleSound}
          aria-label={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
          title={soundOn ? 'Mute sound' : 'Sound on'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7EFE0]/95 border border-[#3F3126]/14 text-[#3F3126] hover:bg-[#FFFFFF] transition-colors shadow-[0_6px_18px_-8px_rgba(63,49,38,0.24)]"
        >
          {soundOn ? <Volume2 className="w-4 h-4 text-[#3E5939]" /> : <VolumeX className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onOpenResume}
          className="hidden lg:inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#F7EFE0]/95 border border-[#3F3126]/14 px-3.5 text-xs font-medium text-[#3F3126] hover:bg-[#FFFFFF] transition-colors shadow-[0_6px_18px_-8px_rgba(63,49,38,0.24)] whitespace-nowrap"
        >
          <FileText className="w-3.5 h-3.5 text-[#3E5939]" aria-hidden="true" />
          Resume
        </button>

        <button
          type="button"
          onClick={onSwitchToClassic}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#3E5939] px-3.5 text-xs font-medium text-[#F7EFE0] hover:bg-[#2F462B] transition-colors shadow-[0_6px_18px_-8px_rgba(62,89,57,0.45)] whitespace-nowrap"
        >
          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Classic View</span>
          <span className="sm:hidden">View</span>
        </button>
      </div>

      {/* Inline Lock / Journey Notice */}
      {!showIntro && lockNotice && !openZone && !activeSideQuest && !showFinaleModal && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 rounded-xl bg-[#3F3126] px-4 py-2 text-xs font-medium text-[#FFFAF0] shadow-lg whitespace-nowrap animate-modal-enter">
          {lockNotice}
        </div>
      )}

      {/* Level Complete Success Toast + Guide to Next Level */}
      {!showIntro && levelSuccess && !openZone && !activeSideQuest && !showFinaleModal && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-30 w-[min(92vw,440px)] rounded-2xl bg-[#FFFAF0] border border-[#3E5939]/30 p-4 shadow-[0_18px_40px_-14px_rgba(63,49,38,0.34)] animate-modal-enter">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#DCE6D4] text-[#3E5939]">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[#3E5939]">
                  Level {levelSuccess.completedZone.number} Complete
                </p>
                <p className="font-display text-lg font-semibold text-[#3F3126] leading-snug">
                  You explored {levelSuccess.completedZone.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#5E4E40]">
                  Follow the glowing trail ahead on the road to{' '}
                  <strong className="text-[#3F3126]">
                    {levelSuccess.nextZone.number} {levelSuccess.nextZone.subtitle}
                  </strong>{' '}
                  ({levelSuccess.nextZone.biome.name}).
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLevelSuccess(null)}
              aria-label="Dismiss level success message"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#5E4E40] hover:bg-[#3F3126]/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3.5 pt-3 border-t border-[#3F3126]/10 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => handleSelectLevel(levelSuccess.nextZone.id)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#3E5939] px-4 text-xs font-medium text-[#FFFAF0] hover:bg-[#2F462B] transition-colors whitespace-nowrap"
            >
              Drive to {levelSuccess.nextZone.subtitle}
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Hover hint when pointing at a 3D world landmark or Side Quest */}
      {!showIntro && hoverLabel && !openZone && !activeSideQuest && !levelSuccess && !showFinaleModal && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-20 pointer-events-none rounded-xl bg-[#F7EFE0]/95 border border-[#3E5939]/30 px-4 py-1.5 shadow-[0_8px_20px_-8px_rgba(63,49,38,0.28)] ${
            showLevels || showQuestsMenu ? 'bottom-28' : 'bottom-16'
          }`}
        >
          <p className="text-xs font-semibold text-[#3F3126] whitespace-nowrap">{hoverLabel}</p>
        </div>
      )}

      {/* Collapsible Bottom Bar — Levels HIDDEN by default, paired with Side Quests tracker */}
      {!showIntro && !openZone && !activeSideQuest && !showFinaleModal && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[94vw] gap-2">
          {showQuestsMenu && (
            <div className="w-[min(92vw,360px)] rounded-2xl bg-[#FFFAF0]/98 border border-[#3F3126]/14 p-3 shadow-[0_14px_34px_-10px_rgba(63,49,38,0.3)] animate-modal-enter">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#3F3126]/10 px-1">
                <p className="text-xs font-semibold text-[#3F3126]">
                  Level Side Quests (Optional)
                </p>
                <span className="text-[11px] font-medium text-[#3E5939] tabular-nums">
                  {completedCount} won · {resolvedCount}/{SIDE_QUESTS.length}
                </span>
              </div>
              <ul className="space-y-1">
                {SIDE_QUESTS.map((quest) => {
                  const parent = WORLD_ZONES.find((z) => z.id === quest.zoneId)!;
                  const locked = parent.order > unlockedMaxOrder;
                  const status = questStatuses[quest.id] ?? 'pending';
                  return (
                    <li key={quest.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectSideQuest(quest.id)}
                        className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                          locked ? 'opacity-55 hover:bg-[#EFE4CF]/40' : 'hover:bg-[#EFE4CF]/70'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#3F3126] truncate">
                            {quest.levelNumber} · {quest.title}
                          </p>
                          <p className="text-[11px] text-[#705F50] truncate">
                            {locked
                              ? `Unlocks with Level ${quest.levelNumber}`
                              : quest.locationLabel}
                          </p>
                        </div>
                        {locked ? (
                          <Lock className="w-3.5 h-3.5 text-[#705F50] shrink-0" aria-label="Locked" />
                        ) : status === 'completed' ? (
                          <CheckCircle2 className="w-4 h-4 text-[#3E5939] shrink-0" aria-label="Completed" />
                        ) : status === 'skipped' ? (
                          <span className="text-[11px] font-medium text-[#705F50] shrink-0">
                            Ignored
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium text-[#B35332] shrink-0">
                            Play
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-2 pt-2 border-t border-[#3F3126]/10 flex items-center justify-between px-1">
                {allWorldsExplored ? (
                  <button
                    type="button"
                    onClick={() => {
                      setShowQuestsMenu(false);
                      setShowFinaleModal(true);
                      setConfettiActive(true);
                      setConfettiKey((k) => k + 1);
                      engineRef.current?.celebrateJourneyComplete();
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B35332] hover:underline"
                  >
                    <PartyPopper className="w-3.5 h-3.5" aria-hidden="true" />
                    Replay confetti
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={handleResetProgress}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#705F50] hover:text-[#3F3126]"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  Reset progress
                </button>
              </div>
            </div>
          )}

          {showLevels && (
            <div className="flex flex-col items-center gap-1.5 animate-modal-enter">
              <button
                type="button"
                onClick={() => setShowLevels(false)}
                className="inline-flex h-7 items-center gap-1 rounded-full bg-[#F7EFE0]/95 border border-[#3F3126]/14 px-3 text-[11px] font-medium text-[#3F3126] hover:bg-[#FFFFFF] transition-colors shadow-sm"
              >
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                Hide Levels
              </button>

              <nav
                aria-label="Choose a level"
                className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl bg-[#F7EFE0]/95 border border-[#3F3126]/14 p-1.5 shadow-[0_10px_28px_-10px_rgba(63,49,38,0.28)]"
              >
                {WORLD_ZONES.map((zone) => {
                  const locked = zone.order > unlockedMaxOrder;
                  const explored = exploredLevels.includes(zone.id);
                  const isSelected = activeZone === zone.id || openZone === zone.id;
                  const isHovered = hoveredZone === zone.id;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => handleSelectLevel(zone.id)}
                      className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-3 sm:px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        locked
                          ? 'bg-transparent text-[#3F3126]/45 cursor-not-allowed'
                          : isSelected
                            ? 'bg-[#3E5939] text-[#F7EFE0]'
                            : isHovered
                              ? 'bg-[#DCE6D4] text-[#3F3126]'
                              : 'bg-transparent text-[#3F3126] hover:bg-[#E7DAC1]'
                      }`}
                    >
                      {locked ? (
                        <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                      ) : explored ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 opacity-90" aria-hidden="true" />
                      ) : (
                        <span className="font-pixel text-[8px] opacity-80">{zone.number}</span>
                      )}
                      <span>{zone.subtitle}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          )}

          {!showLevels && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowQuestsMenu(false);
                  setShowLevels(true);
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#F7EFE0]/95 border border-[#3F3126]/14 px-4 text-xs font-medium text-[#3F3126] hover:bg-[#FFFFFF] transition-colors shadow-[0_8px_22px_-8px_rgba(63,49,38,0.28)] whitespace-nowrap"
              >
                <ChevronUp className="w-4 h-4 text-[#3E5939]" aria-hidden="true" />
                Levels
              </button>

              <button
                type="button"
                onClick={() => setShowQuestsMenu((prev) => !prev)}
                className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors shadow-[0_8px_22px_-8px_rgba(63,49,38,0.28)] whitespace-nowrap tabular-nums ${
                  showQuestsMenu
                    ? 'bg-[#3E5939] border-[#3E5939] text-[#FFFAF0]'
                    : 'bg-[#F7EFE0]/95 border-[#3F3126]/14 text-[#3F3126] hover:bg-[#FFFFFF]'
                }`}
              >
                <Gamepad2
                  className={`w-3.5 h-3.5 ${showQuestsMenu ? 'text-[#F2B8A6]' : 'text-[#B35332]'}`}
                  aria-hidden="true"
                />
                Side Quests · {resolvedCount}/{SIDE_QUESTS.length}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Welcome Introduction Character Overlay */}
      {showIntro && (
        <WelcomeIntro
          onEnterMap={() => setShowIntro(false)}
          onSwitchToClassic={onSwitchToClassic}
        />
      )}

      {/* Side Quest Playable Mini-Game Modal */}
      <SideQuestGameModal
        quest={activeSideQuest}
        nextLevelLabel={modalNextLevel}
        onComplete={handleCompleteQuest}
        onIgnore={handleIgnoreQuest}
        onClose={handleCloseQuestModal}
      />

      {/* Grand Finale Modal once all 5 worlds have been explored */}
      {showFinaleModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3F3126]/45"
          role="dialog"
          aria-modal="true"
          aria-labelledby="finale-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#FFFAF0] border border-[#3F3126]/16 shadow-2xl p-6 sm:p-8 text-center animate-modal-enter">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DCE6D4] text-[#3E5939]">
              <PartyPopper className="w-7 h-7" />
            </div>
            <p className="mt-4 text-xs font-semibold text-[#B35332] tabular-nums">
              5 / 5 Worlds Explored
            </p>
            <h2
              id="finale-title"
              className="mt-1 font-display text-3xl font-semibold text-[#3F3126]"
            >
              You finished the journey!
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5E4E40]">
              Thank you for exploring every chapter of {PROFILE.fullName}&apos;s portfolio — from Sunlit Meadow to Blossom Garden. You completed{' '}
              <strong className="text-[#3F3126] tabular-nums">
                {completedCount} of {SIDE_QUESTS.length}
              </strong>{' '}
              optional side quest mini-games.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowFinaleModal(false);
                  handleSelectLevel('contact');
                }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#3E5939] px-5 py-2.5 text-sm font-medium text-[#FFFAF0] hover:bg-[#2F462B] transition-colors"
              >
                Get in Touch
              </button>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setConfettiActive(true);
                    setConfettiKey((k) => k + 1);
                    engineRef.current?.celebrateJourneyComplete();
                  }}
                  className="flex-1 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#F2B8A6]/55 px-4 py-2 text-xs font-medium text-[#3F3126] hover:bg-[#F2B8A6]/80 transition-colors"
                >
                  <PartyPopper className="w-3.5 h-3.5" aria-hidden="true" />
                  More Confetti
                </button>
                <button
                  type="button"
                  onClick={() => setShowFinaleModal(false)}
                  className="flex-1 inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#EFE4CF] px-4 py-2 text-xs font-medium text-[#3F3126] hover:bg-[#E4D5B7] transition-colors"
                >
                  Keep Exploring
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* WebGL Context Lost safety overlay */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F7EFE0] p-6 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#3F3126]">
            3D view paused
          </h2>
          <p className="mt-2 text-sm text-[#5E4E40] max-w-sm">
            WebGL graphics context was interrupted. Switch to the full Classic View portfolio below.
          </p>
          <button
            type="button"
            onClick={onSwitchToClassic}
            className="mt-5 rounded-xl bg-[#3E5939] px-5 py-2.5 text-sm font-medium text-[#F7EFE0] hover:bg-[#2F462B]"
          >
            Open Classic View
          </button>
        </div>
      )}

      {/* Slide-over portfolio chapter drawer */}
      <ZoneDrawer
        zoneId={openZone}
        unlockedMaxOrder={unlockedMaxOrder}
        questStatuses={questStatuses}
        onClose={handleCloseDrawer}
        onNavigateZone={(next) => handleSelectLevel(next)}
        onOpenSideQuest={(q) => {
          setOpenZone(null);
          setPendingAdvanceTo(null);
          setActiveSideQuest(q);
        }}
        onIgnoreSideQuest={handleIgnoreQuest}
        onContinueNext={handleContinueNextFromDrawer}
        onOpenProject={onOpenProject}
        onDownloadResume={onDownloadResume}
        onOpenResume={onOpenResume}
      />
      <BackgroundMusic
        enabled={soundOn}
        onTrackChange={(track) => {
          setCurrentTrack(track);
          setFlashVisible(true);
        }}
      />
      <NowPlayingFlash
        track={currentTrack}
        visible={flashVisible}
        onHide={() => setFlashVisible(false)}
      />
    </div>
  );
}
