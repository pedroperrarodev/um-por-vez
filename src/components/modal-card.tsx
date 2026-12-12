import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';

import Animated from 'react-native-reanimated';

import { Glass } from '@/components/glass';
import { Tap } from '@/components/tap';
import { Text } from '@/components/text';
import { modalEnter } from '@/components/ui';
import { colors } from '@/theme';

// Moldura dos modais de edição (horário, notas): fundo escurecido que fecha ao tocar, card de
// vidro com título. O conteúdo só monta aberto, então cada abertura começa do valor atual.
export function ModalCard({
  visible,
  title,
  onCancel,
  children,
}: {
  visible: boolean;
  title: string;
  onCancel: () => void;
  children: ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onCancel}>
      {/* Aqui o modal ocupa a tela toda, então o KAV mede certo (diferente do formSheet). */}
      <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} accessibilityLabel={`Fechar ${title.toLowerCase()}`} />
        {visible ? (
          <Animated.View entering={modalEnter}>
            <Glass solid style={styles.card}>
              <Text weight="extrabold" size={17} style={styles.title}>
                {title}
              </Text>
              {children}
            </Glass>
          </Animated.View>
        ) : null}
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function ModalActions({
  onCancel,
  onConfirm,
  confirmLabel,
  onClear,
  clearLabel,
}: {
  onCancel: () => void;
  onConfirm: () => void;
  confirmLabel: string;
  onClear?: () => void;
  clearLabel?: string;
}) {
  return (
    <>
      <View style={styles.actions}>
        <Tap accessibilityRole="button" onPress={onCancel} style={[styles.button, styles.cancel]}>
          <Text weight="bold" size={15}>
            Cancelar
          </Text>
        </Tap>
        <Tap accessibilityRole="button" onPress={onConfirm} style={[styles.button, styles.confirm]}>
          <Text weight="bold" size={15} color={colors.onAccent}>
            {confirmLabel}
          </Text>
        </Tap>
      </View>
      {onClear ? (
        <Tap accessibilityRole="button" onPress={onClear} hitSlop={8} style={styles.clear}>
          <Text weight="semibold" size={14} color={colors.ink2}>
            {clearLabel}
          </Text>
        </Tap>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(24,24,27,0.4)' },
  card: { width: 320, borderRadius: 28, padding: 16, gap: 12 },
  title: { textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 8 },
  button: { flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  cancel: { backgroundColor: colors.chip },
  confirm: { backgroundColor: colors.accent },
  clear: { alignSelf: 'center', paddingVertical: 4, paddingHorizontal: 12, borderRadius: 12 },
});
