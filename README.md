# Blackjack Card Counting Trainer

A React/TypeScript web app that teaches the Hi-Lo card counting system through realistic blackjack simulation.

![Blackjack Table](https://img.shields.io/badge/React-18-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-4-blue)

## Quick Start

```bash
npm install
npm run dev
```

Then open http://localhost:5173

## Features

### Blackjack Game
- Full blackjack with Hit, Stand, Double Down, Split
- 6-deck shoe with visual indicator showing cards remaining
- Yellow cut card marks reshuffle point (~75%)
- Adjustable betting ($5 - $500)

### AI Players
- 2-4 AI players join automatically
- They follow basic strategy with realistic timing (1-3 sec decisions)
- Different play styles (conservative, aggressive, random mistakes)

### Training Modes

| Mode | Description |
|------|-------------|
| **Practice** | Count is visible, cards show +1/0/-1 badges |
| **Test** | Count is hidden, verify your count after each round |
| **Speed Drill** | Rapid card flashing to build counting speed |

### Hi-Lo Card Counting System

| Cards | Value | Why |
|-------|-------|-----|
| 2-6 | +1 | Low cards favor dealer (less likely to bust) |
| 7-9 | 0 | Neutral |
| 10, J, Q, K, A | -1 | High cards favor player (blackjacks, doubles) |

**True Count** = Running Count ÷ Decks Remaining

When true count is +2 or higher → increase your bet!

## Project Structure

```
src/
├── components/
│   ├── common/
│   │   └── Card.tsx           # Playing card component
│   ├── game/
│   │   ├── BlackjackTable.tsx # Main table layout
│   │   ├── Hand.tsx           # Card hand display
│   │   ├── PlayerSeat.tsx     # Player position
│   │   ├── ActionButtons.tsx  # Hit/Stand/Double/Split
│   │   ├── ShoeIndicator.tsx  # Visual deck indicator
│   │   └── GameControls.tsx   # Betting & round controls
│   └── training/
│       ├── CountPanel.tsx     # Running/true count display
│       ├── CountVerify.tsx    # Test mode verification
│       ├── SpeedDrill.tsx     # Rapid card practice
│       ├── TrainingModeSelector.tsx
│       └── HiLoExplainer.tsx  # Educational content
├── stores/
│   ├── game-store.ts          # Zustand store - game state
│   └── training-store.ts      # Training mode & stats
├── logic/
│   ├── deck.ts                # Shoe creation, shuffle, deal
│   ├── hand.ts                # Hand evaluation (soft/hard, blackjack)
│   ├── card-counting.ts       # Hi-Lo algorithm
│   ├── basic-strategy.ts      # Optimal play decision chart
│   └── ai-player.ts           # AI player decisions
└── types/
    ├── card.ts                # Card, Shoe types
    ├── game.ts                # Player, Hand, GamePhase types
    └── training.ts            # Training mode types
```

## Key Files

| File | Purpose |
|------|---------|
| `src/logic/card-counting.ts` | Hi-Lo counting algorithm - the core value |
| `src/stores/game-store.ts` | Central game state & all actions |
| `src/components/game/BlackjackTable.tsx` | Main game UI orchestration |
| `src/components/game/ShoeIndicator.tsx` | Visual shoe with depleting cards |
| `src/components/training/CountPanel.tsx` | Running/true count + betting advice |

## How the Count Panel Works

The sidebar shows:
- **Running Count**: Sum of all card values seen
- **True Count**: Running count ÷ decks remaining (normalized for multi-deck)
- **Betting Advantage**: None / Slight / Moderate / High
- **Cards This Round**: Each card with its +1/0/-1 value

## Tech Stack

- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS 4
- Zustand (state management)

## Scripts

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## Future Ideas

- [ ] Persist high scores / accuracy stats
- [ ] More counting systems (KO, Omega II)
- [ ] Basic strategy hints during play
- [ ] Keyboard shortcuts (H=hit, S=stand, D=double)
- [ ] Sound effects
- [ ] Mobile responsive layout
