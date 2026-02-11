import type { Hand as HandType, Card as CardType } from '../../types';
import { Card } from '../common/Card';
import { calculateHandValue } from '../../logic/hand';

interface HandProps {
  hand: HandType;
  showCountValues?: boolean;
  isActive?: boolean;
  showTotal?: boolean;
}

export function Hand({ hand, showCountValues = false, isActive = false, showTotal = true }: HandProps) {
  const value = calculateHandValue(hand.cards);

  return (
    <div className={`flex flex-col items-center ${isActive ? 'scale-105' : ''}`}>
      <div className="flex -space-x-8">
        {hand.cards.map((card, index) => (
          <div
            key={card.id}
            className="transition-transform"
            style={{ zIndex: index }}
          >
            <Card card={card} showCountValue={showCountValues} size="medium" />
          </div>
        ))}
      </div>

      {showTotal && hand.cards.length > 0 && (
        <div
          className={`mt-2 px-3 py-1 rounded-full text-sm font-bold ${
            hand.isBusted
              ? 'bg-red-600 text-white'
              : hand.isBlackjack
                ? 'bg-yellow-500 text-black'
                : isActive
                  ? 'bg-white text-black'
                  : 'bg-gray-800 text-white'
          }`}
        >
          {hand.isBusted ? 'BUST' : hand.isBlackjack ? 'BLACKJACK!' : value}
        </div>
      )}
    </div>
  );
}

interface DealerHandProps {
  cards: CardType[];
  showCountValues?: boolean;
  isBusted?: boolean;
}

export function DealerHand({ cards, showCountValues = false, isBusted = false }: DealerHandProps) {
  const allFaceUp = cards.every((c) => c.faceUp);
  const value = calculateHandValue(cards);

  return (
    <div className="flex flex-col items-center">
      <div className="text-white text-sm font-semibold mb-2 uppercase tracking-wider">
        Dealer
      </div>
      <div className="flex -space-x-8">
        {cards.map((card, index) => (
          <div
            key={card.id}
            className="transition-transform"
            style={{ zIndex: index }}
          >
            <Card card={card} showCountValue={showCountValues && card.faceUp} size="medium" />
          </div>
        ))}
      </div>

      {cards.length > 0 && allFaceUp && (
        <div
          className={`mt-2 px-3 py-1 rounded-full text-sm font-bold ${
            isBusted ? 'bg-red-600 text-white' : 'bg-gray-800 text-white'
          }`}
        >
          {isBusted ? 'BUST' : value}
        </div>
      )}
    </div>
  );
}
