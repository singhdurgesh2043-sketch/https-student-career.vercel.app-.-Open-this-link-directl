import React, { useState, useEffect } from 'react';
import {
  Settings,
  Building,
  KeyRound,
  Smartphone,
  ShieldCheck,
  RefreshCw,
  LogOut,
  Save,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Database,
  Moon,
  Sun,
  QrCode,
  Sparkles,
  Download,
  AlertCircle,
  ArrowUpCircle,
  Clock,
} from 'lucide-react';
import { CentreProfile, LicenceInfo, ActiveScreen } from '../types';
import { AppStorage } from '../lib/storage';
import {
  checkForAppUpdate,
  getLastUpdateCheckTime,
  getInstalledAppVersion,
  UpdateManifest,
} from '../services/updateService';
import { CURRENT_APP_VERSION, AppVersionInfo } from '../config/appVersion';
import { BRANDING } from '../config/branding';

interface SettingsScreenProps {
  centre: CentreProfile;
  licence: LicenceInfo | null;
  onUpdateCentre: (updated: CentreProfile) => void;
  onNavigate: (screen: ActiveScreen) => void;
  onLogout: () => void;
  onTriggerUpdateModal?: (manifest: UpdateManifest, isMandatory: boolean) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  centre,
  licence,
  onUpdateCentre,
  onNavigate,
  onLogout,
  onTriggerUpdateModal,
}) => {
  const [centreName, setCentreName] = useState(centre.name);
  const [tagline, setTagline] = useState(centre.tagline || '');
  const [ownerName, setOwnerName] = useState(centre.owner_name);
  const [ownerPhone, setOwnerPhone] = useState(centre.owner_phone);
  const [upiId, setUpiId] = useState(centre.upi_id || '');
  const [address, setAddress] = useState(centre.address || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // In-App Update States
  const [appVersion, setAppVersion] = useState<AppVersionInfo>(CURRENT_APP_VERSION);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<{
    message: string;
    type: 'success' | 'info' | 'error';
  } | null>(null);
  const [lastChecked, setLastChecked] = useState<string | null>(getLastUpdateCheckTime());

  useEffect(() => {
    getInstalledAppVersion().then(v => setAppVersion(v));
  }, []);

  const handleManualCheckUpdates = async () => {
    setIsCheckingUpdate(true);
    setUpdateStatus(null);

    try {
      const res = await checkForAppUpdate({ force: true });
      setLastChecked(new Date().toISOString());

      if (res.hasUpdate && res.latestManifest) {
        setUpdateStatus({
          message: `New version v${res.latestManifest.versionName} (Build #${res.latestManifest.versionCode}) is available!`,
          type: 'info',
        });
        if (onTriggerUpdateModal) {
          onTriggerUpdateModal(res.latestManifest, res.isMandatory);
        }
      } else if (res.error) {
        setUpdateStatus({
          message: `Update check failed: ${res.error}`,
          type: 'error',
        });
      } else {
        setUpdateStatus({
          message: `Student Career App is up to date (v${res.installedVersion.versionName})!`,
          type: 'success',
        });
      }
    } catch (err: any) {
      setUpdateStatus({
        message: err.message || 'Could not connect to update service.',
        type: 'error',
      });
    } finally {
      setIsCheckingUpdate(false);
    }
  };

  const formatCheckTime = (isoString: string | null) => {
    if (!isoString) return 'Not checked yet';
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' on ' + date.toLocaleDateString();
    } catch {
      return isoString;
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: CentreProfile = {
      ...centre,
      name: centreName.trim(),
      tagline: tagline.trim(),
      owner_name: ownerName.trim(),
      owner_phone: ownerPhone.trim(),
      upi_id: upiId.trim(),
      address: address.trim(),
    };
    onUpdateCentre(updated);
    AppStorage.setCentre(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleResetDemo = () => {
    if (confirm('Reset application data to school demonstration defaults?')) {
      AppStorage.resetToDemo();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-4 pb-6 select-none">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-blue-600 bg-blue-50 border border-blue-200/60 px-2.5 py-0.5 rounded-full mb-1">
            <Settings className="w-3 h-3" />
            <span>Centre Preferences & Security</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            Settings & Centre Info
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Profile configuration, hardware licence, in-app updates & security
          </p>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2 animate-fade-in shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Centre profile updated successfully!</span>
        </div>
      )}

      {/* Licence Status Box */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 rounded-3xl p-5 text-white shadow-xl border border-white/10 space-y-3.5">
        <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
        <div className="relative flex items-start justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-emerald-400 text-[10px] font-bold tracking-wider uppercase mb-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Lifetime Enterprise Licence</span>
            </div>
            <h3 className="text-lg font-black tracking-wider font-mono text-white">
              {licence?.license_key || 'SC-2026-APEX-9921'}
            </h3>
            <p className="text-[11px] text-slate-300/80 mt-0.5 font-medium">
              Activated for: <strong className="text-white">{licence?.centre_name || centre.name}</strong>
            </p>
          </div>
          <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded-xl text-xs font-bold shadow-xs">
            Active
          </span>
        </div>

        <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300/80 font-medium">
          <span className="flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
            <span>Hardware Bound (1/1 Device)</span>
          </span>
          <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded-lg font-mono text-slate-200">
            {licence?.device_uuid?.substring(0, 16) || 'ANDROID-DEV-ACTIVE'}
          </span>
        </div>
      </div>

      {/* Download App & QR Poster */}
      <div
        onClick={() => onNavigate('download')}
        className="bg-white hover:bg-slate-50 border border-slate-200/80 rounded-3xl p-4 flex items-center justify-between cursor-pointer transition-all shadow-xs active:scale-[0.98]"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-700 border border-blue-200/60 flex items-center justify-center shadow-2xs">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-black text-slate-900 leading-tight">Download App & QR Poster</h4>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              Install Android PWA, generate QR poster, and share official links
            </p>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-slate-400" />
      </div>

      {/* In-App Auto Updates & Versioning */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-200/60">
              <ArrowUpCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                App Updates & Releases
              </h3>
              <p className="text-[10px] text-slate-500 font-medium">
                Official In-App Auto Update System
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 px-2.5 py-0.5 rounded-full flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            <span>v{appVersion.versionName}</span>
          </span>
        </div>

        <div className="space-y-2 text-xs text-slate-600 bg-slate-50/80 p-3.5 rounded-2xl border border-slate-200/60 font-medium">
          <div className="flex justify-between items-center py-0.5">
            <span className="text-slate-500">Installed Version:</span>
            <span className="font-bold text-slate-900">
              v{appVersion.versionName} <span className="text-[10px] text-slate-400 font-mono">(Build #{appVersion.versionCode})</span>
            </span>
          </div>
          <div className="flex justify-between items-center py-0.5">
            <span className="text-slate-500">Package Identity:</span>
            <span className="font-mono text-slate-700 text-[11px]">{appVersion.packageName}</span>
          </div>
          <div className="flex justify-between items-center py-0.5">
            <span className="text-slate-500">Last Checked:</span>
            <span className="text-slate-600 text-[11px] flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" />
              <span>{formatCheckTime(lastChecked)}</span>
            </span>
          </div>
        </div>

        {/* Status Alert Banner if checked */}
        {updateStatus && (
          <div
            className={`p-3 rounded-2xl text-xs flex items-start gap-2 ${
              updateStatus.type === 'success'
                ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                : updateStatus.type === 'info'
                ? 'bg-blue-50 text-blue-900 border border-blue-200'
                : 'bg-rose-50 text-rose-900 border border-rose-200'
            }`}
          >
            {updateStatus.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : updateStatus.type === 'info' ? (
              <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            )}
            <div className="leading-relaxed font-semibold">
              {updateStatus.message}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleManualCheckUpdates}
          disabled={isCheckingUpdate}
          className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-sm shadow-blue-500/20 transition disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isCheckingUpdate ? 'animate-spin' : ''}`} />
          <span>{isCheckingUpdate ? 'Checking Update Server...' : 'Check for Updates'}</span>
        </button>
      </div>

      {/* Super Admin Direct Gateway */}
      <div
        onClick={() => onNavigate('superadmin')}
        className="bg-amber-50/70 hover:bg-amber-100/70 border border-amber-300/80 rounded-3xl p-4 flex items-center justify-between cursor-pointer transition active:scale-[0.98]"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-black text-slate-900 leading-tight">Super Admin Master Portal</h4>
            <p className="text-[11px] text-slate-600 font-medium mt-0.5">
              Generate licences, manage all tuition centres & reset hardware bindings
            </p>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-amber-700" />
      </div>

      {/* Edit Centre Profile Form */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3.5">
        <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
          <Building className="w-4 h-4 text-blue-600" />
          <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
            Edit Centre Profile
          </h3>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Coaching / Tuition Name
            </label>
            <input
              type="text"
              value={centreName}
              onChange={(e) => setCentreName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50/80 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 shadow-2xs"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Tagline / Slogan</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50/80 border border-slate-200 rounded-xl text-slate-800 font-medium focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 shadow-2xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Director Name</label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50/80 border border-slate-200 rounded-xl text-slate-800 font-medium focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 shadow-2xs"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">WhatsApp Number</label>
              <input
                type="tel"
                value={ownerPhone}
                onChange={(e) => setOwnerPhone(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50/80 border border-slate-200 rounded-xl text-slate-800 font-mono font-medium focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 shadow-2xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">UPI ID for Fees</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="centre@okhdfcbank"
                className="w-full px-3 py-2 bg-slate-50/80 border border-slate-200 rounded-xl font-mono text-slate-800 font-medium focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 shadow-2xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Premises City</label>
              <input
                type="text"
                value={centre.city}
                disabled
                className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50/80 border border-slate-200 rounded-xl text-slate-800 font-medium focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 shadow-2xs"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 transition active:scale-[0.98] shadow-sm shadow-blue-500/20"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Update Centre Details</span>
          </button>
        </form>
      </div>

      {/* System Diagnostics & School Demo Controls */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3.5">
        <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
          Software Information & Diagnostics
        </h4>

        <div className="space-y-2 text-xs text-slate-600 font-medium">
          <div className="flex justify-between py-1.5 border-b border-slate-100">
            <span className="text-slate-500">Application Name:</span>
            <strong className="text-slate-900 font-black">STUDENT CAREER</strong>
          </div>
          <div className="flex justify-between py-1.5 border-b border-slate-100">
            <span className="text-slate-500">Package ID:</span>
            <span className="font-mono text-slate-900 font-semibold">com.studentcareer.app</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-slate-100">
            <span className="text-slate-500">Release Version:</span>
            <span className="font-semibold text-slate-900">v1.0.0 (Capacitor Android)</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-slate-100">
            <span className="text-slate-500">Data Storage:</span>
            <span className="text-blue-700 font-bold">Local Persistence (Demo Mode)</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-slate-500">Cloud Database:</span>
            <span className="text-slate-600 font-medium">Supabase Ready (Schema Available)</span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 space-y-2">
          <button
            onClick={handleResetDemo}
            className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Demo Data to Factory Defaults</span>
          </button>

          <button
            onClick={onLogout}
            className="w-full py-2.5 bg-rose-50 hover:bg-rose-100 active:scale-95 text-rose-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out from Centre</span>
          </button>
        </div>
      </div>
    </div>
  );
};
