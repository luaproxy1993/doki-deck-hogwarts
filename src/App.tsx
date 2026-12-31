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
  const [homeState, setHomeState] = useState<HomeActState>(() => loadHomeActState());

  useEffect(() => {
    saveHomeActState(homeState);
  }, [homeState]);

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
        locationId={exploreLocationId}
        dossier={homeState.dossier}
        onBackToMap={() => {
          setExploreLocationId(null);
          setHomeInitialTab('map');
        }}
        onBackToHome={() => {
          setExploreLocationId(null);
          setHomeInitialTab('story');
        }}
      />
    );
  }

  if (homeState.phase === 'home') {
    return (
      <HomeSceneCard
        key={homeInitialTab}
        state={homeState}
        initialTab={homeInitialTab}
        onUpdate={(updater) => setHomeState((prev) => updater(prev))}
        onExploreLocation={(locId: string) => setExploreLocationId(locId)}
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
