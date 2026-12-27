import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { List, MapPin, WifiOff } from 'lucide-react';
import { t } from '../../i18n/translations';
import type {
  Community,
  Language,
  Locality,
  WaterReport,
  WaterSupplier,
} from '../../types/v2';
import { ProvenanceTag } from '../common/ProvenanceTag';

interface VizagMapViewProps {
  lang: Language;
  localities: Locality[];
  suppliers: WaterSupplier[];
  communities: Community[];
  reports: WaterReport[];
}

type LayerKey = 'localities' | 'suppliers' | 'communities' | 'shortages' | 'leakages';

interface MapItem {
  id: string;
  layer: LayerKey;
  title: string;
  subtitle: string;
  lat: number;
  lng: number;
  localityId: string;
  color: string;
  source: 'sample' | 'user' | 'verified';
}

export const VizagMapView: React.FC<VizagMapViewProps> = ({
  lang,
  localities,
  suppliers,
  communities,
  reports,
}) => {
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [localityFilter, setLocalityFilter] = useState<string>('all');
  const [activeLayers, setActiveLayers] = useState<Record<LayerKey, boolean>>({
    localities: true,
    suppliers: true,
    communities: true,
    shortages: true,
    leakages: true,
  });
  const [tileError, setTileError] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);

  const allItems = useMemo<MapItem[]>(() => {
    const items: MapItem[] = [];
    localities.forEach((loc) => {
      items.push({
        id: `loc-${loc.id}`,
        layer: 'localities',
        title: lang === 'te' ? loc.nameTe : loc.nameEn,
        subtitle: `Status: ${loc.waterStatus} · Demand: ${loc.demandLevel} · ${loc.dailySupplyHours}h/day`,
        lat: loc.lat,
        lng: loc.lng,
        localityId: loc.id,
        color: loc.waterStatus === 'critical' ? '#dc2626' : loc.waterStatus === 'limited' ? '#f59e0b' : '#0369a1',
        source: loc.recordSource,
      });
    });
    suppliers.forEach((s) => {
      items.push({
        id: `sup-${s.id}`,
        layer: 'suppliers',
        title: s.businessName,
        subtitle: `${s.isOnline ? 'Online' : 'Offline'} · ${s.operatingHours}`,
        lat: s.lat,
        lng: s.lng,
        localityId: s.serviceLocalityIds[0] ?? 'all',
        color: '#0d9488',
        source: s.recordSource,
      });
    });
    communities.forEach((c) => {
      items.push({
        id: `com-${c.id}`,
        layer: 'communities',
        title: lang === 'te' ? c.nameTe : c.nameEn,
        subtitle: `${c.type} · ${c.memberCount} members`,
        lat: c.lat,
        lng: c.lng,
        localityId: c.localityId,
        color: '#6366f1',
        source: c.recordSource,
      });
    });
    reports.forEach((r) => {
      const isLeak = r.category === 'leakage' || r.category === 'overflow';
      items.push({
        id: `rpt-${r.id}`,
        layer: isLeak ? 'leakages' : 'shortages',
        title: `${r.category.replace(/_/g, ' ')}: ${r.landmark}`,
        subtitle: `Severity: ${r.severity} · ${r.status}`,
        lat: r.lat,
        lng: r.lng,
        localityId: r.localityId,
        color: isLeak ? '#ea580c' : '#dc2626',
        source: r.recordSource,
      });
    });
    return items;
  }, [localities, suppliers, communities, reports, lang]);

  const visibleItems = useMemo(
    () =>
      allItems.filter(
        (it) =>
          activeLayers[it.layer] &&
          (localityFilter === 'all' || it.localityId === localityFilter),
      ),
    [allItems, activeLayers, localityFilter],
  );

  useEffect(() => {
    if (viewMode !== 'map' || !mapContainerRef.current) return;
    if (!mapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [17.738, 83.318],
        zoom: 12,
        scrollWheelZoom: false,
      });
      const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      });
      tileLayer.on('tileerror', () => setTileError(true));
      tileLayer.on('tileload', () => setTileError(false));
      tileLayer.addTo(map);
      markerLayerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerLayerRef.current = null;
      }
    };
  }, [viewMode]);

  useEffect(() => {
    if (viewMode !== 'map' || !markerLayerRef.current || !mapRef.current) return;
    markerLayerRef.current.clearLayers();
    visibleItems.forEach((it) => {
      const marker = L.circleMarker([it.lat, it.lng], {
        radius: it.layer === 'localities' ? 9 : 7,
        fillColor: it.color,
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.9,
      });
      marker.bindPopup(
        `<div style="font-family:sans-serif;font-size:12px;"><strong>${it.title
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')}</strong><br/>${it.subtitle
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')}<br/><em style="color:#64748b;">${it.source} data</em></div>`,
      );
      marker.addTo(markerLayerRef.current!);
    });
  }, [visibleItems, viewMode]);

  const toggleLayer = (key: LayerKey) => {
    setActiveLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const layerLabels: { key: LayerKey; label: string; color: string }[] = [
    { key: 'localities', label: 'Localities', color: '#0369a1' },
    { key: 'suppliers', label: 'Suppliers', color: '#0d9488' },
    { key: 'communities', label: 'Communities', color: '#6366f1' },
    { key: 'shortages', label: 'Shortage Hotspots', color: '#dc2626' },
    { key: 'leakages', label: 'Leakages', color: '#ea580c' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0b2545] dark:text-[#f0f6fc]">
            {lang === 'te' ? 'విశాఖపట్నం నీటి మ్యాప్' : 'Visakhapatnam Water Map'}
          </h2>
          <p className="mt-1 text-sm text-[#5b7188] dark:text-[#93adc8]">
            OpenStreetMap + Leaflet (no API key). Markers represent sample and user-created local records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={localityFilter}
            onChange={(e) => setLocalityFilter(e.target.value)}
            className="rounded-lg border border-[#d8e3ee] bg-white px-3 py-2 text-sm text-[#0b2545] dark:border-[#1e3552] dark:bg-[#0f2138] dark:text-[#f0f6fc]"
          >
            <option value="all">{t(lang, 'allLocalities')}</option>
            {localities.map((l) => (
              <option key={l.id} value={l.id}>
                {lang === 'te' ? l.nameTe : l.nameEn}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-lg border border-[#d8e3ee] bg-white p-0.5 dark:border-[#1e3552] dark:bg-[#0f2138]">
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium ${
                viewMode === 'map'
                  ? 'bg-[#0b2545] text-white dark:bg-[#38bdf8] dark:text-[#071324]'
                  : 'text-[#334e68] dark:text-[#cbd9e8]'
              }`}
            >
              <MapPin className="h-4 w-4" />
              {t(lang, 'mapView')}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium ${
                viewMode === 'list'
                  ? 'bg-[#0b2545] text-white dark:bg-[#38bdf8] dark:text-[#071324]'
                  : 'text-[#334e68] dark:text-[#cbd9e8]'
              }`}
            >
              <List className="h-4 w-4" />
              {t(lang, 'listView')}
            </button>
          </div>
        </div>
      </div>

      {/* Layer Toggles */}
      <div className="flex flex-wrap gap-2">
        {layerLabels.map((ly) => {
          const active = activeLayers[ly.key];
          return (
            <button
              key={ly.key}
              type="button"
              onClick={() => toggleLayer(ly.key)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? 'border-[#0b2545]/30 bg-white text-[#0b2545] dark:border-[#38bdf8]/40 dark:bg-[#0f2138] dark:text-[#f0f6fc]'
                  : 'border-[#e5edf5] bg-transparent text-[#829ab1] opacity-70 dark:border-[#1a2f4a]'
              }`}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: ly.color }} />
              {ly.label}
            </button>
          );
        })}
      </div>

      {tileError && viewMode === 'map' && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#f59e0b]/40 bg-[#fffbeb] px-4 py-3 text-sm text-[#78350f] dark:bg-[#2a1f0a] dark:text-[#fde68a]">
          <div className="flex items-center gap-2">
            <WifiOff className="h-4 w-4" />
            <span>Map tiles could not load offline. Switch to List view for full local coordinates.</span>
          </div>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className="rounded-lg bg-[#0b2545] px-3 py-1 text-xs font-semibold text-white"
          >
            Open List View
          </button>
        </div>
      )}

      {viewMode === 'map' ? (
        <div className="overflow-hidden rounded-xl border border-[#d8e3ee] bg-white dark:border-[#1e3552] dark:bg-[#0f2138]">
          <div ref={mapContainerRef} className="h-[460px] w-full" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {visibleItems.length === 0 ? (
            <p className="rounded-xl border border-[#d8e3ee] bg-white p-6 text-sm text-[#5b7188] dark:border-[#1e3552] dark:bg-[#0f2138]">
              No map markers match the selected filters.
            </p>
          ) : (
            visibleItems.map((it) => (
              <div
                key={it.id}
                className="rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: it.color }} />
                    <span className="text-xs font-medium capitalize text-[#5b7188] dark:text-[#93adc8]">
                      {it.layer}
                    </span>
                  </div>
                  <ProvenanceTag source={it.source} lang={lang} />
                </div>
                <h4 className="mt-1.5 font-semibold text-[#0b2545] dark:text-[#f0f6fc]">{it.title}</h4>
                <p className="mt-0.5 text-xs text-[#334e68] dark:text-[#cbd9e8]">{it.subtitle}</p>
                <div className="mt-1.5 font-mono text-[11px] tabular-nums text-[#5b7188] dark:text-[#93adc8]">
                  {it.lat.toFixed(4)}, {it.lng.toFixed(4)}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
