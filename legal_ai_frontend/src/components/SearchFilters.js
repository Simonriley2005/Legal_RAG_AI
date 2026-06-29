import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function SearchFilters({ onFiltersChange, isVisible, onToggle }) {
  const [court, setCourt]       = useState('');
  const [category, setCategory] = useState('');
  const [year, setYear]         = useState('');

  const handleChange = (field, value) => {
    const updated = { court, category, year, [field]: value };
    if (field === 'court')    setCourt(value);
    if (field === 'category') setCategory(value);
    if (field === 'year')     setYear(value);
    onFiltersChange(Object.fromEntries(Object.entries(updated).filter(([, v]) => v !== '')));
  };

  const clearFilters = () => {
    setCourt(''); setCategory(''); setYear('');
    onFiltersChange({});
  };

  const activeCount = [court, category, year].filter(Boolean).length;

  const selectClass = "bg-legal-elevated border border-legal-border text-legal-text text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-legal-gold transition-colors cursor-pointer";

  return (
    <div className="mb-3">
      <button
        onClick={onToggle}
        className="flex items-center gap-2 text-xs text-legal-muted hover:text-legal-text transition-colors mb-2 select-none"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
        </svg>
        <span>Filters</span>
        {activeCount > 0 && (
          <span className="px-1.5 py-0.5 bg-legal-gold text-legal-bg rounded text-xs font-semibold leading-none">
            {activeCount}
          </span>
        )}
        <motion.svg
          animate={{ rotate: isVisible ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3 h-3"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </motion.svg>
      </button>

      <motion.div
        initial={false}
        animate={{ height: isVisible ? 'auto' : 0, opacity: isVisible ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className="overflow-hidden"
      >
        <div className="bg-legal-card border border-legal-border rounded-xl p-3 flex flex-wrap gap-2 items-center">
          <select value={court}    onChange={e => handleChange('court', e.target.value)}    className={selectClass}>
            <option value="">All Courts</option>
            <option value="Supreme Court">Supreme Court</option>
            <option value="High Court">High Court</option>
            <option value="District Court">District Court</option>
            <option value="Sessions Court">Sessions Court</option>
          </select>

          <select value={category} onChange={e => handleChange('category', e.target.value)} className={selectClass}>
            <option value="">All Categories</option>
            <option value="Constitutional">Constitutional</option>
            <option value="Criminal">Criminal</option>
            <option value="Civil">Civil</option>
            <option value="Corporate">Corporate</option>
            <option value="Family">Family Law</option>
            <option value="Property">Property Law</option>
          </select>

          <select value={year}     onChange={e => handleChange('year', e.target.value)}     className={selectClass}>
            <option value="">All Years</option>
            {Array.from({ length: 25 }, (_, i) => 2024 - i).map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>

          {activeCount > 0 && (
            <button onClick={clearFilters} className="text-xs text-legal-error hover:text-legal-error/80 transition-colors px-2 py-1 rounded-lg hover:bg-legal-error/10">
              Clear all
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
