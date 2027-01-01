import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useApp } from '../contexts/AppContext';
import { HAVRE_EASE } from './MotionPrimitives';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'full';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { t } = useApp();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const isCompact = variant === 'compact';

  if (isInstallable) {
    return (
      <motion.button
        type="button"
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => void install()}
        className={`group inline-flex items-center justify-center gap-2 font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
          isCompact
            ? 'px-3 py-2 min-h-[40px] rounded-lg bg-[#F6AA20] text-[#0A264C] hover:bg-[#FBCA51] text-xs'
            : 'px-5 py-3 min-h-[44px] rounded-xl bg-[#F6AA20] text-[#0A264C] hover:bg-[#FBCA51] text-sm w-full sm:w-auto'
        }`}
      >
        <Download className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-y-0.5" />
        <span>{t.actions.installApp}</span>
      </motion.button>
    );
  }

  if (isIOS || variant === 'full') {
    return (
      <>
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setShowIOSGuide(true)}
          className={`group inline-flex items-center justify-center gap-2 font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
            isCompact
              ? 'px-3 py-2 min-h-[40px] rounded-lg border border-[#0A264C]/20 dark:border-white/20 text-[#0A264C] dark:text-white hover:bg-[#0A264C]/5 dark:hover:bg-white/10 text-xs'
              : 'px-5 py-3 min-h-[44px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] hover:opacity-90 text-sm w-full sm:w-auto'
          }`}
        >
          <Download className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-y-0.5" />
          <span>{isIOS ? t.actions.installIOS : t.actions.installApp}</span>
        </motion.button>

        <AnimatePresence>
          {showIOSGuide && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
              role="dialog"
              aria-modal="true"
              onClick={() => setShowIOSGuide(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 8 }}
                transition={{ duration: 0.24, ease: HAVRE_EASE }}
                className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-slate-700 p-6"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <h3 className="text-lg font-bold text-[#0A264C] dark:text-white">{t.pwa.iosTitle}</h3>
                  <motion.button
                    type="button"
                    whileHover={{ rotate: 90 }}
                    whileTap={{ scale: 0.85 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                    onClick={() => setShowIOSGuide(false)}
                    className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    aria-label={t.actions.close}
                  >
                    <X className="w-5 h-5" />
                  </motion.button>
                </div>
                <ol className="space-y-4 text-sm text-slate-700 dark:text-slate-200">
                  <li className="flex items-start gap-3">
                    <Share className="w-5 h-5 text-[#F6AA20] shrink-0 mt-0.5" />
                    <span>{t.pwa.iosStep1}</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <PlusSquare className="w-5 h-5 text-[#F6AA20] shrink-0 mt-0.5" />
                    <span>{t.pwa.iosStep2}</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Download className="w-5 h-5 text-[#F6AA20] shrink-0 mt-0.5" />
                    <span>{t.pwa.iosStep3}</span>
                  </li>
                </ol>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setShowIOSGuide(false)}
                  className="mt-6 w-full py-2.5 rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] font-semibold text-sm hover:opacity-90 transition cursor-pointer"
                >
                  {t.actions.close}
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }

  return null;
};
