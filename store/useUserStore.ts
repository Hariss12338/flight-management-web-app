import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Booking } from '@/lib/db/bookings'

interface UserState {
  profile: any | null
  userBookings: Booking[]
  stats: {
    totalFlights: number
    countriesVisited: number
    rewardPoints: number
    milesEarned: number
  }
  
  setProfile: (profile: any) => void
  setUserBookings: (bookings: Booking[]) => void
  setStats: (stats: any) => void
  optimisticCancelBooking: (bookingId: string) => void
  optimisticRescheduleBooking: (bookingId: string, newFlight: any, newPnr: string) => void
  resetUser: () => void
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      profile: null,
      userBookings: [],
      stats: {
        totalFlights: 0,
        countriesVisited: 0,
        rewardPoints: 0,
        milesEarned: 0,
      },

      setProfile: (profile) => set({ profile }),
      setUserBookings: (bookings) => set({ userBookings: bookings }),
      setStats: (stats) => set({ stats }),
      
      optimisticCancelBooking: (bookingId) =>
        set((state) => {
          const updated = state.userBookings.map((b) =>
            b.id === bookingId ? { ...b, status: 'cancelled' as const } : b
          )
          return {
            userBookings: updated,
            stats: {
              ...state.stats,
              totalFlights: Math.max(0, state.stats.totalFlights - 1),
            },
          }
        }),

      optimisticRescheduleBooking: (bookingId, newFlight, newPnr) =>
        set((state) => {
          const updated = state.userBookings.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  flight_id: newFlight.id,
                  flight: newFlight,
                  pnr: newPnr,
                  status: 'confirmed' as const,
                }
              : b
          )
          return { userBookings: updated }
        }),

      resetUser: () =>
        set({
          profile: null,
          userBookings: [],
          stats: {
            totalFlights: 0,
            countriesVisited: 0,
            rewardPoints: 0,
            milesEarned: 0,
          },
        }),
    }),
    {
      name: 'aerosuite-user-store',
      partialize: (state) => ({
        profile: state.profile,
        stats: state.stats,
      }),
    }
  )
)
