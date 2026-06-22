/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TodoStats } from '../types';
import { motion } from 'motion/react';
import { CheckCircle2, ListTodo, AlertTriangle, TrendingUp, Award } from 'lucide-react';

interface StatsDisplayProps {
  stats: TodoStats;
  userName: string;
}

export default function StatsDisplay({ stats, userName }: StatsDisplayProps) {
  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const greeting = getGreeting();

  // Pick motivation text based on completion rate
  const getMotivationText = () => {
    if (stats.total === 0) return "Let's plan your day and add some tasks!";
    if (stats.completionRate === 100) return 'Incredible job! All tasks completed! 🎉';
    if (stats.completionRate >= 75) return 'Almost there! Exceptional progress today.';
    if (stats.completionRate >= 50) return 'Halfway done! Keep the momentum going.';
    if (stats.completionRate > 0) return 'Good start! One task at a time.';
    return 'Ready to tackle your first task? You can do this!';
  };

  return (
    <div id="stats-display-section" className="w-full bg-white dark:bg-gray-900 border border-slate-100 dark:border-gray-800 rounded-2xl p-6 shadow-sm mb-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 id="greeting-heading" className="text-2xl font-bold font-display text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <span>{greeting}, {userName || 'User'}!</span>
            {stats.completionRate === 100 && stats.total > 0 && (
              <motion.span
                id="greeting-celebrate-star"
                animate={{ rotate: [0, 15, -15, 15, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3 }}
                className="inline-block origin-bottom text-amber-500"
              >
                ✨
              </motion.span>
            )}
          </h2>
          <p id="greeting-subtext" className="text-slate-500 text-sm mt-1">{getMotivationText()}</p>
        </div>

        {stats.total > 0 && (
          <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/40 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
            <TrendingUp className="w-4 h-4 text-sage-600 dark:text-sage-400 shrink-0" />
            <div className="text-xs">
              <span className="text-slate-500 block">Completion Rate</span>
              <span className="font-bold text-slate-800 dark:text-slate-200 font-mono text-sm leading-none" id="stats-percentage-label">
                {Math.round(stats.completionRate)}%
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center text-xs text-slate-400 mb-1.5 font-medium">
          <span>Daily Progress</span>
          <span className="font-mono" id="stats-text-count">
            {stats.completed}/{stats.total} Tasks Completed
          </span>
        </div>
        <div id="progress-bar-track" className="h-2.5 w-full bg-slate-100 dark:bg-gray-800 rounded-full overflow-hidden">
          <motion.div
            id="progress-bar-fill"
            initial={{ width: 0 }}
            animate={{ width: `${stats.completionRate}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-sage-500 via-sage-400 to-forest-600 rounded-full"
          />
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="stats-grid">
        {/* Total Tasks */}
        <div id="stat-card-total" className="p-4 rounded-xl border border-slate-100 dark:border-gray-800 bg-slate-50/50 dark:bg-slate-900/30 flex items-center gap-3.5">
          <div className="p-2.5 rounded-lg bg-sage-50 dark:bg-sage-950/30 text-sage-600 dark:text-sage-400 shrink-0">
            <ListTodo className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Total List</span>
            <span className="text-xl font-bold font-mono text-slate-700 dark:text-slate-200" id="stat-val-total">
              {stats.total}
            </span>
          </div>
        </div>

        {/* Completed */}
        <div id="stat-card-completed" className="p-4 rounded-xl border border-slate-100 dark:border-gray-800 bg-slate-50/50 dark:bg-slate-900/30 flex items-center gap-3.5">
          <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Completed</span>
            <span className="text-xl font-bold font-mono text-slate-700 dark:text-slate-200" id="stat-val-completed">
              {stats.completed}
            </span>
          </div>
        </div>

        {/* Active Tasks */}
        <div id="stat-card-active" className="p-4 rounded-xl border border-slate-100 dark:border-gray-800 bg-slate-50/50 dark:bg-slate-900/30 flex items-center gap-3.5">
          <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 shrink-0">
            <ListTodo className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">To-Do</span>
            <span className="text-xl font-bold font-mono text-slate-700 dark:text-slate-200" id="stat-val-active">
              {stats.active}
            </span>
          </div>
        </div>

        {/* High Priority */}
        <div id="stat-card-high" className="p-4 rounded-xl border border-slate-100 dark:border-gray-800 bg-slate-50/50 dark:bg-slate-900/30 flex items-center gap-3.5">
          <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">High Alert</span>
            <span className="text-xl font-bold font-mono text-slate-700 dark:text-slate-200" id="stat-val-high">
              {stats.highPriority}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
