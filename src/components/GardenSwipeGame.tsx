import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { GARDEN_BIRD_BY_ID, GARDEN_BIRDS } from '../data/gardenBirds';
import {
  createGardenSwipeGame,
  evaluateSwipeAnswer,
  GARDEN_SWIPE_ROUNDS_COUNT,
  getCardTilt,
  type GameSummary,
  type GardenSwipeQuestion,
} from '../game/rules';
import { playCardFlip, playComplete, playCorrect, playWrong } from '../utils/sound';
import { SpeechBubble, TimedModal } from './GameModals';
import { GardenCard } from './GardenCard';

interface GardenSwipeGameProps {
  onComplete: (summary: GameSummary) => void;
  onExit: () => void;
}

const SWIPE_THRESHOLD = 62;

export const GardenSwipeGame: React.FC<GardenSwipeGameProps> = ({
  onComplete,
  onExit,
}) => {
  const [questions] = useState<GardenSwipeQuestion[]>(() =>
    createGardenSwipeGame(GARDEN_BIRDS),
  );
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [practiseIds, setPractiseIds] = useState<string[]>([]);
  const [strongIds, setStrongIds] = useState<string[]>([]);
  const [hadWrongOnCard, setHadWrongOnCard] = useState(false);

  const [showHint, setShowHint] = useState(true);
  const [showWhoops, setShowWhoops] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [exitDir, setExitDir] = useState<'left' | 'right' | null>(null);
  const [dragX, setDragX] = useState(0);

  const pointerStartX = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const whoopsTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const lockedRef = useRef(false);

  const currentQuestion = questions[idx];
  const targetBird = currentQuestion
    ? GARDEN_BIRD_BY_ID[currentQuestion.targetBirdId]
    : null;

  useEffect(() => {
    hintTimerRef.current = window.setTimeout(() => setShowHint(false), 2000);
    return () => {
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
      if (whoopsTimerRef.current !== null) window.clearTimeout(whoopsTimerRef.current);
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const submitAnswer = useCallback(
    (swipedYes: boolean) => {
      if (!currentQuestion || lockedRef.current || showHint) return;

      const result = evaluateSwipeAnswer(
        currentQuestion.isMatch,
        swipedYes,
        hadWrongOnCard,
      );
      const nextScore = score + result.pointsDelta;
      setScore(nextScore);

      if (!result.isCorrect) {
        playWrong();
        setIncorrectCount((c) => c + 1);
        setHadWrongOnCard(true);
        setPractiseIds((prev) =>
          prev.includes(currentQuestion.targetBirdId)
            ? prev
            : [...prev, currentQuestion.targetBirdId],
        );
        setShaking(false);
        window.requestAnimationFrame(() => setShaking(true));
        setShowWhoops(true);
        if (whoopsTimerRef.current !== null) window.clearTimeout(whoopsTimerRef.current);
        whoopsTimerRef.current = window.setTimeout(() => setShowWhoops(false), 950);
        return;
      }

      lockedRef.current = true;
      setShowWhoops(false);
      playCorrect();
      setExitDir(swipedYes ? 'right' : 'left');

      const nextStrong =
        !hadWrongOnCard && !practiseIds.includes(currentQuestion.targetBirdId)
          ? [...strongIds, currentQuestion.targetBirdId]
          : strongIds;
      setStrongIds(nextStrong);

      advanceTimerRef.current = window.setTimeout(() => {
        setExitDir(null);
        setHadWrongOnCard(false);
        setShaking(false);
        lockedRef.current = false;

        if (idx + 1 < questions.length) {
          playCardFlip();
          setIdx((i) => i + 1);
        } else {
          playComplete();
          onComplete({
            gameTitle: 'Garden Birds · Swipe, Right?',
            score: nextScore,
            maxScore: GARDEN_SWIPE_ROUNDS_COUNT * 10,
            incorrectCount,
            practiseBirdIds: practiseIds,
            strongBirdIds: nextStrong,
            deck: 'garden',
          });
        }
      }, 220);
    },
    [
      currentQuestion,
      hadWrongOnCard,
      idx,
      incorrectCount,
      onComplete,
      practiseIds,
      questions.length,
      score,
      showHint,
      strongIds,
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
    if (lockedRef.current || showHint) return;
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
      submitAnswer(true);
    } else if (delta <= -SWIPE_THRESHOLD) {
      submitAnswer(false);
    }
  };

  if (!currentQuestion || !targetBird) return null;

  const baseTilt = getCardTilt(idx);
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
              Bird {idx + 1}/{GARDEN_SWIPE_ROUNDS_COUNT}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-[#f6eedb]" data-testid="hud-score">
              Score {score}
            </span>
          </div>
        </div>

        <div className="mt-2 text-center">
          <p className="text-xs font-medium text-[#9fd2d9]">
            Is this body card a…
          </p>
          <h1
            className="mt-0.5 font-display text-3xl font-bold text-[#f6eedb]"
            data-testid="garden-target-bird"
          >
            {targetBird.name}?
          </h1>
        </div>
      </div>

      <div className="relative my-auto flex flex-col items-center justify-center py-4">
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
            key={currentQuestion.id}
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
            <GardenCard
              birdId={currentQuestion.shownBirdId}
              category="body"
              size="lg"
              tilt={baseTilt}
              footerText="Garden Photo"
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

      {/* Left = Nope, Right = Yes */}
      <div className="grid grid-cols-2 gap-4 pb-4">
        <button
          type="button"
          onClick={() => submitAnswer(false)}
          disabled={showHint || exitDir !== null}
          className="flex min-h-[60px] items-center justify-center gap-2.5 rounded-2xl border-2 border-[#d4695f] bg-[#8f3027] px-4 py-3 text-lg font-bold text-[#f6eedb] shadow-md transition-transform hover:-translate-x-0.5 hover:bg-[#a6392f] active:scale-[0.98] disabled:opacity-50"
        >
          <ArrowLeft className="h-6 w-6 shrink-0" strokeWidth={2.75} />
          Nope
        </button>
        <button
          type="button"
          onClick={() => submitAnswer(true)}
          disabled={showHint || exitDir !== null}
          className="flex min-h-[60px] items-center justify-center gap-2.5 rounded-2xl border-2 border-[#4ea377] bg-[#1e5c3d] px-4 py-3 text-lg font-bold text-[#f6eedb] shadow-md transition-transform hover:translate-x-0.5 hover:bg-[#246b47] active:scale-[0.98] disabled:opacity-50"
        >
          Yes
          <ArrowRight className="h-6 w-6 shrink-0" strokeWidth={2.75} />
        </button>
      </div>

      <TimedModal
        visible={showHint}
        title="Swipe, Right?"
        subtitle="Swipe right for Yes, left for Nope."
        tone="neutral"
        testId="game-intro-modal"
        onDismiss={() => {
          if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
          setShowHint(false);
        }}
      />
    </section>
  );
};
