import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, X } from 'lucide-react';
import { GARDEN_BIRD_BY_ID, GARDEN_BIRDS } from '../data/gardenBirds';
import {
  createGardenEggGame,
  GARDEN_EGG_ROUNDS_COUNT,
  getCardTilt,
  getMultiGuessPoints,
  type GameSummary,
  type GardenEggOption,
  type GardenEggRound,
} from '../game/rules';
import { playComplete, playCorrect, playWrong } from '../utils/sound';
import { IntroRulesModal, TimedModal } from './GameModals';
import { GardenCard } from './GardenCard';

interface GardenEggGameProps {
  onComplete: (summary: GameSummary) => void;
  onExit: () => void;
}

export const GardenEggGame: React.FC<GardenEggGameProps> = ({
  onComplete,
  onExit,
}) => {
  const [rounds] = useState<GardenEggRound[]>(() =>
    createGardenEggGame(GARDEN_BIRDS),
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [practiseIds, setPractiseIds] = useState<string[]>([]);
  const [strongIds, setStrongIds] = useState<string[]>([]);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [foundCorrect, setFoundCorrect] = useState(false);

  const [modal, setModal] = useState<{
    visible: boolean;
    title: string;
    subtitle?: string;
    tone: 'neutral' | 'success' | 'error';
  }>({ visible: false, title: '', tone: 'neutral' });

  const timerRef = useRef<number | null>(null);
  const currentRound = rounds[roundIdx];
  const targetBird = currentRound ? GARDEN_BIRD_BY_ID[currentRound.targetBirdId] : null;

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const handlePick = useCallback(
    (option: GardenEggOption) => {
      if (!currentRound || !targetBird || modal.visible || foundCorrect) return;
      if (eliminatedIds.includes(option.id)) return;

      if (!option.isCorrect) {
        playWrong();
        setEliminatedIds((prev) => [...prev, option.id]);
        setIncorrectCount((c) => c + 1);
        setPractiseIds((prev) =>
          prev.includes(currentRound.targetBirdId)
            ? prev
            : [...prev, currentRound.targetBirdId],
        );
        setModal({
          visible: true,
          title: 'Not that bird!',
          subtitle: `Not a ${option.label} egg — try again.`,
          tone: 'error',
        });
        clearTimer();
        timerRef.current = window.setTimeout(() => {
          setModal((m) => ({ ...m, visible: false }));
        }, 900);
        return;
      }

      const earned = getMultiGuessPoints(eliminatedIds.length);
      const nextScore = score + earned;
      setScore(nextScore);
      setFoundCorrect(true);
      const nextStrong =
        eliminatedIds.length === 0 && !strongIds.includes(currentRound.targetBirdId)
          ? [...strongIds, currentRound.targetBirdId]
          : strongIds;
      setStrongIds(nextStrong);
      playCorrect();
      setModal({
        visible: true,
        title: `Yes — ${targetBird.name}!`,
        subtitle: `+${earned} pts · ${targetBird.egg.sizeMm} · ${targetBird.egg.clutch}`,
        tone: 'success',
      });
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        setModal((m) => ({ ...m, visible: false }));
        setEliminatedIds([]);
        setFoundCorrect(false);
        if (roundIdx + 1 < rounds.length) {
          setRoundIdx((r) => r + 1);
        } else {
          playComplete();
          onComplete({
            gameTitle: 'Garden Birds · Guess the Egg',
            score: nextScore,
            maxScore: GARDEN_EGG_ROUNDS_COUNT * 10,
            incorrectCount,
            practiseBirdIds: practiseIds,
            strongBirdIds: nextStrong,
            deck: 'garden',
          });
        }
      }, 1350);
    },
    [
      currentRound,
      eliminatedIds,
      foundCorrect,
      incorrectCount,
      modal.visible,
      onComplete,
      practiseIds,
      roundIdx,
      rounds.length,
      score,
      strongIds,
      targetBird,
    ],
  );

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
              Round {roundIdx + 1}/{GARDEN_EGG_ROUNDS_COUNT}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-[#f6eedb]" data-testid="hud-score">
              Score {score}
            </span>
          </div>
        </div>

        <div className="mt-1.5 text-center">
          <p className="text-xs font-medium text-[#9fd2d9]">
            Compared to a Medium Chicken Egg (58 mm)
          </p>
          <h1 className="mt-0.5 font-display text-2xl font-bold text-[#f6eedb]">
            Whose egg is this?
          </h1>
        </div>
      </div>

      {/* Single Egg Card with top-left printed bird name cleanly masked until solved */}
      <div className="my-auto flex flex-col items-center py-3">
        <GardenCard
          birdId={targetBird.id}
          category="egg"
          size="lg"
          tilt={getCardTilt(roundIdx)}
          hideEggLabel={!foundCorrect}
          headerText="Egg Quiz"
          footerText={foundCorrect ? targetBird.name : 'Mystery Egg'}
        />
        {foundCorrect && (
          <p className="mt-2 text-center text-xs font-medium text-[#c8e8d4]">
            {targetBird.egg.season} · {targetBird.egg.incubation} incubation
          </p>
        )}
      </div>

      {/* 3 Possible Bird Answers */}
      <div className="flex flex-col gap-2.5 pb-3" data-testid="garden-egg-options">
        {currentRound.options.map((opt) => {
          const isEliminated = eliminatedIds.includes(opt.id);
          const isRevealedCorrect = foundCorrect && opt.isCorrect;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handlePick(opt)}
              disabled={isEliminated || foundCorrect || modal.visible}
              data-correct={opt.isCorrect ? 'true' : 'false'}
              className={`flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 font-display text-base font-bold transition-all ${
                isRevealedCorrect
                  ? 'border-[#4ea377] bg-[#1e5c3d] text-[#f6eedb]'
                  : isEliminated
                    ? 'border-[#6d3833] bg-[#2a1d1c]/70 text-[#a88d8a] line-through opacity-65'
                    : 'border-[#c4b18a] bg-[#f4ead3] text-[#1e2420] shadow-sm hover:-translate-y-0.5 hover:bg-[#fbf5e6]'
              }`}
            >
              {isEliminated && <X className="h-4 w-4 shrink-0 text-[#d4695f]" />}
              {isRevealedCorrect && <Check className="h-4 w-4 shrink-0 text-[#9ae2bc]" />}
              <span>{opt.label}</span>
            </button>
          );
        })}
        <p className="text-center text-[11px] text-[#95bdc2]">
          1st try: 10 pts · 2nd try: 5 pts · 3rd try: 2 pts
        </p>
      </div>

      <TimedModal
        visible={modal.visible}
        title={modal.title}
        subtitle={modal.subtitle}
        tone={modal.tone}
      />
      <IntroRulesModal
        title="Guess the Egg"
        rule="Tap the bird that laid this egg."
      />
    </section>
  );
};
