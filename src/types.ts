/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Priority = 'low' | 'medium' | 'high';

export interface Todo {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: Priority;
  dueDate: string; // ISO date format YYYY-MM-DD or empty
  dueTime?: string; // HH:MM 24-hour format
  category: string;
  createdAt: string; // ISO string
  pinned?: boolean;
  favorite?: boolean;
}

export type FilterStatus = 'all' | 'active' | 'completed' | 'pinned' | 'favorite';

export interface TodoStats {
  total: number;
  completed: number;
  active: number;
  overdue: number;
  highPriority: number;
  completionRate: number; // percentage 0-100
  streak: number;
}

