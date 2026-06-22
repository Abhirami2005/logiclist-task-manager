/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Search, SlidersHorizontal, ArrowUpDown, X, Tag } from 'lucide-react';
import { FilterStatus, Priority } from '../types';

interface FilterControlsProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  statusFilter: FilterStatus;
  setStatusFilter: (filter: FilterStatus) => void;
  priorityFilter: 'all' | Priority;
  setPriorityFilter: (priority: 'all' | Priority) => void;
  categoryFilter: string;
  setCategoryFilter: (category: string) => void;
  sortBy: 'createdAt' | 'dueDate' | 'priority' | 'title' | 'manual';
  setSortBy: (sort: 'createdAt' | 'dueDate' | 'priority' | 'title' | 'manual') => void;
  sortOrder: 'asc' | 'desc';
  setSortOrder: (order: 'asc' | 'desc') => void;
  categories: string[];
}

export default function FilterControls({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  priorityFilter,
  setPriorityFilter,
  categoryFilter,
  setCategoryFilter,
  sortBy,
  setSortBy,
  sortOrder,
  setSortOrder,
  categories,
}: FilterControlsProps) {
  const isFiltersActive = searchQuery !== '' || priorityFilter !== 'all' || categoryFilter !== '';

  const handleClearFilters = () => {
    setSearchQuery('');
    setPriorityFilter('all');
    setCategoryFilter('');
  };

  return (
    <div id="filter-controls-container" className="bg-white dark:bg-gray-900 border border-slate-100 dark:border-gray-800 rounded-2xl p-5 shadow-sm mb-6 flex flex-col gap-4">
      
      {/* Search and Tabs line */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="search-todo-input"
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-10 py-2 bg-slate-50 border border-slate-100 hover:border-slate-200 focus:bg-white focus:border-sage-500 focus:ring-4 focus:ring-sage-100 dark:bg-slate-800/10 dark:border-slate-800/60 dark:focus:ring-sage-950/20 dark:focus:bg-slate-900 rounded-xl text-sm outline-hidden transition-all text-slate-700 dark:text-slate-300 placeholder-slate-400"
          />
          {searchQuery && (
            <button
              id="clear-search-btn"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Status Tabs */}
        <div id="status-tabs-tray" className="flex flex-wrap gap-1 sm:gap-0 bg-slate-100/70 dark:bg-slate-800/40 p-1 rounded-xl border border-slate-100/50 dark:border-slate-800/60">
          {(['all', 'active', 'completed', 'pinned', 'favorite'] as FilterStatus[]).map((status) => {
            const isActive = statusFilter === status;
            return (
              <button
                key={status}
                id={`filter-tab-${status}`}
                onClick={() => setStatusFilter(status)}
                className={`flex-1 sm:flex-initial px-3.5 py-1.5 text-xs font-bold rounded-lg capitalize transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white dark:bg-gray-900 text-sage-600 dark:text-sage-400 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </div>

      {/* Advanced Filters Drawer */}
      <div id="advanced-filters-row" className="pt-4 border-t border-slate-50 dark:border-slate-800/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        
        {/* Priority Filter */}
        <div>
          <label htmlFor="priority-filter-select" className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase block mb-1.5 flex items-center gap-1">
            <SlidersHorizontal className="w-3 h-3" />
            Priority Filter
          </label>
          <select
            id="priority-filter-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | Priority)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-100 hover:border-slate-200 focus:bg-white focus:border-sage-500 dark:bg-slate-800/20 dark:border-slate-800/60 dark:focus:bg-slate-900 rounded-xl text-xs font-semibold outline-hidden text-slate-600 dark:text-slate-300 cursor-pointer h-9"
          >
            <option value="all">All Priorities</option>
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
        </div>

        {/* Category Filter */}
        <div>
          <label htmlFor="category-filter-select" className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase block mb-1.5 flex items-center gap-1">
            <Tag className="w-3 h-3" />
            Category Filter
          </label>
          <select
            id="category-filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-100 hover:border-slate-200 focus:bg-white focus:border-sage-500 dark:bg-slate-800/20 dark:border-slate-800/60 dark:focus:bg-slate-900 rounded-xl text-xs font-semibold outline-hidden text-slate-600 dark:text-slate-300 cursor-pointer h-9"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Sort By selector */}
        <div>
          <label htmlFor="sort-by-select" className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase block mb-1.5 flex items-center gap-1">
            <ArrowUpDown className="w-3 h-3" />
            Sort By
          </label>
          <select
            id="sort-by-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'createdAt' | 'dueDate' | 'priority' | 'title' | 'manual')}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-100 hover:border-slate-200 focus:bg-white focus:border-sage-500 dark:bg-slate-800/20 dark:border-slate-800/60 dark:focus:bg-slate-900 rounded-xl text-xs font-semibold outline-hidden text-slate-600 dark:text-slate-300 cursor-pointer h-9"
          >
            <option value="manual">Manual / Drag Order</option>
            <option value="createdAt">Date Created</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority Rank</option>
            <option value="title">Alphabetical</option>
          </select>
        </div>

        {/* Sort Order Toggle & Reset layout */}
        <div className="flex gap-2.5">
          <button
            id="sort-order-toggle-btn"
            type="button"
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="flex-1 py-1.5 px-3 bg-slate-50 hover:bg-slate-100/80 active:scale-95 border border-slate-100 dark:bg-slate-800/20 dark:border-slate-800/60 dark:hover:bg-slate-800/40 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 transition-all cursor-pointer h-9 flex items-center justify-center gap-1"
          >
            Order: {sortOrder === 'asc' ? 'Ascending' : 'Descending'}
          </button>

          {isFiltersActive && (
            <button
              id="clear-filters-btn"
              type="button"
              onClick={handleClearFilters}
              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 dark:hover:bg-rose-950/40 rounded-xl text-xs font-bold transition-all cursor-pointer h-9 flex items-center gap-1 shrink-0"
              title="Reset search and filters"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Categories quick filters selection bar */}
      {categories.length > 0 && (
        <div id="quick-categories-bar" className="flex items-center gap-1.5 overflow-x-auto pb-1.5 pt-1 border-t border-slate-50 dark:border-slate-800/20 whitespace-nowrap">
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mr-1.5">
            Quick Tags:
          </span>
          <button
            id="tag-search-toggle-all"
            onClick={() => setCategoryFilter('')}
            className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border cursor-pointer transition-all ${
              categoryFilter === ''
                ? 'bg-slate-900 border-slate-900 text-white dark:bg-gray-100 dark:border-gray-100 dark:text-slate-950'
                : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300 text-slate-500 dark:bg-slate-800/20 dark:border-slate-800/50 dark:text-slate-400'
            }`}
          >
            All tags
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              id={`tag-search-toggle-${cat}`}
              onClick={() => setCategoryFilter(categoryFilter === cat ? '' : cat)}
              className={`px-2.5 py-0.5 text-[10px] font-medium rounded-full border cursor-pointer transition-all ${
                categoryFilter === cat
                  ? 'bg-sage-600 border-sage-600 text-white font-semibold'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300 text-slate-600 dark:bg-slate-800/20 dark:border-slate-800/50 dark:text-slate-400'
              }`}
            >
              #{cat}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
