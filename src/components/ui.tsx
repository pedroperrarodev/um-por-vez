import type { ReactNode } from 'react';
import { Keyboard, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, LinearTransition, withSpring, withTiming, type EntryExitAnimationFunction } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Background } from '@/components/background';
import { Glass } from '@/components/glass';
import { Icon, type IconName } from '@/components/icon';
import { Tap } from '@/components/tap';
import { Text } from '@/components/text';
import { AREA_LABEL, RECURRENCE_LABEL, type Area, type Task } from '@/store';
import { colors, TAB_BAR_HEIGHT } from '@/theme';

export const AREA_ICON: Record<Area, IconName> = { estudo: 'book', trabalho: 'work', pessoal: 'personal' };

// Itens de lista que trocam de posição deslizam até o lugar novo (mesmo efeito da lista de
// conversas do crmillion). WARN: sem opacidade na entrada/saída — o Liquid Glass do iOS 26 não
// desenha sob ancestral com alpha < 1 e não se recupera quando volta a 1.
// Mola bem amortecida: assenta sem quicar, mas não tem o "freio seco" da curva linear.
const SPRING = { damping: 22, stiffness: 240, mass: 0.9 };
export const listLayout = LinearTransition.springify().damping(SPRING.damping).stiffness(SPRING.stiffness).mass(SPRING.mass);

const enter: EntryExitAnimationFunction = () => {
  'worklet';
  return {
    initialValues: { transform: [{ translateY: -14 }, { scale: 0.94 }] },
    animations: {
      transform: [{ translateY: withSpring(0, SPRING) }, { scale: withSpring(1, SPRING) }],
    },
  };
};

// Saída rápida e acelerando: o item "afunda" e libera espaço pros vizinhos subirem.
const exit: EntryExitAnimationFunction = () => {
  'worklet';
  const out = { duration: 160, easing: Easing.in(Easing.cubic) };
  return {
    initialValues: { transform: [{ scale: 1 }, { translateY: 0 }] },
    animations: { transform: [{ scale: withTiming(0.86, out) }, { translateY: withTiming(6, out) }] },
  };
};

// Check "estala" ao marcar.
const pop: EntryExitAnimationFunction = () => {
  'worklet';
  return {
    initialValues: { transform: [{ scale: 0.4 }] },
    animations: { transform: [{ scale: withSpring(1, { damping: 12, stiffness: 320 }) }] },
  };
};

// Card de modal sobe de leve e cresce até o lugar (só transform, por causa do Liquid Glass).
export const modalEnter: EntryExitAnimationFunction = () => {
  'worklet';
  return {
    initialValues: { transform: [{ translateY: 24 }, { scale: 0.92 }] },
    animations: { transform: [{ translateY: withSpring(0, SPRING) }, { scale: withSpring(1, SPRING) }] },
  };
};

export function AnimatedItem({ children }: { children: ReactNode }) {
  return (
    <Animated.View layout={listLayout} entering={enter} exiting={exit}>
      {children}
    </Animated.View>
  );
}

export function TabScreen({
  children,
  watermark,
  detail,
}: {
  children: ReactNode;
  watermark?: string;
  detail?: 'rings' | 'week';
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.flex}>
      <Background watermark={watermark} detail={detail} />
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          // Espaço pra tab bar flutuante não cobrir o último item.
          paddingBottom: TAB_BAR_HEIGHT + Math.max(insets.bottom, 16) + 28,
        }}
        showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    </View>
  );
}

export function SectionHeader({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View style={styles.sectionHeader}>
      <Text weight="extrabold" size={12} color={colors.ink2} style={styles.caps}>
        {title.toUpperCase()}
      </Text>
      {right}
    </View>
  );
}

// Sem `onPress` = só leitura (ex.: histórico de dias passados).
export function Checkbox({ checked, label, onPress }: { checked: boolean; label: string; onPress?: () => void }) {
  return (
    <Tap
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled: !onPress }}
      accessibilityLabel={label}
      hitSlop={4}
      style={styles.checkHit}>
      {checked ? (
        <Animated.View entering={pop} style={[styles.check, styles.checkOn]}>
          <Icon name="check" size={12} color={colors.onAccent} />
        </Animated.View>
      ) : (
        <View style={styles.check} />
      )}
    </Tap>
  );
}

export function taskMeta(t: Task) {
  const parts: string[] = [AREA_LABEL[t.area]];
  if (t.completed) parts.push('feita');
  else if (t.total) parts.push(`${t.done} de ${t.total} atividades`);
  if (!t.completed && t.estimate) parts.push(`~${t.estimate} min`);
  if (t.source === 'google') parts.push('Google Agenda');
  if (t.recurrence !== 'nao') parts.push(RECURRENCE_LABEL[t.recurrence].toLowerCase());
  return parts.join(' · ');
}

