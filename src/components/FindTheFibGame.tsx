import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, X } from 'lucide-react';
import { BIRD_BY_ID, CORVIDS } from '../data/corvids';
import {
  createFibGame,
  FIB_ROUNDS_COUNT,
  getCardTilt,
  getMultiGuessPoints,
  type FibOption,
  type FibRound,
  type GameSummary,
} from '../game/rules';
import { playComplete, playCorrect, playWrong } from '../utils/sound';
import { BirdCard } from './BirdCard';
import { IntroRulesModal, TimedModal } from './GameModals';

interface FindTheFibGameProps {
  onComplete: (summary: GameSummary) => void;
  onExit: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C'];

export const FindTheFibGame: React.FC<FindTheFibGameProps> = ({
  onComplete,
  onExit,
}) => {
  const [rounds] = useState<FibRound[]>(() => createFibGame(CORVIDS));
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [practiseIds, setPractiseIds] = useState<string[]>([]);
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
  const bird = currentRound ? BIRD_BY_ID[currentRound.birdId] : null;

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const handleSelectOption = useCallback(
    (option: FibOption) => {
      if (!currentRound || !bird || solved || modal.visible) return;
      if (eliminatedIds.includes(option.id)) return;

      if (!option.isFib) {
        playWrong();
        setEliminatedIds((prev) => [...prev, option.id]);
        setIncorrectCount((c) => c + 1);
        setPractiseIds((prev) =>
          prev.includes(currentRound.birdId) ? prev : [...prev, currentRound.birdId],
        );
        setModal({
          visible: true,
          title: 'Whoops!',
          subtitle: 'That fact is actually true.',
          tone: 'error',
        });
        clearTimer();
        timerRef.current = window.setTimeout(() => {
          setModal((m) => ({ ...m, visible: false }));
        }, 1000);
        return;
      }

      // Found the fib!
      const earned = getMultiGuessPoints(eliminatedIds.length);
      const nextScore = score + earned;
      setScore(nextScore);
      setSolved(true);
      playCorrect();
      setModal({
        visible: true,
        title: 'Well done!',
        subtitle: `You spotted the fib · +${earned} points`,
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
            gameTitle: 'Find the fib',
            score: nextScore,
            maxScore: FIB_ROUNDS_COUNT * 10,
            incorrectCount,
            practiseBirdIds: practiseIds,
          });
        }
      }, 1000);
    },
    [
      bird,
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
    ],
  );

  if (!currentRound || !bird) return null;

  const tilt = getCardTilt(roundIdx);

  return (
    <section className="flex w-full flex-1 flex-col justify-between py-2">
      {/* Top HUD */}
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
              Round {roundIdx + 1}/{FIB_ROUNDS_COUNT}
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
            data-testid="target-bird-name"
          >
            {bird.name}
          </h1>
        </div>
      </div>

      {/* Body card (Card 1) */}
      <div className="my-2 flex justify-center">
        <BirdCard
          key={bird.id}
          birdId={bird.id}
          category="body"
          size="md"
          tilt={tilt}
          showBirdName
          className="animate-card-enter"
        />
      </div>

      {/* Three fact choices */}
      <div className="flex flex-col gap-2.5 pb-3" data-testid="fib-options">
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
              className={`flex min-h-[58px] w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9a03b] ${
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
              <span className="text-sm leading-snug font-medium">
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
        title="Find the fib"
        rule="Tap the 1 false fact about the bird."
      />
    </section>
  );
};
