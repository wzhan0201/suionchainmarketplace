import React, { useState, useEffect } from 'react'
import { Search, Filter, Grid, List, ShoppingCart, Lock, Shield, DollarSign } from 'lucide-react'
import { useCurrentAccount } from '@mysten/dapp-kit'
import { listingService, Listing } from '../services/listingService'
import { useSession } from '../hooks/useSession'
import { useMarketplaceFiltersCache } from '../hooks/usePersistentCache'
import toast from 'react-hot-toast'

const Marketplace = () => {
  const currentAccount = useCurrentAccount()
  const { addActivity, getCachedFilters } = useSession()
  const { data: filters, setData: setFilters } = useMarketplaceFiltersCache()
  
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showFilters, setShowFilters] = useState(false)

  // Initialize filters from cache
  useEffect(() => {
    const cachedFilters = getCachedFilters()
    if (cachedFilters) {
      setFilters(cachedFilters)
    }
  }, [])

  useEffect(() => {
    loadListings()
  }, [filters])

  const loadListings = async () => {
    try {
      setLoading(true)
      const data = await listingService.getListings({
        category: filters.category !== 'all' ? filters.category : undefined,
        listingType: filters.listingType !== 'all' ? filters.listingType : undefined,
        isActive: true
      })
      
      // Apply search filter
      let filtered = data
      if (filters.searchQuery) {
        filtered = data.filter(listing => 
          listing.title.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
          listing.description.toLowerCase().includes(filters.searchQuery.toLowerCase())
        )
      }

      // Apply sorting
      switch (filters.sortBy) {
        case 'price_low':
          filtered.sort((a, b) => a.price - b.price)
          break
        case 'price_high':
          filtered.sort((a, b) => b.price - a.price)
          break
        case 'oldest':
          filtered.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
          break
        default: // newest
          filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      }

      setListings(filtered)
    } catch (error) {
      console.error('Error loading listings:', error)
      toast.error('Failed to load listings')
    } finally {
      setLoading(false)
    }
  }

  const updateFilter = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
  }

  const handlePurchase = async (listing: Listing) => {
    if (!currentAccount) {
      toast.error('Please connect your wallet first')
      return
    }

    // Check if it's a private listing
    if (listing.listing_type === 'private' && listing.authorized_buyer !== currentAccount.address) {
      toast.error('This is a private listing. You are not authorized to purchase.')
      return
    }

    try {
      // Simulate purchase
      toast.success(`Purchase initiated for ${listing.title}`)
      
      // Add to activity
      addActivity({
        type: 'listing_purchased',
        timestamp: new Date().toISOString(),
        data: { listingId: listing.id, title: listing.title, price: listing.price }
      })
    } catch (error) {
      console.error('Purchase error:', error)
      toast.error('Purchase failed')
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

  const canPurchase = (listing: Listing) => {
    if (!currentAccount) return false
    if (listing.seller_address === currentAccount.address) return false
    if (listing.listing_type === 'private' && listing.authorized_buyer !== currentAccount.address) return false
    return true
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading marketplace...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Marketplace</h1>
          <p className="text-white/80">Discover and trade digital assets on Sui blockchain</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-slate-700/50 p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search listings..."
                value={filters.searchQuery}
                onChange={(e) => updateFilter('searchQuery', e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-900/50 border border-slate-600 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Category Filter */}
            <select
              value={filters.category}
              onChange={(e) => updateFilter('category', e.target.value)}
              className="px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-2xl text-white focus:outline-none focus:border-blue-500"
            >
              <option value="all">All Categories</option>
              <option value="art">Art</option>
              <option value="gaming">Gaming</option>
              <option value="music">Music</option>
              <option value="collectibles">Collectibles</option>
            </select>

            {/* Type Filter */}
            <select
              value={filters.listingType}
              onChange={(e) => updateFilter('listingType', e.target.value)}
              className="px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-2xl text-white focus:outline-none focus:border-blue-500"
            >
              <option value="all">All Types</option>
              <option value="standard">Standard</option>
              <option value="private">Private</option>
              <option value="escrow">Escrow</option>
            </select>

            {/* Sort */}
            <select
              value={filters.sortBy}
              onChange={(e) => updateFilter('sortBy', e.target.value)}
              className="px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-2xl text-white focus:outline-none focus:border-blue-500"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
            </select>

            {/* View Mode */}
            <div className="flex bg-slate-900/50 border border-slate-600 rounded-2xl p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-xl transition-all ${
                  viewMode === 'grid' ? 'bg-blue-500 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                <Grid size={20} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-xl transition-all ${
                  viewMode === 'list' ? 'bg-blue-500 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                <List size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="mb-6">
          <p className="text-white/60">
            {listings.length} listing{listings.length !== 1 ? 's' : ''} found
          </p>
        </div>

        {/* Listings Grid */}
        {listings.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-slate-700/50 p-12">
              <ShoppingCart className="mx-auto mb-4 text-gray-400" size={48} />
              <p className="text-white/60 text-lg mb-2">No listings found</p>
              <p className="text-white/40">Try adjusting your search criteria</p>
            </div>
          </div>
        ) : (
          <div className={`grid gap-6 ${
            viewMode === 'grid' 
              ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
              : 'grid-cols-1'
          }`}>
            {listings.map((listing) => (
              <div
                key={listing.id}
                className="bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-slate-700/50 overflow-hidden hover:bg-slate-800/70 transition-all duration-300"
              >
                <div className="relative">
                  <img
                    src={listing.image_url}
                    alt={listing.title}
                    className={`w-full object-cover ${viewMode === 'grid' ? 'h-48' : 'h-32'}`}
                  />
                  <div className="absolute top-3 left-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getListingTypeColor(listing.listing_type)} flex items-center space-x-1`}>
                      {getListingTypeIcon(listing.listing_type)}
                      <span>{listing.listing_type.charAt(0).toUpperCase() + listing.listing_type.slice(1)}</span>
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
                      <p className="text-gray-400 text-xs">Seller</p>
                      <p className="text-white text-sm font-mono">
                        {listing.seller_address.slice(0, 6)}...{listing.seller_address.slice(-4)}
                      </p>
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

                  <button
                    onClick={() => handlePurchase(listing)}
                    disabled={!canPurchase(listing)}
                    className={`w-full px-6 py-3 rounded-2xl font-semibold transition-all flex items-center justify-center space-x-2 ${
                      canPurchase(listing)
                        ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700'
                        : 'bg-gray-600/50 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <ShoppingCart size={20} />
                    <span>
                      {!currentAccount 
                        ? 'Connect Wallet' 
                        : listing.seller_address === currentAccount.address
                        ? 'Your Listing'
                        : listing.listing_type === 'private' && listing.authorized_buyer !== currentAccount.address
                        ? 'Not Authorized'
                        : 'Purchase'
                      }
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Marketplace
