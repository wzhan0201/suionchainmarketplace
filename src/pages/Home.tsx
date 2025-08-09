import React from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag, Shield, Zap, Users } from 'lucide-react'

const Home = () => {
  const features = [
    {
      icon: ShoppingBag,
      title: 'Decentralized Marketplace',
      description: 'Trade digital assets directly on the Sui blockchain with complete transparency and security.'
    },
    {
      icon: Shield,
      title: 'Smart Contract Escrow',
      description: 'Built-in escrow service ensures safe transactions with automated dispute resolution.'
    },
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Powered by Sui\'s high-performance blockchain for instant transactions and low fees.'
    },
    {
      icon: Users,
      title: 'Community Driven',
      description: 'Join a growing community of creators, collectors, and traders in the Sui ecosystem.'
    }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              The Future of
              <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                {' '}Digital Trading
              </span>
            </h1>
            <p className="text-xl text-white/80 mb-8 max-w-3xl mx-auto">
              Experience the next generation of decentralized commerce with built-in escrow services, 
              powered by Sui's revolutionary blockchain technology.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/marketplace"
                className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-500 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-purple-600 transition-all duration-200 transform hover:scale-105"
              >
                Explore Marketplace
              </Link>
              <Link
                to="/create"
                className="px-8 py-4 backdrop-blur-md bg-white/10 text-white font-semibold rounded-xl border border-white/20 hover:bg-white/20 transition-all duration-200"
              >
                Create Listing
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4">Why Choose SuiMarket?</h2>
          <p className="text-xl text-white/80">Built for the future of decentralized commerce</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="backdrop-blur-md bg-white/10 p-8 rounded-2xl border border-white/20 hover:bg-white/20 transition-all duration-200 transform hover:scale-105"
            >
              <feature.icon className="w-12 h-12 text-cyan-400 mb-4" />
              <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
              <p className="text-white/80">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="backdrop-blur-md bg-white/10 rounded-3xl border border-white/20 p-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-cyan-400 mb-2">10K+</div>
              <div className="text-white/80">Active Users</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-purple-400 mb-2">50K+</div>
              <div className="text-white/80">Items Traded</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-pink-400 mb-2">$2M+</div>
              <div className="text-white/80">Volume Traded</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
