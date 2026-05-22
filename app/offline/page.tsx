"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useUserStore } from '@/store/useUserStore'
import { Plane, WifiOff, Calendar, Compass, RefreshCw, Ticket, ShieldAlert } from 'lucide-react'

export default function OfflinePage() {
  const router = useRouter()
  const { userBookings } = useUserStore()
  const [mounted, setMounted] = useState(false)
  const [isReconnecting, setIsReconnecting] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const activeBookings = userBookings.filter(b => b.status === 'confirmed')

  const handleRetryConnection = () => {
    setIsReconnecting(true)
    setTimeout(() => {
      setIsReconnecting(false)
      if (navigator.onLine) {
        router.push('/dashboard')
      }
    }, 1500)
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen pt-4 pb-20 px-4 max-w-4xl mx-auto space-y-8 select-none">
      
      {/* OFFLINE HERO STATEMENT */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-premium p-8 rounded-3xl border border-yellow-500/20 text-center relative overflow-hidden space-y-4"
      >
        {/* Glow backdrop */}
        <div className="absolute -top-12 -left-12 w-48 h-48 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none" />

        <WifiOff size={48} className="mx-auto text-yellow-400 animate-pulse" />
        
        <h1 className="text-2xl md:text-3xl font-black font-syne text-white">Offline Vault Access</h1>
        <p className="text-xs text-text-secondary max-w-md mx-auto leading-relaxed">
          You are currently operating in offline mode. Your active booking stubs are safely cached in the encrypted local vault. Change syncs and seating transactions will resume once cellular uplink is re-established.
        </p>

        <div className="flex justify-center gap-4 pt-2">
          <motion.button
            onClick={handleRetryConnection}
            disabled={isReconnecting}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-yellow-400/40 text-xs font-bold text-slate-200 transition flex items-center gap-2"
          >
            {isReconnecting ? (
              <RefreshCw size={14} className="animate-spin text-yellow-400" />
            ) : (
              <RefreshCw size={14} className="text-yellow-400" />
            )}
            <span>Verify Connection Uplink</span>
          </motion.button>
        </div>
      </motion.div>

      {/* CACHED TICKETS SECTION */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold font-syne text-white flex items-center gap-2 select-none">
          <Ticket size={16} className="text-yellow-400" />
          <span>Local Vault Boarding Passes</span>
        </h2>

        {activeBookings.length === 0 ? (
          <div className="glass-premium p-12 rounded-3xl text-center border border-white/5">
            <ShieldAlert size={36} className="mx-auto text-yellow-400/50 mb-3" />
            <p className="text-white font-bold text-sm">No Canceled or Confirmed Tickets Cached</p>
            <p className="text-xs text-text-secondary mt-1 max-w-xs mx-auto">
              Seeding database logs or checking in during internet connection creates persistent local vaults.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeBookings.map((booking, idx) => {
              const flight = booking.flight || {}
              
              return (
                <motion.div
                  key={booking.id || idx}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="glass-premium p-6 rounded-2xl border border-white/5 relative overflow-hidden"
                >
                  {/* Status Flag */}
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-yellow-400/50" />

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    
                    {/* PNR Stub */}
                    <div className="md:col-span-3">
                      <span className="text-[8px] text-text-secondary uppercase font-bold block">Local Reference</span>
                      <span className="text-2xl font-black text-white font-mono tracking-wide">{booking.pnr}</span>
                      <span className="text-[10px] block mt-1 text-yellow-400 font-bold uppercase tracking-widest font-mono">Offline Cache</span>
                    </div>

                    {/* Routing */}
                    <div className="md:col-span-5 flex items-center justify-between md:justify-center gap-6">
                      <div>
                        <p className="text-xl font-bold text-white font-mono">{flight.originAirport?.iata || flight.origin}</p>
                        <p className="text-[9px] text-text-secondary uppercase">{flight.originAirport?.city || 'Origin'}</p>
                      </div>
                      
                      <div className="flex flex-col items-center gap-1">
                        <Plane size={12} className="text-yellow-400" />
                        <div className="h-0.5 w-12 bg-white/10 rounded-full" />
                        <span className="text-[8px] font-mono text-text-secondary">{flight.flight_number}</span>
                      </div>

                      <div>
                        <p className="text-xl font-bold text-white font-mono">{flight.destinationAirport?.iata || flight.destination}</p>
                        <p className="text-[9px] text-text-secondary uppercase">{flight.destinationAirport?.city || 'Destination'}</p>
                      </div>
                    </div>

                    {/* Cabin Details */}
                    <div className="md:col-span-2">
                      <span className="text-[8px] text-text-secondary uppercase block">Seating class</span>
                      <p className="text-xs font-bold text-white mt-1 uppercase font-mono">
                        {booking.flight?.class || 'Economy'}
                      </p>
                    </div>

                    {/* Cost summary */}
                    <div className="md:col-span-2 text-right">
                      <span className="text-[8px] text-text-secondary uppercase block">Fare total</span>
                      <p className="text-lg font-black text-yellow-400 font-mono">${booking.total_amount || 299}</p>
                    </div>

                  </div>

                  {/* Detachable footer log */}
                  <div className="mt-4 pt-4 border-t border-white/5 flex flex-col sm:flex-row justify-between gap-2 text-[10px] text-text-secondary">
                    <div className="flex items-center gap-2">
                      <Calendar size={12} className="text-yellow-400" />
                      <span>Departure: {new Date(flight.departure_time).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Compass size={12} className="text-yellow-400" />
                      <span>Boarding gate details will sync online</span>
                    </div>
                  </div>

                </motion.div>
              )
            })}
          </div>
        )}
      </div>

    </div>
  )
}
