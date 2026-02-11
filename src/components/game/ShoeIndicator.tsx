import { useGameStore } from '../../stores/game-store';

export function ShoeIndicator() {
  const { shoe } = useGameStore();

  const totalCards = shoe.cards.length + shoe.dealtCards.length;
  const remainingCards = shoe.cards.length;
  const percentRemaining = (remainingCards / totalCards) * 100;
  const cutCardPercent = (shoe.cutCardPosition / totalCards) * 100;

  // Determine if we're near the cut card (reshuffle coming)
  const nearCutCard = percentRemaining <= (100 - cutCardPercent) + 5;

  return (
    <div className="flex flex-col items-center">
      {/* Shoe container */}
      <div className="relative w-24 h-40 perspective-500">
        {/* Shoe box (3D effect) */}
        <div className="absolute inset-0 bg-gradient-to-b from-amber-900 to-amber-950 rounded-lg border-2 border-amber-800 shadow-xl overflow-hidden">
          {/* Inner shoe shadow */}
          <div className="absolute inset-1 bg-gradient-to-b from-gray-900 to-gray-950 rounded">
            {/* Cards stack */}
            <div
              className="absolute bottom-1 left-1 right-1 bg-gradient-to-t from-blue-800 to-blue-700 rounded transition-all duration-500 ease-out"
              style={{
                height: `${Math.max(4, percentRemaining * 0.9)}%`,
              }}
            >
              {/* Card texture lines */}
              <div className="absolute inset-0 overflow-hidden rounded">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div
                    key={i}
                    className="absolute left-0 right-0 h-px bg-blue-900/50"
                    style={{ top: `${i * 5}%` }}
                  />
                ))}
              </div>

              {/* Shine effect */}
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-b from-white/20 to-transparent rounded-t" />
            </div>

            {/* Cut card indicator */}
            <div
              className="absolute left-1 right-1 h-1 bg-yellow-400 rounded shadow-lg shadow-yellow-400/50 z-10"
              style={{
                bottom: `${cutCardPercent * 0.9 + 1}%`,
              }}
            />

            {/* Empty indicator when very low */}
            {percentRemaining < 15 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-red-400 text-xs font-bold animate-pulse">
                  RESHUFFLE
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Top opening of shoe */}
        <div className="absolute -top-1 left-1 right-1 h-3 bg-gradient-to-b from-amber-800 to-amber-900 rounded-t-lg border-2 border-amber-700 border-b-0" />
      </div>

      {/* Info below shoe */}
      <div className="mt-3 text-center">
        <div className="text-white text-sm font-bold">
          {remainingCards} cards
        </div>
        <div className="text-gray-400 text-xs">
          {shoe.numDecks} deck{shoe.numDecks > 1 ? 's' : ''}
        </div>
        {nearCutCard && remainingCards > 0 && (
          <div className="mt-1 text-yellow-400 text-xs font-semibold animate-pulse">
            Cut card near
          </div>
        )}
      </div>
    </div>
  );
}
