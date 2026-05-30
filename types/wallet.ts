// Shared types used across the wallet app.

/** A single account derived from a mnemonic (or imported from a private key). */
export interface DerivedAccount {
  address: string
  privateKey: string
  publicKey: string
  /** BIP-44 derivation path, e.g. m/44'/60'/0'/0/0. Empty for raw private-key imports. */
  path: string
}

/** The wallet currently unlocked and held in memory. */
export interface ActiveWallet {
  address: string
  privateKey: string
  publicKey: string
  /** Only present right after creation, so the user can back up their phrase. Never persisted. */
  mnemonic?: string
}

/** What we persist to localStorage. The private key lives only inside `keystore` (encrypted). */
export interface Vault {
  /** ethers JSON keystore (scrypt-encrypted private key). */
  keystore: string
  /** Plain address, kept only so the lock screen can show which account it is. */
  address: string
}
