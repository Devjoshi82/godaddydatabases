import React from 'react';

export function BrandLogo({ dark = false }: { dark?: boolean }) {
  const stroke = dark ? '#FFFFFF' : '#1a1a2e';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="26"
        height="26"
        viewBox="0 0 26 26"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="9.5" height="9.5" rx="2" stroke={stroke} strokeWidth="1.7" />
        <rect x="14.5" y="2" width="9.5" height="9.5" rx="2" stroke={stroke} strokeWidth="1.7" />
        <rect x="2" y="14.5" width="9.5" height="9.5" rx="2" stroke={stroke} strokeWidth="1.7" />
        <rect x="14.5" y="14.5" width="9.5" height="9.5" rx="2" fill="#efc07b" />
      </svg>
      <span
        className={`font-display text-[17px] font-bold tracking-[0.06em] uppercase ${
          dark ? 'text-[#FFFFFF]' : 'text-[#1a1a2e]'
        }`}
      >
        WEBGRID
      </span>
    </span>
  );
}
