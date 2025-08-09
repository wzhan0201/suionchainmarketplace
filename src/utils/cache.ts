interface CacheItem<T> {
  data: T
  timestamp: number
  expiresAt?: number
}

interface CacheConfig {
  ttl?: number // Time to live in milliseconds
  maxSize?: number // Maximum number of items
  version?: string // Cache version for invalidation
}

class CacheManager {
  private prefix = 'sui_marketplace_cache_'
  private version = '1.0.0'

  // Set item in cache with optional TTL
  set<T>(key: string, data: T, config?: CacheConfig): void {
    try {
      const cacheKey = this.prefix + key
      const now = Date.now()
      const item: CacheItem<T> = {
        data,
        timestamp: now,
        expiresAt: config?.ttl ? now + config.ttl : undefined
      }

      // Add version info
      const versionedItem = {
        ...item,
        version: config?.version || this.version
      }

      localStorage.setItem(cacheKey, JSON.stringify(versionedItem))
      
      // Update cache index for cleanup
      this.updateCacheIndex(key, now)
    } catch (error) {
      console.error('Cache set error:', error)
      // If localStorage is full, try to clear old items
      this.cleanup()
      try {
        localStorage.setItem(this.prefix + key, JSON.stringify({ data, timestamp: Date.now() }))
      } catch (retryError) {
        console.error('Cache retry failed:', retryError)
      }
    }
  }

  // Get item from cache
  get<T>(key: string): T | null {
    try {
      const cacheKey = this.prefix + key
      const cached = localStorage.getItem(cacheKey)
      
      if (!cached) return null

      const item: CacheItem<T> & { version?: string } = JSON.parse(cached)
      
      // Check version compatibility
      if (item.version && item.version !== this.version) {
        this.remove(key)
        return null
      }

      // Check expiration
      if (item.expiresAt && Date.now() > item.expiresAt) {
        this.remove(key)
        return null
      }

      return item.data
    } catch (error) {
      console.error('Cache get error:', error)
      return null
    }
  }

  // Remove item from cache
  remove(key: string): void {
    try {
      localStorage.removeItem(this.prefix + key)
      this.removeFromCacheIndex(key)
    } catch (error) {
      console.error('Cache remove error:', error)
    }
  }

  // Clear all cache
  clear(): void {
    try {
      const keys = Object.keys(localStorage).filter(key => key.startsWith(this.prefix))
      keys.forEach(key => localStorage.removeItem(key))
      localStorage.removeItem(this.prefix + 'index')
    } catch (error) {
      console.error('Cache clear error:', error)
    }
  }

  // Check if item exists and is valid
  has(key: string): boolean {
    return this.get(key) !== null
  }

  // Get cache size
  size(): number {
    try {
      return Object.keys(localStorage).filter(key => key.startsWith(this.prefix)).length
    } catch (error) {
      return 0
    }
  }

  // Update cache index for cleanup management
  private updateCacheIndex(key: string, timestamp: number): void {
    try {
      const indexKey = this.prefix + 'index'
      const index = JSON.parse(localStorage.getItem(indexKey) || '{}')
      index[key] = timestamp
      localStorage.setItem(indexKey, JSON.stringify(index))
    } catch (error) {
      console.error('Cache index update error:', error)
    }
  }

  // Remove from cache index
  private removeFromCacheIndex(key: string): void {
    try {
      const indexKey = this.prefix + 'index'
      const index = JSON.parse(localStorage.getItem(indexKey) || '{}')
      delete index[key]
      localStorage.setItem(indexKey, JSON.stringify(index))
    } catch (error) {
      console.error('Cache index remove error:', error)
    }
  }

  // Cleanup old cache items
  cleanup(): void {
    try {
      const indexKey = this.prefix + 'index'
      const index = JSON.parse(localStorage.getItem(indexKey) || '{}')
      const now = Date.now()
      const maxAge = 7 * 24 * 60 * 60 * 1000 // 7 days

      Object.entries(index).forEach(([key, timestamp]) => {
        if (now - (timestamp as number) > maxAge) {
          this.remove(key)
        }
      })
    } catch (error) {
      console.error('Cache cleanup error:', error)
    }
  }

  // Get cache statistics
  getStats(): { size: number; keys: string[]; totalSize: string } {
    try {
      const keys = Object.keys(localStorage).filter(key => key.startsWith(this.prefix))
      const totalSize = keys.reduce((size, key) => {
        return size + (localStorage.getItem(key)?.length || 0)
      }, 0)

      return {
        size: keys.length,
        keys: keys.map(key => key.replace(this.prefix, '')),
        totalSize: `${(totalSize / 1024).toFixed(2)} KB`
      }
    } catch (error) {
      return { size: 0, keys: [], totalSize: '0 KB' }
    }
  }
}

export const cache = new CacheManager()

// Cache keys constants
export const CACHE_KEYS = {
  LISTINGS: 'listings',
  USER_LISTINGS: 'user_listings',
  SESSION: 'session',
  WALLET_DATA: 'wallet_data',
  MARKETPLACE_FILTERS: 'marketplace_filters',
  RECENT_ACTIVITY: 'recent_activity',
  USER_PREFERENCES: 'user_preferences',
  ESCROW_TRANSACTIONS: 'escrow_transactions'
} as const

// Cache TTL constants (in milliseconds)
export const CACHE_TTL = {
  SHORT: 5 * 60 * 1000,      // 5 minutes
  MEDIUM: 30 * 60 * 1000,    // 30 minutes
  LONG: 2 * 60 * 60 * 1000,  // 2 hours
  PERSISTENT: undefined       // No expiration
} as const
