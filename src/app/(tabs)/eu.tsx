import { Alert, StyleSheet, View } from 'react-native';

import { Glass } from '@/components/glass';
import { Icon, type IconName } from '@/components/icon';
import { Tap } from '@/components/tap';
import { Text } from '@/components/text';
import { TabScreen } from '@/components/ui';
import { useStore } from '@/store';
import { colors } from '@/theme';

export default function EuScreen() {
  const { state, dispatch } = useStore();
  const today = state.tasks.filter((t) => t.when === 'hoje');
  const done = today.filter((t) => t.completed).length;
  const active = state.routines.filter((r) => r.active).length;

  const confirm = (title: string, message: string, action: () => void) =>
    Alert.alert(title, message, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Confirmar', style: 'destructive', onPress: action },
    ]);

  return (
    <TabScreen>
      <View style={styles.header}>
        <Glass strong style={styles.avatar}>
          <Text weight="extrabold" size={24} color={colors.accent}>
            {state.userName.charAt(0)}
          </Text>
        </Glass>
        <View>
          <Text weight="extrabold" size={26} style={styles.title}>
            {state.userName}
          </Text>
          <Text size={14} color={colors.ink2}>
            Seu dia, uma coisa de cada vez.
          </Text>
        </View>
      </View>

      <View style={styles.stats}>
        <Stat value={`${done}/${today.length}`} label="feitas hoje" />
        <Stat value={String(active)} label="rotinas ativas" />
      </View>

      <Text weight="extrabold" size={12} color={colors.ink2} style={styles.section}>
        INTEGRAÇÕES
      </Text>
      <Row
        icon="calendar"
        title="Google Agenda"
        subtitle="Em breve: compromissos entram em “Com horário”"
        onPress={() => Alert.alert('Google Agenda', 'A conexão chega junto com a API. Por enquanto os eventos são de exemplo.')}
      />

      <Text weight="extrabold" size={12} color={colors.ink2} style={styles.section}>
        DADOS
      </Text>
      <Row
        icon="check"
        title="Limpar concluídas"
        subtitle="Remove da lista as tarefas já feitas"
        onPress={() => confirm('Limpar concluídas?', 'As tarefas concluídas saem da lista.', () => dispatch({ type: 'clear-completed' }))}
      />
      <Row
        icon="repeat"
        title="Restaurar exemplo"
        subtitle="Volta tarefas e rotinas para o conteúdo inicial"
        onPress={() => confirm('Restaurar exemplo?', 'Tudo que você criou será substituído pelos dados de exemplo.', () => dispatch({ type: 'reset' }))}
      />
    </TabScreen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <Glass style={styles.stat}>
      <Text weight="extrabold" size={24}>
        {value}
      </Text>
      <Text size={12} color={colors.ink2}>
        {label}
      </Text>
    </Glass>
  );
}

function Row({ icon, title, subtitle, onPress }: { icon: IconName; title: string; subtitle: string; onPress: () => void }) {
  return (
    <Glass style={styles.row}>
      <Tap accessibilityRole="button" onPress={onPress} style={styles.rowTap}>
        <View style={styles.rowIcon}>
          <Icon name={icon} size={18} color={colors.accent} />
        </View>
        <View style={styles.rowText}>
          <Text weight="bold" size={14}>
            {title}
          </Text>
          <Text size={12} color={colors.ink2}>
            {subtitle}
          </Text>
        </View>
      </Tap>
    </Glass>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  title: { letterSpacing: -0.5 },
  stats: { marginTop: 20, flexDirection: 'row', gap: 8 },
  stat: { flex: 1, borderRadius: 20, padding: 16, gap: 2 },
  section: { marginTop: 24, marginBottom: 8, letterSpacing: 1 },
  row: { borderRadius: 18, marginBottom: 6 },
  rowTap: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18 },
  rowIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, gap: 1 },
});
