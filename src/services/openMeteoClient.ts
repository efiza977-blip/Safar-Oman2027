import { OMAN_CITIES, OMAN_REGIONS } from '../data/omanLocations';
import type {
  OmanCityDef,
  TripLocationForecast,
  TripWeatherDayForecast,
  WeatherZone,
} from '../types';

const REGION_BY_ID = new Map(OMAN_REGIONS.map((r) => [r.id, r]));
const CITY_BY_ID = new Map(OMAN_CITIES.map((c) => [c.id, c]));

const WEATHER_CACHE_TTL_MS = 120_000;
const FORECAST_CACHE_TTL_MS = 180_000;
const WEATHER_FETCH_TIMEOUT_MS = 10_000;

async function fetchWeatherWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), WEATHER_FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

const cityWeatherCache = new Map<string, { timestamp: number; data: WeatherZone }>();
const tripForecastCache = new Map<string, { timestamp: number; data: TripLocationForecast }>();

export function decodeWmoWeather(code: number): { en: string; ar: string } {
  if (code === 0) return { en: 'Clear Desert Sky', ar: 'سماء صافية' };
  if (code <= 3) return { en: 'Partly Cloudy', ar: 'غائم جزئياً' };
  if (code === 45 || code === 48) return { en: 'Mountain Mist / Fog', ar: 'ضباب خفيف' };
  if (code >= 51 && code <= 67) return { en: 'Rain Showers', ar: 'زخات مطر' };
  if (code >= 80 && code <= 82) return { en: 'Passing Wadi Showers', ar: 'أمطار متفرقة' };
  if (code >= 95) return { en: 'Thunderstorm Cell', ar: 'عواصف رعدية' };
  return { en: 'Variable Skies', ar: 'أجواء متقلبة' };
}

function evaluateSafety(
  loc: OmanCityDef,
  tempC: number,
  precipMm: number,
  precipProbMax: number,
  weatherCode: number
): {
  floodRisk: 'low' | 'moderate' | 'high';
  heatRisk: 'comfortable' | 'caution' | 'extreme';
  safetyAdviceEn: string;
  safetyAdviceAr: string;
} {
  let floodRisk: 'low' | 'moderate' | 'high' = 'low';
  if (precipMm >= 2.5 || weatherCode >= 95 || precipProbMax >= 65) {
    floodRisk = 'high';
  } else if (precipMm > 0.2 || precipProbMax >= 30 || (weatherCode >= 51 && weatherCode <= 82)) {
    floodRisk = 'moderate';
  }

  let heatRisk: 'comfortable' | 'caution' | 'extreme' = 'comfortable';
  if (tempC >= 39) {
    heatRisk = 'extreme';
  } else if (tempC >= 31) {
    heatRisk = 'caution';
  }

  let safetyAdviceEn = '';
  let safetyAdviceAr = '';

  if (floodRisk === 'high') {
    safetyAdviceEn = `Active rainfall or storm probability (${precipProbMax}%) near ${loc.nameEn}. Do not cross low-lying wadi beds or gorges.`;
    safetyAdviceAr = `أمطار أو احتمالية عواصف مرتفعة (${precipProbMax}٪) قرب ${loc.nameAr}. يُمنع عبور بطون الأودية نهائياً.`;
  } else if (floodRisk === 'moderate') {
    safetyAdviceEn = `Monitor upstream mountain clouds around ${loc.nameEn}; avoid narrow slot canyons if drizzle intensifies.`;
    safetyAdviceAr = `راقب السحب الجبلية في أعالي ${loc.nameAr} وتجنب الممرات الضيقة إذا اشتد الهطول.`;
  } else if (heatRisk === 'extreme') {
    safetyAdviceEn = `Peak thermal index (${tempC.toFixed(1)}°C). Shift outdoor hikes before 09:30 AM and shelter indoors 12:00–16:00.`;
    safetyAdviceAr = `حرارة عالية (${tempC.toFixed(1)}°م). خطط للمشي قبل ٩:٣٠ صباحاً والاحتماء بالظل من ١٢ إلى ٤ عصراً.`;
  } else if (heatRisk === 'caution') {
    safetyAdviceEn = `Dry wadi bed conditions. Carry 2L water per person and use shaded falaj paths at midday.`;
    safetyAdviceAr = `أجواء مستقرة في الأودية. احمل لترين ماء لكل شخص والتزم بمسارات الظل وقت الظهيرة.`;
  } else {
    safetyAdviceEn = `Clear conditions at ${loc.nameEn} (${tempC.toFixed(1)}°C). Ideal window for heritage walks and wadi trails.`;
    safetyAdviceAr = `أجواء ممتازة ومستقرة في ${loc.nameAr} (${tempC.toFixed(1)}°م). وقت مثالي للمسارات الجبلية والأودية.`;
  }

  return { floodRisk, heatRisk, safetyAdviceEn, safetyAdviceAr };
}

