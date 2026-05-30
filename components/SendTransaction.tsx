'use client'

import { useState } from 'react'
import { ethers } from 'ethers'
import {
  explorerTxUrl,
  isAddress,
  previewTransaction,
  type TxPreview,
} from '@/lib/ethereum'
import { Button, ErrorNote, Input } from '@/components/ui'

export function SendTransaction({
  from,
  balance,
  onSend,
  onClose,
  onSent,
}: {
  from: string
  balance: string | null
  onSend: (to: string, amount: string) => Promise<string>
  onClose: () => void
  onSent: () => void
}) {
  const [to, setTo] = useState('')
  const [amount, setAmount] = useState('')
  const [preview, setPreview] = useState<TxPreview | null>(null)
  const [previewing, setPreviewing] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [txHash, setTxHash] = useState<string | null>(null)

  function resetPreview() {
    if (preview) setPreview(null)
    if (error) setError(null)
  }

  async function handlePreview() {
    setError(null)
    if (!isAddress(to)) {
      setError('Enter a valid recipient address.')
      return
    }
    if (!amount || Number(amount) <= 0) {
      setError('Enter an amount greater than 0.')
      return
    }
    setPreviewing(true)
    try {
      setPreview(await previewTransaction(from, to.trim(), amount))
    } catch (e) {
      setError(parseRpcError(e))
    } finally {
      setPreviewing(false)
    }
  }

  async function handleSend() {
    setError(null)
    setSending(true)
    try {
      const hash = await onSend(to.trim(), amount)
      setTxHash(hash)
      onSent()
    } catch (e) {
      setError(parseRpcError(e))
    } finally {
      setSending(false)
    }
  }

  /* ----------------------------- Success view ---------------------------- */
  if (txHash) {
    return (
      <Modal onClose={onClose} title="Transaction sent">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-emerald-500/15 text-2xl">
            ✓
          </div>
          <p className="text-sm text-zinc-300">
            Your transaction was broadcast to the Sepolia network.
          </p>
          <code className="w-full break-all rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs text-zinc-400">
            {txHash}
          </code>
          <a
            href={explorerTxUrl(txHash)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-brand-400 hover:text-brand-500"
          >
            View on Etherscan ↗
          </a>
          <Button fullWidth onClick={onClose}>
            Done
          </Button>
        </div>
      </Modal>
    )
  }

  /* ------------------------------ Form view ------------------------------ */
  return (
    <Modal onClose={onClose} title="Send ETH">
      <div className="flex flex-col gap-4">
        <Input
          label="Recipient address"
          placeholder="0x…"
          value={to}
          onChange={(e) => {
            setTo(e.target.value)
            resetPreview()
          }}
        />

        <div>
          <Input
            label="Amount (ETH)"
            type="number"
            inputMode="decimal"
            step="any"
            placeholder="0.001"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value)
              resetPreview()
            }}
          />
          {balance && (
            <p className="mt-1.5 text-xs text-zinc-500">
              Available: {Number(balance).toFixed(5)} ETH
            </p>
          )}
        </div>

        {preview && (
          <div className="space-y-2 rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm">
            <Row label="Nonce" value={String(preview.nonce)} />
            <Row label="Gas limit" value={preview.gasLimit.toString()} />
            <Row
              label="Gas price"
              value={`${Number(ethers.formatUnits(preview.gasPrice, 'gwei')).toFixed(3)} gwei`}
            />
            <Row label="Est. network fee" value={`${Number(preview.feeEth).toFixed(8)} ETH`} />
            <div className="my-1 border-t border-white/10" />
            <Row label="Total" value={`${Number(preview.totalEth).toFixed(8)} ETH`} strong />
          </div>
        )}

        {error && <ErrorNote>{error}</ErrorNote>}

        <div className="mt-1 flex gap-3">
          <Button variant="ghost" onClick={onClose} disabled={sending}>
            Cancel
          </Button>
          {preview ? (
            <Button fullWidth loading={sending} onClick={handleSend}>
              Confirm &amp; send
            </Button>
          ) : (
            <Button fullWidth loading={previewing} onClick={handlePreview}>
              Review
            </Button>
          )}
        </div>
      </div>
    </Modal>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-zinc-500">{label}</span>
      <span className={'font-mono ' + (strong ? 'font-semibold text-white' : 'text-zinc-300')}>
        {value}
      </span>
    </div>
  )
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string
  children: React.ReactNode
  onClose: () => void
}) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-in w-full max-w-md rounded-3xl border border-white/10 bg-[#12121c] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

/** Turn noisy ethers/RPC errors into something a human can read. */
function parseRpcError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e)
  if (/insufficient funds/i.test(msg)) return 'Insufficient funds for amount + gas.'
  if (/invalid address/i.test(msg)) return 'Invalid recipient address.'
  if (/ALCHEMY_API_KEY/i.test(msg)) return 'Alchemy API key is missing or invalid.'
  return msg.length > 140 ? msg.slice(0, 140) + '…' : msg
}
