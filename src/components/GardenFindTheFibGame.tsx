import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, X } from 'lucide-react';
import { GARDEN_BIRD_BY_ID, GARDEN_BIRDS } from '../data/gardenBirds';
import {
  createGardenFibGame,
  GARDEN_FIB_ROUNDS_COUNT,
  getCardTilt,
  getMultiGuessPoints,
  type GameSummary,
  type GardenFibOption,
  type GardenFibRound,
} from '../game/rules';
import { playComplete, playCorrect, playWrong } from '../utils/sound';
import { IntroRulesModal, TimedModal } from './GameModals';
import { GardenCard } from './GardenCard';

interface GardenFindTheFibGameProps {
  onComplete: (summary: GameSummary) => void;
  onExit: () => void;
}

export const GardenFindTheFibGame: React.FC<GardenFindTheFibGameProps> = ({
  onComplete,
  onExit,
}) => {
  const [rounds] = useState<GardenFibRound[]>(() =>
    createGardenFibGame(GARDEN_BIRDS),
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [practiseIds, setPractiseIds] = useState<string[]>([]);
  const [strongIds, setStrongIds] = useState<string[]>([]);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [foundFib, setFoundFib] = useState(false);

  const [modal, setModal] = useState<{
    visible: boolean;
    title: string;
    subtitle?: string;
    tone: 'neutral' | 'success' | 'error';
  }>({ visible: false, title: '', tone: 'neutral' });

  const timerRef = useRef<number | null>(null);
  const currentRound = rounds[roundIdx];
  const bird = currentRound ? GARDEN_BIRD_BY_ID[currentRound.birdId] : null;

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const handlePick = useCallback(
    (option: GardenFibOption) => {
      if (!currentRound || !bird || modal.visible || foundFib) return;
      if (eliminatedIds.includes(option.id)) return;

      if (!option.isFib) {
        playWrong();
        setEliminatedIds((prev) => [...prev, option.id]);
        setIncorrectCount((c) => c + 1);
        setPractiseIds((prev) =>
          prev.includes(currentRound.birdId)
            ? prev
            : [...prev, currentRound.birdId],
        );
        setModal({
          visible: true,
          title: 'That one is true!',
          subtitle: 'Keep hunting for the fib.',
          tone: 'error',
        });
        clearTimer();
        timerRef.current = window.setTimeout(() => {
          setModal((m) => ({ ...m, visible: false }));
        }, 950);
        return;
      }

      const earned = getMultiGuessPoints(eliminatedIds.length);
      const nextScore = score + earned;
      setScore(nextScore);
      setFoundFib(true);
      const nextStrong =
        eliminatedIds.length === 0 && !strongIds.includes(currentRound.birdId)
          ? [...strongIds, currentRound.birdId]
          : strongIds;
      setStrongIds(nextStrong);
      playCorrect();
      setModal({
        visible: true,
        title: 'Caught the fib!',
        subtitle: `+${earned} pts`,
        tone: 'success',
      });
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        setModal((m) => ({ ...m, visible: false }));
        setEliminatedIds([]);
        setFoundFib(false);
        if (roundIdx + 1 < rounds.length) {
          setRoundIdx((r) => r + 1);
        } else {
          playComplete();
          onComplete({
            gameTitle: 'Garden Birds · Find the Fib',
            score: nextScore,
            maxScore: GARDEN_FIB_ROUNDS_COUNT * 10,
            incorrectCount,
            practiseBirdIds: practiseIds,
            strongBirdIds: nextStrong,
            deck: 'garden',
          });
        }
      }, 1150);
    },
    [
      bird,
      currentRound,
      eliminatedIds,
      foundFib,
      incorrectCount,
      modal.visible,
      onComplete,
      practiseIds,
      roundIdx,
      rounds.length,
      score,
      strongIds,
    ],
  );

  if (!currentRound || !bird) return null;

  return (
    <section className="flex w-full flex-1 flex-col justify-between py-2">
      <div>
        <div className="flex items-center justify-between pr-14 text-xs font-medium text-[#b8d8dc]">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#c5e2e6] transition-colors hover:text-[#f6eedb]"
          >
            <ArrowLeft className="h-4 w-4" />
            Menu
          </button>
          <div className="flex items-center gap-3 tabular-nums">
            <span>
              Round {roundIdx + 1}/{GARDEN_FIB_ROUNDS_COUNT}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-[#f6eedb]" data-testid="hud-score">
              Score {score}
            </span>
          </div>
        </div>

        <div className="mt-1 text-center">
          <p className="text-xs font-medium text-[#9fd2d9]">
            Spot the 1 fib about the
          </p>
          <h1 className="mt-0.5 font-display text-2xl font-bold text-[#f6eedb]">
            {bird.name}
          </h1>
        </div>
      </div>

      <div className="my-2 flex justify-center">
        <GardenCard
          birdId={bird.id}
          category={currentRound.cardCategory}
          size="md"
          tilt={getCardTilt(roundIdx)}
          headerText={bird.name}
          footerText={currentRound.cardCategory === 'body' ? 'Garden Photo' : 'Male & Female'}
        />
      </div>

      <div className="flex flex-col gap-2.5 pb-2" data-testid="garden-fib-options">
        {currentRound.options.map((opt) => {
          const isEliminated = eliminatedIds.includes(optionKey(opt));
          const isRevealedFib = foundFib && opt.isFib;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handlePick(opt)}
              disabled={isEliminated || foundFib || modal.visible}
              data-fib={opt.isFib ? 'true' : 'false'}
              className={`flex min-h-[54px] w-full items-start gap-2.5 rounded-xl border-2 px-3.5 py-2.5 text-left text-[13px] font-medium leading-snug transition-all ${
                isRevealedFib
                  ? 'border-[#4ea377] bg-[#1e5c3d] text-[#f6eedb]'
                  : isEliminated
                    ? 'border-[#6d3833] bg-[#2a1d1c]/70 text-[#b49b98] line-through opacity-70'
                    : 'border-[#c4b18a] bg-[#f4ead3] text-[#1e2420] shadow-sm hover:-translate-y-0.5 hover:bg-[#fbf5e6]'
              }`}
            >
              {isEliminated && <X className="mt-0.5 h-4 w-4 shrink-0 text-[#d4695f]" />}
              {isRevealedFib && <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#9ae2bc]" />}
              <span>{opt.text}</span>
            </button>
          );
        })}
      </div>

      <TimedModal
        visible={modal.visible}
        title={modal.title}
        subtitle={modal.subtitle}
        tone={modal.tone}
      />
      <IntroRulesModal
        title="Find the Fib"
        rule="Tap the 1 false fact about the bird."
      />
    </section>
  );
};

function optionKey(opt: GardenFibOption): string {
  return opt.id;
}
