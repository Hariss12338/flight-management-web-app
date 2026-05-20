"use client"

import { motion } from 'framer-motion'
import { Plane, Clock } from 'lucide-react'
import { Flight } from '@/lib/db/flights'

export default function FlightCard({flight}:{flight?:any}){
  const f = flight || { 
    airline: {name: 'Emirates'},
    flight_number: 'EK101',
    originAirport: { iata: 'DXB', name: 'Dubai' },
    destinationAirport: { iata: 'LHR', name: 'London' },
    departure_time: new Date().toISOString(),
    arrival_time: new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString(),
    duration: 420,
    capacity: 150
  }

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString([], { month: 'short', day: 'numeric' })
  }

  const durationMinutes = f.duration || 420
  const hours = Math.floor(durationMinutes / 60)
  const minutes = durationMinutes % 60
  const duration = `${hours}h ${minutes}m`

  const price = Math.floor(250 + Math.random() * 800)

  return (
    <motion.div 
      whileHover={{ y: -12, scale: 1.01 }}
      className="glass-premium p-6 rounded-2xl card-hover-lift cursor-pointer relative overflow-hidden group"
    >
      {/* Background gradient on hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/10 to-purple-600/10 opacity-0 group-hover:opacity-100 transition duration-500 rounded-2xl" />

      {/* Content */}
      <div className="relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Airline Section */}
          <div className="md:col-span-2 flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-cyan-400 flex items-center justify-center text-white font-bold shadow-lg group-hover:shadow-cyan-400/50 transition">
              {f.airline?.name?.[0] || 'F'}
            </div>
            <div>
              <p className="text-sm font-bold text-cyan-400">{f.airline?.name?.split(' ')[0] || 'Flight'}</p>
              <p className="text-xs text-text-secondary">{f.flight_number}</p>
            </div>
          </div>

          {/* Flight Route Section */}
          <div className="md:col-span-4 flex items-center justify-between gap-4">
            <div className="flex-1">
              <p className="text-2xl font-bold text-white">{f.originAirport?.iata}</p>
              <p className="text-xs text-text-secondary flex items-center gap-1 mt-1">
                <Clock size={12} /> {formatTime(f.departure_time)}
              </p>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="h-1 w-12 bg-gradient-to-r from-cyan-400 to-purple-600 rounded-full" />
              <Plane size={16} className="text-cyan-400" />
              <p className="text-xs text-text-secondary">{duration}</p>
            </div>

            <div className="flex-1 text-right">
              <p className="text-2xl font-bold text-white">{f.destinationAirport?.iata}</p>
              <p className="text-xs text-text-secondary flex items-center justify-end gap-1 mt-1">
                {formatTime(f.arrival_time)} <Clock size={12} />
              </p>
            </div>
          </div>

          {/* Info Section */}
          <div className="md:col-span-3 grid grid-cols-2 gap-3">
            <div className="bg-white/5 border border-white/10 p-3 rounded-lg">
              <p className="text-xs text-text-secondary mb-1">Date</p>
              <p className="text-sm font-bold text-cyan-400">{formatDate(f.departure_time)}</p>
            </div>
            <div className="bg-white/5 border border-white/10 p-3 rounded-lg">
              <p className="text-xs text-text-secondary mb-1">Class</p>
              <p className="text-sm font-bold text-purple-400">Economy</p>
            </div>
          </div>

          {/* Price & Action */}
          <div className="md:col-span-3 flex items-center justify-between gap-4">
            <div className="text-right">
              <p className="text-xs text-text-secondary">From</p>
              <p className="text-3xl font-black bg-gradient-to-r from-cyan-400 to-purple-600 bg-clip-text text-transparent">${price}</p>
              <p className="text-xs text-text-secondary mt-1">per person</p>
            </div>

            <motion.button
              whileHover={{ scale: 1.08, boxShadow: '0 0 30px rgba(0, 240, 255, 0.3)' }}
              whileTap={{ scale: 0.95 }}
              className="px-6 py-3 rounded-lg bg-gradient-to-r from-cyan-400 to-purple-600 text-black font-bold shadow-lg hover:shadow-cyan-400/50 transition whitespace-nowrap"
            >
              Book Now
            </motion.button>
          </div>
        </div>
      </div>

      {/* Glow border on hover */}
      <motion.div
        className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-cyan-400/50 pointer-events-none"
        transition={{ duration: 0.3 }}
      />
    </motion.div>
  )
}

