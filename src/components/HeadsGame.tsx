import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, X } from 'lucide-react';
import { BIRD_BY_ID, CORVIDS } from '../data/corvids';
import {
  createHeadsGame,
  getCardTilt,
  getMultiGuessPoints,
  HEADS_ROUNDS_COUNT,
  type GameSummary,
  type HeadsOption,
  type HeadsRound,
} from '../game/rules';
import { playComplete, playCorrect, playWrong } from '../utils/sound';
import { BirdCard } from './BirdCard';
import { IntroRulesModal, TimedModal } from './GameModals';

interface HeadsGameProps {
  onComplete: (summary: GameSummary) => void;
  onExit: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const HeadsGame: React.FC<HeadsGameProps> = ({ onComplete, onExit }) => {
  const [rounds] = useState<HeadsRound[]>(() => createHeadsGame(CORVIDS));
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
  const targetBird = currentRound ? BIRD_BY_ID[currentRound.targetBirdId] : null;

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const handleSelectOption = useCallback(
    (option: HeadsOption) => {
      if (!currentRound || !targetBird || solved || modal.visible) return;
      if (eliminatedIds.includes(option.id)) return;

      if (!option.isCorrect) {
        playWrong();
        setEliminatedIds((prev) => [...prev, option.id]);
        setIncorrectCount((c) => c + 1);
        setPractiseIds((prev) =>
          prev.includes(currentRound.targetBirdId) ? prev : [...prev, currentRound.targetBirdId],
        );
        setModal({
          visible: true,
          title: 'Whoops!',
          subtitle: `Not a ${option.label} — try another.`,
          tone: 'error',
        });
        clearTimer();
        timerRef.current = window.setTimeout(() => {
          setModal((m) => ({ ...m, visible: false }));
        }, 1000);
        return;
      }

      const firstTry = eliminatedIds.length === 0;
      const earned = getMultiGuessPoints(eliminatedIds.length);
      const nextScore = score + earned;
      const nextStrong = firstTry && !practiseIds.includes(currentRound.targetBirdId)
        ? [...strongIds, currentRound.targetBirdId]
        : strongIds;

      setScore(nextScore);
      setStrongIds(nextStrong);
      setSolved(true);
      playCorrect();
      setModal({
        visible: true,
        title: 'Well done!',
        subtitle: `${targetBird.name} · +${earned} points`,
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
            gameTitle: 'Heads, not tails',
            score: nextScore,
            maxScore: HEADS_ROUNDS_COUNT * 10,
            incorrectCount,
            practiseBirdIds: practiseIds,
            strongBirdIds: nextStrong,
          });
        }
      }, 1000);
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
      targetBird,
    ],
  );

  if (!currentRound || !targetBird) return null;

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
              Round {roundIdx + 1}/{HEADS_ROUNDS_COUNT}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-[#f6eedb]" data-testid="hud-score">
              Score {score}
            </span>
          </div>
        </div>

        <div className="mt-2 text-center">
          <p className="text-xs font-medium text-[#9fd2d9]">
            Name this corvid from its head
          </p>
          <h1 className="mt-0.5 font-display text-3xl font-bold text-[#f6eedb]">
            Heads, not tails
          </h1>
        </div>
      </div>

      {/* Head card (Card 2) */}
      <div className="my-auto flex justify-center py-3">
        <BirdCard
          key={currentRound.roundNumber}
          birdId={targetBird.id}
          category="head"
          size="md"
          tilt={tilt}
          footerText={solved ? targetBird.name : 'Head & Beak'}
          className="animate-card-enter max-w-[244px]"
        />
      </div>

      {/* 4 multiple-choice answers */}
      <div className="space-y-3 pb-3">
        <div className="grid grid-cols-2 gap-3" data-testid="heads-options">
          {currentRound.options.map((option, idx) => {
            const isEliminated = eliminatedIds.includes(option.id);
            const isCorrectReveal = solved && option.isCorrect;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSelectOption(option)}
                disabled={isEliminated || solved || modal.visible}
                data-correct={option.isCorrect ? 'true' : 'false'}
                className={`flex min-h-[62px] items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9a03b] ${
                  isCorrectReveal
                    ? 'border-[#2b7a52] bg-[#e2f2e9] text-[#173d2a]'
                    : isEliminated
                      ? 'border-[#b59f75]/50 bg-[#e6dbc2]/55 text-[#4b524b] opacity-60'
                      : 'border-[#b59f75]/90 bg-[#f3ead6] text-[#1e2420] shadow-md hover:bg-[#faf4e6]'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isCorrectReveal
                      ? 'bg-[#2b7a52] text-[#f6eedb]'
                      : isEliminated
                        ? 'bg-[#b53f34] text-[#f6eedb]'
                        : 'bg-[#12363e] text-[#f6eedb]'
                  }`}
                >
                  {isCorrectReveal ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
                  ) : isEliminated ? (
                    <X className="h-3.5 w-3.5" strokeWidth={2.75} />
                  ) : (
                    OPTION_LETTERS[idx]
                  )}
                </span>
                <span className="font-display text-sm font-bold leading-tight">
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-center text-xs text-[#95bdc2]">
          1st try: 10 pts · 2nd try: 5 pts · 3rd try: 2 pts
        </p>
      </div>

      <TimedModal
        visible={modal.visible}
        title={modal.title}
        subtitle={modal.subtitle}
        tone={modal.tone}
      />
      <IntroRulesModal
        title="Heads, not tails"
        rule="Tap the bird whose head is shown."
      />
    </section>
  );
};
