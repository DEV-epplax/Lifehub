import { useEffect, useRef, useState } from 'react';

interface LiveWeatherBackdropProps {
  weatherCode: number | null;
  isDay: boolean;
  conditionLabel: string;
}

const BACKDROP_IMAGES = {
  clearDay: '/src/assets/images/weather_bg_clear_day_1795191813769.jpg',
  clearNight: '/src/assets/images/weather_bg_clear_night_1795191813365.jpg',
  rainStorm: '/src/assets/images/weather_bg_rain_storm_1795191813279.jpg',
} as const;

type SceneType = 'clear_day' | 'clear_night' | 'cloudy' | 'rain' | 'snow' | 'storm';

function getSceneType(code: number | null, isDay: boolean): SceneType {
  if (code !== null && code >= 95 && code <= 99) return 'storm';
  if ((code !== null && code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if ((code !== null && code >= 51 && code <= 67) || (code !== null && code >= 80 && code <= 82)) {
    return 'rain';
  }
  if (code === 3 || code === 45 || code === 48) return 'cloudy';
  return isDay ? 'clear_day' : 'clear_night';
}

function getBackdropSrc(scene: SceneType): string {
  if (scene === 'rain' || scene === 'storm' || scene === 'cloudy') {
    return BACKDROP_IMAGES.rainStorm;
  }
  if (scene === 'clear_night') {
    return BACKDROP_IMAGES.clearNight;
  }
  return BACKDROP_IMAGES.clearDay;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

export function LiveWeatherBackdrop({
  weatherCode,
  isDay,
  conditionLabel,
}: LiveWeatherBackdropProps) {
  const scene = getSceneType(weatherCode, isDay);
  const imageSrc = getBackdropSrc(scene);
  const [imgFailed, setImgFailed] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Reset image fallback state when scene image switches
  useEffect(() => {
    setImgFailed(false);
  }, [imageSrc]);

  // Live 60fps Canvas Particle Scene (Rain, Snow, Stars, Sunlight Dust/Mist)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let animationId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count =
      scene === 'rain' || scene === 'storm'
        ? 55
        : scene === 'snow'
          ? 42
          : scene === 'clear_night'
            ? 38
            : 20;

    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * Math.max(width, 600),
      y: Math.random() * Math.max(height, 260),
      vx:
        scene === 'rain' || scene === 'storm'
          ? -1.4 - Math.random() * 1.2
          : scene === 'snow'
            ? (Math.random() - 0.5) * 0.6
            : scene === 'clear_night'
              ? 0
              : 0.25 + Math.random() * 0.35,
      vy:
        scene === 'rain' || scene === 'storm'
          ? 7 + Math.random() * 5
          : scene === 'snow'
            ? 0.7 + Math.random() * 1.1
            : scene === 'clear_night'
              ? 0
              : -0.15 + Math.random() * 0.3,
      size:
        scene === 'rain' || scene === 'storm'
          ? 10 + Math.random() * 10
          : scene === 'snow'
            ? 1.5 + Math.random() * 2.5
            : 1 + Math.random() * 2,
      alpha: 0.25 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    }));

    let tick = 0;

    const render = () => {
      if (document.visibilityState === 'visible' && width > 0 && height > 0) {
        tick += 0.025;
        ctx.clearRect(0, 0, width, height);

        for (const p of particles) {
          if (scene === 'rain' || scene === 'storm') {
            p.x += p.vx;
            p.y += p.vy;
            if (p.y > height + 20) {
              p.y = -20;
              p.x = Math.random() * (width + 60);
            }
            if (p.x < -20) p.x = width + 10;

            ctx.strokeStyle = `rgba(147, 197, 253, ${p.alpha * 0.65})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + p.vx * 1.6, p.y + p.size);
            ctx.stroke();
          } else if (scene === 'snow') {
            p.x += p.vx + Math.sin(tick + p.phase) * 0.35;
            p.y += p.vy;
            if (p.y > height + 10) {
              p.y = -10;
              p.x = Math.random() * width;
            }
            if (p.x > width + 10) p.x = -10;
            if (p.x < -10) p.x = width + 10;

            ctx.fillStyle = `rgba(234, 241, 250, ${p.alpha * 0.75})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          } else if (scene === 'clear_night') {
            const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(tick + p.phase));
            ctx.fillStyle = `rgba(234, 241, 250, ${p.alpha * twinkle})`;
            ctx.beginPath();
            ctx.arc(p.x % width, p.y % height, p.size * 0.9, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Clear day / cloudy gentle floating light motes
            p.x += p.vx;
            p.y += Math.sin(tick + p.phase) * 0.2;
            if (p.x > width + 15) p.x = -15;
            ctx.fillStyle = `rgba(229, 79, 109, ${p.alpha * 0.25})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y % height, p.size * 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      animationId = window.requestAnimationFrame(render);
    };

    animationId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, [scene]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl" aria-hidden="true">
      {/* Fallback atmospheric CSS gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            scene === 'clear_night'
              ? 'linear-gradient(135deg, #180E22 0%, #2F1B3F 60%, #4E2B64 100%)'
              : scene === 'rain' || scene === 'storm' || scene === 'cloudy'
                ? 'linear-gradient(135deg, #21142D 0%, #3D2452 60%, #5E3978 100%)'
                : 'linear-gradient(135deg, #2C183B 0%, #512D69 60%, #724E91 100%)',
        }}
      />

      {/* Generated High-Resolution Atmospheric Weather Graphic */}
      {!imgFailed && (
        <img
          src={imageSrc}
          alt={conditionLabel}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55 dark:opacity-55 scale-[1.02] transition-opacity duration-500"
        />
      )}

      {/* Live Animated Particle Canvas (GIF-like animated rain, snow, stars, light motes) */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Measured Contrast Scrim for WCAG AA Readability in both Light & Dark modes */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#FDF5F6]/92 via-[#FDF5F6]/82 to-[#FDF5F6]/55 dark:from-[#1D1226]/88 dark:via-[#2B1B38]/75 dark:to-[#2B1B38]/45" />
    </div>
  );
}
