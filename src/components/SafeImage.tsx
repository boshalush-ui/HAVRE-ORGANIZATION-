import React, { useState } from 'react';
import { isValidSafeHttpsUrl } from '../types';
import { OFFICIAL_LOGO_URL } from '../lib/firebase';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[16/10]',
}) => {
  const [failed, setFailed] = useState(false);
  const cleanSrc = src?.trim() || '';
  const canRender = cleanSrc.length > 0 && isValidSafeHttpsUrl(cleanSrc) && !failed;

  if (!canRender) {
    return (
      <div
        className={`relative w-full ${aspectClass} bg-[#0A264C] havre-fallback-pattern flex items-center justify-center overflow-hidden ${className}`}
      >
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/95 p-2 shadow-[0_8px_24px_rgba(6,19,37,0.35)] ring-1 ring-[#F6AA20]/30 flex items-center justify-center">
          <img
            src={OFFICIAL_LOGO_URL}
            alt="HAVRE – هەڤرێ"
            className="w-full h-full object-contain"
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full ${aspectClass} bg-slate-100 dark:bg-[#12284A] overflow-hidden ${className}`}>
      <img
        src={cleanSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
};
