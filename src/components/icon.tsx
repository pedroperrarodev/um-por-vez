import { SymbolView } from 'expo-symbols';

import { colors } from '@/theme';

// [SF Symbol (iOS), Material Symbol (Android/web)]
const ICONS = {
  home: ['house', 'home'],
  tasks: ['checklist', 'checklist'],
  repeat: ['arrow.2.squarepath', 'repeat'],
  person: ['person', 'person'],
  plus: ['plus', 'add'],
  minus: ['minus', 'remove'],
  play: ['play.fill', 'play_arrow'],
  check: ['checkmark', 'check'],
  close: ['xmark', 'close'],
  calendar: ['calendar', 'calendar_today'],
  book: ['book', 'menu_book'],
  work: ['briefcase', 'work'],
  personal: ['heart', 'favorite'],
  sun: ['sun.max', 'light_mode'],
  moon: ['moon', 'dark_mode'],
  clock: ['clock', 'schedule'],
  skip: ['forward.end', 'skip_next'],
  house: ['sparkles', 'cottage'],
  bell: ['bell', 'notifications'],
  note: ['note.text', 'sticky_note_2'],
  hourglass: ['hourglass', 'hourglass_empty'],
  chevron: ['chevron.right', 'chevron_right'],
  trash: ['trash', 'delete'],
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 20, color = colors.ink }: { name: IconName; size?: number; color?: string }) {
  const [ios, android] = ICONS[name];
  return <SymbolView name={{ ios, android, web: android }} size={size} tintColor={color} />;
}
