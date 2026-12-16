import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  Compass,
  Crosshair,
  Download,
  MapPin,
  RotateCcw,
  WifiOff,
} from 'lucide-react';
import type { Language, OmanCityDef, OmanRegionId, WeatherZone } from '../types';
import { OMAN_CITIES, OMAN_REGIONS } from '../data/omanLocations';
import {
  OFFLINE_MAP_SEGMENTS,
  downloadGpxSegment,
  type OfflineMapSegment,
} from '../utils/offlineMaps';
import { UI_COPY } from '../i18n/translations';

interface WadiInteractiveMapProps {
  lang: Language;
  isOffline: boolean;
  selectedCityId: string;
  weatherById: Record<string, WeatherZone>;
  hasLiveWeather: boolean;
  weatherError: string | null;
  weatherLastUpdatedIso: string | null;
  onSelectCity: (regionId: OmanRegionId, cityId: string) => void;
}

type MapFilterMode = 'all' | 'alerts' | 'wadis' | 'weather';

// Simplified Oman mainland + Musandam vector polygons for offline vector & tileerror fallback rendering
const OMAN_MAINLAND_POLYGON: [number, number][] = [
  [24.3, 56.45],
  [24.75, 56.47],
  [23.95, 57.42],
  [23.62, 58.58],
  [23.15, 59.05],
  [22.58, 59.54],
  [22.42, 59.84],
  [21.85, 59.52],
  [20.95, 58.82],
  [20.22, 57.88],
  [19.55, 57.72],
  [18.92, 57.32],
  [17.95, 56.35],
  [17.42, 55.28],
  [16.95, 54.68],
  [16.98, 54.05],
  [16.68, 53.1],
  [17.45, 52.82],
  [18.75, 52.05],
  [19.0, 52.0],
  [20.0, 55.0],
  [22.0, 55.66],
  [22.7, 55.22],
  [24.25, 55.76],
  [24.3, 56.45],
];

const OMAN_MUSANDAM_POLYGON: [number, number][] = [
  [26.39, 56.38],
  [26.25, 56.48],
  [25.72, 56.32],
  [25.64, 56.14],
  [26.02, 56.1],
  [26.26, 56.2],
  [26.39, 56.38],
];

const HAJAR_MOUNTAIN_SPINE: [number, number][] = [
  [24.15, 56.2],
  [23.58, 56.85],
  [23.24, 57.25],
  [23.07, 57.67],
  [22.92, 58.18],
  [22.65, 59.05],
];

function createWeatherPopupElement(
  city: OmanCityDef,
  regionName: string,
  weather: WeatherZone | undefined,
  isAr: boolean,
  elevationUnit: string
): HTMLElement {
  const root = document.createElement('div');
  root.className = 'space-y-1.5 min-w-[180px]';
  root.dir = isAr ? 'rtl' : 'ltr';

  const kicker = document.createElement('div');
  kicker.style.fontSize = '11px';
  kicker.style.opacity = '0.75';
  kicker.textContent = `${regionName} · ${city.elevationM} ${elevationUnit}`;
  root.appendChild(kicker);

  const title = document.createElement('div');
  title.style.fontWeight = '700';
  title.style.fontSize = '13px';
  title.textContent = isAr ? city.nameAr : city.nameEn;
  root.appendChild(title);

  if (weather) {
    const metrics = document.createElement('div');
    metrics.style.fontFamily = 'var(--font-mono)';
    metrics.style.fontSize = '12px';
    metrics.style.fontWeight = '600';
    metrics.textContent = `${weather.temperatureC.toFixed(1)}°C · ${weather.precipitationMm.toFixed(1)} mm (${weather.precipitationProbMax}%)`;
    root.appendChild(metrics);

    const advice = document.createElement('div');
    advice.style.fontSize = '11px';
    advice.style.lineHeight = '1.35';
    advice.textContent = isAr ? weather.safetyAdviceAr : weather.safetyAdviceEn;
    root.appendChild(advice);
  } else {
    const coords = document.createElement('div');
    coords.style.fontFamily = 'var(--font-mono)';
    coords.style.fontSize = '11px';
    coords.textContent = `${city.latitude.toFixed(3)}, ${city.longitude.toFixed(3)}`;
    root.appendChild(coords);
  }

  return root;
}

