import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  RAPTOR_BY_ID,
  RAPTOR_FAMILIES,
  RAPTOR_SHEET_BY_CATEGORY,
} from '../data/raptors';
import {
  createRaptorSwipeGame,
  evaluateSwipeAnswer,
  getCardTilt,
  getRaptorCardClue,
  SWIPE_ROUNDS_COUNT,
  type GameSummary,
  type RaptorSwipeRound,
} from '../game/rules';
import { playCardFlip, playComplete, playCorrect, playWrong } from '../utils/sound';
import { SpeechBubble, TimedModal } from './GameModals';
import { RaptorCard } from './RaptorCard';

interface RaptorSwipeGameProps {
  onComplete: (summary: GameSummary) => void;
  onExit: () => void;
}

const SWIPE_THRESHOLD = 62;

export const RaptorSwipeGame: React.FC<RaptorSwipeGameProps> = ({
  onComplete,
  onExit,
}) => {
  const [rounds] = useState<RaptorSwipeRound[]>(() =>
    createRaptorSwipeGame(RAPTOR_FAMILIES),
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [cardIdx, setCardIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [practiseIds, setPractiseIds] = useState<string[]>([]);
  const [roundHadMistake, setRoundHadMistake] = useState(false);
  const [strongIds, setStrongIds] = useState<string[]>([]);
  const [hadWrongOnCard, setHadWrongOnCard] = useState(false);

  const [showFamilyModal, setShowFamilyModal] = useState(true);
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
  const targetFamily = currentRound ? RAPTOR_BY_ID[currentRound.targetFamilyId] : null;
  const actualCardFamily = currentCard ? RAPTOR_BY_ID[currentCard.familyId] : null;

  const triggerRoundModal = useCallback((durationMs: number) => {
    setShowFamilyModal(true);
    if (modalTimerRef.current !== null) window.clearTimeout(modalTimerRef.current);
    modalTimerRef.current = window.setTimeout(() => {
      setShowFamilyModal(false);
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
      if (!currentCard || !currentRound || lockedRef.current || showFamilyModal) return;

      const result = evaluateSwipeAnswer(currentCard.isMatch, swipedYes, hadWrongOnCard);
      const nextScore = score + result.pointsDelta;
      setScore(nextScore);

      if (!result.isCorrect) {
        playWrong();
        setIncorrectCount((c) => c + 1);
        setHadWrongOnCard(true);
        setRoundHadMistake(true);
        setPractiseIds((prev) =>
          prev.includes(currentRound.targetFamilyId)
            ? prev
            : [...prev, currentRound.targetFamilyId],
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

      // Correct swipe! (Right = Yes, Left = Nope)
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
        } else {
          const nextStrong =
            !roundHadMistake && !practiseIds.includes(currentRound.targetFamilyId)
              ? [...strongIds, currentRound.targetFamilyId]
              : strongIds;
          setStrongIds(nextStrong);
          setRoundHadMistake(false);

          if (roundIdx + 1 < rounds.length) {
            setRoundIdx((r) => r + 1);
            setCardIdx(0);
          } else {
            playComplete();
            onComplete({
              gameTitle: 'Swipe, Right? (Family Edition)',
              score: nextScore,
              maxScore: SWIPE_ROUNDS_COUNT * 5 * 10,
              incorrectCount,
              practiseBirdIds: practiseIds,
              strongBirdIds: nextStrong,
              deck: 'raptors',
            });
          }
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
      roundHadMistake,
      roundIdx,
      rounds.length,
      score,
      showFamilyModal,
      strongIds,
    ],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        submitAnswer(true); // Right = Yes
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        submitAnswer(false); // Left = Nope
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [submitAnswer]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lockedRef.current || showFamilyModal) return;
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

  if (!currentRound || !currentCard || !targetFamily || !actualCardFamily) {
    return null;
  }

  const baseTilt = getCardTilt(roundIdx * 5 + cardIdx);
  const sheet = RAPTOR_SHEET_BY_CATEGORY[currentCard.category];
  // Clue always describes the ACTUAL bird on the card (fair visual hint even on impostors)
  const cardClue = getRaptorCardClue(actualCardFamily, currentCard.category);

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
            Belongs to this family? · Card {cardIdx + 1} of 5
          </p>
          <h1
            className="mt-0.5 font-display text-3xl font-bold text-[#f6eedb]"
            data-testid="target-family-name"
          >
            {targetFamily.name}
          </h1>
        </div>
      </div>

      {/* Card stage + optional Head/Feet clue line */}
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
            <RaptorCard
              familyId={currentCard.familyId}
              category={currentCard.category}
              size="lg"
              tilt={baseTilt}
              footerText={sheet.label}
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

        {/* Tricky Card Clue line (Head/Beak & Feet/Talons only) */}
        <div className="mt-4 flex min-h-[28px] w-full items-center justify-center px-2">
          {cardClue && (
            <p
              className="text-center text-sm font-medium text-[#f2e2be]"
              data-testid="raptor-card-clue"
            >
              Clue: <span className="italic text-[#f6eedb]">{cardClue}</span>
            </p>
          )}
        </div>
      </div>

      {/* Left = Nope, Right = Yes arrow controls */}
      <div className="grid grid-cols-2 gap-4 pb-4">
        <button
          type="button"
          onClick={() => submitAnswer(false)}
          disabled={showFamilyModal || exitDir !== null}
          className="flex min-h-[60px] items-center justify-center gap-2.5 rounded-2xl border-2 border-[#d4695f] bg-[#8f3027] px-4 py-3 text-lg font-bold text-[#f6eedb] shadow-md transition-transform hover:-translate-x-0.5 hover:bg-[#a6392f] active:scale-[0.98] disabled:opacity-50"
        >
          <ArrowLeft className="h-6 w-6 shrink-0" strokeWidth={2.75} />
          Nope
        </button>
        <button
          type="button"
          onClick={() => submitAnswer(true)}
          disabled={showFamilyModal || exitDir !== null}
          className="flex min-h-[60px] items-center justify-center gap-2.5 rounded-2xl border-2 border-[#4ea377] bg-[#1e5c3d] px-4 py-3 text-lg font-bold text-[#f6eedb] shadow-md transition-transform hover:translate-x-0.5 hover:bg-[#246b47] active:scale-[0.98] disabled:opacity-50"
        >
          Yes
          <ArrowRight className="h-6 w-6 shrink-0" strokeWidth={2.75} />
        </button>
      </div>

      <TimedModal
        visible={showFamilyModal}
        title={targetFamily.name}
        subtitle={
          roundIdx === 0
            ? 'Swipe right for Yes, left for Nope.'
            : `Round ${roundIdx + 1} of ${SWIPE_ROUNDS_COUNT}`
        }
        tone="neutral"
        testId={roundIdx === 0 ? 'game-intro-modal' : undefined}
        onDismiss={() => {
          if (modalTimerRef.current !== null) window.clearTimeout(modalTimerRef.current);
          setShowFamilyModal(false);
        }}
      />
    </section>
  );
};
