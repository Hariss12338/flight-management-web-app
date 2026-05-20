"use client"

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import Button from './ui/Button'
import FlightCard from './FlightCard'
import { Search, AlertCircle } from 'lucide-react'
import { searchFlights, Flight } from '@/lib/db/flights'
import { fetchAirports, Airport } from '@/lib/db/airports'

export default function SearchFlight(){
  const [airports, setAirports] = useState<Airport[]>([])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [depart, setDepart] = useState<Date | null>(null)
  const [ret, setRet] = useState<Date | null>(null)
  const [passengers, setPassengers] = useState(1)
  const [classType, setClassType] = useState('Economy')
  const [tripType, setTripType] = useState<'oneway'|'round'|'multi'>('round')
  const [results, setResults] = useState<Flight[] | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [isLoadingAirports, setIsLoadingAirports] = useState(true)
  const [error, setError] = useState('')

  // Load airports on mount
  useEffect(() => {
    const loadAirports = async () => {
      try {
        const data = await fetchAirports()
        setAirports(data)
      } catch (err) {
        console.error('Error loading airports:', err)
        setError('Failed to load airports')
      } finally {
        setIsLoadingAirports(false)
      }
    }
    loadAirports()
  }, [])

  const onSearch = async (e?:any) => {
    if(e) e.preventDefault()
    setError('')
    
    if (!from || !to || !depart) {
      setError('Please fill in all required fields')
      return
    }

    const fromAirport = airports.find(a => a.iata === from.toUpperCase())
    const toAirport = airports.find(a => a.iata === to.toUpperCase())

    if (!fromAirport || !toAirport) {
      setError('Invalid airport selected')
      return
    }

    setIsSearching(true)
    try {
      const flightResults = await searchFlights({
        origin: fromAirport.id,
        destination: toAirport.id,
        departureDate: depart.toISOString(),
        returnDate: ret?.toISOString() || null,
        tripType,
        passengers
      })
      setResults(flightResults)
      if (flightResults.length === 0) {
        setError('No flights found for your search. Try different dates or airports.')
      }
    } catch (err) {
      console.error('Error searching flights:', err)
      setError('Failed to search flights. Please try again.')
    } finally {
      setIsSearching(false)
    }
  }

  return (
    <section id="flights" className="w-full">
      <motion.div initial={{opacity:0, y:20}} whileInView={{opacity:1, y:0}} transition={{duration:0.6}} className="max-w-6xl mx-auto px-4">
        {/* Search Form */}
        <motion.form onSubmit={onSearch} className="glass-premium p-6 md:p-8 rounded-2xl grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          {/* From */}
          <motion.div className="md:col-span-3" whileFocus={{ scale: 1.02 }}>
            <label className="text-xs font-semibold text-cyan-400 uppercase tracking-wide">From</label>
            <input 
              list="airports-from" 
              value={from} 
              onChange={(e)=>setFrom(e.target.value)} 
              placeholder="DXB, LHR, JFK..." 
              disabled={isLoadingAirports}
              className="mt-2 w-full bg-transparent border border-white/10 p-3 rounded-lg outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-transparent transition text-white placeholder-text-secondary disabled:opacity-50"
            />
            <datalist id="airports-from">
              {airports.map(a=> <option key={a.id} value={a.iata} />)}
            </datalist>
          </motion.div>

          {/* To */}
          <motion.div className="md:col-span-3" whileFocus={{ scale: 1.02 }}>
            <label className="text-xs font-semibold text-purple-400 uppercase tracking-wide">To</label>
            <input 
              list="airports-to" 
              value={to} 
              onChange={(e)=>setTo(e.target.value)} 
              placeholder="DXB, LHR, JFK..." 
              disabled={isLoadingAirports}
              className="mt-2 w-full bg-transparent border border-white/10 p-3 rounded-lg outline-none focus:ring-2 focus:ring-purple-400/50 focus:border-transparent transition text-white placeholder-text-secondary disabled:opacity-50"
            />
            <datalist id="airports-to">
              {airports.map(a=> <option key={a.id} value={a.iata} />)}
            </datalist>
          </motion.div>

          {/* Depart */}
          <motion.div className="md:col-span-2" whileFocus={{ scale: 1.02 }}>
            <label className="text-xs font-semibold text-cyan-400 uppercase tracking-wide">Depart</label>
            <DatePicker 
              selected={depart} 
              onChange={(d:any)=>setDepart(d)}
              minDate={new Date()}
              className="mt-2 w-full bg-transparent border border-white/10 p-3 rounded-lg outline-none focus:ring-2 focus:ring-cyan-400/50" 
              placeholderText="Select date"
            />
          </motion.div>

          {/* Return */}
          <motion.div className="md:col-span-2" whileFocus={{ scale: 1.02 }}>
            <label className="text-xs font-semibold text-purple-400 uppercase tracking-wide">Return</label>
            <DatePicker 
              selected={ret} 
              onChange={(d:any)=>setRet(d)}
              minDate={depart || new Date()}
              className="mt-2 w-full bg-transparent border border-white/10 p-3 rounded-lg outline-none focus:ring-2 focus:ring-purple-400/50" 
              placeholderText="Select date"
              disabled={tripType === 'oneway'}
            />
          </motion.div>

          {/* Passengers */}
          <motion.div className="md:col-span-2">
            <label className="text-xs font-semibold text-cyan-400 uppercase tracking-wide">Passengers</label>
            <select 
              value={passengers} 
              onChange={(e)=>setPassengers(Number(e.target.value))} 
              className="mt-2 w-full bg-transparent border border-white/10 p-3 rounded-lg outline-none focus:ring-2 focus:ring-cyan-400/50 text-white"
            >
              {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} {n===1 ? 'Person' : 'People'}</option>)}
            </select>
          </motion.div>

          {/* Trip Type & Class - Second Row */}
          <div className="md:col-span-12 flex flex-col md:flex-row gap-4 pt-4 border-t border-white/10">
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-text-secondary uppercase tracking-wide">Trip Type</label>
              <div className="flex gap-2">
                {['oneway', 'round', 'multi'].map(t => (
                  <button 
                    key={t}
                    type="button" 
                    onClick={()=>setTripType(t as any)} 
                    className={`px-3 py-1 rounded-lg transition text-xs font-semibold ${
                      tripType===t
                        ? 'bg-cyan-400/20 border border-cyan-400 text-cyan-400'
                        : 'bg-white/5 border border-white/10 text-text-secondary hover:border-white/20'
                    }`}
                  >
                    {t === 'oneway' ? 'One-way' : t === 'round' ? 'Round' : 'Multi'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 md:ml-auto">
              <label className="text-xs font-semibold text-text-secondary uppercase tracking-wide">Class</label>
              <select 
                value={classType} 
                onChange={(e)=>setClassType(e.target.value)} 
                className="px-3 py-1 rounded-lg bg-transparent border border-white/10 text-white text-sm outline-none focus:ring-2 focus:ring-cyan-400/50"
              >
                <option>Economy</option>
                <option>Premium Economy</option>
                <option>Business</option>
                <option>First</option>
              </select>

              <motion.button
                type="submit"
                disabled={isSearching || isLoadingAirports}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="ml-4 px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-400 to-purple-600 text-black font-bold flex items-center gap-2 disabled:opacity-50"
              >
                <Search size={18} />
                {isSearching ? 'Searching...' : 'Search Flights'}
              </motion.button>
            </div>
          </div>
        </motion.form>

        {/* Error Alert */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 flex gap-3 max-w-6xl mx-auto"
          >
            <AlertCircle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-300">{error}</p>
          </motion.div>
        )}
      </motion.div>

      {/* Results */}
      <AnimatePresence>
        {results && results.length > 0 && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="mt-8 max-w-6xl mx-auto px-4">
            <motion.div initial={{opacity:0, y:-10}} animate={{opacity:1, y:0}} className="mb-6">
              <h3 className="text-2xl font-bold">Available Flights</h3>
              <p className="text-sm text-text-secondary mt-1">Found {results.length} flights matching your criteria</p>
            </motion.div>

            <div className="grid grid-cols-1 gap-4">
              {results.map((r,i)=> (
                <motion.div key={r.id} initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay:i*0.08}}>
                  <FlightCard flight={r} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}


