import {
  STORE_NAMES,
  type Booking,
  type BookingItem,
  type DeliveryUpdate,
  type SeedDatasetV2,
  type StoreName,
  type WaterReport,
} from '../types/v2';
import { loadPreferences, savePreferences } from './preferences';

const DB_NAME = 'vizag_aqua_v2';
const DB_VERSION = 2;
const V1_BACKUP_KEY = 'vizag_aqua_v1_backup';

interface LegacyV1Order {
  id: string;
  productName?: string;
  item?: string;
  mode?: 'pickup' | 'delivery';
  qty: number;
  unitPrice?: number;
  totalPrice?: number;
  total?: number;
  area?: string;
  address?: string;
  slot?: string;
  status?: number;
}

interface LegacyV1Report {
  id: string;
  category?: string;
  area?: string;
  landmark?: string;
  severity?: 'low' | 'medium' | 'high';
  estimatedLitersPerDay?: number;
  description?: string;
  lat?: number;
  lng?: number;
  createdAt?: string;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      STORE_NAMES.forEach((name) => {
        if (!db.objectStoreNames.contains(name)) {
          db.createObjectStore(name, { keyPath: 'id' });
        }
      });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

function reqToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getAllRecords<T>(storeName: StoreName): Promise<T[]> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, 'readonly');
  const store = tx.objectStore(storeName);
  const rows = (await reqToPromise(store.getAll())) as T[];
  db.close();
  return rows;
}

export async function putRecord<T extends { id: string }>(storeName: StoreName, record: T): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, 'readwrite');
  tx.objectStore(storeName).put(record);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function putMany<T extends { id: string }>(storeName: StoreName, records: T[]): Promise<void> {
  if (records.length === 0) return;
  const db = await openDatabase();
  const tx = db.transaction(storeName, 'readwrite');
  const store = tx.objectStore(storeName);
  records.forEach((r) => store.put(r));
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function deleteRecord(storeName: StoreName, id: string): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, 'readwrite');
  tx.objectStore(storeName).delete(id);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function clearAllStores(): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction([...STORE_NAMES], 'readwrite');
  STORE_NAMES.forEach((name) => tx.objectStore(name).clear());
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function fetchSeedDataset(): Promise<SeedDatasetV2> {
  const seedUrl = `${import.meta.env.BASE_URL}data/vizag_seed_v2.json`;
  const res = await fetch(seedUrl);
  if (!res.ok) throw new Error('Unable to load local JSON seed dataset.');
  return (await res.json()) as SeedDatasetV2;
}

export async function seedDatabase(dataset: SeedDatasetV2): Promise<void> {
  for (const name of STORE_NAMES) {
    const records = (dataset[name] ?? []) as { id: string }[];
    await putMany(name, records);
  }
}