function createWadiPopupElement(
  segment: OfflineMapSegment,
  isAr: boolean,
  onDownload: () => void,
  downloadLabel: string,
  approxDistanceNote: string
): HTMLElement {
  const entry = segment.waypoints[0];
  const root = document.createElement('div');
  root.className = 'space-y-1.5 min-w-[200px]';
  root.dir = isAr ? 'rtl' : 'ltr';

  const kicker = document.createElement('div');
  kicker.style.fontSize = '11px';
  kicker.style.color = '#B56E37';
  kicker.style.fontWeight = '600';
  kicker.textContent = isAr ? segment.terrainAr : segment.terrainEn;
  root.appendChild(kicker);

  const title = document.createElement('div');
  title.style.fontWeight = '700';
  title.style.fontSize = '13px';
  title.textContent = isAr ? segment.nameAr : segment.nameEn;
  root.appendChild(title);

  const entryLine = document.createElement('div');
  entryLine.style.fontSize = '11px';
  entryLine.textContent = isAr ? entry.nameAr : entry.nameEn;
  root.appendChild(entryLine);

  const coordLine = document.createElement('div');
  coordLine.style.fontFamily = 'var(--font-mono)';
  coordLine.style.fontSize = '11px';
  coordLine.style.opacity = '0.8';
  coordLine.textContent = `${entry.lat.toFixed(4)}, ${entry.lng.toFixed(4)} · ~${segment.distanceKm} km`;
  root.appendChild(coordLine);

  const approxLine = document.createElement('div');
  approxLine.style.fontSize = '10px';
  approxLine.style.opacity = '0.75';
  approxLine.textContent = approxDistanceNote;
  root.appendChild(approxLine);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = downloadLabel;
  btn.style.marginTop = '4px';
  btn.style.padding = '5px 10px';
  btn.style.borderRadius = '8px';
  btn.style.background = '#0E4D52';
  btn.style.color = '#ffffff';
  btn.style.fontSize = '11px';
  btn.style.fontWeight = '600';
  btn.style.border = 'none';
  btn.style.cursor = 'pointer';
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    onDownload();
  });
  root.appendChild(btn);

  return root;
}

