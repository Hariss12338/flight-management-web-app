"use client"

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Lock, Info, Users, Sparkles, Coffee } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'

export interface Seat {
  id: string
  flight_id: string
  row: number
  col: string
  class: 'Economy' | 'Business' | 'First'
  seat_number: string
  is_reserved: boolean
  reserved_by?: string | null
  booking_id?: string | null
}

interface SeatMapProps {
  flightId: string
  selectedSeats: string[]
  onSeatSelect: (seatNumber: string) => void
  seatClassPreference?: 'Economy' | 'Business' | 'First'
  bookingAmountCallback?: (amount: number) => void
  basePrice?: number
}

export default function SeatMap({
  flightId,
  selectedSeats,
  onSeatSelect,
  seatClassPreference = 'Economy',
  bookingAmountCallback,
  basePrice = 299
}: SeatMapProps) {
  const [seats, setSeats] = useState<Seat[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [hoveredSeat, setHoveredSeat] = useState<Seat | null>(null)

  // Generate fallback seats defensively
  const generateFallbackSeats = (fid: string): Seat[] => {
    const fallbackList: Seat[] = []
    
    // First Class: rows 1-2, cols A-D
    for (let r = 1; r <= 2; r++) {
      for (const c of ['A', 'B', 'C', 'D']) {
        fallbackList.push({
          id: `fallback-f-${r}-${c}`,
          flight_id: fid,
          row: r,
          col: c,
          class: 'First',
          seat_number: `${r}${c}`,
          is_reserved: r === 1 && c === 'C' // Mock a reserved seat
        })
      }
    }

    // Business Class: rows 3-5, cols A-D
    for (let r = 3; r <= 5; r++) {
      for (const c of ['A', 'B', 'C', 'D']) {
        fallbackList.push({
          id: `fallback-b-${r}-${c}`,
          flight_id: fid,
          row: r,
          col: c,
          class: 'Business',
          seat_number: `${r}${c}`,
          is_reserved: (r === 3 && c === 'A') || (r === 4 && c === 'D') // Mock reserved
        })
      }
    }

    // Economy Class: rows 6-15, cols A-F
    for (let r = 6; r <= 15; r++) {
      for (const c of ['A', 'B', 'C', 'D', 'E', 'F']) {
        fallbackList.push({
          id: `fallback-e-${r}-${c}`,
          flight_id: fid,
          row: r,
          col: c,
          class: 'Economy',
          seat_number: `${r}${c}`,
          is_reserved: r % 3 === 0 && (c === 'B' || c === 'E') // Mock some reserved
        })
      }
    }

    return fallbackList
  }

  // Load seats from Supabase
  useEffect(() => {
    async function loadSeats() {
      setIsLoading(true)
      try {
        const { data, error } = await supabase
          .from('seats')
          .select('*')
          .eq('flight_id', flightId)
          .order('row', { ascending: true })
          .order('col', { ascending: true })

        if (error) throw error
        
        if (data && data.length > 0) {
          setSeats(data)
        } else {
          setSeats(generateFallbackSeats(flightId))
        }
      } catch (err) {
        console.warn('Failed to load seats from Supabase. Generating dynamic seats.', err)
        setSeats(generateFallbackSeats(flightId))
      } finally {
        setIsLoading(false)
      }
    }

    if (flightId) {
      loadSeats()
    }
  }, [flightId])

  // Subscribe to Realtime Updates
  useEffect(() => {
    if (!flightId) return

    const channel = supabase
      .channel(`realtime-seats-${flightId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'seats',
          filter: `flight_id=eq.${flightId}`,
        },
        (payload: any) => {
          setSeats(prev =>
            prev.map(seat =>
              seat.seat_number === payload.new.seat_number
                ? { 
                    ...seat, 
                    is_reserved: payload.new.is_reserved, 
                    reserved_by: payload.new.reserved_by, 
                    booking_id: payload.new.booking_id 
                  }
                : seat
            )
          )
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [flightId])

  // Calculate pricing based on seat choice
  const getSeatPrice = (seatClass: 'Economy' | 'Business' | 'First') => {
    if (seatClass === 'First') return basePrice * 2.5
    if (seatClass === 'Business') return basePrice * 1.5
    return basePrice
  }

  // Send selected seat amounts back to checkout flow
  useEffect(() => {
    if (bookingAmountCallback && seats.length > 0) {
      let amount = 0
      selectedSeats.forEach(seatNum => {
        const match = seats.find(s => s.seat_number === seatNum)
        if (match) {
          amount += getSeatPrice(match.class)
        } else {
          // fallback if match not loaded yet
          const rowNum = parseInt(seatNum)
          const seatClass = rowNum <= 2 ? 'First' : rowNum <= 5 ? 'Business' : 'Economy'
          amount += getSeatPrice(seatClass)
        }
      })
      bookingAmountCallback(amount)
    }
  }, [selectedSeats, seats, basePrice, bookingAmountCallback])

  // Group seats by Class for segment dividers
  const firstClassRows = seats.filter(s => s.class === 'First')
  const businessClassRows = seats.filter(s => s.class === 'Business')
  const economyClassRows = seats.filter(s => s.class === 'Economy')

  const renderSeatRow = (rowSeats: Seat[], cols: string[], colsPerRow: number) => {
    // Group seats by row number
    const rows = Array.from(new Set(rowSeats.map(s => s.row))).sort((a,b) => a-b)
    
    return rows.map(rNum => {
      const seatsInRow = rowSeats.filter(s => s.row === rNum)
      const leftSeats = seatsInRow.slice(0, colsPerRow / 2)
      const rightSeats = seatsInRow.slice(colsPerRow / 2)

      return (
        <div key={rNum} className="flex items-center justify-between gap-4 mb-2.5 px-3">
          {/* Row label left */}
          <div className="w-5 text-center text-xs text-text-secondary font-mono font-bold select-none">{rNum}</div>
          
          {/* Left seats block */}
          <div className="flex gap-2">
            {leftSeats.map(seat => renderSeat(seat))}
          </div>

          {/* Aisle */}
          <div className="w-8 flex items-center justify-center text-[10px] text-white/20 uppercase font-mono tracking-widest select-none">
            Aisle
          </div>

          {/* Right seats block */}
          <div className="flex gap-2">
            {rightSeats.map(seat => renderSeat(seat))}
          </div>

          {/* Row label right */}
          <div className="w-5 text-center text-xs text-text-secondary font-mono font-bold select-none">{rNum}</div>
        </div>
      )
    })
  }

  const renderSeat = (seat: Seat) => {
    const isSelected = selectedSeats.includes(seat.seat_number)
    const isOccupied = seat.is_reserved
    const isPreferredClass = seat.class === seatClassPreference

    let seatBg = 'bg-white/5 hover:bg-cyan-500/10 border-white/10 hover:border-cyan-400/40 text-slate-300'
    let glowStyles = {}

    if (isOccupied) {
      seatBg = 'bg-slate-950/80 border-white/5 text-white/10 cursor-not-allowed cursor-default'
    } else if (isSelected) {
      seatBg = 'bg-cyan-400 border-cyan-300 text-black font-black'
      glowStyles = { boxShadow: '0 0 15px rgba(6,182,212,0.85)' }
    } else if (isPreferredClass) {
      seatBg = 'bg-cyan-500/10 border-cyan-400/30 hover:bg-cyan-500/20 hover:border-cyan-400/60 text-cyan-200'
    }

    return (
      <motion.button
        key={seat.id}
        type="button"
        disabled={isOccupied}
        onClick={() => onSeatSelect(seat.seat_number)}
        onMouseEnter={() => !isOccupied && setHoveredSeat(seat)}
        onMouseLeave={() => setHoveredSeat(null)}
        whileHover={{ scale: isOccupied ? 1 : 1.12 }}
        whileTap={{ scale: isOccupied ? 1 : 0.95 }}
        style={glowStyles}
        className={`w-9 h-9 rounded-lg border flex items-center justify-center text-xs font-semibold font-mono transition duration-200 relative ${seatBg}`}
      >
        {isOccupied ? (
          <Lock size={12} className="text-white/20" />
        ) : (
          seat.seat_number
        )}
      </motion.button>
    )
  }

  return (
    <div className="glass-premium p-6 rounded-2xl flex flex-col items-center">
      {/* Top Cockpit Visual Header */}
      <div className="w-full max-w-sm border-b border-white/10 pb-6 mb-6 flex flex-col items-center text-center">
        <div className="w-16 h-12 rounded-t-full bg-gradient-to-t from-slate-900 to-slate-800 border border-white/10 flex items-end justify-center pb-1 text-xs text-white/40 font-mono tracking-widest mb-3 select-none">
          PILOT
        </div>
        <h3 className="font-syne text-lg font-bold text-white flex items-center gap-2">
          <span>Cabin Seat Configuration</span>
        </h3>
        <p className="text-xs text-text-secondary mt-1">Select your futuristic visual suite below</p>
      </div>

      {/* Seat Guide */}
      <div className="flex flex-wrap justify-center gap-4 mb-8 text-xs text-text-secondary border border-white/5 bg-white/5 px-4 py-3 rounded-xl select-none">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-white/5 border border-white/10" />
          <span>Available</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-cyan-500/10 border border-cyan-400/30" />
          <span>Class Match</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-cyan-400 border border-cyan-300" />
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-slate-950/80 border border-white/5 flex items-center justify-center"><Lock size={8} className="text-white/20" /></div>
          <span>Occupied</span>
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 flex flex-col items-center gap-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            className="w-10 h-10 border-2 border-cyan-400/20 border-t-cyan-400 rounded-full"
          />
          <p className="text-xs text-text-secondary font-mono">Initializing aircraft configuration...</p>
        </div>
      ) : (
        <div className="w-full overflow-x-auto pb-4 flex justify-center">
          {/* Aircraft Container */}
          <div className="relative border-x-2 border-slate-800 bg-slate-950/30 rounded-3xl py-8 px-2 max-w-sm w-full shadow-2xl">
            {/* Exit indicators front */}
            <div className="absolute -left-1.5 top-12 w-1.5 h-6 bg-rose-500/80 rounded-l" />
            <div className="absolute -right-1.5 top-12 w-1.5 h-6 bg-rose-500/80 rounded-r" />
            <div className="absolute left-2 top-14 text-[8px] text-rose-400 uppercase font-mono font-bold select-none">Exit</div>
            <div className="absolute right-2 top-14 text-[8px] text-rose-400 uppercase font-mono font-bold select-none">Exit</div>

            {/* FIRST CLASS SECTION */}
            {firstClassRows.length > 0 && (
              <div className="mb-6 relative">
                <div className="text-[10px] text-cyan-400 uppercase tracking-widest font-mono font-bold text-center mb-3 select-none flex items-center justify-center gap-1">
                  <Sparkles size={10} /> First Class Suites
                </div>
                {renderSeatRow(firstClassRows, ['A', 'B', 'C', 'D'], 4)}
                <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-6" />
              </div>
            )}

            {/* BUSINESS CLASS SECTION */}
            {businessClassRows.length > 0 && (
              <div className="mb-6 relative">
                {/* Exit middle indicators */}
                <div className="absolute -left-1.5 top-2 w-1.5 h-6 bg-rose-500/80 rounded-l" />
                <div className="absolute -right-1.5 top-2 w-1.5 h-6 bg-rose-500/80 rounded-r" />

                <div className="text-[10px] text-purple-400 uppercase tracking-widest font-mono font-bold text-center mb-3 select-none flex items-center justify-center gap-1">
                  <Coffee size={10} /> Business Lounges
                </div>
                {renderSeatRow(businessClassRows, ['A', 'B', 'C', 'D'], 4)}
                <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-6" />
              </div>
            )}

            {/* Side Wings Outlines */}
            <div className="absolute -left-[45px] top-64 w-[45px] h-20 border-l border-y border-white/5 rounded-l-full bg-gradient-to-r from-white/0 to-white/[0.01] pointer-events-none select-none hidden sm:block" />
            <div className="absolute -right-[45px] top-64 w-[45px] h-20 border-r border-y border-white/5 rounded-r-full bg-gradient-to-l from-white/0 to-white/[0.01] pointer-events-none select-none hidden sm:block" />

            {/* ECONOMY CLASS SECTION */}
            {economyClassRows.length > 0 && (
              <div>
                <div className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold text-center mb-3 select-none flex items-center justify-center gap-1">
                  <Users size={10} /> Economy Cabin
                </div>
                {renderSeatRow(economyClassRows, ['A', 'B', 'C', 'D', 'E', 'F'], 6)}
              </div>
            )}

            {/* Exit indicators back */}
            <div className="absolute -left-1.5 bottom-12 w-1.5 h-6 bg-rose-500/80 rounded-l" />
            <div className="absolute -right-1.5 bottom-12 w-1.5 h-6 bg-rose-500/80 rounded-r" />
          </div>
        </div>
      )}

      {/* Seat Hover Card Tooltip */}
      <div className="w-full mt-6 h-12 flex items-center justify-center">
        <AnimatePresence>
          {hoveredSeat && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              className="text-xs bg-slate-900 border border-white/10 py-1.5 px-3 rounded-lg flex items-center gap-2 select-none"
            >
              <Info size={12} className="text-cyan-400" />
              <span className="text-white font-bold font-mono">Seat {hoveredSeat.seat_number}</span>
              <span className="text-white/40">·</span>
              <span className="text-cyan-300 font-semibold">{hoveredSeat.class} Class</span>
              <span className="text-white/40">·</span>
              <span className="text-green-400 font-bold font-mono">${getSeatPrice(hoveredSeat.class)}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
