import { useState } from 'react';
import { useGameStore } from '../../stores/game-store';
import { useTrainingStore } from '../../stores/training-store';

interface CountVerifyProps {
  onVerified: () => void;
}

export function CountVerify({ onVerified }: CountVerifyProps) {
  const { runningCount } = useGameStore();
  const { submitUserCount, countHistory } = useTrainingStore();
  const [userInput, setUserInput] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const userCount = parseInt(userInput, 10);
    if (isNaN(userCount)) return;

    const correct = userCount === runningCount;
    setWasCorrect(correct);
    setShowResult(true);
    submitUserCount(userCount, runningCount);
  };

  const handleContinue = () => {
    setUserInput('');
    setShowResult(false);
    onVerified();
  };

  const lastResults = countHistory.slice(-5);

  if (showResult) {
    return (
      <div className="bg-gray-900 rounded-xl p-6 text-white w-80">
        <h3 className="text-lg font-bold mb-4">Result</h3>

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
            Actual count: {runningCount > 0 ? '+' : ''}
            {runningCount}
          </div>
        </div>

        <button
          onClick={handleContinue}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-bold transition-colors"
        >
          Continue
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 rounded-xl p-6 text-white w-80">
      <h3 className="text-lg font-bold mb-4">What's the running count?</h3>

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

      {lastResults.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-700">
          <div className="text-sm text-gray-400 mb-2">Recent</div>
          <div className="flex gap-1">
            {lastResults.map((result, i) => (
              <div
                key={i}
                className={`w-6 h-6 rounded flex items-center justify-center text-xs ${
                  result.correct ? 'bg-green-600' : 'bg-red-600'
                }`}
              >
                {result.correct ? '✓' : '✗'}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
