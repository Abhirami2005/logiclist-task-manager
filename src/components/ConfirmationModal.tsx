/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'danger',
}: ConfirmationModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div id="confirmation-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            id="confirmation-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
          />

          {/* Modal Content */}
          <motion.div
            id="confirmation-modal-box"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="relative bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 dark:border-gray-800/80 z-10 overflow-hidden"
          >
            {/* Design accents */}
            <div className={`absolute top-0 left-0 right-0 h-1.5 ${
              type === 'danger' ? 'bg-rose-500' : type === 'warning' ? 'bg-amber-500' : 'bg-sage-600'
            }`} />

            <button
              id="confirmation-modal-close-btn"
              onClick={onClose}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex gap-4 items-start text-left mt-2">
              <div className={`p-3 rounded-xl shrink-0 ${
                type === 'danger' 
                  ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400' 
                  : type === 'warning' 
                    ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400' 
                    : 'bg-sage-55/70 text-sage-700 dark:bg-sage-950/35 dark:text-sage-300'
              }`}>
                <AlertTriangle className="w-6 h-6" />
              </div>

              <div>
                <h3 id="confirmation-modal-title" className="text-lg font-bold font-display text-slate-900 dark:text-slate-100">
                  {title}
                </h3>
                <p id="confirmation-modal-msg" className="text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  {message}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-50 dark:border-gray-800/40">
              <button
                id="confirmation-modal-cancel"
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {cancelText}
              </button>
              <button
                id="confirmation-modal-confirm"
                type="button"
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className={`px-4 py-2 text-xs font-bold rounded-lg text-white transition-all cursor-pointer active:scale-95 ${
                  type === 'danger' 
                    ? 'bg-rose-600 hover:bg-rose-700' 
                    : type === 'warning' 
                      ? 'bg-amber-600 hover:bg-amber-700' 
                      : 'bg-sage-600 hover:bg-sage-700'
                }`}
              >
                {confirmText}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
