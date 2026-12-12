import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { ModalCard } from '@/components/modal-card';
import { Tap } from '@/components/tap';
import { Text } from '@/components/text';
import { useStore, type Task } from '@/store';
import { colors } from '@/theme';

const DANGER = '#DC2626';

// Ações rápidas de uma tarefa (segurar o dedo): concluir/reabrir ou excluir.
// Uso: `const actions = useTaskActions()`, `onLongPress={() => actions.open(t)}` e `{actions.modal}` na tela.
export function useTaskActions() {
  const { state, dispatch } = useStore();
  const [id, setId] = useState<string>();
  // Lê do store pelo id: se a tarefa mudou enquanto o modal estava aberto, mostra o estado atual.
  const task = state.tasks.find((t) => t.id === id);
  const close = () => setId(undefined);

  const modal = (
    <ModalCard visible={!!task} title={task?.title ?? ''} onCancel={close}>
      {task ? (
        <>
          <Action
            icon="check"
            label={task.completed ? 'Marcar como pendente' : 'Marcar como feita'}
            onPress={() => {
              dispatch({ type: 'toggle-task', id: task.id });
              close();
            }}
          />
          <View style={styles.row}>
            <Tap accessibilityRole="button" onPress={close} style={[styles.action, styles.cancel, styles.half]}>
              <Text weight="bold" size={15}>
                Cancelar
              </Text>
            </Tap>
            <Action
              icon="trash"
              label="Excluir"
              danger
              half
              onPress={() => {
                dispatch({ type: 'delete-task', id: task.id });
                close();
              }}
            />
          </View>
        </>
      ) : null}
    </ModalCard>
  );

  return { open: (t: Task) => setId(t.id), modal };
}

function Action({
  icon,
  label,
  danger,
  half,
  onPress,
}: {
  icon: 'check' | 'trash';
  label: string;
  danger?: boolean;
  half?: boolean;
  onPress: () => void;
}) {
  const color = danger ? DANGER : colors.ink;
  return (
    <Tap accessibilityRole="button" onPress={onPress} style={[styles.action, styles.option, half && styles.half]}>
      <Icon name={icon} size={18} color={color} />
      <Text weight="bold" size={15} color={color}>
        {label}
      </Text>
    </Tap>
  );
}

const styles = StyleSheet.create({
  action: { height: 48, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  option: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line },
  cancel: { backgroundColor: colors.chip },
  row: { flexDirection: 'row', gap: 8 },
  half: { flex: 1 },
});
