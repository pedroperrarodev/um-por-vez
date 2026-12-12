import { router, useLocalSearchParams } from 'expo-router';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Background } from '@/components/background';
import { Glass } from '@/components/glass';
import { Icon } from '@/components/icon';
import { Tap } from '@/components/tap';
import { Text } from '@/components/text';
import { AREA_ICON, PrimaryButton } from '@/components/ui';
import { AREA_LABEL, useStore } from '@/store';
import { colors } from '@/theme';

export default function FocoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const insets = useSafeAreaInsets();
  const task = state.tasks.find((t) => t.id === id);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!task) {
    return (
      <View style={[styles.flex, styles.center]}>
        <Text weight="bold">Tarefa não encontrada.</Text>
        <PrimaryButton label="Voltar" onPress={close} style={styles.notFound} />
      </View>
    );
  }

  const total = task.total;
  const left = total ? total - task.done : 0;

  // Concluiu: lembra da recompensa (reforço positivo) e fecha o foco.
  const finished = () => {
    if (task.reward) Alert.alert('Feito!', `Agora é a sua recompensa: ${task.reward}`);
    close();
  };

  const step = () => {
    dispatch({ type: 'step', id: task.id });
    // Sem contagem, ou era a última atividade: tarefa termina e o foco fecha.
    if (!total || task.done + 1 >= total) finished();
  };

  return (
    <View style={styles.flex}>
      <Background detail="rings" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <Tap accessibilityRole="button" accessibilityLabel="Sair do foco" onPress={close} style={styles.round}>
            <Glass style={styles.roundGlass}>
              <Icon name="close" size={16} />
            </Glass>
          </Tap>
          <Glass style={styles.pill}>
            <Icon name={AREA_ICON[task.area]} size={14} color={colors.ink2} />
            <Text weight="bold" size={12} color={colors.ink2}>
              {AREA_LABEL[task.area]} · Modo foco
            </Text>
          </Glass>
          <View style={styles.roundGlass} />
        </View>

        <View style={styles.hero}>
          <Text weight="extrabold" size={12} color={colors.accent} style={styles.caps}>
            AGORA, SÓ ISSO
          </Text>
          <Text weight="extrabold" size={28} style={styles.title}>
            {task.title}
          </Text>
          {task.estimate ? (
            <View style={styles.meta}>
              <Icon name="hourglass" size={13} color={colors.ink2} />
              <Text weight="semibold" size={13} color={colors.ink2}>
                ~{task.estimate} min
              </Text>
            </View>
          ) : null}
        </View>

        <Glass strong style={styles.counter}>
          {total ? (
            <>
              <Text weight="extrabold" size={12} color={colors.ink2} style={styles.caps}>
                ATIVIDADES
              </Text>
              <View style={styles.count}>
                <Text weight="extrabold" size={52} style={styles.countNumber}>
                  {task.done}
                </Text>
                <Text weight="bold" size={20} color={colors.ink2}>
                  de {total}
                </Text>
              </View>
              <View style={styles.bars}>
                {Array.from({ length: total }, (_, i) => (
                  <View key={i} style={[styles.bar, i < task.done && styles.barOn]} />
                ))}
              </View>
              <Text size={14} color={colors.ink2}>
                {left === 1 ? 'Falta 1. Você está quase lá.' : `Faltam ${left}. Uma de cada vez.`}
              </Text>
            </>
          ) : (
            <Text size={14} color={colors.ink2} style={styles.centerText}>
              Sem contagem de atividades. Quando terminar, é só concluir.
            </Text>
          )}
        </Glass>

        {task.notes ? (
          <Glass style={styles.extra}>
            <View style={styles.extraHead}>
              <Icon name="note" size={14} color={colors.ink2} />
              <Text weight="extrabold" size={12} color={colors.ink2} style={styles.caps}>
                NOTAS
              </Text>
            </View>
            <Text size={14}>{task.notes}</Text>
          </Glass>
        ) : null}

        {task.reward ? (
          <Glass style={[styles.extra, styles.reward]}>
            <Icon name="gift" size={16} color={colors.accent} />
            <Text size={14} style={styles.flexText}>
              <Text weight="bold" size={14}>
                Depois disso:{' '}
              </Text>
              {task.reward}
            </Text>
          </Glass>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <PrimaryButton label={total ? 'Concluí uma' : 'Concluir tarefa'} icon="check" onPress={step} style={styles.primary} />
        <View style={styles.secondaryRow}>
          <SecondaryButton
            icon="skip"
            label="Depois"
            onPress={() => {
              dispatch({ type: 'defer', id: task.id });
              close();
            }}
          />
          <SecondaryButton
            icon="check"
            label="Finalizar"
            onPress={() => {
              dispatch({ type: 'finish', id: task.id });
              finished();
            }}
          />
        </View>
      </View>
    </View>
  );
}

function SecondaryButton({ icon, label, onPress }: { icon: 'skip' | 'check'; label: string; onPress: () => void }) {
  return (
    <Tap accessibilityRole="button" onPress={onPress} style={styles.secondary}>
      <Glass style={styles.secondaryGlass}>
        <Icon name={icon} size={16} />
        <Text weight="bold" size={14}>
          {label}
        </Text>
      </Glass>
    </Tap>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.base },
  center: { alignItems: 'center', justifyContent: 'center', gap: 16 },
  notFound: { alignSelf: 'center' },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 24 },
  caps: { letterSpacing: 1.1 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  round: { borderRadius: 20 },
  roundGlass: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 32, paddingHorizontal: 12, borderRadius: 16 },
  hero: { marginTop: 40, alignItems: 'center', gap: 8 },
  title: { textAlign: 'center', letterSpacing: -0.5 },
  counter: { marginTop: 24, borderRadius: 26, padding: 22, alignItems: 'center', gap: 12 },
  count: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  countNumber: { lineHeight: 58, letterSpacing: -2 },
  bars: { alignSelf: 'stretch', flexDirection: 'row', gap: 5 },
  bar: { flex: 1, height: 8, borderRadius: 4, backgroundColor: colors.dim },
  barOn: { backgroundColor: colors.accent },
  centerText: { textAlign: 'center' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  extra: { marginTop: 10, borderRadius: 20, padding: 16, gap: 8 },
  extraHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  reward: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  flexText: { flex: 1 },
  footer: { paddingHorizontal: 20, gap: 8 },
  primary: { height: 48, borderRadius: 24 },
  secondaryRow: { flexDirection: 'row', gap: 8 },
  secondary: { flex: 1, borderRadius: 22 },
  secondaryGlass: { height: 44, borderRadius: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
});
