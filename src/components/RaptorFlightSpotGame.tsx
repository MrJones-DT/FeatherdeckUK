import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Sparkles, X } from 'lucide-react';
import { RAPTOR_BY_ID, RAPTOR_FAMILIES } from '../data/raptors';
import {
  RAPTOR_SPECIES,
  RAPTOR_SPECIES_BY_ID,
} from '../data/raptorSpecies';
import {
  createRaptorFlightSpotGame,
  FLIGHT_SPOT_ROUNDS_COUNT,
  getCardTilt,
  getFlightSpotPoints,
  type GameSummary,
  type RaptorFlightSpotRound,
} from '../game/rules';
import { playCardFlip, playComplete, playCorrect, playWrong } from '../utils/sound';
import { IntroRulesModal, TimedModal } from './GameModals';
import { RaptorFlightSilhouette } from './RaptorFlightSilhouette';
import { RaptorSpeciesCard } from './RaptorSpeciesCard';

interface RaptorFlightSpotGameProps {
  onComplete: (summary: GameSummary) => void;
  onExit: () => void;
}

const SINGULAR_FAMILY_LABEL: Record<string, string> = {
  'true-hawks': 'True Hawk',
  falcons: 'Falcon',
  buzzards: 'Buzzard',
  eagles: 'Eagle',
  kites: 'Kite',
  harriers: 'Harrier',
  osprey: 'Osprey',
  owls: 'Owl',
};

