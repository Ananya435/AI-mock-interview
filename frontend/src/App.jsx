import React from 'react'
import { motion } from 'framer-motion'
import AppRoutes from './routes/AppRoutes'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import { Toaster } from 'react-hot-toast'

export default function App() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-r from-cyan-500/20 via-sky-500/15 to-fuchsia-500/20 blur-3xl" />
      <div className="relative flex min-h-screen flex-col">
        <Navbar />

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6 lg:px-8">
          <motion.div key="page" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <AppRoutes />
          </motion.div>
        </main>

        <Footer />
        <Toaster position="top-right" />
      </div>
    </div>
  )
}
