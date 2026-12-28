import React from 'react';
import {
  ArrowLeft,
  ChevronRight,
} from 'lucide-react';
import { RAPTOR_FAMILIES } from '../data/raptors';
import { RAPTOR_SPECIES_BY_ID } from '../data/raptorSpecies';
import { RaptorSpriteThumb } from './RaptorCard';
import { RaptorSpeciesThumb } from './RaptorSpeciesCard';

interface RaptorMenuProps {
  learntIds: string[];
  onStartLearn: (familyId?: string) => void;
  onStartSwipe: () => void;
  onStartFlightSpot: () => void;
  onStartOdd: () => void;
  onStartFib: () => void;
  onStartSilhouettes: () => void;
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
  onStartSilhouettes,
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

      {/* Learning activity & Games */}
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => onStartLearn()}
          className="parchment-card group w-full -rotate-[1.6deg] rounded-2xl p-2 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
        >
          <div className="flex items-center gap-3 rounded-xl border border-[#b59f75]/80 px-3 py-2.5">
            <RaptorSpriteThumb family={eagle} category="body" className="h-12 w-12" />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-lg font-bold leading-tight text-[#1e2420]">
                Learn the Families
              </h2>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#5a4e39] transition-transform duration-200 group-hover:translate-x-0.5" />
          </div>
        </button>

        <div
          className="my-1.5 flex items-center gap-3 px-2"
          data-testid="menu-games-divider"
        >
          <span className="h-px flex-1 bg-[#d9caa8]/60" />
          <span className="text-xs font-medium tracking-[0.14em] text-[#efe3c8]/90">
            games
          </span>
          <span className="h-px flex-1 bg-[#d9caa8]/60" />
        </div>

        <button
          type="button"
          onClick={onStartSwipe}
          className="parchment-card group w-full rotate-[1.8deg] rounded-2xl p-2 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
        >
          <div className="flex items-center gap-3 rounded-xl border border-[#b59f75]/80 px-3 py-2.5">
            <RaptorSpriteThumb family={peregrine} category="flightColour" className="h-12 w-12" />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-lg font-bold leading-tight text-[#1e2420]">
                Swipe, Right?
              </h2>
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
              <h2 className="font-display text-lg font-bold leading-tight text-[#1e2420]">
                Spot Raptors in Flight
              </h2>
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
              <h2 className="font-display text-lg font-bold leading-tight text-[#1e2420]">
                Odd One Out
              </h2>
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
              <h2 className="font-display text-lg font-bold leading-tight text-[#1e2420]">
                Find the Fib
              </h2>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#5a4e39] transition-transform duration-200 group-hover:translate-x-0.5" />
          </div>
        </button>

        <div
          className="my-1.5 px-2"
          data-testid="menu-silhouettes-divider"
          aria-hidden="true"
        >
          <span className="block h-px w-full bg-[#d9caa8]/60" />
        </div>

        <button
          type="button"
          onClick={onStartSilhouettes}
          data-testid="menu-raptor-silhouettes"
          aria-label="I can see a raptor. Show me the silhouettes"
          className="group w-full rotate-[1.1deg] rounded-2xl border-2 border-[#6fae88] bg-gradient-to-br from-[#235d40] via-[#1d5037] to-[#163f2b] p-2 text-left shadow-[0_12px_28px_rgba(4,20,14,0.45)] transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7fd3a5]"
        >
          <div className="flex items-center gap-3 rounded-xl border border-[#84bf9a]/45 px-3 py-2.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#a5d6b6]/50 bg-[#f1f7f2] p-0.5 shadow-inner">
              <RaptorSpriteThumb family={RAPTOR_FAMILIES[4]} category="silhouette" className="h-full w-full border-0" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-base font-bold leading-snug text-[#f6faf7]">
                I can see a raptor. Show me the silhouettes
              </h2>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f1f7f2] text-[#1d5037] transition-transform duration-200 group-hover:translate-x-0.5">
              <ChevronRight className="h-4 w-4" />
            </span>
          </div>
        </button>
      </div>

      {onOpenAssetManager && (
        <div className="mt-6 flex justify-center pb-4">
          <button
            type="button"
            onClick={onOpenAssetManager}
            className="text-xs font-medium text-[#9ec4ca]/85 underline decoration-[#487982] underline-offset-4 transition-colors hover:text-[#f6eedb]"
          >
            Raptor Asset Manager (90 cards)
          </button>
        </div>
      )}
    </section>
  );
};
