import type { Card, Rank, BettingAdvantage, CardWithCountValue } from '../types';

// Hi-Lo counting system values
export const HI_LO_VALUES: Record<Rank, number> = {
  '2': 1,
  '3': 1,
  '4': 1,
  '5': 1,
  '6': 1,
  '7': 0,
  '8': 0,
  '9': 0,
  '10': -1,
  'J': -1,
  'Q': -1,
  'K': -1,
  'A': -1,
};

export function getCardCountValue(card: Card): number {
  return HI_LO_VALUES[card.rank];
}

export function calculateRunningCount(cards: Card[]): number {
  return cards.reduce((count, card) => count + getCardCountValue(card), 0);
}

export function calculateTrueCount(runningCount: number, decksRemaining: number): number {
  if (decksRemaining <= 0) return runningCount;
  return Math.round((runningCount / decksRemaining) * 10) / 10;
}

export function getBettingAdvantage(trueCount: number): BettingAdvantage {
  if (trueCount < 1) return 'none';
  if (trueCount < 2) return 'slight';
  if (trueCount < 4) return 'moderate';
  return 'high';
}

export function getCountExplanation(card: Card): string {
  const value = getCardCountValue(card);
  const rank = card.rank;

  if (value === 1) {
    return `${rank} is a low card (+1). Low cards favor the dealer because they're less likely to bust when hitting.`;
  } else if (value === -1) {
    return `${rank} is a high card (-1). High cards favor the player because they increase chances of blackjack and make doubling down more effective.`;
  } else {
    return `${rank} is a neutral card (0). Cards 7-9 don't significantly affect the advantage either way.`;
  }
}

export function getCardsWithCountValues(cards: Card[]): CardWithCountValue[] {
  return cards.map((card) => ({
    card,
    countValue: getCardCountValue(card),
  }));
}

export function getTrueCountExplanation(
  runningCount: number,
  decksRemaining: number
): string {
  const trueCount = calculateTrueCount(runningCount, decksRemaining);
  return `True Count = Running Count (${runningCount}) ÷ Decks Remaining (${decksRemaining.toFixed(1)}) = ${trueCount.toFixed(1)}`;
}

export function getBettingAdvice(trueCount: number): string {
  const advantage = getBettingAdvantage(trueCount);

  switch (advantage) {
    case 'none':
      return 'No advantage. Bet minimum.';
    case 'slight':
      return 'Slight advantage. Consider a small increase in bet.';
    case 'moderate':
      return 'Moderate advantage! Increase your bet 2-3x.';
    case 'high':
      return 'High advantage! This is a great time to bet big (4-5x minimum).';
  }
}

// Verify that Hi-Lo is a balanced system (full deck sums to 0)
export function verifyBalancedSystem(): boolean {
  let sum = 0;
  const ranks: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

  for (const rank of ranks) {
    // Each rank appears 4 times in a deck (one per suit)
    sum += HI_LO_VALUES[rank] * 4;
  }

  return sum === 0;
}
