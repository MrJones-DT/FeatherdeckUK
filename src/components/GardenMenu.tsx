import React from 'react';
import {
  ArrowLeft,
  ChevronRight,
} from 'lucide-react';
import { GARDEN_BIRDS } from '../data/gardenBirds';
import { GardenSpriteThumb } from './GardenCard';

interface GardenMenuProps {
  learntIds: string[];
  onStartLearn: (birdId?: string) => void;
  onStartSwipe: () => void;
  onStartFeed: () => void;
  onStartFib: () => void;
  onStartEggs: () => void;
  onMainMenu: () => void;
}

export const GardenMenu: React.FC<GardenMenuProps> = ({
  learntIds,
  onStartLearn,
  onStartSwipe,
  onStartFeed,
  onStartFib,
  onStartEggs,
  onMainMenu,
}) => {
  const robin = GARDEN_BIRDS[0];
  const nuthatch = GARDEN_BIRDS[12];
  const bullfinch = GARDEN_BIRDS[13];
  const goldfinch = GARDEN_BIRDS[5];
  const songThrush = GARDEN_BIRDS[18];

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
          Birds in your garden
        </h1>
        <p className="mt-1 text-sm text-[#b2d4d9] tabular-nums">
          24 UK garden visitors · {learntIds.length} of {GARDEN_BIRDS.length} learnt
        </p>
      </div>

      {/* Learning activity & Games */}
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => onStartLearn()}
          data-testid="menu-garden-learn"
          className="parchment-card group w-full -rotate-[1.6deg] rounded-2xl p-2 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
        >
          <div className="flex items-center gap-3 rounded-xl border border-[#b59f75]/80 px-3 py-2.5">
            <GardenSpriteThumb bird={robin} category="body" className="w-11 aspect-[8/9]" />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-lg font-bold leading-tight text-[#1e2420]">
                Learn the Birds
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
          data-testid="menu-garden-swipe"
          className="parchment-card group w-full rotate-[1.7deg] rounded-2xl p-2 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
        >
          <div className="flex items-center gap-3 rounded-xl border border-[#b59f75]/80 px-3 py-2.5">
            <GardenSpriteThumb bird={bullfinch} category="body" className="w-11 aspect-[8/9]" />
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
          onClick={onStartFeed}
          data-testid="menu-garden-feed"
          className="parchment-card group w-full -rotate-[1.4deg] rounded-2xl p-2 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
        >
          <div className="flex items-center gap-3 rounded-xl border border-[#b59f75]/80 px-3 py-2.5">
            <GardenSpriteThumb bird={nuthatch} category="food" className="w-11 aspect-[8/9]" />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-lg font-bold leading-tight text-[#1e2420]">
                Feed me
              </h2>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#5a4e39] transition-transform duration-200 group-hover:translate-x-0.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={onStartFib}
          data-testid="menu-garden-fib"
          className="parchment-card group w-full rotate-[1.5deg] rounded-2xl p-2 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
        >
          <div className="flex items-center gap-3 rounded-xl border border-[#b59f75]/80 px-3 py-2.5">
            <GardenSpriteThumb bird={goldfinch} category="body" className="w-11 aspect-[8/9]" />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-lg font-bold leading-tight text-[#1e2420]">
                Find the Fib
              </h2>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#5a4e39] transition-transform duration-200 group-hover:translate-x-0.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={onStartEggs}
          data-testid="menu-garden-eggs"
          className="parchment-card group w-full -rotate-[1.5deg] rounded-2xl p-2 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
        >
          <div className="flex items-center gap-3 rounded-xl border border-[#b59f75]/80 px-3 py-2.5">
            <GardenSpriteThumb bird={songThrush} category="egg" className="w-11 aspect-[8/9]" />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-lg font-bold leading-tight text-[#1e2420]">
                Guess the Egg
              </h2>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#5a4e39] transition-transform duration-200 group-hover:translate-x-0.5" />
          </div>
        </button>
      </div>
    </section>
  );
};
