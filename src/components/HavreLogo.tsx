import React from 'react';
import { OFFICIAL_LOGO_URL } from '../lib/firebase';

interface HavreLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'hero';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<HavreLogoProps['size']>, string> = {
  sm: 'h-9 w-9 p-0.5 rounded-lg',
  md: 'h-12 w-12 p-1 rounded-xl',
  lg: 'h-24 w-24 p-2 rounded-2xl',
  hero: 'h-56 w-56 sm:h-64 sm:w-64 lg:h-72 lg:w-72 p-4 rounded-3xl',
};

export const HavreLogo: React.FC<HavreLogoProps> = ({ size = 'sm', className = '' }) => {
  return (
    <div
      className={`bg-white shrink-0 inline-flex items-center justify-center overflow-hidden ${SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src={OFFICIAL_LOGO_URL}
        alt="HAVRE – هەڤرێ"
        className="w-full h-full object-contain select-none"
        draggable={false}
      />
    </div>
  );
};