export function TaskRow({
  task,
  onToggle,
  onPress,
  onLongPress,
  highlight,
}: {
  task: Task;
  onToggle?: () => void;
  onPress?: () => void;
  // Segurar o dedo: ações rápidas (concluir/excluir).
  onLongPress?: () => void;
  highlight?: boolean;
}) {
  const muted = task.completed;
  const content = (
    <>
      <Checkbox checked={task.completed} label={`${task.completed ? 'Desmarcar' : 'Concluir'}: ${task.title}`} onPress={onToggle} />
      <View style={styles.rowText}>
        <Text
          weight={highlight ? 'extrabold' : 'bold'}
          size={14}
          color={muted ? colors.ink3 : colors.ink}
          style={muted && styles.strike}>
          {task.title}
        </Text>
        <Text size={12} color={muted ? colors.ink3 : colors.ink2}>
          {taskMeta(task)}
        </Text>
      </View>
      {highlight ? (
        <View style={styles.badge}>
          <Text weight="extrabold" size={11} color={colors.accent}>
            AGORA
          </Text>
        </View>
      ) : task.time ? (
        <View style={[styles.time, muted && styles.timeMuted]}>
          <Text weight="bold" size={12} color={muted ? colors.ink3 : colors.ink}>
            {task.time}
          </Text>
        </View>
      ) : null}
    </>
  );

  if (highlight) {
    return (
      <Tap
        onPress={onPress}
        onLongPress={onLongPress}
        delayLongPress={350}
        accessibilityRole="button"
        accessibilityLabel={`Focar em ${task.title}`}
        accessibilityHint={onLongPress ? 'Segure para mais ações' : undefined}
        style={[styles.row, styles.rowHighlight]}>
        {content}
      </Tap>
    );
  }
  return (
    <Glass style={[styles.row, muted && styles.rowMuted]}>
      <Tap
        onPress={onPress}
        onLongPress={onLongPress}
        delayLongPress={350}
        disabled={!onPress && !onLongPress}
        accessibilityRole="button"
        accessibilityHint={onLongPress ? 'Segure para mais ações' : undefined}
        style={styles.rowTap}>
        {content}
      </Tap>
    </Glass>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Tap
      onPress={() => {
        // Escolher uma opção já tira o teclado da frente do resto do formulário.
        Keyboard.dismiss();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, selected && styles.chipOn]}>
      <Text weight={selected ? 'bold' : 'semibold'} size={13} color={selected ? colors.onAccent : colors.ink}>
        {label}
      </Text>
    </Tap>
  );
}

export function Toggle({ value, label, onChange }: { value: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <Tap
      onPress={() => {
        Keyboard.dismiss();
        onChange(!value);
      }}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      hitSlop={10}
      style={[styles.switch, value && styles.switchOn]}>
      <View style={styles.knob} />
    </Tap>
  );
}

export function PrimaryButton({
  label,
  icon,
  onPress,
  disabled,
  style,
}: {
  label: string;
  icon?: 'play' | 'check';
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Tap
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={[styles.primary, disabled && styles.disabled, style]}>
      {icon ? <Icon name={icon} size={16} color={colors.onAccent} /> : null}
      <Text weight="bold" size={15} color={colors.onAccent}>
        {label}
      </Text>
    </Tap>
  );
}

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  caps: { letterSpacing: 1 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18, marginBottom: 8 },
  checkHit: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  check: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.75, borderColor: colors.ring, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  row: { borderRadius: 18, minHeight: 56, marginBottom: 6 },
  rowTap: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 56, paddingLeft: 4, paddingRight: 12, borderRadius: 18 },
  rowMuted: { opacity: 0.75 },
  rowHighlight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingLeft: 4,
    paddingRight: 12,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
  rowText: { flex: 1, gap: 1 },
  strike: { textDecorationLine: 'line-through' },
  badge: { backgroundColor: colors.accentSoft, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 9 },
  time: { backgroundColor: 'rgba(255,255,255,0.75)', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 9 },
  timeMuted: { backgroundColor: 'transparent' },
  chip: { height: 34, paddingHorizontal: 14, borderRadius: 17, backgroundColor: colors.chip, justifyContent: 'center' },
  chipOn: { backgroundColor: colors.accent },
  switch: { width: 40, height: 24, borderRadius: 12, padding: 3, backgroundColor: colors.switchOff, alignItems: 'flex-start' },
  switchOn: { backgroundColor: colors.accent, alignItems: 'flex-end' },
  knob: { width: 18, height: 18, borderRadius: 9, backgroundColor: colors.card },
  primary: {
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
  },
  disabled: { opacity: 0.4 },
});
