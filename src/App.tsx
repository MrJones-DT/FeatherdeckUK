import React, { useCallback, useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { BirdIdentifierPage } from './components/BirdIdentifierPage';
import { CloudBackground } from './components/CloudBackground';
import { CorvidMenu, type GameMode } from './components/CorvidMenu';
import { FindTheFibGame } from './components/FindTheFibGame';
import { GardenEggGame } from './components/GardenEggGame';
import { GardenFeedGame } from './components/GardenFeedGame';
import { GardenFindTheFibGame } from './components/GardenFindTheFibGame';
import { GardenLearnGame } from './components/GardenLearnGame';
import { GardenMenu } from './components/GardenMenu';
import { GardenSwipeGame } from './components/GardenSwipeGame';
import { HeadsGame } from './components/HeadsGame';
import { LearnGame } from './components/LearnGame';
import { MainMenu } from './components/MainMenu';
import { OddOneOutGame } from './components/OddOneOutGame';
import { RaptorFindTheFibGame } from './components/RaptorFindTheFibGame';
import { RaptorFlightSpotGame } from './components/RaptorFlightSpotGame';
import { RaptorGeneratorPage } from './components/RaptorGeneratorPage';
import { RaptorLearnGame } from './components/RaptorLearnGame';
import { RaptorMenu } from './components/RaptorMenu';
import { RaptorOddOneOutGame } from './components/RaptorOddOneOutGame';
import { RaptorSilhouetteGuide } from './components/RaptorSilhouetteGuide';
import { RaptorSwipeGame } from './components/RaptorSwipeGame';
import { ResultsScreen } from './components/ResultsScreen';
import { SwipeGame } from './components/SwipeGame';
import { WingspanGame } from './components/WingspanGame';
import { CARD_SHEETS, CORVIDS } from './data/corvids';
import { GARDEN_BIRDS, GARDEN_SHEET_SETS } from './data/gardenBirds';
import { RAPTOR_FAMILIES, RAPTOR_SHEETS } from './data/raptors';
import { RAPTOR_SPECIES_SHEETS } from './data/raptorSpecies';
import type { GameSummary } from './game/rules';
import { setSoundMuted } from './utils/sound';

type Screen =
  | 'main'
  | 'corvids'
  | 'raptors'
  | 'raptor-learn'
  | 'raptor-swipe'
  | 'raptor-flight'
  | 'raptor-odd'
  | 'raptor-fib'
  | 'raptor-silhouettes'
  | 'garden'
  | 'garden-learn'
  | 'garden-swipe'
  | 'garden-feed'
  | 'garden-fib'
  | 'garden-eggs'
  | 'generator'
  | 'identifier'
  | GameMode
  | 'results';

type ReplayMode =
  | GameMode
  | 'raptor-swipe'
  | 'raptor-flight'
  | 'raptor-odd'
  | 'raptor-fib'
  | 'garden-swipe'
  | 'garden-feed'
  | 'garden-fib'
  | 'garden-eggs';

const LEARNT_STORAGE_KEY = 'featherdeck_learnt_corvids_v1';
const RAPTOR_LEARNT_STORAGE_KEY = 'featherdeck_learnt_raptors_v1';
const GARDEN_LEARNT_STORAGE_KEY = 'featherdeck_learnt_garden_v1';
const MUTE_STORAGE_KEY = 'featherdeck_muted_v1';

function readLearntIds(storageKey: string, validSet: Set<string>): string[] {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string' && validSet.has(id));
  } catch {
    return [];
  }
}

