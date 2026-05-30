'use client'

import { useEffect, useState } from 'react'
import type { UseWallet } from '@/hooks/useWallet'
import { explorerAddressUrl } from '@/lib/ethereum'
import { shortAddress } from '@/lib/wallet'
import { Button, Card, ErrorNote, Logo, Pill, Spinner } from '@/components/ui'
import { SendTransaction } from '@/components/SendTransaction'

export function WalletDashboard({ w }: { w: UseWallet }) {
  const [sending, setSending] = useState(false)
  const [copied, setCopied] = useState(false)

  const wallet = w.wallet!

  // Fetch balance once the wallet is available.
  useEffect(() => {
    w.refreshBalance()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wallet.address])

  async function copyAddress() {
    await navigator.clipboard.writeText(wallet.address)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="w-full max-w-md">
      {/* Top bar */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Logo size={36} />
          <span className="text-sm font-semibold">Sepolia Wallet</span>
        </div>
        <div className="flex items-center gap-2">
          <Pill>Sepolia</Pill>
          <Button variant="secondary" className="h-9 px-3 text-xs" onClick={w.lock}>
            Lock
          </Button>
        </div>
      </div>

      <Card>
        {/* Balance */}
        <div className="flex flex-col items-center py-4 text-center">
          <span className="text-xs uppercase tracking-wider text-zinc-500">Total balance</span>
          <div className="mt-2 flex items-baseline gap-2">
            {w.balanceLoading && w.balance === null ? (
              <span className="flex h-10 items-center text-zinc-500">
                <Spinner className="h-6 w-6" />
              </span>
            ) : (
              <span className="text-4xl font-bold tracking-tight">
                {w.balance !== null ? Number(w.balance).toFixed(5) : '—'}
              </span>
            )}
            <span className="text-lg font-medium text-zinc-400">ETH</span>
          </div>

          <button
            onClick={w.refreshBalance}
            disabled={w.balanceLoading}
            className="mt-3 inline-flex items-center gap-1.5 text-xs text-zinc-400 transition hover:text-white disabled:opacity-50"
          >
            {w.balanceLoading ? <Spinner className="h-3 w-3" /> : '↻'} Refresh
          </button>
        </div>

        {/* Address */}
        <button
          onClick={copyAddress}
          className="mt-2 flex w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-left transition hover:border-white/20"
        >
          <div className="min-w-0">
            <span className="block text-xs text-zinc-500">Your address</span>
            <span className="block truncate font-mono text-sm text-zinc-200">
              {shortAddress(wallet.address)}
            </span>
          </div>
          <span className="shrink-0 text-xs font-medium text-brand-400">
            {copied ? '✓ Copied' : 'Copy'}
          </span>
        </button>

        {w.error && (
          <div className="mt-4">
            <ErrorNote>{w.error}</ErrorNote>
          </div>
        )}

        {/* Actions */}
        <div className="mt-5 flex gap-3">
          <Button fullWidth onClick={() => setSending(true)}>
            Send
          </Button>
          <a
            href={explorerAddressUrl(wallet.address)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-white/10 bg-white/10 px-5 text-sm font-semibold text-white transition hover:bg-white/15"
          >
            Activity ↗
          </a>
        </div>
      </Card>

      {/* Backup reminder, shown right after creation */}
      {wallet.mnemonic && (
        <p className="mt-4 text-center text-xs text-zinc-500">
          Need test ETH? Get free Sepolia ETH from a{' '}
          <a
            href="https://sepoliafaucet.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-400 hover:text-brand-500"
          >
            faucet
          </a>{' '}
          and refresh.
        </p>
      )}

      {sending && (
        <SendTransaction
          from={wallet.address}
          balance={w.balance}
          onSend={w.send}
          onClose={() => setSending(false)}
          onSent={w.refreshBalance}
        />
      )}
    </div>
  )
}
