import { Link } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from '@/components/glass';
import { Icon, type IconName } from '@/components/icon';
import { Tap } from '@/components/tap';
import { Text } from '@/components/text';
import { colors, TAB_BAR_HEIGHT } from '@/theme';

// Tab bar flutuante custom (pílula glass + botão "+") — a nativa não permite o FAB ao lado.
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom - 6, 16);

  return (
    <Tabs>
      <TabSlot />
      <TabList asChild>
        {/* NOTE: filho de `asChild` não aceita array de estilo — flatten obrigatório. */}
        <Glass strong style={StyleSheet.flatten([styles.bar, { bottom }])}>
          <TabTrigger name="index" href="/" asChild>
            <TabButton icon="home" label="Hoje" />
          </TabTrigger>
          <TabTrigger name="tarefas" href="/tarefas" asChild>
            <TabButton icon="tasks" label="Tarefas" />
          </TabTrigger>
          <TabTrigger name="rotinas" href="/rotinas" asChild>
            <TabButton icon="repeat" label="Rotinas" />
          </TabTrigger>
          <TabTrigger name="eu" href="/eu" asChild>
            <TabButton icon="person" label="Eu" />
          </TabTrigger>
        </Glass>
      </TabList>
      <Link href="/nova-tarefa" asChild>
        <Tap accessibilityRole="button" accessibilityLabel="Nova tarefa" style={StyleSheet.flatten([styles.fab, { bottom }])}>
          <Icon name="plus" size={24} color={colors.onAccent} />
        </Tap>
      </Link>
    </Tabs>
  );
}

type TabButtonProps = TabTriggerSlotProps & { icon: IconName; label: string };

function TabButton({ icon, label, isFocused, ref, ...rest }: TabButtonProps) {
  const color = isFocused ? colors.accent : colors.ink2;
  return (
    <Tap {...rest} accessibilityRole="tab" accessibilityState={{ selected: isFocused }} style={styles.tab}>
      <View style={styles.tabInner}>
        <Icon name={icon} size={20} color={color} />
        <Text weight={isFocused ? 'extrabold' : 'semibold'} size={10} color={color}>
          {label}
        </Text>
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 20,
    right: 90,
    height: TAB_BAR_HEIGHT,
    borderRadius: TAB_BAR_HEIGHT / 2,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  tab: { flex: 1, height: '100%', borderRadius: TAB_BAR_HEIGHT / 2 },
  tabInner: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  fab: {
    position: 'absolute',
    right: 20,
    width: TAB_BAR_HEIGHT,
    height: TAB_BAR_HEIGHT,
    borderRadius: TAB_BAR_HEIGHT / 2,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.ink,
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    // Fundo opaco, então elevation no Android é seguro aqui.
    elevation: 6,
  },
});
