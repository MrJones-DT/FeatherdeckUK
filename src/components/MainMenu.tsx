import React from 'react';
import { ChevronRight, Search } from 'lucide-react';
import { CORVIDS, SHEET_BY_CATEGORY } from '../data/corvids';
import { GARDEN_BIRDS, GARDEN_SHEET_SETS } from '../data/gardenBirds';
import { RAPTOR_FAMILIES, RAPTOR_SHEET_BY_CATEGORY } from '../data/raptors';
import { getSpritePosition } from '../game/rules';

interface MainMenuProps {
  onSelectCorvids: () => void;
  onSelectRaptors: () => void;
  onSelectGarden: () => void;
  onSelectIdentifier: () => void;
  learntCount: number;
  raptorLearntCount: number;
  gardenLearntCount: number;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onSelectCorvids,
  onSelectRaptors,
  onSelectGarden,
  onSelectIdentifier,
}) => {
  const heroBird = CORVIDS[4]; // Jay
  const crowBird = CORVIDS[0]; // Carrion Crow
  const bodySheet = SHEET_BY_CATEGORY.body;

  const kiteFamily = RAPTOR_FAMILIES[4]; // Red Kite
  const owlFamily = RAPTOR_FAMILIES[7]; // Barn Owl
  const raptorBodySheet = RAPTOR_SHEET_BY_CATEGORY.body;

  const robin = GARDEN_BIRDS[0]; // Robin
  const blueTit = GARDEN_BIRDS[1]; // Blue Tit
  const gardenBodySheet = GARDEN_SHEET_SETS[1].body;

  return (
    <section className="flex w-full flex-1 flex-col items-center justify-center py-6">
      {/* Title Lockup with bespoke inline SVG crest */}
      <div className="mb-8 flex flex-col items-center text-center">
        <svg
          width="64"
          height="42"
          viewBox="0 0 64 42"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mb-2.5 text-[#d9a03b]"
          aria-hidden="true"
        >
          <path
            d="M32 23c-4.5-6.8-13.5-11.5-26-11.2 4.8 4.4 9.2 7.5 14.5 9.2-5 1.2-9.5 3.6-13.2 7.2 8.2-1.8 15.8-1.4 22.2 1.8l2.5 5 2.5-5c6.4-3.2 14-3.6 22.2-1.8-3.7-3.6-8.2-6-13.2-7.2 5.3-1.7 9.7-4.8 14.5-9.2-12.5-.3-21.5 4.4-26 11.2Z"
            fill="currentColor"
            opacity="0.92"
          />
          <circle cx="32" cy="14" r="3" fill="#f6eedb" />
        </svg>
        <h1 className="font-display text-4xl font-bold tracking-tight text-[#f6eedb] text-balance sm:text-[2.75rem]">
          FeatherdeckUK
        </h1>
        <p className="mt-1.5 text-sm font-medium text-[#b8d8dc]">
          British Bird Identification Cards
        </p>
      </div>

      {/* Category Playing Cards */}
      <div className="flex w-full flex-col gap-5">
        {/* Active: Birds in your garden (Top deck) */}
        <button
          type="button"
          onClick={onSelectGarden}
          data-start="true"
          data-testid="menu-garden"
          aria-label="Birds in your garden — Get to know your feathered friends."
          className="parchment-card group relative w-full -rotate-[2deg] rounded-2xl p-2.5 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
        >
          <div className="flex items-center gap-4 rounded-xl border border-[#b59f75]/80 p-3.5">
            <div className="relative h-[76px] w-[76px] shrink-0" aria-hidden="true">
              <div className="sprite-frame absolute top-0 left-0 h-14 w-14 -rotate-[8deg] rounded-md border border-[#9e8453] shadow-sm">
                <div
                  className="sprite-cell"
                  style={{
                    backgroundImage: `url(${gardenBodySheet})`,
                    backgroundPosition: getSpritePosition(blueTit.col, blueTit.row),
                  }}
                />
              </div>
              <div className="sprite-frame absolute right-0 bottom-0 h-14 w-14 rotate-[6deg] rounded-md border-2 border-[#f6eedb] shadow-md">
                <div
                  className="sprite-cell"
                  style={{
                    backgroundImage: `url(${gardenBodySheet})`,
                    backgroundPosition: getSpritePosition(robin.col, robin.row),
                  }}
                />
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="font-display text-xl font-bold leading-tight text-[#1e2420]">
                Birds in your garden
              </h2>
              <p className="mt-0.5 text-sm font-medium text-[#4b524b]">
                Get to know your feathered friends.
              </p>
            </div>

            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#12363e] text-[#f6eedb] transition-transform duration-200 group-hover:translate-x-0.5">
              <ChevronRight className="h-5 w-5" />
            </span>
          </div>
        </button>

        {/* Active: Corvids */}
        <button
          type="button"
          onClick={onSelectCorvids}
          aria-label="Corvids — Take a Corvid Test."
          className="parchment-card group relative w-full rotate-[2.5deg] rounded-2xl p-2.5 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
        >
          <div className="flex items-center gap-4 rounded-xl border border-[#b59f75]/80 p-3.5">
            <div className="relative h-[76px] w-[76px] shrink-0" aria-hidden="true">
              <div className="sprite-frame absolute top-0 left-0 h-14 w-14 -rotate-[8deg] rounded-md border border-[#9e8453] shadow-sm">
                <div
                  className="sprite-cell"
                  style={{
                    backgroundImage: `url(${bodySheet.src})`,
                    backgroundPosition: getSpritePosition(crowBird.col, crowBird.row),
                  }}
                />
              </div>
              <div className="sprite-frame absolute right-0 bottom-0 h-14 w-14 rotate-[6deg] rounded-md border-2 border-[#f6eedb] shadow-md">
                <div
                  className="sprite-cell"
                  style={{
                    backgroundImage: `url(${bodySheet.src})`,
                    backgroundPosition: getSpritePosition(heroBird.col, heroBird.row),
                  }}
                />
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="font-display text-2xl font-bold text-[#1e2420]">
                Corvids
              </h2>
              <p className="mt-0.5 text-sm font-medium text-[#4b524b]">
                Take a Corvid Test.
              </p>
            </div>

            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#12363e] text-[#f6eedb] transition-transform duration-200 group-hover:translate-x-0.5">
              <ChevronRight className="h-5 w-5" />
            </span>
          </div>
        </button>

        {/* Active: Raptors (Unlocked!) */}
        <button
          type="button"
          onClick={onSelectRaptors}
          data-testid="menu-raptors"
          aria-label="Raptors — Learn your birds of prey"
          className="parchment-card group relative w-full -rotate-[2.5deg] rounded-2xl p-2.5 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b]"
        >
          <div className="flex items-center gap-4 rounded-xl border border-[#b59f75]/80 p-3.5">
            <div className="relative h-[76px] w-[76px] shrink-0" aria-hidden="true">
              <div className="sprite-frame absolute top-0 left-0 h-14 w-14 -rotate-[8deg] rounded-md border border-[#9e8453] shadow-sm">
                <div
                  className="sprite-cell"
                  style={{
                    backgroundImage: `url(${raptorBodySheet.src})`,
                    backgroundPosition: getSpritePosition(kiteFamily.col, kiteFamily.row),
                  }}
                />
              </div>
              <div className="sprite-frame absolute right-0 bottom-0 h-14 w-14 rotate-[6deg] rounded-md border-2 border-[#f6eedb] shadow-md">
                <div
                  className="sprite-cell"
                  style={{
                    backgroundImage: `url(${raptorBodySheet.src})`,
                    backgroundPosition: getSpritePosition(owlFamily.col, owlFamily.row),
                  }}
                />
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="font-display text-2xl font-bold text-[#1e2420]">
                Raptors
              </h2>
              <p className="mt-0.5 text-sm font-medium text-[#4b524b]">
                Learn your birds of prey
              </p>
            </div>

            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#12363e] text-[#f6eedb] transition-transform duration-200 group-hover:translate-x-0.5">
              <ChevronRight className="h-5 w-5" />
            </span>
          </div>
        </button>

        {/* Utility Tool: Help me identify this bird (Distinct Woodland Green Theme) */}
        <button
          type="button"
          onClick={onSelectIdentifier}
          data-testid="menu-identifier"
          aria-label="Help me identify this bird — Describe what you saw & narrow it down"
          className="group relative mt-1 w-full rotate-[1.2deg] rounded-2xl border-2 border-[#6fae88] bg-gradient-to-br from-[#235d40] via-[#1d5037] to-[#163f2b] p-2.5 text-left shadow-[0_12px_28px_rgba(4,20,14,0.45)] transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7fd3a5]"
        >
          <div className="flex items-center gap-4 rounded-xl border border-[#84bf9a]/45 p-3.5">
            <span
              className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-xl border border-[#a5d6b6]/50 bg-[#f1f7f2] text-[#1d5037] shadow-inner"
              aria-hidden="true"
            >
              <Search className="h-7 w-7" strokeWidth={2.4} />
            </span>

            <div className="min-w-0 flex-1">
              <h2 className="font-display text-xl font-bold leading-tight text-[#f6faf7]">
                Help me identify this bird
              </h2>
              <p className="mt-0.5 text-sm font-medium text-[#cfe6d6]">
                Describe what you saw &amp; narrow it down
              </p>
            </div>

            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f1f7f2] text-[#1d5037] transition-transform duration-200 group-hover:translate-x-0.5">
              <ChevronRight className="h-5 w-5" />
            </span>
          </div>
        </button>
      </div>

      <p className="mt-8 text-center text-xs text-[#95bdc2]">
        Select a deck to begin
      </p>
    </section>
  );
};
