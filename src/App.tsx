import React, { useState } from 'react';
import { LedgerProvider, useLedger } from './deck/ledger';
import { TitleCover } from './components/TitleCover';
import { DeckHud } from './components/DeckHud';
import { SortingCard } from './cards/SortingCard';
import { NarrativeCard } from './cards/NarrativeCard';
import { PotionsCard } from './cards/PotionsCard';
import { DuelCard } from './cards/DuelCard';
import { DormMapCard } from './cards/DormMapCard';
import { ForestPuzzleCard } from './cards/ForestPuzzleCard';
import { HOUSES } from './data/hogwartsLore';

const DeckShell: React.FC = () => {
  const { ledger, resetGame } = useLedger();
  const [coverDismissed, setCoverDismissed] = useState(false);
  const house = HOUSES[ledger.player.houseId];

  if (!coverDismissed) {
    return (
      <TitleCover
        hasSave={ledger.sorted}
        savedHouseId={ledger.player.houseId}
        onContinue={() => setCoverDismissed(true)}
        onStartNew={() => {
          if (ledger.sorted) {
            resetGame();
          }
          setCoverDismissed(true);
        }}
      />
    );
  }

  if (!ledger.sorted || ledger.activeCard === 'sorting') {
    return <SortingCard />;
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
