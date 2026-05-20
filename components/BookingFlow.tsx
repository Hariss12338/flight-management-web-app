"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { fetchAllFlights, Flight } from '@/lib/db/flights'
import { createBooking } from '@/lib/db/bookings'

type BookingStep = 'flight' | 'passengers' | 'payment' | 'confirmation'

export default function BookingFlow() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuth()
  const [step, setStep] = useState<BookingStep>('flight')
  const [flights, setFlights] = useState<Flight[]>([])
  const [selectedFlightId, setSelectedFlightId] = useState<string | null>(null)
  const [passengerName, setPassengerName] = useState('')
  const [selectedSeat, setSelectedSeat] = useState('1A')
  const [paymentCard, setPaymentCard] = useState('')
  const [isBooking, setIsBooking] = useState(false)
  const [bookingReference, setBookingReference] = useState<string | null>(null)
  const [error, setError] = useState('')

  const selectedFlight = flights.find(flight => flight.id === selectedFlightId) || null

  const steps: { id: BookingStep; title: string; icon: string }[] = [
    { id: 'flight', title: 'Choose Flight', icon: '✈️' },
    { id: 'passengers', title: 'Passenger', icon: '👤' },
    { id: 'payment', title: 'Payment', icon: '💳' },
    { id: 'confirmation', title: 'Done', icon: '✓' },
  ]

  const stepIndex = steps.findIndex(s => s.id === step)

  useEffect(() => {
    const loadFlights = async () => {
      const data = await fetchAllFlights()
      setFlights(data)
    }

    loadFlights()
  }, [])

  const totalAmount = selectedFlight ? 199 + Math.round(((selectedFlight.duration ?? 180) / 60) * 20) : 0

  const handleConfirmBooking = async () => {
    if (!selectedFlight) {
      setError('Please select a flight first.')
      return false
    }

    if (!passengerName) {
      setError('Please provide passenger name.')
      return false
    }

    if (!isAuthenticated || !user) {
      setError('Please sign in to complete your booking.')
      return false
    }

    setError('')
    setIsBooking(true)

    const booking = await createBooking(selectedFlight.id, user.id, totalAmount, [
      {
        full_name: passengerName,
        passport_number: null,
        nationality: null,
        date_of_birth: null,
        gender: null,
      },
    ])

    setIsBooking(false)

    if (!booking) {
      setError('Unable to complete booking. Please try again.')
      return false
    }

    setBookingReference(booking.pnr)
    return true
  }

  const handleNext = async () => {
    if (step === 'payment') {
      const success = await handleConfirmBooking()
      if (success) {
        setStep('confirmation')
      }
      return
    }

    if (step === 'passengers') {
      setStep('payment')
      return
    }

    if (step === 'flight' && selectedFlight) {
      setStep('passengers')
      return
    }
  }

  const renderContent = () => {
    if (step === 'flight') {
      return (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold mb-4">Choose your next journey</h3>
          {flights.length === 0 ? (
            <p className="text-text-secondary">No flights available yet. Please check back once the database is seeded.</p>
          ) : (
            flights.map(flight => (
              <motion.button
                key={flight.id}
                onClick={() => setSelectedFlightId(flight.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full p-4 rounded-xl border transition ${
                  flight.id === selectedFlightId
                    ? 'border-cyan-400 bg-cyan-400/10'
                    : 'border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold">{flight.airline?.name ?? flight.flight_number} · {flight.flight_number}</p>
                    <p className="text-sm text-text-secondary">
                      {flight.originAirport?.iata} → {flight.destinationAirport?.iata} · {flight.departure_time.slice(0, 16).replace('T', ' ')}
                    </p>
                  </div>
                  <span className="text-sm text-cyan-400 font-semibold">${totalAmount || 249}</span>
                </div>
              </motion.button>
            ))
          )}
        </div>
      )
    }

    if (step === 'passengers') {
      return (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold mb-4">Passenger Information</h3>
          <input
            placeholder="Full Name"
            value={passengerName}
            onChange={event => setPassengerName(event.target.value)}
            className="w-full bg-transparent border border-white/10 p-3 rounded-lg"
          />
          <input
            placeholder="Seat preference"
            value={selectedSeat}
            onChange={event => setSelectedSeat(event.target.value)}
            className="w-full bg-transparent border border-white/10 p-3 rounded-lg"
          />
          <p className="text-sm text-text-secondary">
            Signed in as: {user?.email || 'Guest'}
          </p>
        </div>
      )
    }

    if (step === 'payment') {
      return (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold mb-4">Payment Details</h3>
          <input
            placeholder="Card Number"
            value={paymentCard}
            onChange={event => setPaymentCard(event.target.value)}
            className="w-full bg-transparent border border-white/10 p-3 rounded-lg"
          />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="MM/YY" className="bg-transparent border border-white/10 p-3 rounded-lg" />
            <input placeholder="CVV" className="bg-transparent border border-white/10 p-3 rounded-lg" />
          </div>
          {!isAuthenticated && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-100">
              <p className="mb-2">You need to sign in before confirming a booking.</p>
              <Link href="/auth/login" className="font-semibold text-cyan-300 underline">
                Go to login
              </Link>
            </div>
          )}
        </div>
      )
    }

    return (
      <div className="text-center space-y-4">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}>
          <CheckCircle2 size={64} className="text-cyan-400 mx-auto mb-4" />
        </motion.div>
        <h3 className="text-2xl font-bold">Booking Confirmed</h3>
        <p className="text-text-secondary">Your booking reference:</p>
        <p className="text-cyan-400 font-mono text-lg">{bookingReference || '—'}</p>
        <p className="text-sm text-text-secondary">A confirmation message is on its way to your inbox.</p>
      </div>
    )
  }

  return (
    <section className="container-premium section-padding">
      <div className="flex justify-between mb-8 gap-4">
        {steps.map((s, i) => (
          <motion.div key={s.id} className="flex flex-col items-center flex-1 min-w-[80px]">
            <motion.button
              onClick={() => i <= stepIndex && setStep(s.id)}
              whileHover={{ scale: 1.05 }}
              className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition ${
                i <= stepIndex ? 'bg-cyan-400 text-black' : 'bg-white/10 text-white'
              }`}
            >
              {s.icon}
            </motion.button>
            <p className="text-xs mt-2 text-center text-text-secondary">{s.title}</p>
          </motion.div>
        ))}
      </div>

      <div className="max-w-2xl mx-auto">
        <motion.div className="glass-premium p-8 rounded-2xl min-h-[360px] flex flex-col justify-between">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
              {renderContent()}
            </motion.div>
          </AnimatePresence>

          {error && <p className="mt-6 text-sm text-rose-300">{error}</p>}

          <div className="flex gap-4 mt-8 pt-6 border-t border-white/10">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setStep(steps[Math.max(0, stepIndex - 1)].id)}
              disabled={stepIndex === 0}
              className="px-6 py-2 rounded-lg border border-white/20 disabled:opacity-50"
            >
              Back
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleNext}
              className="ml-auto px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-400 to-purple-600 text-black font-semibold disabled:opacity-50"
              disabled={step === 'payment' && isBooking}
            >
              {step === 'payment' ? (isBooking ? 'Booking...' : 'Confirm Booking') : step === 'confirmation' ? 'Done' : 'Next'}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
