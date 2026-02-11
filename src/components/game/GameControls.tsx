import { useState } from 'react';
import { useGameStore } from '../../stores/game-store';
import { generateAIPlayerConfig, getRandomBet } from '../../logic/ai-player';

const BET_OPTIONS = [5, 10, 25, 50, 100, 250, 500];

export function GameControls() {
  const {
    phase,
    players,
    roundNumber,
    startRound,
    nextRound,
    addPlayer,
    placeBet,
    initGame,
    reshuffleDeck,
  } = useGameStore();

  const [currentBet, setCurrentBet] = useState(25);
  const humanPlayer = players.find((p) => p.isHuman);

  const handleStartGame = () => {
    initGame(6);

    // Add human player
    addPlayer('You', true, 3);

    // Add 2-4 random AI players
    const numAI = Math.floor(Math.random() * 3) + 2;
    const positions = [1, 2, 4, 5].sort(() => Math.random() - 0.5);

    for (let i = 0; i < numAI; i++) {
      const config = generateAIPlayerConfig();
      addPlayer(`${config.avatar} ${config.name}`, false, positions[i]);
    }
  };

  const handleNewRound = () => {
    // Place bets for all players
    const state = useGameStore.getState();
    state.players.forEach((player) => {
      if (player.isHuman) {
        placeBet(player.id, currentBet);
      } else {
        placeBet(player.id, getRandomBet(player.bankroll));
      }
    });

    startRound();
  };

  const adjustBet = (amount: number) => {
    const newBet = Math.max(5, Math.min(currentBet + amount, humanPlayer?.bankroll || 1000));
    setCurrentBet(newBet);
  };

  const maxBet = humanPlayer?.bankroll || 1000;

  if (players.length === 0) {
    return (
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white mb-4">
          Blackjack Card Counting Trainer
        </h1>
        <p className="text-gray-300 mb-8 max-w-md mx-auto">
          Practice the Hi-Lo card counting system with a realistic blackjack simulation.
          AI players will join and leave the table just like at a real casino.
        </p>
        <button
          onClick={handleStartGame}
          className="px-8 py-4 bg-yellow-500 hover:bg-yellow-400 text-black font-bold text-xl rounded-xl transition-colors"
        >
          Start Game
        </button>
      </div>
    );
  }

  if (phase === 'betting') {
    return (
      <div className="text-center">
        <p className="text-gray-300 mb-2">
          Round {roundNumber + 1}
        </p>
        <p className="text-white text-lg mb-4">
          Bankroll: <span className="font-bold text-yellow-400">${humanPlayer?.bankroll.toLocaleString()}</span>
        </p>

        {/* Bet selector */}
        <div className="mb-4">
          <p className="text-gray-400 text-sm mb-2">Your Bet</p>

          {/* Quick bet buttons */}
          <div className="flex gap-2 justify-center mb-3 flex-wrap">
            {BET_OPTIONS.filter(bet => bet <= maxBet).map((bet) => (
              <button
                key={bet}
                onClick={() => setCurrentBet(bet)}
                className={`px-4 py-2 rounded-lg font-bold transition-all ${
                  currentBet === bet
                    ? 'bg-yellow-500 text-black scale-105'
                    : 'bg-gray-700 text-white hover:bg-gray-600'
                }`}
              >
                ${bet}
              </button>
            ))}
          </div>

          {/* Fine-tune controls */}
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => adjustBet(-5)}
              disabled={currentBet <= 5}
              className="w-10 h-10 rounded-full bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xl"
            >
              −
            </button>
            <div className="text-3xl font-bold text-yellow-400 w-32">
              ${currentBet}
            </div>
            <button
              onClick={() => adjustBet(5)}
              disabled={currentBet >= maxBet}
              className="w-10 h-10 rounded-full bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xl"
            >
              +
            </button>
          </div>
        </div>

        <button
          onClick={handleNewRound}
          disabled={currentBet > maxBet}
          className="px-8 py-3 bg-green-600 hover:bg-green-500 disabled:bg-gray-600 text-white font-bold text-lg rounded-xl transition-colors"
        >
          Deal
        </button>
      </div>
    );
  }

  if (phase === 'between-rounds') {
    return (
      <div className="text-center">
        <p className="text-white text-lg mb-4">
          Bankroll: <span className="font-bold text-yellow-400">${humanPlayer?.bankroll.toLocaleString()}</span>
        </p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={nextRound}
            className="px-6 py-3 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-xl transition-colors"
          >
            Next Round
          </button>
          <button
            onClick={reshuffleDeck}
            className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-xl transition-colors"
          >
            Reshuffle
          </button>
        </div>
      </div>
    );
  }

  return null;
}
