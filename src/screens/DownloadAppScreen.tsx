import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import {
  QrCode,
  Download,
  Smartphone,
  Globe,
  Copy,
  Check,
  Share2,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  Info,
  ExternalLink,
  CheckCircle2,
  PackageCheck,
  FileCheck2,
} from 'lucide-react';
import { CentreProfile } from '../types';
import { BRANDING } from '../config/branding';

interface DownloadAppScreenProps {
  centre: CentreProfile;
  onBack: () => void;
  deferredPrompt?: any;
}

export const DownloadAppScreen: React.FC<DownloadAppScreenProps> = ({
  centre,
  onBack,
  deferredPrompt,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [installedSuccess, setInstalledSuccess] = useState(false);
  const [appUrl, setAppUrl] = useState<string>('');

  const PERMANENT_APK_URL = `${BRANDING.githubRepo}/releases/latest/download/StudentCareerApp-release.apk`;
  const PERMANENT_AAB_URL = `${BRANDING.githubRepo}/releases/latest/download/StudentCareerApp-release.aab`;

  useEffect(() => {
    let current = window.location.href;
    if (current.startsWith('file:') || current.includes('localhost')) {
      current = BRANDING.officialWebsite;
    }
    setAppUrl(current);

    // Generate high-resolution QR Code pointing to permanent HTTPS site
    QRCode.toDataURL(current, {
      width: 400,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('Failed to generate QR Code:', err));
  }, []);

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(appUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownloadQrPng = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `Student_Career_App_QR_${centre.name.replace(/\s+/g, '_')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        setInstalledSuccess(true);
      }
    } else {
      alert(
        "To install Student Career App on your Android device:\n\n1. Tap the three dots (⋮) in your Chrome browser menu.\n2. Tap 'Install app' or 'Add to Home screen'.\n3. The app will install directly with full offline capability!"
      );
    }
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `🎓 Access *Student Career App* for ${centre.name} directly on your smartphone:\n${appUrl}\n\nOpen this link to download the Android app or install the progressive web application.`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <div className="space-y-4 pb-8 select-none">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-blue-600 bg-white hover:bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-xl transition cursor-pointer active:scale-95 shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to App</span>
        </button>

        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-full flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Official Distribution Portal</span>
        </span>
      </div>

      {/* Main Brand Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 rounded-3xl p-6 text-white shadow-xl border border-white/10 text-center">
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
        <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-3 backdrop-blur border border-white/15 shadow-sm">
          <Smartphone className="w-7 h-7 text-blue-300" />
        </div>
        <h2 className="text-xl font-black tracking-tight text-white">Student Career App</h2>
        <p className="text-xs text-slate-300/80 mt-1 max-w-xs mx-auto leading-relaxed font-medium">
          Official Android application and progressive web app distribution for students and teachers
        </p>
        <p className="text-[11px] font-bold text-emerald-400 mt-2 bg-emerald-500/15 border border-emerald-400/20 inline-block px-3 py-0.5 rounded-full">
          {centre.name} {centre.city ? `• ${centre.city}` : ''}
        </p>
      </div>

      {/* QR Code Presentation Box */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs text-center space-y-4">
        <div className="flex items-center justify-center gap-1.5 text-slate-900 font-black text-xs uppercase tracking-wider">
          <QrCode className="w-4 h-4 text-blue-600" />
          <span>Scan QR Code to Download on Smartphone</span>
        </div>

        {/* QR Code Image */}
        <div className="w-56 h-56 mx-auto bg-slate-50/80 p-3.5 rounded-2xl border border-slate-200 shadow-inner flex items-center justify-center">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt="Student Career App QR Code"
              className="w-full h-full rounded-xl object-contain"
            />
          ) : (
            <div className="text-slate-400 text-xs font-medium">Generating QR Code...</div>
          )}
        </div>

        <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed font-medium">
          Scan this QR code with any smartphone camera to open the official download page directly.
        </p>

        {/* Download QR Button */}
        <button
          onClick={handleDownloadQrPng}
          className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-slate-800 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <Download className="w-4 h-4 text-slate-600" />
          <span>Download Printable QR Poster (PNG)</span>
        </button>
      </div>

      {/* Distribution Options */}
      <div className="space-y-3">
        <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider px-1">
          Permanent Distribution Channels
        </h3>

        {/* Option 1: Direct Android APK Download */}
        <div className="bg-white rounded-2xl p-4.5 border border-emerald-200 shadow-xs space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200/60">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-900 leading-tight">
                  Direct Android APK Download
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5 font-medium">
                  Package ID: <span className="font-mono text-slate-700">{BRANDING.packageId}</span>
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/80 px-2 py-0.5 rounded-full shrink-0 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              <span>Signed Release</span>
            </span>
          </div>

          <div className="p-3 bg-slate-50/80 rounded-xl text-[11px] text-slate-600 leading-relaxed border border-slate-200/60 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-slate-900">
              <PackageCheck className="w-4 h-4 text-emerald-600" />
              <span>Verified Permanent Release APK (v1.0.0)</span>
            </div>
            <p className="text-[10px] text-slate-500 font-medium">
              Permanent HTTPS Direct Download • Signed with permanent RSA key (valid 10,000 days).
            </p>
          </div>

          <a
            href={PERMANENT_APK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-[0.98] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-sm shadow-emerald-600/20 cursor-pointer"
          >
            <Download className="w-4 h-4 stroke-[2.5]" />
            <span>Download Signed APK (Direct Install)</span>
          </a>

          {/* Android Installation Instructions */}
          <div className="pt-2 border-t border-slate-100 space-y-1.5 text-[11px] text-slate-600">
            <p className="font-bold text-slate-800">Android Installation Steps:</p>
            <ol className="list-decimal pl-4 space-y-1 text-[10px] text-slate-500 font-medium">
              <li>Tap <strong>Download Signed APK</strong> above to download the file.</li>
              <li>Open the downloaded file from your browser notification or Downloads folder.</li>
              <li>If prompted with <em>Install unknown apps</em>, tap <strong>Settings</strong> and enable <strong>Allow from this source</strong>.</li>
              <li>Tap <strong>Install</strong> to complete setup.</li>
            </ol>
          </div>
        </div>

        {/* Option 2: Google Play Store AAB Bundle */}
        <div className="bg-white rounded-2xl p-4.5 border border-blue-200/80 shadow-xs space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0 border border-blue-200/60">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-900 leading-tight">
                  Google Play Store App Bundle (AAB)
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5 font-medium">
                  Production bundle for Google Play Console distribution
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200/80 px-2 py-0.5 rounded-full shrink-0">
              Play Store Ready
            </span>
          </div>

          <a
            href={PERMANENT_AAB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Download Release AAB Bundle</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </a>
        </div>

        {/* Option 3: PWA Web App Installation */}
        <div className="bg-white rounded-2xl p-4.5 border border-indigo-200/80 shadow-xs space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0 border border-indigo-200/60">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-900 leading-tight">
                  Instant Web App (PWA)
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5 font-medium">
                  Install without downloading APK. Full offline capability.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={handleInstallPwa}
            className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 active:scale-[0.98] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-sm shadow-indigo-600/20 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Install Web App to Home Screen</span>
          </button>
        </div>

        {/* Option 4: Shareable Link */}
        <div className="bg-white rounded-2xl p-4.5 border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between text-xs font-black text-slate-900">
            <span>Official Portal URL</span>
            {copied && (
              <span className="text-emerald-600 text-[11px] font-bold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Copied!
              </span>
            )}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={appUrl}
              className="flex-1 px-3 py-2 bg-slate-50/80 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 truncate font-medium"
            />
            <button
              onClick={handleCopyLink}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-800 font-bold rounded-xl text-xs flex items-center gap-1 transition cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </button>
          </div>

          <button
            onClick={handleShareWhatsApp}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-sm shadow-emerald-600/20 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Link via WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
};
