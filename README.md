# Linera Battleship

> A fully decentralized Battleship game powered by Linera's real-time microchains and MetaMask wallet integration

[![Linera](https://img.shields.io/badge/Linera-Microchains-blue)](https://linera.dev)
[![Built with Rust](https://img.shields.io/badge/Built%20with-Rust-orange)](https://www.rust-lang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb)](https://react.dev/)

## 🎯 Overview

Linera Battleship is a two-player strategy game that leverages Linera's revolutionary microchain architecture to deliver instant, trustless gameplay with sub-500ms finality. Each player gets their own dedicated microchain for game state, ensuring zero network congestion and predictable performance—even during peak usage.

### Why Linera?

Traditional blockchain games suffer from:
- ⏱️ **Slow transactions** (3-15 seconds per move)
- 💸 **Unpredictable gas fees** during network congestion
- 🐌 **Mempool delays** that break real-time gameplay
- 🔒 **Limited scalability** as user count grows

**Linera solves this with microchains:**
- ⚡ **<500ms finality** - moves execute instantly
- 🎯 **Dedicated chains** - your game never competes for block space
- 🔄 **Parallel execution** - unlimited concurrent games
- 📱 **Client-side sync** - game state updates in real-time without polling

## 🏗️ Architecture

```
linera-battleship/
├── backend/              # Rust Wasm Smart Contracts
│   ├── src/
│   │   ├── lib.rs       # Entry point & type definitions
│   │   ├── contract.rs  # Game state transitions (on-chain logic)
│   │   ├── service.rs   # GraphQL API for queries
│   │   ├── state.rs     # Persistent game state
│   │   └── game.rs      # Core game rules & validation
│   └── Cargo.toml
├── frontend/             # React + TypeScript
│   ├── src/
│   │   ├── components/  # UI components (Board, Ship placement)
│   │   ├── lib/         # Linera client integration
│   │   ├── hooks/       # React hooks for blockchain state
│   │   ├── config/      # Network & contract configuration
│   │   └── types/       # TypeScript interfaces
│   └── package.json
├── Cargo.toml           # Workspace configuration
├── Makefile             # Build automation
└── README.md
```

### How Linera Powers the Game

1. **Microchain Per Player**: Each wallet gets its own chain to propose blocks without waiting in mempools
2. **Cross-Chain Messages**: Game moves are sent as messages between player microchains, validated by Linera validators
3. **GraphQL Subscriptions**: Frontend subscribes to real-time state updates via Linera's native notification system
4. **Local State Sync**: Linera client runs in-browser, syncing game state trustlessly without relying on third-party RPCs

## 🛠️ Tech Stack

### Backend (Wasm Smart Contracts)
- **Rust** - Memory-safe, high-performance contract language
- **Linera SDK** - Microchain primitives, cross-chain messaging, state management
- **async-graphql** - Type-safe API layer for frontend queries

### Frontend
- **React 19** - Latest concurrent features for smooth UI
- **TypeScript** - End-to-end type safety
- **HeroUI** - Modern component library
- **Tailwind CSS** - Utility-first styling
- **Vite** - Lightning-fast dev server & HMR
- **TanStack Query** - Optimistic updates & cache management
- **Framer Motion** - Fluid animations for ship placement
- **ethers.js** - MetaMask signature integration for Linera auth

## 🚀 Getting Started

### Prerequisites
- **Rust** toolchain with `wasm32-unknown-unknown` target
  ```bash
  rustup target add wasm32-unknown-unknown
  ```
- **Node.js** 18+ and **pnpm**
- **MetaMask** browser extension
- **Linera CLI** (optional, for local testnet)
  ```bash
  cargo install linera-service
  ```

### Installation

```bash
# Clone the repository
git clone https://github.com/Mayur7685/linera-battleship.git
cd linera-battleship

# Install frontend dependencies
make install

# Build smart contracts (compiles to Wasm)
make build-backend

# Build frontend
make build-frontend
```

### Development

```bash
# Start local dev server (frontend only)
make dev

# OR run full local Linera network + frontend
linera net up --testing-prng-seed 37
make deploy-local  # deploys contracts to local testnet
make dev
```

### Configuration

Update `frontend/src/config/constants.ts` with your deployment details:

```typescript
// Linera Testnet (Conway)
export const LINERA_RPC_URL = "https://faucet.testnet-conway.linera.net/";
export const BATTLESHIP_APP_ID = "e476187f6ddfeb9d588c7b45d3df334d5501d6499b3f9ad5595cae86cce16a65010000000000000001000000e476187f6ddfeb9d588c7b45d3df334d5501d6499b3f9ad5595cae86cce16a65030000000000000000000000";

// For local development
// export const LINERA_RPC_URL = "http://localhost:8080";
// export const BATTLESHIP_APP_ID = "your_local_app_id";
```

### Deployment to Linera Testnet

```bash
# 1. Get testnet tokens from faucet
linera wallet request-chain --faucet https://faucet.testnet-conway.linera.net/

# 2. Publish your application
linera project publish-and-create

# 3. Note the application ID and update frontend config
# 4. Deploy frontend to Vercel/Netlify with updated config
```

## 🎮 Game Rules

### Setup Phase
Each player places 5 ships on a 10×10 grid:
- **Carrier** (5 cells)
- **Battleship** (4 cells)
- **Cruiser** (3 cells)
- **Submarine** (3 cells)
- **Destroyer** (2 cells)

Ships must be placed horizontally or vertically (no diagonals) without overlap.

### Battle Phase
Players alternate turns attacking grid coordinates:
- **Hit** ❌ - Red X marks a successful strike
- **Miss** ⭕ - Gray circle marks water
- **Sunk** 🔥 - All cells of a ship destroyed

### Victory
First player to sink all 5 opponent ships wins!

## 📡 Smart Contract Operations

### Mutations (State Changes)
```graphql
# Create a new game (waits for opponent)
createGame(player1: Address)

# Join an existing game
joinGame(gameId: GameId, player2: Address)

# Place your fleet (commit phase)
placeShips(gameId: GameId, ships: [Ship])

# Attack opponent's grid
attack(gameId: GameId, coordinate: Coordinate)

# Forfeit current game
forfeit(gameId: GameId)
```

### Queries (Read State)
```graphql
# Get full game state
game(gameId: GameId): Game

# List games waiting for opponent
availableGames: [Game]

# Get player's active game
playerActiveGame(player: Address): Game

# Get player statistics
playerStats(player: Address): PlayerStats

# Validate ship placement (client-side check)
validateShips(ships: [Ship]): ValidationResult
```

## 🔐 MetaMask Integration

The game uses MetaMask for secure, user-friendly authentication:

1. **Wallet Connection** - One-click wallet connect via ethers.js
2. **Message Signing** - Sign a challenge to prove ownership (EIP-191)
3. **Linera Authentication** - Signature is verified to create Linera account
4. **Session Management** - Persistent auth via localStorage

**Why MetaMask?** Most users already have it installed, and it provides battle-tested key management without requiring new wallets.

## 📊 Linera-Specific Features

### Real-Time State Synchronization
```typescript
// Frontend subscribes to GraphQL notifications
const subscription = client.subscribe({
  query: GAME_SUBSCRIPTION,
  variables: { gameId }
});

// Linera pushes updates when opponent moves - no polling needed!
subscription.on("data", (update) => {
  setGameState(update.game);
});
```

### Cross-Chain Message Flow
```
Player 1 Microchain          Validators               Player 2 Microchain
      |                           |                            |
      |--[Attack(5,7)]----------->|                            |
      |                           |----[Verify & Execute]----->|
      |                           |<---[Result: Hit]-----------|
      |<---[Notification]---------|                            |
```

Each move is a cross-chain message validated by Linera's consensus before updating game state.

## 🔬 Advanced: Local Testing

```bash
# Start local 4-validator network
linera net up --extra-wallets 1

# Deploy application
APP_ID=$(linera project publish-and-create)

# Run against local network
cd frontend
VITE_LINERA_RPC=http://localhost:8080 \
VITE_APP_ID=$APP_ID \
pnpm dev
```

## 🤝 Contributing

We welcome contributions! Here's how:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📜 License

MIT License - see [LICENSE](LICENSE) for details

## 🔗 Links

- **Linera Docs**: [linera.dev](https://linera.dev)
- **Linera Discord**: [Join Community](https://discord.gg/linera)
- **Demo**: [battleship.linera.net](https://battleship.linera.net) *(coming soon)*
- **Testnet Explorer**: [explorer.testnet-conway.linera.net](https://explorer.testnet-conway.linera.net)

## 🙏 Acknowledgments

Built during the Linera ecosystem development wave. Special thanks to:
- Linera team for the groundbreaking microchain architecture
- AKINDO for organizing developer events
- The Rust and Web3 communities for amazing tools

---

**Made with ⚡ by [Mayur7685](https://github.com/Mayur7685)**
