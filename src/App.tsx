/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Todo, Priority, FilterStatus } from './types';
import ProductivityDashboard from './components/ProductivityDashboard';
import CalendarView from './components/CalendarView';
import TodoForm from './components/TodoForm';
import FilterControls from './components/FilterControls';
import TodoItem from './components/TodoItem';
import ToastNotification, { Toast } from './components/ToastNotification';
import ConfirmationModal from './components/ConfirmationModal';
import { 
  CheckSquare, Sparkles, User, Sun, Moon, Edit2, Info, ArrowRight, 
  ListTodo, Calendar as CalendarIcon, BarChart2, Check, Trash2, Copy, Keyboard, Settings,
  LogOut, Shield, UserCog, Key, RefreshCcw, Lock, Eye, EyeOff, UserCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import AuthScreen from './components/AuthScreen';

const STORAGE_KEY = 'todo_app_tasks';
const USERNAME_KEY = 'todo_app_username';
const THEME_KEY = 'todo_app_theme';

const DEFAULT_DEMO_TODOS: Todo[] = [
  {
    id: 'demo-1',
    title: 'Design premium glassmorphism layout',
    description: 'Ensure spacing utilizes generous negative space, matching elegant Space Grotesk display headings with Inter sans-serif sizes.',
    completed: false,
    priority: 'high',
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1050).toISOString().split('T')[0], // 2 days in future
    dueTime: '14:30',
    category: 'Design',
    createdAt: new Date().toISOString(),
    pinned: true,
    favorite: true
  },
  {
    id: 'demo-2',
    title: 'Review checklist with project stakeholders',
    description: 'Go over the CRUD features, search capabilities, active filtering states, and client-side data persistence mechanisms.',
    completed: true,
    priority: 'medium',
    dueDate: new Date().toISOString().split('T')[0], // today
    dueTime: '09:00',
    category: 'Work',
    createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    favorite: true
  },
  {
    id: 'demo-3',
    title: 'Replenish organic grocery checklist',
    description: 'Restock fresh spinaches, avocados, blueberries, and walnuts for breakfast prep.',
    completed: false,
    priority: 'low',
    dueDate: '',
    category: 'Personal',
    createdAt: new Date(Date.now() - 7200000).toISOString() // 2 hours ago
  }
];

