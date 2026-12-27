import React from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  BookOpen,
  Check,
  ChevronRight,
  Egg,
  MessageSquareWarning,
  Utensils,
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

      {/* Games 1–5 */}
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
              <div className="flex items-center gap-1.5 text-[#6b5a3c]">
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span className="text-xs font-medium tabular-nums">
                  Game 01 · {learntIds.length}/{GARDEN_BIRDS.length} learnt
                </span>
              </div>
              <h2 className="mt-0.5 font-display text-lg font-bold leading-tight text-[#1e2420]">
                Learn the Birds
              </h2>
              <p className="text-xs font-medium text-[#4b524b]">
                Body, sexes, food &amp; beak, egg &amp; cool facts
              </p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#5a4e39] transition-transform duration-200 group-hover:translate-x-0.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={onStartSwipe}
          data-testid="menu-garden-swipe"
          className="parchment-card group w-full rotate-[1.7deg] rounded-2xl p-2 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
        >
          <div className="flex items-center gap-3 rounded-xl border border-[#b59f75]/80 px-3 py-2.5">
            <GardenSpriteThumb bird={bullfinch} category="body" className="w-11 aspect-[8/9]" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[#6b5a3c]">
                <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" />
                <span className="text-xs font-medium">
                  Game 02 · Body cards only
                </span>
              </div>
              <h2 className="mt-0.5 font-display text-lg font-bold leading-tight text-[#1e2420]">
                Swipe, Right?
              </h2>
              <p className="text-xs font-medium text-[#4b524b]">
                24 random birds · 1 card each · Nope left, Yes right
              </p>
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
              <div className="flex items-center gap-1.5 text-[#6b5a3c]">
                <Utensils className="h-3.5 w-3.5 shrink-0" />
                <span className="text-xs font-medium">
                  Game 03 · 12 rounds
                </span>
              </div>
              <h2 className="mt-0.5 font-display text-lg font-bold leading-tight text-[#1e2420]">
                Feed me
              </h2>
              <p className="text-xs font-medium text-[#4b524b]">
                Match each bird to the right food plate &amp; beak
              </p>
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
              <div className="flex items-center gap-1.5 text-[#6b5a3c]">
                <MessageSquareWarning className="h-3.5 w-3.5 shrink-0" />
                <span className="text-xs font-medium">
                  Game 04 · 12 rounds
                </span>
              </div>
              <h2 className="mt-0.5 font-display text-lg font-bold leading-tight text-[#1e2420]">
                Find the Fib
              </h2>
              <p className="text-xs font-medium text-[#4b524b]">
                2 true facts &amp; 1 garden fib (no eggs)
              </p>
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
              <div className="flex items-center gap-1.5 text-[#6b5a3c]">
                <Egg className="h-3.5 w-3.5 shrink-0" />
                <span className="text-xs font-medium">
                  Game 05 · 12 egg cards
                </span>
              </div>
              <h2 className="mt-0.5 font-display text-lg font-bold leading-tight text-[#1e2420]">
                Guess the Egg
              </h2>
              <p className="text-xs font-medium text-[#4b524b]">
                3 choices per egg · Scale shown vs chicken egg
              </p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#5a4e39] transition-transform duration-200 group-hover:translate-x-0.5" />
          </div>
        </button>
      </div>

      {/* Checklist of all 24 garden birds */}
      <div className="mt-5 pb-4">
        <h2 className="mb-2.5 font-display text-base font-bold text-[#f6eedb]">
          24 Garden Birds
        </h2>
        <ul className="grid grid-cols-2 gap-2" data-testid="garden-menu-birds">
          {GARDEN_BIRDS.map((bird, idx) => {
            const isLearnt = learntIds.includes(bird.id);
            const tilt = idx % 2 === 0 ? '-rotate-[0.6deg]' : 'rotate-[0.6deg]';
            return (
              <li key={bird.id}>
                <button
                  type="button"
                  onClick={() => onStartLearn(bird.id)}
                  data-learnt={isLearnt ? 'true' : 'false'}
                  className={`parchment-card parchment-card-sm group flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left transition-transform duration-150 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9a03b] ${tilt}`}
                >
                  <GardenSpriteThumb bird={bird} category="body" className="w-9 aspect-[8/9]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-xs font-bold leading-tight text-[#1e2420]">
                      {bird.name}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-[#5a4e39]">
                      {isLearnt ? (
                        <span className="inline-flex items-center gap-0.5 text-[#2b7a52]">
                          <Check className="h-3 w-3" strokeWidth={3} /> Learnt
                        </span>
                      ) : (
                        'Tap to learn'
                      )}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
