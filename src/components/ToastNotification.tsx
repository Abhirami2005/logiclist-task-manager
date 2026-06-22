/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, Info, Undo2, X } from 'lucide-react';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error' | 'delete';
  duration?: number;
  onUndo?: () => void;
}

interface ToastNotificationProps {
  toasts: Toast[];
  removeToast: (id: string) => void;
}

export default function ToastNotification({ toasts, removeToast }: ToastNotificationProps) {
  return (
    <div 
      id="toast-container"
      className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full sm:w-[380px] px-4 sm:px-0"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem 
            key={toast.id} 
            toast={toast} 
            onClose={() => removeToast(toast.id)} 
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastItem({ toast, onClose }: { key?: string; toast: Toast; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, toast.duration || 4000);

    return () => clearTimeout(timer);
  }, [toast, onClose]);

  const getStyleAndIcon = () => {
    switch (toast.type) {
      case 'success':
        return {
          bg: 'bg-emerald-50 border-emerald-100 dark:bg-emerald-950/20 dark:border-emerald-800/30',
          text: 'text-emerald-800 dark:text-emerald-300',
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" id="toast-icon-success" />,
        };
      case 'error':
        return {
          bg: 'bg-rose-50 border-rose-100 dark:bg-rose-950/20 dark:border-rose-800/30',
          text: 'text-rose-800 dark:text-rose-300',
          icon: <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" id="toast-icon-error" />,
        };
      case 'delete':
        return {
          bg: 'bg-gray-900 border-gray-800 dark:bg-gray-950 dark:border-gray-900',
          text: 'text-gray-100 dark:text-gray-200',
          icon: <Info className="w-5 h-5 text-amber-400 shrink-0" id="toast-icon-delete" />,
        };
      case 'info':
      default:
        return {
          bg: 'bg-sage-50 border-sage-100 dark:bg-sage-950/20 dark:border-sage-800/30',
          text: 'text-sage-800 dark:text-sage-300',
          icon: <Info className="w-5 h-5 text-sage-600 dark:text-sage-400 shrink-0" id="toast-icon-info" />,
        };
    }
  };

  const config = getStyleAndIcon();

  return (
    <motion.div
      id={`toast-item-${toast.id}`}
      layout
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, y: 15 }}
      transition={{ type: 'spring', damping: 25, stiffness: 350 }}
      className={`flex items-center justify-between p-4 rounded-xl border shadow-lg ${config.bg} backdrop-blur-sm`}
    >
      <div className="flex items-center gap-3 mr-3 min-w-0">
        {config.icon}
        <p className={`text-sm font-medium leading-normal ${config.text} truncate`} id={`toast-msg-${toast.id}`}>
          {toast.message}
        </p>
      </div>
      
      <div className="flex items-center gap-2 shrink-0">
        {toast.onUndo && (
          <button
            id={`toast-undo-btn-${toast.id}`}
            onClick={() => {
              if (toast.onUndo) toast.onUndo();
              onClose();
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors duration-150 active:scale-95 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Undo
          </button>
        )}
        <button
          id={`toast-close-btn-${toast.id}`}
          onClick={onClose}
          className={`p-1 rounded-md opacity-60 hover:opacity-100 transition-opacity cursor-pointer ${
            toast.type === 'delete' ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:bg-black/5 dark:hover:bg-white/5'
          }`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}
