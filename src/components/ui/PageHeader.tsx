import React from 'react';

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="border-b border-[#DFE6EF] pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
      <div className="lg:col-span-8 space-y-3">
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#2457C5]">
          {eyebrow}
        </p>
        <h1 className="font-display text-[34px] sm:text-[42px] font-bold tracking-[-0.02em] text-[#102B50] leading-[1.1]">
          {title}
        </h1>
        {description && (
          <p className="text-[15px] sm:text-[16px] leading-relaxed text-[#718096] max-w-[60ch]">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">{actions}</div>
      )}
    </div>
  );
}
