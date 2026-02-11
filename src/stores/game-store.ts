import { create } from 'zustand';
import type {
  Shoe,
  Card,
  Player,
  Hand,
  DealerHand,
  GamePhase,
  GameRules,
  PlayerAction,
} from '../types';
import { DEFAULT_RULES } from '../types';
import { createShoe, dealCard, shuffleShoe, shouldReshuffle, getDecksRemaining } from '../logic/deck';
import {
  createEmptyHand,
  createEmptyDealerHand,
  calculateHandValue,
  isBusted,
  isBlackjack,
  canSplit,
  canDoubleDown,
  compareHands,
  calculatePayout,
} from '../logic/hand';
import { calculateRunningCount, calculateTrueCount } from '../logic/card-counting';

interface GameState {
  // Shoe
  shoe: Shoe;
  rules: GameRules;

  // Players
  players: Player[];
  dealer: DealerHand;
  humanPlayerIndex: number;

  // Game flow
  phase: GamePhase;
  activePlayerIndex: number;
  activeHandIndex: number;

  // Round tracking
  roundNumber: number;
  cardsDealtThisRound: Card[];

  // Card counting (for training)
  runningCount: number;
  trueCount: number;

  // Actions
  initGame: (numDecks?: number) => void;
  addPlayer: (name: string, isHuman: boolean, seatPosition: number) => void;
  removePlayer: (playerId: string) => void;
  placeBet: (playerId: string, amount: number) => void;
  startRound: () => void;
  dealInitialCards: () => void;
  playerHit: () => void;
  playerStand: () => void;
  playerDouble: () => void;
  playerSplit: () => void;
  nextHand: () => void;
  playDealerHand: () => void;
  resolveBets: () => void;
  nextRound: () => void;
  reshuffleDeck: () => void;
  skipBlackjacks: () => void;

  // Getters
  getActivePlayer: () => Player | null;
  getActiveHand: () => Hand | null;
  getAvailableActions: () => PlayerAction[];
  getHumanPlayer: () => Player | null;
}

let playerIdCounter = 0;

