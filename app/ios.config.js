// The App Store build's settings, on top of app.json (see app.config.js).
// Paisley is in Apple's Kids Category, where an app may not send device information to anybody. So the iPhone app has no update
// service (Expo's check sends a random install ID) and no push service (the henna reminder is made on the phone): it never goes
// online. The price: every fix is a new build and a new review. Do not turn either on, or add analytics, without reading
// store/apple/CONSOLE.md.
const accessed = (type, reasons) => ({ NSPrivacyAccessedAPIType: `NSPrivacyAccessedAPICategory${type}`, NSPrivacyAccessedAPITypeReasons: reasons });
// Without this text, the share sheet has no "Save Image" (seen on iOS 26.4).
const SAVE_IMAGE = {
  en: 'To save the picture you chose to your photos.',
  es: 'Para guardar en tus fotos la imagen que elegiste.',
  pt: 'Para salvar nas suas fotos a imagem que você escolheu.',
  hi: 'आपकी चुनी हुई तस्वीर को आपकी फ़ोटो में सहेजने के लिए।',
};

module.exports = ({ android, ...config }) => ({
  ...config,
  updates: { enabled: false },
  platforms: ['ios'],
  locales: Object.fromEntries(Object.entries(SAVE_IMAGE).map(([l, t]) => [l, { NSPhotoLibraryAddUsageDescription: t }])),
  ios: {
    ...config.ios,
    bundleIdentifier: 'com.minormending.paisley',
    buildNumber: '1',
    // iPhone only; an iPad runs it as an iPhone app, scaled up. iPad support can be added later but never taken away.
    supportsTablet: false,
    config: { usesNonExemptEncryption: false },
    infoPlist: {
      ...config.ios?.infoPlist,
      CFBundleDevelopmentRegion: 'en',
      CFBundleLocalizations: ['en', 'es', 'pt', 'hi'],
      NSPhotoLibraryAddUsageDescription: SAVE_IMAGE.en,
    },
    // The same answers as App Store Connect's App Privacy page (../store/apple/CONSOLE.md).
    privacyManifests: {
      NSPrivacyTracking: false,
      NSPrivacyTrackingDomains: [],
      NSPrivacyCollectedDataTypes: [],
      NSPrivacyAccessedAPITypes: [
        accessed('FileTimestamp', ['C617.1', '0A2A.1', '3B52.1']),
        accessed('UserDefaults', ['CA92.1']),
        accessed('DiskSpace', ['E174.1', '85F4.1']),
        accessed('SystemBootTime', ['35F9.1']),
      ],
    },
  },
  plugins: config.plugins.map((p) => (p[0] === 'expo-notifications' ? [p[0], { ...p[1], enableRemoteNotifications: false }] : p)),
});
