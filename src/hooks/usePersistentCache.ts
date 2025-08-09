import { useState, useEffect, useCallback } from 'react'
import { cache, CACHE_KEYS, CACHE_TTL } from '../utils/cache'

interface UsePersistentCacheOptions {
  ttl?: number
  refreshOnMount?: boolean
  syncAcrossTabs?: boolean
}

export function usePersistentCache<T>(
  key: string,
  initialData: T,
  options: UsePersistentCacheOptions = {}
) {
  const { ttl = CACHE_TTL.MEDIUM, refreshOnMount = true, syncAcrossTabs = true } = options
  
  const [data, setData] = useState<T>(() => {
    // Try to load from cache on initialization
    const cached = cache.get<T>(key)
    return cached !== null ? cached : initialData
  })
  
  const [isLoading, setIsLoading] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  // Update cache when data changes
  const updateCache = useCallback((newData: T) => {
    setData(newData)
    cache.set(key, newData, { ttl })
    setLastUpdated(new Date())
  }, [key, ttl])

  // Force refresh from cache
  const refreshFromCache = useCallback(() => {
    const cached = cache.get<T>(key)
    if (cached !== null) {
      setData(cached)
      setLastUpdated(new Date())
      return true
    }
    return false
  }, [key])

  // Clear cache for this key
  const clearCache = useCallback(() => {
    cache.remove(key)
    setData(initialData)
    setLastUpdated(null)
  }, [key, initialData])

  // Check if cache exists and is valid
  const isCached = useCallback(() => {
    return cache.has(key)
  }, [key])

  // Sync across tabs using storage events
  useEffect(() => {
    if (!syncAcrossTabs) return

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === `sui_marketplace_cache_${key}` && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue)
          if (parsed.data) {
            setData(parsed.data)
            setLastUpdated(new Date())
          }
        } catch (error) {
          console.error('Error syncing cache across tabs:', error)
        }
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [key, syncAcrossTabs])

  // Load from cache on mount
  useEffect(() => {
    if (refreshOnMount) {
      refreshFromCache()
    }
  }, [refreshOnMount, refreshFromCache])

  return {
    data,
    setData: updateCache,
    isLoading,
    setIsLoading,
    lastUpdated,
    refreshFromCache,
    clearCache,
    isCached,
  }
}

// Specialized hooks for common cache patterns
export function useListingsCache() {
  return usePersistentCache(CACHE_KEYS.LISTINGS, [], {
    ttl: CACHE_TTL.MEDIUM,
    syncAcrossTabs: true
  })
}

export function useUserListingsCache(userAddress?: string) {
  const key = userAddress ? `${CACHE_KEYS.USER_LISTINGS}_${userAddress}` : CACHE_KEYS.USER_LISTINGS
  return usePersistentCache(key, [], {
    ttl: CACHE_TTL.MEDIUM,
    syncAcrossTabs: true
  })
}

export function useSessionCache() {
  return usePersistentCache(CACHE_KEYS.SESSION, {}, {
    ttl: CACHE_TTL.PERSISTENT,
    syncAcrossTabs: true
  })
}

export function useMarketplaceFiltersCache() {
  return usePersistentCache(CACHE_KEYS.MARKETPLACE_FILTERS, {
    category: 'all',
    listingType: 'all',
    sortBy: 'newest',
    searchQuery: ''
  }, {
    ttl: CACHE_TTL.LONG,
    syncAcrossTabs: false
  })
}
