'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface CalibrationHelperProps {
  visible: boolean;
  message: string;
}

export function CalibrationHelper({ visible, message }: CalibrationHelperProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -8, height: 0 }}
          animate={{ opacity: 1, y: 0, height: 'auto' }}
          exit={{ opacity: 0, y: -8, height: 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden mx-5 mb-2"
        >
          <div className="flex items-center gap-3 rounded-xl bg-amber-500/8 border border-amber-500/15 px-4 py-3">
            <motion.span
              animate={{ rotate: [0, 30, -30, 15, -15, 0] }}
              transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
              className="text-lg flex-shrink-0"
            >
              ∞
            </motion.span>
            <p className="text-[11px] text-amber-400/80 leading-snug">{message}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
