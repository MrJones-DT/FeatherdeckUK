import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { GARDEN_BIRD_BY_ID, GARDEN_BIRDS } from '../data/gardenBirds';
import {
  createGardenFeedGame,
  GARDEN_FEED_ROUNDS_COUNT,
  type GameSummary,
  type GardenFeedOption,
  type GardenFeedRound,
} from '../game/rules';
import { playCardFlip, playComplete, playCorrect, playWrong } from '../utils/sound';
import { IntroRulesModal } from './GameModals';
import { GardenCard } from './GardenCard';

interface GardenFeedGameProps {
  onComplete: (summary: GameSummary) => void;
  onExit: () => void;
}

export const GardenFeedGame: React.FC<GardenFeedGameProps> = ({
  onComplete,
  onExit,
}) => {
  const rounds = useMemo<GardenFeedRound[]>(
    () => createGardenFeedGame(GARDEN_BIRDS),
    [],
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [practiseIds, setPractiseIds] = useState<string[]>([]);
  const [strongIds, setStrongIds] = useState<string[]>([]);
  const [pickedOptionId, setPickedOptionId] = useState<string | null>(null);

  const currentRound = rounds[roundIdx];
  const targetBird = currentRound ? GARDEN_BIRD_BY_ID[currentRound.targetBirdId] : null;
  const answered = pickedOptionId !== null;
  const pickedOption = answered
    ? currentRound?.options.find((o) => o.id === pickedOptionId) ?? null
    : null;
  const wasCorrect = Boolean(pickedOption?.isCorrect);

  const handleSelect = (option: GardenFeedOption) => {
    if (!currentRound || !targetBird || answered) return;
    setPickedOptionId(option.id);

    if (option.isCorrect) {
      playCorrect();
      setScore((s) => s + 10);
      setStrongIds((prev) =>
        prev.includes(targetBird.id) ? prev : [...prev, targetBird.id],
      );
    } else {
      playWrong();
      setIncorrectCount((c) => c + 1);
      setPractiseIds((prev) =>
        prev.includes(targetBird.id) ? prev : [...prev, targetBird.id],
      );
    }
  };

  const handleNext = () => {
    if (!currentRound) return;
    if (roundIdx + 1 < rounds.length) {
      playCardFlip();
      setPickedOptionId(null);
      setRoundIdx((r) => r + 1);
    } else {
      playComplete();
      onComplete({
        gameTitle: 'Garden Birds · Feed me',
        score,
        maxScore: GARDEN_FEED_ROUNDS_COUNT * 10,
        incorrectCount,
        practiseBirdIds: practiseIds,
        strongBirdIds: strongIds,
        deck: 'garden',
      });
    }
  };

  if (!currentRound || !targetBird) return null;

  return (
    <section className="flex w-full flex-1 flex-col justify-between py-2">
      <div>
        <div className="flex items-center justify-between pr-14 text-xs font-medium text-[#b8d8dc]">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#c5e2e6] transition-colors hover:text-[#f6eedb]"
          >
            <ArrowLeft className="h-4 w-4" />
            Menu
          </button>
          <div className="flex items-center gap-3 tabular-nums">
            <span>
              Round {roundIdx + 1}/{GARDEN_FEED_ROUNDS_COUNT}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-[#f6eedb]" data-testid="hud-score">
              Score {score}
            </span>
          </div>
        </div>

        <div className="mt-1 text-center">
          <p className="text-xs font-medium text-[#9fd2d9]">
            Pick the best food card for…
          </p>
          <h1
            className="mt-0.5 font-display text-2xl font-bold leading-tight text-[#f6eedb]"
            data-testid="feed-target-bird"
          >
            {targetBird.name}
          </h1>
        </div>
      </div>

      {/* Top body card for the target bird */}
      <div className="my-2 flex w-full justify-center">
        <div
          key={`feed-body-${currentRound.roundNumber}`}
          className="animate-card-enter flex w-full justify-center"
        >
          <GardenCard
            birdId={targetBird.id}
            category="body"
            size="md"
            tilt={-3}
            headerText={targetBird.name}
            footerText="Feed me!"
            className="!max-w-[196px]"
          />
        </div>
      </div>

      {/* Two food cards side-by-side */}
      <div className="w-full">
        <p className="mb-1.5 text-center text-[11px] font-medium text-[#b2d4d9]">
          Look at the beak icon in the top-right corner of each plate
        </p>
        <div className="grid grid-cols-2 gap-3" data-testid="feed-options">
          {currentRound.options.map((opt, idx) => {
            const isPicked = opt.id === pickedOptionId;
            const showRight = answered && opt.isCorrect;
            const showWrong = answered && isPicked && !opt.isCorrect;
            const tilt: -3 | 3 = idx === 0 ? -3 : 3;

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelect(opt)}
                disabled={answered}
                data-correct={opt.isCorrect ? 'true' : 'false'}
                data-food-bird-id={opt.foodBirdId}
                className={`group relative rounded-[14px] text-left transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9a03b] ${
                  answered
                    ? showRight
                      ? 'scale-[1.02]'
                      : showWrong
                        ? 'opacity-90'
                        : 'opacity-50'
                    : 'hover:-translate-y-1 active:scale-[0.98]'
                }`}
              >
                <GardenCard
                  birdId={opt.foodBirdId}
                  category="food"
                  size="sm"
                  tilt={answered ? 0 : tilt}
                  headerText={`Plate ${idx === 0 ? 'A' : 'B'}`}
                  footerText={
                    answered
                      ? opt.isCorrect
                        ? 'Best match'
                        : GARDEN_BIRD_BY_ID[opt.foodBirdId]?.name ?? 'Wrong bird'
                      : 'Tap to feed'
                  }
                  className={
                    showRight
                      ? 'ring-3 ring-[#2b7a52]'
                      : showWrong
                        ? 'ring-3 ring-[#b53f34]'
                        : ''
                  }
                  statusOverlay={
                    showRight ? (
                      <span className="pointer-events-none absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#2b7a52] text-[#f6eedb] shadow-md">
                        <Check className="h-4 w-4" strokeWidth={3} />
                      </span>
                    ) : showWrong ? (
                      <span className="pointer-events-none absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#b53f34] text-[#f6eedb] shadow-md">
                        <X className="h-4 w-4" strokeWidth={3} />
                      </span>
                    ) : null
                  }
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback & next button */}
      <div className="mt-2.5 min-h-[108px] pb-2">
        {answered ? (
          <div className="animate-pop-in flex flex-col gap-2 rounded-2xl border border-[#2c5d66]/90 bg-[#0b2329]/90 px-3.5 py-2.5 text-[#f3ead6]">
            <div>
              <p
                className={`font-display text-sm font-bold ${
                  wasCorrect ? 'text-[#7fd3a5]' : 'text-[#ef9389]'
                }`}
                data-testid="feed-feedback"
              >
                {wasCorrect ? 'Yum! Spot on (+10 pts)' : 'Not quite! Check the beak:'}
              </p>
              <p className="mt-0.5 text-[12px] leading-snug text-[#e8efe9]">
                <span className="font-semibold text-[#d9a03b]">
                  {targetBird.food.beakShape}:
                </span>{' '}
                {targetBird.food.beakExplanation}
              </p>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#d9a03b] px-4 py-2 text-sm font-bold text-[#14201c] transition-colors hover:bg-[#e5ae49]"
            >
              {roundIdx + 1 === GARDEN_FEED_ROUNDS_COUNT ? 'See Results' : 'Next Bird'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <p className="pt-4 text-center text-xs text-[#9ac2c8]">
            Correct choice: +10 pts · {GARDEN_FEED_ROUNDS_COUNT} random birds
          </p>
        )}
      </div>
      <IntroRulesModal
        title="Feed me"
        rule="Tap the right food plate to feed the bird."
      />
    </section>
  );
};
