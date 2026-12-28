import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { BIRD_BY_ID } from '../data/corvids';
import { GARDEN_BIRD_BY_ID } from '../data/gardenBirds';
import {
  getGoogleImagesUrl,
  IDENTIFIER_BIRDS,
  type BirdColor,
  type BirdHabitat,
  type BirdSize,
  type IdentifierBird,
} from '../data/identifierBirds';
import { RAPTOR_SPECIES_BY_ID } from '../data/raptorSpecies';
import {
  COLOR_LABELS,
  EMPTY_FILTERS,
  FEATURE_LABELS,
  getFollowUpQuestions,
  HABITAT_LABELS,
  identifyBirds,
  SIZE_LABELS,
  type FollowUpOption,
  type IdentifierFilters,
} from '../game/birdIdentifier';
import { BirdCard, BirdSpriteThumb } from './BirdCard';
import { GardenCard, GardenSpriteThumb } from './GardenCard';
import { RaptorSpeciesCard, RaptorSpeciesThumb } from './RaptorSpeciesCard';

interface BirdIdentifierPageProps {
  onMainMenu: () => void;
  onOpenGardenLearn: (birdId: string) => void;
  onOpenRaptorLearn: (familyId: string) => void;
  onOpenCorvidLearn: () => void;
}

const EXAMPLE_QUERIES = [
  'large white bird on a river with an orange beak',
  'small brown bird climbing down a tree trunk',
  'bright green head on a duck',
  'hovering hawk over fields',
];

const QUICK_SIZES: BirdSize[] = ['tiny', 'small', 'medium', 'large', 'huge'];

