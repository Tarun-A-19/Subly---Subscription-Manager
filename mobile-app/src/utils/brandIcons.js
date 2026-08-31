/**
 * Brand Icons — Centralized service identity mapping
 *
 * Maps service names to emoji icons, brand colors, and categories.
 * Used across Dashboard, Manage, Usage, and Analytics screens.
 */

export const SERVICE_ICONS = {
  // Streaming
  'Netflix':           { emoji: '🎬', color: '#E50914', category: 'Entertainment' },
  'Spotify':           { emoji: '🎵', color: '#1DB954', category: 'Music' },
  'YouTube Premium':   { emoji: '▶️', color: '#FF0000', category: 'Entertainment' },
  'Disney+':           { emoji: '🏰', color: '#113CCF', category: 'Entertainment' },
  'Amazon Prime':      { emoji: '📦', color: '#00A8E1', category: 'Entertainment' },
  'Hulu':              { emoji: '📺', color: '#1CE783', category: 'Entertainment' },
  'Apple Music':       { emoji: '🎶', color: '#FC3C44', category: 'Music' },
  'Twitch':            { emoji: '🎮', color: '#9146FF', category: 'Entertainment' },

  // Productivity
  'Notion':            { emoji: '📝', color: '#787774', category: 'Productivity' },
  'Slack':             { emoji: '💬', color: '#4A154B', category: 'Productivity' },
  'Zoom':              { emoji: '📹', color: '#2D8CFF', category: 'Productivity' },
  'Figma':             { emoji: '🎨', color: '#F24E1E', category: 'Design' },
  'Microsoft 365':     { emoji: '📊', color: '#D83B01', category: 'Productivity' },
  'Canva':             { emoji: '🖌️', color: '#00C4CC', category: 'Design' },
  'Grammarly':         { emoji: '✏️', color: '#15C39A', category: 'Productivity' },

  // Cloud / Dev
  'Dropbox':           { emoji: '☁️', color: '#0061FF', category: 'Cloud' },
  'ChatGPT Plus':      { emoji: '🤖', color: '#10A37F', category: 'AI' },
  'Google Gemini':     { emoji: '✨', color: '#4285F4', category: 'AI' },
  'GitHub Pro':        { emoji: '🐙', color: '#6E40C9', category: 'Developer' },

  // Health
  'Duolingo':          { emoji: '🦉', color: '#58CC02', category: 'Education' },
  'Headspace':         { emoji: '🧘', color: '#F47D31', category: 'Health' },
  'Calm':              { emoji: '😌', color: '#5CBCE2', category: 'Health' },

  // Other
  'Adobe Lightroom':   { emoji: '📸', color: '#31A8FF', category: 'Design' },
  'Discord':           { emoji: '🎮', color: '#5865F2', category: 'Social' },

  // Mobile plans
  'Jio':               { emoji: '📱', color: '#0A3A7D', category: 'Mobile' },
  'Airtel':            { emoji: '📱', color: '#E40000', category: 'Mobile' },
  'Vi':                { emoji: '📱', color: '#6739B7', category: 'Mobile' },
  'BSNL':              { emoji: '📱', color: '#FFD700', category: 'Mobile' },
};

/**
 * Get brand info for a service name. Does fuzzy matching.
 * @param {string} name - Service name
 * @returns {{ emoji: string, color: string, category: string }}
 */
export function getBrandInfo(name) {
  if (!name) return { emoji: '📱', color: '#64748B', category: 'Other' };

  // Exact match first
  if (SERVICE_ICONS[name]) return SERVICE_ICONS[name];

  // Fuzzy match (case-insensitive partial)
  const lower = name.toLowerCase();
  for (const [key, value] of Object.entries(SERVICE_ICONS)) {
    if (lower.includes(key.toLowerCase()) || key.toLowerCase().includes(lower)) {
      return value;
    }
  }

  // Default
  return { emoji: name.charAt(0), color: '#64748B', category: 'Other' };
}
