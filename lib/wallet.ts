// The cryptographic heart of the wallet.
//
// Flow:  mnemonic (BIP-39)  ->  seed  ->  HD tree (BIP-32)  ->  account (BIP-44)
//        12 words           ->         ->                   ->  private key + public key + address
//
// We use `bip39` to generate the 12-word phrase, and ethers' HD wallet to do the
// BIP-32/BIP-44 derivation (the same standard MetaMask uses).

import * as bip39 from 'bip39'
import { ethers } from 'ethers'
import type { DerivedAccount } from '@/types/wallet'

// BIP-44 path for Ethereum: m / purpose' / coin_type' / account' / change / index
// coin_type 60 = Ethereum. We vary only the last number to create extra accounts.
const ETH_BASE_PATH = "m/44'/60'/0'/0"

/** Create a fresh, random 12-word recovery phrase. */
export function generateMnemonic(): string {
  // 128 bits of entropy -> 12 words. (256 bits would give 24 words.)
  return bip39.generateMnemonic(128)
}

/** True if the phrase is a valid BIP-39 mnemonic (right words, right checksum). */
export function isValidMnemonic(mnemonic: string): boolean {
  return bip39.validateMnemonic(mnemonic.trim())
}

/** Derive one account (index 0 by default) from a mnemonic. */
export function mnemonicToWallet(mnemonic: string, index = 0): DerivedAccount {
  const phrase = mnemonic.trim()
  if (!bip39.validateMnemonic(phrase)) {
    throw new Error('Invalid recovery phrase. Check the words and their order.')
  }
  const path = `${ETH_BASE_PATH}/${index}`
  const hd = ethers.HDNodeWallet.fromPhrase(phrase, undefined, path)
  return {
    address: hd.address,
    privateKey: hd.privateKey,
    publicKey: hd.publicKey,
    path,
  }
}

/** Derive several accounts from one phrase — like MetaMask's "Add account". */
export function deriveAccounts(mnemonic: string, count = 5): DerivedAccount[] {
  return Array.from({ length: count }, (_, i) => mnemonicToWallet(mnemonic, i))
}

/** Import a wallet directly from a raw private key (no mnemonic). */
export function importFromPrivateKey(privateKey: string): DerivedAccount {
  const key = privateKey.trim()
  try {
    const wallet = new ethers.Wallet(key)
    return {
      address: wallet.address,
      privateKey: wallet.privateKey,
      publicKey: wallet.signingKey.publicKey,
      path: '',
    }
  } catch {
    throw new Error('Invalid private key. It should be a 64-character hex string (0x…).')
  }
}

/**
 * Encrypt a private key with a password into an ethers JSON keystore.
 * Uses scrypt under the hood — intentionally slow, so it resists brute force.
 */
export function encryptWallet(privateKey: string, password: string): Promise<string> {
  return new ethers.Wallet(privateKey).encrypt(password)
}

/** Decrypt a JSON keystore back into address + private key. Throws on wrong password. */
export async function decryptWallet(
  keystore: string,
  password: string,
): Promise<DerivedAccount> {
  const wallet = await ethers.Wallet.fromEncryptedJson(keystore, password)
  return {
    address: wallet.address,
    privateKey: wallet.privateKey,
    publicKey: 'signingKey' in wallet ? wallet.signingKey.publicKey : '',
    path: '',
  }
}

/** Short, human-friendly address: 0x1234…abcd */
export function shortAddress(address: string): string {
  if (!address || address.length < 10) return address
  return `${address.slice(0, 6)}…${address.slice(-4)}`
}
