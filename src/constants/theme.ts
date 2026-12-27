/**
 * ParkShare Operations Console — Bespoke Color & Design System Constants
 * Aesthetic: "Urban Slate & Forest Spruce"
 * Warm alabaster stone canvas + obsidian pine sidebar + deep architectural spruce accent.
 */
export const COLORS = {
  // Brand — Forest Spruce & Petrol Teal (grounded, trustworthy, non-generic)
  brand: '#14532D',
  brandHover: '#166534',
  brandPressed: '#0F3F22',
  brandSoft: '#ECFDF3',
  brandBorder: '#BBF7D0',

  teal: '#0F766E',
  tealSoft: '#F0FDFA',
  tealBorder: '#99F6E4',

  // Obsidian Pine Sidebar Rail
  rail: '#111514',
  railSurface: '#1A201E',
  railHover: '#222A27',
  railBorder: '#2A3330',
  railText: '#E8ECEA',
  railMuted: '#8B9691',

  // Warm Architectural Neutrals
  canvas: '#F5F4F0',
  surface: '#FFFFFF',
  surfaceSubtle: '#FAF9F6',
  surfaceMuted: '#EFECE6',
  border: '#E5E3DC',
  borderStrong: '#D2CFC6',

  // Ink Typography
  ink: '#141615',
  inkSecondary: '#4B524E',
  inkMuted: '#78807B',

  // Executive Desaturated Status Signals
  success: '#15803D',
  successBg: '#ECFDF3',
  successBorder: '#BBF7D0',

  warning: '#B45309',
  warningBg: '#FEF3C7',
  warningBorder: '#FDE68A',

  danger: '#B91C1C',
  dangerBg: '#FEF2F2',
  dangerBorder: '#FECACA',

  info: '#1D4ED8',
  infoBg: '#EFF6FF',
  infoBorder: '#BFDBFE',

  neutral: '#475569',
  neutralBg: '#F1F5F9',
  neutralBorder: '#CBD5E1',
} as const;

export const FONTS = {
  sans: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
  mono: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
} as const;

export const SPACING = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  base: '16px',
  lg: '20px',
  xl: '24px',
  '2xl': '32px',
} as const;

export const RADII = {
  sm: '6px',
  md: '8px',
  lg: '10px',
  xl: '14px',
  full: '9999px',
} as const;

export const LAYOUT = {
  sidebarWidth: '248px',
  topbarHeight: '60px',
} as const;
