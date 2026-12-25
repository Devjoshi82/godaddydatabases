'use client';

import React, { useEffect, useState } from 'react';

export function HeroTitle() {
  const words = 'Everything behind your digital world.'.split(' ');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <h1 className="font-display text-[42px] sm:text-[52px] lg:text-[58px] font-bold leading-[1.06] tracking-[-0.025em] text-[#1a1a2e]">
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          style={{ transitionDelay: `${idx * 45}ms` }}
          className={`inline-block mr-[0.26em] transition-all duration-500 ease-out motion-reduce:transition-none ${
            mounted ? 'opacity-100 translate-y-0' : 'opacity-100 translate-y-1'
          }`}
        >
          {word}
        </span>
      ))}
    </h1>
  );
}
