import { useState, useEffect, useCallback } from 'react';
import { Card } from '../common/Card';
import { useTrainingStore } from '../../stores/training-store';
import { createShoe, dealCard } from '../../logic/deck';
import { calculateRunningCount } from '../../logic/card-counting';
import type { Card as CardType, Shoe } from '../../types';

type DrillState = 'ready' | 'running' | 'input' | 'result';

export function SpeedDrill() {
  const { drillSpeed, drillLength, setDrillSpeed, setDrillLength, submitUserCount } =
    useTrainingStore();

  const [state, setState] = useState<DrillState>('ready');
  const [shoe, setShoe] = useState<Shoe | null>(null);
  const [dealtCards, setDealtCards] = useState<CardType[]>([]);
  const [currentCard, setCurrentCard] = useState<CardType | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [actualCount, setActualCount] = useState(0);
  const [wasCorrect, setWasCorrect] = useState(false);

  const startDrill = useCallback(() => {
    const newShoe = createShoe(6);
    setShoe(newShoe);
    setDealtCards([]);
    setCurrentCard(null);
    setCardIndex(0);
    setUserInput('');
    setState('running');
  }, []);

  // Deal cards at interval
  useEffect(() => {
    if (state !== 'running' || !shoe) return;

    if (cardIndex >= drillLength) {
      const count = calculateRunningCount(dealtCards);
      setActualCount(count);
      setState('input');
      return;
    }

    const timer = setTimeout(() => {
      const result = dealCard(shoe, true);
      setShoe(result.shoe);
      setCurrentCard(result.card);
      setDealtCards((prev) => [...prev, result.card]);
      setCardIndex((prev) => prev + 1);
    }, cardIndex === 0 ? 500 : drillSpeed);

    return () => clearTimeout(timer);
  }, [state, shoe, cardIndex, drillLength, drillSpeed, dealtCards]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const userCount = parseInt(userInput, 10);
    if (isNaN(userCount)) return;

    const correct = userCount === actualCount;
    setWasCorrect(correct);
    submitUserCount(userCount, actualCount);
    setState('result');
  };

  const speedOptions = [
    { label: 'Slow (2s)', value: 2000 },
    { label: 'Medium (1s)', value: 1000 },
    { label: 'Fast (0.5s)', value: 500 },
    { label: 'Very Fast (0.3s)', value: 300 },
  ];

  const lengthOptions = [10, 20, 30, 52];

  if (state === 'ready') {
    return (
      <div className="bg-gray-900 rounded-xl p-6 text-white">
        <h3 className="text-lg font-bold mb-4">Speed Drill</h3>
        <p className="text-gray-400 text-sm mb-6">
          Cards will flash one at a time. Keep a running count in your head,
          then enter it when the drill ends.
        </p>

        {/* Speed selector */}
        <div className="mb-4">
          <label className="block text-sm text-gray-400 mb-2">Speed</label>
          <div className="grid grid-cols-2 gap-2">
            {speedOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setDrillSpeed(opt.value)}
                className={`py-2 px-3 rounded text-sm ${
                  drillSpeed === opt.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Length selector */}
        <div className="mb-6">
          <label className="block text-sm text-gray-400 mb-2">
            Number of Cards
          </label>
          <div className="flex gap-2">
            {lengthOptions.map((len) => (
              <button
                key={len}
                onClick={() => setDrillLength(len)}
                className={`flex-1 py-2 rounded text-sm ${
                  drillLength === len
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {len}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={startDrill}
          className="w-full py-3 bg-green-600 hover:bg-green-700 rounded-lg font-bold transition-colors"
        >
          Start Drill
        </button>
      </div>
    );
  }

  if (state === 'running') {
    return (
      <div className="bg-gray-900 rounded-xl p-6 text-white">
        <div className="text-center mb-4">
          <span className="text-gray-400">
            Card {cardIndex} of {drillLength}
          </span>
        </div>

        <div className="flex justify-center mb-6 h-32">
          {currentCard ? (
            <Card card={currentCard} size="large" />
          ) : (
            <div className="w-20 h-28 bg-gray-800 rounded-lg animate-pulse" />
          )}
        </div>

        {/* Progress bar */}
        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-200"
            style={{ width: `${(cardIndex / drillLength) * 100}%` }}
          />
        </div>
      </div>
    );
  }

  if (state === 'input') {
    return (
      <div className="bg-gray-900 rounded-xl p-6 text-white">
        <h3 className="text-lg font-bold mb-4 text-center">
          What's the running count?
        </h3>

        <form onSubmit={handleSubmit}>
          <input
            type="number"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            className="w-full px-4 py-3 bg-gray-800 rounded-lg text-2xl text-center font-bold mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0"
            autoFocus
          />

          <button
            type="submit"
            disabled={userInput === ''}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg font-bold transition-colors"
          >
            Submit
          </button>
        </form>
      </div>
    );
  }

  if (state === 'result') {
    return (
      <div className="bg-gray-900 rounded-xl p-6 text-white">
        <div
          className={`text-center p-4 rounded-lg mb-4 ${
            wasCorrect ? 'bg-green-900' : 'bg-red-900'
          }`}
        >
          <div className="text-2xl font-bold mb-2">
            {wasCorrect ? '✓ Correct!' : '✗ Incorrect'}
          </div>
          <div className="text-sm">
            Your count: {userInput}
            <br />
            Actual count: {actualCount > 0 ? '+' : ''}
            {actualCount}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={startDrill}
            className="flex-1 py-3 bg-green-600 hover:bg-green-700 rounded-lg font-bold transition-colors"
          >
            Again
          </button>
          <button
            onClick={() => setState('ready')}
            className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-bold transition-colors"
          >
            Settings
          </button>
        </div>
      </div>
    );
  }

  return null;
}
