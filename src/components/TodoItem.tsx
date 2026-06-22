/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Todo, Priority } from '../types';
import { motion } from 'motion/react';
import { 
  Check, Edit2, Trash2, Calendar, Tag, AlertCircle, Save, X, GripVertical, 
  Pin, Heart, Copy, Clock, Square, CheckSquare 
} from 'lucide-react';

interface TodoItemProps {
  key?: string | number;
  todo: Todo;
  toggleComplete: (id: string) => void;
  deleteTodo: (id: string) => void;
  updateTodo: (id: string, updatedData: Partial<Todo>) => void;
  duplicateTodo: (id: string) => void;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onDragOver: (e: React.DragEvent, id: string) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, id: string) => void;
  isDraggingThis: boolean;
  isDragOverThis: boolean;
  isBulkSelected: boolean;
  toggleBulkSelect: (id: string) => void;
}

export default function TodoItem({
  todo,
  toggleComplete,
  deleteTodo,
  updateTodo,
  duplicateTodo,
  onDragStart,
  onDragOver,
  onDragEnd,
  onDrop,
  isDraggingThis,
  isDragOverThis,
  isBulkSelected,
  toggleBulkSelect,
}: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDesc, setEditDesc] = useState(todo.description);
  const [editPriority, setEditPriority] = useState<Priority>(todo.priority);
  const [editDueDate, setEditDueDate] = useState(todo.dueDate);
  const [editDueTime, setEditDueTime] = useState(todo.dueTime || '');
  const [editCategory, setEditCategory] = useState(todo.category);
  const [validationError, setValidationError] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) {
      setValidationError('Task title cannot be empty.');
      return;
    }

    updateTodo(todo.id, {
      title: editTitle.trim(),
      description: editDesc.trim(),
      priority: editPriority,
      dueDate: editDueDate,
      dueTime: editDueTime,
      category: editCategory.trim() || 'General',
    });
    setIsEditing(false);
    setValidationError('');
  };

  const handleCancel = () => {
    setEditTitle(todo.title);
    setEditDesc(todo.description);
    setEditPriority(todo.priority);
    setEditDueDate(todo.dueDate);
    setEditDueTime(todo.dueTime || '');
    setEditCategory(todo.category);
    setIsEditing(false);
    setValidationError('');
  };

  // Get dynamic styles for priorities: high=red, medium=amber, low=blue
  const getPriorityStyle = (pFilter: Priority) => {
    switch (pFilter) {
      case 'high':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30';
      case 'medium':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30';
      case 'low':
      default:
        return 'bg-sage-100/50 text-sage-700 border-sage-200 dark:bg-sage-950/25 dark:text-sage-400 dark:border-sage-900/30';
    }
  };

  // Highlight priority markers with animations or customized bullets
  const getPriorityDot = (pFilter: Priority) => {
    switch (pFilter) {
      case 'high':
        return <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5 shrink-0 animate-pulse" />;
      case 'medium':
        return <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5 shrink-0" />;
      case 'low':
      default:
        return <span className="w-1.5 h-1.5 rounded-full bg-sage-500 mr-1.5 shrink-0" />;
    }
  };

  // Convert raw times to friendly AM/PM notation
  const formatFriendlyTime = (timeStr?: string) => {
    if (!timeStr) return '';
    try {
      const [h, m] = timeStr.split(':');
      const hours = Number(h);
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const formattedHours = hours % 12 || 12;
      return `${formattedHours}:${m} ${ampm}`;
    } catch {
      return timeStr;
    }
  };

  // Convert raw dates to warm human representations
  const formatFriendlyDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  };

  const isOverdue = todo.dueDate && !todo.completed && new Date(todo.dueDate) < new Date(new Date().setHours(0,0,0,0));

  // Visual highlights for Drag-And-Drop interactions
  const dragClasses = isDraggingThis
    ? 'opacity-30 border-dashed border-sage-400 bg-sage-50/5 dark:border-sage-600 dark:bg-sage-955/10 scale-95'
    : isDragOverThis
    ? 'border-sage-500 scale-[1.01] bg-sage-50/10 shadow-lg dark:border-sage-400 dark:shadow-sage-955/20'
    : '';

  return (
    <motion.div
      id={`todo-item-${todo.id}`}
      layout
      initial={{ opacity: 0, scale: 0.96, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -15 }}
      transition={{ type: 'spring', damping: 25, stiffness: 350 }}
      draggable={!isEditing}
      onDragStart={(e) => onDragStart(e, todo.id)}
      onDragOver={(e) => onDragOver(e, todo.id)}
      onDragEnd={onDragEnd}
      onDrop={(e) => onDrop(e, todo.id)}
      className={`relative w-full border rounded-2xl p-4 sm:p-5 transition-all duration-300 bg-white dark:bg-gray-900 shadow-xs ${
        !isEditing ? 'select-none' : ''
      } ${
        todo.completed 
          ? 'border-slate-100 dark:border-gray-800/60 bg-slate-50/30 dark:bg-gray-900/10' 
          : 'border-slate-100 hover:border-slate-200 dark:border-gray-800 dark:hover:border-gray-700'
      } ${
        todo.pinned 
          ? 'ring-1 ring-sage-500/20 border-sage-100/70 dark:border-sage-900/30' 
          : ''
      } ${dragClasses}`}
    >
      {isEditing ? (
        /* EDIT FORM MODE */
        <form onSubmit={handleSave} className="flex flex-col gap-4 text-left" id={`edit-form-${todo.id}`}>
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
              Task Title
            </label>
            <input
              id={`edit-title-input-${todo.id}`}
              type="text"
              value={editTitle}
              onChange={(e) => {
                setEditTitle(e.target.value);
                if (validationError) setValidationError('');
              }}
              className="w-full px-3.5 py-2 border border-slate-200 focus:border-sage-500 rounded-xl text-sm font-semibold outline-hidden text-slate-800 dark:text-slate-100 dark:bg-gray-800 dark:border-gray-700"
              autoFocus
            />
            {validationError && (
              <p id={`edit-error-${todo.id}`} className="text-rose-500 text-xs font-semibold mt-1">
                {validationError}
              </p>
            )}
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
              Description
            </label>
            <textarea
              id={`edit-desc-input-${todo.id}`}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              rows={2}
              className="w-full px-3.5 py-2 border border-slate-200 focus:border-sage-500 rounded-xl text-xs outline-hidden text-slate-600 dark:text-slate-300 dark:bg-gray-800 dark:border-gray-700 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                Priority
              </label>
              <select
                id={`edit-priority-select-${todo.id}`}
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value as Priority)}
                className="w-full px-3 py-1.5 border border-slate-200 focus:border-sage-500 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 dark:bg-gray-800 dark:border-gray-700 cursor-pointer"
              >
                <option value="low">Low Level</option>
                <option value="medium">Medium Level</option>
                <option value="high">High Level</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                Due Date
              </label>
               <input
                id={`edit-due-input-${todo.id}`}
                type="date"
                value={editDueDate}
                onChange={(e) => setEditDueDate(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-200 focus:border-sage-500 rounded-xl text-xs text-slate-600 dark:text-slate-300 dark:bg-gray-800 dark:border-gray-700"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                Due Time
              </label>
              <input
                id={`edit-time-input-${todo.id}`}
                type="time"
                value={editDueTime}
                onChange={(e) => setEditDueTime(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-200 focus:border-sage-500 rounded-xl text-xs text-slate-600 dark:text-slate-300 dark:bg-gray-800 dark:border-gray-700"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                Category
              </label>
              <input
                id={`edit-category-input-${todo.id}`}
                type="text"
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-200 focus:border-sage-500 rounded-xl text-xs text-slate-600 dark:text-slate-300 dark:bg-gray-800 dark:border-gray-700"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2 mt-2 pt-2 border-t border-slate-100 dark:border-gray-800">
            <button
              id={`edit-cancel-btn-${todo.id}`}
              type="button"
              onClick={handleCancel}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              id={`edit-save-btn-${todo.id}`}
              type="submit"
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-sage-600 hover:bg-sage-700 text-white transition-colors cursor-pointer flex items-center gap-1 active:scale-95"
            >
              <Save className="w-3.5 h-3.5" />
              Save Changes
            </button>
          </div>
        </form>
      ) : (
        /* RENDERING NORMAL PREVIEW VIEW MODE */
        <div className="flex items-start gap-3 sm:gap-4">
          
          {/* 1. Bulk Select & Reorder Glimpses Column */}
          <div className="flex flex-col items-center gap-2 pt-1 shrink-0">
            {/* Grip handle for drag items */}
            <div 
              className="text-slate-300 hover:text-sage-500 dark:text-neutral-700 dark:hover:text-sage-400 cursor-grab active:cursor-grabbing transition-colors"
              title="Drag Handle - Reorder task listing"
            >
              <GripVertical className="w-4 h-4.5 stroke-[2.5]" id={`drag-grip-${todo.id}`} />
            </div>

            {/* Bulk Checkbox trigger button */}
            <button
              type="button"
              id={`bulk-toggle-${todo.id}`}
              onClick={() => toggleBulkSelect(todo.id)}
              className="text-slate-300 hover:text-sage-600 dark:text-neutral-700 dark:hover:text-sage-400 cursor-pointer transition-transform duration-200 active:scale-90"
              title={isBulkSelected ? "Deselect from bulk actions" : "Select for bulk actions"}
            >
              {isBulkSelected ? (
                <CheckSquare className="w-4 h-4 text-sage-600 dark:text-sage-400" />
              ) : (
                <Square className="w-4 h-4 text-slate-300 dark:text-neutral-700 hover:text-sage-400" />
              )}
            </button>
          </div>
          
          {/* 2. Interactive Status Circular Checkbox */}
          <div className="pt-0.5 shrink-0">
            <button
              id={`complete-checkbox-${todo.id}`}
              type="button"
              onClick={() => toggleComplete(todo.id)}
              className={`w-5.5 h-5.5 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
                todo.completed
                  ? 'bg-emerald-500 border-emerald-500 text-white'
                  : 'border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/10 dark:border-gray-700 dark:hover:border-emerald-500/20'
              }`}
              title={todo.completed ? 'Mark incomplete' : 'Mark completed'}
            >
              {todo.completed && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 11, stiffness: 210 }}
                >
                  <Check className="w-3 h-3 stroke-[3.5]" />
                </motion.div>
              )}
            </button>
          </div>

          {/* 3. Task details meta column */}
          <div className="flex-1 min-w-0 text-left">
            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
              
              {/* Pinned status badge indicator */}
              {todo.pinned && (
                <span id={`pin-status-${todo.id}`} className="px-1.5 py-0.5 text-[9px] font-black uppercase rounded bg-sage-100 dark:bg-sage-955 text-sage-700 dark:text-sage-400 border border-sage-200/50 dark:border-sage-900/30 flex items-center gap-1">
                  <Pin className="w-2.5 h-2.5 fill-current rotate-45" />
                  PINNED
                </span>
              )}

              {/* Fav status badge indicator */}
              {todo.favorite && (
                <span id={`fav-status-${todo.id}`} className="px-1.5 py-0.5 text-[9px] font-black uppercase rounded bg-pink-100 dark:bg-pink-950 text-pink-700 dark:text-pink-400 border border-pink-200/50 dark:border-pink-900/20 flex items-center gap-1">
                  <Heart className="w-2.5 h-2.5 fill-current" />
                  FAVORITE
                </span>
              )}

              {/* Unique Priority Level tag */}
              <span id={`priority-badge-${todo.id}`} className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded-md border tracking-wider inline-flex items-center ${getPriorityStyle(todo.priority)}`}>
                {getPriorityDot(todo.priority)}
                {todo.priority}
              </span>

              {/* Category Tag */}
              <span id={`category-badge-${todo.id}`} className="px-2 py-0.5 text-[9px] font-bold rounded-md bg-sage-50/70 text-sage-700 border border-sage-100/50 dark:bg-sage-950/20 dark:text-sage-400 dark:border-sage-950/30 flex items-center gap-1 uppercase tracking-wide">
                <Tag className="w-2.5 h-2.5" />
                {todo.category || 'General'}
              </span>

              {/* Calendar Due Dates & Optional Specific Times side-by-side */}
              {todo.dueDate && (
                <span id={`due-badge-${todo.id}`} className={`px-2 py-0.5 text-[9px] font-semibold rounded-md border flex items-center gap-1 ${
                  isOverdue 
                    ? 'bg-rose-50 border-rose-100/70 text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-400' 
                    : 'bg-slate-50 border-slate-100 text-slate-500 dark:bg-slate-800/10 dark:border-slate-800/50 dark:text-slate-400'
                }`}>
                  <Calendar className="w-2.5 h-2.5" />
                  {isOverdue ? 'Overdue: ' : ''}
                  {formatFriendlyDate(todo.dueDate)}
                  {todo.dueTime && (
                    <span className="ml-1 pl-1 border-l border-slate-300 dark:border-slate-700 font-mono inline-flex items-center gap-0.5">
                      <Clock className="w-2 h-2" />
                      {formatFriendlyTime(todo.dueTime)}
                    </span>
                  )}
                </span>
              )}
            </div>

            {/* Bold Task Header */}
            <h3 id={`todo-title-${todo.id}`} className={`text-base font-semibold leading-snug break-words pr-4 relative ${
              todo.completed 
                ? 'text-slate-400 dark:text-slate-500 line-through font-normal' 
                : 'text-slate-800 dark:text-slate-100'
            }`}>
              {todo.title}
            </h3>

            {/* Optional Description block */}
            {todo.description && (
              <p id={`todo-desc-${todo.id}`} className={`text-xs mt-1 leading-relaxed break-words whitespace-pre-line ${
                todo.completed 
                  ? 'text-slate-400 dark:text-slate-500 line-through' 
                  : 'text-slate-500 dark:text-slate-400'
              }`}>
                {todo.description}
              </p>
            )}

            {/* Dynamic visual timestamp */}
            <div className="flex items-center gap-2 mt-2 text-[9px] font-medium text-slate-400 dark:text-slate-500">
              <span>Created {new Date(todo.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>

          {/* 4. Column of Mini contextual action items (Unpin, Toggle Fav, Duplicate, Edit, Delete) */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* PIN action */}
            <button
              id={`pin-action-${todo.id}`}
              onClick={() => updateTodo(todo.id, { pinned: !todo.pinned })}
              className={`p-1.5 rounded-lg border transition-all cursor-pointer active:scale-95 ${
                todo.pinned
                  ? 'bg-sage-50 text-sage-600 border-sage-100 dark:bg-sage-950/40 dark:text-sage-400 dark:border-sage-900/30'
                  : 'bg-slate-50/50 text-slate-400 border-slate-100 hover:text-sage-500 dark:bg-gray-800/40 dark:border-gray-800'
              }`}
              title={todo.pinned ? 'Unpin from top' : 'Pin to top of list'}
            >
              <Pin className={`w-3.5 h-3.5 ${todo.pinned ? 'fill-sage-600 dark:fill-sage-400' : ''}`} />
            </button>

            {/* FAVORITE action */}
            <button
              id={`fav-action-${todo.id}`}
              onClick={() => updateTodo(todo.id, { favorite: !todo.favorite })}
              className={`p-1.5 rounded-lg border transition-all cursor-pointer active:scale-95 ${
                todo.favorite
                  ? 'bg-pink-50 text-pink-600 border-pink-100 dark:bg-pink-950/40 dark:text-pink-400 dark:border-pink-900/30'
                  : 'bg-slate-50/50 text-slate-400 border-slate-100 hover:text-pink-500 dark:bg-gray-800/40 dark:border-gray-800'
              }`}
              title={todo.favorite ? 'Remove from favorites' : 'Mark as favorite'}
            >
              <Heart className={`w-3.5 h-3.5 ${todo.favorite ? 'fill-pink-600 dark:fill-pink-400' : ''}`} />
            </button>

            {/* DUPLICATE action */}
            <button
              id={`duplicate-action-${todo.id}`}
              onClick={() => duplicateTodo(todo.id)}
              className="p-1.5 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-100 hover:text-sage-600 dark:border-gray-800 dark:bg-gray-800/40 dark:hover:bg-gray-800 text-slate-450 cursor-pointer transition-all active:scale-95"
              title="Duplicate task card"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>

            {/* EDIT trigger button */}
            <button
              id={`edit-init-btn-${todo.id}`}
              onClick={() => setIsEditing(true)}
              className="p-1.5 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-sage-50 hover:text-sage-600 hover:border-sage-100/60 dark:border-gray-800 dark:bg-gray-800/40 dark:hover:bg-sage-955/20 dark:hover:text-sage-400 text-slate-450 dark:text-slate-400 cursor-pointer transition-all active:scale-95"
              title="Edit task detail metrics"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>

            {/* TRASH immediate trigger */}
            <button
              id={`delete-btn-${todo.id}`}
              onClick={() => deleteTodo(todo.id)}
              className="p-1.5 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100/60 dark:border-gray-800 dark:bg-gray-800/40 dark:hover:bg-rose-950/20 dark:hover:text-rose-400 text-slate-450 dark:text-slate-400 cursor-pointer transition-all active:scale-95"
              title="Delete task definitively"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      )}
    </motion.div>
  );
}
