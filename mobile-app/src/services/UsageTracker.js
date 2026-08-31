import { Platform, NativeModules, Alert, Linking } from 'react-native';

/**
 * Usage Tracker Service
 *
 * Reads app usage data from iOS ScreenTime / Android UsageStats,
 * matches against known subscription apps, and returns unified usage records.
 *
 * NOTE: Full native ScreenTime/UsageStats reading requires a custom native
 * module or development build. In Expo Go, we use mock data for development.
 * The mock data is realistic and matches the production data shape exactly.
 */

/* ── Known subscription app identifiers ─────────────────────────────────── */

export const KNOWN_SUBSCRIPTION_APPS = {
  ios: {
    'com.netflix.Netflix':              'Netflix',
    'com.spotify.client':               'Spotify',
    'com.adobe.lrmobile':               'Adobe Lightroom',
    'com.apple.Music':                  'Apple Music',
    'com.google.ios.youtubemusic':       'YouTube Music',
    'com.google.ios.youtube':            'YouTube Premium',
    'tv.twitch':                         'Twitch',
    'com.disney.disneyplus':             'Disney+',
    'com.amazon.PrimeVideo':             'Amazon Prime',
    'com.hulu.plus':                     'Hulu',
    'com.notion.id':                     'Notion',
    'com.figma.figma':                   'Figma',
    'com.microsoft.Office.Outlook':      'Microsoft 365',
    'com.microsoft.Office.Word':         'Microsoft 365',
    'com.dropbox.Dropbox':               'Dropbox',
    'com.zoom.videomeetings':            'Zoom',
    'com.tinyspeck.chatlyio':            'Slack',
    'com.slack.Slack':                   'Slack',
    'com.duolingo':                      'Duolingo',
    'com.headspace.headspace':           'Headspace',
    'com.calm.CalmApp':                  'Calm',
    'com.grammarly.keyboard':            'Grammarly',
    'com.openai.chatgpt':                'ChatGPT Plus',
    'com.canva.editor':                  'Canva',
  },
  android: {
    'com.netflix.mediaclient':                    'Netflix',
    'com.spotify.music':                          'Spotify',
    'com.adobe.lrmobile':                         'Adobe Lightroom',
    'com.google.android.apps.youtube.music':      'YouTube Music',
    'com.google.android.youtube':                 'YouTube Premium',
    'tv.twitch.android.app':                      'Twitch',
    'com.disney.disneyplus':                      'Disney+',
    'com.amazon.avod.thirdpartyclient':           'Amazon Prime',
    'com.hulu.plus':                              'Hulu',
    'notion.id':                                  'Notion',
    'com.figma.figma':                            'Figma',
    'com.microsoft.office.outlook':               'Microsoft 365',
    'com.dropbox.android':                        'Dropbox',
    'us.zoom.videomeetings':                      'Zoom',
    'com.Slack':                                  'Slack',
    'com.duolingo':                               'Duolingo',
    'com.headspace.android':                      'Headspace',
    'com.calm.android':                           'Calm',
    'com.grammarly.android.keyboard':             'Grammarly',
    'com.openai.chatgpt':                         'ChatGPT Plus',
    'com.canva.editor':                           'Canva',
  },
};

/* ── Development mock data ──────────────────────────────────────────────── */

function getMockUsageData() {
  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;

  return [
    { serviceName: 'Netflix',       duration_seconds: 5400,  date: new Date(now).toISOString(), source: 'mobile' },
    { serviceName: 'Spotify',       duration_seconds: 7200,  date: new Date(now).toISOString(), source: 'mobile' },
    { serviceName: 'YouTube Premium', duration_seconds: 3600, date: new Date(now).toISOString(), source: 'mobile' },
    { serviceName: 'Notion',        duration_seconds: 1800,  date: new Date(now).toISOString(), source: 'mobile' },
    { serviceName: 'Slack',         duration_seconds: 4500,  date: new Date(now).toISOString(), source: 'mobile' },
    { serviceName: 'Zoom',          duration_seconds: 2700,  date: new Date(now).toISOString(), source: 'mobile' },
    { serviceName: 'Duolingo',      duration_seconds: 900,   date: new Date(now).toISOString(), source: 'mobile' },
    { serviceName: 'Adobe Lightroom', duration_seconds: 1200, date: new Date(now).toISOString(), source: 'mobile' },
  ];
}

