import React from 'react'

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950/95 py-6 text-slate-400">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-sm sm:flex-row sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} AI Mock Interviews. All rights reserved.</p>
        <p>Built with React, Vite, Tailwind CSS.</p>
      </div>
    </footer>
  )
}
