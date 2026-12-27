import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronRight, Home, Layers } from 'lucide-react';
import {
  RAPTOR_BY_ID,
  RAPTOR_FAMILIES,
  RAPTOR_SHEETS,
  type RaptorCategory,
  type RaptorFamily,
} from '../data/raptors';
import {
  getSpeciesForFamily,
  type RaptorSpeciesCategory,
} from '../data/raptorSpecies';
import { getCardTilt } from '../game/rules';
import { playCardFlip, playComplete } from '../utils/sound';
import { TimedModal } from './GameModals';
import { RaptorCard, RaptorSpriteThumb } from './RaptorCard';
import { RaptorSpeciesCard, RaptorSpeciesThumb } from './RaptorSpeciesCard';

interface RaptorLearnGameProps {
  initialFamilyId?: string | null;
  learntIds: string[];
  onMarkLearnt: (familyId: string) => void;
  onRaptorMenu: () => void;
  onMainMenu: () => void;
}

// 5 family rounds (body, head, feet, silhouette, flightColour) + 1 final Key Facts screen
const TOTAL_STEPS = RAPTOR_SHEETS.length + 1;
const FACTS_STEP_INDEX = RAPTOR_SHEETS.length;

const FAMILY_TO_SPECIES_CATEGORY: Partial<Record<RaptorCategory, RaptorSpeciesCategory>> = {
  body: 'perch',
  head: 'head',
  flightColour: 'flight',
};

/** Exact representative species pictured on each family's Feet and Silhouette sheets. */
const REPRESENTATIVE_SPECIES: Record<string, string> = {
  'true-hawks': 'Sparrowhawk',
  falcons: 'Peregrine Falcon',
  buzzards: 'Common Buzzard',
  eagles: 'Golden Eagle',
  kites: 'Red Kite',
  harriers: 'Marsh Harrier',
  osprey: 'Osprey',
  owls: 'Barn Owl',
};

/**
 * Fan offsets for up to 4 stacked cards so the deck feels organic and tactile
 * without clipping on 390px mobile viewports.
 */
const FAN_TRANSFORMS = [
  { x: 0, y: 0, rot: -2, scale: 1 },
  { x: 16, y: 5, rot: 3.5, scale: 0.96 },
  { x: -15, y: 9, rot: -5, scale: 0.925 },
  { x: 24, y: 12, rot: 6.5, scale: 0.89 },
];

