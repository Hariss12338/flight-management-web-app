"use client"

import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Search } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'

export interface Airport {
  id: string
  iata: string
  name: string
  city: string
  country: string
}

// Offline fallback airports
const FALLBACK_AIRPORTS: Airport[] = [
  { id: '22222222-2222-2222-2222-222222222222', iata: 'DXB', name: 'Dubai International Airport', city: 'Dubai', country: 'United Arab Emirates' },
  { id: '33333333-3333-3333-3333-333333333333', iata: 'LHR', name: 'Heathrow Airport', city: 'London', country: 'United Kingdom' },
  { id: '44444444-4444-4444-4444-444444444444', iata: 'SIN', name: 'Changi Airport', city: 'Singapore', country: 'Singapore' },
  { id: '55555555-5555-5555-5555-555555555555', iata: 'JFK', name: 'John F. Kennedy International Airport', city: 'New York', country: 'United States' }
]

interface AirportAutocompleteProps {
  label: string
  placeholder: string
  value: string // iata code
  onChange: (iata: string, city: string) => void
  excludeIata?: string
}

export default function AirportAutocomplete({
  label,
  placeholder,
  value,
  onChange,
  excludeIata
}: AirportAutocompleteProps) {
  const [airports, setAirports] = useState<Airport[]>(FALLBACK_AIRPORTS)
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  
  const containerRef = useRef<HTMLDivElement>(null)

  // Fetch airports on load
  useEffect(() => {
    async function loadAirports() {
      try {
        const { data, error } = await supabase
          .from('airports')
          .select('id, iata, name, city, country')
          
        if (error) throw error
        if (data && data.length > 0) {
          setAirports(data)
        }
      } catch (err) {
        console.warn('Unable to load airports from database, using offline fallbacks:', err)
        setAirports(FALLBACK_AIRPORTS)
      }
    }
    loadAirports()
  }, [])

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Find matching airport names/cities for the current input
  const filtered = airports.filter(airport => {
    if (excludeIata && airport.iata === excludeIata) return false
    const term = query.toLowerCase()
    return (
      airport.iata.toLowerCase().includes(term) ||
      airport.city.toLowerCase().includes(term) ||
      airport.country.toLowerCase().includes(term) ||
      airport.name.toLowerCase().includes(term)
    )
  })

  // Get display text
  const selectedAirport = airports.find(a => a.iata === value)
  const displayText = selectedAirport 
    ? `${selectedAirport.city} (${selectedAirport.iata})` 
    : ''

  const handleSelect = (airport: Airport) => {
    onChange(airport.iata, airport.city)
    setQuery('')
    setIsOpen(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true)
      }
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex(prev => (prev + 1) % Math.max(1, filtered.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex(prev => (prev - 1 + filtered.length) % Math.max(1, filtered.length))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (filtered[highlightedIndex]) {
        handleSelect(filtered[highlightedIndex])
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false)
    }
  }

  return (
    <div ref={containerRef} className="relative w-full" onKeyDown={handleKeyDown}>
      <label className="block text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-2">
        {label}
      </label>
      
      <div className="relative">
        <MapPin className="absolute left-3.5 top-3.5 text-cyan-400/60" size={18} />
        <input
          type="text"
          placeholder={placeholder}
          value={isOpen ? query : displayText}
          onChange={(e) => {
            setQuery(e.target.value)
            if (!isOpen) setIsOpen(true)
            setHighlightedIndex(0)
          }}
          onFocus={() => {
            setIsOpen(true)
            setQuery('')
          }}
          className="w-full bg-slate-900/60 hover:bg-slate-900/80 border border-white/10 hover:border-cyan-500/30 pl-11 pr-4 py-3 rounded-xl outline-none text-white focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 transition backdrop-blur-md"
        />
        {isOpen && (
          <Search className="absolute right-3.5 top-3.5 text-white/20" size={16} />
        )}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="absolute z-50 w-full mt-2 glass-premium rounded-xl overflow-hidden shadow-2xl border border-white/10 max-h-60 overflow-y-auto"
          >
            {filtered.length === 0 ? (
              <div className="p-4 text-sm text-text-secondary text-center">
                No destinations matching "{query}"
              </div>
            ) : (
              filtered.map((airport, idx) => {
                const isHighlighted = idx === highlightedIndex
                const isSelected = airport.iata === value
                return (
                  <button
                    key={airport.id}
                    type="button"
                    onClick={() => handleSelect(airport)}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    className={`w-full flex items-center justify-between px-4 py-3 text-left transition ${
                      isSelected 
                        ? 'bg-cyan-500/20 text-white border-l-4 border-cyan-400' 
                        : isHighlighted 
                          ? 'bg-white/5 text-white' 
                          : 'text-slate-300'
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-sm">{airport.city}</p>
                      <p className="text-xs text-text-secondary">{airport.name}</p>
                    </div>
                    <span className="font-mono text-xs bg-white/10 px-2.5 py-1 rounded text-cyan-300 font-bold uppercase">
                      {airport.iata}
                    </span>
                  </button>
                )
              })
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
