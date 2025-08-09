import React, { useEffect, useState } from 'react'
import { Clock, User, Activity, RefreshCw, Bug } from 'lucide-react'
import { useSession } from '../hooks/useSession'
import { useCurrentAccount } from '@mysten/dapp-kit'

const SessionIndicator = () => {
  const { session, isLoading, debugSession, reloadSession } = useSession()
  const currentAccount = useCurrentAccount()
  const [showDebug, setShowDebug] = useState(false)

  // Force reload session data every 5 seconds for testing
  useEffect(() => {
    const interval = setInterval(() => {
      reloadSession()
    }, 5000)
    return () => clearInterval(interval)
  }, [reloadSession])

  const handleDebug = () => {
    debugSession()
    setShowDebug(!showDebug)
  }

  const handleReload = () => {
    reloadSession()
    window.location.reload()
  }

  return (
    <div className="fixed bottom-4 right-4 max-w-sm z-50">
      <div className="bg-slate-800/90 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <User className="text-white" size={16} />
            </div>
            <div>
              <p className="text-white font-semibold text-sm">Session Status</p>
              <p className="text-gray-400 text-xs">
                {isLoading ? 'Loading...' : 'Active'}
              </p>
            </div>
          </div>
          
          <div className="flex space-x-1">
            <button
              onClick={handleDebug}
              className="p-1 text-gray-400 hover:text-white transition-colors"
              title="Debug Session"
            >
              <Bug size={14} />
            </button>
            <button
              onClick={handleReload}
              className="p-1 text-gray-400 hover:text-white transition-colors"
              title="Reload Session"
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        {/* Session Info */}
        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-400">Visit Count:</span>
            <span className="text-white font-semibold">
              {session.visitCount || 0}
            </span>
          </div>
          
          {session.firstVisit && (
            <div className="flex justify-between">
              <span className="text-gray-400">First Visit:</span>
              <span className="text-white">
                {new Date(session.firstVisit).toLocaleDateString()}
              </span>
            </div>
          )}

          {currentAccount && (
            <div className="border-t border-slate-600 pt-2">
              <div className="flex justify-between mb-1">
                <span className="text-gray-400">Wallet:</span>
                <span className="text-green-400">Connected</span>
              </div>
              <p className="text-gray-300 font-mono text-xs">
                {currentAccount.address.slice(0, 8)}...{currentAccount.address.slice(-6)}
              </p>
            </div>
          )}

          {session.lastConnected && (
            <div className="flex items-center space-x-2 text-gray-400">
              <Clock size={12} />
              <span>Connected: {new Date(session.lastConnected).toLocaleTimeString()}</span>
            </div>
          )}

          {session.recentActivity && session.recentActivity.length > 0 && (
            <div className="border-t border-slate-600 pt-2">
              <div className="flex items-center space-x-2 text-gray-400 mb-2">
                <Activity size={12} />
                <span>Recent Activity ({session.recentActivity.length})</span>
              </div>
              <div className="space-y-1 max-h-20 overflow-y-auto">
                {session.recentActivity.slice(0, 3).map((activity, index) => (
                  <div key={index} className="text-xs text-gray-500">
                    {activity.type === 'listing_created' && '📝 Created listing'}
                    {activity.type === 'listing_purchased' && '🛒 Purchased item'}
                    {activity.type === 'escrow_completed' && '✅ Escrow completed'}
                    <span className="ml-2">
                      {new Date(activity.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Debug Info */}
        {showDebug && (
          <div className="border-t border-slate-600 pt-3 mt-3">
            <p className="text-yellow-400 text-xs font-semibold mb-2">Debug Info:</p>
            <div className="text-xs space-y-1 max-h-32 overflow-y-auto">
              <div className="text-gray-400">
                Session Keys: {Object.keys(session).length}
              </div>
              <div className="text-gray-400">
                Loading: {isLoading ? 'Yes' : 'No'}
              </div>
              <div className="text-gray-400">
                localStorage: {typeof Storage !== 'undefined' ? 'Available' : 'Not Available'}
              </div>
              <div className="text-gray-400">
                Raw Session: {JSON.stringify(session).slice(0, 50)}...
              </div>
            </div>
          </div>
        )}

        {/* Test Buttons */}
        <div className="border-t border-slate-600 pt-3 mt-3">
          <div className="flex space-x-2">
            <button
              onClick={() => {
                const testActivity = {
                  type: 'listing_created' as const,
                  timestamp: new Date().toISOString(),
                  data: { test: true }
                }
                // Manually add to localStorage for testing
                const existing = JSON.parse(localStorage.getItem('sui_marketplace_session') || '{}')
                const activities = existing.recentActivity || []
                existing.recentActivity = [testActivity, ...activities.slice(0, 9)]
                localStorage.setItem('sui_marketplace_session', JSON.stringify(existing))
                reloadSession()
              }}
              className="flex-1 px-2 py-1 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-lg hover:bg-blue-500/30 transition-all text-xs"
            >
              Test Activity
            </button>
            <button
              onClick={() => {
                localStorage.clear()
                window.location.reload()
              }}
              className="flex-1 px-2 py-1 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition-all text-xs"
            >
              Clear All
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SessionIndicator
