import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronRight, Home } from 'lucide-react';
import {
  BIRD_BY_ID,
  CARD_SHEETS,
  CORVIDS,
  type BirdSpecies,
} from '../data/corvids';
import { getCardTilt } from '../game/rules';
import { playCardFlip, playComplete } from '../utils/sound';
import { BirdCard, BirdSpriteThumb, FolkloreCard } from './BirdCard';
import { TimedModal } from './GameModals';

interface LearnGameProps {
  learntIds: string[];
  onMarkLearnt: (birdId: string) => void;
  onCorvidMenu: () => void;
  onMainMenu: () => void;
}

const TOTAL_STEPS = CARD_SHEETS.length + 1; // 5 sprite sheets + 1 folklore card

export const LearnGame: React.FC<LearnGameProps> = ({
  learntIds,
  onMarkLearnt,
  onCorvidMenu,
  onMainMenu,
}) => {
  const [selectedBirdId, setSelectedBirdId] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [showSwipeHint, setShowSwipeHint] = useState(false);
  const [dragX, setDragX] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  const selectedBird: BirdSpecies | null = selectedBirdId
    ? BIRD_BY_ID[selectedBirdId] ?? null
    : null;

  const clearHintTimer = () => {
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
  };

  useEffect(() => () => clearHintTimer(), []);

  const handleOpenBird = (birdId: string) => {
    playCardFlip();
    setSelectedBirdId(birdId);
    setStep(0);
    setDragX(0);
    setShowSwipeHint(true);
    clearHintTimer();
    hintTimerRef.current = window.setTimeout(() => {
      setShowSwipeHint(false);
    }, 2000);
  };

  const handleFinishBird = useCallback(() => {
    if (!selectedBirdId) return;
    playComplete();
    onMarkLearnt(selectedBirdId);
    clearHintTimer();
    setShowSwipeHint(false);
    setSelectedBirdId(null);
    setStep(0);
    setDragX(0);
  }, [onMarkLearnt, selectedBirdId]);

  const handleNext = useCallback(() => {
    if (!selectedBird) return;
    setShowSwipeHint(false);
    clearHintTimer();
    if (step >= TOTAL_STEPS - 1) {
      handleFinishBird();
    } else {
      playCardFlip();
      setStep((prev) => prev + 1);
    }
  }, [handleFinishBird, selectedBird, step]);

  const handlePrev = useCallback(() => {
    if (step <= 0) return;
    playCardFlip();
    setStep((prev) => prev - 1);
  }, [step]);

  useEffect(() => {
    if (!selectedBird) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev, selectedBird]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (showSwipeHint) {
      setShowSwipeHint(false);
      clearHintTimer();
    }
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
    if (delta > 50) {
      // Swipe right for the next card
      handleNext();
    } else if (delta < -50) {
      handlePrev();
    }
  };

  // Bird picker list
  if (!selectedBird) {
    return (
      <section className="flex w-full flex-1 flex-col py-2">
        <div className="mb-4 flex items-center justify-between gap-2 pr-14">
          <button
            type="button"
            onClick={onCorvidMenu}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#c5e2e6] transition-colors hover:text-[#f6eedb]"
          >
            <ArrowLeft className="h-4 w-4" />
            Corvid Menu
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#c5e2e6] transition-colors hover:text-[#f6eedb]"
          >
            <Home className="h-4 w-4" />
            Main Menu
          </button>
        </div>

        <div className="mb-4">
          <h1 className="font-display text-3xl font-bold text-[#f6eedb]">
            Learn the Birds
          </h1>
          <p className="mt-1 text-sm text-[#b2d4d9] tabular-nums">
            Pick a species to inspect · {learntIds.length} of {CORVIDS.length} learnt
          </p>
        </div>

        <ul className="flex flex-col gap-2.5 pb-4" data-testid="learn-bird-list">
          {CORVIDS.map((bird, idx) => {
            const isLearnt = learntIds.includes(bird.id);
            const tilt = idx % 2 === 0 ? '-rotate-[0.7deg]' : 'rotate-[0.7deg]';
            return (
              <li key={bird.id}>
                <button
                  type="button"
                  onClick={() => handleOpenBird(bird.id)}
                  data-learnt={isLearnt ? 'true' : 'false'}
                  className={`parchment-card parchment-card-sm group flex min-h-[64px] w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-transform duration-150 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9a03b] ${tilt}`}
                >
                  {/* Tick in front of bird */}
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                      isLearnt
                        ? 'border-[#2b7a52] bg-[#2b7a52] text-[#f6eedb]'
                        : 'border-[#9e8a64] bg-transparent text-transparent'
                    }`}
                    aria-label={isLearnt ? 'Learnt' : 'Not yet learnt'}
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>

                  <BirdSpriteThumb bird={bird} category="body" className="h-11 w-11" />

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-lg font-bold leading-tight text-[#1e2420]">
                      {bird.name}
                    </p>
                    <p className="truncate text-xs italic text-[#5a4e39]">
                      {bird.latinName} · {bird.wingspanAvgCm} cm
                    </p>
                  </div>

                  <ChevronRight className="h-4 w-4 shrink-0 text-[#5a4e39] transition-transform group-hover:translate-x-0.5" />
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  // Active card view
  const isFolklore = step === CARD_SHEETS.length;
  const activeSheet = isFolklore ? null : CARD_SHEETS[step];
  const activeEntry = activeSheet ? selectedBird.cards[activeSheet.category] : null;
  const baseTilt = getCardTilt(step);

  return (
    <section className="flex w-full flex-1 flex-col py-2">
      <div className="mb-1 flex items-center justify-between pr-14">
        <button
          type="button"
          onClick={() => {
            clearHintTimer();
            setShowSwipeHint(false);
            setSelectedBirdId(null);
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#c5e2e6] transition-colors hover:text-[#f6eedb]"
        >
          <ArrowLeft className="h-4 w-4" />
          All Birds
        </button>
        <span className="text-xs font-medium text-[#b8d8dc] tabular-nums">
          Card {step + 1} of {TOTAL_STEPS}
        </span>
      </div>

      {/* Bird name at top */}
      <div className="mb-2 text-center">
        <h1 className="font-display text-[1.75rem] font-bold leading-tight text-[#f6eedb]">
          {selectedBird.name}
        </h1>
        <p className="text-xs italic text-[#b2d4d9]">
          {selectedBird.latinName}
        </p>
      </div>

      {/* Swipeable card area */}
      <div
        className="relative flex w-full cursor-grab items-center justify-center py-1.5 active:cursor-grabbing"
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
          key={`${selectedBird.id}-${step}`}
          className="animate-card-enter flex w-full justify-center"
          style={{
            transform: dragX !== 0 ? `translateX(${dragX * 0.65}px) rotate(${dragX * 0.03}deg)` : undefined,
            transition: dragX === 0 ? 'transform 180ms ease-out' : 'none',
          }}
        >
          {isFolklore ? (
            <FolkloreCard bird={selectedBird} tilt={baseTilt} />
          ) : (
            <BirdCard
              birdId={selectedBird.id}
              category={activeSheet!.category}
              size="md"
              tilt={baseTilt}
              showBirdName
            />
          )}
        </div>
      </div>

      {/* Step dots (minimal visual indicator, no text) */}
      <div className="mt-2 flex items-center justify-center gap-1.5" aria-hidden="true">
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <span
            key={i}
            className={`h-1.5 rounded-full transition-all ${
              i === step ? 'w-5 bg-[#d9a03b]' : i < step ? 'w-1.5 bg-[#7fb89b]' : 'w-1.5 bg-[#35636c]'
            }`}
          />
        ))}
      </div>

      {/* Information below the card */}
      <div className="mt-2.5 rounded-2xl border border-[#2c5d66]/80 bg-[#0b2329]/80 px-3.5 py-3 text-[#f3ead6]">
        {isFolklore ? (
          <div className="space-y-1.5">
            <h2 className="font-display text-base font-bold text-[#f6eedb]">
              {selectedBird.folklore.title}
            </h2>
            <p className="text-xs font-medium text-[#d9a03b]">
              {selectedBird.folklore.origin}
            </p>
            <p className="text-[13px] leading-relaxed text-[#e3ece8]">
              {selectedBird.folklore.story}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div>
              <h2 className="font-display text-sm font-bold text-[#d9a03b]">
                {activeSheet!.promptLabel}
              </h2>
              <p className="mt-0.5 text-[13px] leading-snug text-[#e8efe9]">
                {activeEntry!.description}
              </p>
            </div>
            <div className="border-t border-[#27545d] pt-1.5">
              <p className="text-[11px] font-semibold text-[#9fd2b7]">Cool fact</p>
              <p className="mt-0.5 text-[13px] leading-snug text-[#dce8e4]">
                {activeEntry!.fact}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Navigation buttons */}
      <div className="mt-3 flex items-center justify-between gap-3 pb-2">
        <button
          type="button"
          onClick={handlePrev}
          disabled={step === 0}
          className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-[#3a6f78] bg-[#10323a] px-4 py-2 text-sm font-semibold text-[#e6f0ef] transition-colors hover:bg-[#17434d] disabled:opacity-35"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#d9a03b] px-5 py-2 text-sm font-bold text-[#14201c] transition-colors hover:bg-[#e5ae49] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6eedb]"
        >
          {isFolklore ? (
            <>
              <Check className="h-4 w-4" strokeWidth={2.75} />
              Finish &amp; Mark Learnt
            </>
          ) : (
            <>
              Next Card
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      <TimedModal
        visible={showSwipeHint}
        title="Swipe right for the next card"
        subtitle="Or tap Next Card below to move through the deck."
        tone="hint"
        onDismiss={() => {
          clearHintTimer();
          setShowSwipeHint(false);
        }}
      />
    </section>
  );
};
