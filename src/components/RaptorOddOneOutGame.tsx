import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Eye, Layers, X } from 'lucide-react';
import { RAPTOR_BY_ID, RAPTOR_FAMILIES } from '../data/raptors';
import {
  RAPTOR_SPECIES,
  RAPTOR_SPECIES_BY_ID,
  RAPTOR_SPECIES_SHEET_BY_CATEGORY,
} from '../data/raptorSpecies';
import {
  createRaptorOddOneOutGame,
  getMultiGuessPoints,
  ODD_ROUNDS_COUNT,
  type GameSummary,
  type RaptorOddCardItem,
  type RaptorOddMode,
  type RaptorOddRound,
} from '../game/rules';
import { playCardFlip, playComplete, playCorrect, playWrong } from '../utils/sound';
import { TimedModal } from './GameModals';
import { RaptorSpeciesCard } from './RaptorSpeciesCard';

interface RaptorOddOneOutGameProps {
  onComplete: (summary: GameSummary) => void;
  onExit: () => void;
}

const GRID_TILTS: Array<-3 | 3> = [-3, 3, 3, -3];

const SINGULAR_FAMILY_LABEL: Record<string, string> = {
  'true-hawks': 'True Hawk',
  falcons: 'Falcon',
  buzzards: 'Buzzard',
  eagles: 'Eagle',
  kites: 'Kite',
  harriers: 'Harrier',
  osprey: 'Osprey',
  owls: 'Owl',
};

function getSingularLabel(familyId: string, fallbackName: string): string {
  return SINGULAR_FAMILY_LABEL[familyId] ?? fallbackName;
}

