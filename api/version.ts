import type { VercelRequest, VercelResponse } from '@vercel/node';

/**
 * Dynamic Version Manifest Endpoint (/api/version)
 * Serves canonical version metadata, permanent APK/AAB distribution links,
 * and remote web update parameters for website and Android clients.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Allow GET and OPTIONS
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Set aggressive cache control for instant update propagation
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Access-Control-Allow-Origin', '*');

  const GITHUB_REPO = 'https://github.com/singhdurgesh2043-sketch/https-student-career.vercel.app-.-Open-this-link-directl';
  const LATEST_RELEASE_URL = `${GITHUB_REPO}/releases/latest/download`;

  return res.status(200).json({
    versionCode: 2,
    versionName: '1.1.0',
    webVersion: '1.1.0',
    minSupportedVersionCode: 1,
    minSupportedNativeVersionCode: 1,
    isMandatory: false,
    publishedAt: '2026-12-25T08:53:46Z',
    apkUrl: `${GITHUB_REPO}/releases/download/v1.1.0/StudentCareerApp-release.apk`,
    aabUrl: `${GITHUB_REPO}/releases/download/v1.1.0/StudentCareerApp-release.aab`,
    apkSha256: 'e4baa0b496579a18a0184e7ce0b58dd7b0dc0a78bae7292923131fbaf1c88dcf',
    fileSizeBytes: 3649763,
    releaseTitle: 'Student Career App v1.1.0 — New District-Level UI',
    releaseNotes: [
      'New District-Level Oil UI Design & Refined Mobile Navigation',
      'Dedicated Faculty & Staff Management Screen with Salary Privacy',
      'Student Govt Demographics: APAAR/PEN ID, Category, Gender & Medium',
      'Monthly Master Attendance Register (1st–31st) with <75% Flags',
      'Real-Data Dashboard Analytics & Single-Page District Inspection PDF',
      'Fixed Login & Dashboard Usability, Contrast & Update Prompt Icon'
    ],
    updateType: 'hybrid', // 'web_only' | 'native_required' | 'hybrid'
    supportEmail: 'support@studentcareer.app',
    officialWebsite: 'https://studentcareerapp.vercel.app',
  });
}