export const useGameStore = create<GameState>((set, get) => ({
  shoe: createShoe(6),
  rules: DEFAULT_RULES,
  players: [],
  dealer: createEmptyDealerHand(),
  humanPlayerIndex: -1,
  phase: 'betting',
  activePlayerIndex: 0,
  activeHandIndex: 0,
  roundNumber: 0,
  cardsDealtThisRound: [],
  runningCount: 0,
  trueCount: 0,

  initGame: (numDecks = 6) => {
    set({
      shoe: createShoe(numDecks),
      rules: { ...DEFAULT_RULES, numDecks },
      players: [],
      dealer: createEmptyDealerHand(),
      humanPlayerIndex: -1,
      phase: 'betting',
      activePlayerIndex: 0,
      activeHandIndex: 0,
      roundNumber: 0,
      cardsDealtThisRound: [],
      runningCount: 0,
      trueCount: 0,
    });
  },

  addPlayer: (name: string, isHuman: boolean, seatPosition: number) => {
    const newPlayer: Player = {
      id: `player-${++playerIdCounter}`,
      name,
      isHuman,
      hands: [createEmptyHand()],
      bankroll: 1000,
      seatPosition,
    };

    set((state) => {
      const newPlayers = [...state.players, newPlayer].sort(
        (a, b) => a.seatPosition - b.seatPosition
      );
      const humanIndex = newPlayers.findIndex((p) => p.isHuman);
      return {
        players: newPlayers,
        humanPlayerIndex: humanIndex,
      };
    });
  },

  removePlayer: (playerId: string) => {
    set((state) => {
      const newPlayers = state.players.filter((p) => p.id !== playerId);
      const humanIndex = newPlayers.findIndex((p) => p.isHuman);
      return {
        players: newPlayers,
        humanPlayerIndex: humanIndex,
      };
    });
  },

  placeBet: (playerId: string, amount: number) => {
    set((state) => ({
      players: state.players.map((p) =>
        p.id === playerId
          ? { ...p, hands: [{ ...p.hands[0], bet: amount }] }
          : p
      ),
    }));
  },

  startRound: () => {
    const state = get();

    // Reset hands for all players
    const updatedPlayers = state.players.map((p) => ({
      ...p,
      hands: [createEmptyHand(p.hands[0]?.bet || 10)],
    }));

    set({
      players: updatedPlayers,
      dealer: createEmptyDealerHand(),
      phase: 'dealing',
      activePlayerIndex: 0,
      activeHandIndex: 0,
      roundNumber: state.roundNumber + 1,
      cardsDealtThisRound: [],
    });

    // Immediately deal cards
    get().dealInitialCards();
  },

  dealInitialCards: () => {
    let state = get();
    let currentShoe = state.shoe;
    let updatedPlayers = [...state.players];
    let dealerCards: Card[] = [];
    const dealtCards: Card[] = [];

    // Deal first card to each player
    for (let i = 0; i < updatedPlayers.length; i++) {
      const result = dealCard(currentShoe, true);
      currentShoe = result.shoe;
      dealtCards.push(result.card);
      updatedPlayers[i] = {
        ...updatedPlayers[i],
        hands: [
          {
            ...updatedPlayers[i].hands[0],
            cards: [...updatedPlayers[i].hands[0].cards, result.card],
          },
        ],
      };
    }

    // Deal first card to dealer (face up)
    let dealerResult = dealCard(currentShoe, true);
    currentShoe = dealerResult.shoe;
    dealerCards.push(dealerResult.card);
    dealtCards.push(dealerResult.card);

    // Deal second card to each player
    for (let i = 0; i < updatedPlayers.length; i++) {
      const result = dealCard(currentShoe, true);
      currentShoe = result.shoe;
      dealtCards.push(result.card);
      updatedPlayers[i] = {
        ...updatedPlayers[i],
        hands: [
          {
            ...updatedPlayers[i].hands[0],
            cards: [...updatedPlayers[i].hands[0].cards, result.card],
          },
        ],
      };
    }

    // Deal second card to dealer (face down)
    dealerResult = dealCard(currentShoe, false);
    currentShoe = dealerResult.shoe;
    dealerCards.push(dealerResult.card);
    // Don't add to dealtCards yet - it's face down

    // Check for blackjacks
    updatedPlayers = updatedPlayers.map((player) => ({
      ...player,
      hands: player.hands.map((hand) => ({
        ...hand,
        isBlackjack: isBlackjack(hand.cards),
      })),
    }));

    // Calculate running count from face-up cards
    const runningCount = calculateRunningCount(dealtCards);
    const decksRemaining = getDecksRemaining(currentShoe);
    const trueCount = calculateTrueCount(runningCount, decksRemaining);

    set({
      shoe: currentShoe,
      players: updatedPlayers,
      dealer: { ...state.dealer, cards: dealerCards },
      phase: 'player-turns',
      activePlayerIndex: 0,
      activeHandIndex: 0,
      cardsDealtThisRound: dealtCards,
      runningCount,
      trueCount,
    });

    // Skip players with blackjack
    get().skipBlackjacks();
  },

  skipBlackjacks: () => {
    const state = get();
    let { activePlayerIndex, activeHandIndex } = state;

    while (activePlayerIndex < state.players.length) {
      const player = state.players[activePlayerIndex];
      const hand = player.hands[activeHandIndex];

      if (hand.isBlackjack || hand.isStanding || hand.isBusted) {
        activeHandIndex++;
        if (activeHandIndex >= player.hands.length) {
          activeHandIndex = 0;
          activePlayerIndex++;
        }
      } else {
        break;
      }
    }

    if (activePlayerIndex >= state.players.length) {
      set({ phase: 'dealer-turn', activePlayerIndex: 0, activeHandIndex: 0 });
      get().playDealerHand();
    } else {
      set({ activePlayerIndex, activeHandIndex });
    }
  },

  playerHit: () => {
    const state = get();
    const player = state.players[state.activePlayerIndex];
    if (!player) return;

    const result = dealCard(state.shoe, true);
    const newCards = [...player.hands[state.activeHandIndex].cards, result.card];
    const busted = isBusted(newCards);

    const updatedHand = {
      ...player.hands[state.activeHandIndex],
      cards: newCards,
      isBusted: busted,
    };

    const updatedHands = [...player.hands];
    updatedHands[state.activeHandIndex] = updatedHand;

    const updatedPlayer = { ...player, hands: updatedHands };
    const updatedPlayers = [...state.players];
    updatedPlayers[state.activePlayerIndex] = updatedPlayer;

    // Update count
    const newDealtCards = [...state.cardsDealtThisRound, result.card];
    const runningCount = calculateRunningCount(newDealtCards);
    const decksRemaining = getDecksRemaining(result.shoe);
    const trueCount = calculateTrueCount(runningCount, decksRemaining);

    set({
      shoe: result.shoe,
      players: updatedPlayers,
      cardsDealtThisRound: newDealtCards,
      runningCount,
      trueCount,
    });

    if (busted) {
      get().nextHand();
    }
  },

  playerStand: () => {
    const state = get();
    const player = state.players[state.activePlayerIndex];
    if (!player) return;

    const updatedHand = {
      ...player.hands[state.activeHandIndex],
      isStanding: true,
    };

    const updatedHands = [...player.hands];
    updatedHands[state.activeHandIndex] = updatedHand;

    const updatedPlayer = { ...player, hands: updatedHands };
    const updatedPlayers = [...state.players];
    updatedPlayers[state.activePlayerIndex] = updatedPlayer;

    set({ players: updatedPlayers });
    get().nextHand();
  },

  playerDouble: () => {
    const state = get();
    const player = state.players[state.activePlayerIndex];
    if (!player) return;

    const hand = player.hands[state.activeHandIndex];
    const result = dealCard(state.shoe, true);
    const newCards = [...hand.cards, result.card];
    const busted = isBusted(newCards);

    const updatedHand = {
      ...hand,
      cards: newCards,
      bet: hand.bet * 2,
      isDoubled: true,
      isBusted: busted,
      isStanding: !busted,
    };

    const updatedHands = [...player.hands];
    updatedHands[state.activeHandIndex] = updatedHand;

    const updatedPlayer = {
      ...player,
      hands: updatedHands,
      bankroll: player.bankroll - hand.bet,
    };
    const updatedPlayers = [...state.players];
    updatedPlayers[state.activePlayerIndex] = updatedPlayer;

    // Update count
    const newDealtCards = [...state.cardsDealtThisRound, result.card];
    const runningCount = calculateRunningCount(newDealtCards);
    const decksRemaining = getDecksRemaining(result.shoe);
    const trueCount = calculateTrueCount(runningCount, decksRemaining);

    set({
      shoe: result.shoe,
      players: updatedPlayers,
      cardsDealtThisRound: newDealtCards,
      runningCount,
      trueCount,
    });

    get().nextHand();
  },

  playerSplit: () => {
    const state = get();
    const player = state.players[state.activePlayerIndex];
    if (!player) return;

    const hand = player.hands[state.activeHandIndex];
    if (!canSplit(hand)) return;

    // Deal one card to each new hand
    let currentShoe = state.shoe;
    const result1 = dealCard(currentShoe, true);
    currentShoe = result1.shoe;
    const result2 = dealCard(currentShoe, true);
    currentShoe = result2.shoe;

    const newHand1: Hand = {
      cards: [hand.cards[0], result1.card],
      bet: hand.bet,
      isDoubled: false,
      isSplit: true,
      isStanding: false,
      isBusted: false,
      isBlackjack: false,
    };

    const newHand2: Hand = {
      cards: [hand.cards[1], result2.card],
      bet: hand.bet,
      isDoubled: false,
      isSplit: true,
      isStanding: false,
      isBusted: false,
      isBlackjack: false,
    };

    const updatedHands = [...player.hands];
    updatedHands[state.activeHandIndex] = newHand1;
    updatedHands.splice(state.activeHandIndex + 1, 0, newHand2);

    const updatedPlayer = {
      ...player,
      hands: updatedHands,
      bankroll: player.bankroll - hand.bet,
    };
    const updatedPlayers = [...state.players];
    updatedPlayers[state.activePlayerIndex] = updatedPlayer;

    // Update count
    const newDealtCards = [...state.cardsDealtThisRound, result1.card, result2.card];
    const runningCount = calculateRunningCount(newDealtCards);
    const decksRemaining = getDecksRemaining(currentShoe);
    const trueCount = calculateTrueCount(runningCount, decksRemaining);

    set({
      shoe: currentShoe,
      players: updatedPlayers,
      cardsDealtThisRound: newDealtCards,
      runningCount,
      trueCount,
    });
  },

  nextHand: () => {
    const state = get();
    let { activePlayerIndex, activeHandIndex } = state;

    activeHandIndex++;
    if (activeHandIndex >= state.players[activePlayerIndex]?.hands.length) {
      activeHandIndex = 0;
      activePlayerIndex++;
    }

    // Skip completed hands
    while (activePlayerIndex < state.players.length) {
      const player = state.players[activePlayerIndex];
      const hand = player?.hands[activeHandIndex];

      if (!hand || hand.isBlackjack || hand.isStanding || hand.isBusted) {
        activeHandIndex++;
        if (activeHandIndex >= (player?.hands.length || 0)) {
          activeHandIndex = 0;
          activePlayerIndex++;
        }
      } else {
        break;
      }
    }

    if (activePlayerIndex >= state.players.length) {
      set({ phase: 'dealer-turn', activePlayerIndex: 0, activeHandIndex: 0 });
      get().playDealerHand();
    } else {
      set({ activePlayerIndex, activeHandIndex });
    }
  },

  playDealerHand: () => {
    const state = get();
    let currentShoe = state.shoe;
    let dealerCards = [...state.dealer.cards];
    let dealtCards = [...state.cardsDealtThisRound];

    // Flip hole card
    dealerCards[1] = { ...dealerCards[1], faceUp: true };
    dealtCards.push(dealerCards[1]);

    // Dealer hits on 16 or less, stands on 17+
    // Also hits soft 17 if rules specify
    while (true) {
      const value = calculateHandValue(dealerCards);
      const soft = dealerCards.some((c) => c.rank === 'A') &&
        dealerCards.reduce((sum, c) => {
          if (c.rank === 'A') return sum + 11;
          if (['K', 'Q', 'J'].includes(c.rank)) return sum + 10;
          return sum + parseInt(c.rank, 10);
        }, 0) <= 21;

      if (value > 21) break; // Busted
      if (value > 17) break; // Must stand
      if (value === 17 && (!soft || !state.rules.dealerHitsOnSoft17)) break;

      // Hit
      const result = dealCard(currentShoe, true);
      currentShoe = result.shoe;
      dealerCards.push(result.card);
      dealtCards.push(result.card);
    }

    const dealerValue = calculateHandValue(dealerCards);
    const runningCount = calculateRunningCount(dealtCards);
    const decksRemaining = getDecksRemaining(currentShoe);
    const trueCount = calculateTrueCount(runningCount, decksRemaining);

    set({
      shoe: currentShoe,
      dealer: {
        cards: dealerCards,
        isStanding: dealerValue <= 21,
        isBusted: dealerValue > 21,
      },
      cardsDealtThisRound: dealtCards,
      runningCount,
      trueCount,
      phase: 'payout',
    });

    get().resolveBets();
  },

  resolveBets: () => {
    const state = get();

    const updatedPlayers = state.players.map((player) => {
      let bankrollChange = 0;

      player.hands.forEach((hand) => {
        const result = compareHands(hand, state.dealer);
        const payout = calculatePayout(hand.bet, result, state.rules.blackjackPays);
        bankrollChange += payout + (result !== 'lose' ? hand.bet : 0);
      });

      return {
        ...player,
        bankroll: player.bankroll + bankrollChange,
      };
    });

    set({
      players: updatedPlayers,
      phase: 'between-rounds',
    });
  },

  nextRound: () => {
    const state = get();

    if (shouldReshuffle(state.shoe)) {
      get().reshuffleDeck();
    }

    set({ phase: 'betting' });
  },

  reshuffleDeck: () => {
    const state = get();
    set({
      shoe: shuffleShoe(state.shoe),
      runningCount: 0,
      trueCount: 0,
      cardsDealtThisRound: [],
    });
  },

  getActivePlayer: () => {
    const state = get();
    return state.players[state.activePlayerIndex] || null;
  },

  getActiveHand: () => {
    const state = get();
    const player = state.players[state.activePlayerIndex];
    return player?.hands[state.activeHandIndex] || null;
  },

  getAvailableActions: (): PlayerAction[] => {
    const state = get();
    const hand = get().getActiveHand();
    if (!hand || state.phase !== 'player-turns') return [];

    const actions: PlayerAction[] = ['hit', 'stand'];

    if (canDoubleDown(hand)) {
      actions.push('double');
    }

    if (canSplit(hand)) {
      actions.push('split');
    }

    return actions;
  },

  getHumanPlayer: () => {
    const state = get();
    return state.players[state.humanPlayerIndex] || null;
  },
}));
