import React from 'react';

export default function JayMascot({ size = 40, className = '', style = {} }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100" 
      fill="none" 
      className={className}
      style={{ flexShrink: 0, borderRadius: `${size * 0.28}px`, ...style }}
    >
      <rect width="100" height="100" rx="28" fill="#82d82f" />
      <ellipse cx="50" cy="58" rx="26" ry="24" fill="#0a2230" />
      <ellipse cx="50" cy="62" rx="18" ry="16" fill="#fff" />
      <circle cx="41" cy="48" r="9" fill="#fff" />
      <circle cx="59" cy="48" r="9" fill="#fff" />
      <circle cx="41" cy="48" r="4.5" fill="#0a2230" />
      <circle cx="59" cy="48" r="4.5" fill="#0a2230" />
      <circle cx="43" cy="46" r="1.5" fill="#fff" />
      <circle cx="61" cy="46" r="1.5" fill="#fff" />
      <polygon points="50,54 46,60 54,60" fill="#ff6a2b" />
      <path d="M28 34 L38 42 L30 46 Z" fill="#0a2230" />
      <path d="M72 34 L62 42 L70 46 Z" fill="#0a2230" />
    </svg>
  );
}
