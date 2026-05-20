import './globals.css'
import { ReactNode } from 'react'
import ServiceWorkerCleanup from '../components/ServiceWorkerCleanup'
import Header from '../components/layout/Header'
import AnimatedBackground from '../components/AnimatedBackground'
import Footer from '../components/Footer'
import { AuthProvider } from '../context/AuthContext'

export const metadata = {
  title: 'AeroSuite — Flight Management',
  description: 'Premium airline booking and management platform',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ServiceWorkerCleanup />
        <AuthProvider>
          <div className="app-container">
            <AnimatedBackground />
            <Header />

            <main className="pt-24">
              {children}
            </main>

            <Footer />
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}
