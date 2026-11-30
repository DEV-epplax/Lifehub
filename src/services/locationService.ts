import type { LanguageCode } from '../types/app';
import type { CityLocation } from '../types/weather';

export type GeolocationPermissionState = 'granted' | 'denied' | 'prompt' | 'unsupported';

export type GeolocationOutcome =
  | { ok: true; location: CityLocation }
  | { ok: false; reason: 'denied' | 'unavailable' | 'unsupported' | 'timeout' };

interface NominatimReverseResponse {
  name?: string;
  display_name?: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    suburb?: string;
    county?: string;
    state_district?: string;
    state?: string;
    country?: string;
    country_code?: string;
  };
}

// Session-level coordinate memoization so identical GPS fixes do not re-trigger Nominatim
let lastReverseResult: {
  lat: number;
  lon: number;
  lang: LanguageCode;
  location: CityLocation;
} | null = null;

export const locationService = {
  async getPermissionState(): Promise<GeolocationPermissionState> {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      return 'unsupported';
    }
    if (!('permissions' in navigator) || typeof navigator.permissions.query !== 'function') {
      return 'prompt';
    }
    try {
      const status = await navigator.permissions.query({ name: 'geolocation' });
      if (status.state === 'granted' || status.state === 'denied' || status.state === 'prompt') {
        return status.state;
      }
      return 'prompt';
    } catch {
      return 'prompt';
    }
  },

  /**
   * Nominatim Reverse Geocoding — called strictly when new GPS coordinates are acquired.
   * Never invoked during routine UI re-renders or city search typing.
   */
  async reverseGeocode(
    latitude: number,
    longitude: number,
    language: LanguageCode = 'en'
  ): Promise<CityLocation> {
    if (
      lastReverseResult &&
      lastReverseResult.lang === language &&
      Math.abs(lastReverseResult.lat - latitude) < 0.005 &&
      Math.abs(lastReverseResult.lon - longitude) < 0.005
    ) {
      return lastReverseResult.location;
    }

    const fallbackName = language === 'hi' ? 'वर्तमान स्थान' : 'Current Location';
    const fallback: CityLocation = {
      id: `geo-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
      name: fallbackName,
      latitude,
      longitude,
      source: 'geolocation',
    };

    try {
      const params = new URLSearchParams({
        format: 'jsonv2',
        lat: latitude.toFixed(5),
        lon: longitude.toFixed(5),
        zoom: '10',
        'accept-language': language === 'hi' ? 'hi,en' : 'en',
      });

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 7000);

      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params.toString()}`, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
        },
      });
      window.clearTimeout(timeoutId);

      if (!response.ok) return fallback;
      const data = (await response.json()) as NominatimReverseResponse;
      const addr = data.address ?? {};

      const placeName =
        addr.city ||
        addr.town ||
        addr.village ||
        addr.municipality ||
        addr.state_district ||
        addr.county ||
        data.name ||
        fallbackName;

      const resolved: CityLocation = {
        id: `geo-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
        name: placeName,
        admin1: addr.state,
        country: addr.country,
        countryCode: addr.country_code?.toUpperCase(),
        latitude,
        longitude,
        source: 'geolocation',
      };

      lastReverseResult = { lat: latitude, lon: longitude, lang: language, location: resolved };
      return resolved;
    } catch {
      return fallback;
    }
  },

  async getCurrentLocation(language: LanguageCode = 'en'): Promise<GeolocationOutcome> {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      return { ok: false, reason: 'unsupported' };
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          const location = await this.reverseGeocode(latitude, longitude, language);
          resolve({ ok: true, location });
        },
        (error) => {
          if (error.code === error.PERMISSION_DENIED) {
            resolve({ ok: false, reason: 'denied' });
          } else if (error.code === error.TIMEOUT) {
            resolve({ ok: false, reason: 'timeout' });
          } else {
            resolve({ ok: false, reason: 'unavailable' });
          }
        },
        {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 10 * 60 * 1000,
        }
      );
    });
  },
};
