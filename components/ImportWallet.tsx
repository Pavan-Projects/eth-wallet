'use client'

import { useState } from 'react'
import { isValidMnemonic } from '@/lib/wallet'
import { Button, Card, ErrorNote, Input, Textarea } from '@/components/ui'

type Mode = 'phrase' | 'key'

export function ImportWallet({
  onImportMnemonic,
  onImportPrivateKey,
  onBack,
}: {
  onImportMnemonic: (mnemonic: string, password: string) => Promise<void>
  onImportPrivateKey: (privateKey: string, password: string) => Promise<void>
  onBack: () => void
}) {
  const [mode, setMode] = useState<Mode>('phrase')
  const [secret, setSecret] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  function switchMode(next: Mode) {
    setMode(next)
    setSecret('')
    setError(null)
  }

  async function handleImport() {
    setError(null)
    const value = secret.trim()

    if (mode === 'phrase' && !isValidMnemonic(value)) {
      setError('That doesn’t look like a valid 12-word recovery phrase.')
      return
    }
    // Light client-side check; lib/wallet does the authoritative validation.
    if (mode === 'key' && !/^(0x)?[0-9a-fA-F]{64}$/.test(value)) {
      setError('A private key is 64 hex characters (optionally prefixed with 0x).')
      return
    }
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
      if (mode === 'phrase') await onImportMnemonic(value, password)
      else await onImportPrivateKey(value, password)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Import failed.')
      setBusy(false)
    }
  }

  return (
    <Card className="max-w-md">
      <header className="mb-5">
        <h2 className="text-xl font-bold">Import wallet</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Restore from a recovery phrase or a private key.
        </p>
      </header>

      <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-black/30 p-1">
        <TabButton active={mode === 'phrase'} onClick={() => switchMode('phrase')}>
          Recovery phrase
        </TabButton>
        <TabButton active={mode === 'key'} onClick={() => switchMode('key')}>
          Private key
        </TabButton>
      </div>

      <div className="flex flex-col gap-4">
        {mode === 'phrase' ? (
          <Textarea
            label="12-word recovery phrase"
            rows={3}
            placeholder="word1 word2 word3 …"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            autoFocus
          />
        ) : (
          <Input
            label="Private key"
            placeholder="0x…"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            autoFocus
          />
        )}

        <Input
          label="New password"
          type="password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Input
          label="Confirm password"
          type="password"
          placeholder="Re-enter password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleImport()}
        />

        {error && <ErrorNote>{error}</ErrorNote>}
      </div>

      <div className="mt-6 flex gap-3">
        <Button variant="ghost" onClick={onBack} disabled={busy}>
          Back
        </Button>
        <Button fullWidth loading={busy} onClick={handleImport}>
          Import wallet
        </Button>
      </div>
    </Card>
  )
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={
        'rounded-lg py-2 text-sm font-medium transition ' +
        (active ? 'bg-brand-600 text-white' : 'text-zinc-400 hover:text-white')
      }
    >
      {children}
    </button>
  )
}
