# Linera Battleship

A decentralized Battleship game built on the Linera blockchain with MetaMask wallet integration.

## Overview

This is a two-player Battleship game where:
- Players connect with their MetaMask wallet
- Game state is stored on the Linera blockchain
- Turn-based gameplay with real-time updates

## Architecture

```
linera-battleship/
├── backend/           # Rust smart contracts (Wasm)
│   ├── src/
│   │   ├── lib.rs        # Entry point & types
│   │   ├── contract.rs   # Smart contract logic
│   │   ├── service.rs    # GraphQL service
│   │   ├── state.rs      # On-chain state
│   │   └── game.rs       # Game rules & validation
│   └── Cargo.toml
├── frontend/          # React + TypeScript SPA
│   ├── src/
│   │   ├── components/   # React UI components
│   │   ├── lib/          # Business logic
│   │   ├── hooks/        # Custom React hooks
│   │   ├── config/       # Configuration
│   │   └── types/        # TypeScript types
│   └── package.json
├── Cargo.toml         # Workspace config
├── Makefile
└── README.md
```

## Tech Stack

### Backend
- **Rust** - Smart contract language
- **Linera SDK** - Blockchain SDK
- **async-graphql** - GraphQL API

### Frontend
- **React 19** - UI framework
- **TypeScript** - Type safety
- **HeroUI** - Component library
- **Tailwind CSS** - Styling
- **Vite** - Build tool
- **TanStack Query** - Data fetching
- **Framer Motion** - Animations
- **ethers.js** - Ethereum/MetaMask integration

## Getting Started

### Prerequisites
- Rust toolchain with `wasm32-unknown-unknown` target
- Node.js 18+
- pnpm
- MetaMask browser extension

### Installation

```bash
# Install frontend dependencies
make install

# Build the smart contract
make build-backend

# Build the frontend
make build-frontend
```

### Development

```bash
# Start the development server
make dev
```

### Configuration

Update the constants in `frontend/src/config/constants.ts`:

```typescript
export const LINERA_RPC_URL = "https://faucet.testnet-conway.linera.net/";
export const BATTLESHIP_APP_ID = "YOUR_DEPLOYED_APP_ID_HERE";
```

## Game Rules

1. **Setup**: Each player places 5 ships on a 10x10 grid
   - Carrier (5 cells)
   - Battleship (4 cells)
   - Cruiser (3 cells)
   - Submarine (3 cells)
   - Destroyer (2 cells)

2. **Gameplay**: Players take turns attacking coordinates
   - Hit: Red X marker
   - Miss: Gray circle marker
   - Ships sink when all cells are hit

3. **Victory**: First player to sink all opponent ships wins

## Smart Contract Operations

- `CreateGame` - Start a new game
- `JoinGame` - Join an existing game
- `PlaceShips` - Place your fleet
- `Attack` - Fire at a coordinate
- `Forfeit` - Surrender the game

## GraphQL Queries

- `game(gameId)` - Get game state
- `availableGames` - List games waiting for players
- `playerActiveGame(player)` - Get player's current game
- `playerStats(player)` - Get win/loss statistics
- `validateShips(ships)` - Validate ship placement

## MetaMask Integration

The app uses MetaMask for:
- Wallet connection
- Message signing for Linera authentication
- Account management

## License

MIT
