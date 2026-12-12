import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Glass } from '@/components/glass';
import { Icon } from '@/components/icon';
import { Tap } from '@/components/tap';
import { Text } from '@/components/text';
import { useTaskActions } from '@/components/task-actions';
import { AnimatedItem, listLayout, SectionHeader, TabScreen, TaskRow } from '@/components/ui';
import { longDate, shortWeekday } from '@/date';
import { currentTask, useStore, WHEN_LABEL, type Area, type Task, type When } from '@/store';
import { colors } from '@/theme';

const FILTERS: { key: Area | 'todas'; label: string }[] = [
  { key: 'todas', label: 'Todas' },
  { key: 'estudo', label: 'Estudo' },
  { key: 'trabalho', label: 'Trabalho' },
  { key: 'pessoal', label: 'Pessoal' },
];

const LATER: When[] = ['amanha', 'semana', 'algum-dia'];

// Feitas descem pro fim da seção; sort é estável, então o resto mantém a ordem.
const doneLast = (list: Task[]) => [...list].sort((a, b) => Number(a.completed) - Number(b.completed));

export default function TarefasScreen() {
  const { state, dispatch } = useStore();
  const actions = useTaskActions();
  const [filter, setFilter] = useState<Area | 'todas'>('todas');
  const [upcoming, setUpcoming] = useState(false);
  const now = new Date();
  const current = currentTask(state);

  const visible = state.tasks.filter((t) => filter === 'todas' || t.area === filter);
  const today = visible.filter((t) => t.when === 'hoje');
  const timed = doneLast(today.filter((t) => t.time).sort((a, b) => a.time!.localeCompare(b.time!)));
  const untimed = doneLast(today.filter((t) => !t.time));

  const open = (t: Task) => {
    dispatch({ type: 'focus', id: t.id });
    router.push({ pathname: '/foco/[id]', params: { id: t.id } });
  };

  const row = (t: Task) => (
    <AnimatedItem key={t.id}>
      <TaskRow
        task={t}
        highlight={!upcoming && t.id === current?.id}
        onToggle={() => dispatch({ type: 'toggle-task', id: t.id })}
        onPress={t.completed ? undefined : () => open(t)}
        onLongPress={() => actions.open(t)}
      />
    </AnimatedItem>
  );
  // Cabeçalhos também deslizam, senão pulam quando a seção de cima muda de tamanho.
  const header = (key: string, node: ReactNode) => (
    <Animated.View key={key} layout={listLayout}>
      {node}
    </Animated.View>
  );

  return (
    <TabScreen watermark={shortWeekday(now).toUpperCase()}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text weight="semibold" size={13} color={colors.ink2}>
            {upcoming ? 'Amanhã em diante' : longDate(now)}
          </Text>
          <Text weight="extrabold" size={26} style={styles.title}>
            {upcoming ? 'Próximas' : 'Tarefas'}
          </Text>
        </View>
        <Tap
          accessibilityRole="button"
          accessibilityLabel={upcoming ? 'Ver tarefas de hoje' : 'Ver próximas tarefas'}
          onPress={() => setUpcoming((v) => !v)}
          style={styles.round}>
          <Glass style={[styles.roundGlass, upcoming && styles.roundOn]}>
            <Icon name="calendar" size={18} color={upcoming ? colors.onAccent : colors.ink} />
          </Glass>
        </Tap>
      </View>

      <Glass style={styles.segment}>
        {FILTERS.map((f) => {
          const on = f.key === filter;
          return (
            <Tap
              key={f.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => setFilter(f.key)}
              style={[styles.segmentItem, on && styles.segmentOn]}>
              <Text weight={on ? 'bold' : 'semibold'} size={13} color={on ? colors.onAccent : colors.ink2}>
                {f.label}
              </Text>
            </Tap>
          );
        })}
      </Glass>

      {upcoming ? (
        LATER.map((when) => {
          const list = doneLast(visible.filter((t) => t.when === when));
          return (
            <View key={when}>
              {header(when, <SectionHeader title={WHEN_LABEL[when]} right={<Count n={list.length} />} />)}
              {list.length ? list.map(row) : header(`${when}-vazio`, <Empty />)}
            </View>
          );
        })
      ) : (
        <>
          {header(
            'com-horario',
            <SectionHeader
              title="Com horário"
              right={
                <Text weight="semibold" size={12} color={colors.ink2}>
                  {timed.filter((t) => t.completed).length} de {timed.length} feita
                </Text>
              }
            />
          )}
          {timed.length ? timed.map(row) : header('com-horario-vazio', <Empty />)}

          {header(
            'quando-der',
            <SectionHeader
              title="Quando der"
              right={
                <Text weight="semibold" size={12} color={colors.ink2}>
                  sem horário
                </Text>
              }
            />
          )}
          {untimed.length ? untimed.map(row) : header('quando-der-vazio', <Empty />)}
        </>
      )}
      {actions.modal}
    </TabScreen>
  );
}

function Count({ n }: { n: number }) {
  return (
    <Text weight="semibold" size={12} color={colors.ink2}>
      {n} {n === 1 ? 'tarefa' : 'tarefas'}
    </Text>
  );
}

function Empty() {
  return (
    <Text size={13} color={colors.ink3} style={styles.empty}>
      Nada aqui.
    </Text>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 },
  headerText: { flex: 1, gap: 2 },
  title: { letterSpacing: -0.5 },
  round: { borderRadius: 20 },
  roundGlass: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  roundOn: { backgroundColor: colors.accent },
  segment: { marginTop: 14, height: 38, padding: 3, borderRadius: 19, flexDirection: 'row', gap: 2 },
  segmentItem: { flex: 1, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  segmentOn: { backgroundColor: colors.accent },
  empty: { paddingVertical: 8, paddingLeft: 4 },
});
