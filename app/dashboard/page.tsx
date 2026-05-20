"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'
import { fetchUserBookings, Booking } from '@/lib/db/bookings'
import { User, Plane, Calendar, MapPin, LogOut, Loader } from 'lucide-react'

// Use Booking type from lib to stay in sync with DB types

export default function DashboardPage() {
  const router = useRouter()
  const { user, isLoading: authLoading, isAuthenticated, signOut } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth/login')
      return
    }

    if (user && isAuthenticated) {
      loadBookings()
    }
  }, [user, isAuthenticated, authLoading])

  const loadBookings = async () => {
    try {
      setIsLoading(true)
      const data = await fetchUserBookings(user!.id)
      setBookings(data || [])
    } catch (err) {
      console.error('Error loading bookings:', err)
      setError('Failed to load bookings')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    router.push('/')
  }

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-3 border-cyan-400/30 border-t-cyan-400 rounded-full"
        />
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return null
  }

  return (
    <div className="min-h-screen pt-8 pb-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto px-4"
      >
        {/* Header */}
        <div className="glass-premium p-8 rounded-2xl mb-8">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                <User size={32} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Welcome, {user.user_metadata?.first_name || 'Traveler'}!</h1>
                <p className="text-text-secondary flex items-center gap-2 mt-1">
                  <span>{user.email}</span>
                </p>
              </div>
            </div>

            <motion.button
              onClick={handleSignOut}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-6 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:border-red-500/50 transition flex items-center gap-2"
            >
              <LogOut size={18} /> Sign Out
            </motion.button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8 pt-8 border-t border-white/10">
            <div className="bg-white/5 p-4 rounded-lg">
              <p className="text-xs text-text-secondary uppercase tracking-wide">Total Bookings</p>
              <p className="text-3xl font-bold text-cyan-400 mt-1">{bookings.length}</p>
            </div>
            <div className="bg-white/5 p-4 rounded-lg">
              <p className="text-xs text-text-secondary uppercase tracking-wide">Confirmed</p>
              <p className="text-3xl font-bold text-green-400 mt-1">{bookings.filter(b => b.status === 'confirmed').length}</p>
            </div>
            <div className="bg-white/5 p-4 rounded-lg">
              <p className="text-xs text-text-secondary uppercase tracking-wide">Pending</p>
              <p className="text-3xl font-bold text-yellow-400 mt-1">{bookings.filter(b => b.status === 'pending').length}</p>
            </div>
            <div className="bg-white/5 p-4 rounded-lg">
              <p className="text-xs text-text-secondary uppercase tracking-wide">Total Spent</p>
              <p className="text-3xl font-bold text-purple-400 mt-1">${bookings.reduce((sum, b) => sum + (b.total_amount || 0), 0).toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Bookings Section */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Your Bookings</h2>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300"
            >
              {error}
            </motion.div>
          )}

          {bookings.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-premium p-12 rounded-2xl text-center"
            >
              <Plane size={48} className="mx-auto text-cyan-400 opacity-50 mb-4" />
              <p className="text-xl text-text-secondary">No bookings yet</p>
              <p className="text-sm text-text-secondary mt-2">Start your journey by searching and booking flights</p>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking, i) => (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-premium p-6 rounded-2xl hover:shadow-lg transition"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    {/* PNR & Status */}
                    <div className="md:col-span-3">
                      <p className="text-xs text-text-secondary uppercase tracking-wide">Confirmation</p>
                      <p className="text-2xl font-bold text-cyan-400 mt-1 font-mono">{booking.pnr}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <div className={`w-2 h-2 rounded-full ${
                          booking.status === 'confirmed' ? 'bg-green-400' : 
                          booking.status === 'pending' ? 'bg-yellow-400' : 'bg-red-400'
                        }`} />
                        <span className="text-xs text-text-secondary capitalize">{booking.status}</span>
                      </div>
                    </div>

                    {/* Flight Info */}
                    <div className="md:col-span-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-3xl font-bold text-white">{booking.flight?.originAirport?.iata || 'DXB'}</p>
                          <p className="text-xs text-text-secondary mt-1">{booking.flight?.originAirport?.city || 'Departure'}</p>
                        </div>
                        
                        <div className="flex flex-col items-center gap-2">
                          <div className="h-1 w-8 bg-gradient-to-r from-cyan-400 to-purple-600 rounded-full" />
                          <Plane size={16} className="text-cyan-400" />
                          <p className="text-xs text-text-secondary">{booking.flight?.airline?.name || 'Flight'}</p>
                        </div>

                        <div className="text-right">
                          <p className="text-3xl font-bold text-white">{booking.flight?.destinationAirport?.iata || 'LHR'}</p>
                          <p className="text-xs text-text-secondary mt-1">{booking.flight?.destinationAirport?.city || 'Arrival'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Passengers & Amount */}
                    <div className="md:col-span-2">
                      <p className="text-xs text-text-secondary uppercase tracking-wide mb-2">Passengers</p>
                      <p className="text-lg font-bold text-purple-400">{booking.passengers?.length || 0} {(booking.passengers?.length || 0) === 1 ? 'Person' : 'People'}</p>
                    </div>

                    {/* Total Amount */}
                    <div className="md:col-span-2 text-right">
                      <p className="text-xs text-text-secondary uppercase tracking-wide mb-2">Total Amount</p>
                      <p className="text-2xl font-black bg-gradient-to-r from-cyan-400 to-purple-600 bg-clip-text text-transparent">
                        ${booking.total_amount?.toLocaleString() || '0'}
                      </p>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center gap-2 text-text-secondary">
                      <Calendar size={16} className="text-cyan-400" />
                      <span>{new Date(booking.flight?.departure_time).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-text-secondary">
                      <Clock size={16} className="text-purple-400" />
                      <span>{new Date(booking.flight?.departure_time).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})} - {new Date(booking.flight?.arrival_time).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                    </div>
                    <div className="flex items-center gap-2 text-text-secondary">
                      <MapPin size={16} className="text-green-400" />
                      <span>Booked on {new Date(booking.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

const Clock = ({ size, className = '' }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
)