export default function App() {
  // Active logged-in user session state
  const [currentUser, setCurrentUser] = useState<{ email: string; name: string } | null>(() => {
    const email = localStorage.getItem('todo_current_user_email');
    const name = localStorage.getItem('todo_current_user_name');
    const remember = localStorage.getItem('todo_remember_session') === 'true';
    if (email && name && remember) {
      return { email, name };
    }
    return null;
  });

  // Profile Dropdown state
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Profile Settings Account Modal State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Settings Field states
  const [settingsName, setSettingsName] = useState('');
  const [settingsPassword, setSettingsPassword] = useState('');
  const [settingsPasswordConfirm, setSettingsPasswordConfirm] = useState('');
  const [showSettingsPass, setShowSettingsPass] = useState(false);

  // Theme Management
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem(THEME_KEY) as 'light' | 'dark') || 'light';
  });

  // Syncing Username of User
  const [userName, setUserName] = useState<string>(() => {
    const email = localStorage.getItem('todo_current_user_email');
    const name = localStorage.getItem('todo_current_user_name');
    const remember = localStorage.getItem('todo_remember_session') === 'true';
    if (email && name && remember) return name;
    return localStorage.getItem(USERNAME_KEY) || 'Productive Planner';
  });
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [tempUserName, setTempUserName] = useState(userName);

  // Active View Tab Selection: 'list' | 'calendar' | 'dashboard'
  const [activeTab, setActiveTab] = useState<'list' | 'calendar' | 'dashboard'>('list');

  // Todo Items State array (linked to dynamic user caches)
  const [todos, setTodos] = useState<Todo[]>(() => {
    const email = localStorage.getItem('todo_current_user_email');
    const remember = localStorage.getItem('todo_remember_session') === 'true';
    if (email && remember) {
      const userTasksKey = `todo_app_tasks_${email.toLowerCase()}`;
      try {
        const stored = localStorage.getItem(userTasksKey);
        if (stored) return JSON.parse(stored);
      } catch (e) {
        console.error('Error reading localStorage for user tasks', e);
      }
      return DEFAULT_DEMO_TODOS;
    }
    return [];
  });

  // Bulk selected items state
  const [bulkSelectedIds, setBulkSelectedIds] = useState<string[]>([]);

  // Toasts notifications trigger
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Confirmation Modal configuration
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: 'danger' | 'warning' | 'info';
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // Advanced Filtering States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Priority>('all');
  const [categoryFilter, setCategoryFilter] = useState('');
  
  // Sorting options
  const [sortBy, setSortBy] = useState<'createdAt' | 'dueDate' | 'priority' | 'title' | 'manual'>('manual');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Keep settings input fields updated and initialized upon settings loading
  useEffect(() => {
    if (currentUser) {
      setSettingsName(currentUser.name);
    }
  }, [isSettingsOpen, currentUser]);

  // Syncing with user email database when logged-in details adjust
  const handleLoginSuccess = (user: { email: string; name: string }) => {
    setCurrentUser(user);
    setUserName(user.name);
    
    // Load tasks for that user right away
    const userTasksKey = `todo_app_tasks_${user.email.toLowerCase()}`;
    const stored = localStorage.getItem(userTasksKey);
    if (stored) {
      try {
        setTodos(JSON.parse(stored));
      } catch {
        setTodos(DEFAULT_DEMO_TODOS);
      }
    } else {
      setTodos(DEFAULT_DEMO_TODOS);
    }
  };

  // Logout Trigger
  const handleLogout = () => {
    setIsProfileOpen(false);
    setModalConfig({
      isOpen: true,
      title: 'Sign Out Of SaaS Session?',
      message: `Are you sure you want to end your current session for "${currentUser?.name}"? Your agenda workspace and calendar tasks are safely cached.`,
      confirmText: 'Sign Out',
      cancelText: 'Cancel',
      type: 'warning',
      onConfirm: () => {
        localStorage.removeItem('todo_current_user_email');
        localStorage.removeItem('todo_current_user_name');
        localStorage.removeItem('todo_remember_session');
        setCurrentUser(null);
        setTodos([]);
        setBulkSelectedIds([]);
        addToast('Session logged out successfully. Goodbye!', 'info');
      }
    });
  };

  // Seed avatar color searcher
  const getUserAvatarColor = () => {
    if (!currentUser) return 'bg-sage-600';
    try {
      const stored = localStorage.getItem('todo_registered_users');
      if (stored) {
        const users = JSON.parse(stored);
        const match = users.find((u: any) => u.email.toLowerCase() === currentUser.email.toLowerCase());
        if (match && match.avatarColor) return match.avatarColor;
      }
    } catch {}
    return 'bg-sage-600';
  };

  // Retrieve user name initials
  const getUserInitials = () => {
    if (!userName) return 'SA';
    const split = userName.trim().split(' ');
    if (split.length >= 2) {
      return (split[0][0] + split[1][0]).toUpperCase();
    }
    return userName.substring(0, 2).toUpperCase();
  };

  // Submit profile settings
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!settingsName.trim()) {
      addToast('Profile identifier name cannot be empty', 'error');
      return;
    }

    // Attempt credential update
    try {
      const stored = localStorage.getItem('todo_registered_users');
      if (stored) {
        const users = JSON.parse(stored);
        
        let shouldUpdatePassword = false;
        if (settingsPassword) {
          if (settingsPassword.length < 6) {
            addToast('Password must be at least 6 characters.', 'error');
            return;
          }
          if (settingsPassword !== settingsPasswordConfirm) {
            addToast('Passwords field match fail.', 'error');
            return;
          }
          shouldUpdatePassword = true;
        }

        const updated = users.map((u: any) => {
          if (u.email.toLowerCase() === currentUser.email.toLowerCase()) {
            const result: any = { ...u, name: settingsName.trim() };
            if (shouldUpdatePassword) {
              result.passwordHash = settingsPassword;
            }
            return result;
          }
          return u;
        });

        localStorage.setItem('todo_registered_users', JSON.stringify(updated));
        
        // Update local memory state
        setUserName(settingsName.trim());
        const nextUser = { ...currentUser, name: settingsName.trim() };
        setCurrentUser(nextUser);
        localStorage.setItem('todo_current_user_name', settingsName.trim());

        addToast('Settings verified and saved successfully!', 'success');
        setIsSettingsOpen(false);
        setSettingsPassword('');
        setSettingsPasswordConfirm('');
      }
    } catch (err) {
      addToast('Error saving profile changes', 'error');
    }
  };

  // Persistence hooks & Theme application
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  // Tasks syncing effect per user
  useEffect(() => {
    if (currentUser) {
      const userTasksKey = `todo_app_tasks_${currentUser.email.toLowerCase()}`;
      localStorage.setItem(userTasksKey, JSON.stringify(todos));
    }
  }, [todos, currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(USERNAME_KEY, userName);
    }
  }, [userName, currentUser]);

  // Keyboard Shortcuts System Hook!
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Do not trigger if user is composing text inside details
      const activeEl = document.activeElement as HTMLElement | null;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable)) {
        return;
      }

      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        const mainInput = document.getElementById('new-todo-title-input');
        if (mainInput) {
          mainInput.focus();
          addToast('Form input focused! Write title...', 'info');
        }
      } else if (e.key === 'Escape') {
        setSearchQuery('');
        setCategoryFilter('');
        setPriorityFilter('all');
        setStatusFilter('all');
        addToast('Cleared all active query search states.', 'info');
      } else if (e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setActiveTab('dashboard');
        addToast('Switched to Performance Metrics Dashboard', 'info');
      } else if (e.key.toLowerCase() === 'l') {
        e.preventDefault();
        setActiveTab('list');
        addToast('Switched to Task Checklist View', 'info');
      } else if (e.key.toLowerCase() === 'c') {
        e.preventDefault();
        setActiveTab('calendar');
        addToast('Switched to Monthly Calendaring Grid', 'info');
      } else if (e.key.toLowerCase() === 't') {
        e.preventDefault();
        toggleTheme();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [theme]);

  // Toggle Theme helper
  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      addToast(`Switched to ${next === 'dark' ? 'Dark Matrix' : 'Light Minimalist'} mode`, 'info');
      return next;
    });
  };

  // Utility toast dispatcher
  const addToast = (
    message: string, 
    type: 'success' | 'info' | 'error' | 'delete', 
    onUndo?: () => void
  ) => {
    const newToast: Toast = {
      id: `${Date.now()}-${Math.random()}`,
      message,
      type,
      onUndo,
      duration: 4000
    };
    setToasts((prev) => [...prev, newToast]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Extract unique existing categories (non-empty & unique)
  const categories: string[] = Array.from(
    new Set(
      todos
        .map((t) => t.category)
        .filter((cat) => cat && cat.trim() !== '')
    )
  ).sort() as string[];

  // CRUD Operations: Create Action
  const addTodo = (data: { 
    title: string; 
    description: string; 
    priority: Priority; 
    dueDate: string; 
    dueTime: string; 
    category: string; 
  }) => {
    const newTodo: Todo = {
      id: `task-${Date.now()}`,
      title: data.title,
      description: data.description,
      completed: false,
      priority: data.priority,
      dueDate: data.dueDate,
      dueTime: data.dueTime,
      category: data.category,
      createdAt: new Date().toISOString(),
      pinned: false,
      favorite: false
    };

    setTodos((prev) => [newTodo, ...prev]);
    addToast(`Added "${newTodo.title}" successfully.`, 'success');
  };

  // CRUD Operations: Update Checklist Checkbox status
  const toggleComplete = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const toggledState = !t.completed;
          addToast(
            toggledState ? `Finished "${t.title}"! 🎉` : `Re-opened "${t.title}"`,
            toggledState ? 'success' : 'info'
          );
          return { ...t, completed: toggledState };
        }
        return t;
      })
    );
  };

  // CRUD Operations: Update Whole Todo Details
  const updateTodo = (id: string, updatedData: Partial<Todo>) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updatedData } : t))
    );
    addToast('Task details successfully updated.', 'success');
  };

  // CRUD Operations: Carbon Duplicate item
  const duplicateTodo = (id: string) => {
    const origin = todos.find((t) => t.id === id);
    if (!origin) return;

    const duplicate: Todo = {
      ...origin,
      id: `task-dup-${Date.now()}`,
      title: `${origin.title} (Copy)`,
      createdAt: new Date().toISOString(),
      pinned: false
    };

    // Insert directly below original item
    setTodos((prev) => {
      const idx = prev.findIndex((t) => t.id === id);
      if (idx === -1) return [duplicate, ...prev];
      const next = [...prev];
      next.splice(idx + 1, 0, duplicate);
      return next;
    });

    addToast(`Duplicated "${origin.title}" task.`, 'success');
  };

  // Bulk operation select togglers
  const toggleBulkSelect = (id: string) => {
    setBulkSelectedIds((prev) => 
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAllVisible = (visibleList: Todo[]) => {
    const visibleIds = visibleList.map((t) => t.id);
    const allChecked = visibleIds.every((id) => bulkSelectedIds.includes(id));
    if (allChecked) {
      setBulkSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setBulkSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  // Bulk action triggers: Complete everything currently checked
  const handleBulkCompleteSelected = () => {
    if (bulkSelectedIds.length === 0) return;
    setTodos((prev) => 
      prev.map((t) => bulkSelectedIds.includes(t.id) ? { ...t, completed: true } : t)
    );
    addToast(`Marked ${bulkSelectedIds.length} tasks as complete.`, 'success');
    setBulkSelectedIds([]);
  };

  // Bulk duplicate tasks selected
  const handleBulkDuplicateSelected = () => {
    if (bulkSelectedIds.length === 0) return;
    setTodos((prev) => {
      let updated = [...prev];
      bulkSelectedIds.forEach((id) => {
        const item = prev.find((t) => t.id === id);
        if (item) {
          const dup: Todo = {
            ...item,
            id: `task-dup-bulk-${Date.now()}-${Math.random()}`,
            title: `${item.title} (Copy)`,
            createdAt: new Date().toISOString(),
            pinned: false
          };
          updated.push(dup);
        }
      });
      return updated;
    });
    addToast(`Duplicated ${bulkSelectedIds.length} selected tasks.`, 'success');
    setBulkSelectedIds([]);
  };

  // Bulk select destroy
  const handleBulkDeleteSelected = () => {
    if (bulkSelectedIds.length === 0) return;
    setModalConfig({
      isOpen: true,
      title: 'Bulk Destroy Selected Cards?',
      message: `Are you sure you want to delete ${bulkSelectedIds.length} selected cards permanently?`,
      confirmText: 'Delete Group',
      cancelText: 'Cancel',
      type: 'danger',
      onConfirm: () => {
        setTodos((prev) => prev.filter((t) => !bulkSelectedIds.includes(t.id)));
        addToast(`Successfully removed ${bulkSelectedIds.length} items.`, 'info');
        setBulkSelectedIds([]);
      }
    });
  };

  // Complete absolutely everything in the systems database
  const handleCompleteAllTasksToggle = () => {
    setModalConfig({
      isOpen: true,
      title: 'Complete All Tasks?',
      message: `Are you sure you want to shift all ${todos.length} listed tasks to Completed status status?`,
      confirmText: 'Complete All',
      cancelText: 'Cancel',
      type: 'info',
      onConfirm: () => {
        setTodos((prev) => prev.map((t) => ({ ...t, completed: true })));
        addToast('All tasks updated to complete status.', 'success');
      }
    });
  };

  // Drag and Drop States & Callbacks
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  };

  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (dragOverId !== id) {
      setDragOverId(id);
    }
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedId || draggedId === targetId) {
      handleDragEnd();
      return;
    }

    // Auto-switch to manual order mode with a quick informational advice toast
    if (sortBy !== 'manual') {
      setSortBy('manual');
      addToast('List sorted to manual layout order.', 'info');
    }

    setTodos((prev) => {
      const draggedIndex = prev.findIndex((t) => t.id === draggedId);
      const targetIndex = prev.findIndex((t) => t.id === targetId);
      if (draggedIndex === -1 || targetIndex === -1) return prev;

      const updated = [...prev];
      const [movedItem] = updated.splice(draggedIndex, 1);
      updated.splice(targetIndex, 0, movedItem);
      return updated;
    });

    addToast('Tasks reordered successfully.', 'success');
    handleDragEnd();
  };

  // CRUD Operations: Delete item with Undo option support + Modal configuration
  const requestDeleteTodo = (id: string, title: string) => {
    setModalConfig({
      isOpen: true,
      title: 'Delete Task Permanent?',
      message: `Are you sure you want to permanently delete "${title}"? This cannot be reversed, but you can restore it using the Toast Undo trigger.`,
      confirmText: 'Delete Task',
      cancelText: 'Cancel',
      type: 'danger',
      onConfirm: () => {
        const index = todos.findIndex((t) => t.id === id);
        if (index === -1) return;
        const deleted = todos[index];

        setTodos((prev) => prev.filter((t) => t.id !== id));

        // Toast with Undo capabilities
        addToast(`Removed task "${deleted.title}"`, 'delete', () => {
          // Restore callback
          setTodos((prev) => {
            const restored = [...prev];
            restored.splice(index, 0, deleted);
            return restored;
          });
          addToast('Task restored successfully.', 'success');
        });
      }
    });
  };

  // Clear Completed helper command with Confirmation Modal Dialog option
  const requestClearCompleted = () => {
    const completedList = todos.filter((t) => t.completed);
    if (completedList.length === 0) return;

    setModalConfig({
      isOpen: true,
      title: 'Clear Completed Tasks?',
      message: `Are you sure you want to remove all ${completedList.length} completed tasks? Your task history will be cleared.`,
      confirmText: 'Clear All Completed',
      cancelText: 'Keep Tasks',
      type: 'warning',
      onConfirm: () => {
        setTodos((prev) => prev.filter((t) => !t.completed));
        addToast(`Cleared ${completedList.length} completed tasks.`, 'info');
      }
    });
  };

  // Pre-load original demo set in empty state
  const loadDemoData = () => {
    setTodos(DEFAULT_DEMO_TODOS);
    addToast('Loaded demonstration dataset.', 'success');
  };

  // Sorting weight helper
  const getPriorityWeightValue = (priority: Priority) => {
    if (priority === 'high') return 3;
    if (priority === 'medium') return 2;
    return 1;
  };

  // Filter & Sort Logic
  const filteredAndSortedTodos = todos
    .map((todo, index) => ({ todo, originalIndex: index }))
    .filter(({ todo }) => {
      // Status Filter
      if (statusFilter === 'active' && todo.completed) return false;
      if (statusFilter === 'completed' && !todo.completed) return false;
      if (statusFilter === 'pinned' && !todo.pinned) return false;
      if (statusFilter === 'favorite' && !todo.favorite) return false;

      // Priority Filter
      if (priorityFilter !== 'all' && todo.priority !== priorityFilter) return false;

      // Category Filter
      if (categoryFilter !== '' && todo.category !== categoryFilter) return false;

      // Search Filter matches title or description (case-insensitive)
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesTitle = todo.title.toLowerCase().includes(query);
        const matchesDescription = todo.description.toLowerCase().includes(query);
        return matchesTitle || matchesDescription;
      }

      return true;
    })
    .sort((itemA, itemB) => {
      // Float PINNED to the top of the list always, unless manual drag sorting is active!
      if (sortBy !== 'manual') {
        const pinA = itemA.todo.pinned ? 1 : 0;
        const pinB = itemB.todo.pinned ? 1 : 0;
        if (pinA !== pinB) {
          return pinB - pinA; // Pinned items first
        }
      }

      if (sortBy === 'manual') {
        return itemA.originalIndex - itemB.originalIndex;
      }

      const a = itemA.todo;
      const b = itemB.todo;
      let comparison = 0;

      if (sortBy === 'createdAt') {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else if (sortBy === 'dueDate') {
        if (!a.dueDate && !b.dueDate) comparison = 0;
        else if (!a.dueDate) return 1; // Unscheduled items end of list
        else if (!b.dueDate) return -1;
        else {
          comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
      } else if (sortBy === 'priority') {
        comparison = getPriorityWeightValue(a.priority) - getPriorityWeightValue(b.priority);
      } else if (sortBy === 'title') {
        comparison = a.title.localeCompare(b.title);
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    })
    .map(({ todo }) => todo);

  // Username submit handler
  const handleSaveUserName = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempUserName.trim()) {
      setUserName(tempUserName.trim());
      setIsEditingUser(false);
      addToast(`Identifier updated as "${tempUserName.trim()}"`, 'success');
    }
  };

  // Calendar View interactions
  const handleSelectCalendarDate = (dateStr: string) => {
    // Fill search bar with the selected date, or filter tasks showing items scheduled for that date
    setSearchQuery(dateStr);
    setActiveTab('list');
    addToast(`Filtering schedule elements on: ${dateStr}`, 'info');
  };

  const handleAddTaskOnCalendarDate = (dateStr: string) => {
    // Trigger focus to top form and preload date value
    const dateInput = document.getElementById('todo-due-input') as HTMLInputElement;
    if (dateInput) {
      dateInput.value = dateStr;
    }
    const formPanel = document.getElementById('new-todo-title-input');
    if (formPanel) {
      formPanel.focus();
    }
    // Scroll smoothly to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    addToast(`Scheduled new task template on ${dateStr}`, 'info');
  };

  if (!currentUser) {
    return (
      <>
        <AuthScreen 
          onLoginSuccess={handleLoginSuccess} 
          addToast={addToast} 
        />
        <ToastNotification toasts={toasts} removeToast={removeToast} />
      </>
    );
  }

  return (
    <div id="todo-app-root" className="relative min-h-screen py-6 sm:py-10 px-4 sm:px-6 lg:px-8 font-sans antialiased text-slate-805 dark:text-slate-105 flex items-start justify-center transition-colors duration-500">
      
      {/* Vibrant Sage & Forest Gradient Background Spotlights matching attached image color theme */}
      <div className="fixed inset-0 -z-10 overflow-hidden" id="ambient-blobs-layer">
        <div className="absolute inset-0 bg-cream-50 dark:bg-[#0c0f0d] transition-colors duration-500" />
        
        {/* Soft floating blur circles (Sage Green -> Olive -> Forest Green) */}
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[50%] rounded-full bg-sage-200/35 dark:bg-forest-900/15 blur-[120px] animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute bottom-[20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-sage-300/25 dark:bg-[#1a2b21]/15 blur-[130px] animate-pulse" style={{ animationDuration: '10s', animationDelay: '2s' }} />
        <div className="absolute top-[35%] right-[25%] w-[40%] h-[40%] rounded-full bg-cream-200/40 dark:bg-forest-950/20 blur-[110px] animate-pulse" style={{ animationDuration: '12s', animationDelay: '4s' }} />
      </div>

      <motion.div 
        id="todo-app-container"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="max-w-5xl w-full backdrop-blur-md bg-white/75 dark:bg-slate-900/60 border border-cream-200 dark:border-gray-800/45 rounded-3xl p-5 sm:p-8 shadow-2xl"
      >
        
        {/* Navigation / Brand Header */}
        <header id="todo-brand-header" className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-6 border-b border-cream-205 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-tr from-sage-600 via-sage-500 to-forest-650 rounded-2xl text-white shadow-lg shadow-sage-505/10" id="app-brand-logo-container">
              <CheckSquare className="w-6.5 h-6.5" id="app-logo" />
            </div>
            <div className="text-left">
              <h1 id="app-main-title" className="text-xl sm:text-2xl font-black tracking-tight font-display text-forest-950 dark:text-neutral-50 flex items-center gap-2">
                ORGANIZER <span className="text-[9px] bg-sage-600 text-white font-extrabold px-2 py-0.5 rounded tracking-widest leading-none uppercase">SAAS LEVEL</span>
              </h1>
              <p id="app-main-subtitle" className="text-slate-450 dark:text-slate-450 text-xs font-semibold">Workspace scheduling, metrics & calendar planner</p>
            </div>
          </div>

          {/* User Profile Dropdown & Theme Toggle */}
          <div id="controls-tray" className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end relative">
            
            {/* Dark Mode Theme Toggle switcher */}
            <button
              id="theme-toggle-btn"
              onClick={toggleTheme}
              className="p-2 w-9 h-9 flex items-center justify-center rounded-xl bg-white/40 dark:bg-gray-800/40 border border-slate-100 dark:border-gray-800 text-slate-600 dark:text-slate-300 hover:text-sage-600 dark:hover:text-sage-400 hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-xs"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {/* Profile Dropdown container */}
            <div className="relative" id="profile-dropdown-outer">
              <button
                id="profile-dropdown-trigger"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white/50 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-900 border border-slate-105 dark:border-gray-800 transition-all duration-200 cursor-pointer text-left select-none group"
              >
                {/* Dynamically colored user avatar */}
                <div className={`w-6 h-6 rounded-lg ${getUserAvatarColor()} text-white flex items-center justify-center font-bold text-[10px] shadow-sm tracking-normal`}>
                  {getUserInitials()}
                </div>
                
                <div className="hidden md:block">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-none group-hover:text-sage-700 dark:group-hover:text-sage-300">
                    {userName}
                  </p>
                  <p className="text-[9px] text-slate-400 dark:text-slate-500 font-semibold leading-none mt-0.5">
                    {currentUser?.email}
                  </p>
                </div>
                
                <span className="text-slate-400 dark:text-slate-500 text-[10px] ml-1 select-none group-hover:translate-y-0.5 transition-transform">▼</span>
              </button>

              <AnimatePresence>
                {isProfileOpen && (
                  <>
                    {/* Click backdrop to close */}
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setIsProfileOpen(false)} 
                    />

                    {/* Popover Card */}
                    <motion.div
                      id="profile-dropdown-menu"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2.5 w-64 bg-white dark:bg-slate-900 rounded-2xl border border-slate-105 dark:border-gray-800 shadow-xl z-50 overflow-hidden text-left"
                    >
                      {/* Dropdown Header section */}
                      <div className="p-4 bg-gradient-to-br from-sage-50 to-cream-200 dark:from-slate-900 dark:to-slate-850 border-b border-cream-200 dark:border-gray-800 flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl ${getUserAvatarColor()} text-white flex items-center justify-center font-bold text-sm shadow-md`}>
                          {getUserInitials()}
                        </div>
                        <div>
                          <p className="text-xs font-black text-forest-900 dark:text-cream-50 leading-tight">
                            {userName}
                          </p>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium truncate max-w-[150px]">
                            {currentUser?.email}
                          </p>
                        </div>
                      </div>

                      {/* Welcome banner message */}
                      <div className="px-4 py-2 bg-sage-50/60 dark:bg-slate-850/40 border-b border-slate-101 dark:border-gray-800/80">
                        <p className="text-[10px] text-sage-700 dark:text-sage-400 font-bold tracking-wide flex items-center gap-1">
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Simulated SaaS Session Active</span>
                        </p>
                      </div>

                      {/* Dropdown menu options links */}
                      <div className="p-2 space-y-1">
                        
                        <button
                          type="button"
                          id="settings-trigger-btn"
                          onClick={() => {
                            setIsProfileOpen(false);
                            setIsSettingsOpen(true);
                          }}
                          className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-sage-700 dark:hover:text-sage-305 transition-colors cursor-pointer flex items-center gap-2"
                        >
                          <UserCog className="w-4 h-4 text-slate-400 shrink-0" />
                          <span>Account Settings</span>
                        </button>

                        <button
                          type="button"
                          id="logout-trigger-btn"
                          onClick={handleLogout}
                          className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-rose-600 dark:text-rose-450 hover:bg-rose-50/55 dark:hover:bg-rose-950/20 transition-colors cursor-pointer flex items-center gap-2"
                        >
                          <LogOut className="w-4 h-4 shrink-0" />
                          <span>Log out Workspace</span>
                        </button>

                      </div>

                      <div className="bg-slate-50/80 dark:bg-slate-950/40 px-3.5 py-2 border-t border-slate-100 dark:border-gray-850 text-center">
                        <span className="text-[9px] text-slate-400 font-extrabold tracking-wider uppercase">
                          SaaS Client Profile Storage
                        </span>
                      </div>

                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

          </div>
        </header>

        {/* Dynamic visual tab switcher layout controls: List, Monthly Calendar, Productivity Stats */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100/70 dark:bg-slate-800/30 rounded-2xl mb-6 shadow-inner" id="app-view-tab-selector">
          <button
            type="button"
            id="tab-btn-list"
            onClick={() => setActiveTab('list')}
            className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'list'
                ? 'bg-white dark:bg-gray-900 text-sage-600 dark:text-sage-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-amber-500'
            }`}
          >
            <ListTodo className="w-4 h-4" />
            <span>Task Checklist</span>
          </button>
          <button
            type="button"
            id="tab-btn-calendar"
            onClick={() => setActiveTab('calendar')}
            className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'calendar'
                ? 'bg-white dark:bg-gray-900 text-sage-600 dark:text-sage-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-green-500'
            }`}
          >
            <CalendarIcon className="w-4 h-4" />
            <span>Plan Calendar</span>
          </button>
          <button
            type="button"
            id="tab-btn-dashboard"
            onClick={() => setActiveTab('dashboard')}
            className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-white dark:bg-gray-900 text-sage-600 dark:text-sage-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-pink-500'
            }`}
          >
            <BarChart2 className="w-4 h-4" />
            <span>Milestones & Metrics</span>
          </button>
        </div>

        {/* Keyboard Shortcut Guidelines drawer */}
        <div className="mb-6 flex flex-wrap gap-2 text-[9px] font-bold text-slate-400 dark:text-slate-500 bg-slate-55/20 dark:bg-gray-900/10 py-1.5 px-3 rounded-lg border border-slate-100/40 dark:border-gray-800/30 items-center">
          <Keyboard className="w-3.5 h-3.5 text-sage-500 shrink-0" />
          <span className="uppercase mr-1.5">Shortcuts:</span>
          <span><kbd className="bg-slate-100 dark:bg-slate-800 px-1 rounded text-[8px] border border-slate-200/50 dark:border-slate-700 font-mono">N</kbd> Create New Task</span>
          <span>•</span>
          <span><kbd className="bg-slate-100 dark:bg-slate-800 px-1 rounded text-[8px] border border-slate-200/50 dark:border-slate-700 font-mono">T</kbd> Toggle Dark/Light</span>
          <span>•</span>
          <span><kbd className="bg-slate-100 dark:bg-slate-800 px-1 rounded text-[8px] border border-slate-200/50 dark:border-slate-700 font-mono">L</kbd> Task List</span>
          <span>•</span>
          <span><kbd className="bg-slate-100 dark:bg-slate-800 px-1 rounded text-[8px] border border-slate-200/50 dark:border-slate-700 font-mono">C</kbd> Plan Calendar</span>
          <span>•</span>
          <span><kbd className="bg-slate-100 dark:bg-slate-800 px-1 rounded text-[8px] border border-slate-200/50 dark:border-slate-700 font-mono">D</kbd> Metrics Dashboard</span>
          <span>•</span>
          <span><kbd className="bg-slate-100 dark:bg-slate-800 px-1 rounded text-[8px] border border-slate-200/50 dark:border-slate-700 font-mono">ESC</kbd> Clear Filters</span>
        </div>

        {/* Content Tabs Wrapper */}
        <div id="active-tabs-content">
          <AnimatePresence mode="wait">
            {activeTab === 'list' && (
              <motion.div
                key="list-tab-content"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                id="tab-content-list"
              >
                {/* Form to submit additions */}
                <TodoForm addTodo={addTodo} categories={categories} />

                {/* Filters, search selectors */}
                <FilterControls
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  statusFilter={statusFilter}
                  setStatusFilter={setStatusFilter}
                  priorityFilter={priorityFilter}
                  setPriorityFilter={setPriorityFilter}
                  categoryFilter={categoryFilter}
                  setCategoryFilter={setCategoryFilter}
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                  sortOrder={sortOrder}
                  setSortOrder={setSortOrder}
                  categories={categories}
                />

                {/* Bulk Actions Menu & Status bar */}
                {todos.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-sage-50/20 dark:bg-slate-900/40 p-3 rounded-2xl border border-sage-100/30 dark:border-gray-800 mb-4 text-xs font-semibold">
                    
                    {/* Select All Visible toggle button */}
                    <button
                      type="button"
                      id="bulk-toggle-all-button"
                      onClick={() => handleSelectAllVisible(filteredAndSortedTodos)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-sage-400 dark:border-slate-800 dark:text-slate-350 text-slate-550 cursor-pointer hover:bg-white dark:hover:bg-slate-850 flex items-center gap-1 bg-white/50 dark:bg-slate-900/60"
                    >
                      <input 
                        type="checkbox" 
                        checked={filteredAndSortedTodos.length > 0 && filteredAndSortedTodos.every(t => bulkSelectedIds.includes(t.id))}
                        onChange={() => {}} // Controlled by button onClick
                        className="mr-1 pointer-events-none" 
                      />
                      <span>Visible Toggle All</span>
                    </button>

                    {/* Left stats summary indicating active bulk length */}
                    <div className="text-slate-500 dark:text-slate-450 font-semibold" id="bulk-selection-count-indicator">
                      {bulkSelectedIds.length > 0 ? (
                        <span className="text-sage-600 dark:text-sage-400 font-black">
                          {bulkSelectedIds.length} cards selected. apply:
                        </span>
                      ) : (
                        <span>Bulk actions: Check card handlebars to trigger group events.</span>
                      )}
                    </div>

                    {/* Grid of group event buttons */}
                    <div className="flex flex-wrap items-center gap-1.5" id="bulk-actions-actions-group">
                      {bulkSelectedIds.length > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={handleBulkCompleteSelected}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white p-1.5 rounded-lg flex items-center gap-1 cursor-pointer active:scale-95 px-2.5 text-[11px] font-bold"
                            title="Complete all selected tasks"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Complete</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleBulkDuplicateSelected}
                            className="bg-sage-500 hover:bg-sage-600 text-white p-1.5 rounded-lg flex items-center gap-1 cursor-pointer active:scale-95 px-2.5 text-[11px] font-bold"
                            title="Duplicate selected cards"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleBulkDeleteSelected}
                            className="bg-rose-500 hover:bg-rose-600 text-white p-1.5 rounded-lg flex items-center gap-1 cursor-pointer active:scale-95 px-2.5 text-[11px] font-bold"
                            title="Delete all selected cards"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Trash</span>
                          </button>
                        </>
                      )}

                      {/* Standalone non-selection actions */}
                      <button
                        type="button"
                        onClick={handleCompleteAllTasksToggle}
                        className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-650 p-1.5 rounded-lg flex items-center gap-1 cursor-pointer dark:bg-gray-850 dark:border-gray-800 dark:text-slate-400 font-bold px-2.5 text-[11px] transition-all"
                      >
                        Complete All List
                      </button>
                    </div>

                  </div>
                )}

                {/* Checklist list itself */}
                <main id="tasks-list-main-section" className="mt-4">
                  <div className="flex justify-between items-center mb-4" id="list-header-bar">
                    <h2 id="list-header-heading" className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <ListTodo className="w-4 h-4 text-sage-500" />
                      <span>Visible Schedule Tasks ({filteredAndSortedTodos.length})</span>
                    </h2>

                    {todos.some(t => t.completed) && statusFilter !== 'active' && (
                      <button
                        id="clear-completed-btn"
                        type="button"
                        onClick={requestClearCompleted}
                        className="text-[10px] font-bold text-rose-500 dark:text-rose-400 hover:text-white hover:bg-rose-500 bg-rose-50/50 hover:bg-rose-50 rounded-lg px-2.5 py-1.5 border border-rose-100 dark:border-rose-900/40 transition-all cursor-pointer active:scale-95"
                      >
                        Clear Completed History
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col gap-3.5">
                    <AnimatePresence mode="popLayout">
                      {filteredAndSortedTodos.length > 0 ? (
                        filteredAndSortedTodos.map((todo) => (
                          <TodoItem
                            key={todo.id}
                            todo={todo}
                            toggleComplete={toggleComplete}
                            deleteTodo={(id) => requestDeleteTodo(id, todo.title)}
                            updateTodo={updateTodo}
                            duplicateTodo={duplicateTodo}
                            onDragStart={handleDragStart}
                            onDragOver={handleDragOver}
                            onDragEnd={handleDragEnd}
                            onDrop={handleDrop}
                            isDraggingThis={draggedId === todo.id}
                            isDragOverThis={dragOverId === todo.id}
                            isBulkSelected={bulkSelectedIds.includes(todo.id)}
                            toggleBulkSelect={toggleBulkSelect}
                          />
                        ))
                      ) : (
                        /* Empty state screens */
                        <motion.div
                          id="empty-list-card"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="bg-white/50 backdrop-blur-xs dark:bg-gray-905/20 border border-slate-100 dark:border-gray-800 rounded-2xl p-10 text-center shadow-xs"
                        >
                          {todos.length === 0 ? (
                            <div id="no-tasks-state">
                              <div className="mx-auto w-14 h-14 bg-sage-50 dark:bg-sage-955/30 rounded-2xl flex items-center justify-center text-sage-500 dark:text-sage-400 mb-4" id="empty-icon-box">
                                <CheckSquare className="w-7 h-7" />
                              </div>
                              <h3 className="text-lg font-bold font-display text-slate-800 dark:text-slate-200" id="empty-state-title">
                                Your list is completely clear!
                              </h3>
                              <p className="text-slate-400 dark:text-slate-500 text-sm mt-1.5 max-w-sm mx-auto" id="empty-state-desc">
                                Enjoy the peace, or start organizing your schedule by configuring task cards from the form above.
                              </p>
                              <button
                                id="load-demo-btn"
                                onClick={loadDemoData}
                                className="mt-5 px-4 py-2 bg-sage-50 hover:bg-sage-100 shadow-xs hover:text-sage-705 border border-sage-100 text-sage-600 dark:bg-sage-955/20 dark:border-sage-900/40 dark:text-sage-400 dark:hover:bg-sage-955/40 font-bold text-xs rounded-xl transition-all inline-flex items-center gap-1.5 cursor-pointer active:scale-95"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                Load Sample Guidelines & Tasks
                              </button>
                            </div>
                          ) : (
                            <div id="no-filtered-results-state">
                              <div className="mx-auto w-14 h-14 bg-slate-50 dark:bg-gray-800/40 border border-slate-100 dark:border-gray-800 rounded-2xl flex items-center justify-center text-slate-400 mb-4" id="filtered-empty-icon-box">
                                <Info className="w-6 h-6" />
                              </div>
                              <h3 className="text-lg font-bold font-display text-slate-800 dark:text-slate-200" id="empty-filtered-title">
                                No results match your criteria
                              </h3>
                              <p className="text-slate-400 dark:text-slate-500 text-sm mt-1.5 max-w-sm mx-auto" id="empty-filtered-desc">
                                Try clearing search terms, removing priority filters, or resetting category selections to retrieve your tasks.
                              </p>
                              <button
                                id="reset-all-filters-shortcut"
                                onClick={() => {
                                  setSearchQuery('');
                                  setPriorityFilter('all');
                                  setCategoryFilter('');
                                  setStatusFilter('all');
                                }}
                                className="mt-5 px-4 py-2 bg-slate-105 dark:bg-gray-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-gray-700 font-bold text-xs rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 active:scale-95"
                              >
                                Reset Search & Filters
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </main>
              </motion.div>
            )}

            {activeTab === 'calendar' && (
              <motion.div
                key="calendar-tab-content"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                id="tab-content-calendar"
              >
                {/* Visual Google-like Monthly Calendar Grid Component */}
                <CalendarView 
                  todos={todos}
                  onSelectDate={handleSelectCalendarDate}
                  onAddTaskOnDate={handleAddTaskOnCalendarDate}
                />
              </motion.div>
            )}

            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard-tab-content"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                id="tab-content-dashboard"
              >
                {/* Gamified Milestone Achievements + Stats Metric Workspace component */}
                <ProductivityDashboard 
                  todos={todos}
                  userName={userName}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Global Toast notifications overlay */}
        <ToastNotification toasts={toasts} removeToast={removeToast} />

        {/* Confirmation Modal component */}
        <ConfirmationModal
          isOpen={modalConfig.isOpen}
          title={modalConfig.title}
          message={modalConfig.message}
          confirmText={modalConfig.confirmText}
          cancelText={modalConfig.cancelText}
          type={modalConfig.type}
          onClose={() => setModalConfig((prev) => ({ ...prev, isOpen: false }))}
          onConfirm={modalConfig.onConfirm}
        />

        {/* Account Settings Modal */}
        <AnimatePresence>
          {isSettingsOpen && (
            <div id="settings-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
              
              {/* Blur backdrop overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSettingsOpen(false)}
                className="absolute inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-xs"
              />

              {/* Settings Card */}
              <motion.div
                id="settings-card"
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="bg-white dark:bg-slate-900 border border-slate-105 dark:border-gray-800 rounded-3xl w-full max-w-lg p-6 md:p-8 shadow-2xl z-10 overflow-hidden relative"
              >
                {/* Close Button */}
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(false)}
                  className="absolute top-4 right-4 p-2 text-slate-450 hover:text-slate-650 dark:hover:text-slate-100 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  ✕
                </button>

                <div className="text-left mb-6">
                  <span className="text-[10px] text-sage-605 dark:text-sage-400 font-extrabold uppercase tracking-widest flex items-center gap-1.5 text-sage-600">
                    <UserCog className="w-3.5 h-3.5" />
                    Account Settings
                  </span>
                  <h3 className="text-xl font-black text-slate-800 dark:text-neutral-50 tracking-tight font-display mt-0.5">
                    Configure Workspace Profile
                  </h3>
                  <p className="text-slate-450 dark:text-slate-500 text-xs font-semibold leading-relaxed">
                    Adjust name identifiers, change password credentials, or reset simulated sandbox parameters.
                  </p>
                </div>

                <form onSubmit={handleSaveSettings} className="space-y-4 text-left">
                  
                  {/* Readonly Email profile ID */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">
                      Account Email (Primary Identifier)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4 text-slate-400" />
                      </div>
                      <input
                        type="email"
                        disabled
                        value={currentUser?.email || ''}
                        className="w-full pl-10 pr-4 py-2.5 text-xs text-slate-450 bg-slate-50 dark:bg-slate-850 dark:border-gray-800 border rounded-xl select-none cursor-not-allowed opacity-80"
                      />
                    </div>
                  </div>

                  {/* Name editable field */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">
                      Full Client Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <User className="w-4 h-4 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        required
                        value={settingsName}
                        onChange={(e) => setSettingsName(e.target.value)}
                        placeholder="Your full name identifier"
                        className="w-full pl-10 pr-4 py-2.5 text-xs text-slate-850 dark:text-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-gray-800 focus:border-sage-550 rounded-xl outline-hidden focus:ring-2 focus:ring-sage-200 transition-all font-semibold"
                      />
                    </div>
                  </div>

                  {/* Password Modification block */}
                  <div className="border-t border-slate-100 dark:border-gray-850 pt-4 mt-2">
                    <p className="text-xs font-bold text-slate-705 dark:text-slate-205 mb-2">
                      Adjust Passcode Credentials (Optional)
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">
                          Configure Password
                        </label>
                        <div className="relative">
                          <input
                            type={showSettingsPass ? 'text' : 'password'}
                            value={settingsPassword}
                            onChange={(e) => setSettingsPassword(e.target.value)}
                            placeholder="Min 6 characters"
                            className="w-full px-3.5 py-2 text-xs text-slate-850 dark:text-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-gray-800 rounded-xl outline-hidden focus:border-sage-550 focus:ring-2 focus:ring-sage-200 transition-all font-semibold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">
                          Verify Password
                        </label>
                        <div className="relative">
                          <input
                            type={showSettingsPass ? 'text' : 'password'}
                            value={settingsPasswordConfirm}
                            onChange={(e) => setSettingsPasswordConfirm(e.target.value)}
                            placeholder="Type again"
                            className="w-full px-3.5 py-2 text-xs text-slate-850 dark:text-slate-100 dark:bg-slate-850 border border-slate-205 dark:border-gray-800 rounded-xl outline-hidden focus:border-sage-550 focus:ring-2 focus:ring-sage-200 transition-all font-semibold"
                          />
                        </div>
                      </div>
                    </div>

                    <label className="flex items-center gap-1.5 mt-2.5 cursor-pointer text-[10px] font-bold text-slate-400 hover:text-slate-650 select-none">
                      <input
                        type="checkbox"
                        checked={showSettingsPass}
                        onChange={(e) => setShowSettingsPass(e.target.checked)}
                        className="w-3.5 h-3.5 rounded-xs focus:ring-sage-500 accent-sage-600"
                      />
                      <span>Show password characters</span>
                    </label>
                  </div>

                  {/* Sandbox reset database feature */}
                  <div className="bg-amber-50/50 dark:bg-amber-955/10 border border-amber-100 dark:border-amber-900/30 p-3 rounded-2xl">
                    <p className="text-[10px] font-black text-amber-800 dark:text-amber-450 uppercase tracking-widest leading-none">
                      SANDBOX TROUBLESHOOTING:
                    </p>
                    <p className="text-[9px] text-amber-700 dark:text-amber-500 leading-normal mt-1">
                      Experiencing system clutter? Resetting database returns sample planner task elements to demonstration specs.
                    </p>
                    <button
                      type="button"
                      id="reset-sandbox-key-btn"
                      onClick={() => {
                        setTodos(DEFAULT_DEMO_TODOS);
                        addToast('Sandbox database resynchronized to demo layout checklist!', 'success');
                      }}
                      className="mt-2 text-[9px] bg-white dark:bg-slate-805 hover:bg-amber-50 dark:hover:bg-amber-900 border border-amber-200 dark:border-amber-900/30 text-amber-700 dark:text-amber-400 font-extrabold px-2.5 py-1 rounded-lg transition-all cursor-pointer active:scale-95"
                    >
                      Restore Demo Checklist
                    </button>
                  </div>

                  {/* Submission triggers */}
                  <div className="flex gap-2.5 pt-4 border-t border-slate-100 dark:border-gray-800">
                    <button
                      type="button"
                      onClick={() => setIsSettingsOpen(false)}
                      className="flex-1 py-1.5 rounded-xl text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 border border-slate-150 dark:border-gray-800 cursor-pointer text-center"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      id="save-settings-btn"
                      className="flex-1 py-1.5 rounded-xl text-xs font-black text-white bg-sage-600 hover:bg-sage-700 cursor-pointer shadow-lg shadow-sage-650/10 text-center"
                    >
                      Save Configuration
                    </button>
                  </div>

                </form>

              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
