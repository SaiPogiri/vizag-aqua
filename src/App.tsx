import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AppShell } from './components/AppShell';
import { AdminDemoView } from './components/admin/AdminDemoView';
import { AquaAwarenessHub } from './components/awareness/AquaAwarenessHub';
import { CommunitiesView } from './components/communities/CommunitiesView';
import { WaterIntelligenceView } from './components/intelligence/WaterIntelligenceView';
import { VizagMapView } from './components/map/VizagMapView';
import { BookingModule } from './components/resident/BookingModule';
import { HomeDashboard } from './components/resident/HomeDashboard';
import { NotificationsView, ProfilePreferences } from './components/resident/NotificationsAndProfile';
import { ReportModule } from './components/resident/ReportModule';
import { SupplierDirectory } from './components/resident/SupplierDirectory';
import { SupplierPortal } from './components/supplier/SupplierPortal';
import { AnimatedSplash } from './components/common/AnimatedSplash';
import { AquaBuddyWidget } from './components/chatbot/AquaBuddyWidget';
import { AquaWeatherView } from './components/weather/AquaWeatherView';
import {
  getPreferredWeatherLocation,
  setPreferredWeatherLocation,
  VIZAG_CITY_LOCATION,
  weatherService,
} from './services/weatherService';
import type {
  MonthlyRainfallPoint,
  WeatherLoadResult,
  WeatherLocation,
} from './types/weather';
import {
  createEmptyAwarenessProgress,
  fetchAwarenessDataset,
  loadAwarenessProgress,
  resetAwarenessProgress,
  saveAwarenessProgress,
} from './services/awarenessStore';
import {
  exportFullBackupJson,
  importFullBackupJson,
  initializeLocalStore,
  putRecord,
  deleteRecord,
  resetDemoData,
} from './services/idbStore';
import { loadPreferences, savePreferences } from './services/preferences';
import { loadMarketplaceState, saveMarketplaceState } from './services/marketplaceStore';
import type {
  CustomerSubscription,
  DeliveryProofRecord,
  MarketplaceState,
  SubscriptionPlan,
  SumpLevelState,
  TankerLedgerEntry,
  WardPulseStatus,
} from './types/marketplace';
import type {
  AwarenessDataset,
  AwarenessProgressRecord,
} from './types/awareness';
import type {
  AdminContent,
  AppSection,
  Booking,
  BookingItem,
  BookingStatus,
  Community,
  CommunityMember,
  CommunityPost,
  DeliveryUpdate,
  LocalPreferences,
  Locality,
  NotificationItem,
  ReportStatus,
  Review,
  SeedDatasetV2,
  SupplierVehicle,
  WaterProduct,
  WaterQualityReport,
  WaterReport,
  WaterSupplier,
  WaterType,
} from './types/v2';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
}

