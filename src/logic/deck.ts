import type { Card, Shoe, Suit, Rank } from '../types';

const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
const RANKS: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

let cardIdCounter = 0;

export function createDeck(): Card[] {
  const cards: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      cards.push({
        suit,
        rank,
        id: `card-${++cardIdCounter}`,
        faceUp: true,
      });
    }
  }
  return cards;
}

export function createShoe(numDecks: number): Shoe {
  const cards: Card[] = [];
  for (let i = 0; i < numDecks; i++) {
    cards.push(...createDeck());
  }

  const shuffled = shuffle(cards);
  const cutCardPosition = Math.floor(shuffled.length * 0.75);

  return {
    cards: shuffled,
    dealtCards: [],
    numDecks,
    cutCardPosition,
  };
}

export function shuffle(cards: Card[]): Card[] {
  const shuffled = [...cards];
  // Fisher-Yates shuffle
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function shuffleShoe(shoe: Shoe): Shoe {
  const allCards = [...shoe.cards, ...shoe.dealtCards];
  const shuffled = shuffle(allCards);

  return {
    ...shoe,
    cards: shuffled,
    dealtCards: [],
    cutCardPosition: Math.floor(shuffled.length * 0.75),
  };
}

export function dealCard(shoe: Shoe, faceUp = true): { card: Card; shoe: Shoe } {
  if (shoe.cards.length === 0) {
    throw new Error('No cards left in shoe');
  }

  const [card, ...remainingCards] = shoe.cards;
  const dealtCard = { ...card, faceUp };

  return {
    card: dealtCard,
    shoe: {
      ...shoe,
      cards: remainingCards,
      dealtCards: [...shoe.dealtCards, dealtCard],
    },
  };
}

export function shouldReshuffle(shoe: Shoe): boolean {
  return shoe.dealtCards.length >= shoe.cutCardPosition;
}

export function getDecksRemaining(shoe: Shoe): number {
  const cardsRemaining = shoe.cards.length;
  return Math.max(0.5, cardsRemaining / 52);
}

export function getTotalCards(shoe: Shoe): number {
  return shoe.cards.length + shoe.dealtCards.length;
}
