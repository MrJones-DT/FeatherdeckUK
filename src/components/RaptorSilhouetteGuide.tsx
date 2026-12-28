import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, X } from 'lucide-react';
import {
  RAPTOR_BY_ID,
  RAPTOR_FAMILIES,
  type RaptorFamily,
} from '../data/raptors';
import {
  getSpeciesForFamily,
  RAPTOR_SPECIES_BY_ID,
  type RaptorSpecies,
} from '../data/raptorSpecies';
import { playCardFlip } from '../utils/sound';
import { RaptorCard } from './RaptorCard';
import { RaptorSpeciesCard, RaptorSpeciesThumb } from './RaptorSpeciesCard';

interface RaptorSilhouetteGuideProps {
  onRaptorMenu: () => void;
  onOpenFamilyLearn: (familyId: string) => void;
}

type InfoModalState =
  | { type: 'family'; familyId: string }
  | { type: 'species'; speciesId: string; familyId: string }
  | null;

interface FamilyDeckTileProps {
  family: RaptorFamily;
  speciesList: RaptorSpecies[];
  activeIndex: number; // 0 = family silhouette, 1..N = species colour in-flight
  onCycle: () => void;
  onOpenInfo: () => void;
}

const FamilyDeckTile: React.FC<FamilyDeckTileProps> = ({
  family,
  speciesList,
  activeIndex,
  onCycle,
  onOpenInfo,
}) => {
  const totalCards = 1 + speciesList.length;
  const activeSpecies = activeIndex > 0 ? speciesList[activeIndex - 1] ?? null : null;
  const [dragY, setDragY] = useState(0);
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const swipedUpRef = useRef(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    startRef.current = { x: e.clientX, y: e.clientY };
    swipedUpRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!startRef.current) return;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;
    if (dy < 0 && Math.abs(dy) > Math.abs(dx) * 0.85) {
      setDragY(Math.max(-68, dy));
    } else if (dy > 6) {
      setDragY(0);
    }
  };

  const finishGesture = (e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    if (!startRef.current) return;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;
    startRef.current = null;
    setDragY(0);

    if (cancelled) return;

    if (dy < -40 && Math.abs(dy) > Math.abs(dx)) {
      swipedUpRef.current = true;
      playCardFlip();
      onOpenInfo();
    } else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      playCardFlip();
      onCycle();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      playCardFlip();
      onOpenInfo();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      playCardFlip();
      onCycle();
    }
  };

  const peekLabel = activeSpecies
    ? activeSpecies.name
    : speciesList.length === 1
      ? speciesList[0].name
      : `${speciesList.length} birds`;

  return (
    <div
      className="flex flex-col gap-1.5"
      data-testid={`silhouette-tile-${family.id}`}
      data-active-card={activeSpecies ? activeSpecies.id : 'silhouette'}
    >
      <div
        role="button"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishGesture(e, false)}
        onPointerCancel={(e) => finishGesture(e, true)}
        onKeyDown={handleKeyDown}
        aria-label={
          activeSpecies
            ? `${family.name}: showing ${activeSpecies.name} in flight. Tap for next card, or swipe up for details.`
            : `${family.name} silhouette. Tap to view colour in-flight cards, or swipe up for details.`
        }
        className="group relative aspect-[5/6.9] w-full cursor-pointer select-none rounded-[13px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7fd3a5]"
        style={{
          touchAction: 'pan-y',
          transform: dragY !== 0 ? `translate3d(0, ${dragY}px, 0) scale(${1 - Math.abs(dragY) * 0.0012})` : undefined,
          transition: dragY !== 0 ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Subtle stacked card backing peek */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[13px] border border-[#b59f75]/55 bg-[#e5d9bc] shadow-sm transition-transform duration-200 group-hover:translate-x-[3px] group-hover:-translate-y-[1px]"
          style={{
            transform: 'translate3d(3px, 3px, 0) rotate(2deg)',
            zIndex: 0,
          }}
        />

        {/* Active card */}
        <div
          key={`${family.id}-${activeIndex}`}
          className="animate-card-enter relative z-10 h-full w-full"
        >
          {activeSpecies ? (
            <RaptorSpeciesCard
              speciesId={activeSpecies.id}
              category="flight"
              size="sm"
              tilt={0}
              headerText={family.name}
              footerText={activeSpecies.name}
              className="h-full"
            />
          ) : (
            <RaptorCard
              familyId={family.id}
              category="silhouette"
              size="sm"
              tilt={0}
              headerText={family.name}
              footerText={peekLabel}
              className="h-full"
            />
          )}
        </div>

        {/* Swipe-up highlight indicator while dragging upward */}
        {dragY < -14 && (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-[13px] bg-[#163f2b]/55 backdrop-blur-[1px]">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#f1f7f2] px-2.5 py-1 text-[11px] font-bold text-[#163f2b] shadow">
              <ArrowUp className="h-3.5 w-3.5" />
              {dragY < -40 ? 'Release for info' : 'Swipe up'}
            </span>
          </div>
        )}
      </div>

      {/* Compact card position dots + accessible Info trigger */}
      <div className="flex items-center justify-between gap-1 px-1">
        <div
          className="flex items-center gap-1"
          aria-label={`Card ${activeIndex + 1} of ${totalCards}`}
        >
          {Array.from({ length: totalCards }).map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all ${
                idx === activeIndex
                  ? 'w-3.5 bg-[#7fd3a5]'
                  : idx === 0
                    ? 'w-1.5 bg-[#e6d7b7]/65'
                    : 'w-1.5 bg-[#9ec4ca]/40'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            playCardFlip();
            onOpenInfo();
          }}
          data-testid={`silhouette-info-${family.id}`}
          className="inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-[#cfe6d6] transition-colors hover:bg-[#1d5037] hover:text-[#f6faf7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7fd3a5]"
        >
          <ArrowUp className="h-3 w-3" />
          Info
        </button>
      </div>
    </div>
  );
};

export const RaptorSilhouetteGuide: React.FC<RaptorSilhouetteGuideProps> = ({
  onRaptorMenu,
  onOpenFamilyLearn,
}) => {
  // Active card index per family: 0 = silhouette, 1..N = species colour in-flight cards
  const [indices, setIndices] = useState<Record<string, number>>({});
  const [infoModal, setInfoModal] = useState<InfoModalState>(null);

  useEffect(() => {
    if (!infoModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInfoModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [infoModal]);

  const handleCycle = useCallback((familyId: string, speciesCount: number) => {
    const total = 1 + speciesCount;
    setIndices((prev) => ({
      ...prev,
      [familyId]: ((prev[familyId] ?? 0) + 1) % total,
    }));
  }, []);

  const handleOpenInfo = useCallback((familyId: string, speciesList: RaptorSpecies[]) => {
    const idx = indices[familyId] ?? 0;
    if (idx > 0 && speciesList[idx - 1]) {
      setInfoModal({
        type: 'species',
        speciesId: speciesList[idx - 1].id,
        familyId,
      });
    } else {
      setInfoModal({
        type: 'family',
        familyId,
      });
    }
  }, [indices]);

  const modalFamily = infoModal ? RAPTOR_BY_ID[infoModal.familyId] ?? null : null;
  const modalSpecies =
    infoModal?.type === 'species'
      ? RAPTOR_SPECIES_BY_ID[infoModal.speciesId] ?? null
      : null;

  return (
    <section
      className="flex w-full flex-1 flex-col py-2"
      data-testid="raptor-silhouettes-page"
    >
      <div className="mb-3 pr-14">
        <button
          type="button"
          onClick={onRaptorMenu}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#c5e2e6] transition-colors hover:text-[#f6eedb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7fd3a5]"
        >
          <ArrowLeft className="h-4 w-4" />
          Raptors Menu
        </button>

        <h1 className="mt-1 font-display text-2xl font-bold leading-tight text-[#f6eedb]">
          I can see a raptor
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-[#cfe6d6]">
          Tap a silhouette to flip through colour in-flight cards. Swipe any card up for bird info.
        </p>
      </div>

      {/* 2-column grid of all 8 family silhouette decks */}
      <div
        className="grid grid-cols-2 gap-x-3 gap-y-4 pb-6"
        data-testid="raptor-silhouette-grid"
      >
        {RAPTOR_FAMILIES.map((family) => {
          const speciesList = getSpeciesForFamily(family.id);
          const activeIndex = indices[family.id] ?? 0;
          return (
            <FamilyDeckTile
              key={family.id}
              family={family}
              speciesList={speciesList}
              activeIndex={activeIndex}
              onCycle={() => handleCycle(family.id, speciesList.length)}
              onOpenInfo={() => handleOpenInfo(family.id, speciesList)}
            />
          );
        })}
      </div>

      {/* Bird / Family Information Modal */}
      {infoModal && modalFamily && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06181c]/75 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="silhouette-info-title"
          data-testid="silhouette-info-modal"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="parchment-card animate-pop-in relative max-h-[90dvh] w-full max-w-[380px] overflow-y-auto rounded-2xl p-5 text-[#1e2420] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setInfoModal(null)}
              aria-label="Close bird info"
              className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full border border-[#b59f75] bg-[#fbf5e6] text-[#3d3424] hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="px-8 text-center">
              <p className="text-[11px] font-bold tracking-[0.14em] text-[#235d40] uppercase">
                {modalSpecies
                  ? `${modalFamily.name} · In Flight`
                  : 'Raptor Family · Silhouette'}
              </p>
              <h2
                id="silhouette-info-title"
                className="mt-1 font-display text-2xl font-bold text-[#143627]"
              >
                {modalSpecies ? modalSpecies.name : modalFamily.name}
              </h2>
              <p className="text-xs italic text-[#5a4e39]">
                {modalSpecies ? modalSpecies.latinName : modalFamily.latinName}
              </p>
            </div>

            <div className="mt-3 flex justify-center">
              {modalSpecies ? (
                <RaptorSpeciesCard
                  speciesId={modalSpecies.id}
                  category="flight"
                  size="md"
                  tilt={0}
                  headerText={modalFamily.name}
                  footerText={modalSpecies.name}
                />
              ) : (
                <RaptorCard
                  familyId={modalFamily.id}
                  category="silhouette"
                  size="md"
                  tilt={0}
                  headerText={modalFamily.name}
                  footerText={modalFamily.exampleSpecies}
                />
              )}
            </div>

            {modalSpecies ? (
              <div className="mt-4 space-y-3 text-left">
                <div className="flex items-start gap-2.5 rounded-xl border border-[#c8b791] bg-[#f8f2e4] p-2.5">
                  <RaptorSpeciesThumb
                    species={modalSpecies}
                    category="hunting"
                    className="w-12 aspect-[8/9]"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-xs font-bold tracking-wide text-[#143627] uppercase">
                      Hunting &amp; Flight Style
                    </h3>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-[#2c342e]">
                      {modalSpecies.huntingDescription}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-xs font-bold tracking-wide text-[#143627] uppercase">
                    Key Identification Facts
                  </h3>
                  <ul className="mt-1.5 space-y-1.5 text-[13px] leading-snug text-[#2c342e]">
                    {modalSpecies.keyFacts.map((fact) => (
                      <li key={fact} className="flex items-start gap-2">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#235d40]"
                          aria-hidden="true"
                        />
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-left">
                <div className="rounded-xl border border-[#c8b791] bg-[#f8f2e4] p-3">
                  <h3 className="font-display text-xs font-bold tracking-wide text-[#143627] uppercase">
                    Silhouette Shape
                  </h3>
                  <p className="mt-1 text-[12.5px] leading-snug text-[#2c342e]">
                    {modalFamily.learn.silhouette}
                  </p>
                </div>

                <div>
                  <h3 className="font-display text-xs font-bold tracking-wide text-[#143627] uppercase">
                    Key Family Facts
                  </h3>
                  <ul className="mt-1.5 space-y-1.5 text-[13px] leading-snug text-[#2c342e]">
                    {modalFamily.facts.map((fact) => (
                      <li key={fact} className="flex items-start gap-2">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#235d40]"
                          aria-hidden="true"
                        />
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-display text-xs font-bold tracking-wide text-[#143627] uppercase">
                    Birds in this family
                  </h3>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                    {getSpeciesForFamily(modalFamily.id).map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => {
                          playCardFlip();
                          setInfoModal({
                            type: 'species',
                            speciesId: sp.id,
                            familyId: modalFamily.id,
                          });
                        }}
                        className="flex items-center gap-2 rounded-lg border border-[#c7b58f] bg-[#f7f0df] p-1.5 text-left text-xs font-semibold text-[#1e2420] transition-colors hover:bg-white"
                      >
                        <RaptorSpeciesThumb
                          species={sp}
                          category="flight"
                          className="w-8 aspect-[8/9] rounded-[4px]"
                        />
                        <span className="truncate">{sp.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-[#b59f75] bg-white/80 px-4 text-sm font-bold text-[#3d3424] hover:bg-white"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => {
                  const famId = modalFamily.id;
                  setInfoModal(null);
                  onOpenFamilyLearn(famId);
                }}
                data-testid="silhouette-modal-learn-btn"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#235d40] px-4 text-sm font-bold text-[#f6faf7] hover:bg-[#1d5037]"
              >
                Learn Family
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
