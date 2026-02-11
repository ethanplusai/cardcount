import { useTrainingStore } from '../../stores/training-store';
import type { TrainingMode } from '../../types';

export function TrainingModeSelector() {
  const { mode, setMode, stats, resetStats } = useTrainingStore();

  const modes: { value: TrainingMode; label: string; description: string }[] = [
    {
      value: 'practice',
      label: 'Practice',
      description: 'Count visible - learn the system',
    },
    {
      value: 'test',
      label: 'Test',
      description: 'Count hidden - verify your skills',
    },
    {
      value: 'speed-drill',
      label: 'Speed Drill',
      description: 'Rapid cards - build speed',
    },
  ];

  return (
    <div className="bg-gray-900 rounded-xl p-4 text-white">
      <h3 className="text-lg font-bold mb-4">Training Mode</h3>

      <div className="flex gap-2 mb-4">
        {modes.map((m) => (
          <button
            key={m.value}
            onClick={() => setMode(m.value)}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
              mode === m.value
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <p className="text-sm text-gray-400 mb-4">
        {modes.find((m) => m.value === mode)?.description}
      </p>

      {/* Stats */}
      {stats.roundsPlayed > 0 && (
        <div className="border-t border-gray-700 pt-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-400">Accuracy</span>
            <span
              className={
                stats.accuracy >= 80
                  ? 'text-green-400'
                  : stats.accuracy >= 60
                    ? 'text-yellow-400'
                    : 'text-red-400'
              }
            >
              {stats.accuracy}%
            </span>
          </div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-400">Rounds</span>
            <span>{stats.roundsPlayed}</span>
          </div>
          <div className="flex justify-between text-sm mb-4">
            <span className="text-gray-400">Correct</span>
            <span className="text-green-400">{stats.correctCounts}</span>
          </div>
          <button
            onClick={resetStats}
            className="w-full py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm transition-colors"
          >
            Reset Stats
          </button>
        </div>
      )}
    </div>
  );
}
