import React from 'react'
import { Search, X } from 'lucide-react'

export const topicOptions = ['React', 'Node.js', 'DSA', 'System Design', 'Behavioral']
export const difficultyOptions = ['easy', 'medium', 'hard']
export const typeOptions = ['technical', 'behavioral']
export const companyOptions = ['Google', 'Amazon', 'Microsoft', 'Meta', 'Netflix', 'Startup', 'General']

const filterLabels = {
  topic: 'Topic',
  difficulty: 'Difficulty',
  type: 'Type',
  company: 'Company',
  search: 'Search',
}

export default function QuestionFilters({ filters, onChange, onClear, onRemove }) {
  const activeFilters = Object.entries(filters).filter(([, value]) => String(value || '').trim())

  const handleChange = (event) => {
    onChange({ [event.target.name]: event.target.value, page: 1 })
  }

  return (
    <aside className="space-y-5 rounded-[2rem] border border-white/10 bg-slate-900/80 p-5 shadow-xl shadow-slate-950/20">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Filters</p>
        <h2 className="mt-2 text-xl font-semibold text-white">Find questions</h2>
      </div>

      <label className="block">
        <span className="text-sm font-medium text-slate-300">Search</span>
        <div className="mt-2 flex items-center gap-2 rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3">
          <Search size={16} className="text-slate-500" />
          <input
            name="search"
            value={filters.search}
            onChange={handleChange}
            placeholder="React, graph, leadership..."
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
          />
        </div>
      </label>

      {[
        ['topic', 'Topic', topicOptions],
        ['difficulty', 'Difficulty', difficultyOptions],
        ['type', 'Type', typeOptions],
        ['company', 'Company', companyOptions],
      ].map(([name, label, options]) => (
        <label key={name} className="block">
          <span className="text-sm font-medium text-slate-300">{label}</span>
          <select
            name={name}
            value={filters[name]}
            onChange={handleChange}
            className="mt-2 block w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400"
          >
            <option value="">All {label.toLowerCase()}</option>
            {options.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>
      ))}

      {activeFilters.length > 0 && (
        <div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-white">Active</p>
            <button type="button" onClick={onClear} className="text-xs font-semibold text-cyan-300 hover:text-cyan-200">Clear</button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {activeFilters.map(([key, value]) => (
              <button
                type="button"
                key={key}
                onClick={() => onRemove(key)}
                className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-100"
              >
                {filterLabels[key]}: {value}
                <X size={13} />
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  )
}
