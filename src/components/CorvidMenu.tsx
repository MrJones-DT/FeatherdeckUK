import React from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  BookOpen,
  ChevronRight,
  Grid2x2,
  HelpCircle,
  Maximize2,
  ScanFace,
} from 'lucide-react';
import { CORVIDS, type CardCategory } from '../data/corvids';
import { BirdSpriteThumb } from './BirdCard';

export type GameMode = 'learn' | 'heads' | 'wingspan' | 'swipe' | 'odd' | 'fib';

interface CorvidMenuProps {
  learntIds: string[];
  onSelectGame: (mode: GameMode) => void;
  onMainMenu: () => void;
}

const GAME_ITEMS: Array<{
  mode: GameMode;
  roman: string;
  title: string;
  subtitle: string;
  tilt: string;
  birdIndex: number;
  category: CardCategory;
  icon: React.FC<{ className?: string }>;
}> = [
  {
    mode: 'learn',
    roman: '01',
    title: 'Learn the Birds',
    subtitle: 'Study every card, fact & myth',
    tilt: '-rotate-[1.8deg]',
    birdIndex: 7, // Chough
    category: 'body',
    icon: BookOpen,
  },
  {
    mode: 'heads',
    roman: '02',
    title: 'Heads, not tails',
    subtitle: '8 rounds · Name the head & beak',
    tilt: 'rotate-[2deg]',
    birdIndex: 1, // Rook
    category: 'head',
    icon: ScanFace,
  },
  {
    mode: 'wingspan',
    roman: '03',
    title: 'Wingspan',
    subtitle: '8 rounds · Match the span size',
    tilt: '-rotate-[2deg]',
    birdIndex: 6, // Hooded Crow
    category: 'wingspan',
    icon: Maximize2,
  },
  {
    mode: 'swipe',
    roman: '04',
    title: 'Swipe, Right?',
    subtitle: '5 rounds · Nope left, Yes right',
    tilt: 'rotate-[2.2deg]',
    birdIndex: 3, // Magpie
    category: 'body',
    icon: ArrowLeftRight,
  },
  {
    mode: 'odd',
    roman: '05',
    title: 'Odd one out',
    subtitle: '15 rounds · Spot the outsider',
    tilt: '-rotate-[2.2deg]',
    birdIndex: 2, // Jackdaw
    category: 'head',
    icon: Grid2x2,
  },
  {
    mode: 'fib',
    roman: '06',
    title: 'Find the fib',
    subtitle: '8 rounds · Two truths, one fib',
    tilt: 'rotate-[1.8deg]',
    birdIndex: 5, // Raven
    category: 'body',
    icon: HelpCircle,
  },
];

export const CorvidMenu: React.FC<CorvidMenuProps> = ({
  learntIds,
  onSelectGame,
  onMainMenu,
}) => {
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
          Corvids
        </h1>
        <p className="mt-1 text-sm text-[#b2d4d9] tabular-nums">
          Take a Corvid Test · {learntIds.length} of {CORVIDS.length} learnt
        </p>
      </div>

      <div className="flex flex-col gap-3 pb-4">
        {GAME_ITEMS.map((item) => {
          const Icon = item.icon;
          const previewBird = CORVIDS[item.birdIndex];
          const extra =
            item.mode === 'learn'
              ? `${learntIds.length}/${CORVIDS.length} learnt`
              : null;

          return (
            <button
              key={item.mode}
              type="button"
              onClick={() => onSelectGame(item.mode)}
              className={`parchment-card group w-full rounded-2xl p-2 text-left transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b] ${item.tilt}`}
            >
              <div className="flex items-center gap-3 rounded-xl border border-[#b59f75]/80 px-3 py-2.5">
                <BirdSpriteThumb
                  bird={previewBird}
                  category={item.category}
                  className="h-12 w-12"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[#6b5a3c]">
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="text-xs font-medium tabular-nums">
                      Game {item.roman}
                      {extra ? ` · ${extra}` : ''}
                    </span>
                  </div>
                  <h2 className="mt-0.5 font-display text-lg font-bold leading-tight text-[#1e2420]">
                    {item.title}
                  </h2>
                  <p className="text-xs font-medium text-[#4b524b]">
                    {item.subtitle}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-[#5a4e39] transition-transform duration-200 group-hover:translate-x-0.5" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
