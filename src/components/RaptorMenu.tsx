import React from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  BookOpen,
  Check,
  ChevronRight,
  Feather,
  LayoutGrid,
  MessageSquareWarning,
} from 'lucide-react';
import { RAPTOR_FAMILIES } from '../data/raptors';
import { getSpeciesForFamily, RAPTOR_SPECIES_BY_ID } from '../data/raptorSpecies';
import { RaptorSpriteThumb } from './RaptorCard';
import { RaptorSpeciesThumb } from './RaptorSpeciesCard';

interface RaptorMenuProps {
  learntIds: string[];
  onStartLearn: (familyId?: string) => void;
  onStartSwipe: () => void;
  onStartFlightSpot: () => void;
  onStartOdd: () => void;
  onStartFib: () => void;
  onMainMenu: () => void;
  onOpenAssetManager?: () => void;
}

export const RaptorMenu: React.FC<RaptorMenuProps> = ({
  learntIds,
  onStartLearn,
  onStartSwipe,
  onStartFlightSpot,
  onStartOdd,
  onStartFib,
  onMainMenu,
  onOpenAssetManager,
}) => {
  const eagle = RAPTOR_FAMILIES[3]; // Eagles
  const peregrine = RAPTOR_FAMILIES[1]; // Falcons
  const barnOwl = RAPTOR_FAMILIES[7]; // Owls
  const kestrel = RAPTOR_SPECIES_BY_ID.kestrel;
  const redKite = RAPTOR_SPECIES_BY_ID['red-kite'];

  return (
    <section className="flex w-full flex-1 flex-col py-2">
      <div className="mb-4 pr-14">
        <button
          type="button"
          onClick={onMainMenu}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#c5e2e6] transition-colors hover:text-[#f6eedb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9a03b]"
        >
          <ArrowLeft className="h-4 w-4" />
          Main Menu
        </button>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#f6eedb]">
          Raptors
        </h1>
        <p className="mt-1 text-sm text-[#b2d4d9] tabular-nums">
          Learn your birds of prey · {learntIds.length} of {RAPTOR_FAMILIES.length} learnt
        </p>
      </div>

      {/* Activities & Games 1–5 */}
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => onStartLearn()}
          className="parchment-card group w-full -rotate-[1.6deg] rounded-2xl p-2 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
        >
          <div className="flex items-center gap-3 rounded-xl border border-[#b59f75]/80 px-3 py-2.5">
            <RaptorSpriteThumb family={eagle} category="body" className="h-12 w-12" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[#6b5a3c]">
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span className="text-xs font-medium tabular-nums">
                  Game 01 · {learntIds.length}/{RAPTOR_FAMILIES.length} learnt
                </span>
              </div>
              <h2 className="mt-0.5 font-display text-lg font-bold leading-tight text-[#1e2420]">
                Learn the Families
              </h2>
              <p className="text-xs font-medium text-[#4b524b]">
                Body, head, feet, silhouette, flight &amp; facts
              </p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#5a4e39] transition-transform duration-200 group-hover:translate-x-0.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={onStartSwipe}
          className="parchment-card group w-full rotate-[1.8deg] rounded-2xl p-2 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
        >
          <div className="flex items-center gap-3 rounded-xl border border-[#b59f75]/80 px-3 py-2.5">
            <RaptorSpriteThumb family={peregrine} category="flightColour" className="h-12 w-12" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[#6b5a3c]">
                <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" />
                <span className="text-xs font-medium">
                  Game 02 · Family Edition
                </span>
              </div>
              <h2 className="mt-0.5 font-display text-lg font-bold leading-tight text-[#1e2420]">
                Swipe, Right?
              </h2>
              <p className="text-xs font-medium text-[#4b524b]">
                5 rounds · Nope left, Yes right
              </p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#5a4e39] transition-transform duration-200 group-hover:translate-x-0.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={onStartFlightSpot}
          data-testid="menu-raptor-flight"
          className="parchment-card group w-full -rotate-[1.5deg] rounded-2xl p-2 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
        >
          <div className="flex items-center gap-3 rounded-xl border border-[#b59f75]/80 px-3 py-2.5">
            <RaptorSpriteThumb family={barnOwl} category="silhouette" className="h-12 w-12" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[#6b5a3c]">
                <Feather className="h-3.5 w-3.5 shrink-0" />
                <span className="text-xs font-medium">
                  Game 03 · 16 silhouettes
                </span>
              </div>
              <h2 className="mt-0.5 font-display text-lg font-bold leading-tight text-[#1e2420]">
                Spot Raptors in Flight
              </h2>
              <p className="text-xs font-medium text-[#4b524b]">
                Name family then bird · Tap for colour clue
              </p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#5a4e39] transition-transform duration-200 group-hover:translate-x-0.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={onStartOdd}
          data-testid="menu-raptor-odd"
          className="parchment-card group w-full rotate-[1.4deg] rounded-2xl p-2 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
        >
          <div className="flex items-center gap-3 rounded-xl border border-[#b59f75]/80 px-3 py-2.5">
            <RaptorSpeciesThumb species={kestrel} category="hunting" className="w-11 aspect-[8/9]" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[#6b5a3c]">
                <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
                <span className="text-xs font-medium">
                  Game 04 · 15 rounds · 2 modes
                </span>
              </div>
              <h2 className="mt-0.5 font-display text-lg font-bold leading-tight text-[#1e2420]">
                Odd One Out
              </h2>
              <p className="text-xs font-medium text-[#4b524b]">
                Family Mode &amp; Lookalike Mode · 2–4 cards
              </p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#5a4e39] transition-transform duration-200 group-hover:translate-x-0.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={onStartFib}
          data-testid="menu-raptor-fib"
          className="parchment-card group w-full -rotate-[1.5deg] rounded-2xl p-2 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
        >
          <div className="flex items-center gap-3 rounded-xl border border-[#b59f75]/80 px-3 py-2.5">
            <RaptorSpeciesThumb species={redKite} category="perch" className="w-11 aspect-[8/9]" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[#6b5a3c]">
                <MessageSquareWarning className="h-3.5 w-3.5 shrink-0" />
                <span className="text-xs font-medium">
                  Game 05 · 15 rounds
                </span>
              </div>
              <h2 className="mt-0.5 font-display text-lg font-bold leading-tight text-[#1e2420]">
                Find the Fib
              </h2>
              <p className="text-xs font-medium text-[#4b524b]">
                2 true facts &amp; 1 raptor fib · 10 / 5 / 2 pts
              </p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#5a4e39] transition-transform duration-200 group-hover:translate-x-0.5" />
          </div>
        </button>
      </div>

      {/* 8 UK Raptor Families checklist with small species cards */}
      <div className="mt-5 pb-4">
        <h2 className="mb-2.5 font-display text-base font-bold text-[#f6eedb]">
          8 UK Raptor Families · 16 Species
        </h2>
        <ul className="flex flex-col gap-2.5" data-testid="raptor-menu-families">
          {RAPTOR_FAMILIES.map((family, idx) => {
            const isLearnt = learntIds.includes(family.id);
            const tilt = idx % 2 === 0 ? '-rotate-[0.6deg]' : 'rotate-[0.6deg]';
            const speciesList = getSpeciesForFamily(family.id);
            return (
              <li key={family.id}>
                <button
                  type="button"
                  onClick={() => onStartLearn(family.id)}
                  data-family-id={family.id}
                  data-learnt={isLearnt ? 'true' : 'false'}
                  className={`parchment-card parchment-card-sm group flex w-full flex-col gap-2 rounded-xl px-3 py-2.5 text-left transition-transform duration-150 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9a03b] ${tilt}`}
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

                    <RaptorSpriteThumb family={family} category="body" className="h-10 w-10" />

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-base font-bold leading-tight text-[#1e2420]">
                        {family.name}
                      </p>
                      <p className="truncate text-xs text-[#5a4e39]">
                        {family.exampleSpecies}
                      </p>
                    </div>

                    <ChevronRight className="h-4 w-4 shrink-0 text-[#5a4e39] transition-transform group-hover:translate-x-0.5" />
                  </div>

                  {/* Small bird cards for all species in this family */}
                  {speciesList.length > 0 && (
                    <div
                      className="grid grid-cols-2 gap-1.5 pl-9"
                      data-testid={`family-species-${family.id}`}
                    >
                      {speciesList.map((sp) => (
                        <span
                          key={sp.id}
                          className="flex items-center gap-1.5 rounded-lg border border-[#c7b58f]/85 bg-[#f7f0df]/90 p-1 text-[11px] font-semibold text-[#2a2d28]"
                        >
                          <RaptorSpeciesThumb
                            species={sp}
                            category="perch"
                            className="w-7 aspect-[8/9] rounded-[3px]"
                          />
                          <span className="truncate leading-tight">{sp.name}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {onOpenAssetManager && (
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={onOpenAssetManager}
              className="text-xs font-medium text-[#9ec4ca]/85 underline decoration-[#487982] underline-offset-4 transition-colors hover:text-[#f6eedb]"
            >
              Raptor Asset Manager (90 cards)
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
