'use client'

// Global-ish wallet state. One source of truth for: is there a stored wallet,
// is it unlocked, what's the balance, and the actions to create/import/lock/send.
//
// Security model:
//  - The raw private key lives ONLY in React state (memory) while unlocked.
//  - localStorage holds an encrypted keystore — never the raw key.
//  - Locking clears the in-memory key; the keystore stays until "forget".

import { useCallback, useEffect, useState } from 'react'
import type { ActiveWallet, Vault } from '@/types/wallet'
import {
  decryptWallet,
  encryptWallet,
  importFromPrivateKey,
  mnemonicToWallet,
} from '@/lib/wallet'
import { getBalance, sendEth } from '@/lib/ethereum'

const VAULT_KEY = 'eth-wallet:vault'

function readVault(): Vault | null {
  if (typeof window === 'undefined') return null
  const raw = window.localStorage.getItem(VAULT_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as Vault
  } catch {
    return null
  }
}

export function useWallet() {
  const [booted, setBooted] = useState(false)
  const [vaultExists, setVaultExists] = useState(false)
  const [wallet, setWallet] = useState<ActiveWallet | null>(null)

  const [balance, setBalance] = useState<string | null>(null)
  const [balanceLoading, setBalanceLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // On first mount, see whether a stored (locked) wallet exists.
  useEffect(() => {
    setVaultExists(!!readVault())
    setBooted(true)
  }, [])

  /** Encrypt a private key with a password, persist it, and unlock into memory. */
  const persist = useCallback(
    async (account: { address: string; privateKey: string; publicKey: string }, password: string, mnemonic?: string) => {
      const keystore = await encryptWallet(account.privateKey, password)
      const vault: Vault = { keystore, address: account.address }
      window.localStorage.setItem(VAULT_KEY, JSON.stringify(vault))
      setVaultExists(true)
      setWallet({ ...account, mnemonic })
      setBalance(null)
    },
    [],
  )

  /** Create a brand-new wallet from a freshly generated mnemonic. */
  const createFromMnemonic = useCallback(
    async (mnemonic: string, password: string) => {
      setError(null)
      const account = mnemonicToWallet(mnemonic)
      await persist(account, password, mnemonic)
    },
    [persist],
  )

  /** Import from an existing 12-word phrase. */
  const importMnemonic = useCallback(
    async (mnemonic: string, password: string) => {
      setError(null)
      const account = mnemonicToWallet(mnemonic) // throws on invalid phrase
      await persist(account, password)
    },
    [persist],
  )

  /** Import from a raw private key. */
  const importPrivateKey = useCallback(
    async (privateKey: string, password: string) => {
      setError(null)
      const account = importFromPrivateKey(privateKey) // throws on invalid key
      await persist(account, password)
    },
    [persist],
  )

  /** Decrypt the stored keystore with a password and load it into memory. */
  const unlock = useCallback(async (password: string) => {
    setError(null)
    const vault = readVault()
    if (!vault) throw new Error('No stored wallet found.')
    let account
    try {
      account = await decryptWallet(vault.keystore, password)
    } catch {
      throw new Error('Wrong password.')
    }
    setWallet({
      address: account.address,
      privateKey: account.privateKey,
      publicKey: account.publicKey,
    })
    setBalance(null)
  }, [])

  /** Drop the decrypted key from memory. Keystore stays; user must re-enter password. */
  const lock = useCallback(() => {
    setWallet(null)
    setBalance(null)
    setError(null)
  }, [])

  /** Wipe the stored wallet entirely (back to the welcome screen). */
  const forget = useCallback(() => {
    window.localStorage.removeItem(VAULT_KEY)
    setVaultExists(false)
    setWallet(null)
    setBalance(null)
    setError(null)
  }, [])

  /** Re-fetch the live balance from Sepolia. */
  const refreshBalance = useCallback(async () => {
    if (!wallet) return
    setBalanceLoading(true)
    setError(null)
    try {
      setBalance(await getBalance(wallet.address))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch balance.')
    } finally {
      setBalanceLoading(false)
    }
  }, [wallet])

  /** Sign + broadcast an ETH transfer. Returns the tx hash. */
  const send = useCallback(
    async (to: string, amountEth: string): Promise<string> => {
      if (!wallet) throw new Error('Wallet is locked.')
      const tx = await sendEth(wallet.privateKey, to, amountEth)
      return tx.hash
    },
    [wallet],
  )

  return {
    booted,
    vaultExists,
    wallet,
    isUnlocked: !!wallet,
    balance,
    balanceLoading,
    error,
    setError,
    createFromMnemonic,
    importMnemonic,
    importPrivateKey,
    unlock,
    lock,
    forget,
    refreshBalance,
    send,
  }
}

export type UseWallet = ReturnType<typeof useWallet>
