import { DatePicker, Host } from '@expo/ui/swift-ui';
import { datePickerStyle, labelsHidden } from '@expo/ui/swift-ui/modifiers';
import { StyleSheet } from 'react-native';

type Props = { value: number; onChange: (minutes: number) => void };

// iOS: a roda nativa do SwiftUI, a mesma do Calendário. `value` em minutos desde 00:00.
export function TimeWheel({ value, onChange }: Props) {
  const selection = new Date();
  selection.setHours(Math.floor(value / 60), value % 60, 0, 0);

  return (
    <Host matchContents={{ vertical: true }} style={styles.host}>
      <DatePicker
        selection={selection}
        displayedComponents={['hourAndMinute']}
        onDateChange={(d) => onChange(d.getHours() * 60 + d.getMinutes())}
        modifiers={[datePickerStyle('wheel'), labelsHidden()]}
      />
    </Host>
  );
}

const styles = StyleSheet.create({
  host: { alignSelf: 'stretch' },
});
