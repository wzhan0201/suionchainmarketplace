import React from 'react'
import { useConnectWallet, useWallets } from '@mysten/dapp-kit'
import { X, Wallet, ExternalLink } from 'lucide-react'

interface WalletModalProps {
  isOpen: boolean
  onClose: () => void
}

const WalletModal: React.FC<WalletModalProps> = ({ isOpen, onClose }) => {
  const wallets = useWallets()
  const { mutate: connectWallet, isPending } = useConnectWallet()

  if (!isOpen) return null

  const handleConnect = (walletName: string) => {
    connectWallet(
      { wallet: wallets.find(w => w.name === walletName)! },
      {
        onSuccess: () => {
          onClose()
        },
        onError: (error) => {
          console.error('Failed to connect wallet:', error)
        }
      }
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-md mx-4 backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-white/20">
          <h2 className="text-xl font-semibold text-white">Connect Wallet</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="text-white/60" size={20} />
          </button>
        </div>

        <div className="p-6">
          <p className="text-white/80 text-sm mb-6">
            Choose a wallet to connect to SuiMarket and start trading digital assets.
          </p>

          <div className="space-y-3">
            {wallets.map((wallet) => (
              <button
                key={wallet.name}
                onClick={() => handleConnect(wallet.name)}
                disabled={isPending}
                className="w-full flex items-center justify-between p-4 backdrop-blur-md bg-white/10 border border-white/20 rounded-xl hover:bg-white/20 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-center space-x-3">
                  {wallet.icon ? (
                    <img 
                      src={wallet.icon} 
                      alt={wallet.name}
                      className="w-8 h-8 rounded-lg"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-lg flex items-center justify-center">
                      <Wallet size={16} className="text-white" />
                    </div>
                  )}
                  <div className="text-left">
                    <div className="text-white font-medium">{wallet.name}</div>
                    {wallet.version && (
                      <div className="text-white/60 text-xs">v{wallet.version}</div>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {isPending ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-cyan-400 rounded-full animate-spin" />
                  ) : (
                    <ExternalLink className="text-white/60" size={16} />
                  )}
                </div>
              </button>
            ))}
          </div>

          {wallets.length === 0 && (
            <div className="text-center py-8">
              <Wallet className="mx-auto text-white/40 mb-4" size={48} />
              <p className="text-white/60 mb-2">No wallets detected</p>
              <p className="text-white/40 text-sm">
                Please install a Sui wallet extension to continue
              </p>
              <a
                href="https://chrome.google.com/webstore/detail/sui-wallet/opcgpfmipidbgpenhmajoajpbobppdil"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 mt-4 px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-500 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-purple-600 transition-all duration-200"
              >
                <span>Install Sui Wallet</span>
                <ExternalLink size={16} />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default WalletModal
