// Tokens do layout "preto e branco" definido no Claude Design.
export const colors = {
  base: '#F4F4F3',
  sheet: '#FAFAF9',
  card: '#FFFFFF',
  ink: '#18181B',
  ink2: '#52525B',
  ink3: '#71717A',
  accent: '#27272A',
  onAccent: '#FFFFFF',
  accentSoft: 'rgba(39,39,42,0.08)',
  chip: 'rgba(24,24,27,0.06)',
  line: 'rgba(24,24,27,0.08)',
  ring: 'rgba(24,24,27,0.28)',
  switchOff: 'rgba(24,24,27,0.16)',
  dim: 'rgba(24,24,27,0.10)',
} as const;

// NOTE: no Android `fontWeight` com fonte custom é ignorado, por isso cada peso é uma família.
export const fonts = {
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const TAB_BAR_HEIGHT = 58;
