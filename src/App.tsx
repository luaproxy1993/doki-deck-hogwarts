import React, { useEffect, useState } from 'react';
import { LedgerProvider, useLedger } from './deck/ledger';
import { TitleCover } from './components/TitleCover';
import { DossierCard } from './cards/DossierCard';
import { HomeSceneCard } from './cards/HomeSceneCard';
import { LocationExploreCard } from './cards/LocationExploreCard';
import { DeckHud } from './components/DeckHud';
import { NarrativeCard } from './cards/NarrativeCard';
import { PotionsCard } from './cards/PotionsCard';
import { DuelCard } from './cards/DuelCard';
import { DormMapCard } from './cards/DormMapCard';
import { ForestPuzzleCard } from './cards/ForestPuzzleCard';
import { HOUSES } from './data/hogwartsLore';
import { deckAudio, resolveLocationBgmTheme, BgmTheme } from './deck/audio';
import {
  ProgressionState,
  loadProgressionState,
  saveProgressionState,
  resetProgressionState,
} from './data/progression';
import {
  HomeActState,
  StudentDossier,
  createInitialHomeActState,
  createDefaultFlags,
  createInitialHomeEntries,
  loadHomeActState,
  saveHomeActState,
} from './deck/dossierStore';

const DeckShell: React.FC = () => {
  const { ledger, completeSorting, resetGame, setActiveCard } = useLedger();
  const [coverDismissed, setCoverDismissed] = useState(false);
  const [exploreLocationId, setExploreLocationId] = useState<string | null>(null);
  const [homeInitialTab, setHomeInitialTab] = useState<'story' | 'archive' | 'schedule' | 'map'>('story');
  const [activeHomeTab, setActiveHomeTab] = useState<'story' | 'archive' | 'schedule' | 'map'>('story');
  const [homeState, setHomeState] = useState<HomeActState>(() => loadHomeActState());
  const [progression, setProgression] = useState<ProgressionState>(() => loadProgressionState());

  useEffect(() => {
    saveHomeActState(homeState);
  }, [homeState]);

  useEffect(() => {
    saveProgressionState(progression);
  }, [progression]);

  // Crossfade authentic orchestral BGM smoothly across every screen & location
  useEffect(() => {
    let theme: BgmTheme = 'hogwarts_main';
    if (!coverDismissed) {
      theme = 'hogwarts_main';
    } else if (homeState.phase === 'dossier') {
      theme = 'home_cozy';
    } else if (homeState.phase === 'home' && exploreLocationId) {
      theme = resolveLocationBgmTheme(exploreLocationId);
    } else if (homeState.phase === 'home') {
      theme = activeHomeTab === 'map' ? 'hogwarts_main' : 'home_cozy';
    } else {
      theme = ledger.activeCard === 'forest' || ledger.activeCard === 'duel' ? 'mystery_night' : 'hogwarts_main';
    }
    deckAudio.setTheme(theme);
  }, [coverDismissed, homeState.phase, exploreLocationId, activeHomeTab, ledger.activeCard]);

  const hasSavedStory = homeState.phase !== 'dossier';
  const house = HOUSES[ledger.player.houseId];

  if (!coverDismissed) {
    return (
      <TitleCover
        hasSave={hasSavedStory}
        savedHouseId={homeState.dossier.houseId}
        onContinue={() => setCoverDismissed(true)}
        onStartNew={() => {
          const fresh = createInitialHomeActState();
          setHomeState(fresh);
          setProgression(resetProgressionState());
          setExploreLocationId(null);
          setHomeInitialTab('story');
          setCoverDismissed(true);
        }}
      />
    );
  }

  if (homeState.phase === 'dossier') {
    return (
      <DossierCard
        initialDossier={homeState.dossier}
        onConfirm={(dossier: StudentDossier) => {
          completeSorting({
            name: dossier.name,
            originId: dossier.blood === '麻瓜出身' ? 'muggleborn' : dossier.blood === '纯血' ? 'pureblood' : 'halfblood',
            wandId: 'holly_phoenix',
            houseId: dossier.houseId,
          });
          setHomeState({
            phase: 'home',
            dossier,
            homeDate: '1991-07-24 · 08:00',
            locationLabel: '家中 · 厨房',
            visualStage: 'kitchen',
            beat: 0,
            letterRead: false,
            owlFed: false,
            budgetAsked: false,
            flags: createDefaultFlags(),
            health: 100,
            money: { galleons: 0, sickles: 0, knuts: 0 },
            entries: createInitialHomeEntries(dossier),
          });
        }}
      />
    );
  }

  if (homeState.phase === 'home' && exploreLocationId) {
    return (
      <LocationExploreCard
        key={exploreLocationId}
        locationId={exploreLocationId}
        dossier={homeState.dossier}
        progression={progression}
        onUpdateProgression={(updater) => setProgression((prev) => updater(prev))}
        onTravelToLocation={(locId: string) => setExploreLocationId(locId)}
        onBackToMap={() => {
          setExploreLocationId(null);
          setHomeInitialTab('map');
          setActiveHomeTab('map');
        }}
        onBackToHome={() => {
          setExploreLocationId(null);
          setHomeInitialTab('story');
          setActiveHomeTab('story');
        }}
      />
    );
  }

  if (homeState.phase === 'home') {
    return (
      <HomeSceneCard
        key={homeInitialTab}
        state={homeState}
        progression={progression}
        initialTab={homeInitialTab}
        onTabChange={(t) => setActiveHomeTab(t)}
        onUpdate={(updater) => setHomeState((prev) => updater(prev))}
        onExploreLocation={(locId: string) => setExploreLocationId(locId)}
        onAdvanceToDiagonAlley={() => {
          setProgression((prev) => ({
            ...prev,
            storyStage: prev.storyStage < 1 ? 1 : prev.storyStage,
          }));
          setExploreLocationId('diagon_alley');
        }}
        onEnterCastleDeck={(targetCard) => {
          if (targetCard) setActiveCard(targetCard);
          setHomeState((prev) => ({ ...prev, phase: 'castle' }));
        }}
        onResetAll={() => {
          resetGame();
          setExploreLocationId(null);
          setHomeInitialTab('story');
          const fresh = createInitialHomeActState();
          setHomeState(fresh);
          setProgression(resetProgressionState());
          setCoverDismissed(false);
        }}
      />
    );
  }

  return (
    <div
      className="deck-app"
      style={{
        ['--house-accent' as string]: house.accent,
        ['--house-soft' as string]: house.accentSoft,
      }}
    >
      <DeckHud />
      <main className="deck-main">
        {ledger.activeCard === 'narrative' && <NarrativeCard />}
        {ledger.activeCard === 'potions' && <PotionsCard />}
        {ledger.activeCard === 'duel' && <DuelCard />}
        {ledger.activeCard === 'dorm' && <DormMapCard />}
        {ledger.activeCard === 'forest' && <ForestPuzzleCard />}
      </main>
    </div>
  );
};

export const App: React.FC = () => (
  <LedgerProvider>
    <DeckShell />
  </LedgerProvider>
);

export default App;
