"use client"

import { motion } from 'framer-motion'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Plane, MapPin, Award, TrendingUp } from 'lucide-react'

const flightData = [
  { month: 'Jan', flights: 2 },
  { month: 'Feb', flights: 3 },
  { month: 'Mar', flights: 5 },
  { month: 'Apr', flights: 7 },
  { month: 'May', flights: 6 },
  { month: 'Jun', flights: 9 },
]

const rewardsData = [
  { name: 'Business', value: 45 },
  { name: 'First', value: 35 },
  { name: 'Premium', value: 20 },
]

const COLORS = ['#00f0ff', '#8b5cf6', '#ff6ec7']

export default function Dashboard() {
  const stats = [
    { icon: Plane, label: 'Total Flights', value: '37', color: 'from-cyan-500 to-blue-500' },
    { icon: MapPin, label: 'Countries Visited', value: '24', color: 'from-purple-500 to-pink-500' },
    { icon: Award, label: 'Reward Points', value: '125K', color: 'from-orange-500 to-red-500' },
    { icon: TrendingUp, label: 'Miles Earned', value: '342K', color: 'from-green-500 to-teal-500' },
  ]

  return (
    <section className="container-premium section-padding-lg bg-gradient-to-b from-transparent to-slate-950/50">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-12">
        <h2 className="heading-section text-center mb-4">Your Travel Dashboard</h2>
        <p className="text-center text-text-secondary max-w-2xl mx-auto">
          Track your travels, rewards, and premium status
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className={`glass-premium p-6 rounded-xl bg-gradient-to-br ${stat.color} opacity-20`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary mb-2">{stat.label}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <Icon size={32} className="text-white/40" />
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Flight Trends */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }} className="glass-premium p-6 rounded-2xl">
          <h3 className="text-lg font-semibold mb-4">Flight Activity</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={flightData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis stroke="rgba(255,255,255,0.3)" />
              <YAxis stroke="rgba(255,255,255,0.3)" />
              <Tooltip contentStyle={{ backgroundColor: 'rgba(10,14,26,0.8)', border: '1px solid rgba(0,240,255,0.3)' }} />
              <Line type="monotone" dataKey="flights" stroke="#00f0ff" strokeWidth={3} dot={{ fill: '#8b5cf6', r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Rewards Distribution */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }} className="glass-premium p-6 rounded-2xl">
          <h3 className="text-lg font-semibold mb-4">Seat Class Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={rewardsData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                {rewardsData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: 'rgba(10,14,26,0.8)', border: '1px solid rgba(0,240,255,0.3)' }} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Upcoming Flights */}
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.5 }} className="glass-premium p-6 rounded-2xl">
        <h3 className="text-lg font-semibold mb-4">Upcoming Flights</h3>
        <div className="space-y-4">
          {[
            { from: 'DXB', to: 'LHR', date: 'Jun 15', airline: 'Emirates' },
            { from: 'LHR', to: 'CDG', date: 'Jun 22', airline: 'Air France' },
            { from: 'CDG', to: 'NRT', date: 'Jul 5', airline: 'JAL' },
          ].map((flight, i) => (
            <motion.div key={i} whileHover={{ x: 8 }} className="flex items-center justify-between p-4 border border-white/10 rounded-lg hover:border-cyan-400/50 transition">
              <div className="flex items-center gap-4">
                <div className="text-2xl">✈️</div>
                <div>
                  <p className="font-semibold">
                    {flight.from} → {flight.to}
                  </p>
                  <p className="text-sm text-text-secondary">{flight.airline}</p>
                </div>
              </div>
              <p className="text-cyan-400 font-semibold">{flight.date}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}
