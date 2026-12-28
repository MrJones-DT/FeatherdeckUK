import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, X } from 'lucide-react';
import { BIRD_BY_ID, CORVIDS, SHEET_BY_CATEGORY } from '../data/corvids';
import {
  createOddOneOutGame,
  getMultiGuessPoints,
  ODD_ROUNDS_COUNT,
  type GameSummary,
  type OddOneOutCardItem,
  type OddOneOutRound,
} from '../game/rules';
import { playComplete, playCorrect, playWrong } from '../utils/sound';
import { BirdCard } from './BirdCard';
import { TimedModal } from './GameModals';

interface OddOneOutGameProps {
  onComplete: (summary: GameSummary) => void;
  onExit: () => void;
}

const GRID_TILTS: Array<-3 | 3> = [-3, 3, 3, -3];

export const OddOneOutGame: React.FC<OddOneOutGameProps> = ({
  onComplete,
  onExit,
}) => {
  const [rounds] = useState<OddOneOutRound[]>(() => createOddOneOutGame(CORVIDS));
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [practiseIds, setPractiseIds] = useState<string[]>([]);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [foundOdd, setFoundOdd] = useState(false);

  const [modal, setModal] = useState<{
    visible: boolean;
    title: string;
    subtitle?: string;
    tone: 'neutral' | 'success' | 'error';
  }>({ visible: true, title: '', tone: 'neutral' });

  const timerRef = useRef<number | null>(null);
  const currentRound = rounds[roundIdx];
  const targetBird = currentRound ? BIRD_BY_ID[currentRound.targetBirdId] : null;
  const oddBird = currentRound ? BIRD_BY_ID[currentRound.oddBirdId] : null;

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    if (!targetBird) return;
    setModal({
      visible: true,
      title: targetBird.name,
      subtitle:
        roundIdx === 0
          ? 'Tap the 1 card that doesn’t match.'
          : `Round ${roundIdx + 1} of ${ODD_ROUNDS_COUNT}`,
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
  }, [roundIdx, targetBird]);

  const handleCardPick = useCallback(
    (card: OddOneOutCardItem) => {
      if (!currentRound || !targetBird || !oddBird || modal.visible || foundOdd) return;
      if (eliminatedIds.includes(card.id)) return;

      if (!card.isOddOneOut) {
        playWrong();
        setEliminatedIds((prev) => [...prev, card.id]);
        setIncorrectCount((c) => c + 1);
        setPractiseIds((prev) =>
          prev.includes(currentRound.targetBirdId)
            ? prev
            : [...prev, currentRound.targetBirdId],
        );
        setModal({
          visible: true,
          title: 'Whoops!',
          subtitle: `That one really is a ${targetBird.name}.`,
          tone: 'error',
        });
        clearTimer();
        timerRef.current = window.setTimeout(() => {
          setModal((m) => ({ ...m, visible: false }));
        }, 1000);
        return;
      }

      // Found the odd one out!
      const earned = getMultiGuessPoints(eliminatedIds.length);
      const nextScore = score + earned;
      setScore(nextScore);
      setFoundOdd(true);
      playCorrect();
      setModal({
        visible: true,
        title: 'Well done!',
        subtitle: `+${earned} points · That card was a ${oddBird.name}`,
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
            gameTitle: 'Odd one out',
            score: nextScore,
            maxScore: ODD_ROUNDS_COUNT * 10,
            incorrectCount,
            practiseBirdIds: practiseIds,
          });
        }
      }, 1100);
    },
    [
      currentRound,
      eliminatedIds,
      foundOdd,
      incorrectCount,
      modal.visible,
      oddBird,
      onComplete,
      practiseIds,
      roundIdx,
      rounds.length,
      score,
      targetBird,
    ],
  );

  if (!currentRound || !targetBird) return null;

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
              Round {roundIdx + 1}/{ODD_ROUNDS_COUNT}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-[#f6eedb]" data-testid="hud-score">
              Score {score}
            </span>
          </div>
        </div>

        <div className="mt-2 text-center">
          <p className="text-xs font-medium text-[#9fd2d9]">
            Spot the 1 card that is not a
          </p>
          <h1
            className="mt-0.5 font-display text-3xl font-bold text-[#f6eedb]"
            data-testid="target-bird-name"
          >
            {targetBird.name}
          </h1>
        </div>
      </div>

      {/* 2x2 grid of smaller playing cards */}
      <div
        className="my-auto grid grid-cols-2 gap-4 px-1 py-4"
        data-testid="odd-grid"
      >
        {currentRound.cards.map((card, idx) => {
          const isEliminated = eliminatedIds.includes(card.id);
          const isRevealedOdd = foundOdd && card.isOddOneOut;
          const sheet = SHEET_BY_CATEGORY[card.category];
          const tilt = GRID_TILTS[idx];

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardPick(card)}
              disabled={isEliminated || foundOdd || modal.visible}
              aria-label={`Choose ${sheet.label} card`}
              data-odd={card.isOddOneOut ? 'true' : 'false'}
              className="group relative rounded-[14px] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b] disabled:cursor-default"
            >
              <BirdCard
                birdId={card.birdId}
                category={card.category}
                size="sm"
                tilt={tilt}
                footerText={
                  isRevealedOdd
                    ? BIRD_BY_ID[card.birdId]?.name
                    : isEliminated
                      ? targetBird.name
                      : sheet.label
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
