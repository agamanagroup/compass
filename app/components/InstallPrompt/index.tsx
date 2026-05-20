'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props { onInstall: () => void; t: (key: string) => string; }

export function InstallPrompt({ onInstall, t }: Props) {
  const [dismissed, setDismissed] = useState(false);

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          style={{
            position: 'fixed', bottom: 24, left: 12, right: 12, zIndex: 50,
          }}
        >
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 18,
            padding: 14,
            boxShadow: '0 12px 40px rgba(0,0,0,0.3)',
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
              <div style={{
                width: 42, height: 42, borderRadius: 12,
                background: '#01473A',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 22, flexShrink: 0,
              }}>🧭</div>
              <div>
                <p style={{ color: 'var(--text-hero)', fontWeight: 600, fontSize: 14, marginBottom: 3 }}>
                  {t('install.prompt')}
                </p>
                <p style={{ color: 'var(--text-muted)', fontSize: 12, lineHeight: 1.4 }}>
                  {t('install.description')}
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <motion.button whileTap={{ scale: 0.96 }} onClick={onInstall}
                style={{
                  flex: 1, padding: '11px 0', borderRadius: 12,
                  background: '#01473A', color: '#fff',
                  fontWeight: 600, fontSize: 14, border: 'none', cursor: 'pointer',
                }}>
                {t('install.install')}
              </motion.button>
              <motion.button whileTap={{ scale: 0.96 }} onClick={() => setDismissed(true)}
                style={{
                  flex: 1, padding: '11px 0', borderRadius: 12,
                  background: 'var(--bg-raised)', color: 'var(--text-muted)',
                  fontSize: 14, border: 'none', cursor: 'pointer',
                }}>
                {t('install.later')}
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
