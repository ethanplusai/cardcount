import type { Card } from './card';

export interface Hand {
  cards: Card[];
  bet: number;
  isDoubled: boolean;
  isSplit: boolean;
  isStanding: boolean;
  isBusted: boolean;
  isBlackjack: boolean;
}

export interface Player {
  id: string;
  name: string;
  isHuman: boolean;
  hands: Hand[];
  bankroll: number;
  seatPosition: number;
  avatar?: string;
}

export interface DealerHand {
  cards: Card[];
  isStanding: boolean;
  isBusted: boolean;
}

export type PlayerAction = 'hit' | 'stand' | 'double' | 'split' | 'surrender';

export type GamePhase =
  | 'betting'
  | 'dealing'
  | 'player-turns'
  | 'dealer-turn'
  | 'payout'
  | 'between-rounds';

export type GameResult = 'win' | 'lose' | 'push' | 'blackjack';

export interface GameRules {
  numDecks: number;
  dealerHitsOnSoft17: boolean;
  blackjackPays: number;
  canDoubleAfterSplit: boolean;
  canResplitAces: boolean;
  surrenderAllowed: boolean;
  reshuffleThreshold: number;
}

export const DEFAULT_RULES: GameRules = {
  numDecks: 6,
  dealerHitsOnSoft17: true,
  blackjackPays: 1.5,
  canDoubleAfterSplit: true,
  canResplitAces: false,
  surrenderAllowed: false,
  reshuffleThreshold: 0.75,
};
