import { useState } from 'react';
import { Animated, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { colors, fonts } from '@/theme';

type Props = { value: number; onChange: (minutes: number) => void };

// Android (e web): o Android não tem roda nativa no padrão da Apple (só relógio/teclado), então
// esta é uma recriação em JS — faixa de seleção no centro, itens esmaecendo e encolhendo pra fora.
const ITEM = 36;
const VISIBLE = 5;
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

export function TimeWheel({ value, onChange }: Props) {
  const hour = Math.floor(value / 60);
  const minute = value % 60;

  return (
    <View style={styles.wrap}>
      <View pointerEvents="none" style={styles.band} />
      <Column items={HOURS} selected={hour} label="Hora" onSelect={(h) => onChange(h * 60 + minute)} />
      <Column items={MINUTES} selected={minute} label="Minuto" onSelect={(m) => onChange(hour * 60 + m)} />
    </View>
  );
}

function Column({
  items,
  selected,
  label,
  onSelect,
}: {
  items: number[];
  selected: number;
  label: string;
  onSelect: (v: number) => void;
}) {
  const [y] = useState(() => new Animated.Value(selected * ITEM));

  const settle = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.max(0, Math.min(items.length - 1, Math.round(e.nativeEvent.contentOffset.y / ITEM)));
    if (items[index] !== selected) onSelect(items[index]);
  };

  return (
    <Animated.ScrollView
      style={styles.column}
      contentContainerStyle={styles.columnContent}
      contentOffset={{ x: 0, y: selected * ITEM }}
      snapToInterval={ITEM}
      decelerationRate="fast"
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
      accessibilityLabel={label}
      accessibilityValue={{ now: selected }}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y } } }], { useNativeDriver: true })}
      scrollEventThrottle={16}
      onMomentumScrollEnd={settle}
      onScrollEndDrag={(e) => {
        // Arraste lento sem inércia não dispara o momentum end.
        if (!e.nativeEvent.velocity?.y) settle(e);
      }}>
      {items.map((v, i) => {
        const input = [(i - 2) * ITEM, (i - 1) * ITEM, i * ITEM, (i + 1) * ITEM, (i + 2) * ITEM];
        return (
          <Animated.Text
            key={v}
            style={[
              styles.item,
              {
                opacity: y.interpolate({ inputRange: input, outputRange: [0.25, 0.5, 1, 0.5, 0.25], extrapolate: 'clamp' }),
                transform: [
                  { scale: y.interpolate({ inputRange: input, outputRange: [0.82, 0.9, 1, 0.9, 0.82], extrapolate: 'clamp' }) },
                ],
              },
            ]}>
            {String(v).padStart(2, '0')}
          </Animated.Text>
        );
      })}
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { height: ITEM * VISIBLE, flexDirection: 'row', justifyContent: 'center', gap: 8 },
  band: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: ITEM * 2,
    height: ITEM,
    borderRadius: 10,
    backgroundColor: colors.chip,
  },
  column: { width: 64 },
  // Folga de 2 itens em cima e embaixo pra o primeiro e o último poderem parar no centro.
  columnContent: { paddingVertical: ITEM * 2 },
  item: {
    height: ITEM,
    lineHeight: ITEM,
    textAlign: 'center',
    fontFamily: fonts.semibold,
    fontSize: 21,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
});
