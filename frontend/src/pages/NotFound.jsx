import React from 'react'
import Container from '../components/common/Container'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <Container>
      <div className="mx-auto max-w-2xl rounded-[2rem] border border-white/10 bg-slate-950/80 p-8 text-center shadow-2xl shadow-slate-950/20">
        <p className="text-sm uppercase tracking-[0.35em] text-fuchsia-300">Oops</p>
        <h1 className="mt-4 text-4xl font-semibold text-white">Page not found</h1>
        <p className="mt-4 text-slate-400">The page you're looking for doesn't exist. Let's get you back on track.</p>
        <Link to="/" className="mt-6 inline-flex rounded-full bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400">Return home</Link>
      </div>
    </Container>
  )
}