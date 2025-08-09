import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { SuiClientProvider, WalletProvider } from '@mysten/dapp-kit'
import { getFullnodeUrl } from '@mysten/sui/client'
import { Toaster } from 'react-hot-toast'
import Navbar from './components/Navbar'
import SessionIndicator from './components/SessionIndicator'
import CacheIndicator from './components/CacheIndicator'
import Home from './pages/Home'
import Marketplace from './pages/Marketplace'
import CreateListing from './pages/CreateListing'
import MyListings from './pages/MyListings'
import Escrow from './pages/Escrow'

const queryClient = new QueryClient()
const suiClient = getFullnodeUrl('testnet')

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SuiClientProvider networks={{ testnet: suiClient }} defaultNetwork="testnet">
        <WalletProvider>
          <Router>
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
              <Navbar />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/marketplace" element={<Marketplace />} />
                <Route path="/create" element={<CreateListing />} />
                <Route path="/my-listings" element={<MyListings />} />
                <Route path="/escrow" element={<Escrow />} />
              </Routes>
              <SessionIndicator />
              <CacheIndicator />
              <Toaster 
                position="top-right"
                toastOptions={{
                  style: {
                    background: 'rgba(30, 41, 59, 0.9)',
                    color: '#fff',
                    border: '1px solid rgba(148, 163, 184, 0.2)',
                    borderRadius: '16px',
                    backdropFilter: 'blur(16px)',
                  },
                }}
              />
            </div>
          </Router>
        </WalletProvider>
      </SuiClientProvider>
    </QueryClientProvider>
  )
}

export default App
