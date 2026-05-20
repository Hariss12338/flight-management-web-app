"use client"

import { useEffect } from 'react'
import Link from 'next/link'

export default function GlobalError({ error, reset }: { error: Error; reset?: () => void }) {
  useEffect(() => {
    console.error('Unhandled error in App Router:', error)
  }, [error])

  return (
    <html>
      <body className="min-h-screen flex items-center justify-center bg-slate-50">
        <main className="max-w-xl p-8 bg-white rounded shadow">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="mt-4 text-sm text-slate-600">An unexpected error occurred. You can try again or return home.</p>
          <pre className="mt-4 p-3 bg-slate-100 rounded text-sm text-red-600">{error?.message}</pre>
          <div className="mt-6 flex gap-3">
            <button
              className="px-4 py-2 bg-primary text-white rounded"
              onClick={() => reset && reset()}
            >
              Try again
            </button>
            <Link href="/" className="px-4 py-2 border rounded">
              Home
            </Link>
          </div>
        </main>
      </body>
    </html>
  )
}
