"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion as m } from 'framer-motion'
import { Calendar, Users, Briefcase, Search, ArrowRightLeft } from 'lucide-react'
import AirportAutocomplete from '@/components/AirportAutocomplete'
import { useFlightStore } from '@/store/useFlightStore'
import Button from '@/components/ui/Button'

export default function SearchPage() {
  const router = useRouter()
  const { setSearchQuery, setBookingProgress } = useFlightStore()

  const [origin, setOrigin] = useState('')
  const [destination, setDestination] = useState('')
  const [departureDate, setDepartureDate] = useState('')
  const [passengers, setPassengers] = useState(1)
  const [seatClass, setSeatClass] = useState<'Economy' | 'Business' | 'First'>('Economy')
  const [error, setError] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!origin) {
      setError('Please select a departure city.')
      return
    }
    if (!destination) {
      setError('Please select an arrival destination.')
      return
    }
    if (origin === destination) {
      setError('Departure and arrival airports cannot be the same.')
      return
    }
    if (!departureDate) {
      setError('Please select a departure date.')
      return
    }

    // Save search in store
    setSearchQuery({
      origin,
      destination,
      departureDate,
      passengers,
      seatClass
    })

    // Advance checkout progress
    setBookingProgress('results')

    // Navigate to results
    router.push('/search/results')
  }

  const handleSwapAirports = () => {
    const temp = origin
    setOrigin(destination)
    setDestination(temp)
  }

  return (
    <div className="min-h-screen pb-20 pt-10 flex flex-col justify-center items-center px-4">
      {/* Background glowing blob */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-cyan-500/10 to-purple-600/5 blur-[120px] pointer-events-none select-none" />

      <m.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-4xl"
      >
        {/* Title */}
        <div className="text-center mb-10 select-none">
          <m.h1 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="heading-hero bg-gradient-to-r from-white via-cyan-100 to-cyan-400 bg-clip-text text-transparent font-black pb-3"
          >
            DISCOVER THE UNKNOWN
          </m.h1>
          <p className="text-text-secondary tracking-widest uppercase text-sm mt-2">
            Futuristic Private & Commercial Premium Flights
          </p>
        </div>

        {/* Search Card */}
        <div className="glass-premium p-8 rounded-3xl relative overflow-hidden">
          <form onSubmit={handleSearch} className="space-y-6">
            
            {/* Upper Route Picker Row */}
            <div className="grid grid-cols-1 md:grid-cols-9 gap-4 items-center">
              {/* Departure */}
              <div className="md:col-span-4">
                <AirportAutocomplete
                  label="Departure Airport"
                  placeholder="Where from?"
                  value={origin}
                  onChange={(iata) => setOrigin(iata)}
                  excludeIata={destination}
                />
              </div>

              {/* Swap Button */}
              <div className="md:col-span-1 flex justify-center pt-6 md:pt-4">
                <m.button
                  type="button"
                  onClick={handleSwapAirports}
                  whileHover={{ rotate: 180, scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="w-10 h-10 rounded-full bg-slate-900 border border-white/10 hover:border-cyan-400/50 flex items-center justify-center text-cyan-400 transition"
                >
                  <ArrowRightLeft size={16} />
                </m.button>
              </div>

              {/* Arrival */}
              <div className="md:col-span-4">
                <AirportAutocomplete
                  label="Arrival Airport"
                  placeholder="Where to?"
                  value={destination}
                  onChange={(iata) => setDestination(iata)}
                  excludeIata={origin}
                />
              </div>
            </div>

            {/* Lower Parameters Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Date */}
              <div>
                <label className="block text-xs font-semibold text-purple-400 uppercase tracking-wider mb-2">
                  Departure Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-3.5 text-purple-400/60" size={18} />
                  <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={departureDate}
                    onChange={(e) => setDepartureDate(e.target.value)}
                    required
                    className="w-full bg-slate-900/60 border border-white/10 pl-11 pr-4 py-3 rounded-xl outline-none text-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition backdrop-blur-md"
                  />
                </div>
              </div>

              {/* Passengers */}
              <div>
                <label className="block text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-2">
                  Passengers
                </label>
                <div className="relative">
                  <Users className="absolute left-3.5 top-3.5 text-cyan-400/60" size={18} />
                  <select
                    value={passengers}
                    onChange={(e) => setPassengers(Number(e.target.value))}
                    className="w-full bg-slate-900/60 border border-white/10 pl-11 pr-4 py-3 rounded-xl outline-none text-white focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 transition backdrop-blur-md appearance-none"
                  >
                    {[1, 2, 3, 4, 5, 6].map(num => (
                      <option key={num} value={num} className="bg-slate-950 text-white">
                        {num} {num === 1 ? 'Traveler' : 'Travelers'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Class */}
              <div>
                <label className="block text-xs font-semibold text-purple-400 uppercase tracking-wider mb-2">
                  Seat Class
                </label>
                <div className="relative">
                  <Briefcase className="absolute left-3.5 top-3.5 text-purple-400/60" size={18} />
                  <select
                    value={seatClass}
                    onChange={(e) => setSeatClass(e.target.value as any)}
                    className="w-full bg-slate-900/60 border border-white/10 pl-11 pr-4 py-3 rounded-xl outline-none text-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition backdrop-blur-md appearance-none"
                  >
                    {['Economy', 'Business', 'First'].map(cls => (
                      <option key={cls} value={cls} className="bg-slate-950 text-white">
                        {cls} Class
                      </option>
                    ))}
                  </select>
                </div>
              </div>

            </div>

            {/* Error Message */}
            {error && (
              <m.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 text-xs bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-lg text-center"
              >
                {error}
              </m.div>
            )}

            {/* Submit */}
            <div className="pt-4 flex justify-center">
              <m.button
                type="submit"
                whileHover={{ scale: 1.03, boxShadow: '0 0 25px rgba(34,211,238,0.4)' }}
                whileTap={{ scale: 0.98 }}
                className="px-10 py-4 rounded-xl bg-gradient-to-r from-cyan-400 via-teal-400 to-purple-600 text-black font-black text-sm uppercase tracking-widest flex items-center gap-3 transition"
              >
                <Search size={18} />
                <span>Search Galactic Flights</span>
              </m.button>
            </div>

          </form>
        </div>
      </m.div>
    </div>
  )
}