export const BirdIdentifierPage: React.FC<BirdIdentifierPageProps> = ({
  onMainMenu,
  onOpenGardenLearn,
  onOpenRaptorLearn,
  onOpenCorvidLearn,
}) => {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<IdentifierFilters>(EMPTY_FILTERS);
  const [selectedBird, setSelectedBird] = useState<IdentifierBird | null>(null);

  const result = useMemo(
    () => identifyBirds(query, filters, IDENTIFIER_BIRDS),
    [query, filters],
  );

  const hasAnyInput =
    query.trim().length > 0 ||
    filters.size !== null ||
    filters.habitats.length > 0 ||
    filters.colors.length > 0 ||
    filters.features.length > 0;

  const candidatePool = useMemo(() => {
    if (!result.hasSignals || result.isFallback) return IDENTIFIER_BIRDS;
    return result.matches.map((m) => m.bird);
  }, [result]);

  const followUps = useMemo(
    () => getFollowUpQuestions(candidatePool, filters, 3),
    [candidatePool, filters],
  );

  const handleToggleOption = (opt: FollowUpOption) => {
    setFilters((prev) => {
      if (opt.dimension === 'size') {
        const val = opt.value as BirdSize;
        return { ...prev, size: prev.size === val ? null : val };
      }
      if (opt.dimension === 'habitat') {
        const val = opt.value as BirdHabitat;
        const exists = prev.habitats.includes(val);
        return {
          ...prev,
          habitats: exists
            ? prev.habitats.filter((h) => h !== val)
            : [...prev.habitats, val],
        };
      }
      if (opt.dimension === 'color') {
        const val = opt.value as BirdColor;
        const exists = prev.colors.includes(val);
        return {
          ...prev,
          colors: exists
            ? prev.colors.filter((c) => c !== val)
            : [...prev.colors, val],
        };
      }
      const val = opt.value;
      const exists = prev.features.includes(val);
      return {
        ...prev,
        features: exists
          ? prev.features.filter((f) => f !== val)
          : [...prev.features, val],
      };
    });
  };

  const handleClear = () => {
    setQuery('');
    setFilters(EMPTY_FILTERS);
    setSelectedBird(null);
  };

  const activeFilterChips: Array<{ key: string; label: string; onRemove: () => void }> = [];
  if (filters.size) {
    activeFilterChips.push({
      key: `size-${filters.size}`,
      label: SIZE_LABELS[filters.size].split(' (')[0],
      onRemove: () => setFilters((p) => ({ ...p, size: null })),
    });
  }
  for (const h of filters.habitats) {
    activeFilterChips.push({
      key: `hab-${h}`,
      label: HABITAT_LABELS[h].split('/')[0].trim(),
      onRemove: () =>
        setFilters((p) => ({ ...p, habitats: p.habitats.filter((x) => x !== h) })),
    });
  }
  for (const c of filters.colors) {
    activeFilterChips.push({
      key: `col-${c}`,
      label: COLOR_LABELS[c].split('/')[0].trim(),
      onRemove: () =>
        setFilters((p) => ({ ...p, colors: p.colors.filter((x) => x !== c) })),
    });
  }
  for (const f of filters.features) {
    activeFilterChips.push({
      key: `feat-${f}`,
      label: FEATURE_LABELS[f] ?? f,
      onRemove: () =>
        setFilters((p) => ({ ...p, features: p.features.filter((x) => x !== f) })),
    });
  }

  return (
    <section className="flex w-full flex-1 flex-col py-2 pb-8" data-testid="identifier-page">
      {/* Top Bar */}
      <div className="mb-3 flex items-center justify-between gap-2 pr-14">
        <button
          type="button"
          onClick={onMainMenu}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#c5e2e6] transition-colors hover:text-[#f6eedb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7fd3a5]"
        >
          <ArrowLeft className="h-4 w-4" />
          Main Menu
        </button>

        {hasAnyInput && (
          <button
            type="button"
            onClick={handleClear}
            data-testid="identifier-clear"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#4ea377]/65 bg-[#1b4a34] px-3 py-1.5 text-xs font-semibold text-[#eaf5ee] transition-colors hover:bg-[#235c41]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Start Over
          </button>
        )}
      </div>

      {/* Heading */}
      <div className="mb-4">
        <h1 className="font-display text-[1.85rem] font-bold leading-tight text-[#f6eedb]">
          Help me identify this bird
        </h1>
        <p className="mt-1 text-sm text-[#b9dce0]">
          Describe what you saw in plain English, then tap quick clues to narrow it down.
        </p>
      </div>

      {/* Step 1: White paper grid description card */}
      <div
        className="rounded-2xl border-2 border-[#3c7857] bg-[#fcfaf4] p-4 text-[#1d2b22] shadow-lg"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(60,120,87,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(60,120,87,0.08) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      >
        <label
          htmlFor="bird-desc-input"
          className="flex items-center gap-2 font-display text-base font-bold text-[#193b2a]"
        >
          <Search className="h-4 w-4 shrink-0 text-[#2b7a52]" />
          What did it look like?
        </label>

        <div className="relative mt-2">
          <textarea
            id="bird-desc-input"
            data-testid="identifier-input"
            rows={2}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. large white bird on a river with an orange beak..."
            className="w-full resize-none rounded-xl border border-[#9db8a6] bg-white px-3.5 py-2.5 pr-9 text-sm font-medium text-[#1b241f] placeholder:text-[#6f8075] focus:border-[#2b7a52] focus:outline-2 focus:outline-[#2b7a52]/25"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear description"
              className="absolute top-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#e3ece6] text-[#284534] hover:bg-[#cddfd4]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Example prompt chips */}
        {!hasAnyInput && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {EXAMPLE_QUERIES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setQuery(ex)}
                className="rounded-lg border border-[#b7cebf] bg-[#eef5f0] px-2.5 py-1.5 text-left text-[11.5px] font-medium text-[#214732] transition-colors hover:border-[#2b7a52] hover:bg-[#dfeee4]"
              >
                “{ex}”
              </button>
            ))}
          </div>
        )}

        {/* Active filter chips */}
        {activeFilterChips.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5" data-testid="identifier-active-filters">
            {activeFilterChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onRemove}
                className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-[#225d3f] px-2.5 py-1 text-xs font-semibold text-[#f5faf6] transition-colors hover:bg-[#1b4a32]"
              >
                {chip.label}
                <X className="h-3 w-3 opacity-85" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Step 2: Live Ranked Results (immediately visible above the fold once user types/taps) */}
      {result.hasSignals && (
        <div className="mt-4" data-testid="identifier-results">
          <div className="mb-2 flex items-baseline justify-between px-1">
            <h2 className="font-display text-lg font-bold text-[#f6eedb]">
              {result.isFallback ? 'Closest suggestions' : 'Best matches'}
            </h2>
            <span className="text-xs font-medium text-[#b2d4d9] tabular-nums">
              {result.isFallback
                ? 'Try tapping a clue below'
                : `${result.matches.length} shown`}
            </span>
          </div>

          {result.isFallback && (
            <div className="mb-3 rounded-xl border border-[#d9a03b]/60 bg-[#302712]/80 px-3.5 py-2.5 text-xs font-medium text-[#f5e6c4]">
              No exact match for that wording — check for spelling or tap a{' '}
              <strong className="text-[#ffd27d]">size</strong>,{' '}
              <strong className="text-[#ffd27d]">place</strong>, or{' '}
              <strong className="text-[#ffd27d]">colour</strong> clue below to narrow down!
            </div>
          )}

          <ul className="flex flex-col gap-3">
            {result.matches.slice(0, 3).map((match, idx) => {
              const { bird } = match;
              const isTop = idx === 0 && !result.isFallback;
              return (
                <li key={bird.id}>
                  <article
                    data-testid={`identifier-match-${bird.id}`}
                    className={`rounded-2xl border-2 bg-[#fcfaf4] p-3 text-[#1d2b22] shadow-md transition-transform ${
                      isTop
                        ? 'border-[#2b7a52] ring-2 ring-[#7fd3a5]/45'
                        : 'border-[#c5d4ca]'
                    }`}
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(60,120,87,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(60,120,87,0.05) 1px, transparent 1px)',
                      backgroundSize: '18px 18px',
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <IdentifierThumb bird={bird} />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-lg font-bold leading-tight text-[#17281e]">
                            {bird.name}
                          </h3>
                          {!result.isFallback && (
                            <span className="shrink-0 rounded-md bg-[#e4f0e8] px-2 py-0.5 text-[11px] font-bold text-[#1f5c3d] tabular-nums">
                              {match.confidence}% match
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-xs leading-snug text-[#39483e]">
                          {bird.summary}
                        </p>

                        <p className="mt-1.5 text-[11.5px] font-semibold text-[#236341]">
                          Why it matches:{' '}
                          <span className="font-medium text-[#3b5745]">
                            {match.matchedReasons.join(', ')}
                          </span>
                        </p>

                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {bird.inApp ? (
                            <button
                              type="button"
                              onClick={() => setSelectedBird(bird)}
                              data-testid={`view-card-${bird.id}`}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#225d3f] px-3.5 py-1.5 text-xs font-bold text-[#f6faf7] shadow-xs transition-colors hover:bg-[#1a4931]"
                            >
                              View Bird Card
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <a
                              href={getGoogleImagesUrl(bird.name)}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-testid={`google-images-${bird.id}`}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#2f6069] bg-[#12363e] px-3.5 py-1.5 text-xs font-bold text-[#f6eedb] shadow-xs transition-colors hover:bg-[#1a4b56]"
                            >
                              View on Google Images
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Smart Follow-Up Questions */}
      {followUps.length > 0 && (
        <div
          className="mt-3.5 rounded-2xl border border-[#4f8465]/60 bg-[#fcfaf4] p-3.5 text-[#1d2b22] shadow-md"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(60,120,87,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(60,120,87,0.06) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
          data-testid="identifier-followups"
        >
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#266343]">
            <Sparkles className="h-3.5 w-3.5" />
            {result.hasSignals ? 'Narrow it down further' : 'Or pick a quick clue'}
          </div>

          <div className="space-y-3">
            {followUps.map((q) => (
              <div key={q.dimension}>
                <p className="mb-1.5 text-xs font-bold text-[#223329]">{q.prompt}</p>
                <div className="flex flex-wrap gap-1.5">
                  {q.options.map((opt) => (
                    <button
                      key={`${opt.dimension}-${opt.value}`}
                      type="button"
                      onClick={() => handleToggleOption(opt)}
                      className="min-h-[36px] rounded-lg border border-[#a9c2b2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1e3829] shadow-xs transition-colors hover:border-[#2b7a52] hover:bg-[#e5f1e9] active:scale-[0.98]"
                    >
                      {opt.label}
                      <span className="ml-1 text-[10px] font-medium text-[#5f7667] tabular-nums">
                        ({opt.count})
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Remaining lower-ranked matches or initial offline database card */}
      <div className="mt-4">
        {!result.hasSignals ? (
          <div className="rounded-2xl border border-[#2f6069] bg-[#0b2329]/75 px-4 py-4 text-center text-[#d2e7e2]">
            <p className="font-display text-base font-bold text-[#f6eedb]">
              Covers {IDENTIFIER_BIRDS.length} UK birds
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#b2d4d9]">
              Includes all 24 garden birds, 16 birds of prey, 8 corvids, plus swans, geese,
              ducks, extra owls, and woodland &amp; water favourites — 100% offline.
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              {QUICK_SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFilters((p) => ({ ...p, size: s }))}
                  className="min-h-[36px] rounded-lg border border-[#4ea377]/70 bg-[#184430] px-3 py-1 text-xs font-semibold text-[#ebf6ef] hover:bg-[#225d41]"
                >
                  {SIZE_LABELS[s].split(' (')[0]}
                </button>
              ))}
            </div>
          </div>
        ) : result.matches.length > 3 ? (
          <>
            <h3 className="mb-2 px-1 font-display text-sm font-bold text-[#b9dce0]">
              Other possible matches
            </h3>
            <ul className="flex flex-col gap-2.5">
              {result.matches.slice(3).map((match) => {
                const { bird } = match;
                return (
                  <li key={bird.id}>
                    <article
                      data-testid={`identifier-match-${bird.id}`}
                      className="rounded-2xl border border-[#c5d4ca] bg-[#fcfaf4] p-3 text-[#1d2b22] shadow-sm"
                    >
                      <div className="flex items-start gap-3">
                        <IdentifierThumb bird={bird} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-display text-base font-bold leading-tight text-[#17281e]">
                              {bird.name}
                            </h4>
                            {!result.isFallback && (
                              <span className="shrink-0 rounded-md bg-[#e4f0e8] px-2 py-0.5 text-[10.5px] font-bold text-[#1f5c3d] tabular-nums">
                                {match.confidence}% match
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs leading-snug text-[#39483e]">
                            {bird.summary}
                          </p>
                          <p className="mt-1 text-[11px] font-semibold text-[#236341]">
                            Why it matches:{' '}
                            <span className="font-medium text-[#3b5745]">
                              {match.matchedReasons.join(', ')}
                            </span>
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {bird.inApp ? (
                              <button
                                type="button"
                                onClick={() => setSelectedBird(bird)}
                                data-testid={`view-card-${bird.id}`}
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#225d3f] px-3 py-1 text-xs font-bold text-[#f6faf7] hover:bg-[#1a4931]"
                              >
                                View Bird Card
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            ) : (
                              <a
                                href={getGoogleImagesUrl(bird.name)}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-testid={`google-images-${bird.id}`}
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#2f6069] bg-[#12363e] px-3 py-1 text-xs font-bold text-[#f6eedb] hover:bg-[#1a4b56]"
                              >
                                View on Google Images
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          </>
        ) : null}
      </div>

      {/* Reusable In-App Bird Card Modal */}
      {selectedBird && selectedBird.inApp && (
        <IdentifierBirdModal
          bird={selectedBird}
          onClose={() => setSelectedBird(null)}
          onOpenLearn={() => {
            if (selectedBird.deck === 'garden' && selectedBird.appBirdId) {
              onOpenGardenLearn(selectedBird.appBirdId);
            } else if (selectedBird.deck === 'raptor' && selectedBird.appFamilyId) {
              onOpenRaptorLearn(selectedBird.appFamilyId);
            } else if (selectedBird.deck === 'corvid') {
              onOpenCorvidLearn();
            }
          }}
        />
      )}
    </section>
  );
};

const IdentifierThumb: React.FC<{ bird: IdentifierBird }> = ({ bird }) => {
  if (bird.inApp && bird.deck === 'garden' && bird.appBirdId) {
    const gBird = GARDEN_BIRD_BY_ID[bird.appBirdId];
    if (gBird) {
      return <GardenSpriteThumb bird={gBird} category="body" className="w-14 aspect-[8/9] shrink-0" />;
    }
  }
  if (bird.inApp && bird.deck === 'raptor' && bird.appBirdId) {
    const rSpecies = RAPTOR_SPECIES_BY_ID[bird.appBirdId];
    if (rSpecies) {
      return <RaptorSpeciesThumb species={rSpecies} category="perch" className="w-14 aspect-[8/9] shrink-0" />;
    }
  }
  if (bird.inApp && bird.deck === 'corvid' && bird.appBirdId) {
    const cBird = BIRD_BY_ID[bird.appBirdId];
    if (cBird) {
      return <BirdSpriteThumb bird={cBird} category="body" className="h-14 w-14 shrink-0" />;
    }
  }

  return (
    <div
      className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border border-[#b6ccb9] bg-[#e6f0e9] text-[#225d3f]"
      aria-hidden="true"
    >
      <span className="font-display text-lg font-bold leading-none">
        {bird.name
          .split(' ')
          .slice(0, 2)
          .map((w) => w[0])
          .join('')}
      </span>
      <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-[#3f6f54]">
        UK Bird
      </span>
    </div>
  );
};

interface IdentifierBirdModalProps {
  bird: IdentifierBird;
  onClose: () => void;
  onOpenLearn: () => void;
}

const IdentifierBirdModal: React.FC<IdentifierBirdModalProps> = ({
  bird,
  onClose,
  onOpenLearn,
}) => {
  const gardenBird =
    bird.deck === 'garden' && bird.appBirdId ? GARDEN_BIRD_BY_ID[bird.appBirdId] : null;
  const raptorSpecies =
    bird.deck === 'raptor' && bird.appBirdId ? RAPTOR_SPECIES_BY_ID[bird.appBirdId] : null;
  const corvidBird =
    bird.deck === 'corvid' && bird.appBirdId ? BIRD_BY_ID[bird.appBirdId] : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06161a]/75 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${bird.name} card`}
      data-testid="identifier-card-modal"
      onClick={onClose}
    >
      <div
        className="animate-pop-in relative flex max-h-[90dvh] w-full max-w-[360px] flex-col items-center overflow-y-auto rounded-2xl border-2 border-[#b59f75] bg-[#f7f0df] p-4 text-[#1e2420] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close card"
          className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#b59f75] bg-[#fcfaf4] text-[#3f3828] hover:bg-[#ebe1c9]"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-[11px] font-bold uppercase tracking-wider text-[#266343]">
          {bird.deck === 'garden'
            ? 'Garden Birds Deck'
            : bird.deck === 'raptor'
              ? 'Raptors Deck'
              : 'Corvids Deck'}
        </p>
        <h2 className="mt-0.5 px-8 text-center font-display text-2xl font-bold text-[#12363e]">
          {bird.name}
        </h2>

        <div className="my-3 flex w-full justify-center">
          {gardenBird && (
            <GardenCard
              birdId={gardenBird.id}
              category="body"
              size="md"
              tilt={0}
              headerText={gardenBird.name}
              footerText="Garden Photo"
            />
          )}
          {raptorSpecies && (
            <RaptorSpeciesCard
              speciesId={raptorSpecies.id}
              category="perch"
              size="md"
              tilt={0}
              headerText={raptorSpecies.familyLabel}
              footerText={raptorSpecies.name}
            />
          )}
          {corvidBird && (
            <BirdCard
              birdId={corvidBird.id}
              category="body"
              size="md"
              tilt={0}
              showBirdName
            />
          )}
        </div>

        <p className="text-center text-xs leading-relaxed text-[#354038]">
          {gardenBird
            ? gardenBird.bodyFacts[0]
            : raptorSpecies
              ? raptorSpecies.huntingDescription
              : corvidBird
                ? corvidBird.cards.body.description
                : bird.summary}
        </p>

        <div className="mt-4 flex w-full gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] flex-1 rounded-xl border border-[#b59f75] bg-white px-4 py-2 text-sm font-semibold text-[#2d352f] hover:bg-[#f0e9d6]"
          >
            Back
          </button>
          <button
            type="button"
            onClick={onOpenLearn}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#225d3f] px-4 py-2 text-sm font-bold text-[#f6faf7] hover:bg-[#1a4931]"
          >
            Full Learn Card
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
