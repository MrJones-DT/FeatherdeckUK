import React from 'react';
import { Award, Home, RotateCcw } from 'lucide-react';
import { BIRD_BY_ID } from '../data/corvids';
import { GARDEN_BIRD_BY_ID } from '../data/gardenBirds';
import { RAPTOR_BY_ID } from '../data/raptors';
import { RAPTOR_SPECIES_BY_ID } from '../data/raptorSpecies';
import type { GameSummary } from '../game/rules';
import { BirdSpriteThumb } from './BirdCard';
import { GardenSpriteThumb } from './GardenCard';
import { RaptorSpriteThumb } from './RaptorCard';
import { RaptorSpeciesThumb } from './RaptorSpeciesCard';

interface ResultsScreenProps {
  summary: GameSummary;
  onPlayAgain: () => void;
  onDeckMenu: () => void;
  onMainMenu: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  summary,
  onPlayAgain,
  onDeckMenu,
  onMainMenu,
}) => {
  const isRaptors = summary.deck === 'raptors' || summary.deck === 'raptor-species';
  const isRaptorSpecies = summary.deck === 'raptor-species';
  const isGarden = summary.deck === 'garden';

  const lookupItem = (id: string) => {
    if (isGarden) {
      const gb = GARDEN_BIRD_BY_ID[id];
      return gb
        ? { id: gb.id, name: gb.name, sub: gb.latinName, raptor: null, raptorSpecies: null, gardenBird: gb, bird: null }
        : null;
    }
    if (isRaptorSpecies) {
      const sp = RAPTOR_SPECIES_BY_ID[id];
      return sp
        ? { id: sp.id, name: sp.name, sub: sp.familyLabel, raptor: null, raptorSpecies: sp, gardenBird: null, bird: null }
        : null;
    }
    if (summary.deck === 'raptors') {
      const fam = RAPTOR_BY_ID[id];
      return fam
        ? { id: fam.id, name: fam.name, sub: fam.exampleSpecies, raptor: fam, raptorSpecies: null, gardenBird: null, bird: null }
        : null;
    }
    const bird = BIRD_BY_ID[id];
    return bird
      ? { id: bird.id, name: bird.name, sub: bird.latinName, raptor: null, raptorSpecies: null, gardenBird: null, bird }
      : null;
  };

  const uniquePractise = Array.from(new Set(summary.practiseBirdIds))
    .map(lookupItem)
    .filter((x): x is NonNullable<typeof x> => x !== null);
  const practiseSet = new Set(summary.practiseBirdIds);
  const uniqueStrong = Array.from(new Set(summary.strongBirdIds ?? []))
    .filter((id) => !practiseSet.has(id))
    .map(lookupItem)
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <section className="flex w-full flex-1 flex-col items-center justify-center py-6">
      <div className="parchment-card animate-pop-in w-full max-w-[360px] -rotate-[1deg] rounded-2xl p-3">
        <div className="flex flex-col items-center rounded-xl border border-[#b59f75]/80 px-5 py-6 text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#12363e] text-[#d9a03b]">
            <Award className="h-6 w-6" />
          </span>
          <p className="text-xs font-medium text-[#5a4e39]">
            {summary.gameTitle}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1e2420]">
            Round Complete
          </h1>

          <div className="mt-5 grid w-full grid-cols-2 divide-x divide-[#b59f75]/60 border-y border-[#b59f75]/60 py-3.5">
            <div>
              <p className="text-xs font-medium text-[#5a4e39]">Final score</p>
              <p
                className="mt-0.5 font-display text-3xl font-bold text-[#1e2420] tabular-nums"
                data-testid="final-score"
              >
                {summary.score}
              </p>
              <p className="text-xs text-[#6c5f47] tabular-nums">
                out of {summary.maxScore}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#5a4e39]">Incorrect</p>
              <p
                className={`mt-0.5 font-display text-3xl font-bold tabular-nums ${
                  summary.incorrectCount === 0 ? 'text-[#2b7a52]' : 'text-[#b53f34]'
                }`}
                data-testid="incorrect-count"
              >
                {summary.incorrectCount}
              </p>
              <p className="text-xs text-[#6c5f47]">
                {summary.incorrectCount === 1 ? 'answer' : 'answers'}
              </p>
            </div>
          </div>

          {uniqueStrong.length > 0 && (
            <div className="mt-4 w-full text-left">
              <h2 className="font-display text-sm font-bold text-[#2b7a52]">
                Strengths (first try)
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#3a423c]">
                {uniqueStrong.map((item) => item.name).join(' · ')}
              </p>
            </div>
          )}

          <div className="mt-4 w-full text-left">
            <h2 className="font-display text-sm font-bold text-[#1e2420]">
              {isRaptorSpecies
                ? 'Birds to practise more'
                : isRaptors
                  ? 'Families to practise more'
                  : 'Birds to practise more'}
            </h2>
            {uniquePractise.length === 0 ? (
              <p className="mt-1.5 text-sm text-[#2b7a52]">
                Spotless work—none to revise this time!
              </p>
            ) : (
              <ul className="mt-2 divide-y divide-[#b59f75]/45">
                {uniquePractise.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 py-2">
                    {item.gardenBird ? (
                      <GardenSpriteThumb bird={item.gardenBird} category="body" className="w-10 aspect-[8/9]" />
                    ) : item.raptorSpecies ? (
                      <RaptorSpeciesThumb species={item.raptorSpecies} category="perch" className="w-10 aspect-[8/9]" />
                    ) : item.raptor ? (
                      <RaptorSpriteThumb family={item.raptor} category="body" className="h-10 w-10" />
                    ) : (
                      item.bird && <BirdSpriteThumb bird={item.bird} category="body" className="h-10 w-10" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1e2420]">
                        {item.name}
                      </p>
                      <p className="truncate text-xs italic text-[#5a4e39]">
                        {item.sub}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-6 flex w-full flex-col gap-2.5">
            <button
              type="button"
              onClick={onPlayAgain}
              data-start="true"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#12363e] px-5 py-2.5 text-sm font-semibold text-[#f6eedb] transition-colors hover:bg-[#194852] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12363e]"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onDeckMenu}
                className="flex min-h-[44px] items-center justify-center rounded-xl border border-[#8e7a54] bg-[#f6eedb]/70 px-3 py-2 text-sm font-semibold text-[#1e2420] transition-colors hover:bg-[#f6eedb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12363e]"
              >
                {isGarden ? 'Garden Menu' : isRaptors ? 'Raptors Menu' : 'Corvid Menu'}
              </button>
              <button
                type="button"
                onClick={onMainMenu}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#8e7a54] bg-[#f6eedb]/70 px-3 py-2 text-sm font-semibold text-[#1e2420] transition-colors hover:bg-[#f6eedb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12363e]"
              >
                <Home className="h-4 w-4" />
                Main Menu
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
