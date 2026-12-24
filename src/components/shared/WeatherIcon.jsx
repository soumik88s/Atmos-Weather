import React from 'react';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Snowflake,
  Sun,
} from 'lucide-react';

export function AtmosLogoMark({ className = 'h-7 w-7' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="atmosLogoGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#48CAE4" />
          <stop offset="55%" stopColor="#0077B6" />
          <stop offset="100%" stopColor="#023E8A" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#atmosLogoGrad)" />
      <circle cx="40" cy="24" r="9" fill="#FFF3C4" fillOpacity="0.96" />
      <path
        d="M19 43h25.5a8.5 8.5 0 0 0 1.3-16.9A12.5 12.5 0 0 0 22 25.6a9.5 9.5 0 0 0-3 17.4Z"
        fill="#FFFFFF"
        fillOpacity="0.95"
      />
    </svg>
  );
}

export function WeatherIcon({ name = 'cloud', className = 'h-5 w-5', strokeWidth = 1.85 }) {
  switch (name) {
    case 'sun':
      return <Sun className={className} strokeWidth={strokeWidth} />;
    case 'moon':
      return <Moon className={className} strokeWidth={strokeWidth} />;
    case 'cloud-sun':
      return <CloudSun className={className} strokeWidth={strokeWidth} />;
    case 'cloud-moon':
      return <CloudMoon className={className} strokeWidth={strokeWidth} />;
    case 'cloud-fog':
      return <CloudFog className={className} strokeWidth={strokeWidth} />;
    case 'cloud-drizzle':
      return <CloudDrizzle className={className} strokeWidth={strokeWidth} />;
    case 'cloud-rain':
      return <CloudRain className={className} strokeWidth={strokeWidth} />;
    case 'cloud-snow':
      return <CloudSnow className={className} strokeWidth={strokeWidth} />;
    case 'snowflake':
      return <Snowflake className={className} strokeWidth={strokeWidth} />;
    case 'cloud-lightning':
      return <CloudLightning className={className} strokeWidth={strokeWidth} />;
    case 'cloud':
    default:
      return <Cloud className={className} strokeWidth={strokeWidth} />;
  }
}
