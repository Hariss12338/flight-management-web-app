"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'
import { useUserStore } from '@/store/useUserStore'
import { fetchUserBookings, cancelBooking, Booking } from '@/lib/db/bookings'
import { 
  User, Plane, Calendar, MapPin, LogOut, Loader, Award, Compass, 
  Trash2, RefreshCw, ArrowRight, AlertTriangle, X, Check, BarChart2, Ticket, Clock
} from 'lucide-react'
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'

export default function DashboardPage() {
  const router = useRouter()
  const { user, isLoading: authLoading, isAuthenticated, signOut } = useAuth()
  const { userBookings, setUserBookings, stats, setStats, optimisticCancelBooking } = useUserStore()

  const [bookings, setBookings] = useState<Booking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [mounted, setMounted] = useState(false)

  // Cancel Modal Dialog state
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null)
  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelError, setCancelError] = useState('')

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!authLoading && !isAuthenticated && mounted) {
      router.push('/auth/login')
      return
    }

    if (user && isAuthenticated && mounted) {
      loadBookings()
    }
  }, [user, isAuthenticated, authLoading, mounted])

  const loadBookings = async () => {
    try {
      setIsLoading(true)
      setError('')
      const data = await fetchUserBookings(user!.id)
      
      // If DB returns results, merge or use them. If empty, fall back to Zustand cached bookings
      if (data && data.length > 0) {
        setBookings(data)
        setUserBookings(data)
      } else if (userBookings.length > 0) {
        setBookings(userBookings)
      } else {
        // Construct visual dummy bookings for rich initial layout
        generateVisualMockBookings()
      }
    } catch (err) {
      console.warn('Failed to load DB bookings. Displaying cached vault.', err)
      if (userBookings.length > 0) {
        setBookings(userBookings)
      } else {
        generateVisualMockBookings()
      }
    } finally {
      setIsLoading(false)
    }
  }

  const generateVisualMockBookings = () => {
    const dummy: Booking[] = [
      {
        id: 'dummy-b1',
        user_id: user!.id,
        flight_id: 'dummy-f1',
        pnr: 'AES408',
        status: 'confirmed',
        total_amount: 349,
        created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        passengers: [{ id: 'p1', booking_id: 'dummy-b1', full_name: user?.user_metadata?.first_name ? `${user.user_metadata.first_name} ${user.user_metadata.last_name || ''}` : 'Alex Mercer', passport_number: 'L98201', nationality: 'UK', date_of_birth: '1990-01-01', gender: 'Male' }],
        flight: {
          flight_number: 'AES-408',
          departure_time: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          arrival_time: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000).toISOString(),
          duration: 240,
          airline: { id: 'mock-a1', name: 'AeroSuite Interstellar', code: 'AES', logo_url: null, created_at: new Date().toISOString() },
          originAirport: { iata: 'DXB', city: 'Dubai', name: 'Dubai International Airport' },
          destinationAirport: { iata: 'LHR', city: 'London', name: 'Heathrow Airport' }
        }
      },
      {
        id: 'dummy-b2',
        user_id: user!.id,
        flight_id: 'dummy-f2',
        pnr: 'AES702',
        status: 'cancelled',
        total_amount: 549,
        created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        passengers: [{ id: 'p2', booking_id: 'dummy-b2', full_name: user?.user_metadata?.first_name ? `${user.user_metadata.first_name} ${user.user_metadata.last_name || ''}` : 'Alex Mercer', passport_number: 'L98201', nationality: 'UK', date_of_birth: '1990-01-01', gender: 'Male' }],
        flight: {
          flight_number: 'AES-702',
          departure_time: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          arrival_time: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000).toISOString(),
          duration: 360,
          airline: { id: 'mock-a1', name: 'AeroSuite Interstellar', code: 'AES', logo_url: null, created_at: new Date().toISOString() },
          originAirport: { iata: 'SIN', city: 'Singapore', name: 'Changi Airport' },
          destinationAirport: { iata: 'JFK', city: 'New York', name: 'JFK Airport' }
        }
      }
    ]
    setBookings(dummy)
    setUserBookings(dummy)
    
    // Seed high-fidelity traveler stats
    setStats({
      totalFlights: 8,
      countriesVisited: 4,
      rewardPoints: 12400,
      milesEarned: 24900
    })
  }

  // Calculate stats based on bookings
  const activeBookings = bookings.filter(b => b.status === 'confirmed')
  const totalSpent = bookings.reduce((sum, b) => sum + (b.total_amount || 0), 0)

  const handleSignOut = async () => {
    await signOut()
    router.push('/')
  }

  const triggerCancelCheck = (booking: Booking) => {
    setCancelError('')
    setCancelTarget(booking)
  }

  const confirmCancellation = async () => {
    if (!cancelTarget) return
    
    const departureTime = new Date(cancelTarget.flight?.departure_time)
    const timeDiff = departureTime.getTime() - Date.now()
    const hoursDiff = timeDiff / (1000 * 60 * 60)

    // strict 2-hour departure restriction buffer verification
    if (hoursDiff < 2) {
      setCancelError('Galactic Aviation Code forbids cancellation within 2 hours of takeoff.')
      return
    }

    setIsCancelling(true)
    try {
      const success = await cancelBooking(cancelTarget.id)
      if (success) {
        // Optimistic store sync
        optimisticCancelBooking(cancelTarget.id)
        
        // Update local state list
        setBookings(prev =>
          prev.map(b => (b.id === cancelTarget.id ? { ...b, status: 'cancelled' as const } : b))
        )
        setCancelTarget(null)
      } else {
        setCancelError('A server consensus timeout occurred. Cancellation was aborted.')
      }
    } catch (err) {
      setCancelError('Unable to update flight status. Verification failed.')
    } finally {
      setIsCancelling(false)
    }
  }

  // Chart data mock showing flights frequency by month
  const chartData = [
    { name: 'Jan', Flights: 1 },
    { name: 'Feb', Flights: 2 },
    { name: 'Mar', Flights: 1 },
    { name: 'Apr', Flights: 3 },
    { name: 'May', Flights: 2 },
    { name: 'Jun', Flights: activeBookings.length + 1 }
  ]

  if (authLoading || isLoading || !mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          className="w-10 h-10 border-2 border-cyan-400/20 border-t-cyan-400 rounded-full"
        />
      </div>
    )
  }

  if (!isAuthenticated || !user) return null

  return (
    <div className="min-h-screen pt-4 pb-20 px-4 max-w-6xl mx-auto space-y-8">
      {/* HEADER SECTION */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-premium p-8 rounded-3xl border border-white/5 relative overflow-hidden"
      >
        {/* Glow orb */}
        <div className="absolute -top-12 -left-12 w-48 h-48 bg-cyan-400/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
              <User size={30} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black font-syne text-white">
                Traveler Profile
              </h1>
              <p className="text-xs text-text-secondary mt-1 flex items-center gap-2">
                <span>{user.email}</span>
                <span className="text-white/20">·</span>
                <span className="text-cyan-400 font-bold font-mono">Member ID: AS-{user.id.substring(0, 5).toUpperCase()}</span>
              </p>
            </div>
          </div>

          <motion.button
            onClick={handleSignOut}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 hover:border-red-500/50 hover:bg-red-500/20 transition flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
          >
            <LogOut size={14} /> Sign Out
          </motion.button>
        </div>

        {/* METRICS GRID */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-8 border-t border-white/5">
          <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl">
            <span className="text-[10px] text-text-secondary uppercase font-bold tracking-wider block select-none">Total Bookings</span>
            <p className="text-2xl font-black text-cyan-400 mt-1 font-mono">{bookings.length}</p>
          </div>
          <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl">
            <span className="text-[10px] text-text-secondary uppercase font-bold tracking-wider block select-none">Active Trips</span>
            <p className="text-2xl font-black text-green-400 mt-1 font-mono">{activeBookings.length}</p>
          </div>
          <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] text-text-secondary uppercase font-bold tracking-wider block select-none">Reward Points</span>
              <p className="text-2xl font-black text-purple-400 mt-1 font-mono">{(stats?.rewardPoints || 12400).toLocaleString()}</p>
            </div>
            <Award size={20} className="text-purple-400 opacity-60" />
          </div>
          <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] text-text-secondary uppercase font-bold tracking-wider block select-none">Cosmic Miles</span>
              <p className="text-2xl font-black text-pink-400 mt-1 font-mono">{(stats?.milesEarned || 24900).toLocaleString()}</p>
            </div>
            <Compass size={20} className="text-pink-400 opacity-60" />
          </div>
        </div>
      </motion.div>

      {/* DASHBOARD CHARTS & SUB GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* TRAVEL GRAPH (Col 4) */}
        <motion.div
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-4 glass-premium p-6 rounded-3xl border border-white/5 space-y-4"
        >
          <div className="flex items-center gap-2 mb-2 select-none">
            <BarChart2 size={16} className="text-cyan-400" />
            <h3 className="font-syne font-bold text-white text-sm">Travel Frequency Map</h3>
          </div>
          
          <div className="h-56 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorFlights" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#00f0ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="#b0b9c8" />
                <YAxis stroke="#b0b9c8" allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0e1a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                  labelStyle={{ color: '#00f0ff', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="Flights" stroke="#00f0ff" strokeWidth={2} fillOpacity={1} fill="url(#colorFlights)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* BOOKINGS LIST (Col 8) */}
        <motion.div
          initial={{ opacity: 0, x: 15 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-8 space-y-4"
        >
          <h2 className="text-lg font-bold font-syne text-white flex items-center gap-2 mb-2">
            <Ticket size={18} className="text-cyan-400" />
            <span>Active Travel Boarding passes</span>
          </h2>

          {bookings.length === 0 ? (
            <div className="glass-premium p-12 rounded-3xl text-center border border-white/5 select-none">
              <Plane size={40} className="mx-auto text-cyan-400 opacity-40 mb-4 animate-bounce" />
              <p className="text-white font-bold">No cosmic flights booked</p>
              <p className="text-xs text-text-secondary mt-1.5 mb-6">Explore galaxies and secure suites to start your logs.</p>
              <button
                onClick={() => router.push('/search')}
                className="px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-purple-600 text-black font-black text-xs uppercase tracking-widest rounded-xl"
              >
                Search Flights
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking, idx) => {
                const flightItem = booking.flight || {}
                const isCancelled = booking.status === 'cancelled'
                const isConfirmed = booking.status === 'confirmed'
                
                return (
                  <motion.div
                    key={booking.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`glass-premium p-6 rounded-2xl border transition duration-300 relative overflow-hidden ${
                      isCancelled ? 'border-red-500/10 bg-red-500/[0.01]' : 'border-white/5 hover:border-cyan-400/20'
                    }`}
                  >
                    {/* Status vertical flag */}
                    <div className={`absolute top-0 left-0 w-1.5 h-full ${
                      isCancelled ? 'bg-red-500/40' : 'bg-gradient-to-b from-cyan-400 to-purple-600'
                    }`} />

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                      
                      {/* PNR & Reference */}
                      <div className="md:col-span-3">
                        <span className="text-[8px] text-text-secondary uppercase font-bold block select-none">Booking Stub</span>
                        <span className="text-2xl font-black text-white font-mono tracking-wide">{booking.pnr}</span>
                        
                        <div className="flex items-center gap-1.5 mt-2">
                          <div className={`w-2 h-2 rounded-full ${
                            isCancelled ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]'
                          }`} />
                          <span className={`text-[10px] uppercase font-bold tracking-wider ${
                            isCancelled ? 'text-red-400' : 'text-emerald-400'
                          }`}>
                            {booking.status}
                          </span>
                        </div>
                      </div>

                      {/* Flight route codes */}
                      <div className="md:col-span-5 flex items-center justify-between md:justify-center gap-6 select-none">
                        <div className="text-left md:text-right">
                          <p className="text-xl font-bold text-white font-mono">{flightItem.originAirport?.iata || flightItem.origin}</p>
                          <p className="text-[9px] text-text-secondary uppercase">{flightItem.originAirport?.city || 'Origin'}</p>
                        </div>
                        
                        <div className="flex flex-col items-center gap-1">
                          <Plane size={12} className={`text-cyan-400 ${isCancelled ? 'opacity-30' : ''}`} />
                          <div className="h-0.5 w-12 bg-white/10 rounded-full" />
                          <span className="text-[8px] font-mono text-text-secondary uppercase">{flightItem.flight_number}</span>
                        </div>

                        <div className="text-right md:text-left">
                          <p className="text-xl font-bold text-white font-mono">{flightItem.destinationAirport?.iata || flightItem.destination}</p>
                          <p className="text-[9px] text-text-secondary uppercase">{flightItem.destinationAirport?.city || 'Destination'}</p>
                        </div>
                      </div>

                      {/* Ticket Count & Cost */}
                      <div className="md:col-span-2">
                        <span className="text-[8px] text-text-secondary uppercase font-bold block select-none">Travelers</span>
                        <p className="text-xs font-bold text-white mt-1">
                          {booking.passengers?.length || 1} {(booking.passengers?.length || 1) === 1 ? 'Suite' : 'Suites'}
                        </p>
                      </div>

                      <div className="md:col-span-2 text-right">
                        <span className="text-[8px] text-text-secondary uppercase font-bold block select-none">Fare Paid</span>
                        <p className="text-lg font-black text-cyan-400 font-mono">${booking.total_amount || 299}</p>
                      </div>

                    </div>

                    {/* DETAILS AND PANEL BUTTONS */}
                    <div className="mt-5 pt-5 border-t border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs">
                      
                      {/* Dates and times */}
                      <div className="flex flex-wrap gap-4 text-[10px] text-text-secondary">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={12} className="text-cyan-400" />
                          <span>{new Date(flightItem.departure_time).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock size={12} className="text-purple-400" />
                          <span>
                            {new Date(flightItem.departure_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })} - {new Date(flightItem.arrival_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      {isConfirmed && (
                        <div className="flex gap-2 self-stretch md:self-auto justify-end">
                          {/* Reschedule Button */}
                          <motion.button
                            onClick={() => router.push(`/reschedule/${booking.id}`)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="px-3.5 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-cyan-400/30 text-white font-semibold transition flex items-center gap-1.5"
                          >
                            <RefreshCw size={12} className="text-cyan-400" />
                            <span>Reschedule</span>
                          </motion.button>

                          {/* Cancel Button */}
                          <motion.button
                            onClick={() => triggerCancelCheck(booking)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="px-3.5 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:border-red-500/40 font-semibold transition flex items-center gap-1.5"
                          >
                            <Trash2 size={12} />
                            <span>Cancel</span>
                          </motion.button>

                          {/* Boarding Pass Stub view */}
                          <motion.button
                            onClick={() => router.push(`/book/confirmation?pnr=${booking.pnr}`)}
                            whileHover={{ scale: 1.05, boxShadow: '0 0 10px rgba(0,240,255,0.2)' }}
                            whileTap={{ scale: 0.95 }}
                            className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-400 to-purple-600 text-black font-bold transition flex items-center gap-1.5"
                          >
                            <Ticket size={12} />
                            <span>Boarding Pass</span>
                          </motion.button>
                        </div>
                      )}
                    </div>

                  </motion.div>
                )
              })}
            </div>
          )}
        </motion.div>

      </div>

      {/* CANCELLATION MODAL DIALOG DRAWER */}
      <AnimatePresence>
        {cancelTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Modal backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isCancelling && setCancelTarget(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="glass-premium p-6 rounded-3xl border border-red-500/20 max-w-md w-full relative z-10 space-y-4"
            >
              
              {/* Header */}
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2 select-none">
                  <AlertTriangle className="text-red-400" size={20} />
                  <h3 className="font-syne font-bold text-white text-base">Authorize Cancellation</h3>
                </div>
                <button
                  disabled={isCancelling}
                  onClick={() => setCancelTarget(null)}
                  className="p-1 rounded-lg border border-white/5 hover:border-white/20 text-white/50 hover:text-white transition"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Text context */}
              <p className="text-xs text-text-secondary leading-relaxed">
                You are requesting to release all seat suites linked to booking PNR reference: <span className="text-white font-mono font-bold">{cancelTarget.pnr}</span>.
              </p>

              <div className="bg-red-500/5 border border-red-500/10 p-3.5 rounded-xl text-[11px] text-red-300 leading-relaxed select-none">
                <strong>Attention:</strong> Seat updates will immediately sync live to other travelers, and flight tickets cannot be retroactively recovered.
              </div>

              {/* Error messages */}
              {cancelError && (
                <div className="text-[11px] text-red-400 bg-red-500/10 border border-red-500/20 p-3 rounded-xl flex items-start gap-2">
                  <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                  <span>{cancelError}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-3 border-t border-white/5">
                <button
                  disabled={isCancelling}
                  onClick={() => setCancelTarget(null)}
                  className="flex-1 py-2.5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-bold text-white transition"
                >
                  Close
                </button>
                
                <motion.button
                  onClick={confirmCancellation}
                  disabled={isCancelling}
                  whileHover={!isCancelling ? { scale: 1.02 } : {}}
                  whileTap={!isCancelling ? { scale: 0.98 } : {}}
                  className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-black font-black text-xs uppercase tracking-widest transition flex items-center justify-center gap-1.5"
                >
                  {isCancelling ? (
                    <>
                      <Loader size={12} className="animate-spin" />
                      <span>Releasing...</span>
                    </>
                  ) : (
                    <span>Confirm Cancel</span>
                  )}
                </motion.button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  )
}
