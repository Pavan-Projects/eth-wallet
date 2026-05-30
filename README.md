# Sepolia Wallet — an Ethereum wallet built from scratch

A self-custody Ethereum wallet built end-to-end to learn how wallets actually work
under the hood. It generates keys in the browser, reads live balances from the
blockchain, and signs & broadcasts real transactions — all on the **Sepolia testnet**
(free, fake ETH — no real money involved).

> ⚠️ This is a learning project. It runs in the browser and is **not** meant to hold
> real funds. For real value, use a hardware wallet.

## What it does

- 🔑 **Generate a wallet** — creates a 12-word recovery phrase (BIP-39) and derives the
  private key → public key → address (BIP-32 / BIP-44), the same standard MetaMask uses.
- 📥 **Import a wallet** — restore from a recovery phrase or a raw private key.
- 💰 **Read live balance** — fetches balance from the Sepolia blockchain via Alchemy.
- 💸 **Send ETH** — builds, signs, and broadcasts a real transaction, with a review step
  showing the nonce, gas, and fee before you confirm.
- 🔒 **Encrypt at rest** — the private key is stored only as a password-encrypted
  keystore (scrypt). Lock clears the key from memory; unlock requires the password.

## How a wallet really works

A wallet doesn't store coins — the blockchain does. A wallet stores **keys** that prove
ownership of an address. The core chain of derivation:

```
12 words  →  seed  →  private key  →  public key  →  address
(mnemonic)          (the secret)     (derived)       (your account number)
```

The math only flows one way: private key → address is easy; address → private key is
impossible. That's why an address is safe to share but a private key must never be.

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** for styling
- **ethers v6** — key handling, signing, RPC
- **bip39** — mnemonic generation
- **Alchemy** — Sepolia JSON-RPC provider

## Project structure

```
app/page.tsx            Router: picks which screen to show based on wallet state
lib/wallet.ts           Key generation, derivation, encryption (the crypto core)
lib/ethereum.ts         Blockchain communication via Alchemy (balance, gas, send)
hooks/useWallet.ts      Single source of truth for wallet state + actions
types/wallet.ts         Shared TypeScript types
components/             UI screens (Welcome, Create, Import, Unlock, Dashboard, Send)
```

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Create a `.env.local` file in the project root (this file is gitignored — never commit it):

```
NEXT_PUBLIC_ALCHEMY_API_KEY=your_alchemy_key_here
NEXT_PUBLIC_CHAIN_ID=11155111
NEXT_PUBLIC_NETWORK=sepolia
```

Get a free Alchemy key at [alchemy.com](https://www.alchemy.com) → create an app on the
**Ethereum Sepolia** network.

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Try it out

1. **Create a wallet** → write down the 12 words → set a password.
2. **Fund it** — copy your address and request free test ETH from a faucet
   ([Google Cloud Sepolia faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia)
   works without requirements). Wait ~30s, then hit **Refresh**.
3. **Send** — paste a recipient address, enter a small amount (e.g. `0.001`), review the
   gas/nonce/fee, and confirm. Watch it confirm on
   [Sepolia Etherscan](https://sepolia.etherscan.io).

## What I learned building this

- How private keys, public keys, and addresses relate (and why one-way derivation matters)
- BIP-39 / BIP-32 / BIP-44 — mnemonics and HD wallet derivation paths
- Reading blockchain state with JSON-RPC (`eth_getBalance`, `eth_getTransactionCount`)
- How a transaction is built, signed (v/r/s), and broadcast
- Gas, nonce, and Wei ↔ ETH conversion
- Encrypting secrets at rest with a keystore, and a sensible lock/unlock model

---

Built as a hands-on way to understand Ethereum wallets from first principles.
