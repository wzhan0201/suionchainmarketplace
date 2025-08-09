import React, { useState, useEffect } from 'react'
import { Package, Edit, Trash2, Eye, EyeOff, DollarSign, Lock, Shield } from 'lucide-react'
import { useCurrentAccount } from '@mysten/dapp-kit'
import WalletGuard from '../components/WalletGuard'
import { listingService, Listing } from '../services/listingService'
import toast from 'react-hot-toast'

const MyListings = () => {
  const currentAccount = useCurrentAccount()
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all')

  useEffect(() => {
    if (currentAccount?.address) {
      loadMyListings()
    }
  }, [currentAccount?.address])

  const loadMyListings = async () => {
    if (!currentAccount?.address) return

    try {
      setLoading(true)
      const data = await listingService.getListings({
        sellerAddress: currentAccount.address
      })
      setListings(data)
    } catch (error) {
      console.error('Error loading listings:', error)
      toast.error('Failed to load your listings')
    } finally {
      setLoading(false)
    }
  }

  const toggleListingStatus = async (id: string, currentStatus: boolean) => {
    try {
      const success = await listingService.updateListing(id, { is_active: !currentStatus })
      if (success) {
        setListings(prev => prev.map(listing => 
          listing.id === id ? { ...listing, is_active: !currentStatus } : listing
        ))
        toast.success(`Listing ${!currentStatus ? 'activated' : 'deactivated'} successfully`)
      } else {
        toast.error('Failed to update listing status')
      }
    } catch (error) {
      console.error('Error updating listing:', error)
      toast.error('Failed to update listing status')
    }
  }

  const getListingTypeIcon = (type: string) => {
    switch (type) {
      case 'private':
        return <Lock size={16} className="text-purple-400" />
      case 'escrow':
        return <Shield size={16} className="text-green-400" />
      default:
        return <DollarSign size={16} className="text-blue-400" />
    }
  }

  const getListingTypeColor = (type: string) => {
    switch (type) {
      case 'private':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30'
      case 'escrow':
        return 'bg-green-500/20 text-green-400 border-green-500/30'
      default:
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    }
  }

  const filteredListings = listings.filter(listing => {
    if (filter === 'active') return listing.is_active
    if (filter === 'inactive') return !listing.is_active
    return true
  })

  if (loading) {
    return (
      <WalletGuard>
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-white text-lg">Loading your listings...</p>
          </div>
        </div>
      </WalletGuard>
    )
  }

  return (
    <WalletGuard>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                <Package className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white">My Listings</h1>
                <p className="text-white/80">Manage your marketplace listings</p>
              </div>
            </div>
            
            {currentAccount && (
              <div className="flex items-center space-x-2 text-sm">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-gray-400">Wallet:</span>
                <span className="text-white font-mono">
                  {currentAccount.address.slice(0, 6)}...{currentAccount.address.slice(-4)}
                </span>
              </div>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-slate-700/50 p-6 mb-8">
            <div className="flex space-x-4">
              {[
                { key: 'all', label: 'All Listings', count: listings.length },
                { key: 'active', label: 'Active', count: listings.filter(l => l.is_active).length },
                { key: 'inactive', label: 'Inactive', count: listings.filter(l => !l.is_active).length }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setFilter(tab.key as any)}
                  className={`px-6 py-3 rounded-2xl font-semibold transition-all flex items-center space-x-2 ${
                    filter === tab.key
                      ? 'bg-blue-500 text-white'
                      : 'bg-slate-700/50 text-gray-400 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="bg-white/20 px-2 py-1 rounded-full text-xs">{tab.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Listings */}
          {filteredListings.length === 0 ? (
            <div className="text-center py-16">
              <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-slate-700/50 p-12">
                <Package className="mx-auto mb-4 text-gray-400" size={48} />
                <p className="text-white/60 text-lg mb-2">
                  {filter === 'all' ? 'No listings found' : `No ${filter} listings`}
                </p>
                <p className="text-white/40">
                  {filter === 'all' ? 'Create your first listing to get started' : `You don't have any ${filter} listings`}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredListings.map((listing) => (
                <div
                  key={listing.id}
                  className={`bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-slate-700/50 overflow-hidden transition-all duration-300 ${
                    listing.is_active ? 'hover:bg-slate-800/70' : 'opacity-75'
                  }`}
                >
                  <div className="relative">
                    <img
                      src={listing.image_url}
                      alt={listing.title}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-3 left-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getListingTypeColor(listing.listing_type)} flex items-center space-x-1`}>
                        {getListingTypeIcon(listing.listing_type)}
                        <span>{listing.listing_type.charAt(0).toUpperCase() + listing.listing_type.slice(1)}</span>
                      </span>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        listing.is_active 
                          ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                          : 'bg-red-500/20 text-red-400 border border-red-500/30'
                      }`}>
                        {listing.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-white font-semibold text-lg mb-2">{listing.title}</h3>
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">{listing.description}</p>
                    
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-2xl font-bold text-cyan-400">{listing.price} SUI</p>
                        <p className="text-gray-500 text-xs">≈ ${(listing.price * 2.5).toFixed(2)} USD</p>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-400 text-xs">Category</p>
                        <p className="text-white text-sm capitalize">{listing.category}</p>
                      </div>
                    </div>

                    {(listing.listing_type === 'private' || listing.listing_type === 'escrow') && listing.authorized_buyer && (
                      <div className="mb-4 p-3 bg-slate-900/50 rounded-xl">
                        <p className="text-gray-400 text-xs mb-1">
                          {listing.listing_type === 'private' ? 'Authorized Buyer' : 'Escrow Buyer'}
                        </p>
                        <p className="text-white text-sm font-mono">
                          {listing.authorized_buyer.slice(0, 6)}...{listing.authorized_buyer.slice(-4)}
                        </p>
                        {listing.listing_type === 'escrow' && listing.escrow_duration_days && (
                          <p className="text-gray-400 text-xs mt-1">
                            Escrow Duration: {listing.escrow_duration_days} days
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex space-x-2">
                      <button
                        onClick={() => toggleListingStatus(listing.id, listing.is_active)}
                        className={`flex-1 px-4 py-2 rounded-xl font-semibold text-sm transition-all flex items-center justify-center space-x-2 ${
                          listing.is_active
                            ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
                            : 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30'
                        }`}
                      >
                        {listing.is_active ? <EyeOff size={16} /> : <Eye size={16} />}
                        <span>{listing.is_active ? 'Deactivate' : 'Activate'}</span>
                      </button>
                      
                      <button className="px-4 py-2 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-xl hover:bg-blue-500/30 transition-all">
                        <Edit size={16} />
                      </button>
                      
                      <button className="px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl hover:bg-red-500/30 transition-all">
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-700">
                      <p className="text-gray-500 text-xs">
                        Created: {new Date(listing.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </WalletGuard>
  )
}

export default MyListings
