import { useState, useEffect, useCallback } from 'react'
import { useCurrentAccount } from '@mysten/dapp-kit'

interface SessionData {
  walletAddress?: string
  lastConnected?: string
  preferences?: {
    theme?: 'dark' | 'light'
    currency?: 'SUI' | 'USD'
    notifications?: boolean
  }
  recentActivity?: Array<{
    type: 'listing_created' | 'listing_purchased' | 'escrow_completed'
    timestamp: string
    data: any
  }>
  marketplaceFilters?: {
    category: string
    listingType: string
    sortBy: string
    searchQuery: string
  }
  visitCount?: number
  firstVisit?: string
}

const SESSION_KEY = 'sui_marketplace_session'
const ACTIVITY_KEY = 'sui_marketplace_activity'
const PREFERENCES_KEY = 'sui_marketplace_preferences'
const FILTERS_KEY = 'sui_marketplace_filters'

// Direct localStorage functions with error handling
const saveToStorage = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data))
    console.log(`✅ Saved to ${key}:`, data)
    return true
  } catch (error) {
    console.error(`❌ Failed to save to ${key}:`, error)
    return false
  }
}

const loadFromStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const stored = localStorage.getItem(key)
    if (stored) {
      const parsed = JSON.parse(stored)
      console.log(`✅ Loaded from ${key}:`, parsed)
      return parsed
    }
  } catch (error) {
    console.error(`❌ Failed to load from ${key}:`, error)
  }
  return defaultValue
}

const removeFromStorage = (key: string) => {
  try {
    localStorage.removeItem(key)
    console.log(`✅ Removed ${key}`)
  } catch (error) {
    console.error(`❌ Failed to remove ${key}:`, error)
  }
}

