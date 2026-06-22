/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Priority } from '../types';
import { PlusCircle, Calendar, Tag, AlertCircle, Clock, Sparkles } from 'lucide-react';

interface TodoFormProps {
  addTodo: (data: { 
    title: string; 
    description: string; 
    priority: Priority; 
    dueDate: string; 
    dueTime: string; 
    category: string; 
  }) => void;
  categories: string[];
}

export default function TodoForm({ addTodo, categories }: TodoFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [category, setCategory] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [error, setError] = useState('');

  // Built-in presets to ensure Work, Personal, Study, Health always look beautiful
  const presetCategories = ['Work', 'Personal', 'Study', 'Health'];
  
  // Combine custom categories and preset categories uniquely to avoid duplication
  const combinedCategories = Array.from(new Set([...presetCategories, ...categories]));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }

    addTodo({
      title: title.trim(),
      description: description.trim(),
      priority,
      dueDate,
      dueTime,
      category: category.trim() || 'General',
    });

    // Reset state
    setTitle('');
    setDescription('');
    setPriority('medium');
    setDueDate('');
    setDueTime('');
    setCategory('');
    setError('');
    setIsExpanded(false);
  };

  const handleQuickCategory = (cat: string) => {
    setCategory(cat);
  };

  return (
    <div id="todo-form-card" className="bg-white dark:bg-gray-900 border border-slate-100 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden mb-6 transition-all duration-300">
      <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
        {/* Main Title Input (Always visible) */}
        <div>
          <div className="relative flex items-center">
            <input
              id="new-todo-title-input"
              type="text"
              placeholder="What needs to be done? Enter task..."
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              onFocus={() => setIsExpanded(true)}
              className="w-full pl-4 pr-12 py-3.5 bg-slate-50 border border-slate-100 hover:border-slate-200 focus:bg-white focus:border-sage-500 focus:ring-4 focus:ring-sage-100 dark:bg-slate-800/20 dark:border-slate-800/60 dark:focus:ring-sage-955/20 dark:focus:bg-slate-900 rounded-xl font-medium outline-hidden transition-all placeholder-slate-400 text-slate-800 dark:text-slate-100"
            />
            <button
              id="quick-add-btn"
              type="submit"
              className="absolute right-2 px-3.5 py-2 rounded-lg bg-sage-600 hover:bg-sage-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Add Task</span>
            </button>
          </div>
          {error && (
            <p id="todo-form-error" className="text-rose-500 text-xs font-semibold mt-1.5 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {error}
            </p>
          )}
        </div>

        {/* Collapsible Details Panel */}
        {isExpanded && (
          <div id="todo-form-details" className="pt-2 border-t border-slate-50 dark:border-slate-800/40 flex flex-col gap-4 animate-fadeIn">
            {/* Description Input */}
            <div>
              <label htmlFor="todo-desc" className="text-[11px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase block mb-1.5">
                Description (Optional)
              </label>
              <textarea
                id="todo-desc-input"
                placeholder="Add context, context details, notes..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 hover:border-slate-200 focus:bg-white focus:border-sage-500 focus:ring-4 focus:ring-sage-100 dark:bg-slate-800/20 dark:border-slate-800/60 dark:focus:ring-sage-955/20 dark:focus:bg-slate-900 rounded-xl text-sm font-normal outline-hidden transition-all placeholder-slate-400 text-slate-700 dark:text-slate-300 resize-none"
              />
            </div>

            {/* Row with Priority, Due Date, Due Time, and Category */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Priority Selection */}
              <div>
                <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase block mb-1.5">
                  Priority level
                </label>
                <div id="priority-options" className="grid grid-cols-3 gap-1.5 bg-slate-50 dark:bg-slate-800/40 p-1 rounded-xl border border-slate-100 dark:border-slate-800/60">
                  {(['low', 'medium', 'high'] as Priority[]).map((level) => {
                    const isActive = priority === level;
                    const styles = {
                      low: isActive 
                        ? 'bg-sage-500 text-white shadow-xs' 
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100/60 dark:hover:bg-slate-800/60',
                      medium: isActive 
                        ? 'bg-amber-500 text-white shadow-xs' 
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100/60 dark:hover:bg-slate-800/60',
                      high: isActive 
                        ? 'bg-rose-500 text-white shadow-xs' 
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100/60 dark:hover:bg-slate-800/60'
                    };
                    return (
                      <button
                        type="button"
                        key={level}
                        id={`priority-btn-${level}`}
                        onClick={() => setPriority(level)}
                        className={`py-1.5 text-center text-xs font-semibold rounded-lg capitalize transition-all cursor-pointer ${styles[level]}`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Due Date Option */}
              <div>
                <label htmlFor="todo-due" className="text-[11px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase block mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Due Date
                </label>
                <input
                  id="todo-due-input"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-4 py-1.5 bg-slate-50 border border-slate-100 hover:border-slate-200 focus:bg-white focus:border-sage-500 focus:ring-4 focus:ring-sage-100 dark:bg-slate-800/20 dark:border-slate-800/60 dark:focus:ring-sage-955/20 dark:focus:bg-slate-900 rounded-xl text-xs font-medium outline-hidden transition-all text-slate-700 dark:text-slate-300 h-[38px]"
                />
              </div>

              {/* Due Time Option */}
              <div>
                <label htmlFor="todo-due-time" className="text-[11px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase block mb-1.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  Due Time
                </label>
                <input
                  id="todo-due-time-input"
                  type="time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                  className="w-full px-4 py-1.5 bg-slate-50 border border-slate-100 hover:border-slate-200 focus:bg-white focus:border-sage-500 focus:ring-4 focus:ring-sage-100 dark:bg-slate-800/20 dark:border-slate-800/60 dark:focus:ring-sage-955/20 dark:focus:bg-slate-900 rounded-xl text-xs font-medium outline-hidden transition-all text-slate-700 dark:text-slate-300 h-[38px]"
                />
              </div>

              {/* Category Field */}
              <div>
                <label htmlFor="todo-category" className="text-[11px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase block mb-1.5 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5" />
                  Category Tag
                </label>
                <input
                  id="todo-category-input"
                  type="text"
                  placeholder="e.g. Work, personal, custom"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-1.5 bg-slate-50 border border-slate-100 hover:border-slate-200 focus:bg-white focus:border-sage-500 focus:ring-4 focus:ring-sage-100 dark:bg-slate-800/20 dark:border-slate-800/60 dark:focus:ring-sage-955/20 dark:focus:bg-slate-900 rounded-xl text-xs font-medium outline-hidden transition-all text-slate-700 dark:text-slate-300 h-[38px] placeholder-slate-400"
                />
              </div>
            </div>

            {/* Quick Categories List */}
            {combinedCategories.length > 0 && (
              <div id="quick-categories-tray">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1.5">
                  Or apply tag preset:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {combinedCategories.map((cat) => (
                    <button
                      type="button"
                      key={cat}
                      id={`tag-quick-${cat}`}
                      onClick={() => handleQuickCategory(cat)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-full border transition-all cursor-pointer ${
                        category.toLowerCase() === cat.toLowerCase()
                          ? 'bg-sage-50 border-sage-200 text-sage-700 font-semibold dark:bg-sage-950/30 dark:border-sage-800/40 dark:text-sage-400'
                          : 'bg-slate-50 border-slate-200 hover:border-slate-300 hover:bg-slate-100 text-slate-600 dark:bg-slate-800/20 dark:border-slate-800/50 dark:text-slate-400 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      #{cat}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-50 dark:border-slate-800/20">
              <button
                type="button"
                id="todo-form-cancel-btn"
                onClick={() => {
                  setError('');
                  setIsExpanded(false);
                }}
                className="px-4 py-2 font-semibold text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-lg transition-colors cursor-pointer"
              >
                Collapse Form
              </button>
              <button
                type="submit"
                id="todo-form-submit-btn"
                className="px-4 py-2 rounded-lg bg-sage-600 hover:bg-sage-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer flex items-center gap-1.5 active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Add & List Scheduler
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
