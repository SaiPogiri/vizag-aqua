import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { WATER_HUBS } from '../data/vizagData';
import type { WaterReportRecord } from '../types/aqua';

interface HubMapViewProps {
  reports: WaterReportRecord[];
  selectedHubId: string;
  onSelectHubForPickup: (hubId: string) => void;
}

export const HubMapView: React.FC<HubMapViewProps> = ({
  reports,
  selectedHubId,
  onSelectHubForPickup,
}) => {
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const [focusedId, setFocusedId] = useState(selectedHubId || WATER_HUBS[0].id);

  const focusedHub = useMemo(
    () => WATER_HUBS.find((h) => h.id === focusedId) ?? WATER_HUBS[0],
    [focusedId],
  );

  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;
    const map = L.map(mapElRef.current, {
      center: [17.795, 83.35],
      zoom: 12,
      scrollWheelZoom: false,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);
    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    WATER_HUBS.forEach((hub) => {
      const marker = L.circleMarker([hub.lat, hub.lng], {
        radius: hub.id === focusedId ? 10 : 7,
        fillColor: hub.type === 'solar_kiosk' ? '#10b981' : '#22d3ee',
        color: '#001018',
        weight: 2,
        fillOpacity: 0.95,
      });
      marker.bindTooltip(`${hub.name} • ₹${hub.pickupPrice}`);
      marker.on('click', () => setFocusedId(hub.id));
      marker.addTo(group);
    });

    reports.forEach((r) => {
      L.circleMarker([r.lat, r.lng], {
        radius: 6,
        fillColor: r.severity === 'high' ? '#ef4444' : '#f59e0b',
        color: '#000000',
        weight: 1.5,
        fillOpacity: 0.9,
      })
        .bindTooltip(`Alert: ${r.landmark}`)
        .addTo(group);
    });
  }, [focusedId, reports]);

  useEffect(() => {
    mapRef.current?.panTo([focusedHub.lat, focusedHub.lng], { animate: true });
  }, [focusedHub]);

  return (
    <div className="flex flex-col gap-4">
      <section className="vizag-glass p-[18px] flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] uppercase tracking-[0.8px] text-[#93a4b8] font-semibold">
            Nearby ₹15 Hubs (OpenStreetMap)
          </span>
          <span className="text-[11px] text-[#22d3ee] font-semibold tabular-nums">
            {WATER_HUBS.length} Hubs
          </span>
        </div>

        <div ref={mapElRef} className="h-[260px] w-full rounded-2xl overflow-hidden border border-white/12" />

        <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-3.5 flex flex-col gap-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <strong className="text-[14px] text-[#f5f9ff]">{focusedHub.name}</strong>
              <p className="text-[12px] text-[#93a4b8] mt-0.5">
                {focusedHub.address}, {focusedHub.area.split(' ')[0]}
              </p>
              <p className="text-[11px] text-[#93a4b8] mt-0.5 tabular-nums">
                TDS {focusedHub.tdsPpm} ppm • {focusedHub.hours}
              </p>
            </div>
            <span className="text-[15px] font-bold text-[#22d3ee] tabular-nums shrink-0">
              ₹{focusedHub.pickupPrice}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelectHubForPickup(focusedHub.id)}
            className="vizag-btn-primary w-full min-h-[42px] rounded-xl text-[13px] font-bold cursor-pointer"
          >
            Pick Up Here • ₹15 / 20L Can
          </button>
        </div>

        <div className="flex flex-col gap-1.5 max-h-[210px] overflow-y-auto pr-0.5">
          {WATER_HUBS.map((hub) => {
            const active = hub.id === focusedId;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => setFocusedId(hub.id)}
                className={`w-full rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2 text-left transition cursor-pointer ${
                  active
                    ? 'vizag-tile-selected'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[#f5f9ff] truncate">{hub.name}</div>
                  <div className="text-[11px] text-[#93a4b8] truncate">
                    {hub.area.split(' ')[0]} • TDS {hub.tdsPpm}
                  </div>
                </div>
                <span className="text-[12px] font-bold text-[#22d3ee] tabular-nums shrink-0">
                  ₹{hub.pickupPrice}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
