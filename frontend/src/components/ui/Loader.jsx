import React from 'react'

export default function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-8">
      <div className="w-10 h-10 border-4 border-slate-300 rounded-full animate-spin" />
      {label && <span className="mt-2 text-sm text-slate-600">{label}</span>}
    </div>
  )
}
