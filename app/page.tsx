"use client"

import Hero from '../components/Hero'
import SearchFlight from '../components/SearchFlight'
import FeatureCards from '../components/FeatureCards'
import GlowingWorldMap from '../components/GlowingWorldMap'
import DestinationShowcase from '../components/DestinationShowcase'
import LuxuryTestimonials from '../components/LuxuryTestimonials'
import Dashboard from '../components/Dashboard'
import BookingFlow from '../components/BookingFlow'

export default function Home() {
  return (
    <div className="space-y-0 overflow-hidden">
      <Hero />
      
      <section className="container-premium py-8">
        <SearchFlight />
      </section>

      <section className="py-12 bg-gradient-to-b from-slate-950/0 to-slate-950/50">
        <FeatureCards />
      </section>

      <section className="container-premium py-16">
        <GlowingWorldMap />
      </section>

      <DestinationShowcase />

      <section className="py-12 bg-gradient-to-b from-slate-950/50 to-slate-950/0">
        <LuxuryTestimonials />
      </section>

      <BookingFlow />

      <Dashboard />
    </div>
  )
}
