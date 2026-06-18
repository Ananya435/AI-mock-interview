import React from 'react'

export default function ErrorMessage({ children }) {
  if (!children) return null
  return <div className="text-red-600 bg-red-50 border border-red-100 p-3 rounded">{children}</div>
}
