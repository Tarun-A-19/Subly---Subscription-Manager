/**
 * Subly Design System — Premium Dark Navy/Teal Theme
 *
 * Centralized tokens for the entire app. Every screen references
 * these values — never use hardcoded colors in screen files.
 *
 * Color philosophy:
 *   - Deep navy base with slightly-lighter elevated card surfaces
 *   - Teal primary accent (brand identity)
 *   - Coral/warm secondary for CTAs and at-risk states
 *   - Purple tertiary for chart variety
 *   - Red reserved ONLY for destructive/zombie-killed states
 */
export const theme = {
  colors: {
    // ── Background layers ──────────────────────────────────
    bgBase:        '#0A0E1A',   // Deep navy base
    bgSurface:     '#111827',   // Card surfaces
    bgRaised:      '#1A2235',   // Modals, overlays
    bgBorder:      '#1F2A3F',   // Subtle borders
    bgBorderHover: '#283550',   // Hover/press borders

    // ── Brand (teal) ───────────────────────────────────────
    brand:      '#14B8A6',
    brandLight: '#2DD4BF',
    brandGlow:  'rgba(20,184,166,0.15)',
    brandMuted: 'rgba(20,184,166,0.08)',

    // ── Secondary (coral/warm) ─────────────────────────────
    coral:     '#FF6B6B',
    coralWarm: '#FF8A5C',
    coralGlow: 'rgba(255,107,107,0.15)',

    // ── Tertiary (purple) ──────────────────────────────────
    purple:     '#A78BFA',
    purpleGlow: 'rgba(167,139,250,0.15)',

    // ── Semantic ───────────────────────────────────────────
    emerald: '#34D399',   // Success/positive
    red:     '#EF4444',   // Destructive only
    amber:   '#FBBF24',   // Caution/pending

    // ── Text ───────────────────────────────────────────────
    text1: '#F9FAFB',   // Primary (high-contrast white)
    text2: '#94A3B8',   // Secondary muted
    text3: '#64748B',   // Tertiary/disabled
  },

  // ── Chart palette (ordered for donut/ring segments) ──────
  chartColors: ['#14B8A6', '#FF6B6B', '#A78BFA', '#FBBF24', '#34D399', '#60A5FA'],

  // ── Gradient definitions (for LinearGradient arrays) ─────
  gradients: {
    ctaPrimary:  ['#FF6B6B', '#FF8A5C'],         // coral → warm
    heroCard:    ['#14B8A6', '#0EA5E9'],          // teal → sky
    heroGlow:    ['rgba(20,184,166,0.3)', 'rgba(20,184,166,0)'],
    navyFade:    ['#0A0E1A', '#111827'],
    purpleGlow:  ['rgba(167,139,250,0.2)', 'rgba(167,139,250,0)'],
  },

  typography: {
    // Hero stat numbers (₹32,500.20 style)
    heroStat: {
      fontSize: 36,
      fontWeight: '900',
      letterSpacing: -1,
      color: '#F9FAFB',
    },
    // Small uppercase labels above stats
    statLabel: {
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1.5,
      textTransform: 'uppercase',
      color: '#64748B',
    },
    h1: { fontSize: 28, fontWeight: '800', color: '#F9FAFB', letterSpacing: -0.5 },
    h2: { fontSize: 20, fontWeight: '800', color: '#F9FAFB' },
    h3: { fontSize: 16, fontWeight: '700', color: '#F9FAFB' },
    body: { fontSize: 14, fontWeight: '400', color: '#94A3B8' },
    caption: { fontSize: 12, fontWeight: '500', color: '#64748B' },
  },

  components: {
    glassCard: {
      backgroundColor: '#111827',
      borderColor: '#1F2A3F',
      borderWidth: 1,
      borderRadius: 22,
      padding: 20,
    },
    glassCardGlow: {
      backgroundColor: '#111827',
      borderColor: 'rgba(20,184,166,0.3)',
      borderWidth: 1.5,
      borderRadius: 22,
      padding: 20,
    },
    zombieCard: {
      borderColor: 'rgba(255,107,107,0.35)',
      backgroundColor: 'rgba(255,107,107,0.04)',
      borderWidth: 1,
      borderRadius: 22,
      padding: 20,
    },
    btnPrimary: {
      backgroundColor: '#FF6B6B',
      borderRadius: 50,
      paddingVertical: 14,
      paddingHorizontal: 28,
      alignItems: 'center',
      justifyContent: 'center',
    },
    btnSecondary: {
      backgroundColor: 'transparent',
      borderColor: '#1F2A3F',
      borderWidth: 1.5,
      borderRadius: 50,
      paddingVertical: 12,
      paddingHorizontal: 24,
      alignItems: 'center',
      justifyContent: 'center',
    },
    btnGhost: {
      backgroundColor: 'transparent',
      borderColor: '#1F2A3F',
      borderWidth: 1,
      borderRadius: 50,
      paddingVertical: 10,
      paddingHorizontal: 22,
      alignItems: 'center',
      justifyContent: 'center',
    },
    inputBase: {
      backgroundColor: '#1A2235',
      borderColor: '#1F2A3F',
      borderWidth: 1.5,
      borderRadius: 16,
      color: '#F9FAFB',
      padding: 16,
      fontSize: 15,
    },
  },

  // ── Layout constants ─────────────────────────────────────
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  radius: {
    sm: 8,
    md: 16,
    lg: 22,
    xl: 28,
    pill: 50,
  },
};
