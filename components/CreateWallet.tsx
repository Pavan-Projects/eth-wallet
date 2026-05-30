'use client'

import { useEffect, useMemo, useState } from 'react'
import { generateMnemonic, mnemonicToWallet, shortAddress } from '@/lib/wallet'
import { Button, Card, ErrorNote, Input } from '@/components/ui'

export function CreateWallet({
  onCreate,
  onBack,
}: {
  onCreate: (mnemonic: string, password: string) => Promise<void>
  onBack: () => void
}) {
  const [mnemonic, setMnemonic] = useState('')
  const [step, setStep] = useState<'backup' | 'password'>('backup')
  const [acknowledged, setAcknowledged] = useState(false)
  const [copied, setCopied] = useState(false)

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // Generate the phrase once, when the screen opens.
  useEffect(() => {
    setMnemonic(generateMnemonic())
  }, [])

  const words = useMemo(() => (mnemonic ? mnemonic.split(' ') : []), [mnemonic])
  const address = useMemo(
    () => (mnemonic ? mnemonicToWallet(mnemonic).address : ''),
    [mnemonic],
  )

  async function copyPhrase() {
    await navigator.clipboard.writeText(mnemonic)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  async function handleCreate() {
    setError(null)
    if (password.length < 8) {
      setError('Use a password of at least 8 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    try {
      await onCreate(mnemonic, password)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
      setBusy(false)
    }
  }

  if (step === 'backup') {
    return (
      <Card className="max-w-lg">
        <header className="mb-5">
          <h2 className="text-xl font-bold">Your recovery phrase</h2>
          <p className="mt-1 text-sm text-zinc-400">
            These 12 words are the only way to restore your wallet.
          </p>
        </header>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {words.map((word, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2.5"
            >
              <span className="w-5 select-none text-right text-xs text-zinc-500">{i + 1}</span>
              <span className="font-mono text-sm">{word}</span>
            </div>
          ))}
        </div>

        <button
          onClick={copyPhrase}
          className="mt-3 text-xs font-medium text-brand-400 transition hover:text-brand-500"
        >
          {copied ? '✓ Copied to clipboard' : 'Copy phrase'}
        </button>

        {address && (
          <p className="mt-4 text-xs text-zinc-500">
            Address: <span className="font-mono text-zinc-400">{shortAddress(address)}</span>
          </p>
        )}

        <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-200/90">
          ⚠️ Write these words down and store them offline. If you lose them, you lose
          access forever. Never share them with anyone.
        </div>

        <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm text-zinc-300">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-brand-500"
          />
          I’ve written down my recovery phrase and stored it safely.
        </label>

        <div className="mt-6 flex gap-3">
          <Button variant="ghost" onClick={onBack}>
            Back
          </Button>
          <Button
            fullWidth
            disabled={!acknowledged}
            onClick={() => setStep('password')}
          >
            Continue
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <Card className="max-w-md">
      <header className="mb-5">
        <h2 className="text-xl font-bold">Set a password</h2>
        <p className="mt-1 text-sm text-zinc-400">
          This encrypts your key on this device. You’ll enter it to unlock the wallet.
        </p>
      </header>

      <div className="flex flex-col gap-4">
        <Input
          label="Password"
          type="password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
        />
        <Input
          label="Confirm password"
          type="password"
          placeholder="Re-enter password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
        />
        {error && <ErrorNote>{error}</ErrorNote>}
      </div>

      <div className="mt-6 flex gap-3">
        <Button variant="ghost" onClick={() => setStep('backup')} disabled={busy}>
          Back
        </Button>
        <Button fullWidth loading={busy} onClick={handleCreate}>
          Create wallet
        </Button>
      </div>
    </Card>
  )
}
