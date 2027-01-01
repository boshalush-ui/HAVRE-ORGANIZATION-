import React from 'react';
import type { LocalizedText } from '../../types';

interface LocalizedFieldInputsProps {
  label: string;
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
  multiline?: boolean;
  rows?: number;
  required?: boolean;
}

export const LocalizedFieldInputs: React.FC<LocalizedFieldInputsProps> = ({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  required = false,
}) => {
  const inputCls =
    'w-full px-3 py-2 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm text-[#0A264C] dark:text-white';

  return (
    <div className="space-y-2 rounded-xl border border-slate-200 dark:border-white/10 p-3.5 bg-white dark:bg-[#0A264C]/40">
      <p className="text-xs font-bold text-[#0A264C] dark:text-[#FBCA51]">
        {label} {required ? '*' : ''}
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        <div>
          <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            کوردی بادینی (RTL)
          </span>
          {multiline ? (
            <textarea
              dir="rtl"
              rows={rows}
              required={required}
              value={value.ku}
              onChange={(e) => onChange({ ...value, ku: e.target.value })}
              className={inputCls}
            />
          ) : (
            <input
              dir="rtl"
              required={required}
              value={value.ku}
              onChange={(e) => onChange({ ...value, ku: e.target.value })}
              className={inputCls}
            />
          )}
        </div>
        <div>
          <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            العربية (RTL)
          </span>
          {multiline ? (
            <textarea
              dir="rtl"
              rows={rows}
              value={value.ar}
              onChange={(e) => onChange({ ...value, ar: e.target.value })}
              className={inputCls}
            />
          ) : (
            <input
              dir="rtl"
              value={value.ar}
              onChange={(e) => onChange({ ...value, ar: e.target.value })}
              className={inputCls}
            />
          )}
        </div>
        <div>
          <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            English (LTR)
          </span>
          {multiline ? (
            <textarea
              dir="ltr"
              rows={rows}
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              className={inputCls}
            />
          ) : (
            <input
              dir="ltr"
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              className={inputCls}
            />
          )}
        </div>
      </div>
    </div>
  );
};
