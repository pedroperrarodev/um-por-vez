import { useState } from 'react';

import { ModalActions, ModalCard } from '@/components/modal-card';
import { TimeWheel } from '@/components/time-wheel';

type Props = {
  visible: boolean;
  value: number;
  onCancel: () => void;
  onConfirm: (minutes: number) => void;
  // Presente só quando já existe horário: mostra "Remover horário".
  onClear?: () => void;
};

// Seletor de horário em modal: nada muda até "Definir".
export function TimePickerModal({ visible, value, onCancel, onConfirm, onClear }: Props) {
  return (
    <ModalCard visible={visible} title="Horário" onCancel={onCancel}>
      <Content value={value} onCancel={onCancel} onConfirm={onConfirm} onClear={onClear} />
    </ModalCard>
  );
}

function Content({ value, onCancel, onConfirm, onClear }: Omit<Props, 'visible'>) {
  const [draft, setDraft] = useState(value);
  return (
    <>
      <TimeWheel value={draft} onChange={setDraft} />
      <ModalActions
        onCancel={onCancel}
        onConfirm={() => onConfirm(draft)}
        confirmLabel="Definir"
        onClear={onClear}
        clearLabel="Remover horário"
      />
    </>
  );
}
