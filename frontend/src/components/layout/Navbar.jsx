import React from 'react'
import { NavLink } from 'react-router-dom'
import ROUTES from '../../constants/routes'
import useAuth from '../../hooks/useAuth'

export default function Navbar() {
  const { user, logout } = useAuth() || {}

  return (
    <header className="z-10 border-b border-slate-800 bg-slate-950/95 backdrop-blur-xl shadow-lg shadow-slate-950/20">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <NavLink to={ROUTES.HOME} className="text-lg font-semibold tracking-tight text-transparent bg-gradient-to-r from-cyan-300 to-fuchsia-400 bg-clip-text">AI Mock Interviews</NavLink>

        <nav className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-200">
          <NavLink to={ROUTES.HOME} className={({ isActive }) => isActive ? 'rounded-full bg-slate-800 px-3 py-2 text-slate-100 shadow-sm shadow-cyan-500/10' : 'px-3 py-2 hover:text-white'}>Home</NavLink>
          {user ? (
            <>
              <NavLink to={ROUTES.DASHBOARD} className={({ isActive }) => isActive ? 'rounded-full bg-slate-800 px-3 py-2 text-slate-100 shadow-sm shadow-sky-500/10' : 'px-3 py-2 hover:text-white'}>Dashboard</NavLink>
              <NavLink to={ROUTES.SESSIONS} className={({ isActive }) => isActive ? 'rounded-full bg-slate-800 px-3 py-2 text-slate-100 shadow-sm shadow-fuchsia-500/10' : 'px-3 py-2 hover:text-white'}>Sessions</NavLink>
              <button onClick={logout} className="rounded-full bg-fuchsia-500 px-3 py-2 text-sm text-white transition hover:bg-fuchsia-400">Logout</button>
            </>
          ) : (
            <>
              <NavLink to={ROUTES.LOGIN} className={({ isActive }) => isActive ? 'rounded-full bg-slate-800 px-3 py-2 text-slate-100 shadow-sm shadow-cyan-500/10' : 'px-3 py-2 hover:text-white'}>Login</NavLink>
              <NavLink to={ROUTES.REGISTER} className={({ isActive }) => isActive ? 'rounded-full bg-slate-800 px-3 py-2 text-slate-100 shadow-sm shadow-fuchsia-500/10' : 'px-3 py-2 hover:text-white'}>Register</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
