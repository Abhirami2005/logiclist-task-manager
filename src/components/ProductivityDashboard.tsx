/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Todo, Priority } from '../types';
import { motion } from 'motion/react';
import { 
  Award, Flame, TrendingUp, CheckCircle, Clock, AlertTriangle, ListTodo, Sparkles 
} from 'lucide-react';

interface ProductivityDashboardProps {
  todos: Todo[];
  userName: string;
}

export default function ProductivityDashboard({ todos, userName }: ProductivityDashboardProps) {
  const total = todos.length;
  const completed = todos.filter((t) => t.completed).length;
  const active = total - completed;

  // Calculate overdue tasks
  const todayStr = new Date().toISOString().split('T')[0];
  const overdue = todos.filter((t) => !t.completed && t.dueDate && t.dueDate < todayStr).length;

  // Completion calculation rate
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Multi-day Streak gamified tracker!
  // To make it real: we check the last 7 days. For each day, count if there is at least 1 completed task.
  const calculateStreak = () => {
    let currentStreak = 0;
    const now = new Date();
    
    // Check backwards from today
    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dayStr = d.toISOString().split('T')[0];
      
      const completedOnDay = todos.some((t) => t.completed && t.dueDate === dayStr);
      if (completedOnDay) {
        currentStreak++;
      } else if (i === 0) {
        // If nothing today, check yesterday. If yesterday was completed, we keep yesterday's streak.
        continue;
      } else {
        break; // Streak broken
      }
    }
    return currentStreak;
  };

  const streak = calculateStreak();

  // Weekly stats mapping (Sunday to Saturday) to render custom weekly productivity bars
  const getWeeklyCompletedCounts = () => {
    const dayCounts = [0, 0, 0, 0, 0, 0, 0]; // Sun=0, Mon=1, etc.
    const now = new Date();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())); // Set to current Sunday

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      const dStr = day.toISOString().split('T')[0];
      const completedOnDay = todos.filter((t) => t.completed && t.dueDate === dStr).length;
      dayCounts[i] = completedOnDay;
    }
    return dayCounts;
  };

  const weeklyCounts = getWeeklyCompletedCounts();
  const maxWeeklyCount = Math.max(...weeklyCounts, 1); // Avoid division by zero
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Achievements Definition
  const achievements = [
    {
      id: 'first_task',
      title: 'Initiate Momentum',
      description: 'Completed your very first scheduled task successfully.',
      icon: '🌱',
      unlocked: completed >= 1,
      color: 'from-emerald-500 to-green-600',
    },
    {
      id: 'ten_tasks',
      title: 'Decisive Planner',
      description: 'Smashed 10 total planner tasks.',
      icon: '🔥',
      unlocked: completed >= 10,
      color: 'from-amber-500 to-orange-600',
    },
    {
      id: 'fifty_tasks',
      title: 'Task Conqueror',
      description: 'Exceeded 50 total tasks completed.',
      icon: '👑',
      unlocked: completed >= 50,
      color: 'from-sage-500 to-forest-600',
    },
    {
      id: 'prod_master',
      title: 'Perfect Efficiency',
      description: 'Unlock 100% completion with at least 5 completed tasks.',
      icon: '⚡',
      unlocked: completionRate === 100 && completed >= 5,
      color: 'from-pink-500 to-rose-600',
    }
  ];

  return (
    <div id="productivity-dashboard" className="w-full bg-white dark:bg-gray-900 border border-slate-100 dark:border-gray-800 rounded-3xl p-6 shadow-xl mb-6">
      
      {/* 1. Header greeting */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h3 className="text-xl font-black text-slate-800 dark:text-neutral-50 font-display flex items-center gap-2">
            <span>METRIC WORKSPACE</span>
            <span className="text-[10px] bg-sage-50 dark:bg-sage-950 text-sage-700 dark:text-sage-450 font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider">
              REAL-TIME ANALYTICS
            </span>
          </h3>
          <p className="text-slate-450 text-xs font-semibold mt-0.5">
            Optimize workflows with instant diagnostic measurements and achievement milestones.
          </p>
        </div>

        {/* Streak indicators */}
        <div className="flex items-center gap-2 bg-amber-500/10 dark:bg-amber-500/5 px-4 py-2 rounded-2xl border border-amber-500/20">
          <Flame className="w-5 h-5 text-amber-500 fill-current animate-bounce" />
          <div className="text-left">
            <span className="text-[9px] text-amber-600 dark:text-amber-400 font-extrabold uppercase tracking-widest block leading-none">
              Planner Streak
            </span>
            <span className="text-base font-black text-amber-700 dark:text-amber-500 leading-none">
              {streak} Days
            </span>
          </div>
        </div>
      </div>

      {/* 2. Main Stats Cards Grid */}
      <div id="metrics-cards-grid" className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        
        {/* Total Tasks Container */}
        <div className="p-4 bg-slate-50/50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800/60 flex items-center gap-3">
          <div className="p-2 bg-sage-50 dark:bg-sage-950 text-sage-600 dark:text-sage-400 rounded-xl">
            <ListTodo className="w-5 h-5" />
          </div>
          <div className="text-left">
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block">Total Tasks</span>
            <span className="text-xl font-black font-mono text-slate-800 dark:text-slate-200">{total}</span>
          </div>
        </div>

        {/* Active To Do */}
        <div className="p-4 bg-slate-50/50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800/60 flex items-center gap-3">
          <div className="p-2 bg-sage-50 dark:bg-sage-950 text-sage-600 dark:text-sage-400 rounded-xl">
            <Clock className="w-5 h-5" />
          </div>
          <div className="text-left">
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block">To-Do Active</span>
            <span className="text-xl font-black font-mono text-slate-800 dark:text-slate-200">{active}</span>
          </div>
        </div>

        {/* Completed Ticks */}
        <div className="p-4 bg-slate-50/50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800/60 flex items-center gap-3">
          <div className="p-2 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div className="text-left">
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block">Completed</span>
            <span className="text-xl font-black font-mono text-slate-800 dark:text-slate-200">{completed}</span>
          </div>
        </div>

        {/* Overdue Limit */}
        <div className="p-4 bg-slate-50/50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800/60 flex items-center gap-3">
          <div className="p-2 bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 rounded-xl">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="text-left">
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block">Overdue List</span>
            <span className="text-xl font-black font-mono text-slate-800 dark:text-slate-200">{overdue}</span>
          </div>
        </div>

      </div>

      {/* 3. Performance Rate and Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        
        {/* Progress Rate Dial */}
        <div className="p-5 bg-gradient-to-br from-sage-50/30 to-forest-50/20 dark:from-sage-950/10 dark:to-transparent border border-sage-100/30 dark:border-gray-800 rounded-2xl text-left">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-black text-sage-800 dark:text-sage-400 flex items-center gap-1">
               <TrendingUp className="w-4 h-4" />
              EFFICIENCY LEVEL
            </span>
            <span className="text-xs font-mono font-bold text-sage-700 dark:text-sage-300">
              {completionRate}% Ratio
            </span>
          </div>

          <div className="h-3 w-full bg-slate-100 dark:bg-gray-800 rounded-full overflow-hidden mb-4">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${completionRate}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-sage-500 via-sage-400 to-forest-600 rounded-full"
            />
          </div>

          <p className="text-slate-500 text-xs">
            {completionRate === 100 && total > 0
              ? 'Flawless day! Maximum productivity score achieved. 🎉'
              : completionRate >= 75
              ? 'Elite performance. Keep heading down this focus path.'
              : completionRate >= 50
              ? 'Solid momentum established. You are halfway clear.'
              : total === 0
              ? 'Create some planner items to map your diagnostics.'
              : 'Take your time. Complete tasks sequentially to unlock rewards.'}
          </p>
        </div>

        {/* Weekly Progress Bar Summary Chart */}
        <div className="p-5 bg-slate-50/40 dark:bg-slate-900/30 border border-slate-100 dark:border-gray-800 rounded-2xl flex flex-col justify-between">
          <span className="text-xs font-black text-slate-450 dark:text-slate-500 text-left block">
            WEEKLY PROGRESS METRICS
          </span>

          <div className="flex items-end justify-between gap-1 h-24 pt-4 px-1" id="weekly-chart-inner">
            {weeklyCounts.map((count, i) => {
              const scorePercent = (count / maxWeeklyCount) * 100;
              return (
                <div key={i} className="flex flex-col items-center flex-1">
                  <div className="w-full bg-slate-100 dark:bg-slate-800/60 rounded-t-md h-16 flex items-end relative group">
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: `${scorePercent}%` }}
                      transition={{ duration: 0.5, delay: i * 0.05 }}
                      className="w-full bg-gradient-to-t from-sage-500 to-forest-600 rounded-t-md relative shrink-0"
                    />
                    
                    {/* Tooltip on Hover */}
                    <span className="opacity-0 group-hover:opacity-100 absolute bottom-full mb-1 left-1.1 bg-slate-800 text-white text-[8px] px-1 rounded transition-opacity pointer-events-none z-10 whitespace-nowrap">
                      {count} tasks
                    </span>
                  </div>
                  <span className="text-[9px] font-bold text-slate-400 mt-1.5">{dayLabels[i]}</span>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* 4. Gamified Achievement Badges Grid */}
      <div className="pt-4 border-t border-slate-100 dark:border-gray-800">
        <h4 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-left mb-3 flex items-center gap-1.5">
          <Award className="w-4 h-4 text-pink-500" />
          <span>Milestone Achievement Badges ({achievements.filter(a => a.unlocked).length}/4)</span>
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3" id="achievements-list">
          {achievements.map((badge) => (
            <div 
              key={badge.id}
              id={`achievement-${badge.id}`}
              className={`p-3 rounded-2xl border text-left flex items-start gap-2.5 transition-all duration-300 ${
                badge.unlocked 
                  ? 'bg-gradient-to-br from-white to-slate-50 dark:from-gray-900 dark:to-gray-950 border-sage-100/70 dark:border-slate-800/50 shadow-xs' 
                  : 'bg-slate-50/40 dark:bg-slate-900/10 border-slate-100 dark:border-neutral-900 opacity-55'
              }`}
            >
              {/* Badge Icon bubble */}
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border text-lg ${
                badge.unlocked
                  ? 'bg-sage-50 dark:bg-sage-950/40 border-sage-200/50 shadow-inner'
                  : 'bg-slate-200/50 dark:bg-gray-800 border-slate-300/40'
              }`}>
                {badge.unlocked ? badge.icon : '🔒'}
              </div>

              {/* Title & Desc */}
              <div className="min-w-0">
                <h5 className={`text-xs font-black truncate leading-tight ${
                  badge.unlocked ? 'text-slate-800 dark:text-slate-100' : 'text-slate-455 dark:text-slate-500'
                }`}>
                  {badge.title}
                </h5>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-tight mt-0.5 mt-1 block">
                  {badge.description}
                </p>
                {badge.unlocked && (
                  <span className="inline-block mt-1 text-[8px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-wider">
                    COMPLETED • UNLOCKED
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
