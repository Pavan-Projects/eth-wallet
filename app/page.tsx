'use client'

// The router. Decides which screen to show based on wallet state:
//   booting            -> splash
//   unlocked           -> dashboard
//   stored but locked  -> unlock screen
//   nothing stored     -> welcome / create / import
//
// All state lives in the useWallet hook.

import { useState } from 'react'
import { useWallet } from '@/hooks/useWallet'
import { Spinner } from '@/components/ui'
import { Welcome } from '@/components/Welcome'
import { CreateWallet } from '@/components/CreateWallet'
import { ImportWallet } from '@/components/ImportWallet'
import { UnlockScreen } from '@/components/UnlockScreen'
import { WalletDashboard } from '@/components/WalletDashboard'

type Route = 'welcome' | 'create' | 'import'

export default function Home() {
  const w = useWallet()
  const [route, setRoute] = useState<Route>('welcome')

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      {render()}
    </main>
  )

  function render() {
    if (!w.booted) {
      return <Spinner className="h-7 w-7 text-zinc-500" />
    }

    if (w.isUnlocked) {
      return <WalletDashboard w={w} />
    }

    if (w.vaultExists) {
      return <UnlockScreen onUnlock={w.unlock} onForget={w.forget} />
    }

    if (route === 'create') {
      return (
        <CreateWallet onCreate={w.createFromMnemonic} onBack={() => setRoute('welcome')} />
      )
    }

    if (route === 'import') {
      return (
        <ImportWallet
          onImportMnemonic={w.importMnemonic}
          onImportPrivateKey={w.importPrivateKey}
          onBack={() => setRoute('welcome')}
        />
      )
    }

    return <Welcome onCreate={() => setRoute('create')} onImport={() => setRoute('import')} />
  }
}
