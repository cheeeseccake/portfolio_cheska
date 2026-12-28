import { useEffect, useMemo, useState } from 'react';
import { Bug, CheckCircle2, Coffee, Flower2, HelpCircle, Layers, X } from 'lucide-react';
import type { SideQuest } from '../../world/constants';

interface SideQuestGameModalProps {
  quest: SideQuest | null;
  onComplete: (quest: SideQuest) => void;
  onIgnore: (quest: SideQuest) => void;
  onClose: () => void;
  nextLevelLabel?: string;
}

type Stage = 'intro' | 'playing' | 'won';

export function SideQuestGameModal({
  quest,
  onComplete,
  onIgnore,
  onClose,
  nextLevelLabel,
}: SideQuestGameModalProps) {
  const [stage, setStage] = useState<Stage>('intro');

  useEffect(() => {
    setStage('intro');
  }, [quest?.id]);

  if (!quest) return null;

  const handleWin = () => {
    setStage('won');
    onComplete(quest);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3F3126]/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sidequest-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#FFFAF0] border border-[#3F3126]/16 shadow-2xl overflow-hidden animate-modal-enter">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-6 pt-5 pb-4 border-b border-[#3F3126]/10 bg-[#F7EFE0]">
          <div>
            <p className="text-[11px] font-semibold" style={{ color: quest.accentCss }}>
              {quest.number} · {quest.locationLabel}
            </p>
            <h2
              id="sidequest-title"
              className="mt-0.5 font-display text-2xl font-semibold text-[#3F3126]"
            >
              {quest.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close side quest"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#5E4E40] hover:bg-[#3F3126]/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {stage === 'intro' && (
            <div className="space-y-5">
              <div className="flex items-start gap-3.5 rounded-xl bg-[#F7EFE0]/75 border border-[#3F3126]/10 p-4">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#FFFAF0]"
                  style={{ backgroundColor: quest.accentCss }}
                >
                  {quest.gameType === 'memory' && <Coffee className="w-5 h-5" />}
                  {quest.gameType === 'triage' && <HelpCircle className="w-5 h-5" />}
                  {quest.gameType === 'stack' && <Layers className="w-5 h-5" />}
                  {quest.gameType === 'bugs' && <Bug className="w-5 h-5" />}
                  {quest.gameType === 'blossoms' && <Flower2 className="w-5 h-5" />}
                </div>
                <p className="text-sm leading-relaxed text-[#554638]">
                  {quest.shortGoal}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => setStage('playing')}
                  className="flex-1 inline-flex min-h-[44px] items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium text-[#FFFAF0] transition-opacity hover:opacity-92 whitespace-nowrap"
                  style={{ backgroundColor: quest.accentCss }}
                >
                  Play Mini-Game
                </button>
                <button
                  type="button"
                  onClick={() => onIgnore(quest)}
                  className="flex-1 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#EFE4CF] px-4 py-2.5 text-sm font-medium text-[#3F3126] hover:bg-[#E4D5B7] transition-colors whitespace-nowrap"
                >
                  {nextLevelLabel ? `Ignore & go to ${nextLevelLabel}` : 'Ignore Side Quest'}
                </button>
              </div>
            </div>
          )}

          {stage === 'playing' && (
            <div className="space-y-4">
              {quest.gameType === 'memory' && <MemoryMiniGame onWin={handleWin} />}
              {quest.gameType === 'triage' && <TriageMiniGame onWin={handleWin} />}
              {quest.gameType === 'stack' && <StackMiniGame onWin={handleWin} />}
              {quest.gameType === 'bugs' && <BugSpotterMiniGame onWin={handleWin} />}
              {quest.gameType === 'blossoms' && <BlossomCatchMiniGame onWin={handleWin} />}

              <div className="pt-3 border-t border-[#3F3126]/10 flex justify-end">
                <button
                  type="button"
                  onClick={() => onIgnore(quest)}
                  className="text-xs font-medium text-[#705F50] hover:text-[#3F3126] hover:underline underline-offset-4"
                >
                  Ignore side quest & continue
                </button>
              </div>
            </div>
          )}

          {stage === 'won' && (
            <div className="space-y-5 text-center py-2">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#DCE6D4] text-[#3E5939]">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#3F3126]">
                  Side Quest Complete!
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5E4E40]">
                  {quest.completionNote}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#3E5939] px-5 py-2.5 text-sm font-medium text-[#FFFAF0] hover:bg-[#2F462B] transition-colors"
              >
                {nextLevelLabel ? `Continue to ${nextLevelLabel}` : 'Return to Map'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
 * 01 · Morning Coffee Pairs (3×2 cozy matching mini-game)
 * ----------------------------------------------------- */
function MemoryMiniGame({ onWin }: { onWin: () => void }) {
  const deck = useMemo(() => {
    const items = [
      { key: 'coffee', label: 'Coffee' },
      { key: 'coffee', label: 'Coffee' },
      { key: 'leaf', label: 'Meadow' },
      { key: 'leaf', label: 'Meadow' },
      { key: 'notes', label: 'Notes' },
      { key: 'notes', label: 'Notes' },
    ];
    // Deterministic cozy shuffle
    return [items[0], items[3], items[4], items[1], items[5], items[2]];
  }, []);

  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);

  const handleFlip = (idx: number) => {
    if (locked || flipped.includes(idx) || matched.includes(idx)) return;
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const [a, b] = nextFlipped;
      if (deck[a].key === deck[b].key) {
        const nextMatched = [...matched, a, b];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === deck.length) {
          window.setTimeout(onWin, 280);
        }
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 550);
      }
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-[#705F50]">
        Matched {matched.length / 2} of 3 pairs
      </p>
      <div className="grid grid-cols-3 gap-2.5">
        {deck.map((card, i) => {
          const isOpen = flipped.includes(i) || matched.includes(i);
          const isDone = matched.includes(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => handleFlip(i)}
              className={`min-h-[76px] rounded-xl border text-xs font-semibold transition-colors ${
                isDone
                  ? 'bg-[#DCE6D4] border-[#3E5939]/40 text-[#3E5939]'
                  : isOpen
                    ? 'bg-[#FFFFFF] border-[#E88F74] text-[#3F3126]'
                    : 'bg-[#F0E6D2] border-[#3F3126]/12 text-[#705F50] hover:bg-[#E7DAC1]'
              }`}
            >
              {isOpen ? card.label : '?'}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------
 * 02 · Ticket Triage Sort (route 4 customer inquiries)
 * ----------------------------------------------------- */
const TRIAGE_TICKETS = [
  { text: '“I need a copy of my latest invoice.”', lane: 'Billing' },
  { text: '“My website shows a DNS error.”', lane: 'Technical' },
  { text: '“Please help me update my email.”', lane: 'Account' },
  { text: '“Just following up on my live chat.”', lane: 'Chat' },
];
const TRIAGE_LANES = ['Billing', 'Technical', 'Account', 'Chat'];

function TriageMiniGame({ onWin }: { onWin: () => void }) {
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const current = TRIAGE_TICKETS[index];

  const handlePick = (lane: string) => {
    if (lane === current.lane) {
      setFeedback('Nice routing!');
      if (index + 1 >= TRIAGE_TICKETS.length) {
        window.setTimeout(onWin, 280);
      } else {
        window.setTimeout(() => {
          setIndex((i) => i + 1);
          setFeedback(null);
        }, 260);
      }
    } else {
      setFeedback(`Try "${current.lane}" for this ticket.`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-[#F7EFE0] border border-[#3F3126]/12 p-4">
        <p className="text-[11px] font-medium text-[#705F50] tabular-nums">
          Ticket {index + 1} of {TRIAGE_TICKETS.length}
        </p>
        <p className="mt-1.5 font-display text-lg font-medium text-[#3F3126]">
          {current.text}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {TRIAGE_LANES.map((lane) => (
          <button
            key={lane}
            type="button"
            onClick={() => handlePick(lane)}
            className="min-h-[44px] rounded-xl bg-[#FFFFFF] border border-[#3F3126]/16 text-xs font-semibold text-[#3F3126] hover:bg-[#DCE6D4]/60 hover:border-[#3E5939]/40 transition-colors"
          >
            {lane}
          </button>
        ))}
      </div>
      {feedback && <p className="text-xs font-medium text-[#B35332]">{feedback}</p>}
    </div>
  );
}

/* -------------------------------------------------------
 * 03 · Build the Stack Bridge (tap 1 -> 4 in order)
 * ----------------------------------------------------- */
const STACK_ORDER = [
  { step: 1, label: 'HTML & CSS (Layout)' },
  { step: 2, label: 'JavaScript (Interaction)' },
  { step: 3, label: 'PHP (Server Logic)' },
  { step: 4, label: 'MySQL (Database)' },
];

function StackMiniGame({ onWin }: { onWin: () => void }) {
  const choices = useMemo(
    () => [STACK_ORDER[2], STACK_ORDER[0], STACK_ORDER[3], STACK_ORDER[1]],
    []
  );
  const [placed, setPlaced] = useState<number[]>([]);
  const [hint, setHint] = useState<string | null>(null);

  const handleTap = (step: number) => {
    if (placed.includes(step)) return;
    const expected = placed.length + 1;
    if (step === expected) {
      const next = [...placed, step];
      setPlaced(next);
      setHint(null);
      if (next.length === STACK_ORDER.length) {
        window.setTimeout(onWin, 280);
      }
    } else {
      setHint(`Pick step ${expected}: ${STACK_ORDER[expected - 1].label}`);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-[#705F50] tabular-nums">
        Planks placed: {placed.length} / 4 (start with Layout)
      </p>
      <div className="space-y-2">
        {choices.map((item) => {
          const isPlaced = placed.includes(item.step);
          return (
            <button
              key={item.step}
              type="button"
              onClick={() => handleTap(item.step)}
              disabled={isPlaced}
              className={`w-full min-h-[44px] flex items-center justify-between rounded-xl border px-4 text-xs font-semibold transition-colors ${
                isPlaced
                  ? 'bg-[#DCE6D4] border-[#286A78]/35 text-[#286A78]'
                  : 'bg-[#FFFFFF] border-[#3F3126]/14 text-[#3F3126] hover:bg-[#EBF4F6]'
              }`}
            >
              <span>{item.label}</span>
              {isPlaced ? <span>Placed</span> : <span className="text-[#705F50]">Tap</span>}
            </button>
          );
        })}
      </div>
      {hint && <p className="text-xs font-medium text-[#286A78]">{hint}</p>}
    </div>
  );
}

/* -------------------------------------------------------
 * 04 · Garden Bug Spotter (tap 5 peeking bugs on 3×3 grid)
 * ----------------------------------------------------- */
function BugSpotterMiniGame({ onWin }: { onWin: () => void }) {
  const [caught, setCaught] = useState(0);
  const [activeCell, setActiveCell] = useState(4);
  const goal = 5;

  const handleCatch = (idx: number) => {
    if (idx !== activeCell) return;
    const next = caught + 1;
    setCaught(next);
    if (next >= goal) {
      window.setTimeout(onWin, 220);
      return;
    }
    setActiveCell((prev) => (prev + 2 + (next % 3)) % 9);
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-[#705F50] tabular-nums">
        Bugs spotted: {caught} / {goal}
      </p>
      <div className="grid grid-cols-3 gap-2.5">
        {Array.from({ length: 9 }).map((_, idx) => {
          const hasBug = idx === activeCell;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleCatch(idx)}
              className={`min-h-[68px] flex items-center justify-center rounded-xl border transition-colors ${
                hasBug
                  ? 'bg-[#F2B8A6] border-[#B35332]/50 text-[#3F3126]'
                  : 'bg-[#F7EFE0] border-[#3F3126]/10'
              }`}
              aria-label={hasBug ? 'Catch peeking bug' : 'Empty garden tile'}
            >
              {hasBug && <Bug className="w-6 h-6" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------
 * 05 · Postcard Blossom Catch (tap 5 drifting blossoms)
 * ----------------------------------------------------- */
function BlossomCatchMiniGame({ onWin }: { onWin: () => void }) {
  const [picked, setPicked] = useState<number[]>([]);
  const positions = [
    { top: '12%', left: '16%' },
    { top: '20%', left: '68%' },
    { top: '48%', left: '38%' },
    { top: '66%', left: '14%' },
    { top: '64%', left: '72%' },
  ];

  const handlePick = (i: number) => {
    if (picked.includes(i)) return;
    const next = [...picked, i];
    setPicked(next);
    if (next.length === positions.length) {
      window.setTimeout(onWin, 260);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-[#705F50] tabular-nums">
        Blossoms collected: {picked.length} / {positions.length}
      </p>
      <div className="relative h-48 w-full rounded-xl bg-gradient-to-b from-[#FCE6E3] to-[#E6EFE0] border border-[#3F3126]/10 overflow-hidden">
        {positions.map((pos, i) => {
          const isPicked = picked.includes(i);
          if (isPicked) return null;
          return (
            <button
              key={i}
              type="button"
              onClick={() => handlePick(i)}
              style={{ top: pos.top, left: pos.left }}
              aria-label={`Collect blossom ${i + 1}`}
              className="absolute flex h-12 w-12 items-center justify-center rounded-full bg-[#FFFAF0] border-2 border-[#E88F74] text-[#B3534A] shadow-md transition-transform hover:scale-110"
            >
              <Flower2 className="w-6 h-6" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
