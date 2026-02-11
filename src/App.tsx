import { useEffect } from 'react';
import { BlackjackTable } from './components/game/BlackjackTable';
import { GameControls } from './components/game/GameControls';
import { CountPanel } from './components/training/CountPanel';
import { TrainingModeSelector } from './components/training/TrainingModeSelector';
import { HiLoExplainer } from './components/training/HiLoExplainer';
import { CountVerify } from './components/training/CountVerify';
import { SpeedDrill } from './components/training/SpeedDrill';
import { useGameStore } from './stores/game-store';
import { useTrainingStore } from './stores/training-store';
import { generateAIPlayerConfig, getAIDecision, getAIDecisionDelay } from './logic/ai-player';

function App() {
  const {
    phase,
    players,
    activePlayerIndex,
    activeHandIndex,
    dealer,
    playerHit,
    playerStand,
    playerDouble,
    playerSplit,
    nextRound,
  } = useGameStore();

  const { mode, showCountValues } = useTrainingStore();

  // Handle AI player turns
  useEffect(() => {
    if (phase !== 'player-turns') return;

    const activePlayer = players[activePlayerIndex];
    if (!activePlayer || activePlayer.isHuman) return;

    const hand = activePlayer.hands[activeHandIndex];
    if (!hand || hand.isStanding || hand.isBusted || hand.isBlackjack) return;

    const dealerUpCard = dealer.cards[0];
    if (!dealerUpCard) return;

    const config = generateAIPlayerConfig();
    const delay = getAIDecisionDelay(config);

    const timer = setTimeout(() => {
      const action = getAIDecision(hand, dealerUpCard, config.style);

      switch (action) {
        case 'hit':
          playerHit();
          break;
        case 'stand':
          playerStand();
          break;
        case 'double':
          playerDouble();
          break;
        case 'split':
          playerSplit();
          break;
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [phase, activePlayerIndex, activeHandIndex, players, dealer.cards, playerHit, playerStand, playerDouble, playerSplit]);

  const showVerify = mode === 'test' && phase === 'between-rounds';
  const isSpeedDrill = mode === 'speed-drill';

  // Speed drill mode - show different UI
  if (isSpeedDrill) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-950 flex items-center justify-center">
        <div className="w-full max-w-md">
          <SpeedDrill />
          <div className="mt-4">
            <TrainingModeSelector />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-900 to-green-950 flex">
      {/* Main game area */}
      <div className="flex-1 flex flex-col">
        <header className="p-4">
          <h1 className="text-xl font-bold text-white/80">
            Blackjack Card Counting Trainer
          </h1>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center p-4">
          {players.length > 0 ? (
            <BlackjackTable showCountValues={showCountValues} />
          ) : null}

          <div className="mt-8">
            <GameControls />
          </div>
        </main>
      </div>

      {/* Sidebar */}
      <aside className="w-96 bg-gray-950 p-4 space-y-4 overflow-y-auto">
        <TrainingModeSelector />

        {players.length > 0 && !showVerify && <CountPanel />}

        {showVerify && <CountVerify onVerified={nextRound} />}

        <HiLoExplainer />
      </aside>
    </div>
  );
}

export default App;
