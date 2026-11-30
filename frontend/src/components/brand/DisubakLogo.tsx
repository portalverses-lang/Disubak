'use client';

import React, { useId } from 'react';

interface DisubakLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  subtitle?: string;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 'w-9 h-9', title: 'text-lg', sub: 'text-[10px]' },
  md: { box: 'w-11 h-11', title: 'text-xl', sub: 'text-[10px]' },
  lg: { box: 'w-12 h-12', title: 'text-2xl', sub: 'text-[11px]' },
};

export default function DisubakLogo({
  size = 'md',
  showText = true,
  subtitle,
  className = '',
}: DisubakLogoProps) {
  const s = SIZE_MAP[size];
  const uid = useId();
  const bgId = `disubak-bg-${uid}`;
  const terraceId = `disubak-terrace-${uid}`;

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Emblem SVG: Terraced Subak contours + Precision Agro-Drone motif */}
      <div
        className={`${s.box} shrink-0 rounded-2xl shadow-md shadow-emerald-600/20 ring-1 ring-emerald-700/10 overflow-hidden transition-transform duration-300 group-hover:scale-105`}
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={bgId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="55%" stopColor="#059669" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
            <linearGradient id={terraceId} x1="10" y1="36" x2="54" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#d1fae5" stopOpacity="0.88" />
            </linearGradient>
          </defs>

          {/* Background */}
          <rect width="64" height="64" rx="16" fill={`url(#${bgId})`} />

          {/* Subtle inner rim */}
          <rect
            x="1.5"
            y="1.5"
            width="61"
            height="61"
            rx="14.5"
            stroke="#ffffff"
            strokeOpacity="0.22"
            strokeWidth="1.5"
          />

          {/* Precision Agro-Drone Silhouette (upper) */}
          {/* Rotor arcs */}
          <path
            d="M15 20.5C15 18.8 17.5 17.5 21 17.5C24.5 17.5 27 18.8 27 20.5"
            stroke="#d1fae5"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M37 20.5C37 18.8 39.5 17.5 43 17.5C46.5 17.5 49 18.8 49 20.5"
            stroke="#d1fae5"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Drone arms */}
          <path
            d="M21 20.5L28 26.5H36L43 20.5"
            stroke="#ffffff"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Central leaf-shaped drone core */}
          <path
            d="M32 15.5C34.8 18.4 36.2 21.8 35.4 25.4C34.4 27.1 33.2 28.2 32 29C30.8 28.2 29.6 27.1 28.6 25.4C27.8 21.8 29.2 18.4 32 15.5Z"
            fill="#ffffff"
          />
          {/* Precision micro-droplets */}
          <circle cx="26.5" cy="31.5" r="1.4" fill="#a7f3d0" />
          <circle cx="32" cy="33" r="1.5" fill="#ffffff" />
          <circle cx="37.5" cy="31.5" r="1.4" fill="#a7f3d0" />

          {/* Flowing Subak Rice Terraces (lower) */}
          <path
            d="M10 42.5C17.5 38 25.5 37.5 34 40.5C41.5 43.2 48.5 42.5 54 38.5"
            stroke={`url(#${terraceId})`}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M10 49.5C18.5 45 27.5 45 36.5 48C43.5 50.3 49.5 49.6 54 46.2"
            stroke="#ffffff"
            strokeOpacity="0.82"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M14 55.5C22 52.2 30.5 52.5 39 54.8C44.2 56.2 49 55.8 52.5 53.6"
            stroke="#a7f3d0"
            strokeOpacity="0.7"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Wordmark */}
      {showText && (
        <div className="leading-none">
          <span className={`${s.title} font-extrabold tracking-tight text-slate-900 block`}>
            DI<span className="text-emerald-600">SUBAK</span>
          </span>
          {subtitle && (
            <span
              className={`${s.sub} text-emerald-700/80 font-semibold tracking-wider uppercase block mt-1`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