export const useSession = () => {
  const currentAccount = useCurrentAccount()
  
  // Initialize session from localStorage
  const [session, setSession] = useState<SessionData>(() => {
    console.log('🔄 Initializing session from localStorage...')
    const stored = loadFromStorage<SessionData>(SESSION_KEY, {})
    console.log('📦 Initial session data:', stored)
    return stored
  })
  
  const [isLoading, setIsLoading] = useState(true)

  // Force session reload from localStorage
  const reloadSession = useCallback(() => {
    console.log('🔄 Reloading session from localStorage...')
    const stored = loadFromStorage<SessionData>(SESSION_KEY, {})
    setSession(stored)
    return stored
  }, [])

  // Save session to localStorage
  const saveSession = useCallback((sessionData: SessionData) => {
    console.log('💾 Saving session:', sessionData)
    setSession(sessionData)
    saveToStorage(SESSION_KEY, sessionData)
  }, [])

  // Initialize session on mount
  useEffect(() => {
    console.log('🚀 Session hook mounted, loading data...')
    
    try {
      let currentSession = loadFromStorage<SessionData>(SESSION_KEY, {})
      
      // Increment visit count
      const visitCount = (currentSession.visitCount || 0) + 1
      const firstVisit = currentSession.firstVisit || new Date().toISOString()
      
      const updatedSession: SessionData = {
        ...currentSession,
        visitCount,
        firstVisit,
        preferences: {
          theme: 'dark',
          currency: 'SUI',
          notifications: true,
          ...currentSession.preferences
        }
      }
      
      console.log('📊 Session initialized with visit count:', visitCount)
      saveSession(updatedSession)
      
    } catch (error) {
      console.error('❌ Error initializing session:', error)
      // Create fresh session
      const newSession: SessionData = {
        visitCount: 1,
        firstVisit: new Date().toISOString(),
        preferences: {
          theme: 'dark',
          currency: 'SUI',
          notifications: true
        }
      }
      saveSession(newSession)
    } finally {
      setIsLoading(false)
    }
  }, [saveSession])

  // Update session when wallet connects/disconnects
  useEffect(() => {
    if (currentAccount?.address) {
      console.log('🔗 Wallet connected:', currentAccount.address)
      const updatedSession: SessionData = {
        ...session,
        walletAddress: currentAccount.address,
        lastConnected: new Date().toISOString(),
      }
      saveSession(updatedSession)
    } else if (session.walletAddress) {
      console.log('🔌 Wallet disconnected')
      const updatedSession: SessionData = {
        ...session,
        walletAddress: undefined,
        lastConnected: undefined,
      }
      saveSession(updatedSession)
    }
  }, [currentAccount?.address, session, saveSession])

  const updateSession = useCallback((updates: Partial<SessionData>) => {
    console.log('🔄 Updating session with:', updates)
    const newSession = { ...session, ...updates }
    saveSession(newSession)
  }, [session, saveSession])

  const addActivity = useCallback((activity: SessionData['recentActivity'][0]) => {
    try {
      console.log('📝 Adding activity:', activity)
      const currentActivity = session.recentActivity || []
      const newActivity = [activity, ...currentActivity.slice(0, 9)] // Keep last 10 activities
      
      // Update session
      updateSession({ recentActivity: newActivity })
      
      // Also save separately for quick access
      saveToStorage(ACTIVITY_KEY, newActivity)
      
    } catch (error) {
      console.error('❌ Error adding activity:', error)
    }
  }, [session.recentActivity, updateSession])

  const updatePreferences = useCallback((preferences: Partial<SessionData['preferences']>) => {
    console.log('⚙️ Updating preferences:', preferences)
    const newPreferences = { ...session.preferences, ...preferences }
    updateSession({ preferences: newPreferences })
    
    // Save separately
    saveToStorage(PREFERENCES_KEY, newPreferences)
  }, [session.preferences, updateSession])

  const updateMarketplaceFilters = useCallback((filters: Partial<SessionData['marketplaceFilters']>) => {
    console.log('🔍 Updating marketplace filters:', filters)
    const newFilters = { ...session.marketplaceFilters, ...filters }
    updateSession({ marketplaceFilters: newFilters })
    
    // Save separately
    saveToStorage(FILTERS_KEY, newFilters)
  }, [session.marketplaceFilters, updateSession])

  const clearSession = useCallback(() => {
    console.log('🗑️ Clearing session')
    setSession({})
    removeFromStorage(SESSION_KEY)
    removeFromStorage(ACTIVITY_KEY)
    removeFromStorage(PREFERENCES_KEY)
    removeFromStorage(FILTERS_KEY)
  }, [])

  const isWalletConnected = useCallback(() => {
    return !!currentAccount?.address && session.walletAddress === currentAccount.address
  }, [currentAccount?.address, session.walletAddress])

  // Get cached data with fallbacks
  const getCachedActivity = useCallback(() => {
    const activity = loadFromStorage(ACTIVITY_KEY, session.recentActivity || [])
    return activity
  }, [session.recentActivity])

  const getCachedPreferences = useCallback(() => {
    const preferences = loadFromStorage(PREFERENCES_KEY, session.preferences || {})
    return preferences
  }, [session.preferences])

  const getCachedFilters = useCallback(() => {
    const filters = loadFromStorage(FILTERS_KEY, session.marketplaceFilters || {
      category: 'all',
      listingType: 'all',
      sortBy: 'newest',
      searchQuery: ''
    })
    return filters
  }, [session.marketplaceFilters])

  // Debug function to check localStorage
  const debugSession = useCallback(() => {
    console.log('🔍 Session Debug Info:')
    console.log('Current session state:', session)
    console.log('localStorage session:', loadFromStorage(SESSION_KEY, null))
    console.log('localStorage activity:', loadFromStorage(ACTIVITY_KEY, null))
    console.log('localStorage preferences:', loadFromStorage(PREFERENCES_KEY, null))
    console.log('localStorage filters:', loadFromStorage(FILTERS_KEY, null))
    console.log('Wallet connected:', isWalletConnected())
    console.log('Current account:', currentAccount?.address)
  }, [session, isWalletConnected, currentAccount])

  // Auto-debug on every render in development
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      debugSession()
    }
  }, [debugSession])

  return {
    session,
    isLoading,
    updateSession,
    addActivity,
    updatePreferences,
    updateMarketplaceFilters,
    clearSession,
    isWalletConnected,
    getCachedActivity,
    getCachedPreferences,
    getCachedFilters,
    reloadSession,
    debugSession, // Expose for manual debugging
  }
}
