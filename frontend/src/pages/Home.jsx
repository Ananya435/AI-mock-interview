import React from 'react'
import { Link } from 'react-router-dom'
import Container from '../components/common/Container'
import ROUTES from '../constants/routes'

export default function Home() {
  const featureCards = [
    { label: 'Technical feedback', to: ROUTES.COMPLETED_SESSIONS },
    { label: 'Live scoring' },
    { label: 'Progress insights', to: ROUTES.COMPLETED_SESSIONS },
  ]

  return (
    <Container>
      <section className="rounded-[2rem] border border-white/10 bg-white/10 p-8 shadow-2xl shadow-slate-950/20 backdrop-blur-xl">
        <div className="max-w-3xl space-y-6">
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">Welcome to your practice lab</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">AI Mock Interviews for modern developers</h1>
          <p className="text-slate-300 sm:text-lg">Sharpen your interview skills with guided practice questions, instant feedback, and performance tracking powered by AI.</p>
          <div className="grid gap-4 sm:grid-cols-3">
            {featureCards.map((item) => (
              item.to ? (
                <Link
                  key={item.label}
                  to={item.to}
                  className="rounded-3xl border border-white/10 bg-slate-950/70 p-4 shadow-sm shadow-cyan-500/10 transition hover:border-cyan-400 hover:bg-slate-900/80 hover:text-white"
                >
                  <p className="text-sm uppercase tracking-[0.3em] text-cyan-200">{item.label}</p>
                </Link>
              ) : (
                <div key={item.label} className="rounded-3xl border border-white/10 bg-slate-950/70 p-4 shadow-sm shadow-cyan-500/10">
                  <p className="text-sm uppercase tracking-[0.3em] text-cyan-200">{item.label}</p>
                </div>
              )
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link to={ROUTES.SESSIONS} className="inline-flex items-center justify-center rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400">
              Go to sessions
            </Link>
            <Link to={ROUTES.REGISTER} className="inline-flex items-center justify-center rounded-full border border-white/10 bg-slate-950/90 px-6 py-3 text-sm font-semibold text-white transition hover:border-cyan-300 hover:text-cyan-300">
              Register now
            </Link>
          </div>
          <p className="text-sm text-slate-400">If you are not logged in, the sessions page will ask you to sign in first.</p>
        </div>
      </section>
    </Container>
  )
}
