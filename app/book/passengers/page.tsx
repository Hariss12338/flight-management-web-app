"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Plane, Users, ShieldCheck, CreditCard, Lock, AlertCircle, Sparkles } from 'lucide-react'
import { useFlightStore } from '@/store/useFlightStore'
import { useUserStore } from '@/store/useUserStore'
import { useAuth } from '@/context/AuthContext'
import { reserveFlightSeats } from '@/lib/db/bookings'
import { signUp, signIn } from '@/lib/auth'

export default function PassengerDetailsPage() {
  const router = useRouter()
  const { searchQuery, selectedFlight, selectedSeats, resetBooking } = useFlightStore()
  const { user, isAuthenticated } = useAuth()
  const { userBookings, setUserBookings } = useUserStore()

  const [mounted, setMounted] = useState(false)
  const [passengerDetails, setPassengerDetails] = useState<any[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Inline Auth State (for unauthenticated users)
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authFirstName, setAuthFirstName] = useState('')
  const [authLastName, setAuthLastName] = useState('')
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)

  // Payment Form State
  const [cardName, setCardName] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')

  useEffect(() => {
    setMounted(true)
  }, [])

  const passengersCount = searchQuery?.passengers || 1
  const selectedClass = searchQuery?.seatClass || 'Economy'

  // Initialize passenger list
  useEffect(() => {
    if (mounted && passengersCount > 0) {
      const initial = Array.from({ length: passengersCount }).map((_, i) => ({
        full_name: '',
        passport_number: '',
        nationality: '',
        date_of_birth: '',
        gender: 'Male',
        seat: selectedSeats[i] || ''
      }))
      setPassengerDetails(initial)
    }
  }, [mounted, passengersCount, selectedSeats])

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

  if (!selectedFlight || selectedSeats.length !== passengersCount) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-premium p-8 rounded-3xl max-w-md text-center border border-white/10"
        >
          <AlertCircle className="mx-auto text-yellow-400 mb-4 animate-pulse" size={48} />
          <h2 className="text-xl font-bold text-white mb-2">Invalid Checkout State</h2>
          <p className="text-sm text-text-secondary mb-6">
            Seating parameters are unconfigured. Please return to the aircraft seating setup.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push('/book/seats')}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-600 text-black font-black text-xs uppercase tracking-widest"
          >
            Seating Configuration
          </motion.button>
        </motion.div>
      </div>
    )
  }

  const baseFare = selectedClass === 'First'
    ? selectedFlight.price_first || 1499
    : selectedClass === 'Business'
      ? selectedFlight.price_business || 699
      : selectedFlight.price_economy || 299

  // Calculate pricing
  const seatClassUpgrades = selectedSeats.reduce((acc, seatNum) => {
    const rowNum = parseInt(seatNum)
    const seatClass = rowNum <= 2 ? 'First' : rowNum <= 5 ? 'Business' : 'Economy'
    const price = seatClass === 'First' ? baseFare * 1.5 : seatClass === 'Business' ? baseFare * 0.5 : 0
    return acc + price
  }, 0)

  const fuelTaxes = 50 * passengersCount
  const totalAmount = baseFare * passengersCount + seatClassUpgrades + fuelTaxes

  // Handle inline auth submit
  const handleInlineAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError('')
    setAuthLoading(true)

    try {
      if (authTab === 'login') {
        const { session, error } = await signIn(authEmail, authPassword)
        if (error) throw error
      } else {
        if (!authFirstName || !authLastName) {
          throw new Error('Please fill in your first and last names.')
        }
        const { user, error } = await signUp(authEmail, authPassword, {
          first_name: authFirstName,
          last_name: authLastName
        })
        if (error) throw error
      }
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed. Please verify credentials.')
    } finally {
      setAuthLoading(false)
    }
  }

  const handlePassengerChange = (index: number, field: string, value: string) => {
    setPassengerDetails(prev =>
      prev.map((p, i) => (i === index ? { ...p, [field]: value } : p))
    )
  }

  // Formatting Card Number: XXXX XXXX XXXX XXXX
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '')
    let formatted = ''
    for (let i = 0; i < value.length && i < 16; i++) {
      if (i > 0 && i % 4 === 0) formatted += ' '
      formatted += value[i]
    }
    setCardNumber(formatted)
  }

  // Formatting Expiry MM/YY
  const handleCardExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '')
    let formatted = ''
    if (value.length > 0) {
      formatted = value.substring(0, 2)
      if (value.length > 2) {
        formatted += '/' + value.substring(2, 4)
      }
    }
    setCardExpiry(formatted)
  }

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isAuthenticated) return

    // Validations
    for (let i = 0; i < passengerDetails.length; i++) {
      const p = passengerDetails[i]
      if (!p.full_name || !p.passport_number || !p.nationality || !p.date_of_birth) {
        setError(`Please fill in all details for Passenger ${i + 1}.`)
        return
      }
    }

    if (!cardName || cardNumber.length < 19 || cardExpiry.length < 5 || cardCvv.length < 3) {
      setError('Please provide valid secure payment credentials.')
      return
    }

    setError('')
    setIsSubmitting(true)

    try {
      // Call reserve flight seats RPC
      const res = await reserveFlightSeats(
        selectedFlight.id,
        selectedSeats,
        user!.id,
        passengerDetails,
        totalAmount
      )

      if (res.success && res.booking_id && res.pnr) {
        // Optimistically cache booking in Zustand store for instant dashboard and offline display
        const newBooking = {
          id: res.booking_id,
          user_id: user!.id,
          flight_id: selectedFlight.id,
          pnr: res.pnr,
          status: 'confirmed' as const,
          total_amount: totalAmount,
          created_at: new Date().toISOString(),
          passengers: passengerDetails.map((p, index) => ({
            id: `p-${index}-${Math.random()}`,
            booking_id: res.booking_id!,
            full_name: p.full_name,
            passport_number: p.passport_number,
            nationality: p.nationality,
            date_of_birth: p.date_of_birth,
            gender: p.gender
          })),
          flight: selectedFlight
        }

        setUserBookings([newBooking, ...userBookings])
        
        // Reset the booking process state
        resetBooking()
        router.push(`/book/confirmation?pnr=${res.pnr}`)
      } else {
        setError(res.error || 'Failed to process seat reservation transaction. Please try again.')
      }
    } catch (err) {
      setError('A secure transaction timeout occurred. Using offline backup vault.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen pt-4 pb-20 px-4 max-w-6xl mx-auto">
      {/* Back Button & Breadcrumbs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <button
          onClick={() => router.push('/book/seats')}
          className="flex items-center gap-2 text-xs text-cyan-400 font-bold uppercase tracking-widest hover:text-cyan-300 transition"
        >
          <ArrowLeft size={14} /> Back to Cabin Seating
        </button>

        {/* Steps Indicators */}
        <div className="flex items-center gap-3 text-xs font-bold text-text-secondary select-none">
          <span className="text-text-secondary">1. Seats Selection</span>
          <ArrowRight size={12} className="text-white/20" />
          <span className="text-cyan-400">2. Passenger Details</span>
          <ArrowRight size={12} className="text-white/20" />
          <span>3. Boarding Pass</span>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Forms */}
        <div className="lg:col-span-8 space-y-6">
          {/* Section 1: Passenger forms */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold font-syne text-white flex items-center gap-2 mb-4">
              <Users size={20} className="text-cyan-400" />
              <span>Traveler Information</span>
            </h2>

            {passengerDetails.map((passenger, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="glass-premium p-6 rounded-2xl border border-white/5 space-y-4"
              >
                <div className="flex justify-between items-center border-b border-white/5 pb-2 mb-2">
                  <h3 className="font-bold text-white text-sm flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-cyan-400/20 text-cyan-300 text-xs flex items-center justify-center font-mono font-bold">
                      {idx + 1}
                    </span>
                    <span>Passenger {idx + 1} Details</span>
                  </h3>
                  <span className="text-xs font-mono font-bold text-purple-300 bg-purple-500/10 px-2 py-1 rounded border border-purple-500/20">
                    Seat Suite: {passenger.seat}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-bold text-text-secondary tracking-wider">Full Name (as in Passport)</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Johnathan Smith"
                      value={passenger.full_name}
                      onChange={e => handlePassengerChange(idx, 'full_name', e.target.value)}
                      className="bg-slate-950/50 border border-white/10 focus:border-cyan-400 outline-none rounded-xl px-4 py-3 text-sm text-white transition"
                    />
                  </div>

                  {/* Passport number */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-bold text-text-secondary tracking-wider">Passport Number</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. L9382012"
                      value={passenger.passport_number}
                      onChange={e => handlePassengerChange(idx, 'passport_number', e.target.value)}
                      className="bg-slate-950/50 border border-white/10 focus:border-cyan-400 outline-none rounded-xl px-4 py-3 text-sm text-white transition"
                    />
                  </div>

                  {/* Nationality */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-bold text-text-secondary tracking-wider">Nationality</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. United Kingdom"
                      value={passenger.nationality}
                      onChange={e => handlePassengerChange(idx, 'nationality', e.target.value)}
                      className="bg-slate-950/50 border border-white/10 focus:border-cyan-400 outline-none rounded-xl px-4 py-3 text-sm text-white transition"
                    />
                  </div>

                  {/* DOB */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] uppercase font-bold text-text-secondary tracking-wider">Date of Birth</label>
                      <input
                        type="date"
                        required
                        value={passenger.date_of_birth}
                        onChange={e => handlePassengerChange(idx, 'date_of_birth', e.target.value)}
                        className="bg-slate-950/50 border border-white/10 focus:border-cyan-400 outline-none rounded-xl px-4 py-3 text-sm text-white transition [color-scheme:dark]"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] uppercase font-bold text-text-secondary tracking-wider">Gender</label>
                      <select
                        value={passenger.gender}
                        onChange={e => handlePassengerChange(idx, 'gender', e.target.value)}
                        className="bg-slate-950/50 border border-white/10 focus:border-cyan-400 outline-none rounded-xl px-4 py-3 text-sm text-white transition"
                      >
                        <option value="Male" className="bg-slate-950">Male</option>
                        <option value="Female" className="bg-slate-950">Female</option>
                        <option value="Other" className="bg-slate-950">Other</option>
                      </select>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Section 2: Secure Payment details */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold font-syne text-white flex items-center gap-2">
              <CreditCard size={20} className="text-cyan-400" />
              <span>Quantum Secure Payment Gateway</span>
            </h2>

            <div className="glass-premium p-6 rounded-2xl border border-white/5 space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-400/5 rounded-full blur-3xl pointer-events-none" />

              <div className="flex items-center gap-3 bg-white/5 px-4 py-3 rounded-xl text-xs text-text-secondary select-none border border-white/5">
                <ShieldCheck size={18} className="text-cyan-400 shrink-0 animate-pulse" />
                <span>Encrypted 256-bit SSL Transaction Vault. Funds held securely in escrow.</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Cardholder Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-bold text-text-secondary tracking-wider">Cardholder Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. JOHNATHAN SMITH"
                    value={cardName}
                    onChange={e => setCardName(e.target.value.toUpperCase())}
                    className="bg-slate-950/50 border border-white/10 focus:border-cyan-400 outline-none rounded-xl px-4 py-3 text-sm text-white transition"
                  />
                </div>

                {/* Card Number */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-bold text-text-secondary tracking-wider">Card Number</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="0000 0000 0000 0000"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      className="w-full bg-slate-950/50 border border-white/10 focus:border-cyan-400 outline-none rounded-xl pl-4 pr-10 py-3 text-sm text-white transition font-mono"
                    />
                    <Lock size={14} className="absolute right-3.5 top-4 text-white/30" />
                  </div>
                </div>

                {/* Card Expiry */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-bold text-text-secondary tracking-wider">Expiry Date (MM/YY)</label>
                  <input
                    type="text"
                    required
                    placeholder="MM/YY"
                    maxLength={5}
                    value={cardExpiry}
                    onChange={handleCardExpiryChange}
                    className="bg-slate-950/50 border border-white/10 focus:border-cyan-400 outline-none rounded-xl px-4 py-3 text-sm text-white transition font-mono"
                  />
                </div>

                {/* Card CVV */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-bold text-text-secondary tracking-wider">CVV / CVV2</label>
                  <input
                    type="password"
                    required
                    maxLength={3}
                    placeholder="***"
                    value={cardCvv}
                    onChange={e => setCardCvv(e.target.value.replace(/\D/g, ''))}
                    className="bg-slate-950/50 border border-white/10 focus:border-cyan-400 outline-none rounded-xl px-4 py-3 text-sm text-white transition font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Checkout Authentication & Booking Summary */}
        <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
          {/* User authentication condition */}
          {!isAuthenticated ? (
            <div className="glass-premium p-6 rounded-2xl border border-amber-500/20 relative">
              <h3 className="text-sm font-bold text-amber-300 font-syne mb-2.5 flex items-center gap-1.5 uppercase select-none">
                <AlertCircle size={16} className="text-amber-400 animate-pulse" />
                <span>Authentication Required</span>
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed mb-4">
                To confirm flights and link visual seating boarding passes directly to your private travel profile, please sign in or register below.
              </p>

              {/* Tabs */}
              <div className="flex border-b border-white/10 mb-4 text-xs font-bold">
                <button
                  onClick={() => setAuthTab('login')}
                  className={`flex-1 pb-2 border-b-2 transition ${
                    authTab === 'login' ? 'border-cyan-400 text-white' : 'border-transparent text-white/40'
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => setAuthTab('signup')}
                  className={`flex-1 pb-2 border-b-2 transition ${
                    authTab === 'signup' ? 'border-cyan-400 text-white' : 'border-transparent text-white/40'
                  }`}
                >
                  Register
                </button>
              </div>

              {authError && (
                <div className="mb-3 text-[10px] text-red-400 bg-red-500/10 border border-red-500/20 p-2 rounded-lg font-semibold">
                  {authError}
                </div>
              )}

              <form onSubmit={handleInlineAuth} className="space-y-3 text-xs">
                {authTab === 'signup' && (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="First Name"
                      value={authFirstName}
                      onChange={e => setAuthFirstName(e.target.value)}
                      className="w-full bg-slate-950/60 border border-white/10 p-2.5 rounded-lg text-white"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Last Name"
                      value={authLastName}
                      onChange={e => setAuthLastName(e.target.value)}
                      className="w-full bg-slate-950/60 border border-white/10 p-2.5 rounded-lg text-white"
                    />
                  </div>
                )}

                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={authEmail}
                  onChange={e => setAuthEmail(e.target.value)}
                  className="w-full bg-slate-950/60 border border-white/10 p-2.5 rounded-lg text-white"
                />
                <input
                  type="password"
                  required
                  placeholder="Security Code (Password)"
                  value={authPassword}
                  onChange={e => setAuthPassword(e.target.value)}
                  className="w-full bg-slate-950/60 border border-white/10 p-2.5 rounded-lg text-white"
                />

                <motion.button
                  type="submit"
                  disabled={authLoading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-2.5 rounded-lg bg-cyan-400 text-black font-black uppercase tracking-widest text-[10px] disabled:opacity-50"
                >
                  {authLoading ? 'Verifying...' : authTab === 'login' ? 'Confirm Credentials' : 'Create & Sync Account'}
                </motion.button>
              </form>
            </div>
          ) : (
            <div className="glass-premium p-6 rounded-2xl border border-green-500/20 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center">
                <Check className="text-green-400" size={16} />
              </div>
              <div>
                <span className="text-[10px] text-green-400 font-bold uppercase tracking-wider">Account Connected</span>
                <p className="text-xs text-white font-mono font-bold truncate max-w-[200px]">{user?.email}</p>
              </div>
            </div>
          )}

          {/* Booking Summary Card */}
          <div className="glass-premium p-6 rounded-2xl border border-white/5">
            <h3 className="text-sm font-bold font-syne text-white mb-4 pb-3 border-b border-white/10 flex items-center gap-2 select-none">
              <Sparkles size={14} className="text-cyan-400" />
              <span>Checkout Breakdown</span>
            </h3>

            {/* Flight detail summary */}
            <div className="space-y-3 mb-5 text-xs">
              <div className="flex justify-between items-center">
                <span className="font-bold text-white text-sm">{selectedFlight.originAirport?.iata || selectedFlight.origin}</span>
                <div className="flex flex-col items-center select-none text-[8px] text-text-secondary">
                  <Plane size={10} className="text-cyan-400 rotate-90" />
                  <span>{selectedFlight.flight_number}</span>
                </div>
                <span className="font-bold text-white text-sm">{selectedFlight.destinationAirport?.iata || selectedFlight.destination}</span>
              </div>
              <div className="text-center text-[10px] text-text-secondary">
                {new Date(selectedFlight.departure_time).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </div>
            </div>

            {/* Price lines */}
            <div className="space-y-2 text-xs text-text-secondary border-t border-white/5 pt-3 mb-4">
              <div className="flex justify-between">
                <span>Base Fare ({passengersCount}x)</span>
                <span>${(baseFare * passengersCount).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Selected Seats Premium</span>
                <span>${seatClassUpgrades.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Galactic Surcharge & Taxes</span>
                <span>${fuelTaxes.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-white font-bold text-sm pt-2.5 border-t border-white/10">
                <span>Final Amount</span>
                <span className="text-lg font-mono text-cyan-400 font-black">
                  ${totalAmount.toLocaleString()}
                </span>
              </div>
            </div>

            {error && (
              <div className="mb-4 text-xs text-rose-300 font-semibold p-2 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-2">
                <AlertCircle size={14} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Main Submit Booking Button */}
            <form onSubmit={handleBookingSubmit}>
              <motion.button
                type="submit"
                disabled={!isAuthenticated || isSubmitting}
                whileHover={isAuthenticated && !isSubmitting ? { scale: 1.03, boxShadow: '0 0 20px rgba(0,240,255,0.25)' } : {}}
                whileTap={isAuthenticated && !isSubmitting ? { scale: 0.97 } : {}}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-600 text-black font-black text-xs uppercase tracking-widest transition disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full"
                    />
                    <span>Securing Reservation...</span>
                  </>
                ) : (
                  <>
                    <Lock size={14} />
                    <span>Confirm & Pay ${totalAmount.toLocaleString()}</span>
                  </>
                )}
              </motion.button>
            </form>

            {!isAuthenticated && (
              <p className="text-[10px] text-center text-amber-400/80 mt-3 font-semibold leading-relaxed">
                Connect account credentials above to authorize this checkout transaction.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
