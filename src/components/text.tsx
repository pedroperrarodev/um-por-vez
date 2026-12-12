import { Text as RNText, type TextProps } from 'react-native';

import { colors, fonts } from '@/theme';

type Props = TextProps & {
  weight?: keyof typeof fonts;
  size?: number;
  color?: string;
};

export function Text({ weight = 'medium', size = 15, color = colors.ink, style, ...rest }: Props) {
  return (
    <RNText
      style={[{ fontFamily: fonts[weight], fontSize: size, lineHeight: Math.round(size * 1.35), color }, style]}
      {...rest}
    />
  );
}
