import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { Platform, StyleSheet, View, type ViewProps } from 'react-native';

const liquid = isLiquidGlassAvailable();

// `solid`: pra modais — o texto da tela atrás não pode vazar pelo card.
type Props = ViewProps & { strong?: boolean; solid?: boolean };

// Liquid Glass só existe no iOS 26+. Fora dele cai num branco translúcido com borda clara.
// WARN: sem `elevation` no fallback — com fundo translúcido o Android desenha a sombra retangular.
export function Glass({ style, strong, solid, ...rest }: Props) {
  if (liquid) {
    return (
      <GlassView
        glassEffectStyle="regular"
        colorScheme="light"
        tintColor={solid ? 'rgba(250,250,249,0.88)' : undefined}
        style={style}
        {...rest}
      />
    );
  }
  return <View style={[styles.fallback, strong && styles.strong, solid && styles.solid, style]} {...rest} />;
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: 'rgba(255,255,255,0.62)',
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: 'rgba(255,255,255,0.9)',
    ...Platform.select({
      ios: { shadowColor: '#18181B', shadowOpacity: 0.07, shadowRadius: 10, shadowOffset: { width: 0, height: 6 } },
    }),
  },
  strong: { backgroundColor: 'rgba(255,255,255,0.82)' },
  // Fundo opaco libera a `elevation` no Android sem a sombra retangular.
  solid: { backgroundColor: '#FAFAF9', ...Platform.select({ android: { elevation: 12 } }) },
});
