import { useId } from 'react';

interface WeatherIconProps {
  code: number | null;
  isDay?: boolean;
  className?: string;
  animated?: boolean;
}

/**
 * Multi-tone layered vector weather icons with optional ambient animations.
 */
export function WeatherIcon({
  code,
  isDay = true,
  className = 'w-7 h-7',
  animated = true,
}: WeatherIconProps) {
  const uid = useId().replace(/:/g, '');

  // Clear sky (0)
  if (code === 0) {
    if (isDay) {
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-sun`} x1="18" y1="18" x2="46" y2="46" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDE047" />
              <stop offset="1" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <g
            stroke="#F8C630"
            strokeWidth="3"
            strokeLinecap="round"
            className={animated ? 'lh-anim-sun-rays' : undefined}
          >
            <line x1="32" y1="6" x2="32" y2="12" />
            <line x1="32" y1="52" x2="32" y2="58" />
            <line x1="6" y1="32" x2="12" y2="32" />
            <line x1="52" y1="32" x2="58" y2="32" />
            <line x1="13.6" y1="13.6" x2="17.8" y2="17.8" />
            <line x1="46.2" y1="46.2" x2="50.4" y2="50.4" />
            <line x1="50.4" y1="13.6" x2="46.2" y2="17.8" />
            <line x1="17.8" y1="46.2" x2="13.6" y2="50.4" />
          </g>
          <circle cx="32" cy="32" r="14" fill={`url(#${uid}-sun)`} />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-moon`} x1="16" y1="14" x2="48" y2="50" gradientUnits="userSpaceOnUse">
            <stop stopColor="#93C5FD" />
            <stop offset="1" stopColor="#E54F6D" />
          </linearGradient>
        </defs>
        <path
          d="M42.5 39.8A16.5 16.5 0 0 1 24.2 21.5a16.6 16.6 0 0 1 1.6-7.1A18 18 0 1 0 49.6 38.2a16.6 16.6 0 0 1-7.1 1.6Z"
          fill={`url(#${uid}-moon)`}
        />
        <circle cx="46" cy="18" r="2" fill="#93C5FD" className={animated ? 'lh-anim-twinkle' : undefined} />
        <circle cx="51" cy="26" r="1.4" fill="#E54F6D" className={animated ? 'lh-anim-twinkle' : undefined} />
      </svg>
    );
  }

  // Mainly clear / Partly cloudy (1, 2)
  if (code === 1 || code === 2) {
    if (isDay) {
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-psun`} x1="14" y1="14" x2="34" y2="34" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDE047" />
              <stop offset="1" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id={`${uid}-pcloud`} x1="18" y1="22" x2="46" y2="48" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F8FAFC" />
              <stop offset="1" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="24" r="10.5" fill={`url(#${uid}-psun)`} />
          <g stroke="#F8C630" strokeWidth="2.4" strokeLinecap="round">
            <line x1="24" y1="7" x2="24" y2="10.5" />
            <line x1="7" y1="24" x2="10.5" y2="24" />
            <line x1="12" y1="12" x2="14.6" y2="14.6" />
            <line x1="36" y1="12" x2="33.4" y2="14.6" />
          </g>
          <path
            d="M21 48h23.5a9.5 9.5 0 0 0 1.4-18.9A13.5 13.5 0 0 0 20 31.4 8.5 8.5 0 0 0 21 48Z"
            fill={`url(#${uid}-pcloud)`}
            className={animated ? 'lh-anim-cloud' : undefined}
          />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-ncloud`} x1="18" y1="24" x2="46" y2="49" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E2E8F0" />
            <stop offset="1" stopColor="#94A3B8" />
          </linearGradient>
        </defs>
        <path
          d="M31.5 29.5A10.5 10.5 0 0 1 20 18a10.6 10.6 0 0 1 .9-4.3A11.5 11.5 0 1 0 35.8 28.6a10.6 10.6 0 0 1-4.3.9Z"
          fill="#E54F6D"
        />
        <path
          d="M21 49h23.5a9.5 9.5 0 0 0 1.4-18.9A13.5 13.5 0 0 0 20 32.4 8.5 8.5 0 0 0 21 49Z"
          fill={`url(#${uid}-ncloud)`}
          className={animated ? 'lh-anim-cloud' : undefined}
        />
      </svg>
    );
  }

  // Overcast (3)
  if (code === 3) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-overcast`} x1="14" y1="22" x2="46" y2="48" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E2E8F0" />
            <stop offset="1" stopColor="#94A3B8" />
          </linearGradient>
        </defs>
        <path
          d="M26 38h21a8 8 0 0 0 1.1-15.9 11 11 0 0 0-21.2 1.8A7.2 7.2 0 0 0 26 38Z"
          fill="#94A3B8"
          opacity="0.7"
        />
        <path
          d="M18 48h26.5a9.5 9.5 0 0 0 1.4-18.9A13.5 13.5 0 0 0 20 31.4 8.5 8.5 0 0 0 18 48Z"
          fill={`url(#${uid}-overcast)`}
          className={animated ? 'lh-anim-cloud' : undefined}
        />
      </svg>
    );
  }

  // Fog (45, 48)
  if (code === 45 || code === 48) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-fog`} x1="16" y1="14" x2="46" y2="36" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E2E8F0" />
            <stop offset="1" stopColor="#94A3B8" />
          </linearGradient>
        </defs>
        <path
          d="M19 36h25a8.5 8.5 0 0 0 1.2-16.9A12 12 0 0 0 22 21.1 7.8 7.8 0 0 0 19 36Z"
          fill={`url(#${uid}-fog)`}
          className={animated ? 'lh-anim-cloud' : undefined}
        />
        <g stroke="#94A3B8" strokeWidth="3" strokeLinecap="round">
          <line x1="14" y1="43" x2="50" y2="43" />
          <line x1="18" y1="50" x2="46" y2="50" />
        </g>
      </svg>
    );
  }

  // Drizzle / Rain / Showers (51-67, 80-82)
  if ((code !== null && code >= 51 && code <= 67) || (code !== null && code >= 80 && code <= 82)) {
    const heavy = code === 65 || code === 82 || code === 63;
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-rain`} x1="14" y1="14" x2="48" y2="39" gradientUnits="userSpaceOnUse">
            <stop stopColor="#CBD5E1" />
            <stop offset="1" stopColor="#64748B" />
          </linearGradient>
        </defs>
        <path
          d="M18 39h26.5a9 9 0 0 0 1.4-17.9A13 13 0 0 0 20.6 23 8.2 8.2 0 0 0 18 39Z"
          fill={`url(#${uid}-rain)`}
          className={animated ? 'lh-anim-cloud' : undefined}
        />
        <g stroke="#E54F6D" strokeWidth="3" strokeLinecap="round">
          <line x1="23" y1="44" x2="20" y2="52" className={animated ? 'lh-anim-rain-1' : undefined} />
          <line x1="33" y1="44" x2="30" y2="54" className={animated ? 'lh-anim-rain-2' : undefined} />
          <line x1="43" y1="44" x2="40" y2="52" className={animated ? 'lh-anim-rain-3' : undefined} />
          {heavy && (
            <line x1="28" y1="48" x2="25" y2="56" className={animated ? 'lh-anim-rain-2' : undefined} />
          )}
        </g>
      </svg>
    );
  }

  // Snow (71-77, 85-86)
  if ((code !== null && code >= 71 && code <= 77) || code === 85 || code === 86) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-snow`} x1="14" y1="14" x2="48" y2="39" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E2E8F0" />
            <stop offset="1" stopColor="#94A3B8" />
          </linearGradient>
        </defs>
        <path
          d="M18 39h26.5a9 9 0 0 0 1.4-17.9A13 13 0 0 0 20.6 23 8.2 8.2 0 0 0 18 39Z"
          fill={`url(#${uid}-snow)`}
          className={animated ? 'lh-anim-cloud' : undefined}
        />
        <g fill="#93C5FD">
          <circle cx="23" cy="47" r="2.6" className={animated ? 'lh-anim-snow-1' : undefined} />
          <circle cx="33" cy="51" r="2.6" className={animated ? 'lh-anim-snow-2' : undefined} />
          <circle cx="43" cy="47" r="2.6" className={animated ? 'lh-anim-snow-1' : undefined} />
          <circle cx="28" cy="55" r="2" className={animated ? 'lh-anim-snow-2' : undefined} />
          <circle cx="38" cy="55" r="2" className={animated ? 'lh-anim-snow-1' : undefined} />
        </g>
      </svg>
    );
  }

  // Thunderstorm (95-99)
  if (code !== null && code >= 95 && code <= 99) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-storm`} x1="14" y1="13" x2="48" y2="38" gradientUnits="userSpaceOnUse">
            <stop stopColor="#94A3B8" />
            <stop offset="1" stopColor="#6A527A" />
          </linearGradient>
        </defs>
        <path
          d="M18 38h26.5a9 9 0 0 0 1.4-17.9A13 13 0 0 0 20.6 22 8.2 8.2 0 0 0 18 38Z"
          fill={`url(#${uid}-storm)`}
          className={animated ? 'lh-anim-cloud' : undefined}
        />
        <path
          d="M34 38l-6 10h6l-3 10 11-13h-6.5L39 38h-5Z"
          fill="#F8C630"
          className={animated ? 'lh-anim-lightning' : undefined}
        />
      </svg>
    );
  }

  // Fallback cloud
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-def`} x1="14" y1="18" x2="46" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E2E8F0" />
          <stop offset="1" stopColor="#94A3B8" />
        </linearGradient>
      </defs>
      <path
        d="M18 44h26.5a9.5 9.5 0 0 0 1.4-18.9A13.5 13.5 0 0 0 20 27.4 8.5 8.5 0 0 0 18 44Z"
        fill={`url(#${uid}-def)`}
      />
    </svg>
  );
}