export const RaptorOddOneOutGame: React.FC<RaptorOddOneOutGameProps> = ({
  onComplete,
  onExit,
}) => {
  const [mode, setMode] = useState<RaptorOddMode | null>(null);
  const [rounds, setRounds] = useState<RaptorOddRound[]>([]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [practiseFamilyIds, setPractiseFamilyIds] = useState<string[]>([]);
  const [strongFamilyIds, setStrongFamilyIds] = useState<string[]>([]);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [foundOdd, setFoundOdd] = useState(false);

  const [modal, setModal] = useState<{
    visible: boolean;
    title: string;
    subtitle?: string;
    tone: 'neutral' | 'success' | 'error';
  }>({ visible: false, title: '', tone: 'neutral' });

  const timerRef = useRef<number | null>(null);
  const currentRound = rounds[roundIdx] ?? null;
  const targetFamily = currentRound ? RAPTOR_BY_ID[currentRound.targetFamilyId] : null;
  const oddSpecies = currentRound ? RAPTOR_SPECIES_BY_ID[currentRound.oddSpeciesId] : null;

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const startMode = (chosenMode: RaptorOddMode) => {
    playCardFlip();
    const newRounds = createRaptorOddOneOutGame(
      chosenMode,
      RAPTOR_SPECIES,
      RAPTOR_FAMILIES,
    );
    setMode(chosenMode);
    setRounds(newRounds);
    setRoundIdx(0);
    setScore(0);
    setIncorrectCount(0);
    setPractiseFamilyIds([]);
    setStrongFamilyIds([]);
    setEliminatedIds([]);
    setFoundOdd(false);
  };

  useEffect(() => {
    if (!mode || !targetFamily || !currentRound) return;
    const singular = getSingularLabel(targetFamily.id, targetFamily.name);
    setModal({
      visible: true,
      title: mode === 'lookalike' ? `Not a ${singular}` : singular.toUpperCase(),
      subtitle:
        roundIdx === 0
          ? 'Tap the 1 card that doesn’t match.'
          : mode === 'lookalike'
            ? `Round ${roundIdx + 1} of ${ODD_ROUNDS_COUNT} · Spot the outsider`
            : `Round ${roundIdx + 1} of ${ODD_ROUNDS_COUNT} · 4 different angles`,
      tone: 'neutral',
    });
    clearTimer();
    timerRef.current = window.setTimeout(
      () => {
        setModal((m) => ({ ...m, visible: false }));
      },
      roundIdx === 0 ? 2000 : 1500,
    );
    return clearTimer;
  }, [currentRound, mode, roundIdx, targetFamily]);

  const handleCardPick = useCallback(
    (card: RaptorOddCardItem) => {
      if (!currentRound || !targetFamily || !oddSpecies || !mode || modal.visible || foundOdd) {
        return;
      }
      if (eliminatedIds.includes(card.id)) return;

      const pickedSpecies = RAPTOR_SPECIES_BY_ID[card.speciesId];

      if (!card.isOddOneOut) {
        playWrong();
        setEliminatedIds((prev) => [...prev, card.id]);
        setIncorrectCount((c) => c + 1);
        setPractiseFamilyIds((prev) =>
          prev.includes(currentRound.targetFamilyId)
            ? prev
            : [...prev, currentRound.targetFamilyId],
        );
        setModal({
          visible: true,
          title: 'Whoops!',
          subtitle: `That one is a ${pickedSpecies?.name ?? targetFamily.name} (${targetFamily.name}).`,
          tone: 'error',
        });
        clearTimer();
        timerRef.current = window.setTimeout(() => {
          setModal((m) => ({ ...m, visible: false }));
        }, 1100);
        return;
      }

      const earned = getMultiGuessPoints(eliminatedIds.length);
      const nextScore = score + earned;
      setScore(nextScore);
      setFoundOdd(true);
      if (eliminatedIds.length === 0) {
        setStrongFamilyIds((prev) =>
          prev.includes(currentRound.targetFamilyId)
            ? prev
            : [...prev, currentRound.targetFamilyId],
        );
      }
      playCorrect();
      setModal({
        visible: true,
        title: 'Well done!',
        subtitle: `+${earned} pts · ${oddSpecies.name} (${oddSpecies.familyLabel})`,
        tone: 'success',
      });
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        setModal((m) => ({ ...m, visible: false }));
        setEliminatedIds([]);
        setFoundOdd(false);
        if (roundIdx + 1 < rounds.length) {
          setRoundIdx((r) => r + 1);
        } else {
          playComplete();
          onComplete({
            gameTitle:
              mode === 'lookalike'
                ? 'Odd One Out · Lookalike Mode'
                : 'Odd One Out · Family Mode',
            score: nextScore,
            maxScore: ODD_ROUNDS_COUNT * 10,
            incorrectCount,
            practiseBirdIds: practiseFamilyIds,
            strongBirdIds:
              eliminatedIds.length === 0 &&
              !strongFamilyIds.includes(currentRound.targetFamilyId)
                ? [...strongFamilyIds, currentRound.targetFamilyId]
                : strongFamilyIds,
            deck: 'raptors',
          });
        }
      }, 1150);
    },
    [
      currentRound,
      eliminatedIds,
      foundOdd,
      incorrectCount,
      modal.visible,
      mode,
      oddSpecies,
      onComplete,
      practiseFamilyIds,
      roundIdx,
      rounds.length,
      score,
      strongFamilyIds,
      targetFamily,
    ],
  );

  // Mode chooser screen
  if (!mode) {
    return (
      <section className="flex w-full flex-1 flex-col py-2" data-testid="raptor-odd-mode-picker">
        <div className="mb-4 pr-14">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#c5e2e6] transition-colors hover:text-[#f6eedb]"
          >
            <ArrowLeft className="h-4 w-4" />
            Raptors Menu
          </button>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#f6eedb]">
            Odd One Out
          </h1>
          <p className="mt-1 text-sm text-[#b2d4d9]">
            Choose a mode · 15 rounds · 10 / 5 / 2 points
          </p>
        </div>

        <div className="my-auto flex flex-col gap-4 pb-8">
          <button
            type="button"
            onClick={() => startMode('family')}
            data-testid="raptor-odd-family-btn"
            className="parchment-card group w-full -rotate-[1.6deg] rounded-2xl p-3 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
          >
            <div className="flex items-start gap-3.5 rounded-xl border border-[#b59f75]/80 p-3.5">
              <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#12363e] text-[#d9a03b]">
                <Layers className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-xl font-bold text-[#1e2420]">
                  Family Mode
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#424943]">
                  Spot the outsider among 3 different angles of the named raptor
                  family (never repeating a body part on screen).
                </p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => startMode('lookalike')}
            data-testid="raptor-odd-lookalike-btn"
            className="parchment-card group w-full rotate-[1.8deg] rounded-2xl p-3 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
          >
            <div className="flex items-start gap-3.5 rounded-xl border border-[#b59f75]/80 p-3.5">
              <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#7b2e26] text-[#f6eedb]">
                <Eye className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <h2 className="font-display text-xl font-bold text-[#1e2420]">
                    Lookalike Mode
                  </h2>
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#9c342a]">
                    Harder
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#424943]">
                  All 8 families on the same angle—compare 1, 2, or 3 family birds
                  against 1 tricky outsider (2 to 4 cards per round).
                </p>
              </div>
            </div>
          </button>
        </div>
      </section>
    );
  }

  if (!currentRound || !targetFamily) return null;

  const sharedLabel = currentRound.sharedCategory
    ? RAPTOR_SPECIES_SHEET_BY_CATEGORY[currentRound.sharedCategory].label
    : null;

  return (
    <section className="flex w-full flex-1 flex-col justify-between py-2">
      <div>
        <div className="flex items-center justify-between pr-14 text-xs font-medium text-[#b8d8dc]">
          <button
            type="button"
            onClick={() => {
              clearTimer();
              setMode(null);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#c5e2e6] transition-colors hover:text-[#f6eedb]"
          >
            <ArrowLeft className="h-4 w-4" />
            Modes
          </button>
          <div className="flex items-center gap-3 tabular-nums">
            <span>
              Round {roundIdx + 1}/{ODD_ROUNDS_COUNT}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-[#f6eedb]" data-testid="hud-score">
              Score {score}
            </span>
          </div>
        </div>

        <div className="mt-1.5 text-center">
          <p className="text-xs font-medium text-[#9fd2d9]">
            {mode === 'lookalike'
              ? (() => {
                  const matchCount = currentRound.cards.length - 1;
                  return matchCount === 1
                    ? `1 belongs to this family (${sharedLabel}) — spot the outsider`
                    : `${matchCount} belong to this family (${sharedLabel}) — spot the outsider`;
                })()
              : targetFamily.id === 'osprey' || targetFamily.id === 'eagles' || targetFamily.id === 'owls'
                ? 'Spot the 1 card that is not an'
                : 'Spot the 1 card that is not a'}
          </p>
          <h1
            className="mt-0.5 font-display text-3xl font-bold uppercase tracking-wide text-[#f6eedb]"
            data-testid="target-family-name"
          >
            {mode === 'lookalike'
              ? targetFamily.name
              : getSingularLabel(targetFamily.id, targetFamily.name)}
          </h1>
        </div>
      </div>

      {/* Responsive card grid: 4 (2×2), 3 (2 top + 1 centered), or 2 (side-by-side) */}
      <div
        className={`my-auto grid grid-cols-2 gap-3.5 px-1 py-3 ${
          currentRound.cards.length === 2 ? 'items-center' : ''
        }`}
        data-testid="raptor-odd-grid"
        data-card-count={currentRound.cards.length}
      >
        {currentRound.cards.map((card, idx) => {
          const isEliminated = eliminatedIds.includes(card.id);
          const isRevealedOdd = foundOdd && card.isOddOneOut;
          const species = RAPTOR_SPECIES_BY_ID[card.speciesId];
          const sheetMeta = RAPTOR_SPECIES_SHEET_BY_CATEGORY[card.category];
          const tilt = GRID_TILTS[idx % GRID_TILTS.length];
          const isCenteredThird =
            currentRound.cards.length === 3 && idx === 2;

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardPick(card)}
              disabled={isEliminated || foundOdd || modal.visible}
              aria-label={`Choose ${sheetMeta.label} card`}
              data-odd={card.isOddOneOut ? 'true' : 'false'}
              className={`group relative rounded-[14px] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b] disabled:cursor-default ${
                isCenteredThird ? 'col-span-2 mx-auto w-[calc(50%-0.4375rem)]' : ''
              }`}
            >
              <RaptorSpeciesCard
                speciesId={card.speciesId}
                category={card.category}
                size="sm"
                tilt={tilt}
                footerText={
                  isRevealedOdd || isEliminated
                    ? species?.name ?? sheetMeta.label
                    : mode === 'lookalike'
                      ? 'Which bird?'
                      : sheetMeta.label
                }
                className={`${
                  !isEliminated && !foundOdd
                    ? 'group-hover:rotate-0 group-hover:-translate-y-0.5'
                    : ''
                } ${isEliminated ? 'opacity-55' : ''}`}
                statusOverlay={
                  isEliminated ? (
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-[7px] bg-[#1e2420]/30">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#b53f34] text-[#f6eedb] shadow-md">
                        <X className="h-5 w-5" strokeWidth={2.75} />
                      </span>
                    </span>
                  ) : isRevealedOdd ? (
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-[7px] bg-[#2b7a52]/25">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2b7a52] text-[#f6eedb] shadow-md">
                        <Check className="h-5 w-5" strokeWidth={2.75} />
                      </span>
                    </span>
                  ) : undefined
                }
              />
            </button>
          );
        })}
      </div>

      <p className="pb-3 text-center text-xs text-[#95bdc2]">
        1st try: 10 pts · 2nd try: 5 pts · 3rd try: 2 pts
      </p>

      <TimedModal
        visible={modal.visible}
        title={modal.title}
        subtitle={modal.subtitle}
        tone={modal.tone}
        testId={roundIdx === 0 && modal.tone === 'neutral' ? 'game-intro-modal' : undefined}
        onDismiss={() => {
          if (modal.tone === 'neutral') {
            clearTimer();
            setModal((m) => ({ ...m, visible: false }));
          }
        }}
      />
    </section>
  );
};
