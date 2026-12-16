"use client";

import React from "react";

interface EntryLabLogoProps {
  size?: number;
}

/**
 * Custom layered Liquid Glass portal brand mark for EntryLab.
 * Represents an element emerging from display:none through refractive glass planes.
 */
export function EntryLabLogo({ size = 36 }: EntryLabLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="EntryLab Logo"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="entryGradOuter" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="55%" stopColor="#0071E3" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
        <linearGradient id="entryGradGlass" x1="10" y1="8" x2="30" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.45" />
        </linearGradient>
      </defs>

      {/* Rounded Apple squircle base */}
      <rect x="2" y="2" width="36" height="36" rx="11" fill="url(#entryGradOuter)" />

      {/* Back discrete layer */}
      <rect
        x="9"
        y="12"
        width="15"
        height="16"
        rx="4.5"
        fill="#FFFFFF"
        fillOpacity="0.22"
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="1"
      />

      {/* Front emerging glass layer (@starting-style -> active) */}
      <rect
        x="15.5"
        y="9"
        width="16"
        height="22"
        rx="5.5"
        fill="url(#entryGradGlass)"
        stroke="#FFFFFF"
        strokeOpacity="0.88"
        strokeWidth="1.2"
      />

      {/* Specular emergence dot */}
      <circle cx="23.5" cy="20" r="3" fill="#0071E3" />
    </svg>
  );
}
