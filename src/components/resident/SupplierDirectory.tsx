import React, { useMemo, useState } from 'react';
import { Star } from 'lucide-react';
import type { Language, Locality, Review, SupplierVehicle, WaterSupplier, WaterType } from '../../types/v2';
import { ProvenanceTag } from '../common/ProvenanceTag';
import { QualityBadge } from '../common/QualityBadge';
import { getSupplierQualityProfile } from '../../services/marketplaceStore';

interface SupplierDirectoryProps {
  lang: Language;
  localities: Locality[];
  suppliers: WaterSupplier[];
  vehicles: SupplierVehicle[];
  reviews: Review[];
  onAddReview: (review: Review) => Promise<void>;
  onBookWithSupplier: () => void;
}

export const SupplierDirectory: React.FC<SupplierDirectoryProps> = ({
  lang,
  localities,
  suppliers,
  vehicles,
  reviews,
  onAddReview,
  onBookWithSupplier,
}) => {
  const [localityFilter, setLocalityFilter] = useState('all');
  const [waterFilter, setWaterFilter] = useState<'all' | WaterType>('all');
  const [reviewingSupplierId, setReviewingSupplierId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const filtered = useMemo(() => {
    return suppliers.filter((s) => {
      if (localityFilter !== 'all' && !s.serviceLocalityIds.includes(localityFilter)) return false;
      if (waterFilter !== 'all' && !s.waterTypes.includes(waterFilter)) return false;
      return true;
    });
  }, [suppliers, localityFilter, waterFilter]);

  const handleSubmitReview = async (e: React.FormEvent, supplierId: string) => {
    e.preventDefault();
    if (!comment.trim()) return;
    await onAddReview({
      id: `REV-${Date.now()}`,
      supplierId,
      authorName: 'Local Resident (You)',
      rating,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
      recordSource: 'user',
    });
    setComment('');
    setReviewingSupplierId(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0b2545] dark:text-[#f0f6fc]">Supplier Directory</h1>
          <p className="text-sm text-[#475569] dark:text-[#b6c6d8]">
            Verified-style local RO plants and tanker operators across Visakhapatnam
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={localityFilter}
            onChange={(e) => setLocalityFilter(e.target.value)}
            className="min-h-[40px] rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs text-[#0b2545] dark:border-[#2a4361] dark:bg-[#0f2138] dark:text-[#f0f6fc]"
          >
            <option value="all">All Localities</option>
            {localities.map((l) => (
              <option key={l.id} value={l.id}>{lang === 'te' ? l.nameTe : l.nameEn}</option>
            ))}
          </select>
          <select
            value={waterFilter}
            onChange={(e) => setWaterFilter(e.target.value as 'all' | WaterType)}
            className="min-h-[40px] rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs text-[#0b2545] dark:border-[#2a4361] dark:bg-[#0f2138] dark:text-[#f0f6fc]"
          >
            <option value="all">All Water Types</option>
            <option value="ro_drinking">RO Drinking</option>
            <option value="tanker_domestic">Domestic Tanker</option>
            <option value="borewell">Borewell</option>
            <option value="municipal_filtered">Municipal Filtered</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((s) => {
          const sVehicles = vehicles.filter((v) => v.supplierId === s.id);
          const sReviews = reviews.filter((r) => r.supplierId === s.id);
          return (
            <article
              key={s.id}
              className="va-glass rounded-[24px] p-5 flex flex-col justify-between gap-4 transition hover:border-white/25"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-[#101828] dark:text-[#f4f4f7]">{s.businessName}</h2>
                    <p className="text-xs text-[#667085] dark:text-[#9a9aa6]">
                      {s.address} · <ProvenanceTag source={s.recordSource} lang={lang} />
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-[#101828] tabular-nums dark:text-[#f4f4f7]">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {s.ratingAvg.toFixed(1)}
                  </span>
                </div>
                {(() => {
                  const q = getSupplierQualityProfile(s.id, s.waterTypes);
                  return (
                    <QualityBadge
                      sourceType={q.sourceType}
                      tdsPpm={q.lastTestedTdsPpm}
                      verificationStatus={q.verificationStatus}
                      lastTestedDate={q.lastTestedDate}
                      te={lang === 'te'}
                    />
                  );
                })()}
                <p className="text-xs text-[#667085] dark:text-[#b6c6d8]">{s.availabilityNote}</p>
                <p className="text-xs text-[#667085] dark:text-[#9a9aa6]">
                  Hours: {s.operatingHours} · {s.isOnline ? 'Accepting Bookings' : 'Paused'} ·{' '}
                  {sVehicles.length > 0 ? `${sVehicles.map((v) => `${v.capacityLiters}L`).join(', ')}` : 'Counter Refill'}
                </p>

                {sReviews.length > 0 && (
                  <div className="pt-2 border-t border-[#eef3f8] space-y-1.5 dark:border-[#1e3552]">
                    {sReviews.slice(0, 2).map((r) => (
                      <p key={r.id} className="text-xs text-[#475569] dark:text-[#b6c6d8]">
                        <strong>{r.authorName}</strong> ({r.rating}/5): {r.comment}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onBookWithSupplier}
                  className="min-h-[40px] rounded-lg bg-[#0369a1] px-3.5 text-xs font-semibold text-white cursor-pointer"
                >
                  Book Water
                </button>
                <button
                  type="button"
                  onClick={() => setReviewingSupplierId(reviewingSupplierId === s.id ? null : s.id)}
                  className="min-h-[40px] rounded-lg border border-[#cbd5e1] px-3.5 text-xs font-semibold text-[#0b2545] dark:border-[#2a4361] dark:text-[#f0f6fc] cursor-pointer"
                >
                  Add Feedback
                </button>
              </div>

              {reviewingSupplierId === s.id && (
                <form onSubmit={(e) => void handleSubmitReview(e, s.id)} className="pt-2 border-t border-[#eef3f8] space-y-2 dark:border-[#1e3552]">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#475569] dark:text-[#b6c6d8]">Rating:</span>
                    <select
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="rounded border border-[#cbd5e1] px-2 py-1 text-xs dark:border-[#2a4361] dark:bg-[#071324]"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>{n} / 5</option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your feedback (saved locally)"
                    className="min-h-[40px] w-full rounded-lg border border-[#cbd5e1] px-3 text-xs dark:border-[#2a4361] dark:bg-[#071324]"
                  />
                  <button type="submit" className="min-h-[36px] rounded-lg bg-[#0d9488] px-3 text-xs font-semibold text-white cursor-pointer">
                    Submit Review
                  </button>
                </form>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
