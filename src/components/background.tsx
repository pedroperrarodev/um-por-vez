import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/text';
import { colors } from '@/theme';

type Props = {
  // Texto gigante e apagado que dá contexto à tela (dia do mês, dia da semana).
  watermark?: string;
  // Detalhe extra por tela: anéis no foco, colunas da semana nas rotinas.
  detail?: 'rings' | 'week';
};

const WEEK = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const RINGS = [240, 350, 470, 600];

export function Background({ watermark, detail }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[StyleSheet.absoluteFill, styles.glow]} />
      <View style={[StyleSheet.absoluteFill, styles.dots]} />
      {/* NOTE: RN não tem mask-image; o fade dos pontos é um gradiente da cor de fundo por cima. */}
      <View style={[StyleSheet.absoluteFill, detail === 'rings' ? styles.fadeRadial : styles.fade]} />

      {watermark ? (
        <Text weight="extrabold" size={180} color={colors.accent} style={styles.watermark}>
          {watermark}
        </Text>
      ) : null}

      {detail === 'rings'
        ? RINGS.map((size, i) => (
            <View
              key={size}
              style={[
                styles.ring,
                {
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                  left: (width - size) / 2,
                  top: height * 0.45 - size / 2,
                  opacity: 0.16 - i * 0.035,
                },
              ]}
            />
          ))
        : null}

      {detail === 'week' ? (
        <View style={styles.week}>
          {WEEK.map((d, i) => (
            <View key={i} style={[styles.weekCol, { paddingTop: insets.top }, i === WEEK.length - 1 && styles.weekLast]}>
              <Text weight="bold" size={11} color="rgba(24,24,27,0.22)">
                {d}
              </Text>
            </View>
          ))}
          <View style={[StyleSheet.absoluteFill, styles.weekFade]} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  glow: {
    backgroundColor: colors.base,
    backgroundImage: 'radial-gradient(120% 55% at 90% -5%, rgba(39,39,42,0.10) 0%, transparent 70%)',
  },
  dots: {
    backgroundImage: 'radial-gradient(circle, rgba(24,24,27,0.10) 1px, transparent 1.5px)',
    backgroundSize: '16px 16px',
    backgroundRepeat: 'repeat',
  },
  fade: {
    backgroundImage: 'linear-gradient(180deg, rgba(244,244,243,0) 0%, rgba(244,244,243,1) 60%)',
  },
  fadeRadial: {
    backgroundImage: 'radial-gradient(circle at 50% 45%, rgba(244,244,243,1) 0%, rgba(244,244,243,0) 65%)',
  },
  watermark: {
    position: 'absolute',
    right: -18,
    top: 16,
    lineHeight: 190,
    letterSpacing: -12,
    opacity: 0.08,
  },
  ring: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
  week: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 20,
    right: 20,
    flexDirection: 'row',
  },
  weekCol: {
    flex: 1,
    borderLeftWidth: 1,
    borderColor: 'rgba(24,24,27,0.07)',
    paddingLeft: 6,
  },
  weekLast: { borderRightWidth: 1 },
  weekFade: {
    backgroundImage: 'linear-gradient(180deg, rgba(244,244,243,0) 0%, rgba(244,244,243,1) 75%)',
  },
});
