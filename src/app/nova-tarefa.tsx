import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Field, form, OptionRow, SheetFooter, SheetHeader, SheetInput, SheetScroll, StepButton } from '@/components/form';
import { Icon } from '@/components/icon';
import { Text } from '@/components/text';
import { TimePickerModal } from '@/components/time-picker-modal';
import { Chip, PrimaryButton } from '@/components/ui';
import { AREA_LABEL, RECURRENCE_LABEL, useStore, WHEN_LABEL, type Area, type Recurrence, type When } from '@/store';
import { colors } from '@/theme';

const MAX_ACTIVITIES = 20;
const REMINDERS = [
  { value: 0, label: 'Na hora' },
  { value: 5, label: '5 min' },
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: 60, label: '1 h' },
];
const ESTIMATES = [15, 30, 45, 60, 90];

// Horário em passos de 15 min; começa na próxima hora cheia.
const nextHour = () => (new Date().getHours() + 1) % 24;
const fmt = (minutes: number) => {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

export default function NovaTarefaScreen() {
  const { dispatch } = useStore();
  const [title, setTitle] = useState('');
  const [total, setTotal] = useState(0);
  const [area, setArea] = useState<Area>('estudo');
  const [when, setWhen] = useState<When>('hoje');
  const [recurrence, setRecurrence] = useState<Recurrence>('nao');
  const [hasTime, setHasTime] = useState(false);
  const [minutes, setMinutes] = useState(nextHour() * 60);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [reminder, setReminder] = useState<number>();
  const [estimate, setEstimate] = useState<number>();
  const [reward, setReward] = useState('');
  const [notes, setNotes] = useState('');
  // Uma opção aberta por vez, como num acordeão.
  const [open, setOpen] = useState<'lembrete' | 'estimativa' | 'recompensa' | 'notas'>();
  const toggle = (key: NonNullable<typeof open>) => setOpen((cur) => (cur === key ? undefined : key));

  const canSave = title.trim().length > 0;

  const save = () => {
    dispatch({
      type: 'add-task',
      task: {
        title: title.trim(),
        area,
        when,
        recurrence,
        total: total || undefined,
        time: hasTime ? fmt(minutes) : undefined,
        reminder: hasTime ? reminder : undefined,
        estimate,
        reward: reward.trim() || undefined,
        notes: notes.trim() || undefined,
      },
    });
    router.back();
  };

  return (
    // NOTE: `collapsable={false}`: o formSheet do RNScreens aceita no máx. 2 subviews no container;
    // achatada, esta View vira 3 filhos soltos e a sheet perde o layout/rolagem.
    <View style={form.flex} collapsable={false}>
      <SheetScroll>
        <SheetHeader title="O que precisa fazer?" labelId="tarefa-label" />
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Ex.: estudar pra prova de sexta"
          placeholderTextColor={colors.ink3}
          accessibilityLabelledBy="tarefa-label"
          autoFocus
          returnKeyType="done"
          onSubmitEditing={canSave ? save : undefined}
          style={form.input}
        />

        <View style={form.card}>
          <Icon name="tasks" size={18} />
          <View style={form.flex}>
            <Text weight="bold" size={14}>
              Quantas atividades?
            </Text>
            <Text size={12} color={colors.ink2}>
              Opcional
            </Text>
          </View>
          <View style={form.stepper}>
            <StepButton icon="minus" label="Menos uma atividade" disabled={total === 0} onPress={() => setTotal((n) => n - 1)} />
            <Text weight="extrabold" size={15} style={styles.stepValue}>
              {total || '–'}
            </Text>
            <StepButton icon="plus" label="Mais uma atividade" disabled={total >= MAX_ACTIVITIES} onPress={() => setTotal((n) => n + 1)} />
          </View>
        </View>

        <Field label="Área">
          {(Object.keys(AREA_LABEL) as Area[]).map((a) => (
            <Chip key={a} label={AREA_LABEL[a]} selected={a === area} onPress={() => setArea(a)} />
          ))}
        </Field>
        <Field label="Quando?">
          {(Object.keys(WHEN_LABEL) as When[]).map((w) => (
            <Chip key={w} label={WHEN_LABEL[w]} selected={w === when} onPress={() => setWhen(w)} />
          ))}
        </Field>
        <Field label="Rotina">
          {(Object.keys(RECURRENCE_LABEL) as Recurrence[]).map((r) => (
            <Chip key={r} label={RECURRENCE_LABEL[r]} selected={r === recurrence} onPress={() => setRecurrence(r)} />
          ))}
        </Field>

        <View style={styles.options}>
          <OptionRow icon="clock" title="Horário" value={hasTime ? fmt(minutes) : undefined} onPress={() => setPickerOpen(true)} />

          {/* Lembrete só existe em relação a um horário. */}
          {hasTime ? (
            <OptionRow
              icon="bell"
              title="Lembrete antes"
              value={REMINDERS.find((r) => r.value === reminder)?.label}
              expanded={open === 'lembrete'}
              onPress={() => toggle('lembrete')}>
              <View style={form.chips}>
                {REMINDERS.map((r) => (
                  <Chip
                    key={r.value}
                    label={r.label}
                    selected={r.value === reminder}
                    // Tocar no já escolhido desmarca.
                    onPress={() => setReminder(r.value === reminder ? undefined : r.value)}
                  />
                ))}
              </View>
            </OptionRow>
          ) : null}

          <OptionRow
            icon="hourglass"
            title="Tempo estimado"
            value={estimate ? `~${estimate} min` : undefined}
            expanded={open === 'estimativa'}
            onPress={() => toggle('estimativa')}>
            <View style={form.chips}>
              {ESTIMATES.map((m) => (
                <Chip
                  key={m}
                  label={`${m} min`}
                  selected={m === estimate}
                  onPress={() => setEstimate(m === estimate ? undefined : m)}
                />
              ))}
            </View>
          </OptionRow>

          <OptionRow
            icon="gift"
            title="Recompensa"
            value={reward.trim() || undefined}
            expanded={open === 'recompensa'}
            onPress={() => toggle('recompensa')}>
            <SheetInput
              value={reward}
              onChangeText={setReward}
              placeholder="Ex.: café, um episódio, 10 min de pausa"
              placeholderTextColor={colors.ink3}
              accessibilityLabel="Recompensa ao concluir"
              autoFocus
              style={[form.input, styles.innerInput]}
            />
          </OptionRow>

          <OptionRow
            icon="note"
            title="Notas"
            value={notes.trim() ? 'Com notas' : undefined}
            expanded={open === 'notas'}
            onPress={() => toggle('notas')}>
            <SheetInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Onde parou, links, o que precisa…"
              placeholderTextColor={colors.ink3}
              accessibilityLabel="Notas da tarefa"
              autoFocus
              multiline
              style={[form.input, form.textArea, styles.innerInput]}
            />
          </OptionRow>
        </View>
        {/* Dentro do scroll: a raiz do formSheet só aceita 2 views (scroll + rodapé). */}
        <TimePickerModal
          visible={pickerOpen}
          value={minutes}
          onCancel={() => setPickerOpen(false)}
          onConfirm={(m) => {
            setMinutes(m);
            setHasTime(true);
            setPickerOpen(false);
          }}
          onClear={
            hasTime
              ? () => {
                  setHasTime(false);
                  setReminder(undefined);
                  setPickerOpen(false);
                }
              : undefined
          }
        />
      </SheetScroll>

      <SheetFooter>
        <PrimaryButton label="Adicionar" disabled={!canSave} onPress={save} style={form.cta} />
      </SheetFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  stepValue: { width: 26, textAlign: 'center', fontVariant: ['tabular-nums'] },
  options: { marginTop: 10 },
  innerInput: { marginTop: 0 },
});