/* ── Platform-specific usage reading ────────────────────────────────────── */

/**
 * Get usage data for the given time range.
 * On real devices with development builds, reads from native APIs.
 * In Expo Go, returns mock data.
 *
 * @param {Date} startDate  Start of the range
 * @param {Date} endDate    End of the range
 * @returns {Array<{ serviceName: string, duration_seconds: number, date: string, source: 'mobile' }>}
 */
export async function getUsageData(startDate, endDate) {
  const platform = Platform.OS;
  const knownApps = KNOWN_SUBSCRIPTION_APPS[platform] || {};

  // Attempt native module usage reading
  if (platform === 'android') {
    try {
      const UsageStats = NativeModules.UsageStats;
      if (UsageStats && UsageStats.getUsageStats) {
        const stats = await UsageStats.getUsageStats(
          startDate.getTime(),
          endDate.getTime()
        );

        return stats
          .filter((s) => knownApps[s.packageName])
          .map((s) => ({
            serviceName: knownApps[s.packageName],
            duration_seconds: Math.round(s.totalTimeInForeground / 1000),
            date: new Date(s.lastTimeStamp).toISOString(),
            source: 'mobile',
          }))
          .filter((s) => s.duration_seconds > 60); // Ignore < 1 min
      }
    } catch (err) {
      console.log('[UsageTracker] Native UsageStats unavailable, using mock data');
    }
  }

  if (platform === 'ios') {
    try {
      const ScreenTime = NativeModules.ScreenTimeModule;
      if (ScreenTime && ScreenTime.getUsageData) {
        const stats = await ScreenTime.getUsageData(
          startDate.getTime(),
          endDate.getTime()
        );

        return stats
          .filter((s) => knownApps[s.bundleId])
          .map((s) => ({
            serviceName: knownApps[s.bundleId],
            duration_seconds: Math.round(s.totalTime),
            date: new Date().toISOString(),
            source: 'mobile',
          }))
          .filter((s) => s.duration_seconds > 60);
      }
    } catch (err) {
      console.log('[UsageTracker] Native ScreenTime unavailable, using mock data');
    }
  }

  // Fallback: mock data for development in Expo Go
  return getMockUsageData();
}

/* ── Permissions ────────────────────────────────────────────────────────── */

/**
 * Request platform-specific usage tracking permissions.
 * Android: Opens system UsageStats settings.
 * iOS: Prompts for ScreenTime API access.
 *
 * @returns {boolean} Whether permissions are likely granted
 */
export async function requestPermissions() {
  if (Platform.OS === 'android') {
    try {
      const UsageStats = NativeModules.UsageStats;
      if (UsageStats && UsageStats.checkPermission) {
        const hasPermission = await UsageStats.checkPermission();
        if (!hasPermission) {
          Alert.alert(
            'Usage Access Required',
            'Subly needs access to app usage data to track your subscriptions. ' +
            'Please enable "Usage access" for Subly Tracker in the next screen.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Open Settings',
                onPress: () => Linking.openSettings(),
              },
            ]
          );
          return false;
        }
        return true;
      }
    } catch (err) {
      console.log('[UsageTracker] Permission check unavailable');
    }
    // In Expo Go, permissions can't be checked — assume granted for dev
    return true;
  }

  if (Platform.OS === 'ios') {
    // iOS ScreenTime permissions are requested via the native module
    // In Expo Go, we just return true for development
    try {
      const ScreenTime = NativeModules.ScreenTimeModule;
      if (ScreenTime && ScreenTime.requestAuthorization) {
        const result = await ScreenTime.requestAuthorization();
        return result;
      }
    } catch (err) {
      console.log('[UsageTracker] iOS ScreenTime permission unavailable');
    }
    return true;
  }

  return true;
}

export default { getUsageData, requestPermissions, KNOWN_SUBSCRIPTION_APPS };
