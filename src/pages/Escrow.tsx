import React, { useState } from 'react'
import { Shield, Clock, CheckCircle, AlertCircle, User, DollarSign } from 'lucide-react'
import { useCurrentAccount } from '@mysten/dapp-kit'
import WalletGuard from '../components/WalletGuard'

const Escrow = () => {
  const currentAccount = useCurrentAccount()
  const [activeTab, setActiveTab] = useState('active')

  const mockEscrows = [
    {
      id: 1,
      itemTitle: 'Digital Sunset Collection #001',
      buyer: '0x1234...5678',
      seller: '0x9876...5432',
      amount: '150 SUI',
      status: 'pending',
      createdAt: '2024-01-20',
      expiresAt: '2024-01-27',
      image: 'https://images.pexels.com/photos/1323550/pexels-photo-1323550.jpeg?auto=compress&cs=tinysrgb&w=400',
      userRole: currentAccount?.address === '0x1234...5678' ? 'buyer' : 'seller'
    },
    {
      id: 2,
      itemTitle: 'Rare Gaming Avatar',
      buyer: '0x5555...7777',
      seller: '0x3333...9999',
      amount: '89 SUI',
      status: 'completed',
      createdAt: '2024-01-15',
      completedAt: '2024-01-18',
      image: 'https://images.pexels.com/photos/2047905/pexels-photo-2047905.jpeg?auto=compress&cs=tinysrgb&w=400',
      userRole: 'buyer'
    },
    {
      id: 3,
      itemTitle: 'Abstract Geometry #42',
      buyer: '0x7777...1111',
      seller: '0x2222...8888',
      amount: '200 SUI',
      status: 'disputed',
      createdAt: '2024-01-10',
      disputedAt: '2024-01-17',
      image: 'https://images.pexels.com/photos/1194420/pexels-photo-1194420.jpeg?auto=compress&cs=tinysrgb&w=400',
      userRole: 'seller'
    }
  ]

  const tabs = [
    { id: 'active', label: 'Active', count: mockEscrows.filter(e => e.status === 'pending').length },
    { id: 'completed', label: 'Completed', count: mockEscrows.filter(e => e.status === 'completed').length },
    { id: 'disputed', label: 'Disputed', count: mockEscrows.filter(e => e.status === 'disputed').length }
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="text-yellow-400" size={20} />
      case 'completed': return <CheckCircle className="text-green-400" size={20} />
      case 'disputed': return <AlertCircle className="text-red-400" size={20} />
      default: return <Shield className="text-gray-400" size={20} />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-400 bg-yellow-400/20'
      case 'completed': return 'text-green-400 bg-green-400/20'
      case 'disputed': return 'text-red-400 bg-red-400/20'
      default: return 'text-gray-400 bg-gray-400/20'
    }
  }

  const filteredEscrows = activeTab === 'active' 
    ? mockEscrows.filter(e => e.status === 'pending')
    : mockEscrows.filter(e => e.status === activeTab)

  const handleReleaseFunds = (escrowId: number) => {
    // Here you would integrate with Sui blockchain to release funds
    console.log('Releasing funds for escrow:', escrowId)
  }

  const handleDispute = (escrowId: number) => {
    // Here you would integrate with Sui blockchain to initiate dispute
    console.log('Initiating dispute for escrow:', escrowId)
  }

  return (
    <WalletGuard>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Escrow Service</h1>
          <p className="text-white/80">Secure transactions with smart contract protection</p>
          {currentAccount && (
            <p className="text-white/60 text-sm mt-2">
              Connected as: {currentAccount.address.slice(0, 6)}...{currentAccount.address.slice(-4)}
            </p>
          )}
        </div>

        {/* How It Works */}
        <div className="backdrop-blur-md bg-white/10 rounded-2xl border border-white/20 p-8 mb-8">
          <h2 className="text-2xl font-semibold text-white mb-6 flex items-center">
            <Shield className="mr-3 text-cyan-400" size={24} />
            How Escrow Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-cyan-400/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="text-cyan-400" size={24} />
              </div>
              <h3 className="text-white font-semibold mb-2">1. Funds Locked</h3>
              <p className="text-white/60 text-sm">Buyer's payment is securely held in smart contract</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-400/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="text-purple-400" size={24} />
              </div>
              <h3 className="text-white font-semibold mb-2">2. Item Delivered</h3>
              <p className="text-white/60 text-sm">Seller transfers the digital asset to buyer</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-400/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="text-green-400" size={24} />
              </div>
              <h3 className="text-white font-semibold mb-2">3. Funds Released</h3>
              <p className="text-white/60 text-sm">Payment automatically released to seller</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="backdrop-blur-md bg-white/10 rounded-2xl border border-white/20 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm">Total Escrows</p>
                <p className="text-2xl font-bold text-white">24</p>
                <p className="text-white/40 text-xs">All time</p>
              </div>
              <Shield className="text-cyan-400" size={24} />
            </div>
          </div>
          <div className="backdrop-blur-md bg-white/10 rounded-2xl border border-white/20 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm">Active</p>
                <p className="text-2xl font-bold text-yellow-400">3</p>
                <p className="text-white/40 text-xs">In progress</p>
              </div>
              <Clock className="text-yellow-400" size={24} />
            </div>
          </div>
          <div className="backdrop-blur-md bg-white/10 rounded-2xl border border-white/20 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm">Completed</p>
                <p className="text-2xl font-bold text-green-400">20</p>
                <p className="text-white/40 text-xs">95.2% success</p>
              </div>
              <CheckCircle className="text-green-400" size={24} />
            </div>
          </div>
          <div className="backdrop-blur-md bg-white/10 rounded-2xl border border-white/20 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm">Disputed</p>
                <p className="text-2xl font-bold text-red-400">1</p>
                <p className="text-white/40 text-xs">4.8% dispute rate</p>
              </div>
              <AlertCircle className="text-red-400" size={24} />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="backdrop-blur-md bg-white/10 rounded-2xl border border-white/20 mb-8">
          <div className="flex border-b border-white/20">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-6 py-4 text-center font-semibold transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'text-white bg-white/10'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>
        </div>

        {/* Escrow List */}
        <div className="space-y-4">
          {filteredEscrows.map((escrow) => (
            <div
              key={escrow.id}
              className="backdrop-blur-md bg-white/10 rounded-2xl border border-white/20 p-6 hover:bg-white/20 transition-all duration-200"
            >
              <div className="flex items-center space-x-6">
                <img
                  src={escrow.image}
                  alt={escrow.itemTitle}
                  className="w-16 h-16 object-cover rounded-xl"
                />
                
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-1">{escrow.itemTitle}</h3>
                      <div className="flex items-center space-x-4 text-white/60 text-sm mb-2">
                        <span>Buyer: {escrow.buyer}</span>
                        <span>Seller: {escrow.seller}</span>
                        <span className={`px-2 py-1 rounded text-xs ${
                          escrow.userRole === 'buyer' ? 'bg-blue-400/20 text-blue-400' : 'bg-green-400/20 text-green-400'
                        }`}>
                          You are the {escrow.userRole}
                        </span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center ${getStatusColor(escrow.status)}`}>
                          {getStatusIcon(escrow.status)}
                          <span className="ml-1">{escrow.status.charAt(0).toUpperCase() + escrow.status.slice(1)}</span>
                        </span>
                        <span className="text-white/60 text-sm">
                          Created: {escrow.createdAt}
                        </span>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-xl font-bold text-cyan-400 mb-1">{escrow.amount}</p>
                      <p className="text-white/40 text-sm mb-2">
                        ≈ ${(parseFloat(escrow.amount.replace(' SUI', '')) * 2.5).toFixed(0)} USD
                      </p>
                      {escrow.status === 'pending' && escrow.expiresAt && (
                        <p className="text-white/60 text-sm">Expires: {escrow.expiresAt}</p>
                      )}
                      {escrow.status === 'completed' && escrow.completedAt && (
                        <p className="text-green-400 text-sm">Completed: {escrow.completedAt}</p>
                      )}
                      {escrow.status === 'disputed' && escrow.disputedAt && (
                        <p className="text-red-400 text-sm">Disputed: {escrow.disputedAt}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col space-y-2">
                  {escrow.status === 'pending' && (
                    <>
                      {escrow.userRole === 'buyer' && (
                        <button 
                          onClick={() => handleReleaseFunds(escrow.id)}
                          className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold rounded-lg transition-colors"
                        >
                          Release Funds
                        </button>
                      )}
                      <button 
                        onClick={() => handleDispute(escrow.id)}
                        className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-lg transition-colors"
                      >
                        Dispute
                      </button>
                    </>
                  )}
                  {escrow.status === 'disputed' && (
                    <button className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg transition-colors">
                      View Details
                    </button>
                  )}
                  {escrow.status === 'completed' && (
                    <div className="px-4 py-2 bg-green-400/20 text-green-400 text-sm font-semibold rounded-lg text-center">
                      ✓ Complete
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredEscrows.length === 0 && (
          <div className="text-center py-16">
            <div className="backdrop-blur-md bg-white/10 rounded-2xl border border-white/20 p-12">
              <Shield className="mx-auto text-white/40 mb-4" size={48} />
              <p className="text-white/60 text-lg mb-2">No {activeTab} escrows found</p>
              <p className="text-white/40">Escrows will appear here when transactions are initiated</p>
            </div>
          </div>
        )}
      </div>
    </WalletGuard>
  )
}

export default Escrow
