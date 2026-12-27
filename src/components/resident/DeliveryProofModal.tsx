import React, { useState } from 'react';
import { Camera, CheckCircle2, KeyRound, ShieldCheck, X } from 'lucide-react';
import type { DeliveryProofRecord } from '../../types/marketplace';
import { deterministicOtpForBooking } from '../../services/marketplaceStore';

interface DeliveryProofModalProps {
  bookingId: string;
  address: string;
  existing?: DeliveryProofRecord;
  onConfirm: (proof: DeliveryProofRecord) => Promise<void>;
  onClose: () => void;
}

export const DeliveryProofModal: React.FC<DeliveryProofModalProps> = ({
  bookingId,
  address,
  existing,
  onConfirm,
  onClose,
}) => {
  const expectedOtp = existing?.otpCode || deterministicOtpForBooking(bookingId);
  const [enteredOtp, setEnteredOtp] = useState(existing?.verified ? expectedOtp : '');
  const [note, setNote] = useState(existing?.recipientNote || '');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(existing?.photoDataUrl);
  const [photoName, setPhotoName] = useState<string | undefined>(existing?.photoName);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    if (file.size <= 350 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setPhotoDataUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredOtp.trim().length !== 4) {
      setError('Enter the 4-digit Gate / Delivery PIN to verify this drop.');
      return;
    }
    if (enteredOtp.trim() !== expectedOtp) {
      setError(`PIN mismatch. Expected Gate PIN for ${bookingId} is ${expectedOtp}.`);
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onConfirm({
        bookingId,
        otpCode: expectedOtp,
        verified: true,
        photoDataUrl,
        photoName,
        verifiedAt: new Date().toISOString(),
        recipientNote: note.trim(),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Delivery proof verification"
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 p-0 backdrop-blur-md sm:items-center sm:p-4"
    >
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="va-glass-strong va-sheet-enter w-full max-w-md rounded-t-[28px] border border-white/15 p-6 space-y-4 sm:rounded-[28px]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-[#10B981]">
              <ShieldCheck className="h-4 w-4" />
              Delivery Proof &amp; Gate Verification
            </p>
            <h3 className="mt-0.5 text-lg font-extrabold text-[#101828] dark:text-[#f4f4f7]">
              <span className="font-mono">{bookingId}</span>
            </h3>
            <p className="text-xs text-[#667085] dark:text-[#9a9aa6]">{address}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/12 bg-white/5 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Gate PIN hint */}
        <div className="flex items-center justify-between rounded-2xl border border-cyan-500/25 bg-cyan-500/10 px-4 py-3 text-xs">
          <span className="flex items-center gap-2 text-[#101828] dark:text-[#f4f4f7]">
            <KeyRound className="h-4 w-4 text-[#087CA7] dark:text-[#00F0FF]" />
            Buyer Gate PIN (share at gate):
          </span>
          <strong className="font-mono text-base tracking-[0.22em] text-[#087CA7] dark:text-[#00F0FF]">
            {expectedOtp}
          </strong>
        </div>

        <label className="block space-y-1 text-xs">
          <span className="font-semibold text-[#667085] dark:text-[#9a9aa6]">
            Enter 4-Digit Delivery OTP / PIN
          </span>
          <input
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={enteredOtp}
            onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="••••"
            className="w-full rounded-2xl border border-black/12 bg-white/80 px-4 py-3 text-center font-mono text-2xl font-extrabold tracking-[0.35em] text-[#101828] dark:border-white/15 dark:bg-black/50 dark:text-white"
          />
        </label>

        {/* Optional Photo Confirmation */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-[#667085] dark:text-[#9a9aa6]">
            Delivery Photo Confirmation (Optional)
          </span>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-black/15 bg-black/[0.02] px-4 py-3 text-xs font-semibold text-[#101828] hover:bg-black/[0.05] dark:border-white/20 dark:bg-white/[0.04] dark:text-[#f4f4f7]">
            <Camera className="h-4 w-4 text-[#087CA7] dark:text-[#00F0FF]" />
            <span>{photoName ? `Attached: ${photoName}` : 'Attach Sump / Meter / Can Drop Photo'}</span>
            <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
          </label>
          {photoDataUrl && (
            <img
              src={photoDataUrl}
              alt="Delivery proof preview"
              className="h-28 w-full rounded-2xl border border-white/12 object-cover"
            />
          )}
        </div>

        <label className="block space-y-1 text-xs">
          <span className="font-semibold text-[#667085] dark:text-[#9a9aa6]">Gate / Watchman Note</span>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g., Tank filled to 95%, gate signed"
            className="w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm text-[#101828] dark:border-white/12 dark:bg-black/50 dark:text-[#f4f4f7]"
          />
        </label>

        {error && (
          <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-[#FB7185]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="va-press flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-white text-sm font-bold text-[#050507] shadow-[0_0_24px_rgba(255,255,255,0.22)] cursor-pointer disabled:opacity-60"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {saving ? 'Verifying…' : 'Confirm & Mark Delivered'}
        </button>
      </form>
    </div>
  );
};
