'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface InstallPromptProps {
  onInstall: () => void;
  t: (key: string) => string;
}

export function InstallPrompt({ onInstall, t }: InstallPromptProps) {
  const [dismissed, setDismissed] = useState(false);

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed bottom-6 left-4 right-4 z-50"
        >
          <div className="bg-[#1a1a1e] border border-[#2a2a30] rounded-2xl p-4 shadow-2xl shadow-black/60">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#4a6f50] flex items-center justify-center flex-shrink-0 text-xl">
                🧭
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[#f5f2eb] text-sm font-semibold mb-0.5">{t('install.prompt')}</p>
                <p className="text-[#6b7b6e] text-xs leading-snug">{t('install.description')}</p>
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={onInstall}
                className="flex-1 py-2.5 rounded-xl bg-[#4a6f50] text-[#f5f2eb] text-sm font-medium"
              >
                {t('install.install')}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => setDismissed(true)}
                className="flex-1 py-2.5 rounded-xl bg-[#242428] text-[#6b7b6e] text-sm"
              >
                {t('install.later')}
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