async function migrateLegacyV1Data(): Promise<boolean> {
  const prefs = loadPreferences();
  if (prefs.v1Migrated) return false;

  const rawOrders = window.localStorage.getItem('vizag_aqua_orders_cache');
  const rawReports = window.localStorage.getItem('vizag_aqua_reports_cache');
  const rawOnline = window.localStorage.getItem('vizag_aqua_vendor_online');

  if (!rawOrders && !rawReports && !rawOnline) {
    savePreferences({ ...prefs, v1Migrated: true });
    return false;
  }

  // Keep a lossless backup snapshot before migrating
  window.localStorage.setItem(
    V1_BACKUP_KEY,
    JSON.stringify({
      backedUpAt: new Date().toISOString(),
      orders: rawOrders ? JSON.parse(rawOrders) : [],
      reports: rawReports ? JSON.parse(rawReports) : [],
      vendorOnline: rawOnline ? JSON.parse(rawOnline) : true,
    }),
  );

  const migratedBookings: Booking[] = [];
  const migratedItems: BookingItem[] = [];
  const migratedUpdates: DeliveryUpdate[] = [];
  const migratedReports: WaterReport[] = [];

  if (rawOrders) {
    const legacyOrders = JSON.parse(rawOrders) as LegacyV1Order[];
    legacyOrders.forEach((o, i) => {
      const id = o.id || `BKG-MIG-${i}`;
      const statusMap: Booking['status'][] = ['pending', 'accepted', 'out_for_delivery', 'completed'];
      const mappedStatus = statusMap[Math.min(3, Math.max(0, o.status ?? 0))];
      const total = Number(o.totalPrice ?? o.total ?? 0);
      const qty = Math.max(1, Number(o.qty ?? 1));
      const now = new Date().toISOString();
      migratedBookings.push({
        id,
        idempotencyKey: `migrated-${id}`,
        residentId: 'USR-1001',
        supplierId: 'SUP-01',
        localityId: 'LOC-MDW',
        fulfillmentMode: o.mode === 'pickup' ? 'pickup' : 'delivery',
        slotLabel: o.slot || 'Migrated v1 Slot',
        address: o.address || 'Migrated from v1 cache',
        returnedEmptyCan: true,
        liftAvailable: true,
        distanceKm: 1.0,
        demandTier: 'Migrated v1',
        subtotal: total,
        discountAmount: 0,
        ecoFundContribution: qty,
        totalAmount: total,
        status: mappedStatus,
        isDemoTransaction: true,
        notes: 'Migrated automatically from Vizag Aqua v1 localStorage.',
        createdAt: now,
        updatedAt: now,
        recordSource: 'user',
      });
      migratedItems.push({
        id: `BIT-MIG-${i}`,
        bookingId: id,
        productId: 'PRD-CAN20',
        productName: o.productName || o.item || '20L RO Drinking Can',
        qty,
        unitPrice: qty > 0 ? Math.round(total / qty) : total,
        lineTotal: total,
        recordSource: 'user',
      });
      migratedUpdates.push({
        id: `DLV-MIG-${i}`,
        bookingId: id,
        status: mappedStatus,
        message: 'Migrated from Vizag Aqua v1 local cache.',
        actorRole: 'system',
        createdAt: now,
        recordSource: 'user',
      });
    });
  }

  if (rawReports) {
    const legacyReports = JSON.parse(rawReports) as LegacyV1Report[];
    legacyReports.forEach((r, i) => {
      const cat = r.category === 'leak' ? 'leakage' : (r.category as WaterReport['category']) || 'shortage';
      migratedReports.push({
        id: r.id || `RPT-MIG-${i}`,
        localityId: 'LOC-MDW',
        category: cat,
        severity: r.severity || 'medium',
        landmark: r.landmark || r.area || 'Vizag Locality',
        description: r.description || 'Migrated v1 report.',
        estimatedLitersPerDay: Number(r.estimatedLitersPerDay || 0),
        lat: Number(r.lat || 17.8183),
        lng: Number(r.lng || 83.3568),
        status: 'open',
        confirmations: 1,
        reporterName: 'Migrated v1 User',
        createdAt: r.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        recordSource: 'user',
      });
    });
  }

  await putMany('bookings', migratedBookings);
  await putMany('bookingItems', migratedItems);
  await putMany('deliveryUpdates', migratedUpdates);
  await putMany('waterReports', migratedReports);

  savePreferences({
    ...prefs,
    vendorOnline: rawOnline ? Boolean(JSON.parse(rawOnline)) : true,
    v1Migrated: true,
    v1BackupExists: true,
  });
  return true;
}

export async function initializeLocalStore(): Promise<{ dataset: SeedDatasetV2; migratedFromV1: boolean }> {
  const existingLocalities = await getAllRecords('localities');
  if (existingLocalities.length === 0) {
    const seed = await fetchSeedDataset();
    await seedDatabase(seed);
  }
  const migratedFromV1 = await migrateLegacyV1Data();
  const dataset = await loadEntireDataset();
  return { dataset, migratedFromV1 };
}

export async function loadEntireDataset(): Promise<SeedDatasetV2> {
  const entries = await Promise.all(
    STORE_NAMES.map(async (name) => [name, await getAllRecords(name)] as const),
  );
  const obj = Object.fromEntries(entries) as unknown as SeedDatasetV2;
  obj.schemaVersion = 2;
  return obj;
}

export async function resetDemoData(): Promise<SeedDatasetV2> {
  await clearAllStores();
  const seed = await fetchSeedDataset();
  await seedDatabase(seed);
  return loadEntireDataset();
}

export async function exportFullBackupJson(): Promise<string> {
  const dataset = await loadEntireDataset();
  const preferences = loadPreferences();
  const payload = {
    app: 'vizag-aqua',
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    preferences,
    data: dataset,
  };
  savePreferences({ ...preferences, lastExportAt: payload.exportedAt });
  return JSON.stringify(payload, null, 2);
}

export async function importFullBackupJson(rawText: string): Promise<SeedDatasetV2> {
  const parsed = JSON.parse(rawText) as {
    app?: string;
    schemaVersion?: number;
    data?: Partial<SeedDatasetV2>;
  };
  if (!parsed || parsed.app !== 'vizag-aqua' || !parsed.data || typeof parsed.data !== 'object') {
    throw new Error('Invalid backup file format. Expected a Vizag Aqua V2 JSON backup.');
  }
  await clearAllStores();
  for (const name of STORE_NAMES) {
    const rows = parsed.data[name];
    if (Array.isArray(rows)) {
      await putMany(name, rows as { id: string }[]);
    }
  }
  return loadEntireDataset();
}