export function App() {
  const [prefs, setPrefs] = useState<LocalPreferences>(() => loadPreferences());
  const [dataset, setDataset] = useState<SeedDatasetV2 | null>(null);
  const [awarenessData, setAwarenessData] = useState<AwarenessDataset | null>(null);
  const [awarenessProgress, setAwarenessProgress] = useState<AwarenessProgressRecord>(() =>
    createEmptyAwarenessProgress(),
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<AppSection>('home');
  const [toast, setToast] = useState<string | null>(null);
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('va_splash_seen') !== '1';
    } catch {
      return false;
    }
  });
  const [preferredWeatherLoc, setPreferredWeatherLocState] = useState<WeatherLocation | null>(() =>
    getPreferredWeatherLocation(),
  );
  const [manualWeatherLoc, setManualWeatherLoc] = useState<WeatherLocation | null>(null);
  const [weatherResult, setWeatherResult] = useState<WeatherLoadResult | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [monthlyHistory, setMonthlyHistory] = useState<MonthlyRainfallPoint[] | null>(null);
  const [marketplace, setMarketplace] = useState<MarketplaceState>(() => loadMarketplaceState());

  useEffect(() => {
    saveMarketplaceState(marketplace);
  }, [marketplace]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 3500);
  }, []);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedDark = prefs.theme === 'dark' || (prefs.theme === 'system' && systemDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolvedDark);
  }, [resolvedDark]);

  useEffect(() => {
    document.documentElement.classList.toggle('text-scale-lg', prefs.largeText);
  }, [prefs.largeText]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [{ dataset: loaded, migratedFromV1 }, awData, awProg] = await Promise.all([
          initializeLocalStore(),
          fetchAwarenessDataset(),
          loadAwarenessProgress(),
        ]);
        if (!active) return;
        setDataset(loaded);
        setAwarenessData(awData);
        setAwarenessProgress(awProg);
        if (migratedFromV1) {
          setPrefs(loadPreferences());
          showToast('Migrated your previous AquaV v1 records safely.');
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to initialize local IndexedDB store.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [showToast]);

  const updatePrefs = useCallback((patch: Partial<LocalPreferences>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      savePreferences(next);
      return next;
    });
  }, []);

  const userProfile = useMemo(() => {
    if (!dataset) return null;
    return dataset.userProfiles[0] ?? null;
  }, [dataset]);

  const activeLocality = useMemo(() => {
    if (!dataset || dataset.localities.length === 0) return null;
    return (
      dataset.localities.find((l) => l.id === prefs.activeLocalityId) ?? dataset.localities[0]
    );
  }, [dataset, prefs.activeLocalityId]);

  const weatherLocation = useMemo<WeatherLocation>(() => {
    if (manualWeatherLoc) return manualWeatherLoc;
    if (preferredWeatherLoc) return preferredWeatherLoc;
    if (activeLocality) {
      return {
        id: activeLocality.id,
        nameEn: activeLocality.nameEn,
        nameTe: activeLocality.nameTe,
        lat: activeLocality.lat,
        lng: activeLocality.lng,
        source: 'locality',
      };
    }
    return VIZAG_CITY_LOCATION;
  }, [manualWeatherLoc, preferredWeatherLoc, activeLocality]);

  const fetchWeather = useCallback(
    async (loc: WeatherLocation, forceRefresh = false) => {
      setWeatherLoading(true);
      try {
        const res = await weatherService.loadWeather(loc, { forceRefresh });
        setWeatherResult(res);
        if (res.data?.monthlyHistory) {
          setMonthlyHistory(res.data.monthlyHistory);
        }
      } finally {
        setWeatherLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (loading) return;
    void fetchWeather(weatherLocation, false);
  }, [loading, weatherLocation, fetchWeather]);

  useEffect(() => {
    if (activeSection !== 'weather' || loading) return;
    let active = true;
    setLoadingHistory(true);
    void weatherService
      .loadMonthlyRainfallHistory(weatherLocation)
      .then((hist) => {
        if (active && hist) setMonthlyHistory(hist);
      })
      .finally(() => {
        if (active) setLoadingHistory(false);
      });
    return () => {
      active = false;
    };
  }, [activeSection, loading, weatherLocation]);

  const handleSetPreferredWeather = useCallback(
    (loc: WeatherLocation | null) => {
      setPreferredWeatherLocation(loc);
      setPreferredWeatherLocState(loc);
      showToast(loc ? `Saved ${loc.nameEn} as your preferred weather location.` : 'Preferred weather location cleared.');
    },
    [showToast],
  );

  const unreadCount = useMemo(
    () => (dataset ? dataset.notifications.filter((n) => !n.isRead).length : 0),
    [dataset],
  );

  // Helper to push a local notification
  const addNotification = useCallback(
    async (item: Omit<NotificationItem, 'id' | 'userId' | 'isRead' | 'createdAt' | 'recordSource'>) => {
      const notif: NotificationItem = {
        ...item,
        id: makeId('NTF'),
        userId: userProfile?.id ?? 'USR-1001',
        isRead: false,
        createdAt: new Date().toISOString(),
        recordSource: 'user',
      };
      await putRecord('notifications', notif);
      setDataset((prev) =>
        prev ? { ...prev, notifications: [notif, ...prev.notifications] } : prev,
      );
    },
    [userProfile?.id],
  );

  // Resident: Bookings
  const handleCreateBooking = useCallback(
    async (payload: {
      booking: Booking;
      item: BookingItem;
      update: DeliveryUpdate;
      ecoPoints: number;
    }) => {
      await Promise.all([
        putRecord('bookings', payload.booking),
        putRecord('bookingItems', payload.item),
        putRecord('deliveryUpdates', payload.update),
      ]);
      setDataset((prev) => {
        if (!prev) return prev;
        const profiles = prev.userProfiles.map((p, idx) =>
          idx === 0
            ? { ...p, aquaDrops: p.aquaDrops + payload.ecoPoints, updatedAt: new Date().toISOString() }
            : p,
        );
        if (profiles[0]) void putRecord('userProfiles', profiles[0]);
        return {
          ...prev,
          userProfiles: profiles,
          bookings: [payload.booking, ...prev.bookings],
          bookingItems: [payload.item, ...prev.bookingItems],
          deliveryUpdates: [payload.update, ...prev.deliveryUpdates],
        };
      });
      await addNotification({
        category: 'booking',
        titleEn: `Booking Placed (${payload.booking.id})`,
        titleTe: `బుకింగ్ నమోదైంది (${payload.booking.id})`,
        bodyEn: `${payload.item.qty}× ${payload.item.productName} scheduled (${payload.booking.fulfillmentMode === 'pickup' ? 'Hub Pickup' : 'Partner Delivery'}).`,
        bodyTe: `${payload.item.qty}× ${payload.item.productName} షెడ్యూల్ చేయబడింది.`,
        relatedId: payload.booking.id,
      });
      showToast(`Booking ${payload.booking.id} saved (+${payload.ecoPoints} Aqua Drops).`);
    },
    [addNotification, showToast],
  );

  const handleUpdateBookingStatus = useCallback(
    async (bookingId: string, status: BookingStatus, message: string) => {
      const target = dataset?.bookings.find((b) => b.id === bookingId);
      if (!target) return;
      const now = new Date().toISOString();
      const updated: Booking = { ...target, status, updatedAt: now };
      const update: DeliveryUpdate = {
        id: makeId('DLV'),
        bookingId,
        status,
        message,
        actorRole: prefs.activeRole === 'admin' ? 'admin' : prefs.activeRole === 'supplier' ? 'supplier' : 'resident',
        createdAt: now,
        recordSource: 'user',
      };
      await Promise.all([putRecord('bookings', updated), putRecord('deliveryUpdates', update)]);
      setDataset((prev) =>
        prev
          ? {
              ...prev,
              bookings: prev.bookings.map((b) => (b.id === bookingId ? updated : b)),
              deliveryUpdates: [update, ...prev.deliveryUpdates],
            }
          : prev,
      );
      showToast(`Booking ${bookingId} updated to ${status.replace(/_/g, ' ')}.`);
    },
    [dataset?.bookings, prefs.activeRole, showToast],
  );

  // Resident: Reports
  const handleCreateReport = useCallback(
    async (report: WaterReport) => {
      await putRecord('waterReports', report);
      setDataset((prev) =>
        prev ? { ...prev, waterReports: [report, ...prev.waterReports] } : prev,
      );
      await addNotification({
        category: 'alert',
        titleEn: `Water Report Saved (${report.id})`,
        titleTe: `నీటి నివేదిక నమోదైంది (${report.id})`,
        bodyEn: `${report.category} reported at ${report.landmark} (local device only).`,
        bodyTe: `${report.landmark} వద్ద ${report.category} నివేదించబడింది.`,
        relatedId: report.id,
      });
      showToast(`Report ${report.id} saved locally.`);
    },
    [addNotification, showToast],
  );

  const handleConfirmReport = useCallback(async (id: string) => {
    const target = dataset?.waterReports.find((r) => r.id === id);
    if (!target) return;
    const updated: WaterReport = {
      ...target,
      confirmations: target.confirmations + 1,
      updatedAt: new Date().toISOString(),
    };
    await putRecord('waterReports', updated);
    setDataset((prev) =>
      prev
        ? { ...prev, waterReports: prev.waterReports.map((r) => (r.id === id ? updated : r)) }
        : prev,
    );
  }, [dataset?.waterReports]);

  const handleUpdateReportStatus = useCallback(async (id: string, status: ReportStatus) => {
    const target = dataset?.waterReports.find((r) => r.id === id);
    if (!target) return;
    const updated: WaterReport = { ...target, status, updatedAt: new Date().toISOString() };
    await putRecord('waterReports', updated);
    setDataset((prev) =>
      prev
        ? { ...prev, waterReports: prev.waterReports.map((r) => (r.id === id ? updated : r)) }
        : prev,
    );
    showToast(`Report ${id} marked ${status}.`);
  }, [dataset?.waterReports, showToast]);

  // Resident: Reviews
  const handleAddReview = useCallback(
    async (review: Review) => {
      await putRecord('reviews', review);
      const sup = dataset?.waterSuppliers.find((s) => s.id === review.supplierId);
      let updatedSupplier: WaterSupplier | null = null;
      if (sup) {
        const nextCount = sup.reviewCount + 1;
        const nextAvg = Number(((sup.ratingAvg * sup.reviewCount + review.rating) / nextCount).toFixed(1));
        updatedSupplier = { ...sup, ratingAvg: nextAvg, reviewCount: nextCount };
        await putRecord('waterSuppliers', updatedSupplier);
      }
      setDataset((prev) =>
        prev
          ? {
              ...prev,
              reviews: [review, ...prev.reviews],
              waterSuppliers: updatedSupplier
                ? prev.waterSuppliers.map((s) => (s.id === updatedSupplier!.id ? updatedSupplier! : s))
                : prev.waterSuppliers,
            }
          : prev,
      );
      showToast('Review saved locally.');
    },
    [dataset?.waterSuppliers, showToast],
  );

  // Communities
  const handleToggleJoinCommunity = useCallback(
    async (community: Community, flatOrHouse: string) => {
      if (!dataset || !userProfile) return;
      const existing = dataset.communityMembers.find(
        (m) => m.communityId === community.id && m.userId === userProfile.id,
      );
      if (existing) {
        await deleteRecord('communityMembers', existing.id);
        const updatedComm: Community = {
          ...community,
          memberCount: Math.max(0, community.memberCount - 1),
        };
        await putRecord('communities', updatedComm);
        setDataset((prev) =>
          prev
            ? {
                ...prev,
                communityMembers: prev.communityMembers.filter((m) => m.id !== existing.id),
                communities: prev.communities.map((c) => (c.id === community.id ? updatedComm : c)),
              }
            : prev,
        );
        showToast(`Left ${community.nameEn}.`);
      } else {
        const newMember: CommunityMember = {
          id: makeId('MEM'),
          communityId: community.id,
          userId: userProfile.id,
          displayName: userProfile.name,
          flatOrHouse,
          role: 'member',
          joinedAt: new Date().toISOString(),
          recordSource: 'user',
        };
        const updatedComm: Community = {
          ...community,
          memberCount: community.memberCount + 1,
        };
        await Promise.all([putRecord('communityMembers', newMember), putRecord('communities', updatedComm)]);
        setDataset((prev) =>
          prev
            ? {
                ...prev,
                communityMembers: [...prev.communityMembers, newMember],
                communities: prev.communities.map((c) => (c.id === community.id ? updatedComm : c)),
              }
            : prev,
        );
        showToast(`Joined ${community.nameEn} locally.`);
      }
    },
    [dataset, userProfile, showToast],
  );

  const handleCreatePost = useCallback(
    async (
      input: Omit<
        CommunityPost,
        'id' | 'createdAt' | 'recordSource' | 'reactions' | 'comments' | 'flagged' | 'moderationStatus'
      >,
    ) => {
      const post: CommunityPost = {
        ...input,
        id: makeId('PST'),
        reactions: { confirm: 0, helpful: 0, urgent: 0 },
        comments: [],
        flagged: false,
        moderationStatus: 'visible',
        createdAt: new Date().toISOString(),
        recordSource: 'user',
      };
      await putRecord('communityPosts', post);
      setDataset((prev) =>
        prev ? { ...prev, communityPosts: [post, ...prev.communityPosts] } : prev,
      );
      showToast('Community post saved locally on this device.');
    },
    [showToast],
  );

  const handleReactPost = useCallback(
    async (postId: string, kind: 'confirm' | 'helpful' | 'urgent') => {
      const target = dataset?.communityPosts.find((p) => p.id === postId);
      if (!target) return;
      const updated: CommunityPost = {
        ...target,
        reactions: { ...target.reactions, [kind]: target.reactions[kind] + 1 },
      };
      await putRecord('communityPosts', updated);
      setDataset((prev) =>
        prev
          ? { ...prev, communityPosts: prev.communityPosts.map((p) => (p.id === postId ? updated : p)) }
          : prev,
      );
    },
    [dataset?.communityPosts],
  );

  const handleCommentPost = useCallback(
    async (postId: string, body: string) => {
      const target = dataset?.communityPosts.find((p) => p.id === postId);
      if (!target || !userProfile) return;
      const updated: CommunityPost = {
        ...target,
        comments: [
          ...target.comments,
          { id: makeId('CMT'), authorName: userProfile.name, body, createdAt: new Date().toISOString() },
        ],
      };
      await putRecord('communityPosts', updated);
      setDataset((prev) =>
        prev
          ? { ...prev, communityPosts: prev.communityPosts.map((p) => (p.id === postId ? updated : p)) }
          : prev,
      );
    },
    [dataset?.communityPosts, userProfile],
  );

  const handleVotePoll = useCallback(
    async (postId: string, optionId: string) => {
      const target = dataset?.communityPosts.find((p) => p.id === postId);
      if (!target || target.userVotedOptionId === optionId) return;
      const updated: CommunityPost = {
        ...target,
        userVotedOptionId: optionId,
        pollOptions: target.pollOptions.map((opt) => {
          if (opt.id === optionId) return { ...opt, votes: opt.votes + 1 };
          if (opt.id === target.userVotedOptionId) return { ...opt, votes: Math.max(0, opt.votes - 1) };
          return opt;
        }),
      };
      await putRecord('communityPosts', updated);
      setDataset((prev) =>
        prev
          ? { ...prev, communityPosts: prev.communityPosts.map((p) => (p.id === postId ? updated : p)) }
          : prev,
      );
    },
    [dataset?.communityPosts],
  );

  const handleFlagPost = useCallback(
    async (postId: string) => {
      const target = dataset?.communityPosts.find((p) => p.id === postId);
      if (!target) return;
      const updated: CommunityPost = { ...target, flagged: !target.flagged };
      await putRecord('communityPosts', updated);
      setDataset((prev) =>
        prev
          ? { ...prev, communityPosts: prev.communityPosts.map((p) => (p.id === postId ? updated : p)) }
          : prev,
      );
      showToast(updated.flagged ? 'Post flagged for local moderator review.' : 'Flag cleared.');
    },
    [dataset?.communityPosts, showToast],
  );

  const handleModeratePost = useCallback(
    async (postId: string, status: 'visible' | 'hidden' | 'resolved') => {
      const target = dataset?.communityPosts.find((p) => p.id === postId);
      if (!target) return;
      const updated: CommunityPost = { ...target, moderationStatus: status, flagged: status === 'visible' ? false : target.flagged };
      await putRecord('communityPosts', updated);
      setDataset((prev) =>
        prev
          ? { ...prev, communityPosts: prev.communityPosts.map((p) => (p.id === postId ? updated : p)) }
          : prev,
      );
      showToast(`Post marked ${status}.`);
    },
    [dataset?.communityPosts, showToast],
  );

  // Supplier handlers
  const handleSaveSupplier = useCallback(async (supplier: WaterSupplier) => {
    await putRecord('waterSuppliers', supplier);
    setDataset((prev) =>
      prev
        ? { ...prev, waterSuppliers: prev.waterSuppliers.map((s) => (s.id === supplier.id ? supplier : s)) }
        : prev,
    );
  }, []);

  const handleRegisterSupplier = useCallback(
    async (input: {
      businessName: string;
      ownerName: string;
      phoneDisplay: string;
      address: string;
      serviceLocalityIds: string[];
      waterTypes: WaterType[];
      operatingHours: string;
    }) => {
      const loc = dataset?.localities.find((l) => l.id === input.serviceLocalityIds[0]) ?? dataset?.localities[0];
      const sup: WaterSupplier = {
        id: makeId('SUP'),
        businessName: input.businessName,
        ownerName: input.ownerName,
        phoneDisplay: input.phoneDisplay,
        serviceLocalityIds: input.serviceLocalityIds,
        waterTypes: input.waterTypes,
        lat: loc ? loc.lat + 0.002 : 17.74,
        lng: loc ? loc.lng + 0.002 : 83.32,
        address: input.address,
        isOnline: true,
        isVerifiedSample: false,
        availabilityNote: 'Active partner supplier.',
        unavailableDates: [],
        ratingAvg: 5.0,
        reviewCount: 0,
        operatingHours: input.operatingHours,
        createdAt: new Date().toISOString(),
        recordSource: 'user',
      };
      await putRecord('waterSuppliers', sup);
      setDataset((prev) =>
        prev ? { ...prev, waterSuppliers: [...prev.waterSuppliers, sup] } : prev,
      );
      updatePrefs({ activeSupplierId: sup.id });
      showToast(`Registered ${sup.businessName} locally.`);
    },
    [dataset?.localities, updatePrefs, showToast],
  );

  const handleAddVehicle = useCallback(async (vehicle: Omit<SupplierVehicle, 'id' | 'recordSource'>) => {
    const rec: SupplierVehicle = { ...vehicle, id: makeId('VEH'), recordSource: 'user' };
    await putRecord('supplierVehicles', rec);
    setDataset((prev) =>
      prev ? { ...prev, supplierVehicles: [...prev.supplierVehicles, rec] } : prev,
    );
    showToast('Fleet vehicle added locally.');
  }, [showToast]);

  const handleToggleVehicleAvailability = useCallback(async (vehicleId: string) => {
    const target = dataset?.supplierVehicles.find((v) => v.id === vehicleId);
    if (!target) return;
    const updated: SupplierVehicle = { ...target, isAvailable: !target.isAvailable };
    await putRecord('supplierVehicles', updated);
    setDataset((prev) =>
      prev
        ? { ...prev, supplierVehicles: prev.supplierVehicles.map((v) => (v.id === vehicleId ? updated : v)) }
        : prev,
    );
  }, [dataset?.supplierVehicles]);

  const handleSaveProduct = useCallback(async (product: WaterProduct) => {
    await putRecord('waterProducts', product);
    setDataset((prev) =>
      prev
        ? { ...prev, waterProducts: prev.waterProducts.map((p) => (p.id === product.id ? product : p)) }
        : prev,
    );
  }, []);

  // Admin handlers
  const handleUpdateLocality = useCallback(async (loc: Locality) => {
    await putRecord('localities', loc);
    setDataset((prev) =>
      prev ? { ...prev, localities: prev.localities.map((l) => (l.id === loc.id ? loc : l)) } : prev,
    );
    showToast(`Updated ${loc.nameEn} water status.`);
  }, [showToast]);

  const handleAddQualityReport = useCallback(async (input: Omit<WaterQualityReport, 'id' | 'recordSource'>) => {
    const rec: WaterQualityReport = { ...input, id: makeId('WQR'), recordSource: 'user' };
    await putRecord('waterQualityReports', rec);
    setDataset((prev) =>
      prev ? { ...prev, waterQualityReports: [rec, ...prev.waterQualityReports] } : prev,
    );
    showToast('Water quality record saved locally.');
  }, [showToast]);

  const handleToggleContentPublish = useCallback(async (id: string) => {
    const target = dataset?.adminContent.find((c) => c.id === id);
    if (!target) return;
    const updated: AdminContent = { ...target, published: !target.published, updatedAt: new Date().toISOString() };
    await putRecord('adminContent', updated);
    setDataset((prev) =>
      prev ? { ...prev, adminContent: prev.adminContent.map((c) => (c.id === id ? updated : c)) } : prev,
    );
  }, [dataset?.adminContent]);

  const handleCreateContent = useCallback(async (input: Omit<AdminContent, 'id' | 'updatedAt' | 'recordSource'>) => {
    const rec: AdminContent = {
      ...input,
      id: makeId('CNT'),
      updatedAt: new Date().toISOString(),
      recordSource: 'user',
    };
    await putRecord('adminContent', rec);
    setDataset((prev) =>
      prev ? { ...prev, adminContent: [rec, ...prev.adminContent] } : prev,
    );
    showToast('Content published locally.');
  }, [showToast]);

  // Notifications & Profile
  const handleMarkNotifRead = useCallback(async (id: string) => {
    const target = dataset?.notifications.find((n) => n.id === id);
    if (!target) return;
    const updated: NotificationItem = { ...target, isRead: true };
    await putRecord('notifications', updated);
    setDataset((prev) =>
      prev ? { ...prev, notifications: prev.notifications.map((n) => (n.id === id ? updated : n)) } : prev,
    );
  }, [dataset?.notifications]);

  const handleMarkAllNotifsRead = useCallback(async () => {
    if (!dataset) return;
    const updated = dataset.notifications.map((n) => ({ ...n, isRead: true }));
    await Promise.all(updated.map((n) => putRecord('notifications', n)));
    setDataset((prev) => (prev ? { ...prev, notifications: updated } : prev));
  }, [dataset]);

  const handleUpdateProfileName = useCallback(async (name: string) => {
    if (!userProfile) return;
    const updated = { ...userProfile, name, updatedAt: new Date().toISOString() };
    await putRecord('userProfiles', updated);
    setDataset((prev) =>
      prev ? { ...prev, userProfiles: [updated, ...prev.userProfiles.slice(1)] } : prev,
    );
    showToast('Profile name updated locally.');
  }, [userProfile, showToast]);

  const handleExportBackup = useCallback(async () => {
    const json = await exportFullBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vizag-aqua-v2-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded.');
  }, [showToast]);

  const handleImportBackup = useCallback(async (text: string) => {
    const next = await importFullBackupJson(text);
    setDataset(next);
    showToast('Backup restored into IndexedDB.');
  }, [showToast]);

  const handleSaveAwarenessProgress = useCallback(async (next: AwarenessProgressRecord) => {
    setAwarenessProgress(next);
    await saveAwarenessProgress(next);
  }, []);

  const handleShareAwarenessToCommunity = useCallback(
    async (input: { postType: CommunityPost['postType']; title: string; body: string }) => {
      const commId = dataset?.communities[0]?.id;
      if (!commId || !userProfile) return;
      await handleCreatePost({
        communityId: commId,
        authorId: userProfile.id,
        authorName: userProfile.name,
        postType: input.postType,
        title: input.title,
        body: input.body,
        pollOptions: [],
        targetLiters: 0,
        householdCount: 0,
      });
      showToast('Shared locally to your Aqua Community feed.');
    },
    [dataset?.communities, userProfile, handleCreatePost, showToast],
  );

  const handleResetDemo = useCallback(async () => {
    const [next, freshAw] = await Promise.all([resetDemoData(), resetAwarenessProgress()]);
    setDataset(next);
    setAwarenessProgress(freshAw);
    showToast('Local data restored to initial sample dataset.');
  }, [showToast]);

  if (loading) {
    return (
      <div className="va-ambient-bg flex min-h-screen items-center justify-center p-6 text-center">
        <div className="va-glass-strong space-y-2 rounded-3xl px-8 py-6">
          <div className="text-lg font-bold text-[#071B35] dark:text-[#eef7fb]">Loading AquaV…</div>
          <p className="text-sm text-[#637989] dark:text-[#8fb0c4]">
            Preparing local IndexedDB store &amp; Visakhapatnam sample dataset.
          </p>
        </div>
      </div>
    );
  }

  if (error || !dataset || !userProfile || !activeLocality) {
    return (
      <div className="va-ambient-bg flex min-h-screen items-center justify-center p-6 text-center">
        <div className="va-glass-strong max-w-md space-y-3 rounded-3xl border border-rose-300/60 p-6 dark:border-rose-800/60">
          <h1 className="text-lg font-bold text-rose-700 dark:text-rose-300">Local Storage Error</h1>
          <p className="text-sm text-[#142D40] dark:text-[#cbd9e8]">
            {error || 'Unable to load sample dataset. Ensure IndexedDB is enabled in your browser.'}
          </p>
        </div>
      </div>
    );
  }

  const cycleTheme = () => {
    const next = prefs.theme === 'light' ? 'dark' : prefs.theme === 'dark' ? 'system' : 'light';
    updatePrefs({ theme: next });
  };

  const learningCompleted =
    awarenessProgress.completedGuideIds.length + awarenessProgress.completedTopicIds.length;
  const learningTotal = awarenessData
    ? awarenessData.homeGuides.length + awarenessData.learningTopics.length
    : 19;
  const badgesEarned = Object.values(awarenessProgress.challengeStates).filter(
    (s) => s.badgeEarned,
  ).length;

  return (
    <AppShell
      lang={prefs.language}
      theme={prefs.theme}
      resolvedDark={resolvedDark}
      activeSection={activeSection}
      unreadCount={unreadCount}
      onSelectSection={setActiveSection}
      onToggleLanguage={() => updatePrefs({ language: prefs.language === 'en' ? 'te' : 'en' })}
      onCycleTheme={cycleTheme}
    >
      {activeSection === 'home' && (
        <HomeDashboard
          lang={prefs.language}
          profile={userProfile}
          localities={dataset.localities}
          activeLocality={activeLocality}
          onChangeLocality={(id) => updatePrefs({ activeLocalityId: id })}
          bookings={dataset.bookings}
          reports={dataset.waterReports}
          suppliers={dataset.waterSuppliers}
          communityPosts={dataset.communityPosts}
          learningCompleted={learningCompleted}
          learningTotal={learningTotal}
          badgesEarned={badgesEarned}
          weatherResult={weatherResult}
          weatherLoading={weatherLoading}
          onRefreshWeather={() => void fetchWeather(weatherLocation, true)}
          onNavigate={setActiveSection}
          wardReports={marketplace.wardReports}
          onSubmitWardReport={(localityKey, localityName, status: WardPulseStatus) => {
            setMarketplace((prev) => ({
              ...prev,
              wardReports: [
                {
                  id: `WP-${Date.now()}`,
                  localityKey,
                  localityName,
                  status,
                  reporterLabel: 'You (Local)',
                  createdAt: new Date().toISOString(),
                },
                ...prev.wardReports,
              ].slice(0, 24),
            }));
            showToast(`Logged ${status.replace('_', ' ')} for ${localityName}.`);
          }}
        />
      )}

      {activeSection === 'weather' && (
        <AquaWeatherView
          lang={prefs.language}
          localities={dataset.localities}
          selectedLocation={weatherLocation}
          preferredLocation={preferredWeatherLoc}
          result={weatherResult}
          monthlyHistory={monthlyHistory}
          loadingHistory={loadingHistory}
          loading={weatherLoading}
          onSelectLocation={(loc) => setManualWeatherLoc(loc)}
          onSetPreferred={handleSetPreferredWeather}
          onRefresh={() => void fetchWeather(weatherLocation, true)}
          onNavigate={setActiveSection}
        />
      )}

      {activeSection === 'book' && (
        <BookingModule
          lang={prefs.language}
          localities={dataset.localities}
          activeLocalityId={activeLocality.id}
          products={dataset.waterProducts}
          suppliers={dataset.waterSuppliers}
          bookings={dataset.bookings}
          bookingItems={dataset.bookingItems}
          deliveryUpdates={dataset.deliveryUpdates}
          onCreateBooking={handleCreateBooking}
          onCancelBooking={(id) => handleUpdateBookingStatus(id, 'cancelled', 'Cancelled locally by resident.')}
          onRegisterSupplier={handleRegisterSupplier}
          plans={marketplace.plans}
          subscriptions={marketplace.subscriptions}
          deliveryProofs={marketplace.deliveryProofs}
          onPublishPlan={(plan: SubscriptionPlan) => {
            setMarketplace((prev) => ({ ...prev, plans: [plan, ...prev.plans] }));
            showToast(`Published subscription plan: ${plan.title}`);
          }}
          onCreateSubscription={(sub: CustomerSubscription) => {
            setMarketplace((prev) => ({ ...prev, subscriptions: [sub, ...prev.subscriptions] }));
            showToast(`Subscription ${sub.id} activated locally.`);
          }}
          onUpdateSubscription={(subId, updater) => {
            setMarketplace((prev) => ({
              ...prev,
              subscriptions: prev.subscriptions.map((s) => (s.id === subId ? updater(s) : s)),
            }));
          }}
          onDeleteSubscription={(subId) => {
            setMarketplace((prev) => ({
              ...prev,
              subscriptions: prev.subscriptions.filter((s) => s.id !== subId),
            }));
            showToast(`Subscription ${subId} cancelled.`);
          }}
          onVerifyDeliveryProof={async (proof: DeliveryProofRecord) => {
            setMarketplace((prev) => ({
              ...prev,
              deliveryProofs: { ...prev.deliveryProofs, [proof.bookingId]: proof },
            }));
            await handleUpdateBookingStatus(
              proof.bookingId,
              'completed',
              `Verified with Gate OTP ${proof.otpCode}${proof.photoName ? ' + photo' : ''}.`,
            );
            showToast(`${proof.bookingId} marked Delivered with OTP proof.`);
          }}
        />
      )}

      {activeSection === 'awareness' && awarenessData && (
        <AquaAwarenessHub
          lang={prefs.language}
          dataset={awarenessData}
          progress={awarenessProgress}
          communityPosts={dataset.communityPosts}
          onSaveProgress={handleSaveAwarenessProgress}
          onShareToCommunity={handleShareAwarenessToCommunity}
          onOpenCommunities={() => setActiveSection('communities')}
        />
      )}

      {activeSection === 'communities' && (
        <CommunitiesView
          lang={prefs.language}
          localities={dataset.localities}
          communities={dataset.communities}
          members={dataset.communityMembers}
          posts={dataset.communityPosts}
          userProfile={userProfile}
          isModeratorView={prefs.activeRole === 'moderator' || prefs.activeRole === 'admin'}
          onToggleJoin={handleToggleJoinCommunity}
          onCreatePost={handleCreatePost}
          onReact={handleReactPost}
          onComment={handleCommentPost}
          onVotePoll={handleVotePoll}
          onFlagPost={handleFlagPost}
          onModeratePost={handleModeratePost}
          sump={marketplace.sump}
          tankerLedger={marketplace.tankerLedger}
          onChangeSump={(next: SumpLevelState) => setMarketplace((prev) => ({ ...prev, sump: next }))}
          onAddLedgerEntry={(entry: TankerLedgerEntry) => {
            setMarketplace((prev) => ({ ...prev, tankerLedger: [entry, ...prev.tankerLedger] }));
            showToast(`Logged ${entry.capacityLiters.toLocaleString()}L tanker trip.`);
          }}
          onToggleLedgerBilled={(id) => {
            setMarketplace((prev) => ({
              ...prev,
              tankerLedger: prev.tankerLedger.map((e) =>
                e.id === id ? { ...e, billed: !e.billed } : e,
              ),
            }));
          }}
          onBookTanker={() => setActiveSection('book')}
        />
      )}

      {activeSection === 'intelligence' && (
        <WaterIntelligenceView
          lang={prefs.language}
          localities={dataset.localities}
          reports={dataset.waterReports}
          qualityReports={dataset.waterQualityReports}
          suppliers={dataset.waterSuppliers}
          content={dataset.adminContent}
        />
      )}

      {activeSection === 'map' && (
        <VizagMapView
          lang={prefs.language}
          localities={dataset.localities}
          suppliers={dataset.waterSuppliers}
          communities={dataset.communities}
          reports={dataset.waterReports}
        />
      )}

      {activeSection === 'suppliers' && (
        <SupplierDirectory
          lang={prefs.language}
          localities={dataset.localities}
          suppliers={dataset.waterSuppliers}
          vehicles={dataset.supplierVehicles}
          reviews={dataset.reviews}
          onAddReview={handleAddReview}
          onBookWithSupplier={() => setActiveSection('book')}
        />
      )}

      {activeSection === 'reports' && (
        <ReportModule
          lang={prefs.language}
          localities={dataset.localities}
          activeLocalityId={activeLocality.id}
          reports={dataset.waterReports}
          onCreateReport={handleCreateReport}
          onConfirmReport={handleConfirmReport}
        />
      )}

      {activeSection === 'alerts' && (
        <NotificationsView
          lang={prefs.language}
          notifications={dataset.notifications}
          onMarkRead={handleMarkNotifRead}
          onMarkAllRead={handleMarkAllNotifsRead}
        />
      )}

      {activeSection === 'profile' && (
        <ProfilePreferences
          profile={userProfile}
          prefs={prefs}
          localities={dataset.localities}
          unreadCount={unreadCount}
          onNavigate={setActiveSection}
          onUpdatePrefs={updatePrefs}
          onUpdateProfileName={handleUpdateProfileName}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          onResetDemo={handleResetDemo}
        />
      )}

      {activeSection === 'supplier_portal' && (
        <SupplierPortal
          lang={prefs.language}
          activeSupplierId={prefs.activeSupplierId}
          suppliers={dataset.waterSuppliers}
          vehicles={dataset.supplierVehicles}
          products={dataset.waterProducts}
          localities={dataset.localities}
          bookings={dataset.bookings}
          bookingItems={dataset.bookingItems}
          deliveryUpdates={dataset.deliveryUpdates}
          reviews={dataset.reviews}
          onSelectSupplier={(id) => updatePrefs({ activeSupplierId: id })}
          onSaveSupplier={handleSaveSupplier}
          onRegisterSupplier={handleRegisterSupplier}
          onAddVehicle={handleAddVehicle}
          onToggleVehicleAvailability={handleToggleVehicleAvailability}
          onSaveProduct={handleSaveProduct}
          onAdvanceBooking={handleUpdateBookingStatus}
        />
      )}

      {activeSection === 'admin_demo' && (
        <AdminDemoView
          lang={prefs.language}
          localities={dataset.localities}
          suppliers={dataset.waterSuppliers}
          posts={dataset.communityPosts}
          reports={dataset.waterReports}
          bookings={dataset.bookings}
          qualityReports={dataset.waterQualityReports}
          content={dataset.adminContent}
          onUpdateLocality={handleUpdateLocality}
          onUpdateSupplier={handleSaveSupplier}
          onModeratePost={handleModeratePost}
          onUpdateReportStatus={handleUpdateReportStatus}
          onUpdateBookingStatus={handleUpdateBookingStatus}
          onAddQualityReport={handleAddQualityReport}
          onToggleContentPublish={handleToggleContentPublish}
          onCreateContent={handleCreateContent}
        />
      )}

      {toast && (
        <div
          role="status"
          className="va-sheet-enter fixed bottom-[152px] right-4 z-50 rounded-full border border-white/15 bg-[#0e0e14]/90 px-4 py-2.5 text-xs font-medium text-white shadow-xl backdrop-blur-xl lg:bottom-20 lg:right-6"
        >
          {toast}
        </div>
      )}

      <AquaBuddyWidget
        context={{
          lang: prefs.language,
          dataset,
          awareness: awarenessData,
          weather: weatherResult,
        }}
        onNavigate={setActiveSection}
      />

      {showSplash && (
        <AnimatedSplash
          lang={prefs.language}
          onFinish={() => {
            try {
              sessionStorage.setItem('va_splash_seen', '1');
            } catch {
              // ignore storage errors
            }
            setShowSplash(false);
          }}
        />
      )}
    </AppShell>
  );
}

export default App;
