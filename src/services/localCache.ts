import type { OrderRecord, WaterReportRecord } from '../types/aqua';

/**
 * Pure client-side open-source cache (localStorage).
 * Zero backend server and zero database required right now.
 */
const ORDERS_KEY = 'vizag_aqua_orders_cache';
const REPORTS_KEY = 'vizag_aqua_reports_cache';
const VENDOR_ONLINE_KEY = 'vizag_aqua_vendor_online';

export const DEMO_ORDERS: OrderRecord[] = [];

export const DEMO_REPORTS: WaterReportRecord[] = [
  {
    id: 'RPT-1042',
    category: 'leak',
    area: 'Madhurawada (Chandrampalem)',
    landmark: 'Near ZP High School Main Valve',
    severity: 'high',
    estimatedLitersPerDay: 2400,
    description: 'Slow seepage from underground feeder pipe near culvert.',
    lat: 17.8185,
    lng: 83.3562,
    status: 'verified',
    createdAt: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
  },
  {
    id: 'RPT-1039',
    category: 'overflow',
    area: 'PM Palem',
    landmark: 'Midhilapuri Vuda Colony Block B',
    severity: 'medium',
    estimatedLitersPerDay: 1100,
    description: 'Overhead sump motor running past full tank level every morning.',
    lat: 17.8041,
    lng: 83.3484,
    status: 'open',
    createdAt: new Date(Date.now() - 1000 * 60 * 320).toISOString(),
  },
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues.
  }
}

export function getCachedOrders(): OrderRecord[] {
  return readJson<OrderRecord[]>(ORDERS_KEY, DEMO_ORDERS);
}

export function saveCachedOrders(orders: OrderRecord[]): void {
  writeJson(ORDERS_KEY, orders.slice(0, 100));
}

export function getCachedReports(): WaterReportRecord[] {
  return readJson<WaterReportRecord[]>(REPORTS_KEY, DEMO_REPORTS);
}

export function saveCachedReports(reports: WaterReportRecord[]): void {
  writeJson(REPORTS_KEY, reports.slice(0, 100));
}

export function getCachedVendorOnline(): boolean {
  return readJson<boolean>(VENDOR_ONLINE_KEY, true);
}

export function saveCachedVendorOnline(online: boolean): void {
  writeJson(VENDOR_ONLINE_KEY, online);
}

export function clearDemoCache(): void {
  try {
    window.localStorage.removeItem(ORDERS_KEY);
    window.localStorage.removeItem(REPORTS_KEY);
    window.localStorage.removeItem(VENDOR_ONLINE_KEY);
  } catch {
    // Ignore.
  }
}
