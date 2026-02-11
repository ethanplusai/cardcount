import { useGameStore } from '../../stores/game-store';
import { useTrainingStore } from '../../stores/training-store';
import { getDecksRemaining } from '../../logic/deck';
import {
  getBettingAdvantage,
  getBettingAdvice,
  getCardsWithCountValues,
} from '../../logic/card-counting';

export function CountPanel() {
  const { runningCount, trueCount, shoe, cardsDealtThisRound } = useGameStore();
  const { showCount, mode } = useTrainingStore();

  const decksRemaining = getDecksRemaining(shoe);
  const advantage = getBettingAdvantage(trueCount);
  const advice = getBettingAdvice(trueCount);
  const cardsWithValues = getCardsWithCountValues(cardsDealtThisRound);

  const advantageColors = {
    none: 'text-gray-400',
    slight: 'text-yellow-400',
    moderate: 'text-orange-400',
    high: 'text-green-400',
  };

  if (mode === 'test' && !showCount) {
    return (
      <div className="bg-gray-900 rounded-xl p-4 text-white w-80">
        <h3 className="text-lg font-bold mb-4">Test Mode</h3>
        <p className="text-gray-400 text-sm">
          Count is hidden. After each round, you'll verify your count.
        </p>
        <div className="mt-4 text-sm">
          <span className="text-gray-500">Decks remaining: </span>
          <span>{decksRemaining.toFixed(1)}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 rounded-xl p-4 text-white w-80">
      <h3 className="text-lg font-bold mb-4">Card Count</h3>

      {/* Running Count */}
      <div className="mb-4">
        <div className="text-sm text-gray-400 mb-1">Running Count</div>
        <div className="text-3xl font-bold">
          {runningCount > 0 ? '+' : ''}
          {runningCount}
        </div>
      </div>

      {/* True Count */}
      <div className="mb-4">
        <div className="text-sm text-gray-400 mb-1">True Count</div>
        <div className="text-2xl font-bold">
          {trueCount > 0 ? '+' : ''}
          {trueCount.toFixed(1)}
        </div>
        <div className="text-xs text-gray-500 mt-1">
          = {runningCount} ÷ {decksRemaining.toFixed(1)} decks
        </div>
      </div>

      {/* Betting Advantage */}
      <div className="mb-4">
        <div className="text-sm text-gray-400 mb-1">Advantage</div>
        <div className={`font-semibold ${advantageColors[advantage]}`}>
          {advantage.charAt(0).toUpperCase() + advantage.slice(1)}
        </div>
        <div className="text-xs text-gray-500 mt-1">{advice}</div>
      </div>

      {/* Shoe Info */}
      <div className="border-t border-gray-700 pt-4 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Cards dealt:</span>
          <span>{shoe.dealtCards.length}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Cards remaining:</span>
          <span>{shoe.cards.length}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Decks:</span>
          <span>{shoe.numDecks}</span>
        </div>
      </div>

      {/* Cards this round */}
      {cardsWithValues.length > 0 && (
        <div className="border-t border-gray-700 pt-4">
          <div className="text-sm text-gray-400 mb-2">This Round</div>
          <div className="flex flex-wrap gap-1">
            {cardsWithValues.map(({ card, countValue }, index) => (
              <span
                key={index}
                className={`px-2 py-1 rounded text-xs font-mono ${
                  countValue === 1
                    ? 'bg-green-900 text-green-300'
                    : countValue === -1
                      ? 'bg-red-900 text-red-300'
                      : 'bg-gray-700 text-gray-300'
                }`}
              >
                {card.rank}
                {countValue > 0 ? '+1' : countValue < 0 ? '-1' : '0'}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
