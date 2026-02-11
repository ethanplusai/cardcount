import { useState } from 'react';

export function HiLoExplainer() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-gray-900 rounded-xl p-4 text-white">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex justify-between items-center"
      >
        <h3 className="text-lg font-bold">How Hi-Lo Works</h3>
        <span className="text-gray-400">{isExpanded ? '−' : '+'}</span>
      </button>

      {isExpanded && (
        <div className="mt-4 space-y-4 text-sm">
          {/* Card Values */}
          <div>
            <h4 className="font-semibold text-yellow-400 mb-2">Card Values</h4>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-green-900 rounded p-2">
                <div className="font-bold text-green-300">+1</div>
                <div className="text-xs text-gray-400">2, 3, 4, 5, 6</div>
              </div>
              <div className="bg-gray-700 rounded p-2">
                <div className="font-bold text-gray-300">0</div>
                <div className="text-xs text-gray-400">7, 8, 9</div>
              </div>
              <div className="bg-red-900 rounded p-2">
                <div className="font-bold text-red-300">-1</div>
                <div className="text-xs text-gray-400">10, J, Q, K, A</div>
              </div>
            </div>
          </div>

          {/* Why It Works */}
          <div>
            <h4 className="font-semibold text-yellow-400 mb-2">Why It Works</h4>
            <p className="text-gray-300">
              <strong>Low cards (2-6)</strong> are good for the dealer. When they're gone, the deck favors the player.
            </p>
            <p className="text-gray-300 mt-2">
              <strong>High cards (10-A)</strong> are good for the player. More blackjacks, better doubles.
            </p>
          </div>

          {/* Running vs True Count */}
          <div>
            <h4 className="font-semibold text-yellow-400 mb-2">Running vs True Count</h4>
            <p className="text-gray-300">
              <strong>Running count</strong> = Sum of all card values seen.
            </p>
            <p className="text-gray-300 mt-2">
              <strong>True count</strong> = Running count ÷ decks remaining.
            </p>
            <p className="text-gray-400 mt-2 text-xs">
              True count normalizes for multi-deck games. A +4 with 2 decks left is better than +4 with 6 decks left.
            </p>
          </div>

          {/* When to Bet */}
          <div>
            <h4 className="font-semibold text-yellow-400 mb-2">When to Bet More</h4>
            <div className="space-y-1 text-gray-300">
              <div className="flex justify-between">
                <span>True Count ≤ 0:</span>
                <span className="text-gray-400">Minimum bet</span>
              </div>
              <div className="flex justify-between">
                <span>True Count +1:</span>
                <span className="text-yellow-400">Slight edge</span>
              </div>
              <div className="flex justify-between">
                <span>True Count +2 to +3:</span>
                <span className="text-orange-400">Bet 2-3x</span>
              </div>
              <div className="flex justify-between">
                <span>True Count +4+:</span>
                <span className="text-green-400">Bet 4-5x</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
