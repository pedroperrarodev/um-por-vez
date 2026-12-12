import { Platform, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

type Props = Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> };

// Android espera ripple, iOS espera opacidade. O overflow só no Android pra o ripple respeitar o raio
// sem cortar sombra no iOS.
export function Tap({ style, ...rest }: Props) {
  return (
    <Pressable
      android_ripple={{ color: 'rgba(24,24,27,0.10)', foreground: true }}
      style={({ pressed }) => [
        Platform.OS === 'android' && { overflow: 'hidden' },
        style,
        Platform.OS !== 'android' && pressed && { opacity: 0.6 },
      ]}
      {...rest}
    />
  );
}
