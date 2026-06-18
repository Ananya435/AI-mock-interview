import React from 'react'

export default function Input({ label, error, className = '', ...props }) {
  return (
    <label className="block">
      {label && <span className="text-sm font-medium text-slate-200">{label}</span>}
      <input
        className={`mt-2 block w-full rounded-3xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 shadow-sm shadow-slate-950/10 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 ${className}`}
        {...props}
      />
      {error && <p className="text-pink-400 text-sm mt-2">{error}</p>}
    </label>
  )
}
