import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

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

export interface EscrowTransaction {
  id: string
  listing_id: string
  buyer_address: string
  seller_address: string
  amount: number
  status: 'pending' | 'funds_locked' | 'completed' | 'disputed' | 'expired'
  created_at: string
  expires_at: string
  completed_at?: string
}
