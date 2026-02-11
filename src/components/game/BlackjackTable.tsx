import { useGameStore } from '../../stores/game-store';
import { DealerHand } from './Hand';
import { PlayerSeat } from './PlayerSeat';
import { ActionButtons } from './ActionButtons';
import { ShoeIndicator } from './ShoeIndicator';
import type { PlayerAction } from '../../types';

interface BlackjackTableProps {
  showCountValues?: boolean;
}

export function BlackjackTable({ showCountValues = false }: BlackjackTableProps) {
  const {
    players,
    dealer,
    phase,
    activePlayerIndex,
    activeHandIndex,
    humanPlayerIndex,
    playerHit,
    playerStand,
    playerDouble,
    playerSplit,
    getAvailableActions,
  } = useGameStore();

  const availableActions = getAvailableActions();
  const isHumanTurn = phase === 'player-turns' && activePlayerIndex === humanPlayerIndex;

  const handleAction = (action: PlayerAction) => {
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
  };

  return (
    <div className="flex items-start gap-8 p-8">
      {/* Shoe on the left */}
      <div className="flex-shrink-0">
        <ShoeIndicator />
      </div>

      {/* Main table area */}
      <div className="flex flex-col items-center gap-8 flex-1">
        {/* Dealer area */}
        <div className="mb-4">
          <DealerHand
            cards={dealer.cards}
            showCountValues={showCountValues}
            isBusted={dealer.isBusted}
          />
        </div>

        {/* Table felt */}
        <div className="w-full max-w-4xl bg-green-800 rounded-[100px] border-8 border-amber-900 shadow-2xl p-8">
        {/* Players */}
        <div className="flex justify-center gap-4 flex-wrap">
          {players.map((player, index) => (
            <PlayerSeat
              key={player.id}
              player={player}
              isActive={phase === 'player-turns' && index === activePlayerIndex}
              activeHandIndex={activeHandIndex}
              showCountValues={showCountValues}
            />
          ))}
        </div>

        {/* Action buttons */}
        {isHumanTurn && (
          <div className="mt-8">
            <ActionButtons
              availableActions={availableActions}
              onAction={handleAction}
            />
          </div>
        )}

        {/* Phase indicator */}
        {phase !== 'player-turns' && phase !== 'betting' && (
          <div className="mt-8 text-center">
            <span className="px-4 py-2 bg-black/30 rounded-full text-white text-sm">
              {phase === 'dealing' && 'Dealing cards...'}
              {phase === 'dealer-turn' && 'Dealer is playing...'}
              {phase === 'payout' && 'Resolving bets...'}
              {phase === 'between-rounds' && 'Round complete'}
            </span>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
