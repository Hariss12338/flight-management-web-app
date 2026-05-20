"use client"

import Link from 'next/link'

export default function Footer(){
  return (
    <footer className="mt-20 py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="glass-strong p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-cyan-400 flex items-center justify-center text-black font-bold">AS</div>
              <div>
                <div className="font-semibold">AeroSuite</div>
                <div className="text-sm text-slate-300">The future of air travel</div>
              </div>
            </div>
          </div>

          <div className="flex-1 flex justify-center md:justify-center">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <Link href="#" className="text-slate-300">About</Link>
              <Link href="#" className="text-slate-300">Careers</Link>
              <Link href="#" className="text-slate-300">Support</Link>
              <Link href="#" className="text-slate-300">Terms</Link>
            </div>
          </div>

          <div className="w-full md:w-80">
            <div className="text-sm text-slate-300">Subscribe to updates</div>
            <div className="mt-3 flex gap-2">
              <input placeholder="Your email" className="flex-1 bg-transparent border border-white/6 p-2 rounded-md" />
              <button className="px-4 py-2 rounded-md bg-gradient-to-r from-cyan-400 to-purple-600 text-black font-semibold">Subscribe</button>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center text-slate-400">© {new Date().getFullYear()} AeroSuite. All rights reserved.</div>
      </div>
    </footer>
  )
}
