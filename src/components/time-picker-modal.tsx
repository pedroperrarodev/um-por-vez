import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { Glass } from '@/components/glass';
import { Tap } from '@/components/tap';
import { Text } from '@/components/text';
import { TimeWheel } from '@/components/time-wheel';
import { colors } from '@/theme';

type Props = {
  visible: boolean;
  value: number;
  onCancel: () => void;
  onConfirm: (minutes: number) => void;
};

// Seletor de horário em modal: a roda só aparece quando o usuário pede, e nada muda até "Definir".
export function TimePickerModal({ visible, value, onCancel, onConfirm }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onCancel}>
      {/* Remonta a cada abertura pra o rascunho começar do valor atual. */}
      {visible ? <Content value={value} onCancel={onCancel} onConfirm={onConfirm} /> : null}
    </Modal>
  );
}

function Content({ value, onCancel, onConfirm }: Omit<Props, 'visible'>) {
  const [draft, setDraft] = useState(value);

  return (
    <View style={styles.root}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} accessibilityLabel="Fechar seletor de horário" />
      <Glass strong style={styles.card}>
        <Text weight="extrabold" size={17} style={styles.title}>
          Horário
        </Text>
        <TimeWheel value={draft} onChange={setDraft} />
        <View style={styles.actions}>
          <Tap accessibilityRole="button" onPress={onCancel} style={[styles.button, styles.cancel]}>
            <Text weight="bold" size={15}>
              Cancelar
            </Text>
          </Tap>
          <Tap accessibilityRole="button" onPress={() => onConfirm(draft)} style={[styles.button, styles.confirm]}>
            <Text weight="bold" size={15} color={colors.onAccent}>
              Definir
            </Text>
          </Tap>
        </View>
      </Glass>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(24,24,27,0.28)' },
  card: { width: 320, borderRadius: 28, padding: 16, gap: 12 },
  title: { textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 8 },
  button: { flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  cancel: { backgroundColor: colors.chip },
  confirm: { backgroundColor: colors.accent },
});