function readInitialMuted(): boolean {
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function readInitialScreen(): Screen {
  try {
    const params = new URLSearchParams(window.location.search);
    const auto = params.get('autostart');
    if (auto === '1') return 'corvids';
    if (
      auto === 'raptors' ||
      auto === 'raptor-learn' ||
      auto === 'raptor-swipe' ||
      auto === 'raptor-flight' ||
      auto === 'raptor-odd' ||
      auto === 'raptor-fib' ||
      auto === 'raptor-silhouettes' ||
      auto === 'garden' ||
      auto === 'garden-learn' ||
      auto === 'garden-swipe' ||
      auto === 'garden-feed' ||
      auto === 'garden-fib' ||
      auto === 'garden-eggs' ||
      auto === 'generator' ||
      auto === 'identifier' ||
      auto === 'learn' ||
      auto === 'heads' ||
      auto === 'wingspan' ||
      auto === 'swipe' ||
      auto === 'odd' ||
      auto === 'fib'
    ) {
      return auto;
    }
  } catch {
    // ignore
  }
  return 'main';
}

export function App() {
  const [screen, setScreen] = useState<Screen>(readInitialScreen);
  const [lastGameMode, setLastGameMode] = useState<ReplayMode>('swipe');
  const [selectedRaptorFamilyId, setSelectedRaptorFamilyId] = useState<string | null>(null);
  const [selectedGardenBirdId, setSelectedGardenBirdId] = useState<string | null>(null);
  const [gameKey, setGameKey] = useState(0);
  const [summary, setSummary] = useState<GameSummary | null>(null);
  const [learntIds, setLearntIds] = useState<string[]>(() =>
    readLearntIds(LEARNT_STORAGE_KEY, new Set(CORVIDS.map((b) => b.id))),
  );
  const [raptorLearntIds, setRaptorLearntIds] = useState<string[]>(() =>
    readLearntIds(RAPTOR_LEARNT_STORAGE_KEY, new Set(RAPTOR_FAMILIES.map((f) => f.id))),
  );
  const [gardenLearntIds, setGardenLearntIds] = useState<string[]>(() =>
    readLearntIds(GARDEN_LEARNT_STORAGE_KEY, new Set(GARDEN_BIRDS.map((b) => b.id))),
  );
  const [muted, setMuted] = useState<boolean>(readInitialMuted);

  // Preload Corvid, Raptor family, Raptor species, and Garden sprite sheets
  useEffect(() => {
    const speciesUrls = RAPTOR_SPECIES_SHEETS.flatMap((s) => [s.srcA, s.srcB]);
    const gardenUrls = Object.values(GARDEN_SHEET_SETS).flatMap((s) => [s.body, s.sex, s.food, s.egg]);
    for (const src of [
      ...CARD_SHEETS.map((s) => s.src),
      ...RAPTOR_SHEETS.map((s) => s.src),
      ...speciesUrls,
      ...gardenUrls,
    ]) {
      const img = new Image();
      img.src = src;
    }
  }, []);

  useEffect(() => {
    setSoundMuted(muted);
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, String(muted));
    } catch {
      // ignore
    }
  }, [muted]);

  useEffect(() => {
    const state =
      screen === 'main' ? 'title' : screen === 'results' ? 'gameover' : 'playing';
    document.body.dataset.state = state;
  }, [screen]);

  const handleMarkLearnt = useCallback((birdId: string) => {
    setLearntIds((prev) => {
      if (prev.includes(birdId)) return prev;
      const next = [...prev, birdId];
      try {
        window.localStorage.setItem(LEARNT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const handleMarkRaptorLearnt = useCallback((familyId: string) => {
    setRaptorLearntIds((prev) => {
      if (prev.includes(familyId)) return prev;
      const next = [...prev, familyId];
      try {
        window.localStorage.setItem(RAPTOR_LEARNT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const handleMarkGardenLearnt = useCallback((birdId: string) => {
    setGardenLearntIds((prev) => {
      if (prev.includes(birdId)) return prev;
      const next = [...prev, birdId];
      try {
        window.localStorage.setItem(GARDEN_LEARNT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const handleStartGame = useCallback((mode: GameMode) => {
    setLastGameMode(mode);
    setGameKey((k) => k + 1);
    setSummary(null);
    setScreen(mode);
  }, []);

  const handleStartRaptorLearn = useCallback((familyId?: string) => {
    setSelectedRaptorFamilyId(familyId ?? null);
    setGameKey((k) => k + 1);
    setSummary(null);
    setScreen('raptor-learn');
  }, []);

  const handleStartRaptorSwipe = useCallback(() => {
    setLastGameMode('raptor-swipe');
    setGameKey((k) => k + 1);
    setSummary(null);
    setScreen('raptor-swipe');
  }, []);

  const handleStartRaptorFlightSpot = useCallback(() => {
    setLastGameMode('raptor-flight');
    setGameKey((k) => k + 1);
    setSummary(null);
    setScreen('raptor-flight');
  }, []);

  const handleStartRaptorOdd = useCallback(() => {
    setLastGameMode('raptor-odd');
    setGameKey((k) => k + 1);
    setSummary(null);
    setScreen('raptor-odd');
  }, []);

  const handleStartRaptorFib = useCallback(() => {
    setLastGameMode('raptor-fib');
    setGameKey((k) => k + 1);
    setSummary(null);
    setScreen('raptor-fib');
  }, []);

  const handleStartGardenLearn = useCallback((birdId?: string) => {
    setSelectedGardenBirdId(birdId ?? null);
    setGameKey((k) => k + 1);
    setSummary(null);
    setScreen('garden-learn');
  }, []);

  const handleStartGardenSwipe = useCallback(() => {
    setLastGameMode('garden-swipe');
    setGameKey((k) => k + 1);
    setSummary(null);
    setScreen('garden-swipe');
  }, []);

  const handleStartGardenFeed = useCallback(() => {
    setLastGameMode('garden-feed');
    setGameKey((k) => k + 1);
    setSummary(null);
    setScreen('garden-feed');
  }, []);

  const handleStartGardenFib = useCallback(() => {
    setLastGameMode('garden-fib');
    setGameKey((k) => k + 1);
    setSummary(null);
    setScreen('garden-fib');
  }, []);

  const handleStartGardenEggs = useCallback(() => {
    setLastGameMode('garden-eggs');
    setGameKey((k) => k + 1);
    setSummary(null);
    setScreen('garden-eggs');
  }, []);

  const handleGameComplete = useCallback((result: GameSummary) => {
    setSummary(result);
    setScreen('results');
  }, []);

  const handlePlayAgain = useCallback(() => {
    if (lastGameMode === 'raptor-swipe') {
      handleStartRaptorSwipe();
    } else if (lastGameMode === 'raptor-flight') {
      handleStartRaptorFlightSpot();
    } else if (lastGameMode === 'raptor-odd') {
      handleStartRaptorOdd();
    } else if (lastGameMode === 'raptor-fib') {
      handleStartRaptorFib();
    } else if (lastGameMode === 'garden-swipe') {
      handleStartGardenSwipe();
    } else if (lastGameMode === 'garden-feed') {
      handleStartGardenFeed();
    } else if (lastGameMode === 'garden-fib') {
      handleStartGardenFib();
    } else if (lastGameMode === 'garden-eggs') {
      handleStartGardenEggs();
    } else {
      handleStartGame(lastGameMode);
    }
  }, [
    handleStartGame,
    handleStartGardenEggs,
    handleStartGardenFib,
    handleStartGardenFeed,
    handleStartGardenSwipe,
    handleStartRaptorFib,
    handleStartRaptorFlightSpot,
    handleStartRaptorOdd,
    handleStartRaptorSwipe,
    lastGameMode,
  ]);

  useEffect(() => {
    if (screen !== 'main') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const active = document.activeElement;
        if (active && active.tagName === 'BUTTON') return;
        e.preventDefault();
        setScreen('corvids');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen]);

  return (
    <div className="sky-canvas relative flex min-h-[100dvh] w-full flex-col items-center">
      <CloudBackground />

      <main
        className={`relative z-10 flex min-h-[100dvh] w-full flex-col px-4 py-3 ${
          screen === 'generator' ? 'max-w-6xl' : 'max-w-[440px]'
        }`}
      >
        <button
          type="button"
          onClick={(e) => {
            setMuted((m) => !m);
            e.currentTarget.blur();
          }}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          aria-pressed={muted}
          tabIndex={-1}
          className="absolute top-3.5 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#2f6069] bg-[#0b2329]/75 text-[#c5e2e6] transition-colors hover:bg-[#143b43] hover:text-[#f6eedb]"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>

        {screen === 'main' && (
          <MainMenu
            onSelectCorvids={() => setScreen('corvids')}
            onSelectRaptors={() => setScreen('raptors')}
            onSelectGarden={() => setScreen('garden')}
            onSelectIdentifier={() => setScreen('identifier')}
            learntCount={learntIds.length}
            raptorLearntCount={raptorLearntIds.length}
            gardenLearntCount={gardenLearntIds.length}
          />
        )}

        {screen === 'identifier' && (
          <BirdIdentifierPage
            onMainMenu={() => setScreen('main')}
            onOpenGardenLearn={handleStartGardenLearn}
            onOpenRaptorLearn={handleStartRaptorLearn}
            onOpenCorvidLearn={() => handleStartGame('learn')}
          />
        )}

        {screen === 'corvids' && (
          <CorvidMenu
            learntIds={learntIds}
            onSelectGame={handleStartGame}
            onMainMenu={() => setScreen('main')}
          />
        )}

        {screen === 'raptors' && (
          <RaptorMenu
            learntIds={raptorLearntIds}
            onStartLearn={handleStartRaptorLearn}
            onStartSwipe={handleStartRaptorSwipe}
            onStartFlightSpot={handleStartRaptorFlightSpot}
            onStartOdd={handleStartRaptorOdd}
            onStartFib={handleStartRaptorFib}
            onStartSilhouettes={() => setScreen('raptor-silhouettes')}
            onMainMenu={() => setScreen('main')}
            onOpenAssetManager={() => setScreen('generator')}
          />
        )}

        {screen === 'generator' && (
          <RaptorGeneratorPage
            onBackToRaptors={() => setScreen('raptors')}
            onMainMenu={() => setScreen('main')}
          />
        )}

        {screen === 'raptor-learn' && (
          <RaptorLearnGame
            key={`raptor-learn-${gameKey}`}
            initialFamilyId={selectedRaptorFamilyId}
            learntIds={raptorLearntIds}
            onMarkLearnt={handleMarkRaptorLearnt}
            onRaptorMenu={() => setScreen('raptors')}
            onMainMenu={() => setScreen('main')}
          />
        )}

        {screen === 'raptor-swipe' && (
          <RaptorSwipeGame
            key={`raptor-swipe-${gameKey}`}
            onComplete={handleGameComplete}
            onExit={() => setScreen('raptors')}
          />
        )}

        {screen === 'raptor-flight' && (
          <RaptorFlightSpotGame
            key={`raptor-flight-${gameKey}`}
            onComplete={handleGameComplete}
            onExit={() => setScreen('raptors')}
          />
        )}

        {screen === 'raptor-odd' && (
          <RaptorOddOneOutGame
            key={`raptor-odd-${gameKey}`}
            onComplete={handleGameComplete}
            onExit={() => setScreen('raptors')}
          />
        )}

        {screen === 'raptor-fib' && (
          <RaptorFindTheFibGame
            key={`raptor-fib-${gameKey}`}
            onComplete={handleGameComplete}
            onExit={() => setScreen('raptors')}
          />
        )}

        {screen === 'raptor-silhouettes' && (
          <RaptorSilhouetteGuide
            onRaptorMenu={() => setScreen('raptors')}
            onOpenFamilyLearn={handleStartRaptorLearn}
          />
        )}

        {screen === 'garden' && (
          <GardenMenu
            learntIds={gardenLearntIds}
            onStartLearn={handleStartGardenLearn}
            onStartSwipe={handleStartGardenSwipe}
            onStartFeed={handleStartGardenFeed}
            onStartFib={handleStartGardenFib}
            onStartEggs={handleStartGardenEggs}
            onMainMenu={() => setScreen('main')}
          />
        )}

        {screen === 'garden-learn' && (
          <GardenLearnGame
            key={`garden-learn-${gameKey}`}
            initialBirdId={selectedGardenBirdId}
            learntIds={gardenLearntIds}
            onMarkLearnt={handleMarkGardenLearnt}
            onGardenMenu={() => setScreen('garden')}
            onMainMenu={() => setScreen('main')}
          />
        )}

        {screen === 'garden-swipe' && (
          <GardenSwipeGame
            key={`garden-swipe-${gameKey}`}
            onComplete={handleGameComplete}
            onExit={() => setScreen('garden')}
          />
        )}

        {screen === 'garden-feed' && (
          <GardenFeedGame
            key={`garden-feed-${gameKey}`}
            onComplete={handleGameComplete}
            onExit={() => setScreen('garden')}
          />
        )}

        {screen === 'garden-fib' && (
          <GardenFindTheFibGame
            key={`garden-fib-${gameKey}`}
            onComplete={handleGameComplete}
            onExit={() => setScreen('garden')}
          />
        )}

        {screen === 'garden-eggs' && (
          <GardenEggGame
            key={`garden-eggs-${gameKey}`}
            onComplete={handleGameComplete}
            onExit={() => setScreen('garden')}
          />
        )}

        {screen === 'learn' && (
          <LearnGame
            key={`learn-${gameKey}`}
            learntIds={learntIds}
            onMarkLearnt={handleMarkLearnt}
            onCorvidMenu={() => setScreen('corvids')}
            onMainMenu={() => setScreen('main')}
          />
        )}

        {screen === 'heads' && (
          <HeadsGame
            key={`heads-${gameKey}`}
            onComplete={handleGameComplete}
            onExit={() => setScreen('corvids')}
          />
        )}

        {screen === 'wingspan' && (
          <WingspanGame
            key={`wingspan-${gameKey}`}
            onComplete={handleGameComplete}
            onExit={() => setScreen('corvids')}
          />
        )}

        {screen === 'swipe' && (
          <SwipeGame
            key={`swipe-${gameKey}`}
            onComplete={handleGameComplete}
            onExit={() => setScreen('corvids')}
          />
        )}

        {screen === 'odd' && (
          <OddOneOutGame
            key={`odd-${gameKey}`}
            onComplete={handleGameComplete}
            onExit={() => setScreen('corvids')}
          />
        )}

        {screen === 'fib' && (
          <FindTheFibGame
            key={`fib-${gameKey}`}
            onComplete={handleGameComplete}
            onExit={() => setScreen('corvids')}
          />
        )}

        {screen === 'results' && summary && (
          <ResultsScreen
            summary={summary}
            onPlayAgain={handlePlayAgain}
            onDeckMenu={() =>
              setScreen(
                summary.deck === 'garden'
                  ? 'garden'
                  : summary.deck === 'raptors' || summary.deck === 'raptor-species'
                    ? 'raptors'
                    : 'corvids',
              )
            }
            onMainMenu={() => setScreen('main')}
          />
        )}
      </main>
    </div>
  );
}

export default App;
