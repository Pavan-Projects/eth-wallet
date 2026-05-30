'use client'

import { useState } from 'react'
import { Button, Card, ErrorNote, Input, Logo } from '@/components/ui'

export function UnlockScreen({
  onUnlock,
  onForget,
}: {
  onUnlock: (password: string) => Promise<void>
  onForget: () => void
}) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function handleUnlock() {
    setError(null)
    setBusy(true)
    try {
      await onUnlock(password)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not unlock.')
      setBusy(false)
    }
  }

  return (
    <Card className="max-w-sm text-center">
      <div className="mb-6 flex flex-col items-center gap-3">
        <Logo size={52} />
        <div>
          <h2 className="text-xl font-bold">Welcome back</h2>
          <p className="mt-1 text-sm text-zinc-400">Enter your password to unlock.</p>
        </div>
      </div>

      <div className="flex flex-col gap-4 text-left">
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleUnlock()}
          autoFocus
        />
        {error && <ErrorNote>{error}</ErrorNote>}
        <Button fullWidth loading={busy} onClick={handleUnlock}>
          Unlock
        </Button>
      </div>

      <button
        onClick={() => {
          if (
            confirm(
              'This removes the encrypted wallet from this browser. You can only restore it with your recovery phrase. Continue?',
            )
          ) {
            onForget()
          }
        }}
        className="mt-5 text-xs text-zinc-500 transition hover:text-red-400"
      >
        Forget this wallet
      </button>
    </Card>
  )
}
