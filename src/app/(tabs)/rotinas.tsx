import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Glass } from '@/components/glass';
import { Icon } from '@/components/icon';
import { Tap } from '@/components/tap';
import { Text } from '@/components/text';
import { AnimatedItem, listLayout, TabScreen, Toggle } from '@/components/ui';
import { SCHEDULE_LABEL, useStore, type Routine } from '@/store';
import { colors } from '@/theme';

export default function RotinasScreen() {
  const { state, dispatch } = useStore();
  const [open, setOpen] = useState<string | undefined>(state.routines[0]?.id);

  return (
    <TabScreen detail="week">
      <Text weight="extrabold" size={26} style={styles.title}>
        Rotinas
      </Text>
      <Text size={14} color={colors.ink2} style={styles.subtitle}>
        Monte o dia uma vez. O app coloca as tarefas na sua lista sozinho.
      </Text>

      <View style={styles.list}>
        {state.routines.map((r) => (
          <AnimatedItem key={r.id}>
            <RoutineCard
              routine={r}
              expanded={open === r.id}
              onPress={() => setOpen((cur) => (cur === r.id ? undefined : r.id))}
              onToggle={() => dispatch({ type: 'toggle-routine', id: r.id })}
            />
          </AnimatedItem>
        ))}

        <Animated.View layout={listLayout}>
        <Link href="/nova-rotina" asChild>
          <Tap accessibilityRole="button" style={styles.add}>
            <Icon name="plus" size={16} color={colors.ink2} />
            <Text weight="bold" size={14} color={colors.ink2}>
              Nova rotina
            </Text>
          </Tap>
        </Link>
        </Animated.View>
      </View>
    </TabScreen>
  );
}

function RoutineCard({
  routine: r,
  expanded,
  onPress,
  onToggle,
}: {
  routine: Routine;
  expanded: boolean;
  onPress: () => void;
  onToggle: () => void;
}) {
  const meta = r.active
    ? `${SCHEDULE_LABEL[r.schedule]}${r.days ? ` · ${r.days}` : ''} · ${r.items.length} tarefas`
    : `${SCHEDULE_LABEL[r.schedule]} · pausada`;

  return (
    <Glass strong={expanded} style={[styles.card, !r.active && styles.cardOff]}>
      <View style={styles.cardRow}>
        <Tap
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          accessibilityHint="Mostra as tarefas da rotina"
          onPress={onPress}
          style={styles.cardTap}>
          <View style={[styles.iconTile, !r.active && styles.iconTileOff]}>
            <Icon name={r.icon} size={20} color={r.active ? colors.accent : colors.ink2} />
          </View>
          <View style={styles.cardText}>
            <Text weight="extrabold" size={15}>
              {r.name}
            </Text>
            <Text size={12} color={colors.ink2}>
              {meta}
            </Text>
          </View>
        </Tap>
        <Toggle value={r.active} label={`${r.active ? 'Pausar' : 'Ativar'} rotina ${r.name}`} onChange={onToggle} />
      </View>
      {expanded ? (
        <View style={styles.items}>
          {r.items.map((item, i) => (
            <View key={`${item}-${i}`} style={styles.item}>
              <Text weight="semibold" size={12}>
                {item}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </Glass>
  );
}

const styles = StyleSheet.create({
  title: { letterSpacing: -0.5 },
  subtitle: { marginTop: 6 },
  list: { marginTop: 18, gap: 8 },
  card: { borderRadius: 22, padding: 14, gap: 12 },
  cardOff: { opacity: 0.8 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardTap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14 },
  iconTile: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  iconTileOff: { backgroundColor: colors.chip },
  cardText: { flex: 1, gap: 1 },
  items: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  item: { height: 28, paddingHorizontal: 10, borderRadius: 14, backgroundColor: colors.chip, justifyContent: 'center' },
  add: {
    marginTop: 2,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(24,24,27,0.22)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});
