import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose?: () => void;
  children: ReactNode;
  closable?: boolean;
  width?: number;
}

export function Modal({ open, onClose, children, closable = true, width = 460 }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => closable && onClose?.()} />
          <motion.div
            className="card relative z-10 w-full overflow-hidden p-6"
            style={{ maxWidth: width }}
            initial={{ scale: 0.92, y: 16, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            {closable && onClose && (
              <button
                onClick={onClose}
                className="absolute right-4 top-4 rounded-full p-1.5 text-subtle transition-colors hover:bg-surface2 hover:text-ink"
              >
                <X size={20} />
              </button>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
