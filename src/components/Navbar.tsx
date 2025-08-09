import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCurrentAccount, useDisconnectWallet } from '@mysten/dapp-kit'
import { ShoppingBag, Plus, List, Shield, Wallet, LogOut, Copy, Check, Zap } from 'lucide-react'
import { useState } from 'react'
import WalletModal from './WalletModal'

const Navbar = () => {
  const location = useLocation()
  const currentAccount = useCurrentAccount()
  const { mutate: disconnect } = useDisconnectWallet()
  const [showWalletModal, setShowWalletModal] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const [copied, setCopied] = useState(false)

  const navItems = [
    { path: '/', label: 'Home', icon: ShoppingBag },
    { path: '/marketplace', label: 'Marketplace', icon: ShoppingBag },
    { path: '/create', label: 'Create', icon: Plus },
    { path: '/my-listings', label: 'My Assets', icon: List },
    { path: '/escrow', label: 'Escrow', icon: Shield },
  ]

  const handleCopyAddress = async () => {
    if (currentAccount?.address) {
      await navigator.clipboard.writeText(currentAccount.address)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  return (
    <>
      <nav className="backdrop-blur-xl bg-slate-900/50 border-b border-slate-700/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-8">
              <Link to="/" className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                  <Zap className="text-white" size={20} />
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                  SuiMarket
                </span>
              </Link>
              <div className="hidden md:flex space-x-2">
                {navItems.map(({ path, label, icon: Icon }) => (
                  <Link
                    key={path}
                    to={path}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-2xl transition-all duration-200 ${
                      location.pathname === path
                        ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-white border border-blue-500/30'
                        : 'text-gray-300 hover:text-white hover:bg-slate-800/50'
                    }`}
                  >
                    <Icon size={18} />
                    <span className="font-medium">{label}</span>
                  </Link>
                ))}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {currentAccount ? (
                <div className="relative">
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="flex items-center space-x-3 px-6 py-3 bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl hover:bg-slate-800/70 transition-all duration-200"
                  >
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-xl flex items-center justify-center">
                      <Wallet size={16} className="text-white" />
                    </div>
                    <span className="text-white font-medium font-mono">
                      {formatAddress(currentAccount.address)}
                    </span>
                  </button>

                  {showDropdown && (
                    <div className="absolute right-0 mt-3 w-80 bg-slate-800/90 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl z-50">
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-gray-300 text-sm font-medium">Wallet Address</span>
                          <button
                            onClick={handleCopyAddress}
                            className="p-2 hover:bg-slate-700/50 rounded-xl transition-colors"
                          >
                            {copied ? (
                              <Check size={16} className="text-green-400" />
                            ) : (
                              <Copy size={16} className="text-gray-400" />
                            )}
                          </button>
                        </div>
                        <div className="text-white text-sm font-mono bg-slate-900/50 p-4 rounded-xl mb-6 break-all border border-slate-700/50">
                          {currentAccount.address}
                        </div>
                        <button
                          onClick={() => {
                            disconnect()
                            setShowDropdown(false)
                          }}
                          className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-xl transition-colors border border-red-500/20"
                        >
                          <LogOut size={18} />
                          <span className="font-medium">Disconnect Wallet</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setShowWalletModal(true)}
                  className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-2xl transition-all duration-200 transform hover:scale-105 shadow-lg shadow-blue-500/25"
                >
                  <Wallet size={18} />
                  <span>Connect Wallet</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Close dropdown when clicking outside */}
      {showDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowDropdown(false)}
        />
      )}

      <WalletModal 
        isOpen={showWalletModal} 
        onClose={() => setShowWalletModal(false)} 
      />
    </>
  )
}

export default Navbar
