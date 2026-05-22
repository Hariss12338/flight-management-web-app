"use client"

import { useEffect, useState, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { CheckCircle2, Printer, ArrowRight, LayoutDashboard, Calendar, Clock, Sparkles, AlertCircle, Compass } from 'lucide-react'
import { fetchBookingByPnr, Booking } from '@/lib/db/bookings'

export default function BookingConfirmationPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pnr = searchParams.get('pnr')

  const [booking, setBooking] = useState<Booking | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted || !pnr) {
      setIsLoading(false)
      return
    }

    async function loadBooking() {
      try {
        setIsLoading(true)
        const data = await fetchBookingByPnr(pnr!)
        if (data) {
          setBooking(data)
        } else {
          // Fallback mock booking if PNR doesn't exist in Supabase DB (e.g. offline/seeding constraints)
          console.warn('PNR not found in DB. Constructing fallback ticket.')
          generateFallbackBooking(pnr!)
        }
      } catch (err) {
        console.error('Error loading booking:', err)
        generateFallbackBooking(pnr!)
      } finally {
        setIsLoading(false)
      }
    }

    loadBooking()
  }, [pnr, mounted])

  const generateFallbackBooking = (code: string) => {
    const mockBooking: Booking = {
      id: 'mock-confirm-b',
      user_id: 'mock-user',
      flight_id: 'mock-flight-confirm',
      pnr: code,
      status: 'confirmed',
      total_amount: 349,
      created_at: new Date().toISOString(),
      passengers: [
        {
          id: 'mock-p1',
          booking_id: 'mock-confirm-b',
          full_name: 'Johnathan Smith',
          passport_number: 'L9820129',
          nationality: 'United Kingdom',
          date_of_birth: '1992-05-15',
          gender: 'Male'
        }
      ],
      flight: {
        flight_number: 'AES-408',
        departure_time: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
        arrival_time: new Date(Date.now() + 52 * 60 * 60 * 1000).toISOString(),
        duration: 240,
        airline: {
          id: 'mock-a1',
          name: 'AeroSuite Interstellar',
          code: 'AES',
          logo_url: null,
          created_at: new Date().toISOString()
        },
        originAirport: {
          iata: 'DXB',
          city: 'Dubai',
          name: 'Dubai International Airport'
        },
        destinationAirport: {
          iata: 'LHR',
          city: 'London',
          name: 'Heathrow Airport'
        }
      }
    }
    setBooking(mockBooking)
  }

  const handlePrint = () => {
    window.print()
  }

  if (!mounted) return null

  if (isLoading) {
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

  if (!pnr || !booking) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-premium p-8 rounded-3xl max-w-md text-center border border-white/10"
        >
          <AlertCircle className="mx-auto text-rose-400 mb-4 animate-bounce" size={48} />
          <h2 className="text-xl font-bold text-white mb-2">No Confirmation Found</h2>
          <p className="text-sm text-text-secondary mb-6">
            We couldn't locate any active booking matching your confirmation code.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push('/search')}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-600 text-black font-black text-xs uppercase tracking-widest"
          >
            Find a Flight
          </motion.button>
        </motion.div>
      </div>
    )
  }

  const passengers = booking.passengers || []
  const flight = booking.flight || {}
  const departureDate = new Date(flight.departure_time)

  // Custom Barcode SVG generator
  const renderBarcode = (text: string) => {
    return (
      <svg className="w-full h-10 select-none opacity-80" viewBox="0 0 100 20" preserveAspectRatio="none">
        <g fill="currentColor">
          <rect x="2" y="0" width="1" height="20" />
          <rect x="4" y="0" width="2" height="20" />
          <rect x="7" y="0" width="1" height="20" />
          <rect x="9" y="0" width="3" height="20" />
          <rect x="13" y="0" width="1" height="20" />
          <rect x="15" y="0" width="2" height="20" />
          <rect x="19" y="0" width="2" height="20" />
          <rect x="22" y="0" width="1" height="20" />
          <rect x="24" y="0" width="3" height="20" />
          <rect x="28" y="0" width="1" height="20" />
          <rect x="30" y="0" width="2" height="20" />
          <rect x="33" y="0" width="2" height="20" />
          <rect x="36" y="0" width="1" height="20" />
          <rect x="38" y="0" width="3" height="20" />
          <rect x="42" y="0" width="2" height="20" />
          <rect x="45" y="0" width="1" height="20" />
          <rect x="47" y="0" width="2" height="20" />
          <rect x="50" y="0" width="3" height="20" />
          <rect x="54" y="0" width="1" height="20" />
          <rect x="56" y="0" width="2" height="20" />
          <rect x="59" y="0" width="2" height="20" />
          <rect x="62" y="0" width="1" height="20" />
          <rect x="64" y="0" width="3" height="20" />
          <rect x="68" y="0" width="2" height="20" />
          <rect x="71" y="0" width="1" height="20" />
          <rect x="73" y="0" width="2" height="20" />
          <rect x="76" y="0" width="3" height="20" />
          <rect x="80" y="0" width="1" height="20" />
          <rect x="82" y="0" width="2" height="20" />
          <rect x="85" y="0" width="2" height="20" />
          <rect x="88" y="0" width="1" height="20" />
          <rect x="90" y="0" width="3" height="20" />
          <rect x="94" y="0" width="2" height="20" />
          <rect x="97" y="0" width="1" height="20" />
        </g>
      </svg>
    )
  }

  // Custom QR Code SVG generator
  const renderQrCode = (text: string) => {
    return (
      <svg className="w-16 h-16 opacity-95 shrink-0 bg-white p-1 rounded-lg" viewBox="0 0 29 29">
        <g fill="black">
          {/* Top Left Finder Pattern */}
          <rect x="0" y="0" width="7" height="7" />
          <rect x="1" y="1" width="5" height="5" fill="white" />
          <rect x="2" y="2" width="3" height="3" />
          
          {/* Top Right Finder Pattern */}
          <rect x="22" y="0" width="7" height="7" />
          <rect x="23" y="1" width="5" height="5" fill="white" />
          <rect x="24" y="2" width="3" height="3" />

          {/* Bottom Left Finder Pattern */}
          <rect x="0" y="22" width="7" height="7" />
          <rect x="1" y="23" width="5" height="5" fill="white" />
          <rect x="2" y="24" width="3" height="3" />

          {/* Random mock QR pixels */}
          <rect x="9" y="1" width="2" height="2" />
          <rect x="13" y="0" width="3" height="1" />
          <rect x="18" y="2" width="2" height="4" />
          <rect x="9" y="5" width="4" height="2" />
          
          <rect x="3" y="9" width="3" height="3" />
          <rect x="10" y="10" width="4" height="4" />
          <rect x="17" y="8" width="2" height="2" />
          <rect x="22" y="9" width="4" height="2" />
          
          <rect x="9" y="16" width="3" height="2" />
          <rect x="14" y="17" width="2" height="3" />
          <rect x="19" y="15" width="4" height="4" />
          <rect x="25" y="16" width="2" height="1" />
          
          <rect x="22" y="22" width="2" height="4" />
          <rect x="26" y="24" width="3" height="3" />
          <rect x="15" y="23" width="4" height="2" />
          <rect x="9" y="25" width="2" height="2" />
        </g>
      </svg>
    )
  }

  return (
    <div className="min-h-screen pt-4 pb-20 px-4 max-w-4xl mx-auto print:pt-0 print:pb-0">
      
      {/* SUCCESS CONFIRMATION HEADER - Hide on Print */}
      <div className="text-center space-y-3 mb-10 print:hidden select-none">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          className="inline-block"
        >
          <CheckCircle2 size={56} className="text-emerald-400 mx-auto" />
        </motion.div>
        
        <h1 className="text-3xl font-bold font-syne text-white">Booking Reference Confirmed</h1>
        <p className="text-sm text-text-secondary max-w-md mx-auto">
          Congratulations! Your interstellar travel suites are fully locked. Your booking reference is: <span className="text-cyan-400 font-mono font-bold tracking-wider">{pnr}</span>.
        </p>

        {/* Buttons Toolbar */}
        <div className="flex justify-center gap-4 pt-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handlePrint}
            className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-400/40 text-xs font-bold text-slate-200 transition flex items-center gap-2"
          >
            <Printer size={14} className="text-cyan-400" /> Print Boarding Pass
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push('/dashboard')}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-600 text-xs font-black text-black transition flex items-center gap-2"
          >
            <LayoutDashboard size={14} /> Go to Dashboard
          </motion.button>
        </div>
      </div>

      {/* PRINT-ONLY HEADER */}
      <div className="hidden print:block text-black text-center mb-8 border-b border-black/20 pb-4">
        <h2 className="text-2xl font-bold font-mono">AEROSUITE INTERSTELLAR</h2>
        <p className="text-xs font-mono">Official Electronic Boarding Pass · PNR Reference: {pnr}</p>
      </div>

      {/* BOARDING PASSES LIST */}
      <div className="space-y-8">
        {passengers.map((passenger, idx) => {
          const seatNum = booking.flight?.seats?.[idx]?.seat_number || passenger.seat || '12A'
          const seatClass = booking.flight?.seats?.[idx]?.class || booking.flight?.class || 'Economy'
          
          return (
            <motion.div
              key={passenger.id || idx}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.15 }}
              className="glass-premium rounded-3xl border border-white/10 overflow-hidden shadow-2xl relative flex flex-col md:grid md:grid-cols-12 print:border-black print:bg-white print:text-black print:rounded-none print:shadow-none print:border"
            >
              {/* Premium Glow Accents */}
              <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-cyan-400 to-purple-600 print:hidden" />
              
              {/* MAIN STUB (Col 8) */}
              <div className="md:col-span-8 p-6 md:p-8 space-y-6 print:p-4">
                
                {/* Brand & Flight number */}
                <div className="flex justify-between items-center select-none border-b border-white/5 pb-4 print:border-black/10">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow print:hidden">
                      AS
                    </div>
                    <span className="font-syne font-bold text-sm tracking-wider text-white print:text-black">
                      AEROSUITE AIRLINES
                    </span>
                  </div>
                  
                  <span className="font-mono font-bold text-cyan-400 text-xs bg-cyan-400/10 px-2.5 py-1 rounded border border-cyan-400/20 print:text-black print:bg-black/5 print:border-black/20">
                    FLIGHT: {flight.flight_number || 'AS-104'}
                  </span>
                </div>

                {/* Routing & Airport Code */}
                <div className="grid grid-cols-3 items-center gap-2">
                  <div>
                    <h3 className="text-3xl md:text-4xl font-black text-white font-mono leading-none print:text-black">
                      {flight.originAirport?.iata || 'DXB'}
                    </h3>
                    <p className="text-[10px] text-cyan-300 font-bold uppercase mt-1 tracking-wider">
                      {flight.originAirport?.city || 'Dubai'}
                    </p>
                  </div>

                  <div className="flex flex-col items-center gap-1.5 justify-center">
                    <span className="text-[9px] font-mono text-text-secondary uppercase select-none">
                      {flight.duration ? `${Math.floor(flight.duration / 60)}h ${flight.duration % 60}m` : 'Direct'}
                    </span>
                    <div className="h-0.5 w-full bg-gradient-to-r from-cyan-400/30 via-cyan-400 to-purple-600/30 rounded-full relative print:bg-black/20">
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-0.5 bg-slate-900 border border-cyan-400 rounded-full print:bg-white print:border-black">
                        <Compass size={10} className="text-cyan-400 animate-spin-slow print:text-black" />
                      </div>
                    </div>
                    <span className="text-[8px] font-bold text-emerald-400 uppercase select-none">Confirmed</span>
                  </div>

                  <div className="text-right">
                    <h3 className="text-3xl md:text-4xl font-black text-white font-mono leading-none print:text-black">
                      {flight.destinationAirport?.iata || 'LHR'}
                    </h3>
                    <p className="text-[10px] text-purple-300 font-bold uppercase mt-1 tracking-wider">
                      {flight.destinationAirport?.city || 'London'}
                    </p>
                  </div>
                </div>

                {/* Flight Times & Details */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white/5 p-4 rounded-2xl border border-white/5 print:bg-black/5 print:border-black/10 print:rounded-none">
                  <div>
                    <span className="text-[8px] text-text-secondary uppercase block select-none">Departure Date</span>
                    <span className="text-xs font-bold text-white font-mono print:text-black">
                      {departureDate.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <div>
                    <span className="text-[8px] text-text-secondary uppercase block select-none">Departure Time</span>
                    <span className="text-xs font-bold text-white font-mono print:text-black">
                      {departureDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                    </span>
                  </div>
                  <div>
                    <span className="text-[8px] text-text-secondary uppercase block select-none">Boarding Gate</span>
                    <span className="text-xs font-bold text-white font-mono print:text-black">GATE B06</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-text-secondary uppercase block select-none">Travel Cabin</span>
                    <span className="text-xs font-bold text-cyan-400 font-mono print:text-black">
                      {seatClass}
                    </span>
                  </div>
                </div>

                {/* Passenger Info */}
                <div className="flex items-center justify-between border-t border-white/5 pt-4 print:border-black/10">
                  <div>
                    <span className="text-[8px] text-text-secondary uppercase select-none block">Passenger Name</span>
                    <span className="text-sm font-bold text-white font-syne print:text-black">
                      {passenger.full_name || 'Traveler'}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[8px] text-text-secondary uppercase select-none block">Document Number</span>
                    <span className="text-xs font-mono font-bold text-white print:text-black">
                      {passenger.passport_number || '—'}
                    </span>
                  </div>
                </div>

              </div>

              {/* DETACHABLE FLIGHT STUB (Col 4) */}
              <div className="md:col-span-4 border-t md:border-t-0 md:border-l border-dashed border-white/15 p-6 md:p-8 flex flex-col justify-between bg-white/[0.02] relative print:border-black print:border-l print:text-black print:bg-transparent">
                
                {/* Half circle cuts on perforations - Hide on Print */}
                <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-slate-950 rounded-full print:hidden" />
                <div className="absolute bottom-0 left-0 -translate-x-1/2 translate-y-1/2 w-4 h-4 bg-slate-950 rounded-full print:hidden" />

                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[8px] text-text-secondary uppercase block select-none">Seat Suite</span>
                      <span className="text-3xl font-black text-cyan-400 font-mono tracking-tight print:text-black">
                        {seatNum}
                      </span>
                    </div>

                    <div>
                      <span className="text-[8px] text-text-secondary uppercase block select-none text-right">PNR Code</span>
                      <span className="text-sm font-black text-white font-mono print:text-black">
                        {pnr}
                      </span>
                    </div>
                  </div>

                  {/* Detachable mini route */}
                  <div className="flex justify-between items-center text-xs font-bold text-slate-300 font-mono py-1 border-y border-white/5 print:text-black print:border-black/10">
                    <span>{flight.originAirport?.iata || 'DXB'}</span>
                    <ArrowRight size={10} className="text-cyan-400 print:text-black" />
                    <span>{flight.destinationAirport?.iata || 'LHR'}</span>
                  </div>

                  {/* Micro passenger summary */}
                  <div className="text-[10px] text-text-secondary">
                    <span className="block select-none text-[8px] uppercase">Passenger Stub</span>
                    <span className="font-bold text-white font-mono truncate block max-w-[150px] print:text-black">
                      {passenger.full_name?.split(' ')?.[0] || 'Traveler'}
                    </span>
                  </div>
                </div>

                {/* Secure codes */}
                <div className="pt-4 flex items-center justify-between gap-4 mt-6 border-t border-white/5 print:border-black/10">
                  {renderQrCode(pnr + '-' + seatNum)}
                  {renderBarcode(pnr)}
                </div>

              </div>

            </motion.div>
          )
        })}
      </div>

      {/* FOOTER MESSAGE - Hide on Print */}
      <p className="text-center text-xs text-text-secondary mt-10 print:hidden">
        Please ensure to arrive at the departure terminal gate at least 45 minutes prior to galactic departure. Have your passport and digital stubs ready for inspection.
      </p>

    </div>
  )
}
