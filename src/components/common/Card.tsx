import type { Card as CardType } from '../../types';
import { getCardCountValue } from '../../logic/card-counting';

interface CardProps {
  card: CardType;
  showCountValue?: boolean;
  size?: 'small' | 'medium' | 'large';
}

const suitSymbols: Record<string, string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
};

const suitColors: Record<string, string> = {
  hearts: 'text-red-600',
  diamonds: 'text-red-600',
  clubs: 'text-gray-900',
  spades: 'text-gray-900',
};

const sizeClasses = {
  small: 'w-12 h-16 text-xs',
  medium: 'w-16 h-22 text-sm',
  large: 'w-20 h-28 text-base',
};

export function Card({ card, showCountValue = false, size = 'medium' }: CardProps) {
  const countValue = getCardCountValue(card);

  if (!card.faceUp) {
    return (
      <div
        className={`${sizeClasses[size]} rounded-lg bg-blue-800 border-2 border-blue-900 shadow-lg flex items-center justify-center`}
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(255,255,255,0.1) 5px, rgba(255,255,255,0.1) 10px)',
        }}
      >
        <div className="w-8 h-10 border-2 border-blue-600 rounded" />
      </div>
    );
  }

  return (
    <div className="relative">
      <div
        className={`${sizeClasses[size]} ${suitColors[card.suit]} rounded-lg bg-white border border-gray-300 shadow-lg flex flex-col justify-between p-1.5`}
      >
        <div className="flex flex-col items-start leading-none">
          <span className="font-bold">{card.rank}</span>
          <span className="text-lg">{suitSymbols[card.suit]}</span>
        </div>
        <div className="flex flex-col items-end leading-none rotate-180">
          <span className="font-bold">{card.rank}</span>
          <span className="text-lg">{suitSymbols[card.suit]}</span>
        </div>
      </div>

      {showCountValue && (
        <div
          className={`absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-md ${
            countValue === 1
              ? 'bg-green-500'
              : countValue === -1
                ? 'bg-red-500'
                : 'bg-gray-500'
          }`}
        >
          {countValue > 0 ? `+${countValue}` : countValue}
        </div>
      )}
    </div>
  );
}
