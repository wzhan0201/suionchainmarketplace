import React, { useState, useEffect } from 'react'
import { Database, RefreshCw, Trash2, Eye, EyeOff } from 'lucide-react'

const CacheIndicator = () => {
  const [cacheData, setCacheData] = useState<any>({})
  const [isExpanded, setIsExpanded] = useState(false)
  const [showRawData, setShowRawData] = useState(false)

  const refreshCacheData = () => {
    try {
      const data: any = {}
      
      // Get all localStorage items that might be cache
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && (key.includes('sui_marketplace') || key.includes('cache'))) {
          try {
            const value = localStorage.getItem(key)
            data[key] = value ? JSON.parse(value) : null
          } catch {
            data[key] = localStorage.getItem(key) // Store as string if not JSON
          }
        }
      }
      
      setCacheData(data)
      console.log('🔍 Cache data refreshed:', data)
    } catch (error) {
      console.error('Error refreshing cache data:', error)
    }
  }

  useEffect(() => {
    refreshCacheData()
    const interval = setInterval(refreshCacheData, 2000) // Refresh every 2 seconds
    return () => clearInterval(interval)
  }, [])

  const handleClearAll = () => {
    localStorage.clear()
    setCacheData({})
    setTimeout(() => window.location.reload(), 500)
  }

  const handleClearItem = (key: string) => {
    localStorage.removeItem(key)
    refreshCacheData()
  }

  const cacheKeys = Object.keys(cacheData)
  const totalSize = JSON.stringify(cacheData).length

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <div className="bg-slate-800/90 backdrop-blur-xl rounded-2xl border border-slate-700/50 overflow-hidden">
        {/* Compact View */}
        <div 
          className="p-3 cursor-pointer hover:bg-slate-700/50 transition-colors"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-600 rounded-xl flex items-center justify-center">
              <Database className="text-white" size={16} />
            </div>
            <div>
              <p className="text-white font-semibold text-sm">Cache Monitor</p>
              <p className="text-gray-400 text-xs">
                {cacheKeys.length} items • {(totalSize / 1024).toFixed(1)} KB
              </p>
            </div>
            <div className={`w-2 h-2 rounded-full ${cacheKeys.length > 0 ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
          </div>
        </div>

        {/* Expanded View */}
        {isExpanded && (
          <div className="border-t border-slate-600 p-4 max-w-md max-h-96 overflow-y-auto">
            <div className="space-y-3">
              {/* Controls */}
              <div className="flex space-x-2">
                <button
                  onClick={refreshCacheData}
                  className="flex-1 px-3 py-2 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-xl hover:bg-blue-500/30 transition-all text-xs flex items-center justify-center space-x-1"
                >
                  <RefreshCw size={12} />
                  <span>Refresh</span>
                </button>
                
                <button
                  onClick={() => setShowRawData(!showRawData)}
                  className="flex-1 px-3 py-2 bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-xl hover:bg-purple-500/30 transition-all text-xs flex items-center justify-center space-x-1"
                >
                  {showRawData ? <EyeOff size={12} /> : <Eye size={12} />}
                  <span>{showRawData ? 'Hide' : 'Show'} Raw</span>
                </button>
                
                <button
                  onClick={handleClearAll}
                  className="flex-1 px-3 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl hover:bg-red-500/30 transition-all text-xs flex items-center justify-center space-x-1"
                >
                  <Trash2 size={12} />
                  <span>Clear All</span>
                </button>
              </div>

              {/* Cache Items */}
              {cacheKeys.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-gray-400 text-sm">No cache data found</p>
                  <p className="text-gray-500 text-xs">Try interacting with the app</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {cacheKeys.map((key) => (
                    <div key={key} className="bg-slate-900/50 rounded-xl p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white text-sm font-semibold truncate">
                          {key.replace('sui_marketplace_', '')}
                        </span>
                        <button
                          onClick={() => handleClearItem(key)}
                          className="text-red-400 hover:text-red-300 transition-colors"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                      
                      {showRawData ? (
                        <pre className="text-xs text-gray-400 bg-slate-800 p-2 rounded overflow-x-auto max-h-20">
                          {JSON.stringify(cacheData[key], null, 2)}
                        </pre>
                      ) : (
                        <div className="text-xs text-gray-400">
                          {typeof cacheData[key] === 'object' ? (
                            <div>
                              {Object.keys(cacheData[key] || {}).map((subKey) => (
                                <div key={subKey} className="flex justify-between">
                                  <span>{subKey}:</span>
                                  <span className="text-gray-300">
                                    {typeof cacheData[key][subKey] === 'object' 
                                      ? `{${Object.keys(cacheData[key][subKey] || {}).length} keys}`
                                      : String(cacheData[key][subKey]).slice(0, 20)
                                    }
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span>{String(cacheData[key]).slice(0, 50)}...</span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="text-xs text-gray-500 text-center pt-2 border-t border-slate-600">
                Real-time cache monitoring • Auto-refresh every 2s
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CacheIndicator
