import React from 'react'
import { useCurrentAccount } from '@mysten/dapp-kit'
import { Wallet, Shield } from 'lucide-react'

interface WalletGuardProps {
  children: React.ReactNode
  fallback?: React.ReactNode
}

const WalletGuard: React.FC<WalletGuardProps> = ({ children, fallback }) => {
  const currentAccount = useCurrentAccount()

  if (!currentAccount) {
    return fallback || (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="backdrop-blur-md bg-white/10 rounded-2xl border border-white/20 p-12">
          <div className="w-16 h-16 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <Wallet size={32} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-4">Connect Your Wallet</h2>
          <p className="text-white/80 mb-6">
            You need to connect your wallet to access this feature. Your wallet keeps your assets secure and enables blockchain transactions.
          </p>
          <div className="flex items-center justify-center space-x-2 text-white/60 text-sm">
            <Shield size={16} />
            <span>Secure • Decentralized • Your Keys, Your Assets</span>
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

export default WalletGuard
