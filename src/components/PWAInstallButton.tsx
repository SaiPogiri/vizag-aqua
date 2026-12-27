import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { t } from '../i18n/translations';
import type { Language } from '../types/v2';

const APK_FILE_NAME = 'vizag-aqua.apk';

interface PWAInstallButtonProps {
  lang?: Language;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ lang = 'en', compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [downloading, setDownloading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const apkUrl = `${import.meta.env.BASE_URL}${APK_FILE_NAME}`;

  const handleDownloadApk = async () => {
    setStatusMsg(null);
    setDownloading(true);
    try {
      const res = await fetch(apkUrl, { method: 'HEAD', cache: 'no-store' });
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      const isRealBinary = res.ok && !contentType.includes('text/html');

      if (!isRealBinary) {
        setStatusMsg('APK not yet published at ./vizag-aqua.apk. Push to GitHub Actions to deploy the Kotlin APK to GitHub Pages.');
        return;
      }

      const link = document.createElement('a');
      link.href = apkUrl;
      link.download = APK_FILE_NAME;
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setStatusMsg('Downloading vizag-aqua.apk…');
    } catch {
      setStatusMsg('Unable to reach vizag-aqua.apk. Please check connectivity or GitHub Pages deployment.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleDownloadApk()}
          disabled={downloading}
          className={`va-gradient-cta inline-flex items-center justify-center gap-2 rounded-2xl font-semibold shadow-sm transition hover:brightness-105 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer ${
            compact ? 'min-h-[40px] px-3.5 py-2 text-xs' : 'min-h-[46px] px-5 py-2.5 text-sm'
          }`}
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>{downloading ? '...' : t(lang, 'getApp')}</span>
        </button>

        {!compact && !isInstalled && isInstallable && (
          <button
            type="button"
            onClick={() => void install()}
            className="min-h-[46px] rounded-2xl border border-[#087CA7]/25 bg-white/80 px-4 py-2.5 text-xs font-semibold text-[#071B35] transition hover:bg-[#E7F8FA] dark:border-white/15 dark:bg-white/5 dark:text-[#eef7fb] dark:hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(lang, 'installWeb')}
          </button>
        )}

        {!compact && !isInstalled && !isInstallable && isIOS && (
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="min-h-[46px] inline-flex items-center gap-1.5 rounded-2xl border border-[#087CA7]/25 bg-white/80 px-4 py-2.5 text-xs font-semibold text-[#071B35] transition hover:bg-[#E7F8FA] dark:border-white/15 dark:bg-white/5 dark:text-[#eef7fb] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Share className="h-3.5 w-3.5" />
            iOS
          </button>
        )}
      </div>

      {statusMsg && (
        <p role="status" className="text-xs text-[#637989] dark:text-[#9cb6c7]">
          {statusMsg}
        </p>
      )}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071B35]/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Install on iPhone or iPad"
        >
          <div className="va-glass-strong w-full max-w-sm rounded-3xl p-6 text-[#142D40] dark:text-[#eef7fb]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-bold">Install on iPhone / iPad</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowIOSGuide(false)}
                className="rounded-full p-2 text-[#637989] hover:bg-[#E7F8FA] dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ol className="mt-3 space-y-2 text-sm text-[#637989] dark:text-[#9cb6c7]">
              <li>1. Tap <strong className="text-[#142D40] dark:text-white">Share</strong> in Safari&apos;s toolbar.</li>
              <li>2. Choose <strong className="text-[#142D40] dark:text-white">Add to Home Screen</strong>.</li>
              <li>3. Tap <strong className="text-[#142D40] dark:text-white">Add</strong> for full-screen offline access.</li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="va-gradient-cta mt-4 min-h-[44px] w-full rounded-2xl text-sm font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
