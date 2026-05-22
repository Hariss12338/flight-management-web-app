import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Flight } from '@/lib/db/flights'

export interface SearchQuery {
  origin: string
  destination: string
  departureDate: string
  passengers: number
  seatClass: 'Economy' | 'Business' | 'First'
}

interface FlightState {
  searchQuery: SearchQuery | null
  selectedFlight: Flight | null
  selectedSeats: string[]
  bookingProgress: 'search' | 'results' | 'seats' | 'passengers' | 'confirmation'
  searchResults: Flight[]
  isLoading: boolean
  
  setSearchQuery: (query: SearchQuery | null) => void
  selectFlight: (flight: Flight | null) => void
  setSelectedSeats: (seats: string[] | ((prev: string[]) => string[])) => void
  setBookingProgress: (progress: 'search' | 'results' | 'seats' | 'passengers' | 'confirmation') => void
  setSearchResults: (results: Flight[]) => void
  setIsLoading: (isLoading: boolean) => void
  resetBooking: () => void
}

export const useFlightStore = create<FlightState>()(
  persist(
    (set) => ({
      searchQuery: null,
      selectedFlight: null,
      selectedSeats: [],
      bookingProgress: 'search',
      searchResults: [],
      isLoading: false,

      setSearchQuery: (query) => set({ searchQuery: query }),
      selectFlight: (flight) => set({ selectedFlight: flight, selectedSeats: [] }),
      setSelectedSeats: (seats) =>
        set((state) => ({
          selectedSeats: typeof seats === 'function' ? seats(state.selectedSeats) : seats,
        })),
      setBookingProgress: (progress) => set({ bookingProgress: progress }),
      setSearchResults: (results) => set({ searchResults: results }),
      setIsLoading: (isLoading) => set({ isLoading }),
      resetBooking: () =>
        set({
          selectedFlight: null,
          selectedSeats: [],
          bookingProgress: 'search',
        }),
    }),
    {
      name: 'aerosuite-flight-store',
      partialize: (state) => ({
        searchQuery: state.searchQuery,
        selectedFlight: state.selectedFlight,
        selectedSeats: state.selectedSeats,
        bookingProgress: state.bookingProgress,
      }),
    }
  )
)
