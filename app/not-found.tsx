import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="max-w-md p-8 bg-white rounded shadow text-center">
        <h1 className="text-2xl font-bold">Page not found</h1>
        <p className="mt-2 text-sm text-slate-600">We couldn't find the page you were looking for.</p>
        <div className="mt-6">
          <Link href="/" className="px-4 py-2 bg-primary text-white rounded">Return home</Link>
        </div>
      </div>
    </main>
  )
}
