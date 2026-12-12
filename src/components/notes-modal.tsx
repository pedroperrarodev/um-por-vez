import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { ModalActions, ModalCard } from '@/components/modal-card';
import { colors, fonts } from '@/theme';

type Props = {
  visible: boolean;
  value: string;
  onCancel: () => void;
  onConfirm: (notes: string) => void;
  // Presente só quando já existem notas: mostra "Apagar notas".
  onClear?: () => void;
};

// Notas em modal: o texto é rascunho até "Salvar".
export function NotesModal({ visible, value, onCancel, onConfirm, onClear }: Props) {
  return (
    <ModalCard visible={visible} title="Notas" onCancel={onCancel}>
      <Content value={value} onCancel={onCancel} onConfirm={onConfirm} onClear={onClear} />
    </ModalCard>
  );
}

function Content({ value, onCancel, onConfirm, onClear }: Omit<Props, 'visible'>) {
  const [draft, setDraft] = useState(value);
  return (
    <>
      <TextInput
        value={draft}
        onChangeText={setDraft}
        placeholder="Onde parou, links, o que precisa…"
        placeholderTextColor={colors.ink3}
        accessibilityLabel="Notas da tarefa"
        autoFocus
        multiline
        style={styles.input}
      />
      <ModalActions
        onCancel={onCancel}
        onConfirm={() => onConfirm(draft.trim())}
        confirmLabel="Salvar"
        onClear={onClear}
        clearLabel="Apagar notas"
      />
    </>
  );
}

const styles = StyleSheet.create({
  input: {
    height: 160,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(24,24,27,0.14)',
    backgroundColor: colors.card,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 12,
    textAlignVertical: 'top',
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.ink,
  },
});
