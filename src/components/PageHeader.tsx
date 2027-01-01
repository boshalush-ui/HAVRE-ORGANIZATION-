import React from 'react';
import { motion } from 'framer-motion';
import { HAVRE_EASE } from './MotionPrimitives';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  note?: string;
  bannerImageUrl?: string;
  bannerAlt?: string;
  children?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  note,
  bannerImageUrl,
  bannerAlt = '',
  children,
}) => {
  if (bannerImageUrl) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: HAVRE_EASE }}
        className="relative rounded-3xl overflow-hidden bg-[#0A264C] border border-[#1F3D64]/80 text-white shadow-[0_12px_36px_-16px_rgba(10,38,76,0.35)]"
      >
        <motion.img
          src={bannerImageUrl}
          alt={bannerAlt}
          initial={{ scale: 1.06 }}
          animate={{ scale: 1.01 }}
          transition={{ duration: 1.1, ease: HAVRE_EASE }}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#061325]/92 via-[#0A264C]/78 to-[#0A264C]/55"
        />
        <div className="relative z-10 p-7 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            {eyebrow && (
              <motion.p
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, delay: 0.08, ease: HAVRE_EASE }}
                className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase text-[#FBCA51]"
              >
                <span aria-hidden="true" className="w-5 h-[2px] bg-[#F6AA20] rounded-full" />
                <span>{eyebrow}</span>
              </motion.p>
            )}
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.14, ease: HAVRE_EASE }}
              className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.18] text-balance"
            >
              {title}
            </motion.h1>
            {subtitle && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2, ease: HAVRE_EASE }}
                className="text-sm sm:text-base text-slate-200/95 leading-relaxed max-w-2xl"
              >
                {subtitle}
              </motion.p>
            )}
            {note && (
              <p className="text-xs text-slate-300/90 leading-relaxed pt-1">{note}</p>
            )}
          </div>
          {children && <div className="shrink-0">{children}</div>}
        </div>
      </motion.section>
    );
  }

  return (
    <motion.header
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: HAVRE_EASE }}
      className="pb-6 border-b border-slate-200/90 dark:border-white/[0.09] flex flex-col md:flex-row md:items-end justify-between gap-5"
    >
      <div className="space-y-2.5 max-w-3xl">
        {eyebrow && (
          <motion.p
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.06, ease: HAVRE_EASE }}
            className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.12em] uppercase text-[#C9840A] dark:text-[#FBCA51]"
          >
            <span aria-hidden="true" className="w-4 h-[2px] bg-[#F6AA20] rounded-full" />
            <span>{eyebrow}</span>
          </motion.p>
        )}
        <h1 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold text-[#0A264C] dark:text-white tracking-tight leading-tight text-balance">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {subtitle}
          </p>
        )}
        {note && (
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{note}</p>
        )}
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </motion.header>
  );
};
