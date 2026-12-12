import { Link } from 'expo-router';
import { type MaterialTopTabBarProps, TopTabs } from 'expo-router/js-top-tabs';
import { useState } from 'react';
import { Animated, type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from '@/components/glass';
import { Icon, type IconName } from '@/components/icon';
import { Tap } from '@/components/tap';
import { Text } from '@/components/text';
import { colors, TAB_BAR_HEIGHT } from '@/theme';

const TABS: Record<string, { icon: IconName; label: string }> = {
  index: { icon: 'home', label: 'Hoje' },
  tarefas: { icon: 'tasks', label: 'Tarefas' },
  rotinas: { icon: 'repeat', label: 'Rotinas' },
  eu: { icon: 'person', label: 'Eu' },
};

// Abas em pager (mesmo esquema do crmillion-mobile): arrastar pro lado troca de tela e a bolha
// da aba ativa acompanha o dedo.
export default function TabsLayout() {
  return (
    <TopTabs
      tabBarPosition="bottom"
      tabBar={(props: FloatingTabBarProps) => <FloatingTabBar {...props} />}
      screenOptions={{
        sceneStyle: { backgroundColor: colors.base },
        swipeEnabled: true,
        animationEnabled: true,
        // WARN: com `lazy` o expo-router 58 troca a rota nunca visitada no meio do swipe — o pager
        // do iOS trava entre duas abas e o Android mostra página em branco. As telas são leves.
        lazy: false,
      }}>
      <TopTabs.Screen name="index" />
      <TopTabs.Screen name="tarefas" />
      <TopTabs.Screen name="rotinas" />
      <TopTabs.Screen name="eu" />
    </TopTabs>
  );
}

// expo-router 58: a barra recebe `emitter` + `navigateToTab` no lugar do `navigation`.
type FloatingTabBarProps = Pick<MaterialTopTabBarProps, 'state' | 'emitter' | 'navigateToTab' | 'position'>;

function FloatingTabBar({ state, emitter, navigateToTab, position }: FloatingTabBarProps) {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom - 6, 16);
  // Posição medida de cada aba em vez de calculada: derivar de padding + flex quebraria calado
  // se o estilo da barra mudar.
  const [slots, setSlots] = useState<{ x: number; width: number }[]>([]);
  const measured = slots.filter(Boolean).length === state.routes.length;

  const measure = (index: number) => (e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    setSlots((prev) => {
      if (prev[index]?.x === x && prev[index]?.width === width) return prev;
      const next = [...prev];
      next[index] = { x, width };
      return next;
    });
  };

  // `position` é fracionário durante o arraste. A bolha anda junto e estica no meio do caminho
  // entre duas abas — é isso que dá o efeito de gota escorrendo.
  const indices = state.routes.map((_, i) => i);
  const translateX = measured
    ? position.interpolate({ inputRange: indices, outputRange: slots.map((s) => s.x), extrapolate: 'clamp' })
    : 0;
  const stretchInput = indices.flatMap((i) => (i < indices.length - 1 ? [i, i + 0.5] : [i]));
  const scaleX = measured
    ? position.interpolate({
        inputRange: stretchInput,
        outputRange: stretchInput.map((v) => (Number.isInteger(v) ? 1 : 1.35)),
        extrapolate: 'clamp',
      })
    : 1;
  const scaleY = measured
    ? position.interpolate({
        inputRange: stretchInput,
        outputRange: stretchInput.map((v) => (Number.isInteger(v) ? 1 : 0.86)),
        extrapolate: 'clamp',
      })
    : 1;

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom }]}>
      <Glass strong style={styles.bar}>
        {measured ? (
          <Animated.View
            pointerEvents="none"
            style={[styles.drop, { width: slots[0].width, transform: [{ translateX }, { scaleX }, { scaleY }] }]}
          />
        ) : null}
        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const focused = state.index === index;
          const color = focused ? colors.ink : colors.ink2;
          return (
            <Tap
              key={route.key}
              onLayout={measure(index)}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={tab.label}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) navigateToTab(route.key);
              }}
              style={styles.tab}>
              <Icon name={tab.icon} size={20} color={color} />
              <Text weight={focused ? 'extrabold' : 'semibold'} size={10} color={color}>
                {tab.label}
              </Text>
            </Tap>
          );
        })}
      </Glass>
      <Link href="/nova-tarefa" asChild>
        <Tap accessibilityRole="button" accessibilityLabel="Nova tarefa" style={styles.fab}>
          <Icon name="plus" size={24} color={colors.onAccent} />
        </Tap>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', alignItems: 'center', gap: 12 },
  bar: {
    flex: 1,
    height: TAB_BAR_HEIGHT,
    borderRadius: TAB_BAR_HEIGHT / 2,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
  },
  // `left: 0` + translateX: animar `left` refaria layout a cada frame.
  drop: {
    position: 'absolute',
    left: 0,
    top: 4,
    bottom: 4,
    borderRadius: (TAB_BAR_HEIGHT - 8) / 2,
    backgroundColor: 'rgba(24,24,27,0.09)',
  },
  tab: {
    flex: 1,
    height: '100%',
    borderRadius: (TAB_BAR_HEIGHT - 8) / 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  fab: {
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
