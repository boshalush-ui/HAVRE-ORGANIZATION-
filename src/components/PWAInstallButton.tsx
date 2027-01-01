import React, { useState } from 'react';
import { Download, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useApp } from '../contexts/AppContext';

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
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex items-center justify-center gap-2 font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
          isCompact
            ? 'px-3 py-2 min-h-[40px] rounded-lg bg-[#F6AA20] text-[#0A264C] hover:bg-[#FBCA51] text-xs'
            : 'px-5 py-3 min-h-[44px] rounded-xl bg-[#F6AA20] text-[#0A264C] hover:bg-[#FBCA51] text-sm w-full sm:w-auto'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{t.actions.installApp}</span>
      </button>
    );
  }

  if (isIOS || variant === 'full') {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
            isCompact
              ? 'px-3 py-2 min-h-[40px] rounded-lg border border-[#0A264C]/20 dark:border-white/20 text-[#0A264C] dark:text-white hover:bg-[#0A264C]/5 dark:hover:bg-white/10 text-xs'
              : 'px-5 py-3 min-h-[44px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] hover:opacity-90 text-sm w-full sm:w-auto'
          }`}
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{isIOS ? t.actions.installIOS : t.actions.installApp}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-slate-700 p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <h3 className="text-lg font-bold text-[#0A264C] dark:text-white">{t.pwa.iosTitle}</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  aria-label={t.actions.close}
                >
                  <X className="w-5 h-5" />
                </button>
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
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full py-2.5 rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] font-semibold text-sm hover:opacity-90 transition cursor-pointer"
              >
                {t.actions.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
