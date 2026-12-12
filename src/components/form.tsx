import { router } from 'expo-router';
import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Keyboard, Platform, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance, type TextInputProps } from 'react-native';
import { initialWindowMetrics, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { Tap } from '@/components/tap';
import { Text } from '@/components/text';
import { colors, fonts } from '@/theme';

// Peças compartilhadas pelos formulários em sheet (nova tarefa / nova rotina).

export const SHEET_DETENT = 0.9;
const FOOTER_SPACE = 120;

// Altura do teclado aberto. Usado no lugar do KeyboardAvoidingView: dentro do formSheet o KAV
// mede a própria posição relativa à sheet (não à tela) e erra o deslocamento. Como a sheet
// encosta no fundo da tela, subir o rodapé exatamente a altura do teclado é o correto.
export function useKeyboardHeight() {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    // iOS tem eventos "will" (anima junto); Android só "did".
    const show = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hide = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const subs = [
      Keyboard.addListener(show, (e) => setHeight(e.endCoordinates.height)),
      Keyboard.addListener(hide, () => setHeight(0)),
    ];
    return () => subs.forEach((s) => s.remove());
  }, []);
  return height;
}

// Conteúdo rolável da sheet. Arrastar fecha o teclado (comportamento nativo) e, com ele aberto,
// sobra espaço no fim pra alcançar os últimos campos — antes o "Horário" voltava pra trás do botão.
const RevealContext = createContext<() => void>(() => {});

export function SheetScroll({ children }: { children: ReactNode }) {
  const ref = useRef<ScrollViewInstance>(null);
  const keyboard = useKeyboardHeight();
  // Campo de texto no fim do formulário ganhou foco: rola até ele depois que o teclado sobe.
  const reveal = useCallback(() => {
    setTimeout(() => ref.current?.scrollToEnd({ animated: true }), 300);
  }, []);

  return (
    <RevealContext value={reveal}>
    <ScrollView
      ref={ref}
      keyboardShouldPersistTaps="handled"
      // NOTE: no formSheet do iOS o arrasto vertical é disputado com a própria sheet, então o
      // dismiss por arrasto nem sempre dispara; por isso os controles também fecham o teclado.
      keyboardDismissMode="on-drag"
      onScrollBeginDrag={Keyboard.dismiss}
      // Folga do tamanho do rodapé: no iOS 26 a sheet flutuante tem área de layout maior que a
      // visível e o último campo ficava sob o botão.
      contentContainerStyle={[form.content, { paddingBottom: FOOTER_SPACE + (keyboard > 100 ? keyboard : 0) }]}
      showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
    </RevealContext>
  );
}

// TextInput de dentro da sheet que se mantém visível acima do teclado ao receber foco.
export function SheetInput({ onFocus, ...props }: TextInputProps) {
  const reveal = use(RevealContext);
  return (
    <TextInput
      {...props}
      onFocus={(e) => {
        reveal();
        onFocus?.(e);
      }}
    />
  );
}

// Rodapé fixo da sheet (botão principal), sempre acima do teclado e da área segura.
export function SheetFooter({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();
  // WARN: no formSheet do Android o inset inferior chega 0 e a sheet ainda passa da borda da tela
  // mais ou menos a altura da status bar (o detent é calculado sobre a janela inteira). Somamos os
  // insets da janela pra o botão não ficar sob a barra de gestos.
  const win = initialWindowMetrics?.insets;
  const overflow = Platform.OS === 'android' ? (win?.top ?? 0) : 0;
  const safe = Math.max(Platform.OS === 'android' ? (win?.bottom ?? 0) : insets.bottom, 16);
  // Teclado físico no Android dispara o evento só com a barra acessória (altura pequena): conta como fechado.
  const base = keyboard > 100 ? keyboard : safe;
  return <View style={[form.footer, { paddingBottom: base + overflow + 8 }]}>{children}</View>;
}

// Campo opcional: a linha inteira é o botão. Abre o ajuste (inline via `children` ou um modal,
// a cargo de quem usa). À direita: o valor em pílula quando definido, senão uma seta.
export function OptionRow({
  icon,
  title,
  value,
  expanded,
  onPress,
  children,
}: {
  icon: IconName;
  title: string;
  value?: string;
  expanded?: boolean;
  onPress: () => void;
  children?: ReactNode;
}) {
  return (
    <View style={[form.card, form.option]}>
      <Tap
        accessibilityRole="button"
        accessibilityLabel={value ? `${title}: ${value}` : title}
        accessibilityState={{ expanded: !!expanded }}
        onPress={() => {
          Keyboard.dismiss();
          onPress();
        }}
        style={form.optionRow}>
        <Icon name={icon} size={18} />
        <Text weight="bold" size={14} style={form.flex}>
          {title}
        </Text>
        {value ? (
          <View style={form.valuePill}>
            <Text weight="semibold" size={13} numberOfLines={1}>
              {value}
            </Text>
          </View>
        ) : (
          <View style={expanded && form.chevronOpen}>
            <Icon name="chevron" size={14} color={colors.ink3} />
          </View>
        )}
      </Tap>
      {expanded ? <View style={form.optionBody}>{children}</View> : null}
    </View>
  );
}

export function SheetHeader({ title, labelId }: { title: string; labelId: string }) {
  return (
    <View style={form.header}>
      <Text weight="extrabold" size={20} nativeID={labelId}>
        {title}
      </Text>
      <Tap accessibilityRole="button" accessibilityLabel="Fechar" onPress={() => router.back()} style={form.close}>
        <Icon name="close" size={16} />
      </Tap>
    </View>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={form.field} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text weight="bold" size={13} color={colors.ink2}>
        {label}
      </Text>
      <View style={form.chips}>{children}</View>
    </View>
  );
}

export function StepButton({
  icon,
  label,
  onPress,
  disabled,
}: {
  icon: 'plus' | 'minus';
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Tap
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={6}
      onPress={onPress}
      style={[form.stepButton, disabled && form.stepDisabled]}>
      <Icon name={icon} size={14} />
    </Tap>
  );
}

export const form = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 28, paddingBottom: 24 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  close: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    marginTop: 12,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(24,24,27,0.14)',
    backgroundColor: colors.card,
    paddingHorizontal: 14,
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.ink,
  },
  card: {
    marginTop: 8,
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    paddingLeft: 14,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 2, padding: 3, borderRadius: 17, backgroundColor: colors.chip },
  stepButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDisabled: { opacity: 0.4 },
  field: { marginTop: 18, gap: 8 },
  // Sem padding no card: quem tem é a linha tocável, assim o toque pega o card inteiro.
  option: { flexDirection: 'column', alignItems: 'stretch', paddingLeft: 0, paddingRight: 0, overflow: 'hidden' },
  optionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, paddingHorizontal: 14 },
  optionBody: { paddingHorizontal: 14, paddingBottom: 14 },
  chevronOpen: { transform: [{ rotate: '90deg' }] },
  valuePill: { maxWidth: 130, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: colors.chip },
  textArea: { height: 88, paddingTop: 12, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  footer: { paddingHorizontal: 20, paddingTop: 8, backgroundColor: colors.sheet },
  cta: { height: 48, borderRadius: 24 },
});
