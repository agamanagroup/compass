'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface Props { visible: boolean; message: string; }

export function CalibrationHelper({ visible, message }: Props) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.25 }}
          style={{ overflow: 'hidden', marginBottom: 8 }}
        >
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: 'rgba(245, 158, 11, 0.08)',
            border: '1px solid rgba(245, 158, 11, 0.2)',
            borderRadius: 12,
            padding: '10px 12px',
          }}>
            <motion.span
              animate={{ rotate: [0, 180, 360, 540, 720] }}
              transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              style={{ fontSize: 18, flexShrink: 0 }}
            >
              ∞
            </motion.span>
            <p style={{ fontSize: 11, color: 'rgba(245,158,11,0.85)', lineHeight: 1.4 }}>
              {message}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
