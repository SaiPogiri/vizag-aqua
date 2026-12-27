import React, { useState } from 'react';
import { BookingView } from './components/BookingView';
import { EcoIdeasView } from './components/EcoIdeasView';
import { HubMapView } from './components/HubMapView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { VendorView } from './components/VendorView';
import { WATER_HUBS } from './data/vizagData';
import {
  clearDemoCache,
  getCachedOrders,
  getCachedReports,
  getCachedVendorOnline,
  saveCachedOrders,
  saveCachedReports,
  saveCachedVendorOnline,
} from './services/localCache';
import type { AppMode, CustomerSection, OrderRecord, WaterReportRecord } from './types/aqua';

export function App() {
  const [mode, setMode] = useState<AppMode>('customer');
  const [section, setSection] = useState<CustomerSection>('book');
  const [orders, setOrders] = useState<OrderRecord[]>(() => getCachedOrders());
  const [reports, setReports] = useState<WaterReportRecord[]>(() => getCachedReports());
  const [vendorOnline, setVendorOnline] = useState<boolean>(() => getCachedVendorOnline());
  const [selectedHubId, setSelectedHubId] = useState<string>(WATER_HUBS[0].id);

  const handlePlaceOrder = (order: OrderRecord) => {
    const next = [order, ...orders];
    setOrders(next);
    saveCachedOrders(next);
  };

  const handleUpdateStatus = (id: string, nextStatus: number) => {
    const next = orders.map((o) => (o.id === id ? { ...o, status: nextStatus } : o));
    setOrders(next);
    saveCachedOrders(next);
  };

  const handleRejectOrder = (id: string) => {
    const next = orders.filter((o) => o.id !== id);
    setOrders(next);
    saveCachedOrders(next);
  };

  const handleToggleOnline = () => {
    const next = !vendorOnline;
    setVendorOnline(next);
    saveCachedVendorOnline(next);
  };

  const handleSubmitReport = (report: WaterReportRecord) => {
    const next = [report, ...reports];
    setReports(next);
    saveCachedReports(next);
  };

  const handleResetCache = () => {
    clearDemoCache();
    setOrders([]);
    setReports(getCachedReports());
    setVendorOnline(true);
  };

  return (
    <div className="mx-auto w-full max-w-[440px] flex flex-col gap-4">
      {/* Original Sticky Dark-Glass Header */}
      <header className="vizag-glass sticky top-3 z-20 px-4 py-3.5 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="vizag-logo h-[38px] w-[38px] shrink-0 rounded-[12px] grid place-items-center text-[20px]">
            💧
          </div>
          <div className="min-w-0">
            <h1 className="text-[16px] font-bold tracking-[0.2px] leading-tight truncate">
              Vizag Aqua
            </h1>
            <p className="text-[11px] text-[#93a4b8] leading-tight truncate">
              Madhurawada &amp; Nearby
            </p>
          </div>
        </div>

        <div className="flex shrink-0 rounded-full border border-white/12 bg-white/[0.06] p-[3px]">
          <button
            type="button"
            onClick={() => setMode('customer')}
            className={`rounded-full px-3 py-1.5 text-[12px] font-semibold transition cursor-pointer ${
              mode === 'customer' ? 'vizag-mode-active' : 'text-[#93a4b8] hover:text-white'
            }`}
          >
            Customer
          </button>
          <button
            type="button"
            onClick={() => setMode('vendor')}
            className={`rounded-full px-3 py-1.5 text-[12px] font-semibold transition cursor-pointer ${
              mode === 'vendor' ? 'vizag-mode-active' : 'text-[#93a4b8] hover:text-white'
            }`}
          >
            Vendor
          </button>
        </div>
      </header>

      <PWAInstallButton />

      {mode === 'customer' ? (
        <main className="flex flex-col gap-4">
          {/* Compact 3-way sub-tabs (NO Docs tab in UI) */}
          <div className="grid grid-cols-3 gap-1 rounded-full border border-white/12 bg-white/[0.05] p-1">
            {(
              [
                { id: 'book', label: 'Book' },
                { id: 'hubs', label: 'Hub Map' },
                { id: 'eco', label: 'Save Water' },
              ] as { id: CustomerSection; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`min-h-[34px] rounded-full text-[12px] font-semibold transition cursor-pointer ${
                  section === tab.id ? 'vizag-mode-active' : 'text-[#93a4b8] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {section === 'book' && (
            <BookingView
              orders={orders}
              selectedHubId={selectedHubId}
              onSelectHubId={setSelectedHubId}
              onPlaceOrder={handlePlaceOrder}
              onOpenHubs={() => setSection('hubs')}
            />
          )}

          {section === 'hubs' && (
            <HubMapView
              reports={reports}
              selectedHubId={selectedHubId}
              onSelectHubForPickup={(hubId) => {
                setSelectedHubId(hubId);
                setSection('book');
              }}
            />
          )}

          {section === 'eco' && (
            <EcoIdeasView
              orders={orders}
              reports={reports}
              onSubmitReport={handleSubmitReport}
            />
          )}
        </main>
      ) : (
        <main className="flex flex-col gap-4">
          <VendorView
            orders={orders}
            vendorOnline={vendorOnline}
            onToggleOnline={handleToggleOnline}
            onUpdateStatus={handleUpdateStatus}
            onRejectOrder={handleRejectOrder}
          />
        </main>
      )}

      <footer className="text-center text-[11px] text-[#93a4b8]/80 pt-1">
        Vizag Aqua • Stored in local browser cache (no DB/server yet) •{' '}
        <button
          type="button"
          onClick={handleResetCache}
          className="underline hover:text-white cursor-pointer"
        >
          Reset demo
        </button>
      </footer>

      <OfflineIndicator />
    </div>
  );
}

export default App;
