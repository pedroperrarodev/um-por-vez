import { Link, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Glass } from '@/components/glass';
import { Icon } from '@/components/icon';
import { Tap } from '@/components/tap';
import { Text } from '@/components/text';
import { AnimatedItem, AREA_ICON, listLayout, PrimaryButton, TabScreen, TaskRow } from '@/components/ui';
import { greeting, isSameDay, longDate, shortWeekday, weekOf } from '@/date';
import { AREA_LABEL, currentTask, useStore } from '@/store';
import { colors } from '@/theme';

export default function HojeScreen() {
  const { state, dispatch } = useStore();
  const now = new Date();
  const today = state.tasks.filter((t) => t.when === 'hoje');
  const pending = today.filter((t) => !t.completed);
  const current = currentTask(state);
  const next = pending.filter((t) => t.id !== current?.id).slice(0, 3);

  return (
    <TabScreen watermark={String(now.getDate())}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text weight="semibold" size={13} color={colors.ink2}>
            {longDate(now)}
          </Text>
          <Text weight="extrabold" size={26} style={styles.title}>
            {greeting(now)}, {state.userName}
          </Text>
        </View>
        <Link href="/eu" asChild>
          <Tap accessibilityRole="button" accessibilityLabel="Perfil" style={styles.avatar}>
            <Glass style={styles.avatarGlass}>
              <Text weight="bold" size={15} color={colors.accent}>
                {state.userName.charAt(0)}
              </Text>
            </Glass>
          </Tap>
        </Link>
      </View>
      <Text size={15} color={colors.ink2} style={styles.subtitle}>
        {pending.length === 0
          ? 'Tudo feito por hoje. Pode descansar.'
          : `${pending.length} ${pending.length === 1 ? 'coisa' : 'coisas'} pra hoje. Uma de cada vez.`}
      </Text>

      {/* Visual por enquanto: dias passados aparecem como concluídos até existir histórico na API. */}
      <View style={styles.week}>
        {weekOf(now).map((day) => {
          const isToday = isSameDay(day, now);
          const past = day < now && !isToday;
          const Box = isToday ? View : Glass;
          return (
            <Box key={day.toISOString()} style={[styles.day, isToday && styles.dayToday]}>
              <Text weight={isToday ? 'extrabold' : 'semibold'} size={14} color={isToday ? colors.ink : colors.ink2}>
                {day.getDate()}
              </Text>
              <View style={[styles.dayDot, past && styles.dayPast, isToday && styles.dayDotToday]}>
                {past ? (
                  <Icon name="check" size={12} color={colors.accent} />
                ) : (
                  <Text weight="bold" size={10} color={isToday ? colors.onAccent : colors.ink2}>
                    {shortWeekday(day)}
                  </Text>
                )}
              </View>
            </Box>
          );
        })}
      </View>

      {current ? (
        <Animated.View layout={listLayout}>
        <Glass strong style={styles.hero}>
          {/* key por tarefa: quando o "agora" muda, o conteúdo novo entra deslizando. */}
          <AnimatedItem key={current.id}>
          <View style={styles.heroContent}>
          <View style={styles.heroTop}>
            <View style={styles.badge}>
              <Text weight="extrabold" size={11} color={colors.accent} style={styles.caps}>
                AGORA
              </Text>
            </View>
            <View style={styles.area}>
              <Icon name={AREA_ICON[current.area]} size={15} color={colors.ink2} />
              <Text weight="semibold" size={13} color={colors.ink2}>
                {AREA_LABEL[current.area]}
              </Text>
            </View>
          </View>
          <Text weight="extrabold" size={21} style={styles.heroTitle}>
            {current.title}
          </Text>
          {current.total ? (
            <View style={styles.progressBlock}>
              <Text size={13} color={colors.ink2}>
                <Text weight="bold" size={13}>
                  {current.done} de {current.total}
                </Text>{' '}
                atividades feitas
              </Text>
              <View style={styles.bars}>
                {Array.from({ length: current.total }, (_, i) => (
                  <View key={i} style={[styles.bar, i < current.done && styles.barOn]} />
                ))}
              </View>
            </View>
          ) : current.time ? (
            <Text size={13} color={colors.ink2}>
              Às {current.time}
            </Text>
          ) : null}
          <View style={styles.actions}>
            <PrimaryButton
              label="Começar foco"
              icon="play"
              style={styles.flex}
              onPress={() => {
                dispatch({ type: 'focus', id: current.id });
                router.push({ pathname: '/foco/[id]', params: { id: current.id } });
              }}
            />
            <Tap
              accessibilityRole="button"
              accessibilityLabel="Deixar pra depois"
              onPress={() => dispatch({ type: 'defer', id: current.id })}
              style={styles.later}>
              <Glass style={styles.laterGlass}>
                <Text weight="bold" size={14}>
                  Depois
                </Text>
              </Glass>
            </Tap>
          </View>
          </View>
          </AnimatedItem>
        </Glass>
        </Animated.View>
      ) : (
        <Glass strong style={styles.hero}>
          <Text weight="extrabold" size={21}>
            Nada pendente agora.
          </Text>
          <Text size={14} color={colors.ink2}>
            Adicione uma tarefa no + ou aproveite a pausa.
          </Text>
        </Glass>
      )}

      {next.length > 0 ? (
        <>
          <Animated.View layout={listLayout} style={styles.nextHeader}>
            <Text weight="extrabold" size={16}>
              Depois disso
            </Text>
            <Link href="/tarefas" asChild>
              <Tap accessibilityRole="link" hitSlop={10}>
                <Text weight="bold" size={13} color={colors.accent}>
                  Ver tudo
                </Text>
              </Tap>
            </Link>
          </Animated.View>
          {next.map((t) => (
            <AnimatedItem key={t.id}>
              <TaskRow
                task={t}
                onToggle={() => dispatch({ type: 'toggle-task', id: t.id })}
                onPress={() => dispatch({ type: 'focus', id: t.id })}
              />
            </AnimatedItem>
          ))}
        </>
      ) : null}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  caps: { letterSpacing: 0.9 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  headerText: { flex: 1, gap: 2 },
  title: { letterSpacing: -0.5 },
  avatar: { borderRadius: 20 },
  avatarGlass: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  subtitle: { marginTop: 6 },
  week: { marginTop: 18, flexDirection: 'row', gap: 6 },
  day: { flex: 1, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 5 },
  dayToday: {
    backgroundColor: colors.card,
    shadowColor: colors.ink,
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  dayDot: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center' },
  dayPast: { backgroundColor: colors.accentSoft },
  dayDotToday: { backgroundColor: colors.accent },
  hero: { marginTop: 18, borderRadius: 26, padding: 18 },
  heroContent: { gap: 10 },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { height: 24, paddingHorizontal: 10, borderRadius: 12, backgroundColor: colors.accentSoft, justifyContent: 'center' },
  area: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroTitle: { letterSpacing: -0.2 },
  progressBlock: { gap: 8 },
  bars: { flexDirection: 'row', gap: 5 },
  bar: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.dim },
  barOn: { backgroundColor: colors.accent },
  actions: { marginTop: 6, flexDirection: 'row', gap: 8 },
  later: { borderRadius: 23 },
  laterGlass: { height: 46, paddingHorizontal: 18, borderRadius: 23, justifyContent: 'center' },
  nextHeader: { marginTop: 22, marginBottom: 10, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
});