export function WadiInteractiveMap({
  lang,
  isOffline,
  selectedCityId,
  weatherById,
  hasLiveWeather,
  weatherError,
  weatherLastUpdatedIso,
  onSelectCity,
}: WadiInteractiveMapProps) {
  const isAr = lang === 'ar';
  const t = UI_COPY[lang].radar.map;

  const [filterMode, setFilterMode] = useState<MapFilterMode>('all');
  const [activeWadiId, setActiveWadiId] = useState<string | null>(OFFLINE_MAP_SEGMENTS[8]?.id ?? null);
  const [tileLoadError, setTileLoadError] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const offlineVectorGroupRef = useRef<L.LayerGroup | null>(null);
  const pinsGroupRef = useRef<L.LayerGroup | null>(null);

  const selectedCity = useMemo(
    () => OMAN_CITIES.find((c) => c.id === selectedCityId) ?? OMAN_CITIES[0],
    [selectedCityId]
  );

  const activeWadiSegment = useMemo(
    () => OFFLINE_MAP_SEGMENTS.find((s) => s.id === activeWadiId) ?? null,
    [activeWadiId]
  );

  const activeAlertZones = useMemo(() => {
    return Object.values(weatherById).filter(
      (z) => z.floodRisk === 'high' || z.floodRisk === 'moderate' || z.heatRisk === 'extreme'
    );
  }, [weatherById]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [21.9, 57.3],
      zoom: 6,
      minZoom: 5,
      maxZoom: 15,
      zoomControl: true,
      attributionControl: true,
    });
    map.attributionControl.setPrefix('');

    const offlineVectorGroup = L.layerGroup().addTo(map);
    const pinsGroup = L.layerGroup().addTo(map);

    // Draw permanent Oman offline coastline & mountain ridge vector layer (serves as offline map & online fallback)
    L.polygon(OMAN_MAINLAND_POLYGON, {
      color: '#0E4D52',
      weight: 1.5,
      opacity: 0.55,
      fillColor: '#DFD6C5',
      fillOpacity: 0.45,
    }).addTo(offlineVectorGroup);

    L.polygon(OMAN_MUSANDAM_POLYGON, {
      color: '#0E4D52',
      weight: 1.5,
      opacity: 0.55,
      fillColor: '#DFD6C5',
      fillOpacity: 0.45,
    }).addTo(offlineVectorGroup);

    L.polyline(HAJAR_MOUNTAIN_SPINE, {
      color: '#B56E37',
      weight: 2,
      opacity: 0.55,
      dashArray: '4 5',
    }).addTo(offlineVectorGroup);

    // Subtle coordinate graticule for offline navigation context
    for (let lat = 17; lat <= 26; lat += 2) {
      L.polyline(
        [
          [lat, 51.5],
          [lat, 60.5],
        ],
        { color: '#5C554C', weight: 0.6, opacity: 0.18, interactive: false }
      ).addTo(offlineVectorGroup);
    }
    for (let lng = 52; lng <= 60; lng += 2) {
      L.polyline(
        [
          [16, lng],
          [26.8, lng],
        ],
        { color: '#5C554C', weight: 0.6, opacity: 0.18, interactive: false }
      ).addTo(offlineVectorGroup);
    }

    mapInstanceRef.current = map;
    offlineVectorGroupRef.current = offlineVectorGroup;
    pinsGroupRef.current = pinsGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      offlineVectorGroupRef.current = null;
      pinsGroupRef.current = null;
    };
  }, []);

  // Toggle live OpenStreetMap tiles vs zero-network Offline Oman Vector base with clean tileerror fallback
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    if (isOffline) {
      setTileLoadError(false);
      return;
    }

    setTileLoadError(false);
    let consecutiveTileErrors = 0;

    const tileLayer = L.tileLayer(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 18,
        crossOrigin: true,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      }
    );

    tileLayer.on('tileload', () => {
      consecutiveTileErrors = 0;
      setTileLoadError(false);
    });

    tileLayer.on('tileerror', () => {
      consecutiveTileErrors += 1;
      if (consecutiveTileErrors >= 3) {
        setTileLoadError(true);
        if (tileLayerRef.current && map.hasLayer(tileLayerRef.current)) {
          map.removeLayer(tileLayerRef.current);
        }
      }
    });

    tileLayer.addTo(map);
    tileLayerRef.current = tileLayer;
  }, [isOffline]);

  // Render Weather Alert Pins & Popular Wadi Entry Point Pins
  useEffect(() => {
    const map = mapInstanceRef.current;
    const pinsGroup = pinsGroupRef.current;
    if (!map || !pinsGroup) return;

    pinsGroup.clearLayers();

    const showWeather = filterMode === 'all' || filterMode === 'weather' || filterMode === 'alerts';
    const showWadis = filterMode === 'all' || filterMode === 'wadis';

    // 1. Weather Zone & Active Alert Pins
    if (showWeather) {
      OMAN_CITIES.forEach((city) => {
        const weather = weatherById[city.id];
        const isAlert =
          weather &&
          (weather.floodRisk === 'high' ||
            weather.floodRisk === 'moderate' ||
            weather.heatRisk === 'extreme');

        if (filterMode === 'alerts' && !isAlert) {
          return;
        }

        const isSelected = city.id === selectedCityId;
        let fillColor = '#5C7B7E';
        let strokeColor = '#ffffff';
        let radius = isSelected ? 9 : 6;

        if (weather) {
          if (weather.floodRisk === 'high') {
            fillColor = '#DC2626';
            radius = isSelected ? 10 : 8;
          } else if (weather.floodRisk === 'moderate' || weather.heatRisk === 'extreme') {
            fillColor = '#D97706';
            radius = isSelected ? 9.5 : 7.5;
          } else {
            fillColor = '#0E4D52';
          }
        }

        if (isSelected) {
          strokeColor = '#E4B887';
        }

        if (weather?.floodRisk === 'high') {
          L.circleMarker([city.latitude, city.longitude], {
            radius: radius + 6,
            color: '#DC2626',
            weight: 1.5,
            opacity: 0.55,
            fillColor: '#DC2626',
            fillOpacity: 0.18,
            interactive: false,
          }).addTo(pinsGroup);
        }

        const marker = L.circleMarker([city.latitude, city.longitude], {
          radius,
          color: strokeColor,
          weight: isSelected ? 3 : 1.75,
          fillColor,
          fillOpacity: 0.92,
        }).addTo(pinsGroup);

        const regionObj = OMAN_REGIONS.find((r) => r.id === city.regionId);
        const regionLabel = regionObj ? (isAr ? regionObj.nameAr : regionObj.nameEn) : city.regionId;

        marker.bindPopup(() =>
          createWeatherPopupElement(city, regionLabel, weather, isAr, t.elevationUnit)
        );
        marker.on('click', () => {
          onSelectCity(city.regionId, city.id);
        });
      });
    }

    // 2. Popular Wadi Entry Point Pins & Offline Waypoint Tracks
    if (showWadis) {
      OFFLINE_MAP_SEGMENTS.forEach((segment) => {
        const entry = segment.waypoints[0];
        if (!entry) return;

        const isActiveWadi = segment.id === activeWadiId;

        if (isActiveWadi && segment.waypoints.length > 1) {
          L.polyline(
            segment.waypoints.map((w) => [w.lat, w.lng] as [number, number]),
            {
              color: '#B56E37',
              weight: 3,
              opacity: 0.9,
              dashArray: '6 5',
            }
          ).addTo(pinsGroup);
        }

        const icon = L.divIcon({
          className: 'safar-wadi-pin',
          iconSize: [18, 18],
          iconAnchor: [9, 9],
          html: `<div style="width:16px;height:16px;border-radius:4px;transform:rotate(45deg);background:${
            isActiveWadi ? '#8B4E20' : '#B56E37'
          };border:2px solid ${
            isActiveWadi ? '#F6F2EA' : '#ffffff'
          };box-shadow:0 2px 6px rgba(0,0,0,0.28);"></div>`,
        });

        const wadiMarker = L.marker([entry.lat, entry.lng], { icon }).addTo(pinsGroup);
        wadiMarker.bindPopup(() =>
          createWadiPopupElement(
            segment,
            isAr,
            () => downloadGpxSegment(segment, lang),
            t.downloadGpxAction,
            t.approxDistanceNote
          )
        );
        wadiMarker.on('click', () => {
          setActiveWadiId(segment.id);
        });
      });
    }
  }, [
    filterMode,
    weatherById,
    selectedCityId,
    activeWadiId,
    isAr,
    lang,
    onSelectCity,
    t.downloadGpxAction,
    t.elevationUnit,
    t.approxDistanceNote,
  ]);

  const handleResetOmanView = () => {
    mapInstanceRef.current?.setView([21.9, 57.3], 6, { animate: true });
  };

  const handleFocusSelectedCity = () => {
    mapInstanceRef.current?.setView([selectedCity.latitude, selectedCity.longitude], 10, {
      animate: true,
    });
  };

  return (
    <div className="bg-white dark:bg-[#151C1E] rounded-2xl border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 p-4 sm:p-5 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 border-b border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C554C] dark:text-[#BDB4A6]">
            {isOffline ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-[#8B4E20] dark:text-[#E4B887]">
                <WifiOff className="w-3.5 h-3.5 shrink-0" />
                <span>{t.offlineVectorLabel}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-medium text-[#0E4D52] dark:text-[#5DC2C9]">
                <Compass className="w-3.5 h-3.5 shrink-0" />
                <span>{t.onlineTileLabel}</span>
              </span>
            )}
          </div>
          <h3 className="font-display-serif text-lg sm:text-xl lg:text-2xl font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
            {t.title}
          </h3>
          <p className="text-xs sm:text-sm text-[#5C554C] dark:text-[#BDB4A6]">
            {t.subtitle}
          </p>
        </div>

        {/* Layer Filter & Map Focus Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0 w-full lg:w-auto">
          <div className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 rounded-xl bg-[#F6F2EA] dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12">
            {(
              [
                ['all', t.filterAll],
                ['alerts', t.filterAlerts],
                ['wadis', t.filterWadis],
                ['weather', t.filterWeather],
              ] as const
            ).map(([mode, label]) => {
              const active = filterMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setFilterMode(mode)}
                  aria-pressed={active}
                  className={`min-h-[44px] sm:min-h-[34px] px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap text-center cursor-pointer ${
                    active
                      ? 'bg-[#0E4D52] dark:bg-[#146B72] text-white'
                      : 'text-[#5C554C] hover:text-[#1D1B18] dark:text-[#BDB4A6] dark:hover:text-[#F4EFE6]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleFocusSelectedCity}
            className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#1D1B18]/15 bg-[#FBF9F5] hover:bg-[#EFE9DF] text-[#1D1B18] dark:border-[#F4EFE6]/15 dark:bg-[#1B2326] dark:hover:bg-[#222C30] dark:text-[#F4EFE6] text-xs font-medium whitespace-nowrap cursor-pointer"
          >
            <Crosshair className="w-3.5 h-3.5 text-[#0E4D52] dark:text-[#5DC2C9]" />
            <span>{t.focusSelectedBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleResetOmanView}
            className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#1D1B18]/15 bg-[#FBF9F5] hover:bg-[#EFE9DF] text-[#1D1B18] dark:border-[#F4EFE6]/15 dark:bg-[#1B2326] dark:hover:bg-[#222C30] dark:text-[#F4EFE6] text-xs font-medium whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887]" />
            <span>{t.fitOmanBtn}</span>
          </button>
        </div>
      </div>

      {/* Active Weather Alert Quick-Jump Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#8B4E20] dark:text-[#E4B887]">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{t.activeAlertsPrefix}</span>
          </span>
          {!hasLiveWeather || isOffline || Boolean(weatherError) ? (
            <span className="font-medium text-amber-800 dark:text-amber-300">
              {t.liveWeatherUnavailable}
            </span>
          ) : activeAlertZones.length === 0 ? (
            <span className="text-[#5C554C] dark:text-[#BDB4A6]">{t.noActiveAlerts}</span>
          ) : (
            activeAlertZones.map((zone) => (
              <button
                key={zone.id}
                type="button"
                onClick={() => {
                  onSelectCity(zone.regionId, zone.id);
                  mapInstanceRef.current?.setView([zone.latitude, zone.longitude], 10, {
                    animate: true,
                  });
                }}
                className={`min-h-[44px] sm:min-h-[32px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  zone.floodRisk === 'high'
                    ? 'bg-red-50 border-red-300 text-red-900 dark:bg-red-950/50 dark:border-red-700/60 dark:text-red-200'
                    : 'bg-amber-50 border-amber-300 text-amber-950 dark:bg-amber-950/50 dark:border-amber-700/60 dark:text-amber-200'
                }`}
              >
                <span>{isAr ? zone.nameAr : zone.nameEn}</span>
                <span className="font-mono tabular-nums">
                  {zone.temperatureC.toFixed(0)}°C · {zone.precipitationProbMax}%
                </span>
              </button>
            ))
          )}
        </div>
        {weatherLastUpdatedIso && (
          <span className="font-mono tabular-nums text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
            {UI_COPY[lang].radar.lastUpdatedLabel}{' '}
            {new Date(weatherLastUpdatedIso).toLocaleTimeString(isAr ? 'ar-OM' : 'en-GB', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        )}
      </div>

      {/* Leaflet Interactive Map Canvas */}
      <div className="relative rounded-xl overflow-hidden border border-[#1D1B18]/12 dark:border-[#F4EFE6]/14">
        <div
          ref={mapContainerRef}
          aria-label={t.title}
          className="safar-leaflet-map w-full h-[270px] sm:h-[310px] lg:h-[420px] z-10"
        />
        {tileLoadError && !isOffline && (
          <div className="px-3 py-2 bg-amber-50 dark:bg-amber-950/60 border-t border-amber-200 dark:border-amber-700/50 text-[11px] font-medium text-amber-900 dark:text-amber-200 flex items-center gap-2">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>{t.tileFallbackNotice}</span>
          </div>
        )}
      </div>

      {/* Legend + Active Wadi Trailhead Quick Card */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#5C554C] dark:text-[#BDB4A6]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] shrink-0" />
            <span>{t.legendHigh}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D97706] shrink-0" />
            <span>{t.legendModerate}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0E4D52] shrink-0" />
            <span>{t.legendSafe}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rotate-45 bg-[#B56E37] shrink-0" />
            <span>{t.legendWadi}</span>
          </span>
        </div>

        {activeWadiSegment && (
          <div className="p-3 rounded-xl bg-[#FBF9F5] dark:bg-[#1B2326] border border-[#1D1B18]/10 dark:border-[#F4EFE6]/12 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1D1B18] dark:text-[#F4EFE6]">
                <MapPin className="w-3.5 h-3.5 text-[#B56E37] dark:text-[#E4B887] shrink-0" />
                <span>{isAr ? activeWadiSegment.nameAr : activeWadiSegment.nameEn}</span>
                <span className="font-mono tabular-nums text-[11px] font-normal text-[#5C554C] dark:text-[#BDB4A6]">
                  · ~{activeWadiSegment.distanceKm} km
                </span>
              </div>
              <div className="text-[11px] text-[#5C554C] dark:text-[#BDB4A6]">
                {isAr ? activeWadiSegment.coverageNoteAr : activeWadiSegment.coverageNoteEn}
              </div>
              <div className="text-[10px] text-[#8B4E20] dark:text-[#E4B887]">
                {t.approxDistanceNote}
              </div>
            </div>

            <button
              type="button"
              onClick={() => downloadGpxSegment(activeWadiSegment, lang)}
              className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E4D52] hover:bg-[#093539] dark:bg-[#146B72] text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.downloadGpxAction}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
