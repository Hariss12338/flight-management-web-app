"use client"

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'
import { fetchUserProfile, fetchAllUsers, updateUserRole, deleteUserProfile } from '@/lib/db/users'
import { fetchAllFlightsAdmin, createFlight, updateFlight, deleteFlight, Flight } from '@/lib/db/flights'
import { fetchAllBookings, updateBookingStatus, Booking } from '@/lib/db/bookings'
import { fetchAirports, Airport } from '@/lib/db/airports'
import { fetchAirlines, Airline } from '@/lib/db/airlines'
import { LogOut, Plus, Edit3, Trash2, Users, Layers, Database, Loader2, ChevronRight } from 'lucide-react'

const emptyFlightForm = {
  flight_number: '',
  airline_id: '',
  origin: '',
  destination: '',
  departure_time: '',
  arrival_time: '',
  duration: 0,
  capacity: 150,
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading: authLoading, signOut } = useAuth()
  const [profile, setProfile] = useState<any>(null)
  const [users, setUsers] = useState<any[]>([])
  const [flights, setFlights] = useState<Flight[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [airports, setAirports] = useState<Airport[]>([])
  const [airlines, setAirlines] = useState<Airline[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [flightForm, setFlightForm] = useState(emptyFlightForm)
  const [editingFlightId, setEditingFlightId] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [activeSection, setActiveSection] = useState<'flights' | 'bookings' | 'users'>('flights')

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/admin/login')
      return
    }

    if (user) {
      loadAdminProfile()
    }
  }, [user, authLoading, isAuthenticated])

  const loadAdminProfile = async () => {
    setLoading(true)
    const profileData = await fetchUserProfile(user!.id)

    if (!profileData || profileData.role !== 'admin') {
      router.push('/admin/login')
      return
    }

    setProfile(profileData)
    await Promise.all([loadFlights(), loadBookings(), loadUsers(), loadAirlines(), loadAirports()])
    setLoading(false)
  }

  const loadFlights = async () => {
    const data = await fetchAllFlightsAdmin()
    setFlights(data)
  }

  const loadBookings = async () => {
    const data = await fetchAllBookings()
    setBookings(data)
  }

  const loadUsers = async () => {
    const data = await fetchAllUsers()
    setUsers(data)
  }

  const loadAirports = async () => {
    const data = await fetchAirports()
    setAirports(data)
  }

  const loadAirlines = async () => {
    const data = await fetchAirlines()
    setAirlines(data)
  }

  const handleSignOut = async () => {
    await signOut()
    router.push('/admin/login')
  }

  const resetForm = () => {
    setEditingFlightId(null)
    setFlightForm(emptyFlightForm)
  }

  const handleFlightSave = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setIsSaving(true)

    const payload = {
      flight_number: flightForm.flight_number,
      airline_id: flightForm.airline_id,
      origin: flightForm.origin,
      destination: flightForm.destination,
      departure_time: new Date(flightForm.departure_time).toISOString(),
      arrival_time: new Date(flightForm.arrival_time).toISOString(),
      duration: Number(flightForm.duration),
      capacity: Number(flightForm.capacity),
    }

    let success = false

    if (editingFlightId) {
      const updated = await updateFlight(editingFlightId, payload)
      if (updated) success = true
    } else {
      const created = await createFlight(payload as any)
      success = Boolean(created)
    }

    if (!success) {
      setError('Unable to save flight. Please check input values.')
      setIsSaving(false)
      return
    }

    await loadFlights()
    resetForm()
    setIsSaving(false)
  }

  const handleEditFlight = (flight: Flight) => {
    setEditingFlightId(flight.id)
    setFlightForm({
      flight_number: flight.flight_number,
      airline_id: flight.airline_id,
      origin: flight.origin,
      destination: flight.destination,
      departure_time: new Date(flight.departure_time).toISOString().slice(0, 16),
      arrival_time: new Date(flight.arrival_time).toISOString().slice(0, 16),
      duration: flight.duration || 0,
      capacity: flight.capacity,
    })
    setActiveSection('flights')
  }

  const handleDeleteFlight = async (flightId: string) => {
    if (!confirm('Delete this flight permanently?')) {
      return
    }

    const deleted = await deleteFlight(flightId)
    if (!deleted) {
      setError('Failed to delete flight.')
      return
    }
    await loadFlights()
  }

  const handleStatusChange = async (bookingId: string, status: string) => {
    await updateBookingStatus(bookingId, status)
    await loadBookings()
  }

  const handleRoleChange = async (userId: string, role: string) => {
    await updateUserRole(userId, role)
    await loadUsers()
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Remove this user profile from the system?')) return
    const deleted = await deleteUserProfile(userId)
    if (!deleted) {
      setError('Unable to delete user profile.')
      return
    }
    await loadUsers()
  }

  const stats = useMemo(() => ({
    flights: flights.length,
    users: users.length,
    bookings: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    cancelled: bookings.filter(b => b.status === 'cancelled').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
  }), [flights, users, bookings])

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
        <div className="flex flex-col items-center gap-4 text-slate-200">
          <Loader2 className="animate-spin" size={40} />
          <p>Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20 pt-28 px-4">
      <div className="mx-auto max-w-7xl">
        <div className="glass-premium p-8 rounded-3xl border border-white/10 shadow-2xl mb-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Admin Console</p>
              <h1 className="text-4xl font-bold mt-2">AeroSuite Management</h1>
              <p className="mt-3 text-text-secondary max-w-2xl">Manage flights, bookings, and user access in one secure control center.</p>
            </div>
            <div className="flex flex-wrap gap-3 items-center">
              <div className="rounded-3xl bg-white/5 px-4 py-3 border border-white/10">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Signed in as</p>
                <p className="font-semibold mt-1">{profile?.email}</p>
              </div>
              <button
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 rounded-3xl bg-rose-500/10 px-4 py-3 border border-rose-500/20 text-rose-300 hover:bg-rose-500/15 transition"
              >
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10">
            <StatCard icon={<Layers size={20} />} label="Flights" value={stats.flights} />
            <StatCard icon={<Users size={20} />} label="Users" value={stats.users} />
            <StatCard icon={<Database size={20} />} label="Bookings" value={stats.bookings} />
          </div>
        </div>

        {error && (
          <div className="glass-premium p-4 rounded-3xl border border-rose-500/20 bg-rose-500/10 text-rose-100 mb-6">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-6 lg:flex-row">
          <aside className="lg:w-72 glass-premium p-6 rounded-3xl border border-white/10 shrink-0">
            <div className="space-y-3">
              <h2 className="text-xl font-semibold">Admin Sections</h2>
              <p className="text-text-secondary">Quickly jump to core management areas.</p>
            </div>

            <div className="mt-6 space-y-3">
              <ActionButton active={activeSection === 'flights'} onClick={() => setActiveSection('flights')} label="Flight Management" />
              <ActionButton active={activeSection === 'bookings'} onClick={() => setActiveSection('bookings')} label="Bookings Control" />
              <ActionButton active={activeSection === 'users'} onClick={() => setActiveSection('users')} label="User Management" />
            </div>

            <div className="mt-8 rounded-3xl bg-slate-900/70 p-4 border border-white/10">
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-400">Admin tip</p>
              <p className="mt-3 text-text-secondary text-sm">Use the flight editor to update schedules, and keep booking statuses current from the bookings table.</p>
            </div>
          </aside>

          <main className="flex-1 space-y-6">
            {activeSection === 'flights' && (
              <section className="glass-premium p-6 rounded-3xl border border-white/10">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold">Add / Edit Flights</h2>
                    <p className="text-text-secondary mt-1">Create schedules, allocate aircraft, and update flight details in real time.</p>
                  </div>
                  <button
                    onClick={resetForm}
                    className="inline-flex items-center gap-2 rounded-2xl bg-cyan-400/10 px-4 py-3 text-cyan-300 hover:bg-cyan-400/15 transition"
                  >
                    <Plus size={16} /> New Flight
                  </button>
                </div>

                <form onSubmit={handleFlightSave} className="mt-6 grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6">
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <label className="block">
                        <span className="text-sm text-slate-300">Flight Number</span>
                        <input
                          value={flightForm.flight_number}
                          onChange={(e) => setFlightForm((prev) => ({ ...prev, flight_number: e.target.value }))}
                          placeholder="SK101"
                          required
                          className="mt-2 w-full rounded-2xl bg-slate-900/80 border border-white/10 px-4 py-3 text-white outline-none"
                        />
                      </label>
                      <label className="block">
                        <span className="text-sm text-slate-300">Airline</span>
                        <select
                          value={flightForm.airline_id}
                          onChange={(e) => setFlightForm((prev) => ({ ...prev, airline_id: e.target.value }))}
                          required
                          className="mt-2 w-full rounded-2xl bg-slate-900/80 border border-white/10 px-4 py-3 text-white outline-none"
                        >
                          <option value="">Select Airline</option>
                          {airlines.map((airline) => (
                            <option key={airline.id} value={airline.id}>{airline.name}</option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <label className="block">
                        <span className="text-sm text-slate-300">Origin Airport</span>
                        <select
                          value={flightForm.origin}
                          onChange={(e) => setFlightForm((prev) => ({ ...prev, origin: e.target.value }))}
                          required
                          className="mt-2 w-full rounded-2xl bg-slate-900/80 border border-white/10 px-4 py-3 text-white outline-none"
                        >
                          <option value="">Select Origin</option>
                          {airports.map((airport) => (
                            <option key={airport.id} value={airport.id}>{airport.iata} — {airport.city || airport.name}</option>
                          ))}
                        </select>
                      </label>
                      <label className="block">
                        <span className="text-sm text-slate-300">Destination Airport</span>
                        <select
                          value={flightForm.destination}
                          onChange={(e) => setFlightForm((prev) => ({ ...prev, destination: e.target.value }))}
                          required
                          className="mt-2 w-full rounded-2xl bg-slate-900/80 border border-white/10 px-4 py-3 text-white outline-none"
                        >
                          <option value="">Select Destination</option>
                          {airports.map((airport) => (
                            <option key={airport.id} value={airport.id}>{airport.iata} — {airport.city || airport.name}</option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <label className="block">
                        <span className="text-sm text-slate-300">Departure</span>
                        <input
                          type="datetime-local"
                          value={flightForm.departure_time}
                          onChange={(e) => setFlightForm((prev) => ({ ...prev, departure_time: e.target.value }))}
                          required
                          className="mt-2 w-full rounded-2xl bg-slate-900/80 border border-white/10 px-4 py-3 text-white outline-none"
                        />
                      </label>
                      <label className="block">
                        <span className="text-sm text-slate-300">Arrival</span>
                        <input
                          type="datetime-local"
                          value={flightForm.arrival_time}
                          onChange={(e) => setFlightForm((prev) => ({ ...prev, arrival_time: e.target.value }))}
                          required
                          className="mt-2 w-full rounded-2xl bg-slate-900/80 border border-white/10 px-4 py-3 text-white outline-none"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <label className="block">
                        <span className="text-sm text-slate-300">Duration (min)</span>
                        <input
                          type="number"
                          value={flightForm.duration}
                          onChange={(e) => setFlightForm((prev) => ({ ...prev, duration: Number(e.target.value) }))}
                          min={0}
                          required
                          className="mt-2 w-full rounded-2xl bg-slate-900/80 border border-white/10 px-4 py-3 text-white outline-none"
                        />
                      </label>
                      <label className="block md:col-span-2">
                        <span className="text-sm text-slate-300">Capacity</span>
                        <input
                          type="number"
                          value={flightForm.capacity}
                          onChange={(e) => setFlightForm((prev) => ({ ...prev, capacity: Number(e.target.value) }))}
                          min={1}
                          required
                          className="mt-2 w-full rounded-2xl bg-slate-900/80 border border-white/10 px-4 py-3 text-white outline-none"
                        />
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={isSaving}
                      className="mt-4 inline-flex items-center gap-2 rounded-3xl bg-cyan-400 px-6 py-3 font-semibold text-black hover:opacity-90 transition disabled:opacity-50"
                    >
                      <Plus size={16} /> {editingFlightId ? 'Update Flight' : 'Create Flight'}
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-3xl bg-slate-900/80 p-5 border border-white/10">
                      <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Flight editor</p>
                      <p className="mt-3 text-text-secondary text-sm">Select an existing flight to edit or create a new schedule from scratch.</p>
                    </div>
                    <div className="rounded-3xl bg-slate-900/80 p-5 border border-white/10">
                      <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Quick stats</p>
                      <div className="mt-4 grid grid-cols-2 gap-4">
                        <MiniStat label="Airports" value={airports.length} />
                        <MiniStat label="Airlines" value={airlines.length} />
                      </div>
                    </div>
                  </div>
                </form>

                <div className="mt-8 overflow-x-auto rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                  <h3 className="text-xl font-semibold mb-4">Live Flight Catalog</h3>
                  <div className="min-w-[900px] space-y-3">
                    {flights.length === 0 ? (
                      <p className="text-text-secondary">No flights available yet. Add the first schedule above.</p>
                    ) : (
                      flights.map((flight) => (
                        <div key={flight.id} className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-slate-900/70 p-4 md:flex-row md:items-center md:justify-between">
                          <div className="space-y-1">
                            <p className="font-semibold text-white">{flight.flight_number} — {flight.airline?.name || 'Unknown Airline'}</p>
                            <p className="text-sm text-text-secondary">{flight.originAirport?.iata} → {flight.destinationAirport?.iata} • {new Date(flight.departure_time).toLocaleString()} to {new Date(flight.arrival_time).toLocaleString()}</p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              onClick={() => handleEditFlight(flight)}
                              className="inline-flex items-center gap-2 rounded-2xl border border-cyan-500/20 bg-cyan-400/10 px-4 py-2 text-cyan-300"
                            >
                              <Edit3 size={16} /> Edit
                            </button>
                            <button
                              onClick={() => handleDeleteFlight(flight.id)}
                              className="inline-flex items-center gap-2 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-2 text-rose-300"
                            >
                              <Trash2 size={16} /> Delete
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </section>
            )}

            {activeSection === 'bookings' && (
              <section className="glass-premium p-6 rounded-3xl border border-white/10">
                <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold">Booking Control</h2>
                    <p className="text-text-secondary mt-1">Review customer bookings and update status instantly.</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm">
                    <p className="font-semibold text-white">Pending</p>
                    <p className="text-text-secondary">{stats.pending} bookings need review</p>
                  </div>
                </div>

                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[900px] border-separate border-spacing-y-3 text-left">
                    <thead>
                      <tr className="text-sm uppercase tracking-[0.2em] text-slate-400">
                        <th className="pb-3">PNR</th>
                        <th className="pb-3">Customer</th>
                        <th className="pb-3">Flight</th>
                        <th className="pb-3">Amount</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((booking) => (
                        <tr key={booking.id} className="bg-slate-900/80 rounded-3xl">
                          <td className="py-4 px-3 font-semibold">{booking.pnr}</td>
                          <td className="py-4 px-3 text-text-secondary">{booking.user?.email || 'Unknown'}</td>
                          <td className="py-4 px-3 text-text-secondary">{booking.flight?.flight_number || 'N/A'}</td>
                          <td className="py-4 px-3 text-text-secondary">${booking.total_amount?.toLocaleString() || 0}</td>
                          <td className="py-4 px-3">
                            <select
                              defaultValue={booking.status}
                              onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                              className="rounded-2xl bg-slate-950/90 border border-white/10 px-3 py-2 text-white outline-none"
                            >
                              <option value="confirmed">Confirmed</option>
                              <option value="pending">Pending</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="py-4 px-3">
                            <button
                              onClick={() => handleStatusChange(booking.id, 'confirmed')}
                              className="rounded-2xl bg-cyan-400/10 px-4 py-2 text-cyan-300"
                            >
                              Approve
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {activeSection === 'users' && (
              <section className="glass-premium p-6 rounded-3xl border border-white/10">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold">User Management</h2>
                    <p className="text-text-secondary mt-1">Track registered users and manage administrative roles.</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm">
                    <p className="font-semibold text-white">Admin</p>
                    <p className="text-text-secondary">Only admin profiles can access this page.</p>
                  </div>
                </div>

                <div className="mt-6 overflow-x-auto rounded-3xl border border-white/10 bg-slate-950/60">
                  <table className="w-full min-w-[900px] text-left">
                    <thead className="text-sm uppercase tracking-[0.2em] text-slate-400 border-b border-white/10">
                      <tr>
                        <th className="px-4 py-4">Email</th>
                        <th className="px-4 py-4">Name</th>
                        <th className="px-4 py-4">Role</th>
                        <th className="px-4 py-4">Joined</th>
                        <th className="px-4 py-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user.id} className="border-b border-white/10 hover:bg-slate-900/70 transition">
                          <td className="px-4 py-4 font-semibold">{user.email}</td>
                          <td className="px-4 py-4 text-text-secondary">{user.first_name || '—'} {user.last_name || ''}</td>
                          <td className="px-4 py-4">
                            <select
                              value={user.role || 'customer'}
                              onChange={(e) => handleRoleChange(user.id, e.target.value)}
                              className="rounded-2xl bg-slate-950/90 border border-white/10 px-3 py-2 text-white outline-none"
                            >
                              <option value="customer">Customer</option>
                              <option value="admin">Admin</option>
                              <option value="operator">Operator</option>
                            </select>
                          </td>
                          <td className="px-4 py-4 text-text-secondary">{new Date(user.created_at).toLocaleDateString()}</td>
                          <td className="px-4 py-4">
                            <button
                              onClick={() => handleDeleteUser(user.id)}
                              className="rounded-2xl bg-rose-500/10 px-4 py-2 text-rose-300"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-3xl bg-slate-900/80 p-6 border border-white/10">
      <div className="flex items-center gap-3 text-cyan-300">{icon}<span className="text-sm uppercase tracking-[0.3em]">{label}</span></div>
      <p className="mt-4 text-4xl font-bold">{value}</p>
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-3xl bg-slate-950/80 p-4 border border-white/10 text-center">
      <p className="text-sm text-slate-400 uppercase tracking-[0.3em]">{label}</p>
      <p className="mt-3 text-2xl font-semibold">{value}</p>
    </div>
  )
}

function ActionButton({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full rounded-3xl px-4 py-4 text-left transition ${active ? 'bg-cyan-400/10 border border-cyan-400/20 text-white' : 'bg-slate-900/80 border border-white/10 text-slate-300 hover:bg-slate-900/95'}`}
    >
      {label}
      <span className="float-right mt-1 text-slate-400"><ChevronRight size={18} /></span>
    </button>
  )
}
