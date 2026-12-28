import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BIRD_BY_ID, CORVIDS, SHEET_BY_CATEGORY } from '../data/corvids';
import {
  createSwipeGame,
  evaluateSwipeAnswer,
  getCardTilt,
  SWIPE_ROUNDS_COUNT,
  type GameSummary,
  type SwipeRound,
} from '../game/rules';
import { playCardFlip, playComplete, playCorrect, playWrong } from '../utils/sound';
import { BirdCard } from './BirdCard';
import { SpeechBubble, TimedModal } from './GameModals';

interface SwipeGameProps {
  onComplete: (summary: GameSummary) => void;
  onExit: () => void;
}

const SWIPE_THRESHOLD = 62;

export const SwipeGame: React.FC<SwipeGameProps> = ({ onComplete, onExit }) => {
  const [rounds] = useState<SwipeRound[]>(() => createSwipeGame(CORVIDS));
  const [roundIdx, setRoundIdx] = useState(0);
  const [cardIdx, setCardIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [practiseIds, setPractiseIds] = useState<string[]>([]);
  const [hadWrongOnCard, setHadWrongOnCard] = useState(false);

  const [showBirdModal, setShowBirdModal] = useState(true);
  const [showWhoops, setShowWhoops] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [exitDir, setExitDir] = useState<'left' | 'right' | null>(null);
  const [dragX, setDragX] = useState(0);

  const pointerStartX = useRef<number | null>(null);
  const modalTimerRef = useRef<number | null>(null);
  const whoopsTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const lockedRef = useRef(false);

  const currentRound = rounds[roundIdx];
  const currentCard = currentRound?.cards[cardIdx];
  const targetBird = currentRound ? BIRD_BY_ID[currentRound.targetBirdId] : null;

  const triggerRoundModal = useCallback((durationMs: number) => {
    setShowBirdModal(true);
    if (modalTimerRef.current !== null) window.clearTimeout(modalTimerRef.current);
    modalTimerRef.current = window.setTimeout(() => {
      setShowBirdModal(false);
    }, durationMs);
  }, []);

  useEffect(() => {
    triggerRoundModal(roundIdx === 0 ? 2000 : 1500);
    return () => {
      if (modalTimerRef.current !== null) window.clearTimeout(modalTimerRef.current);
      if (whoopsTimerRef.current !== null) window.clearTimeout(whoopsTimerRef.current);
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
    };
  }, [roundIdx, triggerRoundModal]);

  const submitAnswer = useCallback(
    (swipedYes: boolean) => {
      if (!currentCard || !currentRound || lockedRef.current || showBirdModal) return;

      const result = evaluateSwipeAnswer(currentCard.isMatch, swipedYes, hadWrongOnCard);
      const nextScore = score + result.pointsDelta;
      setScore(nextScore);

      if (!result.isCorrect) {
        playWrong();
        setIncorrectCount((c) => c + 1);
        setHadWrongOnCard(true);
        setPractiseIds((prev) =>
          prev.includes(currentRound.targetBirdId)
            ? prev
            : [...prev, currentRound.targetBirdId],
        );
        setShaking(false);
        window.requestAnimationFrame(() => setShaking(true));
        setShowWhoops(true);
        if (whoopsTimerRef.current !== null) window.clearTimeout(whoopsTimerRef.current);
        whoopsTimerRef.current = window.setTimeout(() => {
          setShowWhoops(false);
        }, 1000);
        return;
      }

      // Correct swipe!
      lockedRef.current = true;
      setShowWhoops(false);
      playCorrect();
      setExitDir(swipedYes ? 'right' : 'left');

      advanceTimerRef.current = window.setTimeout(() => {
        setExitDir(null);
        setHadWrongOnCard(false);
        setShaking(false);
        lockedRef.current = false;

        if (cardIdx + 1 < currentRound.cards.length) {
          playCardFlip();
          setCardIdx((i) => i + 1);
        } else if (roundIdx + 1 < rounds.length) {
          setRoundIdx((r) => r + 1);
          setCardIdx(0);
        } else {
          playComplete();
          onComplete({
            gameTitle: 'Swipe, Right?',
            score: nextScore,
            maxScore: SWIPE_ROUNDS_COUNT * 5 * 10,
            incorrectCount,
            practiseBirdIds: practiseIds,
          });
        }
      }, 220);
    },
    [
      cardIdx,
      currentCard,
      currentRound,
      hadWrongOnCard,
      incorrectCount,
      onComplete,
      practiseIds,
      roundIdx,
      rounds.length,
      score,
      showBirdModal,
    ],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        submitAnswer(true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        submitAnswer(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [submitAnswer]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lockedRef.current || showBirdModal) return;
    pointerStartX.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    setDragX(e.clientX - pointerStartX.current);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const delta = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    setDragX(0);
    if (delta >= SWIPE_THRESHOLD) {
      submitAnswer(true); // Right = Yes
    } else if (delta <= -SWIPE_THRESHOLD) {
      submitAnswer(false); // Left = Nope
    }
  };

  if (!currentRound || !currentCard || !targetBird) return null;

  const baseTilt = getCardTilt(roundIdx * 5 + cardIdx);
  const sheet = SHEET_BY_CATEGORY[currentCard.category];
  const yesOpacity = Math.min(1, Math.max(0, dragX / SWIPE_THRESHOLD));
  const nopeOpacity = Math.min(1, Math.max(0, -dragX / SWIPE_THRESHOLD));

  const wrapperTransform =
    exitDir === 'left'
      ? 'translateX(-140%) rotate(-18deg)'
      : exitDir === 'right'
        ? 'translateX(140%) rotate(18deg)'
        : dragX !== 0
          ? `translateX(${dragX}px) rotate(${dragX * 0.06}deg)`
          : undefined;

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
              Round {roundIdx + 1}/{SWIPE_ROUNDS_COUNT}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-[#f6eedb]" data-testid="hud-score">
              Score {score}
            </span>
          </div>
        </div>

        <div className="mt-2 text-center">
          <p className="text-xs font-medium text-[#9fd2d9] tabular-nums">
            Is this card a… · Card {cardIdx + 1} of 5
          </p>
          <h1
            className="mt-0.5 font-display text-3xl font-bold text-[#f6eedb]"
            data-testid="target-bird-name"
          >
            {targetBird.name}
          </h1>
        </div>
      </div>

      {/* Card stage */}
      <div className="relative my-auto flex flex-col items-center justify-center py-6">
        <SpeechBubble visible={showWhoops} text="Whoops!" />

        <div
          className="relative flex w-full cursor-grab items-center justify-center active:cursor-grabbing"
          style={{ touchAction: 'pan-y' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            pointerStartX.current = null;
            setDragX(0);
          }}
        >
          <div
            key={currentCard.id}
            className={`animate-card-enter flex w-full justify-center ${
              shaking ? 'animate-card-shake' : ''
            }`}
            style={{
              transform: wrapperTransform,
              opacity: exitDir ? 0 : 1,
              transition:
                dragX === 0
                  ? 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1), opacity 220ms ease-out'
                  : 'none',
            }}
          >
            <BirdCard
              birdId={currentCard.birdId}
              category={currentCard.category}
              size="lg"
              tilt={baseTilt}
              footerText={sheet.promptLabel}
              statusOverlay={
                <>
                  {nopeOpacity > 0.08 && (
                    <span
                      className="pointer-events-none absolute top-4 right-4 rotate-[10deg] rounded-md border-2 border-[#b53f34] bg-[#fbe7e4]/95 px-2.5 py-0.5 font-display text-lg font-bold text-[#b53f34]"
                      style={{ opacity: nopeOpacity }}
                    >
                      Nope
                    </span>
                  )}
                  {yesOpacity > 0.08 && (
                    <span
                      className="pointer-events-none absolute top-4 left-4 -rotate-[10deg] rounded-md border-2 border-[#2b7a52] bg-[#e2f2e9]/95 px-2.5 py-0.5 font-display text-lg font-bold text-[#2b7a52]"
                      style={{ opacity: yesOpacity }}
                    >
                      Yes
                    </span>
                  )}
                </>
              }
            />
          </div>
        </div>
      </div>

      {/* Left = Nope, Right = Yes arrow controls */}
      <div className="grid grid-cols-2 gap-4 pb-4">
        <button
          type="button"
          onClick={() => submitAnswer(false)}
          disabled={showBirdModal || exitDir !== null}
          className="flex min-h-[60px] items-center justify-center gap-2.5 rounded-2xl border-2 border-[#d4695f] bg-[#8f3027] px-4 py-3 text-lg font-bold text-[#f6eedb] shadow-md transition-transform hover:-translate-x-0.5 hover:bg-[#a6392f] active:scale-[0.98] disabled:opacity-50"
        >
          <ArrowLeft className="h-6 w-6 shrink-0" strokeWidth={2.75} />
          Nope
        </button>
        <button
          type="button"
          onClick={() => submitAnswer(true)}
          disabled={showBirdModal || exitDir !== null}
          className="flex min-h-[60px] items-center justify-center gap-2.5 rounded-2xl border-2 border-[#4ea377] bg-[#1e5c3d] px-4 py-3 text-lg font-bold text-[#f6eedb] shadow-md transition-transform hover:translate-x-0.5 hover:bg-[#246b47] active:scale-[0.98] disabled:opacity-50"
        >
          Yes
          <ArrowRight className="h-6 w-6 shrink-0" strokeWidth={2.75} />
        </button>
      </div>

      <TimedModal
        visible={showBirdModal}
        title={targetBird.name}
        subtitle={
          roundIdx === 0
            ? 'Swipe right for Yes, left for Nope.'
            : `Round ${roundIdx + 1} of ${SWIPE_ROUNDS_COUNT}`
        }
        tone="neutral"
        testId={roundIdx === 0 ? 'game-intro-modal' : undefined}
        onDismiss={() => {
          if (modalTimerRef.current !== null) window.clearTimeout(modalTimerRef.current);
          setShowBirdModal(false);
        }}
      />
    </section>
  );
};