export async function fetchLiveOmanWeather(
  cityIds: string[],
  forceRefresh = false
): Promise<{ zones: WeatherZone[]; cached: boolean; liveLoaded: boolean; fetchedAt: string }> {
  const requestedIds = Array.from(
    new Set(cityIds.map((id) => id.trim()).filter((id) => CITY_BY_ID.has(id)))
  ).slice(0, 12);

  if (requestedIds.length === 0) {
    throw new Error('Please select at least one valid Oman city.');
  }

  try {
    const query = new URLSearchParams({
      cityIds: requestedIds.join(','),
      ...(forceRefresh ? { refresh: '1' } : {}),
    });
    const proxyRes = await fetchWeatherWithTimeout(`/api/weather?${query.toString()}`);
    const contentType = proxyRes.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const proxyData = (await proxyRes.json()) as {
        zones?: WeatherZone[];
        cached?: boolean;
        fetchedAt?: string;
        error?: string;
      };
      if (!proxyRes.ok) {
        throw new Error(proxyData.error || `Weather service returned HTTP ${proxyRes.status}.`);
      }
      if (Array.isArray(proxyData.zones) && proxyData.zones.length > 0) {
        const fetchedAt = proxyData.fetchedAt || new Date().toISOString();
        proxyData.zones.forEach((zone) => {
          cityWeatherCache.set(zone.id, { timestamp: Date.now(), data: zone });
        });
        return {
          zones: proxyData.zones,
          cached: Boolean(proxyData.cached),
          liveLoaded: true,
          fetchedAt,
        };
      }
    }
  } catch (proxyErr) {
    // Fall through to direct Open-Meteo only when /api/weather endpoint isn't mounted (e.g. static deploy)
    if (proxyErr instanceof Error && /Open-Meteo|HTTP 502/i.test(proxyErr.message)) {
      throw proxyErr;
    }
  }

  const now = Date.now();
  const missingCities: OmanCityDef[] = [];
  for (const id of requestedIds) {
    const cached = cityWeatherCache.get(id);
    if (forceRefresh || !cached || now - cached.timestamp >= WEATHER_CACHE_TTL_MS) {
      const def = CITY_BY_ID.get(id);
      if (def) missingCities.push(def);
    }
  }

  if (missingCities.length > 0) {
    const lats = missingCities.map((l) => l.latitude).join(',');
    const lngs = missingCities.map((l) => l.longitude).join(',');
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&hourly=precipitation_probability&forecast_days=1&timezone=Asia%2FMuscat`;

    const upstream = await fetchWeatherWithTimeout(url).catch(() => {
      throw new Error('Live weather timed out on slow connection. Please retry.');
    });
    if (!upstream.ok) {
      throw new Error(`Open-Meteo service returned HTTP ${upstream.status}. Please retry shortly.`);
    }

    type OpenMeteoEntry = {
      current?: {
        temperature_2m?: number;
        apparent_temperature?: number;
        relative_humidity_2m?: number;
        precipitation?: number;
        weather_code?: number;
        wind_speed_10m?: number;
        time?: string;
      };
      hourly?: {
        precipitation_probability?: number[];
      };
    };

    const rawPayload = (await upstream.json()) as OpenMeteoEntry | OpenMeteoEntry[];
    const payloadList = Array.isArray(rawPayload) ? rawPayload : [rawPayload];

    if (payloadList.length !== missingCities.length) {
      throw new Error('Unexpected response format from Open-Meteo.');
    }

    missingCities.forEach((loc, idx) => {
      const entry = payloadList[idx] ?? {};
      const current = entry.current ?? {};
      const tempC = Number(current.temperature_2m ?? 26);
      const apparentC = Number(current.apparent_temperature ?? tempC);
      const humidityPct = Number(current.relative_humidity_2m ?? 40);
      const precipMm = Number(current.precipitation ?? 0);
      const windSpeedKmh = Number(current.wind_speed_10m ?? 10);
      const weatherCode = Number(current.weather_code ?? 0);
      const probs = entry.hourly?.precipitation_probability ?? [0];
      const precipProbMax = Math.max(...probs.map((p) => Number(p) || 0));

      const condition = decodeWmoWeather(weatherCode);
      const safety = evaluateSafety(loc, tempC, precipMm, precipProbMax, weatherCode);
      const regionDef = REGION_BY_ID.get(loc.regionId);

      const zone: WeatherZone = {
        id: loc.id,
        regionId: loc.regionId,
        nameEn: loc.nameEn,
        nameAr: loc.nameAr,
        regionEn: regionDef?.nameEn ?? loc.regionId,
        regionAr: regionDef?.nameAr ?? loc.regionId,
        latitude: loc.latitude,
        longitude: loc.longitude,
        elevationM: loc.elevationM,
        temperatureC: tempC,
        apparentTemperatureC: apparentC,
        humidityPct,
        windSpeedKmh,
        precipitationMm: precipMm,
        precipitationProbMax: precipProbMax,
        weatherCode,
        conditionEn: condition.en,
        conditionAr: condition.ar,
        floodRisk: safety.floodRisk,
        heatRisk: safety.heatRisk,
        safetyAdviceEn: safety.safetyAdviceEn,
        safetyAdviceAr: safety.safetyAdviceAr,
        updatedAt: current.time ?? new Date().toISOString(),
      };

      cityWeatherCache.set(loc.id, { timestamp: Date.now(), data: zone });
    });
  }

  const zones = requestedIds
    .map((id) => cityWeatherCache.get(id)?.data)
    .filter((z): z is WeatherZone => Boolean(z));

  return {
    zones,
    cached: missingCities.length === 0,
    liveLoaded: true,
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchTripForecast3Day(
  cityIds: string[],
  forceRefresh = false
): Promise<{ forecasts: TripLocationForecast[]; cached: boolean; liveLoaded: boolean; fetchedAt: string }> {
  const requestedIds = Array.from(
    new Set(cityIds.map((id) => id.trim()).filter((id) => CITY_BY_ID.has(id)))
  ).slice(0, 6);

  if (requestedIds.length === 0) {
    throw new Error('Please provide at least one valid Oman location.');
  }

  try {
    const query = new URLSearchParams({
      cityIds: requestedIds.join(','),
      ...(forceRefresh ? { refresh: '1' } : {}),
    });
    const proxyRes = await fetchWeatherWithTimeout(`/api/trip-forecast?${query.toString()}`);
    const contentType = proxyRes.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const proxyData = (await proxyRes.json()) as {
        forecasts?: TripLocationForecast[];
        cached?: boolean;
        fetchedAt?: string;
        error?: string;
      };
      if (!proxyRes.ok) {
        throw new Error(proxyData.error || `3-day forecast returned HTTP ${proxyRes.status}.`);
      }
      if (Array.isArray(proxyData.forecasts) && proxyData.forecasts.length > 0) {
        const fetchedAt = proxyData.fetchedAt || new Date().toISOString();
        proxyData.forecasts.forEach((forecast) => {
          tripForecastCache.set(forecast.cityId, { timestamp: Date.now(), data: forecast });
        });
        return {
          forecasts: proxyData.forecasts,
          cached: Boolean(proxyData.cached),
          liveLoaded: true,
          fetchedAt,
        };
      }
    }
  } catch (proxyErr) {
    if (proxyErr instanceof Error && /Open-Meteo|HTTP 502/i.test(proxyErr.message)) {
      throw proxyErr;
    }
  }

  const now = Date.now();
  const missingCities: OmanCityDef[] = [];
  for (const id of requestedIds) {
    const cached = tripForecastCache.get(id);
    if (forceRefresh || !cached || now - cached.timestamp >= FORECAST_CACHE_TTL_MS) {
      const def = CITY_BY_ID.get(id);
      if (def) missingCities.push(def);
    }
  }

  if (missingCities.length > 0) {
    const lats = missingCities.map((l) => l.latitude).join(',');
    const lngs = missingCities.map((l) => l.longitude).join(',');
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&forecast_days=3&timezone=Asia%2FMuscat`;

    const upstream = await fetchWeatherWithTimeout(url).catch(() => {
      throw new Error('3-day weather forecast timed out. Please retry shortly.');
    });
    if (!upstream.ok) {
      throw new Error(
        `Open-Meteo 3-day forecast returned HTTP ${upstream.status}. Please retry shortly.`
      );
    }

    type OpenMeteoDailyEntry = {
      daily?: {
        time?: string[];
        weather_code?: number[];
        temperature_2m_max?: number[];
        temperature_2m_min?: number[];
        precipitation_sum?: number[];
        precipitation_probability_max?: number[];
      };
    };

    const rawPayload = (await upstream.json()) as OpenMeteoDailyEntry | OpenMeteoDailyEntry[];
    const payloadList = Array.isArray(rawPayload) ? rawPayload : [rawPayload];

    if (payloadList.length !== missingCities.length) {
      throw new Error('Unexpected 3-day forecast format from Open-Meteo.');
    }

    missingCities.forEach((loc, idx) => {
      const daily = payloadList[idx]?.daily ?? {};
      const times = daily.time ?? [];
      const codes = daily.weather_code ?? [];
      const maxTemps = daily.temperature_2m_max ?? [];
      const minTemps = daily.temperature_2m_min ?? [];
      const precipSums = daily.precipitation_sum ?? [];
      const precipProbs = daily.precipitation_probability_max ?? [];

      const days: TripWeatherDayForecast[] = times.slice(0, 3).map((date, dayIdx) => {
        const code = Number(codes[dayIdx] ?? 0);
        const cond = decodeWmoWeather(code);
        return {
          date,
          tempMaxC: Number(maxTemps[dayIdx] ?? 29),
          tempMinC: Number(minTemps[dayIdx] ?? 19),
          precipitationMm: Number(precipSums[dayIdx] ?? 0),
          precipitationProbMax: Number(precipProbs[dayIdx] ?? 0),
          weatherCode: code,
          conditionEn: cond.en,
          conditionAr: cond.ar,
        };
      });

      const forecast: TripLocationForecast = {
        cityId: loc.id,
        nameEn: loc.nameEn,
        nameAr: loc.nameAr,
        matchedPlaceEn: loc.nameEn,
        matchedPlaceAr: loc.nameAr,
        elevationM: loc.elevationM,
        days,
        updatedAt: new Date().toISOString(),
      };

      tripForecastCache.set(loc.id, { timestamp: Date.now(), data: forecast });
    });
  }

  const forecasts = requestedIds
    .map((id) => tripForecastCache.get(id)?.data)
    .filter((f): f is TripLocationForecast => Boolean(f));

  return {
    forecasts,
    cached: missingCities.length === 0,
    liveLoaded: true,
    fetchedAt: new Date().toISOString(),
  };
}
