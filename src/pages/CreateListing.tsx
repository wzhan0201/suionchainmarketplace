import React, { useState } from 'react'
import { Upload, Image as ImageIcon, DollarSign, Tag, FileText, User, Lock, CheckCircle, Shield, Clock, ArrowRight } from 'lucide-react'
import { useCurrentAccount } from '@mysten/dapp-kit'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import WalletGuard from '../components/WalletGuard'
import { listingService } from '../services/listingService'
import { useSession } from '../hooks/useSession'

const CreateListing = () => {
  const currentAccount = useCurrentAccount()
  const navigate = useNavigate()
  const { addActivity } = useSession()
  const [listingType, setListingType] = useState<'standard' | 'private' | 'escrow'>('standard')
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: 'art',
    buyerAddress: '',
    isPrivateListing: false,
    escrowDuration: '7', // days
    image: null as File | null
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const categories = ['art', 'collectibles', 'gaming', 'music', 'photography', 'other']
  const escrowDurations = [
    { value: '1', label: '1 Day' },
    { value: '3', label: '3 Days' },
    { value: '7', label: '7 Days' },
    { value: '14', label: '14 Days' },
    { value: '30', label: '30 Days' }
  ]

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked
      setFormData(prev => ({ 
        ...prev, 
        [name]: checked,
        // Clear buyer address if switching to public listing
        ...(name === 'isPrivateListing' && !checked ? { buyerAddress: '' } : {})
      }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const handleListingTypeChange = (type: 'standard' | 'private' | 'escrow') => {
    setListingType(type)
    // Reset relevant fields when changing listing type
    setFormData(prev => ({
      ...prev,
      buyerAddress: '',
      isPrivateListing: type === 'private',
      escrowDuration: type === 'escrow' ? '7' : prev.escrowDuration
    }))
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast.error('Image size must be less than 10MB')
        return
      }
      setFormData(prev => ({ ...prev, image: file }))
    }
  }

  const validateBuyerAddress = (address: string): boolean => {
    // Basic Sui address validation (starts with 0x and is 66 characters long)
    const suiAddressRegex = /^0x[a-fA-F0-9]{64}$/
    return suiAddressRegex.test(address)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!currentAccount?.address) {
      toast.error('Please connect your wallet first')
      return
    }

    if (!formData.title || !formData.description || !formData.price) {
      toast.error('Please fill in all required fields')
      return
    }

    if (!formData.image) {
      toast.error('Please upload an image')
      return
    }

    if (parseFloat(formData.price) <= 0) {
      toast.error('Price must be greater than 0')
      return
    }

    // Validate buyer address for private listings
    if (listingType === 'private') {
      if (!formData.buyerAddress) {
        toast.error('Please specify a buyer address for private listings')
        return
      }

      if (!validateBuyerAddress(formData.buyerAddress)) {
        toast.error('Please enter a valid Sui address (0x followed by 64 hex characters)')
        return
      }

      if (formData.buyerAddress === currentAccount?.address) {
        toast.error('You cannot set yourself as the buyer')
        return
      }
    }

    // Validate buyer address for escrow listings
    if (listingType === 'escrow') {
      if (!formData.buyerAddress) {
        toast.error('Please specify a buyer address for escrow listings')
        return
      }

      if (!validateBuyerAddress(formData.buyerAddress)) {
        toast.error('Please enter a valid Sui address (0x followed by 64 hex characters)')
        return
      }

      if (formData.buyerAddress === currentAccount?.address) {
        toast.error('You cannot set yourself as the buyer')
        return
      }
    }

    setIsSubmitting(true)

    try {
      // Create listing using the service
      const listingData = {
        title: formData.title,
        description: formData.description,
        price: parseFloat(formData.price),
        category: formData.category,
        image: formData.image,
        listingType,
        buyerAddress: formData.buyerAddress || undefined,
        escrowDuration: listingType === 'escrow' ? parseInt(formData.escrowDuration) : undefined,
        sellerAddress: currentAccount.address,
      }

      const listing = await listingService.createListing(listingData)
      
      if (listing) {
        // Add to session activity
        addActivity({
          type: 'listing_created',
          timestamp: new Date().toISOString(),
          data: {
            listingId: listing.id,
            title: listing.title,
            type: listingType,
            price: listing.price
          }
        })

        toast.success(`${listingType.charAt(0).toUpperCase() + listingType.slice(1)} listing created successfully!`)
        
        // Navigate to marketplace after successful creation
        setTimeout(() => {
          navigate('/marketplace')
        }, 1000)
      }
      
    } catch (error) {
      console.error('Error creating listing:', error)
      toast.error('Failed to create listing. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <WalletGuard>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-12">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                <Upload className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                  Create Listing
                </h1>
                <p className="text-gray-400 mt-1">List your digital asset on the onchain marketplace</p>
              </div>
            </div>
            {currentAccount && (
              <div className="flex items-center space-x-2 text-sm">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-gray-400">Connected:</span>
                <span className="text-white font-mono">
                  {currentAccount.address.slice(0, 6)}...{currentAccount.address.slice(-4)}
                </span>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Listing Type Selection */}
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-slate-700/50 p-8">
              <h3 className="text-2xl font-bold text-white mb-8 flex items-center">
                <Tag className="mr-3 text-blue-400" size={24} />
                Listing Type
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Standard Listing */}
                <div 
                  className={`p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300 ${
                    listingType === 'standard' 
                      ? 'border-blue-500 bg-blue-500/10' 
                      : 'border-slate-600 hover:border-slate-500'
                  }`}
                  onClick={() => handleListingTypeChange('standard')}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                      <DollarSign className="text-white" size={20} />
                    </div>
                    <div className={`w-4 h-4 rounded-full border-2 ${
                      listingType === 'standard' ? 'border-blue-500 bg-blue-500' : 'border-slate-400'
                    }`} />
                  </div>
                  <h4 className="text-white font-semibold mb-2">Standard Listing</h4>
                  <p className="text-gray-400 text-sm">Open to all buyers, immediate purchase available</p>
                </div>

                {/* Private Listing */}
                <div 
                  className={`p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300 ${
                    listingType === 'private' 
                      ? 'border-purple-500 bg-purple-500/10' 
                      : 'border-slate-600 hover:border-slate-500'
                  }`}
                  onClick={() => handleListingTypeChange('private')}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                      <Lock className="text-white" size={20} />
                    </div>
                    <div className={`w-4 h-4 rounded-full border-2 ${
                      listingType === 'private' ? 'border-purple-500 bg-purple-500' : 'border-slate-400'
                    }`} />
                  </div>
                  <h4 className="text-white font-semibold mb-2">Private Listing</h4>
                  <p className="text-gray-400 text-sm">Restricted to specific buyer, direct sale</p>
                </div>

                {/* Escrow Listing */}
                <div 
                  className={`p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300 ${
                    listingType === 'escrow' 
                      ? 'border-green-500 bg-green-500/10' 
                      : 'border-slate-600 hover:border-slate-500'
                  }`}
                  onClick={() => handleListingTypeChange('escrow')}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                      <Shield className="text-white" size={20} />
                    </div>
                    <div className={`w-4 h-4 rounded-full border-2 ${
                      listingType === 'escrow' ? 'border-green-500 bg-green-500' : 'border-slate-400'
                    }`} />
                  </div>
                  <h4 className="text-white font-semibold mb-2">Escrow Listing</h4>
                  <p className="text-gray-400 text-sm">Secure transaction with escrow protection</p>
                </div>
              </div>

              {/* Listing Type Benefits */}
              <div className="mt-8 p-6 bg-slate-900/50 rounded-2xl">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-blue-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-400 text-sm">💡</span>
                  </div>
                  <div>
                    <h4 className="text-blue-400 font-semibold mb-2">
                      {listingType === 'standard' && 'Standard Listing Benefits'}
                      {listingType === 'private' && 'Private Listing Benefits'}
                      {listingType === 'escrow' && 'Escrow Listing Benefits'}
                    </h4>
                    <ul className="text-gray-300 text-sm space-y-1">
                      {listingType === 'standard' && (
                        <>
                          <li>• Maximum visibility to all buyers</li>
                          <li>• Instant purchase capability</li>
                          <li>• Lower transaction complexity</li>
                          <li>• Fastest settlement time</li>
                        </>
                      )}
                      {listingType === 'private' && (
                        <>
                          <li>• Exclusive access for specific buyers</li>
                          <li>• Perfect for commissioned artwork</li>
                          <li>• Direct peer-to-peer transactions</li>
                          <li>• Enhanced privacy and control</li>
                        </>
                      )}
                      {listingType === 'escrow' && (
                        <>
                          <li>• Funds held securely in smart contract</li>
                          <li>• Buyer protection against fraud</li>
                          <li>• Seller protection with guaranteed payment</li>
                          <li>• Dispute resolution mechanism</li>
                        </>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Image Upload */}
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-slate-700/50 p-8">
              <label className="block text-white font-semibold mb-6 flex items-center">
                <ImageIcon className="mr-3 text-blue-400" size={20} />
                Upload Asset *
              </label>
              <div className="relative border-2 border-dashed border-slate-600 rounded-2xl p-12 text-center hover:border-blue-400 transition-all duration-300 group">
                {formData.image ? (
                  <div className="space-y-4">
                    <img
                      src={URL.createObjectURL(formData.image)}
                      alt="Preview"
                      className="max-w-full h-64 object-cover mx-auto rounded-2xl shadow-2xl"
                    />
                    <div className="space-y-1">
                      <p className="text-white font-medium">{formData.image.name}</p>
                      <p className="text-gray-400 text-sm">
                        {(formData.image.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                      <Upload className="text-white" size={32} />
                    </div>
                    <div>
                      <p className="text-white text-lg font-medium mb-2">Drop your asset here</p>
                      <p className="text-gray-400">or click to browse files</p>
                      <p className="text-gray-500 text-sm mt-2">PNG, JPG, GIF up to 10MB</p>
                    </div>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* Basic Information */}
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-slate-700/50 p-8">
              <h3 className="text-2xl font-bold text-white mb-8 flex items-center">
                <FileText className="mr-3 text-blue-400" size={24} />
                Asset Details
              </h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="block text-white font-semibold">
                    Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Enter asset title"
                    className="w-full px-6 py-4 bg-slate-900/50 border border-slate-600 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    required
                    disabled={isSubmitting}
                    maxLength={100}
                  />
                  <p className="text-gray-500 text-xs">{formData.title.length}/100 characters</p>
                </div>

                <div className="space-y-2">
                  <label className="block text-white font-semibold">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-6 py-4 bg-slate-900/50 border border-slate-600 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    disabled={isSubmitting}
                  >
                    {categories.map(category => (
                      <option key={category} value={category} className="bg-slate-800">
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-8 space-y-2">
                <label className="block text-white font-semibold">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your asset..."
                  rows={4}
                  className="w-full px-6 py-4 bg-slate-900/50 border border-slate-600 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all"
                  required
                  disabled={isSubmitting}
                  maxLength={500}
                />
                <p className="text-gray-500 text-xs">{formData.description.length}/500 characters</p>
              </div>
            </div>

            {/* Buyer Configuration */}
            {(listingType === 'private' || listingType === 'escrow') && (
              <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-slate-700/50 p-8">
                <h3 className="text-2xl font-bold text-white mb-8 flex items-center">
                  {listingType === 'private' && <Lock className="mr-3 text-purple-400" size={24} />}
                  {listingType === 'escrow' && <Shield className="mr-3 text-green-400" size={24} />}
                  {listingType === 'private' ? 'Access Control' : 'Escrow Configuration'}
                </h3>
                
                <div className="space-y-8">
                  <div className={`${listingType === 'escrow' ? 'bg-green-500/10 border-green-500/20' : 'bg-purple-500/10 border-purple-500/20'} border rounded-2xl p-6`}>
                    <label className="block text-white font-semibold mb-4 flex items-center">
                      <User className={`mr-2 ${listingType === 'escrow' ? 'text-green-400' : 'text-purple-400'}`} size={16} />
                      {listingType === 'private' ? 'Authorized Buyer Address *' : 'Escrow Buyer Address *'}
                    </label>
                    <input
                      type="text"
                      name="buyerAddress"
                      value={formData.buyerAddress}
                      onChange={handleInputChange}
                      placeholder="0x1234567890abcdef1234567890abcdef12345678901234567890abcdef123456"
                      className="w-full px-6 py-4 bg-slate-900/50 border border-slate-600 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm transition-all"
                      required
                      disabled={isSubmitting}
                    />
                    <div className="mt-4 space-y-2">
                      <p className="text-gray-400 text-sm">
                        Enter the complete Sui wallet address (66 characters starting with 0x)
                      </p>
                      {formData.buyerAddress && !validateBuyerAddress(formData.buyerAddress) && (
                        <div className="flex items-center space-x-2 text-red-400 text-sm">
                          <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                          <span>Invalid Sui address format</span>
                        </div>
                      )}
                      {formData.buyerAddress && validateBuyerAddress(formData.buyerAddress) && (
                        <div className="flex items-center space-x-2 text-green-400 text-sm">
                          <CheckCircle size={16} />
                          <span>Valid Sui address format</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Escrow Duration */}
                  {listingType === 'escrow' && (
                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-6">
                      <label className="block text-white font-semibold mb-4 flex items-center">
                        <Clock className="mr-2 text-blue-400" size={16} />
                        Escrow Duration
                      </label>
                      <select
                        name="escrowDuration"
                        value={formData.escrowDuration}
                        onChange={handleInputChange}
                        className="w-full px-6 py-4 bg-slate-900/50 border border-slate-600 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        disabled={isSubmitting}
                      >
                        {escrowDurations.map(duration => (
                          <option key={duration.value} value={duration.value} className="bg-slate-800">
                            {duration.label}
                          </option>
                        ))}
                      </select>
                      <p className="text-gray-400 text-sm mt-2">
                        Time period for buyer to confirm receipt and release funds
                      </p>
                    </div>
                  )}

                  {/* Escrow Process Flow */}
                  {listingType === 'escrow' && (
                    <div className="bg-slate-900/50 border border-slate-600/50 rounded-2xl p-6">
                      <h4 className="text-green-400 font-semibold mb-4 flex items-center">
                        <ArrowRight className="mr-2" size={16} />
                        Escrow Process
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3 text-sm">
                          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-xs">1</div>
                          <span className="text-gray-300">Buyer initiates purchase, funds locked in escrow</span>
                        </div>
                        <div className="flex items-center space-x-3 text-sm">
                          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-xs">2</div>
                          <span className="text-gray-300">Asset delivered to buyer</span>
                        </div>
                        <div className="flex items-center space-x-3 text-sm">
                          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-xs">3</div>
                          <span className="text-gray-300">Buyer confirms receipt, funds released to seller</span>
                        </div>
                        <div className="flex items-center space-x-3 text-sm">
                          <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center text-white font-bold text-xs">!</div>
                          <span className="text-gray-300">Auto-release after {formData.escrowDuration} days if no disputes</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Pricing */}
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-slate-700/50 p-8">
              <h3 className="text-2xl font-bold text-white mb-8 flex items-center">
                <DollarSign className="mr-3 text-green-400" size={24} />
                Pricing
              </h3>
              
              <div className="space-y-2">
                <label className="block text-white font-semibold">
                  Price (SUI) *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    className="w-full px-6 py-4 bg-slate-900/50 border border-slate-600 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all text-2xl font-bold"
                    required
                    disabled={isSubmitting}
                  />
                  <div className="absolute right-6 top-1/2 transform -translate-y-1/2">
                    <span className="text-gray-400 font-semibold">SUI</span>
                  </div>
                </div>
                {formData.price && parseFloat(formData.price) > 0 && (
                  <p className="text-gray-400 text-sm mt-2">
                    ≈ ${(parseFloat(formData.price) * 2.5).toFixed(2)} USD (estimated)
                  </p>
                )}
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-8">
              <button
                type="button"
                className="flex-1 px-8 py-4 bg-slate-700/50 hover:bg-slate-700 text-white font-semibold rounded-2xl border border-slate-600 transition-all duration-200 disabled:opacity-50"
                disabled={isSubmitting}
              >
                Save Draft
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`flex-1 px-8 py-4 text-white font-semibold rounded-2xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3 shadow-lg ${
                  listingType === 'standard' 
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 shadow-blue-500/25'
                    : listingType === 'private'
                    ? 'bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 shadow-purple-500/25'
                    : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-green-500/25'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Creating Listing...</span>
                  </>
                ) : (
                  <>
                    {listingType === 'standard' && <DollarSign size={20} />}
                    {listingType === 'private' && <Lock size={20} />}
                    {listingType === 'escrow' && <Shield size={20} />}
                    <span>
                      Create {listingType === 'standard' ? 'Standard' : listingType === 'private' ? 'Private' : 'Escrow'} Listing
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </WalletGuard>
  )
}

export default CreateListing
