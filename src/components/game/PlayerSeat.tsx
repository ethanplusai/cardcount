import type { Player } from '../../types';
import { Hand } from './Hand';

interface PlayerSeatProps {
  player: Player;
  isActive: boolean;
  activeHandIndex: number;
  showCountValues?: boolean;
}

export function PlayerSeat({
  player,
  isActive,
  activeHandIndex,
  showCountValues = false,
}: PlayerSeatProps) {
  return (
    <div
      className={`flex flex-col items-center p-4 rounded-xl transition-all ${
        isActive ? 'bg-white/10 ring-2 ring-yellow-400' : ''
      }`}
    >
      {/* Player hands */}
      <div className="flex gap-4">
        {player.hands.map((hand, index) => (
          <Hand
            key={index}
            hand={hand}
            isActive={isActive && index === activeHandIndex}
            showCountValues={showCountValues}
          />
        ))}
      </div>

      {/* Player info */}
      <div className="mt-3 text-center">
        <div
          className={`text-sm font-semibold ${
            player.isHuman ? 'text-yellow-400' : 'text-white'
          }`}
        >
          {player.name}
          {player.isHuman && ' (You)'}
        </div>
        <div className="text-xs text-gray-300">
          ${player.bankroll.toLocaleString()}
        </div>
        {player.hands[0]?.bet > 0 && (
          <div className="mt-1 px-2 py-0.5 bg-yellow-600 rounded text-xs font-bold text-black">
            Bet: ${player.hands[0].bet}
          </div>
        )}
      </div>
    </div>
  );
}
