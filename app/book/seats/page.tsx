"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Plane, Armchair, AlertTriangle, Sparkles, MapPin, Calendar } from 'lucide-react'
import { useFlightStore } from '@/store/useFlightStore'
import SeatMap from '@/components/SeatMap'

export default function SeatsSelectionPage() {
  const router = useRouter()
  const { searchQuery, selectedFlight, selectedSeats, setSelectedSeats, setBookingProgress } = useFlightStore()
  
  const [mounted, setMounted] = useState(false)
  const [totalAmount, setTotalAmount] = useState(0)

  // Ensure client-side mounting for Zustand hydration safety
  useEffect(() => {
    setMounted(true)
    setBookingProgress('seats')
  }, [setBookingProgress])

  if (!mounted) {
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

  // If no flight selected, prompt user to go back
  if (!selectedFlight) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-premium p-8 rounded-3xl max-w-md text-center border border-white/10"
        >
          <AlertTriangle className="mx-auto text-yellow-400 mb-4 animate-bounce" size={48} />
          <h2 className="text-xl font-bold text-white mb-2">No Flight Selected</h2>
          <p className="text-sm text-text-secondary mb-6">
            Please search and select a flight before choosing your visual seating suites.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push('/search')}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-600 text-black font-black text-xs uppercase tracking-widest shadow-lg"
          >
            Go to Search
          </motion.button>
        </motion.div>
      </div>
    )
  }

  const passengersCount = searchQuery?.passengers || 1
  const selectedClass = searchQuery?.seatClass || 'Economy'
  const isSelectionComplete = selectedSeats.length === passengersCount

  // Determine base fare price for calculations
  const baseFare = selectedClass === 'First' 
    ? selectedFlight.price_first || 1499 
    : selectedClass === 'Business' 
      ? selectedFlight.price_business || 699 
      : selectedFlight.price_economy || 299

  const handleSeatSelect = (seatNumber: string) => {
    setSelectedSeats((prev: string[]) => {
      if (prev.includes(seatNumber)) {
        return prev.filter(s => s !== seatNumber)
      }
      
      // If we've reached the maximum passenger count, remove the first selected seat and add the new one
      if (prev.length >= passengersCount) {
        return [...prev.slice(1), seatNumber]
      }
      
      return [...prev, seatNumber]
    })
  }

  const handleProceed = () => {
    if (!isSelectionComplete) return
    setBookingProgress('passengers')
    router.push('/book/passengers')
  }

  return (
    <div className="min-h-screen pt-4 pb-20 px-4 max-w-6xl mx-auto">
      {/* Back Button & Breadcrumbs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <button
          onClick={() => {
            setBookingProgress('results')
            router.push('/search/results')
          }}
          className="flex items-center gap-2 text-xs text-cyan-400 font-bold uppercase tracking-widest hover:text-cyan-300 transition"
        >
          <ArrowLeft size={14} /> Back to Results
        </button>

        {/* Steps Indicators */}
        <div className="flex items-center gap-3 text-xs font-bold text-text-secondary select-none">
          <span className="text-cyan-400">1. Seats Selection</span>
          <ArrowRight size={12} className="text-white/20" />
          <span>2. Passenger Details</span>
          <ArrowRight size={12} className="text-white/20" />
          <span>3. Boarding Pass</span>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Seat Map Panel (Left) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="glass-premium p-6 rounded-2xl border border-white/5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold font-syne text-white flex items-center gap-2">
                <span>Configure Aircraft Suites</span>
              </h2>
              <p className="text-xs text-text-secondary mt-1">
                Select exactly <span className="text-cyan-400 font-bold">{passengersCount}</span> seat{passengersCount > 1 ? 's' : ''} matching your cabin class: <span className="text-purple-400 font-bold">{selectedClass} Class</span>.
              </p>
            </div>
            
            <div className="text-right">
              <span className="text-xs text-text-secondary">Selected</span>
              <p className="text-xl font-mono font-black text-cyan-400">
                {selectedSeats.length} / {passengersCount}
              </p>
            </div>
          </div>

          <SeatMap
            flightId={selectedFlight.id}
            selectedSeats={selectedSeats}
            onSeatSelect={handleSeatSelect}
            seatClassPreference={selectedClass}
            bookingAmountCallback={setTotalAmount}
            basePrice={baseFare}
          />
        </div>

        {/* Sticky Sidebar Booking Summary (Right) */}
        <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
          <div className="glass-premium p-6 rounded-2xl border border-cyan-400/20 relative overflow-hidden">
            {/* Ambient Purple Backdrop Glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

            <h3 className="text-lg font-bold font-syne text-white mb-4 pb-3 border-b border-white/10 flex items-center gap-2">
              <Sparkles size={16} className="text-cyan-400" />
              <span>Journey Summary</span>
            </h3>

            {/* Flight info */}
            <div className="space-y-4 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-white font-mono">{selectedFlight.originAirport?.iata || selectedFlight.origin}</p>
                  <p className="text-[10px] text-text-secondary uppercase">{selectedFlight.originAirport?.city || 'Departure'}</p>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Plane size={14} className="text-cyan-400 rotate-90" />
                  <div className="h-0.5 w-10 bg-white/10 rounded-full" />
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-white font-mono">{selectedFlight.destinationAirport?.iata || selectedFlight.destination}</p>
                  <p className="text-[10px] text-text-secondary uppercase">{selectedFlight.destinationAirport?.city || 'Arrival'}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-white/5 p-3 rounded-xl text-xs">
                <div className="flex items-center gap-2 text-text-secondary">
                  <Calendar size={14} className="text-cyan-400" />
                  <span>{new Date(selectedFlight.departure_time).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center gap-2 text-text-secondary justify-end">
                  <MapPin size={14} className="text-purple-400" />
                  <span>Suite: {selectedClass}</span>
                </div>
              </div>
            </div>

            {/* Seating detail list */}
            <div className="mb-6">
              <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <Armchair size={12} />
                <span>Selected Visual Suites</span>
              </h4>

              {selectedSeats.length === 0 ? (
                <div className="border border-dashed border-white/10 p-4 rounded-xl text-center">
                  <p className="text-xs text-text-secondary italic">No seat selections active</p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {selectedSeats.map(seat => (
                    <motion.span
                      key={seat}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="px-3 py-1.5 rounded-lg bg-cyan-400/10 border border-cyan-400/20 text-cyan-300 font-mono font-bold text-xs"
                    >
                      Seat {seat}
                    </motion.span>
                  ))}
                </div>
              )}
            </div>

            {/* Price breakdown */}
            <div className="space-y-2 border-t border-white/10 pt-4 mb-6 text-xs text-text-secondary">
              <div className="flex justify-between">
                <span>Base Fare ({passengersCount}x)</span>
                <span>${(baseFare * passengersCount).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Seat Upgrades & Services</span>
                <span>${Math.max(0, totalAmount - baseFare * passengersCount).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Fuel Surcharge & VAT</span>
                <span>${(50 * passengersCount).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-white font-bold text-sm pt-2 border-t border-white/5">
                <span>Total Cost</span>
                <span className="text-xl font-mono text-cyan-400 font-black">
                  ${(totalAmount + 50 * passengersCount).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Action button */}
            <motion.button
              disabled={!isSelectionComplete}
              onClick={handleProceed}
              whileHover={isSelectionComplete ? { scale: 1.03, boxShadow: '0 0 20px rgba(0,240,255,0.2)' } : {}}
              whileTap={isSelectionComplete ? { scale: 0.97 } : {}}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-600 text-black font-black text-xs uppercase tracking-widest transition disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <span>Next: Passenger Details</span>
              <ArrowRight size={14} />
            </motion.button>

            {!isSelectionComplete && (
              <p className="text-[10px] text-center text-yellow-400/80 mt-3 font-semibold">
                Please select exactly {passengersCount} seat{passengersCount > 1 ? 's' : ''} to proceed.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
