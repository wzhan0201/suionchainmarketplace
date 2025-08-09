import toast from 'react-hot-toast'
import { cache, CACHE_KEYS, CACHE_TTL } from '../utils/cache'

export interface CreateListingData {
  title: string
  description: string
  price: number
  category: string
  image: File
  listingType: 'standard' | 'private' | 'escrow'
  buyerAddress?: string
  escrowDuration?: number
  sellerAddress: string
}

export interface Listing {
  id: string
  seller_address: string
  title: string
  description: string
  price: number
  category: string
  image_url: string
  is_active: boolean
  listing_type: 'standard' | 'private' | 'escrow'
  authorized_buyer?: string
  escrow_duration_days?: number
  created_at: string
  updated_at: string
}

// Initialize with cached data or default mock data
const getInitialListings = (): Listing[] => {
  const cached = cache.get<Listing[]>(CACHE_KEYS.LISTINGS)
  if (cached && cached.length > 0) {
    return cached
  }

  // Default mock data
  return [
    {
      id: '1',
      seller_address: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
      title: 'Digital Art Collection #001',
      description: 'A beautiful digital art piece featuring abstract geometric patterns with vibrant colors.',
      price: 5.5,
      category: 'art',
      image_url: 'https://images.pexels.com/photos/1266808/pexels-photo-1266808.jpeg?auto=compress&cs=tinysrgb&w=800',
      is_active: true,
      listing_type: 'standard',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: '2',
      seller_address: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
      title: 'Rare Gaming NFT',
      description: 'Exclusive gaming collectible with special abilities and unique design.',
      price: 12.0,
      category: 'gaming',
      image_url: 'https://images.pexels.com/photos/442576/pexels-photo-442576.jpeg?auto=compress&cs=tinysrgb&w=800',
      is_active: true,
      listing_type: 'private',
      authorized_buyer: '0x9876543210fedcba9876543210fedcba9876543210fedcba9876543210fedcba',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: '3',
      seller_address: '0xfedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321',
      title: 'Music Album Cover',
      description: 'Original album cover artwork for electronic music album.',
      price: 8.75,
      category: 'music',
      image_url: 'https://images.pexels.com/photos/164938/pexels-photo-164938.jpeg?auto=compress&cs=tinysrgb&w=800',
      is_active: true,
      listing_type: 'escrow',
      authorized_buyer: '0x1111222233334444555566667777888899990000aaaabbbbccccddddeeeeffff',
      escrow_duration_days: 7,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  ]
}

let mockListings = getInitialListings()
let nextId = Math.max(...mockListings.map(l => parseInt(l.id))) + 1

// Cache listings whenever they change
const updateListingsCache = (listings: Listing[]) => {
  mockListings = listings
  cache.set(CACHE_KEYS.LISTINGS, listings, { ttl: CACHE_TTL.MEDIUM })
}

export const listingService = {
  async createListing(data: CreateListingData): Promise<Listing | null> {
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Create mock image URL
      const imageUrl = URL.createObjectURL(data.image)

      // Create new listing
      const newListing: Listing = {
        id: nextId.toString(),
        seller_address: data.sellerAddress,
        title: data.title,
        description: data.description,
        price: data.price,
        category: data.category,
        image_url: imageUrl,
        is_active: true,
        listing_type: data.listingType,
        authorized_buyer: data.buyerAddress || undefined,
        escrow_duration_days: data.escrowDuration || undefined,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

      // Add to listings and update cache
      const updatedListings = [newListing, ...mockListings]
      updateListingsCache(updatedListings)
      nextId++

      // Cache user-specific listings
      const userListings = updatedListings.filter(l => l.seller_address === data.sellerAddress)
      cache.set(`${CACHE_KEYS.USER_LISTINGS}_${data.sellerAddress}`, userListings, { ttl: CACHE_TTL.MEDIUM })

      return newListing
    } catch (error) {
      console.error('Error creating listing:', error)
      toast.error('Failed to create listing. Please try again.')
      return null
    }
  },

  async uploadImage(file: File): Promise<string | null> {
    try {
      // Mock image upload - in real app this would upload to Supabase
      return URL.createObjectURL(file)
    } catch (error) {
      console.error('Error uploading image:', error)
      return null
    }
  },

  async getListings(filters?: {
    category?: string
    listingType?: string
    sellerAddress?: string
    isActive?: boolean
  }): Promise<Listing[]> {
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))

      // Get fresh data from cache
      const cachedListings = cache.get<Listing[]>(CACHE_KEYS.LISTINGS)
      const currentListings = cachedListings || mockListings

      let filtered = [...currentListings]

      if (filters?.category && filters.category !== 'all') {
        filtered = filtered.filter(listing => listing.category === filters.category)
      }
      if (filters?.listingType && filters.listingType !== 'all') {
        filtered = filtered.filter(listing => listing.listing_type === filters.listingType)
      }
      if (filters?.sellerAddress) {
        filtered = filtered.filter(listing => listing.seller_address === filters.sellerAddress)
        
        // Cache user-specific listings
        cache.set(`${CACHE_KEYS.USER_LISTINGS}_${filters.sellerAddress}`, filtered, { ttl: CACHE_TTL.MEDIUM })
      }
      if (filters?.isActive !== undefined) {
        filtered = filtered.filter(listing => listing.is_active === filters.isActive)
      }

      return filtered
    } catch (error) {
      console.error('Error fetching listings:', error)
      return []
    }
  },

  async getListingById(id: string): Promise<Listing | null> {
    try {
      const cachedListings = cache.get<Listing[]>(CACHE_KEYS.LISTINGS) || mockListings
      const listing = cachedListings.find(l => l.id === id)
      return listing || null
    } catch (error) {
      console.error('Error fetching listing:', error)
      return null
    }
  },

  async updateListing(id: string, updates: Partial<Listing>): Promise<boolean> {
    try {
      const cachedListings = cache.get<Listing[]>(CACHE_KEYS.LISTINGS) || mockListings
      const index = cachedListings.findIndex(l => l.id === id)
      
      if (index !== -1) {
        const updatedListings = [...cachedListings]
        updatedListings[index] = { 
          ...updatedListings[index], 
          ...updates, 
          updated_at: new Date().toISOString() 
        }
        
        updateListingsCache(updatedListings)
        
        // Update user-specific cache if needed
        const listing = updatedListings[index]
        const userCacheKey = `${CACHE_KEYS.USER_LISTINGS}_${listing.seller_address}`
        const userListings = cache.get<Listing[]>(userCacheKey)
        if (userListings) {
          const userIndex = userListings.findIndex(l => l.id === id)
          if (userIndex !== -1) {
            const updatedUserListings = [...userListings]
            updatedUserListings[userIndex] = updatedListings[index]
            cache.set(userCacheKey, updatedUserListings, { ttl: CACHE_TTL.MEDIUM })
          }
        }
        
        return true
      }
      return false
    } catch (error) {
      console.error('Error updating listing:', error)
      return false
    }
  },

  async deactivateListing(id: string): Promise<boolean> {
    return this.updateListing(id, { is_active: false })
  },

  // Cache management methods
  clearCache(): void {
    cache.remove(CACHE_KEYS.LISTINGS)
    // Clear all user-specific caches
    const stats = cache.getStats()
    stats.keys.forEach(key => {
      if (key.startsWith(CACHE_KEYS.USER_LISTINGS)) {
        cache.remove(key)
      }
    })
  },

  getCacheStats() {
    return cache.getStats()
  }
}
