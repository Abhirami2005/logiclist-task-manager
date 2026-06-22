/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Todo, Priority } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Calendar, Plus, Tag, CheckCircle } from 'lucide-react';

interface CalendarViewProps {
  todos: Todo[];
  onSelectDate: (dateStr: string) => void;
  onAddTaskOnDate: (dateStr: string) => void;
}

export default function CalendarView({ todos, onSelectDate, onAddTaskOnDate }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  // Calendar Helpers
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  // Create an array for the grid: empty/prev month padding + current month days
  const calendarDays: (Date | null)[] = [];
  
  // Padding cells from previous month
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null);
  }

  // Active days of current month
  for (let d = 1; d <= daysInMonth; d++) {
    calendarDays.push(new Date(currentYear, currentMonth, d));
  }

  const navigateMonth = (direction: 'next' | 'prev') => {
    setCurrentDate((prev) => {
      const next = new Date(prev);
      if (direction === 'next') {
        next.setMonth(prev.getMonth() + 1);
      } else {
        next.setMonth(prev.getMonth() - 1);
      }
      return next;
    });
  };

  const getTasksForDate = (date: Date) => {
    const formattedStr = date.toISOString().split('T')[0];
    return todos.filter((t) => t.dueDate === formattedStr);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Colors based on task priority
  const getPriorityDotBg = (priority: Priority) => {
    switch (priority) {
      case 'high': return 'bg-rose-500';
      case 'medium': return 'bg-amber-500';
      case 'low': return 'bg-cyan-500';
      default: return 'bg-slate-400';
    }
  };

  return (
    <div id="calendar-view-container" className="bg-white dark:bg-gray-900 border border-slate-100 dark:border-gray-800 rounded-3xl p-5 sm:p-6 shadow-xl mb-6">
      
      {/* Calendar header row */}
      <div className="flex justify-between items-center mb-5" id="calendar-header">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-sage-50 dark:bg-sage-950/40 text-sage-600 dark:text-sage-400 rounded-xl">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-neutral-100 font-display">
              {monthNames[currentMonth]} {currentYear}
            </h3>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest leading-none">
              interactive scheduler grid
            </p>
          </div>
        </div>

        {/* Previous and Next arrows */}
        <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => navigateMonth('prev')}
            className="p-1 px-2.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors cursor-pointer"
            title="Previous Month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigateMonth('next')}
            className="p-1 px-2.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors cursor-pointer"
            title="Next Month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Week days labels grid */}
      <div className="grid grid-cols-7 gap-1 text-center mb-2" id="calendar-weekdays">
        {weekdayNames.map((name) => (
          <span 
            key={name} 
            className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest py-1 block"
          >
            {name}
          </span>
        ))}
      </div>

      {/* Calendar monthly cells grid */}
      <div className="grid grid-cols-7 gap-1.5" id="calendar-cells-grid">
        <AnimatePresence mode="popLayout">
          {calendarDays.map((date, idx) => {
            if (!date) {
              return (
                <div 
                  key={`empty-${idx}`} 
                  className="aspect-square bg-slate-50/20 dark:bg-slate-900/10 rounded-xl border border-dashed border-slate-150/40 dark:border-neutral-800/20" 
                />
              );
            }

            const dayTasks = getTasksForDate(date);
            const dateStr = date.toISOString().split('T')[0];
            const hasTasks = dayTasks.length > 0;
            const currentIsToday = isToday(date);

            return (
              <motion.div
                key={`day-${dateStr}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                onClick={() => onSelectDate(dateStr)}
                className={`group aspect-square relative rounded-xl p-1 sm:p-2 border transition-all cursor-pointer flex flex-col justify-between ${
                  currentIsToday 
                    ? 'border-sage-500 bg-sage-50/10 dark:bg-sage-950/20' 
                    : hasTasks
                    ? 'border-slate-100 dark:border-gray-800 bg-slate-50/30 dark:bg-gray-800/10 hover:border-sage-300 dark:hover:border-sage-800'
                    : 'border-slate-100 hover:bg-slate-50 dark:border-gray-800/40 dark:hover:bg-slate-800/45'
                }`}
              >
                {/* Visual day number & mini "+" button to click scale */}
                <div className="flex justify-between items-center">
                  <span className={`text-xs font-bold leading-none select-none ${
                    currentIsToday 
                      ? 'bg-gradient-to-tr from-sage-500 to-forest-650 text-white w-5 h-5 flex items-center justify-center rounded-full shadow-md' 
                      : 'text-slate-700 dark:text-slate-300 group-hover:text-sage-600 dark:group-hover:text-sage-400'
                  }`}>
                    {date.getDate()}
                  </span>
                  
                  {/* Invisible plus icon, shown on hover to trigger prompt addition directly */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddTaskOnDate(dateStr);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-sage-500 hover:bg-sage-50 p-0.5 rounded transition-all dark:hover:bg-slate-800"
                    title={`Add task for ${date.toLocaleDateString()}`}
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                {/* Sub-item visual indicator tags inside cells: displays dots or title previews */}
                <div className="mt-1 flex flex-col gap-0.5 overflow-hidden flex-1 justify-end">
                  {dayTasks.slice(0, 2).map((t) => (
                    <div 
                      key={t.id} 
                      className={`text-[8px] font-bold px-1 rounded-sm border inline-flex items-center truncate max-w-full ${
                        t.completed
                          ? 'bg-slate-50 text-slate-400 border-slate-100 line-through dark:bg-slate-800/20 dark:border-slate-800/30 dark:text-slate-500'
                          : 'bg-white text-slate-700 border-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
                      }`}
                      title={t.title}
                    >
                      <span className={`w-1 h-1 rounded-full mr-1 shrink-0 ${getPriorityDotBg(t.priority)}`} />
                      <span className="truncate">{t.title}</span>
                    </div>
                  ))}
                  
                  {dayTasks.length > 2 && (
                    <div className="text-[7px] font-extrabold text-sage-500 dark:text-sage-400 mt-0.5 tracking-tight pl-1">
                      +{dayTasks.length - 2} more
                    </div>
                  )}
                </div>

                {/* Subtle outer bottom indicator for mobile screens */}
                {hasTasks && (
                  <div className="absolute bottom-1 right-1 flex gap-0.5 md:hidden">
                    {dayTasks.slice(0, 3).map((t) => (
                      <span key={t.id} className={`w-1 h-1 rounded-full ${getPriorityDotBg(t.priority)}`} />
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

    </div>
  );
}