export const RaptorLearnGame: React.FC<RaptorLearnGameProps> = ({
  initialFamilyId = null,
  learntIds,
  onMarkLearnt,
  onRaptorMenu,
  onMainMenu,
}) => {
  const [selectedFamilyId, setSelectedFamilyId] = useState<string | null>(
    initialFamilyId,
  );
  const [step, setStep] = useState(0);
  const [deckOffset, setDeckOffset] = useState(0);
  const [showSwipeHint, setShowSwipeHint] = useState(Boolean(initialFamilyId));
  const [dragX, setDragX] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  const selectedFamily: RaptorFamily | null = selectedFamilyId
    ? RAPTOR_BY_ID[selectedFamilyId] ?? null
    : null;

  const isFactsScreen = step === FACTS_STEP_INDEX;
  const activeSheet = isFactsScreen ? null : RAPTOR_SHEETS[step];
  const familySpecies = selectedFamily ? getSpeciesForFamily(selectedFamily.id) : [];
  const speciesCategory = activeSheet
    ? FAMILY_TO_SPECIES_CATEGORY[activeSheet.category] ?? null
    : null;
  const hasSpeciesDeck = Boolean(speciesCategory && familySpecies.length > 0);
  const deckLength = hasSpeciesDeck ? familySpecies.length : 1;

  const clearHintTimer = () => {
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (initialFamilyId) {
      clearHintTimer();
      hintTimerRef.current = window.setTimeout(() => {
        setShowSwipeHint(false);
      }, 2000);
    }
    return clearHintTimer;
  }, [initialFamilyId]);

  const handleOpenFamily = (familyId: string) => {
    playCardFlip();
    setSelectedFamilyId(familyId);
    setStep(0);
    setDeckOffset(0);
    setDragX(0);
    setShowSwipeHint(true);
    clearHintTimer();
    hintTimerRef.current = window.setTimeout(() => {
      setShowSwipeHint(false);
    }, 2000);
  };

  const handleCycleDeck = useCallback(() => {
    if (deckLength <= 1) return;
    playCardFlip();
    setDeckOffset((prev) => (prev + 1) % deckLength);
  }, [deckLength]);

  const handleFinishToList = useCallback(() => {
    if (!selectedFamilyId) return;
    playComplete();
    onMarkLearnt(selectedFamilyId);
    clearHintTimer();
    setShowSwipeHint(false);
    setSelectedFamilyId(null);
    setStep(0);
    setDeckOffset(0);
    setDragX(0);
  }, [onMarkLearnt, selectedFamilyId]);

  const handleNext = useCallback(() => {
    if (!selectedFamily || isFactsScreen) return;
    setShowSwipeHint(false);
    clearHintTimer();
    playCardFlip();
    setDeckOffset(0);
    setStep((prev) => Math.min(FACTS_STEP_INDEX, prev + 1));
  }, [isFactsScreen, selectedFamily]);

  const handlePrev = useCallback(() => {
    if (step <= 0) return;
    playCardFlip();
    setDeckOffset(0);
    setStep((prev) => prev - 1);
  }, [step]);

  useEffect(() => {
    if (!selectedFamily || isFactsScreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if ((e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') && deckLength > 1) {
        e.preventDefault();
        handleCycleDeck();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deckLength, handleCycleDeck, handleNext, handlePrev, isFactsScreen, selectedFamily]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isFactsScreen) return;
    if (showSwipeHint) {
      setShowSwipeHint(false);
      clearHintTimer();
    }
    pointerStartX.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isFactsScreen || pointerStartX.current === null) return;
    setDragX(e.clientX - pointerStartX.current);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isFactsScreen || pointerStartX.current === null) return;
    const delta = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    setDragX(0);
    if (Math.abs(delta) < 12) {
      // Clean tap on the deck cycles the top card to the bottom
      handleCycleDeck();
    } else if (delta > 50) {
      // Swipe right advances to the next round (matches the yellow Next Card button)
      handleNext();
    } else if (delta < -50) {
      handlePrev();
    }
  };

  if (!selectedFamily) {
    return (
      <section className="flex w-full flex-1 flex-col py-2">
        <div className="mb-4 flex items-center justify-between gap-2 pr-14">
          <button
            type="button"
            onClick={onRaptorMenu}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#c5e2e6] transition-colors hover:text-[#f6eedb]"
          >
            <ArrowLeft className="h-4 w-4" />
            Raptors Menu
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
            Learn the Families
          </h1>
          <p className="mt-1 text-sm text-[#b2d4d9] tabular-nums">
            Pick a family to study · {learntIds.length} of {RAPTOR_FAMILIES.length} learnt
          </p>
        </div>

        <ul className="flex flex-col gap-2.5 pb-4" data-testid="raptor-learn-list">
          {RAPTOR_FAMILIES.map((family, idx) => {
            const isLearnt = learntIds.includes(family.id);
            const tilt = idx % 2 === 0 ? '-rotate-[0.7deg]' : 'rotate-[0.7deg]';
            const speciesList = getSpeciesForFamily(family.id);
            return (
              <li key={family.id}>
                <button
                  type="button"
                  onClick={() => handleOpenFamily(family.id)}
                  data-learnt={isLearnt ? 'true' : 'false'}
                  className={`parchment-card parchment-card-sm group flex min-h-[64px] w-full flex-col gap-2 rounded-xl px-3 py-2.5 text-left transition-transform duration-150 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9a03b] ${tilt}`}
                >
                  <div className="flex w-full items-center gap-3">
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

                    <RaptorSpriteThumb family={family} category="body" className="h-11 w-11" />

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-lg font-bold leading-tight text-[#1e2420]">
                        {family.name}
                      </p>
                      <p className="truncate text-xs italic text-[#5a4e39]">
                        {family.exampleSpecies} · {family.latinName}
                      </p>
                    </div>

                    <ChevronRight className="h-4 w-4 shrink-0 text-[#5a4e39] transition-transform group-hover:translate-x-0.5" />
                  </div>

                  {speciesList.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pl-9">
                      {speciesList.map((sp) => (
                        <span
                          key={sp.id}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[#c8b691]/80 bg-[#f7f0df]/85 px-1.5 py-0.5 text-[11px] font-medium text-[#3b3428]"
                        >
                          <RaptorSpeciesThumb species={sp} category="perch" className="w-5 aspect-[8/9] rounded-[3px]" />
                          {sp.name}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  // Dedicated final Key Facts & UK Species screen (no swipe required)
  if (isFactsScreen) {
    return (
      <section className="flex w-full flex-1 flex-col py-2" data-testid="raptor-facts-screen">
        <div className="mb-1 flex items-center justify-between pr-14">
          <button
            type="button"
            onClick={handlePrev}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#c5e2e6] transition-colors hover:text-[#f6eedb]"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous Card
          </button>
          <span className="text-xs font-medium text-[#b8d8dc] tabular-nums">
            Key Facts · {TOTAL_STEPS}/{TOTAL_STEPS}
          </span>
        </div>

        <div className="mb-3 text-center">
          <h1 className="font-display text-[1.75rem] font-bold leading-tight text-[#f6eedb]">
            {selectedFamily.name}
          </h1>
          <p className="text-xs italic text-[#b2d4d9]">
            {selectedFamily.latinName} · Summary
          </p>
        </div>

        <div className="mb-3 flex items-center justify-center gap-1.5" aria-hidden="true">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === step ? 'w-5 bg-[#d9a03b]' : 'w-1.5 bg-[#7fb89b]'
              }`}
            />
          ))}
        </div>

        <div className="parchment-card animate-pop-in rounded-2xl p-4 text-[#1e2420]">
          <h2 className="font-display text-base font-bold text-[#12363e]">
            Key Facts
          </h2>
          <ul className="mt-2 space-y-2 text-[13.5px] leading-snug text-[#272e28]">
            {selectedFamily.facts.map((fact) => (
              <li key={fact} className="flex items-start gap-2">
                <span
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b57b1b]"
                  aria-hidden="true"
                />
                <span>{fact}</span>
              </li>
            ))}
          </ul>

          {familySpecies.length > 0 && (
            <div className="mt-4 border-t border-[#c4b18a] pt-3">
              <h3 className="font-display text-sm font-bold text-[#12363e]">
                UK Species &amp; Hunting Style
              </h3>
              <div className="mt-2.5 flex flex-col gap-2.5">
                {familySpecies.map((sp) => (
                  <div
                    key={sp.id}
                    className="flex items-start gap-2.5 rounded-xl border border-[#c8b791] bg-[#f8f2e4] p-2.5"
                  >
                    <RaptorSpeciesThumb
                      species={sp}
                      category="hunting"
                      className="w-14 aspect-[8/9]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-bold text-[#1e2420]">
                        {sp.name}
                      </p>
                      <p className="mt-0.5 text-[12px] leading-snug text-[#3e463f]">
                        {sp.huntingDescription}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 pb-3">
          <button
            type="button"
            onClick={handleFinishToList}
            data-testid="raptor-return-list"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#d9a03b] px-5 py-2.5 text-sm font-bold text-[#14201c] transition-colors hover:bg-[#e5ae49] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6eedb]"
          >
            <Check className="h-4 w-4" strokeWidth={2.75} />
            Mark Learnt &amp; Return to List
          </button>
        </div>
      </section>
    );
  }

  const description = selectedFamily.learn[activeSheet!.category];
  const baseTilt = getCardTilt(step);
  const activeSpecies = hasSpeciesDeck
    ? familySpecies[deckOffset % familySpecies.length]
    : null;

  return (
    <section className="flex w-full flex-1 flex-col py-2">
      <div className="mb-1 flex items-center justify-between pr-14">
        <button
          type="button"
          onClick={() => {
            clearHintTimer();
            setShowSwipeHint(false);
            setSelectedFamilyId(null);
            setStep(0);
            setDeckOffset(0);
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#c5e2e6] transition-colors hover:text-[#f6eedb]"
        >
          <ArrowLeft className="h-4 w-4" />
          All Families
        </button>
        <span className="text-xs font-medium text-[#b8d8dc] tabular-nums">
          Round {step + 1} of {TOTAL_STEPS}
        </span>
      </div>

      <div className="mb-1.5 text-center">
        <h1 className="font-display text-[1.75rem] font-bold leading-tight text-[#f6eedb]">
          {selectedFamily.name}
        </h1>
        <p className="text-xs font-medium text-[#b2d4d9]">
          {activeSheet!.promptLabel}
        </p>
      </div>

      {/* Stacked fanned deck (tap to cycle cards, swipe right for next round) */}
      <div
        className="relative flex w-full cursor-pointer items-center justify-center py-3 select-none"
        style={{ touchAction: 'pan-y' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          pointerStartX.current = null;
          setDragX(0);
        }}
        role={deckLength > 1 ? 'button' : undefined}
        tabIndex={deckLength > 1 ? 0 : undefined}
        aria-label={
          deckLength > 1 && activeSpecies
            ? `${selectedFamily.name} deck showing ${activeSpecies.name}. Tap to bring next bird to top.`
            : undefined
        }
        data-testid="raptor-learn-deck"
        data-deck-size={deckLength}
        data-top-species={activeSpecies?.id ?? selectedFamily.id}
      >
        {hasSpeciesDeck && speciesCategory ? (
          <div className="relative flex h-[296px] w-[224px] items-center justify-center">
            {familySpecies.map((species, idx) => {
              // stackPos 0 = top card, 1 = right behind, etc.
              const stackPos =
                (idx - deckOffset + familySpecies.length) % familySpecies.length;
              const isTop = stackPos === 0;
              const fan =
                FAN_TRANSFORMS[Math.min(stackPos, FAN_TRANSFORMS.length - 1)];
              const dragShift = isTop ? dragX * 0.65 : 0;
              const dragRot = isTop ? dragX * 0.03 : 0;

              return (
                <div
                  key={`${selectedFamily.id}-${activeSheet!.category}-${species.id}`}
                  className="absolute inset-0 flex items-center justify-center will-change-transform"
                  style={{
                    zIndex: familySpecies.length - stackPos,
                    transform: `translate3d(${fan.x + dragShift}px, ${fan.y}px, 0) rotate(${fan.rot + dragRot}deg) scale(${fan.scale})`,
                    transition:
                      isTop && dragX !== 0
                        ? 'none'
                        : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 250ms ease',
                    opacity: stackPos > 3 ? 0 : 1,
                  }}
                >
                  <RaptorSpeciesCard
                    speciesId={species.id}
                    category={speciesCategory}
                    size="md"
                    tilt={0}
                    headerText={selectedFamily.name}
                    footerText={species.name}
                    className={isTop ? '' : 'brightness-[0.94]'}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div
            key={`${selectedFamily.id}-${step}`}
            className="animate-card-enter flex w-full justify-center"
            style={{
              transform:
                dragX !== 0
                  ? `translateX(${dragX * 0.65}px) rotate(${dragX * 0.03}deg)`
                  : undefined,
              transition: dragX === 0 ? 'transform 180ms ease-out' : 'none',
            }}
          >
            <RaptorCard
              familyId={selectedFamily.id}
              category={activeSheet!.category}
              size="md"
              tilt={baseTilt}
              headerText={selectedFamily.name}
              footerText={
                REPRESENTATIVE_SPECIES[selectedFamily.id] ??
                (familySpecies.length === 1
                  ? familySpecies[0].name
                  : selectedFamily.exampleSpecies)
              }
            />
          </div>
        )}
      </div>

      {/* Subtle tap-to-cycle cue when deck has multiple species */}
      {deckLength > 1 && activeSpecies && (
        <div className="mt-1 flex items-center justify-center gap-1.5 text-xs font-medium text-[#d3eaee]">
          <Layers className="h-3.5 w-3.5 text-[#d9a03b]" />
          <span className="tabular-nums">
            {activeSpecies.name} ({(deckOffset % deckLength) + 1}/{deckLength}) · Tap deck for next bird
          </span>
        </div>
      )}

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

      <div className="mt-2.5 rounded-2xl border border-[#2c5d66]/80 bg-[#0b2329]/80 px-3.5 py-3 text-[#f3ead6]">
        <h2 className="font-display text-sm font-bold text-[#d9a03b]">
          {activeSheet!.promptLabel}
        </h2>
        <p className="mt-0.5 text-[13px] leading-snug text-[#e8efe9]">
          {description}
        </p>
      </div>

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
          {step === RAPTOR_SHEETS.length - 1 ? 'Key Facts' : 'Next Card'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <TimedModal
        visible={showSwipeHint}
        title="Tap the deck to see every bird"
        subtitle="Swipe right (or tap Next Card) for the next round."
        tone="hint"
        onDismiss={() => {
          clearHintTimer();
          setShowSwipeHint(false);
        }}
      />
    </section>
  );
};