export const RaptorFlightSpotGame: React.FC<RaptorFlightSpotGameProps> = ({
  onComplete,
  onExit,
}) => {
  const [rounds] = useState<RaptorFlightSpotRound[]>(() =>
    createRaptorFlightSpotGame(RAPTOR_SPECIES, RAPTOR_FAMILIES),
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [stage, setStage] = useState<'family' | 'species'>('family');
  const [showingColour, setShowingColour] = useState(false);
  const [usedClue, setUsedClue] = useState(false);

  const [score, setScore] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [practiseSpeciesIds, setPractiseSpeciesIds] = useState<string[]>([]);
  const [strongSpeciesIds, setStrongSpeciesIds] = useState<string[]>([]);

  const [eliminatedFamilyIds, setEliminatedFamilyIds] = useState<string[]>([]);
  const [eliminatedSpeciesIds, setEliminatedSpeciesIds] = useState<string[]>([]);
  const [roundComplete, setRoundComplete] = useState(false);
  const [roundHadMistake, setRoundHadMistake] = useState(false);

  const [modal, setModal] = useState<{
    visible: boolean;
    title: string;
    subtitle?: string;
    tone: 'neutral' | 'success' | 'error';
  }>({ visible: false, title: '', tone: 'neutral' });

  const timerRef = useRef<number | null>(null);
  const currentRound = rounds[roundIdx];
  const targetSpecies = currentRound
    ? RAPTOR_SPECIES_BY_ID[currentRound.targetSpeciesId]
    : null;
  const targetFamily = currentRound
    ? RAPTOR_BY_ID[currentRound.targetFamilyId]
    : null;

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const handleToggleClueCard = useCallback(() => {
    if (roundComplete || modal.visible) return;
    playCardFlip();
    if (stage === 'family' && !usedClue) {
      setUsedClue(true);
      setShowingColour(true);
    } else {
      setShowingColour((prev) => !prev);
    }
  }, [modal.visible, roundComplete, stage, usedClue]);

  const finishRound = useCallback(
    (finalScore: number, hadMistake: boolean, finalIncorrect: number, finalPractise: string[]) => {
      if (!currentRound || !targetSpecies || !targetFamily) return;
      setRoundComplete(true);
      setShowingColour(true);

      const nextStrong =
        !hadMistake && !usedClue && !finalPractise.includes(currentRound.targetSpeciesId)
          ? [...strongSpeciesIds, currentRound.targetSpeciesId]
          : strongSpeciesIds;
      setStrongSpeciesIds(nextStrong);

      clearTimer();
      timerRef.current = window.setTimeout(() => {
        setModal((m) => ({ ...m, visible: false }));
        if (roundIdx + 1 < rounds.length) {
          setRoundIdx((r) => r + 1);
          setStage('family');
          setShowingColour(false);
          setUsedClue(false);
          setEliminatedFamilyIds([]);
          setEliminatedSpeciesIds([]);
          setRoundComplete(false);
          setRoundHadMistake(false);
        } else {
          playComplete();
          onComplete({
            gameTitle: 'Spot Raptors in Flight',
            score: finalScore,
            maxScore: FLIGHT_SPOT_ROUNDS_COUNT * 10,
            incorrectCount: finalIncorrect,
            practiseBirdIds: finalPractise,
            strongBirdIds: nextStrong,
            deck: 'raptor-species',
          });
        }
      }, 1300);
    },
    [
      currentRound,
      onComplete,
      roundIdx,
      rounds.length,
      strongSpeciesIds,
      targetFamily,
      targetSpecies,
      usedClue,
    ],
  );

  const handlePickFamily = (familyId: string) => {
    if (!currentRound || !targetFamily || !targetSpecies || modal.visible || roundComplete) return;
    if (eliminatedFamilyIds.includes(familyId)) return;

    const option = currentRound.familyOptions.find((o) => o.id === familyId);
    if (!option) return;

    if (!option.isCorrect) {
      playWrong();
      setEliminatedFamilyIds((prev) => [...prev, familyId]);
      setIncorrectCount((c) => c + 1);
      setRoundHadMistake(true);
      setPractiseSpeciesIds((prev) =>
        prev.includes(currentRound.targetSpeciesId)
          ? prev
          : [...prev, currentRound.targetSpeciesId],
      );
      setModal({
        visible: true,
        title: 'Whoops!',
        subtitle: `Not ${option.label} — try again.`,
        tone: 'error',
      });
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        setModal((m) => ({ ...m, visible: false }));
      }, 950);
      return;
    }

    const pts = getFlightSpotPoints(
      eliminatedFamilyIds.length,
      currentRound.requiresSpeciesStep ? 'split' : 'single',
      usedClue,
    );
    const nextScore = score + pts;
    setScore(nextScore);
    playCorrect();

    if (!currentRound.requiresSpeciesStep) {
      setModal({
        visible: true,
        title: 'Spot on!',
        subtitle: `+${pts} pts · ${targetSpecies.name} (${targetFamily.name})`,
        tone: 'success',
      });
      finishRound(nextScore, roundHadMistake, incorrectCount, practiseSpeciesIds);
    } else {
      setModal({
        visible: true,
        title: `Yes — ${targetFamily.name}!`,
        subtitle: `+${pts} pts · Now pick the exact bird`,
        tone: 'success',
      });
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        setModal((m) => ({ ...m, visible: false }));
        setShowingColour(true);
        setStage('species');
      }, 900);
    }
  };

  const handlePickSpecies = (speciesId: string) => {
    if (!currentRound || !targetFamily || !targetSpecies || modal.visible || roundComplete) return;
    if (eliminatedSpeciesIds.includes(speciesId)) return;

    const option = currentRound.speciesOptions.find((o) => o.id === speciesId);
    if (!option) return;

    if (!option.isCorrect) {
      playWrong();
      setEliminatedSpeciesIds((prev) => [...prev, speciesId]);
      const nextIncorrect = incorrectCount + 1;
      setIncorrectCount(nextIncorrect);
      setRoundHadMistake(true);
      const nextPractise = practiseSpeciesIds.includes(currentRound.targetSpeciesId)
        ? practiseSpeciesIds
        : [...practiseSpeciesIds, currentRound.targetSpeciesId];
      setPractiseSpeciesIds(nextPractise);
      setModal({
        visible: true,
        title: 'Not quite!',
        subtitle: `Try another ${SINGULAR_FAMILY_LABEL[targetFamily.id] ?? targetFamily.name}.`,
        tone: 'error',
      });
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        setModal((m) => ({ ...m, visible: false }));
      }, 950);
      return;
    }

    const pts = getFlightSpotPoints(eliminatedSpeciesIds.length, 'split', usedClue);
    const nextScore = score + pts;
    setScore(nextScore);
    playCorrect();
    setModal({
      visible: true,
      title: 'Well done!',
      subtitle: `+${pts} pts · ${targetSpecies.name}`,
      tone: 'success',
    });
    finishRound(nextScore, roundHadMistake, incorrectCount, practiseSpeciesIds);
  };

  if (!currentRound || !targetSpecies || !targetFamily) return null;

  const baseTilt = getCardTilt(roundIdx);
  const singularName = SINGULAR_FAMILY_LABEL[targetFamily.id] ?? targetFamily.name;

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
              Round {roundIdx + 1}/{FLIGHT_SPOT_ROUNDS_COUNT}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-[#f6eedb]" data-testid="hud-score">
              Score {score}
            </span>
          </div>
        </div>

        <div className="mt-2 text-center">
          <p className="text-xs font-medium text-[#9fd2d9]">
            {stage === 'family' ? 'Step 1 of 2' : 'Step 2 of 2'}
          </p>
          <h1
            className="mt-0.5 font-display text-2xl font-bold leading-tight text-[#f6eedb]"
            data-testid="flight-spot-prompt"
          >
            {stage === 'family'
              ? 'Which raptor family is this?'
              : `Which ${singularName} is it?`}
          </h1>
        </div>
      </div>

      {/* Stacked 2-card deck: Silhouette on top, Coloured Flight Card peeking behind */}
      <div className="my-2 flex flex-col items-center">
        <button
          type="button"
          onClick={handleToggleClueCard}
          disabled={roundComplete}
          data-testid="flight-clue-deck"
          data-showing-colour={showingColour ? 'true' : 'false'}
          data-clue-used={usedClue ? 'true' : 'false'}
          aria-label={
            stage === 'species'
              ? showingColour
                ? 'Showing coloured flight photo. Tap to peek at the silhouette.'
                : 'Showing silhouette. Tap to return to the coloured flight photo.'
              : showingColour
                ? 'Showing coloured flight clue. Tap to switch back to silhouette.'
                : 'Tap card to bring coloured flight clue to the top (reduces score).'
          }
          className="relative flex h-[288px] w-[224px] cursor-pointer items-center justify-center rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9a03b] disabled:cursor-default"
        >
          {/* Back card: Coloured flight card */}
          <div
            className="absolute inset-0 flex items-center justify-center transition-all duration-300 ease-out"
            style={{
              zIndex: showingColour ? 2 : 1,
              transform: showingColour
                ? `translate3d(0px, 0px, 0) rotate(${baseTilt * 0.6}deg) scale(1)`
                : `translate3d(18px, 6px, 0) rotate(5deg) scale(0.95)`,
              filter: showingColour ? 'none' : 'brightness(0.92)',
            }}
          >
            <RaptorSpeciesCard
              speciesId={targetSpecies.id}
              category="flight"
              size="md"
              tilt={0}
              headerText={stage === 'species' || roundComplete ? targetFamily.name : 'Colour Clue'}
              footerText={roundComplete ? targetSpecies.name : 'In Flight'}
            />
          </div>

          {/* Front card: Black flight silhouette */}
          <div
            className="absolute inset-0 flex items-center justify-center transition-all duration-300 ease-out"
            style={{
              zIndex: showingColour ? 1 : 2,
              transform: showingColour
                ? `translate3d(-18px, 6px, 0) rotate(-5deg) scale(0.95)`
                : `translate3d(0px, 0px, 0) rotate(${baseTilt * 0.6}deg) scale(1)`,
              filter: showingColour ? 'brightness(0.92)' : 'none',
            }}
          >
            <div
              className="parchment-card relative aspect-[5/6.6] w-full max-w-[218px] select-none overflow-hidden rounded-[16px] p-2.5"
              data-testid="flight-silhouette-card"
            >
              <div className="relative flex h-full w-full flex-col justify-between rounded-[11px] border border-[#b59f75]/75 p-2.5">
                <div className="flex items-baseline justify-between gap-1 leading-none text-[#3d3424]">
                  <span className="font-display text-base font-bold tracking-tight">✦</span>
                  <span className="font-display text-sm font-bold text-[#1e2420]">
                    Silhouette
                  </span>
                  <span className="font-display text-xs font-bold opacity-60" aria-hidden="true">
                    ✦
                  </span>
                </div>

                <div className="my-auto w-full overflow-hidden rounded-md border border-[#a9936a]/70 shadow-inner">
                  <RaptorFlightSilhouette species={targetSpecies} />
                </div>

                <div className="flex items-baseline justify-between gap-1 leading-none text-[#3d3424]">
                  <span className="font-display text-xs font-bold opacity-60" aria-hidden="true">
                    ✦
                  </span>
                  <span className="truncate font-display text-sm font-semibold text-[#1e2420]">
                    {roundComplete ? targetSpecies.name : 'In Flight'}
                  </span>
                  <span className="font-display text-xs font-bold opacity-60" aria-hidden="true">
                    ✦
                  </span>
                </div>
              </div>
            </div>
          </div>
        </button>

        <p
          className={`mt-5 flex items-center gap-1.5 text-center text-xs font-medium ${
            usedClue ? 'text-[#f2c66d]' : stage === 'species' ? 'text-[#9ae2bc]' : 'text-[#c4e0e4]'
          }`}
          data-testid="flight-clue-status"
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          {stage === 'species'
            ? showingColour
              ? usedClue
                ? 'Colour clue used (score reduced) · Tap to view silhouette'
                : 'Colour photo revealed · Tap to view silhouette'
              : usedClue
                ? 'Colour clue used · Tap to show colours again'
                : 'Silhouette shown · Tap to show colour photo'
            : usedClue
              ? showingColour
                ? 'Colour clue shown (score reduced) · Tap to view silhouette'
                : 'Colour clue used · Tap to show colours again'
              : 'Tap card for colour clue (reduces score)'}
        </p>
      </div>

      {/* Stage 1: 4 Family Options | Stage 2: All Species in Family */}
      <div className="pb-2">
        {stage === 'family' ? (
          <div
            className="grid grid-cols-2 gap-2.5"
            data-testid="flight-family-options"
          >
            {currentRound.familyOptions.map((opt) => {
              const isEliminated = eliminatedFamilyIds.includes(opt.id);
              const isCorrectRevealed = roundComplete && opt.isCorrect;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handlePickFamily(opt.id)}
                  disabled={isEliminated || roundComplete || modal.visible}
                  data-correct={opt.isCorrect ? 'true' : 'false'}
                  className={`flex min-h-[54px] items-center justify-center gap-2 rounded-xl border-2 px-3 py-2.5 text-center font-display text-base font-bold transition-all ${
                    isCorrectRevealed
                      ? 'border-[#4ea377] bg-[#1e5c3d] text-[#f6eedb]'
                      : isEliminated
                        ? 'border-[#6d3833] bg-[#2a1d1c]/70 text-[#a88d8a] line-through opacity-65'
                        : 'border-[#c4b18a] bg-[#f4ead3] text-[#1e2420] shadow-sm hover:-translate-y-0.5 hover:bg-[#fbf5e6] active:scale-[0.98]'
                  }`}
                >
                  {isEliminated && <X className="h-4 w-4 shrink-0 text-[#d4695f]" />}
                  {isCorrectRevealed && <Check className="h-4 w-4 shrink-0 text-[#9ae2bc]" />}
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div
            className={`grid gap-2.5 ${
              currentRound.speciesOptions.length === 3 ? 'grid-cols-1' : 'grid-cols-2'
            }`}
            data-testid="flight-species-options"
          >
            {currentRound.speciesOptions.map((opt) => {
              const isEliminated = eliminatedSpeciesIds.includes(opt.id);
              const isCorrectRevealed = roundComplete && opt.isCorrect;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handlePickSpecies(opt.id)}
                  disabled={isEliminated || roundComplete || modal.visible}
                  data-correct={opt.isCorrect ? 'true' : 'false'}
                  className={`flex min-h-[50px] items-center justify-center gap-2 rounded-xl border-2 px-3 py-2 text-center font-display text-base font-bold transition-all ${
                    isCorrectRevealed
                      ? 'border-[#4ea377] bg-[#1e5c3d] text-[#f6eedb]'
                      : isEliminated
                        ? 'border-[#6d3833] bg-[#2a1d1c]/70 text-[#a88d8a] line-through opacity-65'
                        : 'border-[#d9a03b] bg-[#f8efd9] text-[#1e2420] shadow-sm hover:-translate-y-0.5 hover:bg-[#fffaf0] active:scale-[0.98]'
                  }`}
                >
                  {isEliminated && <X className="h-4 w-4 shrink-0 text-[#d4695f]" />}
                  {isCorrectRevealed && <Check className="h-4 w-4 shrink-0 text-[#9ae2bc]" />}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <p className="mt-2.5 text-center text-[11px] text-[#95bdc2]">
          Up to 10 pts per bird · Colour clue halves available points
        </p>
      </div>

      <TimedModal
        visible={modal.visible}
        title={modal.title}
        subtitle={modal.subtitle}
        tone={modal.tone}
      />
      <IntroRulesModal
        title="Spot Raptors in Flight"
        rule="Pick the family, then the bird. Tap the card for a colour clue."
      />
    </section>
  );
};
