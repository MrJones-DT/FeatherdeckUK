import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, X } from 'lucide-react';
import { RAPTOR_FIB_BANK } from '../data/raptorSpecies';
import {
  createRaptorFibGame,
  getCardTilt,
  getMultiGuessPoints,
  RAPTOR_FIB_ROUNDS_COUNT,
  type GameSummary,
  type RaptorFibOption,
  type RaptorFibRound,
} from '../game/rules';
import { playComplete, playCorrect, playWrong } from '../utils/sound';
import { IntroRulesModal, TimedModal } from './GameModals';
import { RaptorSpeciesCard } from './RaptorSpeciesCard';

interface RaptorFindTheFibGameProps {
  onComplete: (summary: GameSummary) => void;
  onExit: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C'];

export const RaptorFindTheFibGame: React.FC<RaptorFindTheFibGameProps> = ({
  onComplete,
  onExit,
}) => {
  const [rounds] = useState<RaptorFibRound[]>(() => createRaptorFibGame(RAPTOR_FIB_BANK));
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [practiseIds, setPractiseIds] = useState<string[]>([]);
  const [strongIds, setStrongIds] = useState<string[]>([]);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);

  const [modal, setModal] = useState<{
    visible: boolean;
    title: string;
    subtitle?: string;
    tone: 'success' | 'error';
  }>({ visible: false, title: '', tone: 'success' });

  const timerRef = useRef<number | null>(null);
  const currentRound = rounds[roundIdx];

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const handleSelectOption = useCallback(
    (option: RaptorFibOption) => {
      if (!currentRound || solved || modal.visible) return;
      if (eliminatedIds.includes(option.id)) return;

      if (!option.isFib) {
        playWrong();
        setEliminatedIds((prev) => [...prev, option.id]);
        setIncorrectCount((c) => c + 1);
        setPractiseIds((prev) =>
          prev.includes(currentRound.speciesId)
            ? prev
            : [...prev, currentRound.speciesId],
        );
        setModal({
          visible: true,
          title: 'Whoops!',
          subtitle: 'That statement is actually true.',
          tone: 'error',
        });
        clearTimer();
        timerRef.current = window.setTimeout(() => {
          setModal((m) => ({ ...m, visible: false }));
        }, 1050);
        return;
      }

      const earned = getMultiGuessPoints(eliminatedIds.length);
      const nextScore = score + earned;
      setScore(nextScore);
      setSolved(true);
      const nextStrong =
        eliminatedIds.length === 0 && !strongIds.includes(currentRound.speciesId)
          ? [...strongIds, currentRound.speciesId]
          : strongIds;
      setStrongIds(nextStrong);
      playCorrect();
      setModal({
        visible: true,
        title: `Spotted the fib! +${earned}`,
        subtitle: currentRound.correction,
        tone: 'success',
      });
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        setModal((m) => ({ ...m, visible: false }));
        setEliminatedIds([]);
        setSolved(false);
        if (roundIdx + 1 < rounds.length) {
          setRoundIdx((r) => r + 1);
        } else {
          playComplete();
          onComplete({
            gameTitle: 'Find the Fib · Raptors',
            score: nextScore,
            maxScore: RAPTOR_FIB_ROUNDS_COUNT * 10,
            incorrectCount,
            practiseBirdIds: practiseIds,
            strongBirdIds: nextStrong,
            deck: 'raptor-species',
          });
        }
      }, 2100);
    },
    [
      currentRound,
      eliminatedIds,
      incorrectCount,
      modal.visible,
      onComplete,
      practiseIds,
      roundIdx,
      rounds.length,
      score,
      solved,
      strongIds,
    ],
  );

  if (!currentRound) return null;

  const tilt = getCardTilt(roundIdx);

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
              Round {roundIdx + 1}/{RAPTOR_FIB_ROUNDS_COUNT}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-[#f6eedb]" data-testid="hud-score">
              Score {score}
            </span>
          </div>
        </div>

        <div className="mt-1.5 text-center">
          <p className="text-xs font-medium text-[#9fd2d9]">
            Which statement is the fib?
          </p>
          <h1
            className="mt-0.5 font-display text-3xl font-bold text-[#f6eedb]"
            data-testid="raptor-fib-heading"
          >
            {currentRound.heading}
          </h1>
          <p className="text-xs italic text-[#b2d4d9]">{currentRound.subtitle}</p>
        </div>
      </div>

      {/* Body / Perch card */}
      <div className="my-2 flex justify-center">
        <RaptorSpeciesCard
          key={currentRound.itemId}
          speciesId={currentRound.speciesId}
          category="perch"
          size="md"
          tilt={tilt}
          showSpeciesName
          className="animate-card-enter"
        />
      </div>

      {/* Three fact choices */}
      <div className="flex flex-col gap-2.5 pb-3" data-testid="raptor-fib-options">
        {currentRound.options.map((option, idx) => {
          const isEliminated = eliminatedIds.includes(option.id);
          const isRevealedFib = solved && option.isFib;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => handleSelectOption(option)}
              disabled={isEliminated || solved || modal.visible}
              data-is-fib={option.isFib ? 'true' : 'false'}
              className={`flex min-h-[58px] w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9a03b] ${
                isRevealedFib
                  ? 'border-[#2b7a52] bg-[#e2f2e9] text-[#173d2a]'
                  : isEliminated
                    ? 'border-[#b59f75]/50 bg-[#e6dbc2]/55 text-[#4b524b] opacity-65'
                    : 'border-[#b59f75]/90 bg-[#f3ead6] text-[#1e2420] shadow-md hover:bg-[#faf4e6]'
              }`}
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  isRevealedFib
                    ? 'bg-[#2b7a52] text-[#f6eedb]'
                    : isEliminated
                      ? 'bg-[#b53f34] text-[#f6eedb]'
                      : 'bg-[#12363e] text-[#f6eedb]'
                }`}
              >
                {isRevealedFib ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
                ) : isEliminated ? (
                  <X className="h-3.5 w-3.5" strokeWidth={2.75} />
                ) : (
                  OPTION_LETTERS[idx]
                )}
              </span>
              <span className="text-[13.5px] leading-snug font-medium">
                {option.text}
                {isEliminated && (
                  <span className="mt-1 block text-xs font-semibold text-[#8c3128]">
                    True fact — try another
                  </span>
                )}
              </span>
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
        rule="Tap the 1 false fact about the raptor."
      />
    </section>
  );
};
