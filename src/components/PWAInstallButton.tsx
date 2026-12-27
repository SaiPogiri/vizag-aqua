import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

const APK_FILE_NAME = 'vizag-aqua.apk';

export const PWAInstallButton: React.FC = () => {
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
        setStatusMsg(
          'APK file is not published yet. Push to GitHub to auto-build vizag-aqua.apk onto GitHub Pages.',
        );
        return;
      }

      // Direct same-origin download — zero page redirection
      const link = document.createElement('a');
      link.href = apkUrl;
      link.download = APK_FILE_NAME;
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setStatusMsg('Downloading vizag-aqua.apk…');
    } catch {
      setStatusMsg(
        'Could not reach vizag-aqua.apk. Make sure GitHub Pages finished deploying the APK.',
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => void handleDownloadApk()}
          disabled={downloading}
          className="vizag-btn-primary flex-1 min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-[13px] font-bold transition active:scale-[0.98] disabled:opacity-60 cursor-pointer"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>{downloading ? 'Preparing APK…' : 'Get App (.apk)'}</span>
        </button>

        {!isInstalled && isInstallable && (
          <button
            type="button"
            onClick={() => void install()}
            className="min-h-[42px] rounded-xl border border-cyan-400/35 bg-cyan-400/10 px-3.5 py-2 text-[12px] font-semibold text-cyan-200 hover:bg-cyan-400/20 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Install Web
          </button>
        )}

        {!isInstalled && !isInstallable && isIOS && (
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-400/10 px-3 py-2 text-[12px] font-semibold text-cyan-200 hover:bg-cyan-400/20 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Share className="h-3.5 w-3.5" />
            iOS
          </button>
        )}
      </div>

      {statusMsg && (
        <p
          role="status"
          className="rounded-xl border border-white/12 bg-white/[0.05] px-3 py-2 text-center text-[11px] leading-relaxed text-[#cfd9e6]"
        >
          {statusMsg}
        </p>
      )}

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="vizag-glass w-full max-w-sm p-5 text-[#f5f9ff]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold">Install on iPhone / iPad</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowIOSGuide(false)}
                className="rounded-lg p-1.5 text-[#93a4b8] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ol className="mt-3 space-y-2 text-xs leading-relaxed text-[#cfd9e6]">
              <li>1. Tap the <strong>Share</strong> button in Safari.</li>
              <li>2. Scroll down and tap <strong>Add to Home Screen</strong>.</li>
              <li>3. Tap <strong>Add</strong> for full-screen offline use.</li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="vizag-btn-primary mt-4 min-h-[40px] w-full rounded-xl text-xs font-bold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
