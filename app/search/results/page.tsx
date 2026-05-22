"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, SlidersHorizontal, ArrowUpDown, Clock, Plane, Info, AlertCircle } from 'lucide-react'
import { useFlightStore } from '@/store/useFlightStore'
import { searchFlights, Flight } from '@/lib/db/flights'
import { supabase } from '@/lib/supabaseClient'

export default function ResultsPage() {
  const router = useRouter()
  const { searchQuery, selectFlight, setBookingProgress } = useFlightStore()

  const [flights, setFlights] = useState<Flight[]>([])
  const [filteredFlights, setFilteredFlights] = useState<Flight[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  // Advanced Filters State
  const [sortBy, setSortBy] = useState<'price' | 'duration' | 'departure'>('price')
  const [filterAirline, setFilterAirline] = useState<string>('all')
  const [filterTime, setFilterTime] = useState<string>('all') // 'morning' | 'afternoon' | 'evening' | 'all'
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  const activeQuery = searchQuery || {
    origin: 'DXB',
    destination: 'LHR',
    departureDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    passengers: 1,
    seatClass: 'Economy' as const
  }

  // Load flights from Supabase or generate realistic fallback mock results if empty
  useEffect(() => {
    async function getResults() {
      setIsLoading(true)
      setError('')
      try {
        // Find airports in DB to get their UUIDs
        const { data: airports } = await supabase
          .from('airports')
          .select('id, iata')

        const originAirport = airports?.find((a: any) => a.iata === activeQuery.origin)
        const destAirport = airports?.find((a: any) => a.iata === activeQuery.destination)

        let results: Flight[] = []
        if (originAirport && destAirport) {
          results = await searchFlights({
            origin: originAirport.id,
            destination: destAirport.id,
            departureDate: activeQuery.departureDate,
            passengers: activeQuery.passengers,
            tripType: 'oneway'
          })
        }

        // If no flights found, query ANY flight between the two airports
        if (results.length === 0 && originAirport && destAirport) {
          const { data } = await supabase
            .from('flights')
            .select(`
              *,
              airline:airlines(*),
              originAirport:airports!flights_origin_fkey(*),
              destinationAirport:airports!flights_destination_fkey(*)
            `)
            .eq('origin', originAirport.id)
            .eq('destination', destAirport.id)
          
          if (data && data.length > 0) {
            results = data
          }
        }

        // Defensive Programming: Generate gorgeous mock flights if DB table is unseeded or offline
        if (results.length === 0) {
          const mockAirlines = [
            { id: '1', name: 'Skyward Airways', code: 'SK', logo_url: '', created_at: new Date().toISOString() },
            { id: '2', name: 'Nebula Airways', code: 'NB', logo_url: '', created_at: new Date().toISOString() }
          ]
          const mockAirports = {
            DXB: { iata: 'DXB', city: 'Dubai', country: 'UAE', name: 'Dubai Intl' },
            LHR: { iata: 'LHR', city: 'London', country: 'UK', name: 'Heathrow Airport' },
            SIN: { iata: 'SIN', city: 'Singapore', country: 'Singapore', name: 'Changi Airport' },
            JFK: { iata: 'JFK', city: 'New York', country: 'USA', name: 'JFK Airport' }
          }
          
          const org = mockAirports[activeQuery.origin as keyof typeof mockAirports] || mockAirports.DXB
          const dest = mockAirports[activeQuery.destination as keyof typeof mockAirports] || mockAirports.LHR

          const departDateStr = activeQuery.departureDate + 'T'

          results = [
            {
              id: 'mock-f1',
              airline_id: '1',
              flight_number: 'SK-408',
              origin: org.iata,
              destination: dest.iata,
              departure_time: departDateStr + '09:00:00Z',
              arrival_time: departDateStr + '14:30:00Z',
              duration: 330,
              capacity: 80,
              created_at: new Date().toISOString(),
              airline: mockAirlines[0],
              originAirport: { id: '1', ...org } as any,
              destinationAirport: { id: '2', ...dest } as any,
              price_economy: 299,
              price_business: 699,
              price_first: 1499
            },
            {
              id: 'mock-f2',
              airline_id: '2',
              flight_number: 'NB-702',
              origin: org.iata,
              destination: dest.iata,
              departure_time: departDateStr + '16:00:00Z',
              arrival_time: departDateStr + '22:15:00Z',
              duration: 375,
              capacity: 80,
              created_at: new Date().toISOString(),
              airline: mockAirlines[1],
              originAirport: { id: '1', ...org } as any,
              destinationAirport: { id: '2', ...dest } as any,
              price_economy: 350,
              price_business: 799,
              price_first: 1699
            }
          ]
        }

        setFlights(results)
      } catch (err) {
        console.error('Failed to get flight results:', err)
        setError('Failed to fetch flights. Showing offline fallbacks.')
      } finally {
        setIsLoading(false)
      }
    }
    getResults()
  }, [searchQuery])

  // Apply filters and sorting
  useEffect(() => {
    let list = [...flights]

    // Filter by Airline
    if (filterAirline !== 'all') {
      list = list.filter(f => f.airline?.name === filterAirline)
    }

    // Filter by Takeoff Time
    if (filterTime !== 'all') {
      list = list.filter(f => {
        const hour = new Date(f.departure_time).getUTCHours()
        if (filterTime === 'morning') return hour >= 5 && hour < 12
        if (filterTime === 'afternoon') return hour >= 12 && hour < 18
        if (filterTime === 'evening') return hour >= 18 || hour < 5
        return true
      })
    }

    // Sort Results
    list.sort((a, b) => {
      const getFlightPrice = (f: Flight) => {
        if (activeQuery.seatClass === 'First') return f.price_first || 1499
        if (activeQuery.seatClass === 'Business') return f.price_business || 699
        return f.price_economy || 299
      }

      if (sortBy === 'price') {
        return getFlightPrice(a) - getFlightPrice(b)
      }
      if (sortBy === 'duration') {
        return (a.duration || 0) - (b.duration || 0)
      }
      if (sortBy === 'departure') {
        return new Date(a.departure_time).getTime() - new Date(b.departure_time).getTime()
      }
      return 0
    })

    setFilteredFlights(list)
  }, [flights, sortBy, filterAirline, filterTime])

  const handleSelectFlight = (flight: Flight) => {
    selectFlight(flight)
    setBookingProgress('seats')
    router.push('/book/seats')
  }

  // Get unique airlines for filter dropdown
  const airlines = Array.from(new Set(flights.map(f => f.airline?.name).filter(Boolean))) as string[]

  return (
    <div className="min-h-screen pt-6 pb-20 px-4 max-w-6xl mx-auto">
      {/* Back Button */}
      <button
        onClick={() => router.push('/search')}
        className="flex items-center gap-2 text-xs text-cyan-400 font-bold uppercase tracking-widest mb-6 hover:text-cyan-300 transition"
      >
        <ArrowLeft size={14} /> Back to Search
      </button>

      {/* Header Summary */}
      <div className="glass-premium p-6 rounded-2xl mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 select-none">
        <div>
          <h2 className="text-xl font-bold font-syne text-white flex items-center gap-2">
            <span>{activeQuery.origin}</span>
            <Plane size={14} className="text-cyan-400 rotate-90" />
            <span>{activeQuery.destination}</span>
          </h2>
          <p className="text-xs text-text-secondary mt-1">
            {new Date(activeQuery.departureDate).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
            <span className="mx-2">·</span>
            {activeQuery.passengers} {activeQuery.passengers === 1 ? 'Traveler' : 'Travelers'}
            <span className="mx-2">·</span>
            {activeQuery.seatClass} Class
          </p>
        </div>
        <div className="text-xs font-mono font-bold text-cyan-400 bg-cyan-400/10 px-3 py-1.5 rounded-lg border border-cyan-400/20 max-w-max">
          PROGRESS: SELECT FLIGHT
        </div>
      </div>

      {/* Filter and Sort Toolbar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 border-b border-white/5 pb-4">
        {/* Toggle Filters */}
        <button
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase rounded-lg border transition ${
            isFilterOpen 
              ? 'bg-cyan-400/20 border-cyan-400 text-cyan-400' 
              : 'border-white/10 hover:border-white/20 text-slate-300'
          }`}
        >
          <SlidersHorizontal size={14} /> Filters
        </button>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <ArrowUpDown size={14} className="text-cyan-400" />
          <span>Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-transparent text-white font-bold outline-none border border-white/10 px-3 py-1.5 rounded-lg focus:border-cyan-400/50"
          >
            <option value="price" className="bg-slate-950">Lowest Price</option>
            <option value="duration" className="bg-slate-950">Shortest Duration</option>
            <option value="departure" className="bg-slate-950">Departure Time</option>
          </select>
        </div>
      </div>

      {/* Slide-down filter panel */}
      <AnimatePresence>
        {isFilterOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-6"
          >
            <div className="glass p-6 rounded-2xl grid grid-cols-1 md:grid-cols-2 gap-6 border border-white/10">
              {/* Airline Filter */}
              <div>
                <label className="block text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">Airline</label>
                <select
                  value={filterAirline}
                  onChange={(e) => setFilterAirline(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 p-2.5 rounded-xl text-xs text-white outline-none focus:border-cyan-400"
                >
                  <option value="all">All Airlines</option>
                  {airlines.map(name => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>

              {/* Time Filter */}
              <div>
                <label className="block text-xs font-bold text-purple-400 uppercase tracking-wider mb-2">Departure Window</label>
                <select
                  value={filterTime}
                  onChange={(e) => setFilterTime(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 p-2.5 rounded-xl text-xs text-white outline-none focus:border-purple-400"
                >
                  <option value="all">Any Departure Time</option>
                  <option value="morning">Morning (5:00 AM - 12:00 PM)</option>
                  <option value="afternoon">Afternoon (12:00 PM - 6:00 PM)</option>
                  <option value="evening">Evening (6:00 PM - 5:00 AM)</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Results Listing */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="glass-premium p-6 rounded-2xl h-36 skeleton border border-white/5" />
          ))}
        </div>
      ) : filteredFlights.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-premium p-12 rounded-3xl text-center flex flex-col items-center justify-center border border-white/10"
        >
          <AlertCircle size={48} className="text-cyan-400/50 mb-4 animate-pulse" />
          <h3 className="text-xl font-bold text-white mb-2">No Flights Match Your Filters</h3>
          <p className="text-xs text-text-secondary max-w-sm mb-6">
            Try adjusting your search criteria or resetting your filtration options.
          </p>
          <button
            onClick={() => {
              setFilterAirline('all')
              setFilterTime('all')
              setSortBy('price')
            }}
            className="px-6 py-2.5 rounded-xl border border-cyan-400/30 text-cyan-300 font-bold hover:bg-cyan-400/10 transition text-xs uppercase tracking-wider"
          >
            Reset Filters
          </button>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {filteredFlights.map((flight, idx) => {
            const price = activeQuery.seatClass === 'First' 
              ? flight.price_first || 1499 
              : activeQuery.seatClass === 'Business' 
                ? flight.price_business || 699 
                : flight.price_economy || 299

            const formatTime = (timeStr: string) => {
              return new Date(timeStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
            }

            const hrs = Math.floor((flight.duration || 330) / 60)
            const mins = (flight.duration || 330) % 60

            return (
              <motion.div
                key={flight.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ y: -4 }}
                className="glass-premium p-6 rounded-2xl hover:border-cyan-400/30 hover:shadow-cyan-400/5 border border-white/5 transition duration-300 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                {/* Route detail */}
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center text-white text-xl font-bold select-none shadow">
                    {flight.airline?.code || 'SK'}
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">{flight.airline?.name || 'Skyward Airways'}</h4>
                    <p className="text-xs text-text-secondary font-mono mt-0.5">{flight.flight_number} · Boeing 787</p>
                  </div>
                </div>

                {/* Timing */}
                <div className="flex items-center justify-between gap-6 flex-[2] md:justify-center">
                  <div className="text-left md:text-right">
                    <p className="text-lg font-black text-white font-mono">{formatTime(flight.departure_time)}</p>
                    <p className="text-xs text-cyan-400 font-bold uppercase mt-0.5">{activeQuery.origin}</p>
                  </div>

                  <div className="flex flex-col items-center gap-1 select-none">
                    <span className="text-[10px] font-mono text-text-secondary">{hrs}h {mins}m</span>
                    <div className="h-0.5 w-16 bg-gradient-to-r from-cyan-500/20 via-cyan-400 to-purple-600/20 rounded-full flex items-center justify-center">
                      <Plane size={10} className="text-cyan-400 rotate-90" />
                    </div>
                    <span className="text-[8px] uppercase font-mono tracking-widest text-emerald-400 font-bold">Direct</span>
                  </div>

                  <div className="text-right md:text-left">
                    <p className="text-lg font-black text-white font-mono">{formatTime(flight.arrival_time)}</p>
                    <p className="text-xs text-purple-400 font-bold uppercase mt-0.5">{activeQuery.destination}</p>
                  </div>
                </div>

                {/* Pricing & Booking Button */}
                <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 border-white/5 pt-4 md:pt-0">
                  <div className="text-left md:text-right">
                    <p className="text-[10px] text-text-secondary uppercase select-none">galactic fare</p>
                    <p className="text-3xl font-black bg-gradient-to-r from-cyan-400 to-purple-600 bg-clip-text text-transparent font-mono">
                      ${price.toLocaleString()}
                    </p>
                  </div>

                  <motion.button
                    onClick={() => handleSelectFlight(flight)}
                    whileHover={{ scale: 1.05, boxShadow: '0 0 15px rgba(34,211,238,0.3)' }}
                    whileTap={{ scale: 0.95 }}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-600 text-black font-black text-xs uppercase tracking-widest"
                  >
                    Select Suite
                  </motion.button>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
