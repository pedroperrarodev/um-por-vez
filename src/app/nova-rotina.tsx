import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Field, form, SheetFooter, SheetHeader, StepButton } from '@/components/form';
import { Icon } from '@/components/icon';
import { Tap } from '@/components/tap';
import { Text } from '@/components/text';
import { Chip, PrimaryButton } from '@/components/ui';
import { SCHEDULE_LABEL, useStore, type RoutineSchedule } from '@/store';
import { colors } from '@/theme';

export default function NovaRotinaScreen() {
  const { dispatch } = useStore();
  const [name, setName] = useState('');
  const [schedule, setSchedule] = useState<RoutineSchedule>('todos-os-dias');
  const [draft, setDraft] = useState('');
  const [items, setItems] = useState<string[]>([]);

  const canSave = name.trim().length > 0 && items.length > 0;

  const addItem = () => {
    const value = draft.trim();
    if (!value) return;
    setItems((list) => [...list, value]);
    setDraft('');
  };

  const save = () => {
    dispatch({ type: 'add-routine', routine: { name: name.trim(), schedule, items } });
    router.back();
  };

  return (
    <View style={form.flex}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={form.content} showsVerticalScrollIndicator={false}>
        <SheetHeader title="Nova rotina" labelId="rotina-label" />
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Ex.: manhã que funciona"
          placeholderTextColor={colors.ink3}
          accessibilityLabelledBy="rotina-label"
          autoFocus
          style={form.input}
        />

        <Field label="Repetir">
          {(Object.keys(SCHEDULE_LABEL) as RoutineSchedule[]).map((s) => (
            <Chip key={s} label={SCHEDULE_LABEL[s]} selected={s === schedule} onPress={() => setSchedule(s)} />
          ))}
        </Field>

        <View style={form.field}>
          <Text weight="bold" size={13} color={colors.ink2} nativeID="itens-label">
            Tarefas da rotina
          </Text>
          <View style={[form.card, styles.addRow]}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Ex.: tomar remédio"
              placeholderTextColor={colors.ink3}
              accessibilityLabelledBy="itens-label"
              returnKeyType="done"
              blurOnSubmit={false}
              onSubmitEditing={addItem}
              style={[form.input, styles.itemInput]}
            />
            <StepButton icon="plus" label="Adicionar tarefa à rotina" disabled={!draft.trim()} onPress={addItem} />
          </View>
          {items.length ? (
            <View style={form.chips}>
              {items.map((item, i) => (
                <Tap
                  key={`${item}-${i}`}
                  accessibilityRole="button"
                  accessibilityLabel={`Remover ${item}`}
                  onPress={() => setItems((list) => list.filter((_, j) => j !== i))}
                  style={styles.item}>
                  <Text weight="semibold" size={12}>
                    {item}
                  </Text>
                  <Icon name="close" size={11} color={colors.ink2} />
                </Tap>
              ))}
            </View>
          ) : (
            <Text size={12} color={colors.ink3}>
              Adicione pelo menos uma tarefa.
            </Text>
          )}
        </View>
      </ScrollView>

      <SheetFooter>
        <PrimaryButton label="Criar rotina" disabled={!canSave} onPress={save} style={form.cta} />
      </SheetFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  addRow: { marginTop: 0, paddingLeft: 0 },
  itemInput: { flex: 1, marginTop: 0, borderWidth: 0, height: 50, backgroundColor: 'transparent' },
  item: {
    height: 28,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: colors.chip,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
