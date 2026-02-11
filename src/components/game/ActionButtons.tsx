import type { PlayerAction } from '../../types';

interface ActionButtonsProps {
  availableActions: PlayerAction[];
  onAction: (action: PlayerAction) => void;
  disabled?: boolean;
}

const actionLabels: Record<PlayerAction, string> = {
  hit: 'Hit',
  stand: 'Stand',
  double: 'Double',
  split: 'Split',
  surrender: 'Surrender',
};

const actionColors: Record<PlayerAction, string> = {
  hit: 'bg-green-600 hover:bg-green-700',
  stand: 'bg-red-600 hover:bg-red-700',
  double: 'bg-blue-600 hover:bg-blue-700',
  split: 'bg-purple-600 hover:bg-purple-700',
  surrender: 'bg-gray-600 hover:bg-gray-700',
};

export function ActionButtons({
  availableActions,
  onAction,
  disabled = false,
}: ActionButtonsProps) {
  return (
    <div className="flex gap-3 justify-center">
      {availableActions.map((action) => (
        <button
          key={action}
          onClick={() => onAction(action)}
          disabled={disabled}
          className={`px-6 py-3 rounded-lg font-bold text-white transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${actionColors[action]}`}
        >
          {actionLabels[action]}
        </button>
      ))}
    </div>
  );
}
