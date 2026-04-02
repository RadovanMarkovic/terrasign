# TerraSign – Real Estate Transfer Platform

A web application for managing real estate transfer contracts with role-based workflows (Buyer, Seller, Notary, Registry Officer, Admin) and on-chain verification via Solana Devnet.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui
- **Backend:** Lovable Cloud (Supabase – Auth, PostgreSQL, Edge Functions, RLS)
- **Blockchain:** Solana Devnet, Anchor, Phantom Wallet Adapter

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Bun](https://bun.sh/) (recommended) or npm
- [Git](https://git-scm.com/)
- [Phantom Wallet](https://phantom.app/) browser extension (for blockchain features)

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd <project-folder>
```

### 2. Install dependencies

```bash
# Using bun (recommended)
bun install

# Or using npm
npm install
```

### 3. Environment variables

Create a `.env` file in the project root with the following variables:

```env
VITE_SUPABASE_URL=<your-supabase-url>
VITE_SUPABASE_PUBLISHABLE_KEY=<your-supabase-anon-key>
VITE_SUPABASE_PROJECT_ID=<your-supabase-project-id>
```

### 4. Run the development server

```bash
# Using bun
bun run dev

# Or using npm
npm run dev
```

The app will be available at **http://localhost:8080**.

### 5. Build for production

```bash
bun run build
# or
npm run build
```

### 6. Preview production build

```bash
bun run preview
# or
npm run preview
```

## Solana Configuration

- **Network:** Devnet
- **Program ID:** `HfDBi9baSy5kAHVoFUXCBrvkHH6WrFaExx2HALwrTqDp`
- **Explorer:** [Solscan Devnet](https://solscan.io/?cluster=devnet)

To interact with blockchain features, connect your Phantom wallet (set to Devnet) through the app UI.

## Project Structure

```
src/
├── components/       # Reusable UI components (shadcn/ui)
├── context/          # React context providers
├── hooks/            # Custom hooks (auth, toast, mobile)
├── integrations/     # Supabase client & types (auto-generated)
├── lib/solana/       # Solana wallet provider, IDL, hooks
├── pages/            # Route pages & role-based dashboards
│   ├── dashboards/   # Admin, Buyer, Seller, Notary, Registry dashboards
│   ├── registry/     # Registry Officer case review
│   └── seller/       # Seller-specific flows
├── types/            # TypeScript type definitions
└── data/             # Mock data
supabase/
├── config.toml       # Supabase project config
└── functions/        # Edge Functions
```

## User Roles

| Role             | Description                                      |
|------------------|--------------------------------------------------|
| **Buyer**        | Reviews and signs purchase contracts              |
| **Seller**       | Confirms property data, gives transfer consent    |
| **Notary**       | Creates cases, notarizes contracts                |
| **Registry Officer** | Verifies and registers ownership on blockchain |
| **Admin**        | Full system access and user management            |
