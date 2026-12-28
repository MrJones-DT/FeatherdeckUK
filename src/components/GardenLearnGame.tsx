import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronRight, Home } from 'lucide-react';
import {
  GARDEN_BIRD_BY_ID,
  GARDEN_BIRDS,
  getGardenSheetSrc,
} from '../data/gardenBirds';
import { getCardTilt, getSpritePosition } from '../game/rules';
import { playCardFlip, playComplete } from '../utils/sound';
import { TimedModal } from './GameModals';
import { GardenCard, GardenSpriteThumb } from './GardenCard';

interface GardenLearnGameProps {
  initialBirdId?: string | null;
  learntIds: string[];
  onMarkLearnt: (birdId: string) => void;
  onGardenMenu: () => void;
  onMainMenu: () => void;
}

const TOTAL_STEPS = 5; // 0: Body, 1: Sex, 2: Food & Beak, 3: Egg (Top Trump), 4: 3 Cool Facts

export const GardenLearnGame: React.FC<GardenLearnGameProps> = ({
  initialBirdId = null,
  learntIds,
  onMarkLearnt,
  onGardenMenu,
  onMainMenu,
}) => {
  const [selectedBirdId, setSelectedBirdId] = useState<string | null>(initialBirdId);
  const [step, setStep] = useState(0);
  const [showSwipeHint, setShowSwipeHint] = useState(false);
  const [dragX, setDragX] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  const selectedBird = selectedBirdId ? GARDEN_BIRD_BY_ID[selectedBirdId] : null;

  const clearHintTimer = () => {
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
  };

  useEffect(() => clearHintTimer, []);

  const handleOpenBird = (birdId: string) => {
    playCardFlip();
    setSelectedBirdId(birdId);
    setStep(0);
    setDragX(0);
    setShowSwipeHint(true);
    clearHintTimer();
    hintTimerRef.current = window.setTimeout(() => setShowSwipeHint(false), 2000);
  };

  const handleNext = useCallback(() => {
    if (!selectedBird) return;
    if (step < TOTAL_STEPS - 1) {
      playCardFlip();
      setStep((s) => s + 1);
    } else {
      playComplete();
      onMarkLearnt(selectedBird.id);
      setSelectedBirdId(null);
      setStep(0);
    }
  }, [onMarkLearnt, selectedBird, step]);

  const handlePrev = useCallback(() => {
    if (step === 0) return;
    playCardFlip();
    setStep((s) => s - 1);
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
      // Swipe right = Next card
      handleNext();
    } else if (delta < -50) {
      // Swipe left = Go back
      handlePrev();
    }
  };

  if (!selectedBird) {
    return (
      <section className="flex w-full flex-1 flex-col py-2">
        <div className="mb-4 flex items-center justify-between gap-2 pr-14">
          <button
            type="button"
            onClick={onGardenMenu}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#c5e2e6] transition-colors hover:text-[#f6eedb]"
          >
            <ArrowLeft className="h-4 w-4" />
            Garden Menu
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
            Pick a garden bird · {learntIds.length} of {GARDEN_BIRDS.length} learnt
          </p>
        </div>

        <ul className="flex flex-col gap-2.5 pb-4" data-testid="garden-learn-list">
          {GARDEN_BIRDS.map((bird, idx) => {
            const isLearnt = learntIds.includes(bird.id);
            const tilt = idx % 2 === 0 ? '-rotate-[0.6deg]' : 'rotate-[0.6deg]';
            return (
              <li key={bird.id}>
                <button
                  type="button"
                  onClick={() => handleOpenBird(bird.id)}
                  data-learnt={isLearnt ? 'true' : 'false'}
                  className={`parchment-card parchment-card-sm group flex min-h-[60px] w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-transform duration-150 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9a03b] ${tilt}`}
                >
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
                  <GardenSpriteThumb bird={bird} category="body" className="w-10 aspect-[8/9]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-lg font-bold leading-tight text-[#1e2420]">
                      {bird.name}
                    </p>
                    <p className="truncate text-xs italic text-[#5a4e39]">
                      {bird.latinName}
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
            setStep(0);
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#c5e2e6] transition-colors hover:text-[#f6eedb]"
        >
          <ArrowLeft className="h-4 w-4" />
          All Birds
        </button>
        <span className="text-xs font-medium text-[#b8d8dc] tabular-nums">
          Round {step + 1} of {TOTAL_STEPS}
        </span>
      </div>

      <div className="mb-1.5 text-center">
        <h1 className="font-display text-[1.75rem] font-bold leading-tight text-[#f6eedb]">
          {selectedBird.name}
        </h1>
        <p className="text-xs font-medium text-[#b2d4d9]">
          {step === 0
            ? 'In the Garden'
            : step === 1
              ? 'Male & Female'
              : step === 2
                ? 'Food & Beak Shape'
                : step === 3
                  ? 'Egg Top Trump Card'
                  : '3 More Cool Facts'}
        </p>
      </div>

      {/* Swipe stage: Right = Next card, Left = Go back */}
      <div
        className="my-auto flex w-full cursor-grab flex-col items-center justify-center py-2 select-none active:cursor-grabbing"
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
            transform:
              dragX !== 0
                ? `translateX(${dragX * 0.65}px) rotate(${dragX * 0.03}deg)`
                : undefined,
            transition: dragX === 0 ? 'transform 180ms ease-out' : 'none',
          }}
        >
          {step < 3 ? (
            <GardenCard
              birdId={selectedBird.id}
              category={step === 0 ? 'body' : step === 1 ? 'sex' : 'food'}
              size="md"
              tilt={baseTilt}
              headerText={selectedBird.name}
              footerText={
                step === 0
                  ? 'Body'
                  : step === 1
                    ? 'Male & Female'
                    : 'Food & Beak'
              }
            />
          ) : step === 3 ? (
            /* Top Trump Style Egg Card */
            <div
              className="parchment-card relative w-full max-w-[310px] overflow-hidden rounded-[18px] p-2.5"
              style={{ transform: 'rotate(-1deg)' }}
              data-testid="garden-egg-top-trump"
            >
              <div className="flex flex-col rounded-[12px] border-2 border-[#b59f75] bg-[#f7f0df] p-2.5 text-[#1e2420]">
                <div className="mb-1.5 flex items-center justify-between border-b border-[#b59f75]/80 pb-1.5">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#8c641f]">
                      Egg File · Top Trump
                    </p>
                    <h2 className="font-display text-lg font-bold leading-tight text-[#12363e]">
                      {selectedBird.name}
                    </h2>
                  </div>
                  <span className="rounded-md bg-[#12363e] px-2 py-0.5 font-display text-[11px] font-bold text-[#f6eedb]">
                    {selectedBird.egg.sizeMm}
                  </span>
                </div>

                <div className="sprite-frame mx-auto mb-2 aspect-[8/9] w-[142px] rounded-md border border-[#a9936a]/70 shadow-inner">
                  <div
                    className="sprite-cell"
                    style={{
                      backgroundImage: `url(${getGardenSheetSrc(selectedBird, 'egg')})`,
                      backgroundPosition: getSpritePosition(selectedBird.col, selectedBird.row),
                    }}
                  />
                </div>

                <dl className="divide-y divide-[#c8b691]/80 rounded-lg border border-[#c8b691] bg-[#fbf7ec] text-[11.5px]">
                  <div className="flex items-start justify-between gap-2 px-2.5 py-1.5">
                    <dt className="shrink-0 font-bold text-[#5a4e39]">Appearance</dt>
                    <dd className="text-right font-medium text-[#1e2420]">
                      {selectedBird.egg.appearance}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5">
                    <dt className="font-bold text-[#5a4e39]">Size (length)</dt>
                    <dd className="font-semibold text-[#1e2420] tabular-nums">
                      {selectedBird.egg.sizeMm}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5">
                    <dt className="font-bold text-[#5a4e39]">Time of year</dt>
                    <dd className="font-semibold text-[#1e2420]">
                      {selectedBird.egg.season}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5">
                    <dt className="font-bold text-[#5a4e39]">Eggs laid</dt>
                    <dd className="font-semibold text-[#1e2420] tabular-nums">
                      {selectedBird.egg.clutch}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5">
                    <dt className="font-bold text-[#5a4e39]">Incubation</dt>
                    <dd className="font-semibold text-[#1e2420] tabular-nums">
                      {selectedBird.egg.incubation}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          ) : (
            /* Round 5: 3 Cool Facts card (behaviours, folklore, etc.) */
            <div
              className="parchment-card folklore-panel relative w-full max-w-[310px] overflow-hidden rounded-[18px] p-2.5"
              style={{ transform: 'rotate(1.5deg)' }}
              data-testid="garden-cool-facts"
            >
              <div className="flex flex-col rounded-[12px] border-2 border-[#b59f75] bg-[#f7f0df]/90 p-3.5 text-[#1e2420]">
                <div className="mb-2.5 flex items-center gap-2.5 border-b border-[#b59f75]/80 pb-2.5">
                  <GardenSpriteThumb
                    bird={selectedBird}
                    category="body"
                    className="w-12 aspect-[8/9]"
                  />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#8c641f]">
                      Folklore &amp; Curiosities
                    </p>
                    <h2 className="font-display text-lg font-bold leading-tight text-[#12363e]">
                      3 Cool Facts
                    </h2>
                    <p className="truncate text-xs italic text-[#5a4e39]">
                      {selectedBird.name}
                    </p>
                  </div>
                </div>

                <ol className="space-y-3 text-[12.5px] leading-snug text-[#272f29]">
                  {selectedBird.coolFacts.map((fact, idx) => (
                    <li key={fact} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#12363e] font-display text-[11px] font-bold text-[#f6eedb]">
                        {idx + 1}
                      </span>
                      <span>{fact}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>
      </div>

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

      {/* Info box for Rounds 1, 2 & 3 (Egg & Cool Facts live directly inside their cards) */}
      {step < 3 && (
        <div className="mt-2.5 rounded-2xl border border-[#2c5d66]/80 bg-[#0b2329]/80 px-3.5 py-3 text-[#f3ead6]">
          {step === 0 ? (
            <>
              <h2 className="font-display text-sm font-bold text-[#d9a03b]">
                Garden Facts
              </h2>
              <ul className="mt-1 space-y-1.5 text-[12.5px] leading-snug text-[#e8efe9]">
                {selectedBird.bodyFacts.map((fact) => (
                  <li key={fact} className="flex items-start gap-2">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d9a03b]"
                      aria-hidden="true"
                    />
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : step === 1 ? (
            <>
              <h2 className="font-display text-sm font-bold text-[#d9a03b]">
                {selectedBird.sexDiffHeading}
              </h2>
              <p className="mt-0.5 text-[12.5px] leading-snug text-[#e8efe9]">
                {selectedBird.sexDiffText}
              </p>
            </>
          ) : (
            <div className="space-y-2">
              <div>
                <h2 className="font-display text-sm font-bold text-[#d9a03b]">
                  Beak shape · {selectedBird.food.beakShape}
                </h2>
                <p className="mt-0.5 text-[12px] leading-snug text-[#e8efe9]">
                  {selectedBird.food.beakExplanation}
                </p>
              </div>
              <div className="border-t border-[#2c5d66]/70 pt-2">
                <h3 className="font-display text-xs font-bold text-[#7fd3a5]">
                  Garden feeding tip
                </h3>
                <p className="mt-0.5 text-[12px] leading-snug text-[#e8efe9]">
                  {selectedBird.food.feedingTip}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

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
          {step === TOTAL_STEPS - 1 ? 'Mark Learnt' : 'Next Card'}
          {step === TOTAL_STEPS - 1 ? (
            <Check className="h-4 w-4" strokeWidth={2.75} />
          ) : (
            <ArrowRight className="h-4 w-4" />
          )}
        </button>
      </div>

      <TimedModal
        visible={showSwipeHint}
        title="Swipe right for next card"
        subtitle="Swipe left to go back."
        tone="hint"
        onDismiss={() => {
          clearHintTimer();
          setShowSwipeHint(false);
        }}
      />
    </section>
  );
};
