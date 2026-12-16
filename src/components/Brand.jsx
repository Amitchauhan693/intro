import { useId } from 'react';
import { Link } from 'react-router-dom';

export const BRAND = {
  name: 'ROUTEX',
  tagline: 'SMART ROUTES. SMARTER LOGISTICS.',
  title: 'ROUTEX – Smart Fleet Management',
  description:
    'ROUTEX is a next-generation Truck Tracking and Fleet Management Platform with intelligent GPS tracking, vehicle management, driver management, shipment tracking and logistics analytics.',
};

/** ROUTEX mark — gradient location pin with a navigation arrow at its core. */
export function BrandMark({ size = 38, className = '' }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const pin = `rx-pin-${uid}`;
  const arrow = `rx-arrow-${uid}`;
  return (
    <svg
      className={`rx-mark ${className}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="ROUTEX logo"
      focusable="false"
    >
      <defs>
        <linearGradient id={pin} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0071e3" />
          <stop offset="55%" stopColor="#00a8e8" />
          <stop offset="100%" stopColor="#00d4ff" />
        </linearGradient>
        <linearGradient id={arrow} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0090ff" />
          <stop offset="100%" stopColor="#0060c9" />
        </linearGradient>
      </defs>
      <path
        d="M32 4c-11.6 0-20 8.4-20 18.8C12 37 32 60 32 60s20-23 20-37.2C52 12.4 43.6 4 32 4Z"
        fill={`url(#${pin})`}
      />
      <path
        d="M32 4c-11.6 0-20 8.4-20 18.8C12 37 32 60 32 60S22 44.6 17.4 32.5C23.5 38.7 27.4 41 32 41c10 0 18-8 18-18.2C50 12.4 43.6 4 32 4Z"
        fill="#ffffff"
        opacity="0.14"
      />
      <circle cx="32" cy="23" r="10.5" fill="#ffffff" />
      <path d="M32 15.5 38.8 29 32 25.6 25.2 29Z" fill={`url(#${arrow})`} />
      <circle cx="32" cy="23.4" r="2.1" fill="#00b7eb" />
    </svg>
  );
}

/**
 * ROUTEX lockup: mark + wordmark + tagline.
 * variant "light" = white wordmark for dark surfaces; "dark" = navy wordmark for light/glass surfaces.
 */
export default function BrandLockup({
  variant = 'light',
  size = 38,
  tagline = true,
  to = null,
  className = '',
}) {
  const content = (
    <>
      <BrandMark size={size} />
      <span className="rx-lockup-text">
        <span className="rx-wordmark" aria-label="ROUTEX">
          ROUTE<span className="rx-wordmark-x">X</span>
        </span>
        {tagline && <span className="rx-tagline">Smart routes. Smarter logistics.</span>}
      </span>
    </>
  );
  const cls = `rx-lockup rx-lockup--${variant} ${className}`.trim();
  if (to) {
    return (
      <Link to={to} className={cls} aria-label="ROUTEX — go to dashboard">
        {content}
      </Link>
    );
  }
  return <div className={cls}>{content}</div>;
}
