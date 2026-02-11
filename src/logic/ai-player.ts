import type { Card, Hand, PlayerAction } from '../types';
import { getBasicStrategyAction } from './basic-strategy';

const AI_NAMES = [
  'Mike', 'Sarah', 'James', 'Emma', 'David', 'Lisa',
  'Tom', 'Kate', 'Chris', 'Amy', 'John', 'Jen',
];

const AI_AVATARS = ['🎰', '🃏', '🎲', '💰', '🍀', '⭐'];

export interface AIPlayerConfig {
  name: string;
  avatar: string;
  style: 'basic-strategy' | 'conservative' | 'aggressive' | 'random';
  decisionDelay: { min: number; max: number };
}

export function generateAIPlayerConfig(): AIPlayerConfig {
  const name = AI_NAMES[Math.floor(Math.random() * AI_NAMES.length)];
  const avatar = AI_AVATARS[Math.floor(Math.random() * AI_AVATARS.length)];

  // Most AI players follow basic strategy
  const styleRoll = Math.random();
  let style: AIPlayerConfig['style'];
  if (styleRoll < 0.7) {
    style = 'basic-strategy';
  } else if (styleRoll < 0.85) {
    style = 'conservative';
  } else if (styleRoll < 0.95) {
    style = 'aggressive';
  } else {
    style = 'random';
  }

  return {
    name,
    avatar,
    style,
    decisionDelay: { min: 1000, max: 3000 },
  };
}

export function getAIDecision(
  hand: Hand,
  dealerUpCard: Card,
  style: AIPlayerConfig['style'] = 'basic-strategy'
): PlayerAction {
  switch (style) {
    case 'basic-strategy':
      return getBasicStrategyAction(hand, dealerUpCard);

    case 'conservative':
      // Stands earlier, doesn't double as much
      const bsAction = getBasicStrategyAction(hand, dealerUpCard);
      if (bsAction === 'double' && Math.random() < 0.5) {
        return 'hit';
      }
      return bsAction;

    case 'aggressive':
      // Hits more, doubles more
      const baseAction = getBasicStrategyAction(hand, dealerUpCard);
      if (baseAction === 'stand' && Math.random() < 0.2) {
        return 'hit';
      }
      return baseAction;

    case 'random':
      // Makes occasional mistakes
      if (Math.random() < 0.3) {
        const actions: PlayerAction[] = ['hit', 'stand'];
        return actions[Math.floor(Math.random() * actions.length)];
      }
      return getBasicStrategyAction(hand, dealerUpCard);

    default:
      return getBasicStrategyAction(hand, dealerUpCard);
  }
}

export function getAIDecisionDelay(config: AIPlayerConfig): number {
  const { min, max } = config.decisionDelay;
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function shouldAILeave(): boolean {
  // 10% chance to leave between shuffles
  return Math.random() < 0.1;
}

export function shouldAIJoin(openSeats: number): boolean {
  if (openSeats === 0) return false;
  // Higher chance to join if more seats are open
  const joinChance = 0.15 * openSeats;
  return Math.random() < joinChance;
}

export function getRandomBet(bankroll: number): number {
  const minBet = 10;
  const maxBet = Math.min(100, bankroll * 0.1);
  const betOptions = [10, 15, 25, 50, 100].filter(
    (b) => b >= minBet && b <= maxBet
  );
  return betOptions[Math.floor(Math.random() * betOptions.length)] || minBet;
}
