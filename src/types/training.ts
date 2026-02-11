import type { Card } from './card';

export type TrainingMode = 'practice' | 'test' | 'speed-drill';

export interface CountState {
  runningCount: number;
  cardsDealt: number;
  decksRemaining: number;
}

export interface CardWithCountValue {
  card: Card;
  countValue: number;
}

export type BettingAdvantage = 'none' | 'slight' | 'moderate' | 'high';

export interface TrainingStats {
  roundsPlayed: number;
  correctCounts: number;
  incorrectCounts: number;
  accuracy: number;
}
