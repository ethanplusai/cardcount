import type { Card, Hand, PlayerAction } from '../types';
import { calculateHandValue, isSoft, canSplit, canDoubleDown } from './hand';

type StrategyAction = 'H' | 'S' | 'D' | 'P' | 'Ds' | 'Rh' | 'Rs' | 'Ph';

// H = Hit, S = Stand, D = Double (else Hit), P = Split
// Ds = Double (else Stand), Rh = Surrender (else Hit), Rs = Surrender (else Stand)
// Ph = Split if Double After Split allowed (else Hit)

// Hard totals: player hand vs dealer upcard (2-10, A)
const HARD_STRATEGY: Record<number, Record<string, StrategyAction>> = {
  5: { '2': 'H', '3': 'H', '4': 'H', '5': 'H', '6': 'H', '7': 'H', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
  6: { '2': 'H', '3': 'H', '4': 'H', '5': 'H', '6': 'H', '7': 'H', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
  7: { '2': 'H', '3': 'H', '4': 'H', '5': 'H', '6': 'H', '7': 'H', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
  8: { '2': 'H', '3': 'H', '4': 'H', '5': 'H', '6': 'H', '7': 'H', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
  9: { '2': 'H', '3': 'D', '4': 'D', '5': 'D', '6': 'D', '7': 'H', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
  10: { '2': 'D', '3': 'D', '4': 'D', '5': 'D', '6': 'D', '7': 'D', '8': 'D', '9': 'D', '10': 'H', 'A': 'H' },
  11: { '2': 'D', '3': 'D', '4': 'D', '5': 'D', '6': 'D', '7': 'D', '8': 'D', '9': 'D', '10': 'D', 'A': 'D' },
  12: { '2': 'H', '3': 'H', '4': 'S', '5': 'S', '6': 'S', '7': 'H', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
  13: { '2': 'S', '3': 'S', '4': 'S', '5': 'S', '6': 'S', '7': 'H', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
  14: { '2': 'S', '3': 'S', '4': 'S', '5': 'S', '6': 'S', '7': 'H', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
  15: { '2': 'S', '3': 'S', '4': 'S', '5': 'S', '6': 'S', '7': 'H', '8': 'H', '9': 'H', '10': 'Rh', 'A': 'Rh' },
  16: { '2': 'S', '3': 'S', '4': 'S', '5': 'S', '6': 'S', '7': 'H', '8': 'H', '9': 'Rh', '10': 'Rh', 'A': 'Rh' },
  17: { '2': 'S', '3': 'S', '4': 'S', '5': 'S', '6': 'S', '7': 'S', '8': 'S', '9': 'S', '10': 'S', 'A': 'Rs' },
  18: { '2': 'S', '3': 'S', '4': 'S', '5': 'S', '6': 'S', '7': 'S', '8': 'S', '9': 'S', '10': 'S', 'A': 'S' },
  19: { '2': 'S', '3': 'S', '4': 'S', '5': 'S', '6': 'S', '7': 'S', '8': 'S', '9': 'S', '10': 'S', 'A': 'S' },
  20: { '2': 'S', '3': 'S', '4': 'S', '5': 'S', '6': 'S', '7': 'S', '8': 'S', '9': 'S', '10': 'S', 'A': 'S' },
  21: { '2': 'S', '3': 'S', '4': 'S', '5': 'S', '6': 'S', '7': 'S', '8': 'S', '9': 'S', '10': 'S', 'A': 'S' },
};

// Soft totals (A + X): total vs dealer upcard
const SOFT_STRATEGY: Record<number, Record<string, StrategyAction>> = {
  13: { '2': 'H', '3': 'H', '4': 'H', '5': 'D', '6': 'D', '7': 'H', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
  14: { '2': 'H', '3': 'H', '4': 'H', '5': 'D', '6': 'D', '7': 'H', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
  15: { '2': 'H', '3': 'H', '4': 'D', '5': 'D', '6': 'D', '7': 'H', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
  16: { '2': 'H', '3': 'H', '4': 'D', '5': 'D', '6': 'D', '7': 'H', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
  17: { '2': 'H', '3': 'D', '4': 'D', '5': 'D', '6': 'D', '7': 'H', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
  18: { '2': 'Ds', '3': 'Ds', '4': 'Ds', '5': 'Ds', '6': 'Ds', '7': 'S', '8': 'S', '9': 'H', '10': 'H', 'A': 'H' },
  19: { '2': 'S', '3': 'S', '4': 'S', '5': 'S', '6': 'Ds', '7': 'S', '8': 'S', '9': 'S', '10': 'S', 'A': 'S' },
  20: { '2': 'S', '3': 'S', '4': 'S', '5': 'S', '6': 'S', '7': 'S', '8': 'S', '9': 'S', '10': 'S', 'A': 'S' },
  21: { '2': 'S', '3': 'S', '4': 'S', '5': 'S', '6': 'S', '7': 'S', '8': 'S', '9': 'S', '10': 'S', 'A': 'S' },
};

// Pairs: pair rank vs dealer upcard
const PAIR_STRATEGY: Record<string, Record<string, StrategyAction>> = {
  'A': { '2': 'P', '3': 'P', '4': 'P', '5': 'P', '6': 'P', '7': 'P', '8': 'P', '9': 'P', '10': 'P', 'A': 'P' },
  '10': { '2': 'S', '3': 'S', '4': 'S', '5': 'S', '6': 'S', '7': 'S', '8': 'S', '9': 'S', '10': 'S', 'A': 'S' },
  '9': { '2': 'P', '3': 'P', '4': 'P', '5': 'P', '6': 'P', '7': 'S', '8': 'P', '9': 'P', '10': 'S', 'A': 'S' },
  '8': { '2': 'P', '3': 'P', '4': 'P', '5': 'P', '6': 'P', '7': 'P', '8': 'P', '9': 'P', '10': 'P', 'A': 'P' },
  '7': { '2': 'P', '3': 'P', '4': 'P', '5': 'P', '6': 'P', '7': 'P', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
  '6': { '2': 'Ph', '3': 'P', '4': 'P', '5': 'P', '6': 'P', '7': 'H', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
  '5': { '2': 'D', '3': 'D', '4': 'D', '5': 'D', '6': 'D', '7': 'D', '8': 'D', '9': 'D', '10': 'H', 'A': 'H' },
  '4': { '2': 'H', '3': 'H', '4': 'H', '5': 'Ph', '6': 'Ph', '7': 'H', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
  '3': { '2': 'Ph', '3': 'Ph', '4': 'P', '5': 'P', '6': 'P', '7': 'P', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
  '2': { '2': 'Ph', '3': 'Ph', '4': 'P', '5': 'P', '6': 'P', '7': 'P', '8': 'H', '9': 'H', '10': 'H', 'A': 'H' },
};

function getDealerUpCardKey(card: Card): string {
  if (['J', 'Q', 'K'].includes(card.rank)) return '10';
  return card.rank;
}

function convertStrategyAction(
  action: StrategyAction,
  hand: Hand,
  canDAS: boolean = true
): PlayerAction {
  switch (action) {
    case 'H':
      return 'hit';
    case 'S':
      return 'stand';
    case 'D':
      return canDoubleDown(hand) ? 'double' : 'hit';
    case 'Ds':
      return canDoubleDown(hand) ? 'double' : 'stand';
    case 'P':
      return canSplit(hand) ? 'split' : 'hit';
    case 'Ph':
      return canSplit(hand) && canDAS ? 'split' : 'hit';
    case 'Rh':
      return 'hit'; // Surrender not implemented
    case 'Rs':
      return 'stand'; // Surrender not implemented
    default:
      return 'stand';
  }
}

export function getBasicStrategyAction(
  hand: Hand,
  dealerUpCard: Card,
  canDoubleAfterSplit = true
): PlayerAction {
  const value = calculateHandValue(hand.cards);
  const soft = isSoft(hand.cards);
  const dealerKey = getDealerUpCardKey(dealerUpCard);

  // Check for pair
  if (hand.cards.length === 2) {
    const rank1 = hand.cards[0].rank;
    const rank2 = hand.cards[1].rank;

    // Normalize 10-value cards
    const normalizedRank1 = ['J', 'Q', 'K'].includes(rank1) ? '10' : rank1;
    const normalizedRank2 = ['J', 'Q', 'K'].includes(rank2) ? '10' : rank2;

    if (normalizedRank1 === normalizedRank2 && PAIR_STRATEGY[normalizedRank1]) {
      const action = PAIR_STRATEGY[normalizedRank1][dealerKey];
      if (action) {
        return convertStrategyAction(action, hand, canDoubleAfterSplit);
      }
    }
  }

  // Check for soft hand
  if (soft && SOFT_STRATEGY[value]) {
    const action = SOFT_STRATEGY[value][dealerKey];
    if (action) {
      return convertStrategyAction(action, hand, canDoubleAfterSplit);
    }
  }

  // Hard hand
  const hardValue = Math.min(21, Math.max(5, value));
  if (HARD_STRATEGY[hardValue]) {
    const action = HARD_STRATEGY[hardValue][dealerKey];
    if (action) {
      return convertStrategyAction(action, hand, canDoubleAfterSplit);
    }
  }

  // Default to stand
  return 'stand';
}

export function getStrategyExplanation(
  hand: Hand,
  dealerUpCard: Card,
  action: PlayerAction
): string {
  const value = calculateHandValue(hand.cards);
  const soft = isSoft(hand.cards);
  const dealerValue = getDealerUpCardKey(dealerUpCard);

  const handDesc = soft ? `soft ${value}` : `${value}`;
  const dealerDesc = dealerUpCard.rank === 'A' ? 'Ace' : dealerValue;

  switch (action) {
    case 'hit':
      return `With ${handDesc} vs dealer ${dealerDesc}, hit to improve your hand.`;
    case 'stand':
      return `With ${handDesc} vs dealer ${dealerDesc}, stand and let the dealer play.`;
    case 'double':
      return `With ${handDesc} vs dealer ${dealerDesc}, double down for maximum value.`;
    case 'split':
      return `With a pair vs dealer ${dealerDesc}, split to create two hands.`;
    default:
      return '';
  }
}
