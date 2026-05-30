'use client'

import { Button, Card, Logo } from '@/components/ui'

export function Welcome({
  onCreate,
  onImport,
}: {
  onCreate: () => void
  onImport: () => void
}) {
  return (
    <Card className="max-w-md text-center">
      <div className="mb-6 flex flex-col items-center gap-4">
        <Logo size={56} />
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sepolia Wallet</h1>
          <p className="mt-1 text-sm text-zinc-400">
            A self-custody Ethereum wallet, built from scratch.
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <Button fullWidth onClick={onCreate}>
          Create a new wallet
        </Button>
        <Button variant="secondary" fullWidth onClick={onImport}>
          Import an existing wallet
        </Button>
      </div>

      <p className="mt-6 text-xs leading-relaxed text-zinc-500">
        Keys are generated and encrypted in your browser. This is a testnet wallet —
        use it to learn, not to hold real funds.
      </p>
    </Card>
  )
}
