import type { Card, Hand, DealerHand, GameResult } from '../types';

export function getCardValue(card: Card): number {
  if (card.rank === 'A') return 11;
  if (['K', 'Q', 'J'].includes(card.rank)) return 10;
  return parseInt(card.rank, 10);
}

export function calculateHandValue(cards: Card[]): number {
  let value = 0;
  let aces = 0;

  for (const card of cards) {
    if (!card.faceUp) continue;

    if (card.rank === 'A') {
      aces++;
      value += 11;
    } else if (['K', 'Q', 'J'].includes(card.rank)) {
      value += 10;
    } else {
      value += parseInt(card.rank, 10);
    }
  }

  // Convert aces from 11 to 1 if busting
  while (value > 21 && aces > 0) {
    value -= 10;
    aces--;
  }

  return value;
}

export function isSoft(cards: Card[]): boolean {
  let value = 0;
  let aces = 0;

  for (const card of cards) {
    if (!card.faceUp) continue;

    if (card.rank === 'A') {
      aces++;
      value += 11;
    } else if (['K', 'Q', 'J'].includes(card.rank)) {
      value += 10;
    } else {
      value += parseInt(card.rank, 10);
    }
  }

  // Check if we need to convert an ace
  let acesConverted = 0;
  while (value > 21 && acesConverted < aces) {
    value -= 10;
    acesConverted++;
  }

  // Soft if we have at least one ace still counting as 11
  return aces > 0 && acesConverted < aces && value <= 21;
}

export function isBusted(cards: Card[]): boolean {
  return calculateHandValue(cards) > 21;
}

export function isBlackjack(cards: Card[]): boolean {
  if (cards.length !== 2) return false;
  const value = calculateHandValue(cards);
  return value === 21;
}

export function canSplit(hand: Hand): boolean {
  if (hand.cards.length !== 2) return false;
  const [card1, card2] = hand.cards;
  // Can split if both cards have same rank OR both are 10-value
  if (card1.rank === card2.rank) return true;
  const tenValues = ['10', 'J', 'Q', 'K'];
  return tenValues.includes(card1.rank) && tenValues.includes(card2.rank);
}

export function canDoubleDown(hand: Hand): boolean {
  return hand.cards.length === 2 && !hand.isDoubled && !hand.isBusted;
}

export function createEmptyHand(bet = 0): Hand {
  return {
    cards: [],
    bet,
    isDoubled: false,
    isSplit: false,
    isStanding: false,
    isBusted: false,
    isBlackjack: false,
  };
}

export function createEmptyDealerHand(): DealerHand {
  return {
    cards: [],
    isStanding: false,
    isBusted: false,
  };
}

export function compareHands(playerHand: Hand, dealerHand: DealerHand): GameResult {
  if (playerHand.isBusted) return 'lose';
  if (playerHand.isBlackjack && dealerHand.cards.length === 2 && isBlackjack(dealerHand.cards)) {
    return 'push';
  }
  if (playerHand.isBlackjack) return 'blackjack';
  if (dealerHand.isBusted) return 'win';

  const playerValue = calculateHandValue(playerHand.cards);
  const dealerValue = calculateHandValue(dealerHand.cards);

  if (playerValue > dealerValue) return 'win';
  if (playerValue < dealerValue) return 'lose';
  return 'push';
}

export function calculatePayout(
  bet: number,
  result: GameResult,
  blackjackPays: number
): number {
  switch (result) {
    case 'blackjack':
      return bet * blackjackPays;
    case 'win':
      return bet;
    case 'push':
      return 0;
    case 'lose':
      return -bet;
  }
}
