import { createContext, use, useReducer, type Dispatch, type ReactNode } from 'react';

import { addDays, dayKey } from '@/date';

// TODO: estado só em memória. Some no reload até a API (.NET) existir — ver docs/PLANO-IMPLEMENTACAO.md.

export type Area = 'estudo' | 'trabalho' | 'pessoal';
export type When = 'hoje' | 'amanha' | 'semana' | 'algum-dia';
export type Recurrence = 'nao' | 'semanal' | 'fim-de-semana';
export type RoutineSchedule = 'todos-os-dias' | 'semanal' | 'fim-de-semana';
export type RoutineIcon = 'sun' | 'book' | 'work' | 'house' | 'moon';

export type Task = {
  id: string;
  title: string;
  area: Area;
  when: When;
  recurrence: Recurrence;
  time?: string; // HH:MM
  total?: number; // quantidade de atividades, opcional
  reminder?: number; // minutos antes do horário; só faz sentido com `time`
  estimate?: number; // estimativa em minutos, sem timer
  notes?: string;
  done: number;
  completed: boolean;
  source?: 'google';
};

export type Routine = {
  id: string;
  name: string;
  icon: RoutineIcon;
  schedule: RoutineSchedule;
  days?: string;
  items: string[];
  active: boolean;
};

type State = {
  userName: string;
  tasks: Task[];
  routines: Routine[];
  currentId?: string;
  // Tarefas de dias passados, por dia (YYYY-MM-DD). Só leitura: o passado não se edita.
  history: Record<string, Task[]>;
};

// TODO: histórico de exemplo gerado a partir de hoje, pra faixa da semana sempre ter o que mostrar.
// Some quando existir `GET /days/{date}` na API.
const HISTORY_SAMPLES: [string, Area][] = [
  ['Tomar remédio', 'pessoal'],
  ['Responder e-mails', 'trabalho'],
  ['Revisar anotações da aula', 'estudo'],
  ['Arrumar a cama', 'pessoal'],
  ['Planejar a semana', 'trabalho'],
  ['Exercícios de Estatística', 'estudo'],
  ['Lavar a louça', 'pessoal'],
];

function seedHistory(): Record<string, Task[]> {
  const today = new Date();
  const history: Record<string, Task[]> = {};
  for (let back = 1; back <= 6; back++) {
    const key = dayKey(addDays(today, -back));
    const count = 2 + (back % 3);
    history[key] = Array.from({ length: count }, (_, i) => {
      const [title, area] = HISTORY_SAMPLES[(back + i) % HISTORY_SAMPLES.length];
      // Um dia com sobra (a cada 3), pra o histórico não parecer perfeito demais.
      const completed = !(back % 3 === 0 && i === count - 1);
      return { id: `h${back}-${i}`, title, area, when: 'hoje', recurrence: 'nao', done: 0, completed };
    });
  }
  return history;
}

export type NewTask = Pick<
  Task,
  'title' | 'area' | 'when' | 'recurrence' | 'time' | 'total' | 'reminder' | 'estimate' | 'notes'
>;
export type NewRoutine = Pick<Routine, 'name' | 'schedule' | 'items'>;

type Action =
  | { type: 'add-task'; task: NewTask }
  | { type: 'toggle-task'; id: string }
  | { type: 'delete-task'; id: string }
  | { type: 'step'; id: string }
  | { type: 'finish'; id: string }
  | { type: 'defer'; id: string }
  | { type: 'focus'; id: string }
  | { type: 'toggle-routine'; id: string }
  | { type: 'add-routine'; routine: NewRoutine }
  | { type: 'clear-completed' }
  | { type: 'reset' };

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const seed = (): State => ({
  userName: 'Pedro',
  tasks: [
    { id: 't1', title: 'Aula de inglês', area: 'estudo', when: 'hoje', recurrence: 'nao', time: '09:00', done: 0, completed: true },
    { id: 't2', title: 'Tomar remédio', area: 'pessoal', when: 'hoje', recurrence: 'nao', time: '14:00', done: 0, completed: false },
    { id: 't3', title: 'Reunião de alinhamento', area: 'trabalho', when: 'hoje', recurrence: 'nao', time: '16:30', done: 0, completed: false, source: 'google' },
    {
      id: 't4',
      title: 'Revisar capítulo 4 de Estatística',
      area: 'estudo',
      when: 'hoje',
      recurrence: 'nao',
      total: 3,
      done: 1,
      completed: false,
      estimate: 30,
      notes: 'Páginas 80 a 95. Fazer só os exercícios ímpares.',
    },
    { id: 't5', title: 'Responder e-mails do trabalho', area: 'trabalho', when: 'hoje', recurrence: 'nao', done: 0, completed: false },
    { id: 't6', title: 'Lavar a louça', area: 'pessoal', when: 'hoje', recurrence: 'semanal', done: 0, completed: false },
  ],
  routines: [
    { id: 'r1', name: 'Manhã que funciona', icon: 'sun', schedule: 'todos-os-dias', items: ['Remédio', 'Café da manhã', 'Arrumar a cama', 'Ver o plano do dia'], active: true },
    { id: 'r2', name: 'Bloco de estudo', icon: 'book', schedule: 'semanal', days: 'Seg, Qua e Sex', items: ['Revisar anotações', 'Exercícios', 'Resumo'], active: true },
    { id: 'r3', name: 'Começo do trabalho', icon: 'work', schedule: 'semanal', days: 'Seg a Sex', items: ['E-mails', 'Agenda do dia', 'Prioridades'], active: true },
    { id: 'r4', name: 'Faxina leve', icon: 'house', schedule: 'fim-de-semana', items: ['Louça', 'Roupa', 'Lixo'], active: true },
    { id: 'r5', name: 'Desligar à noite', icon: 'moon', schedule: 'semanal', items: ['Celular longe', 'Separar roupa', 'Ler 10 min'], active: false },
  ],
  currentId: 't4',
  history: seedHistory(),
});

const patch = (tasks: Task[], id: string, fn: (t: Task) => Task) => tasks.map((t) => (t.id === id ? fn(t) : t));

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'add-task': {
      const task: Task = { ...action.task, id: newId(), done: 0, completed: false };
      return { ...state, tasks: [...state.tasks, task] };
    }
    case 'toggle-task':
      return {
        ...state,
        tasks: patch(state.tasks, action.id, (t) => ({
          ...t,
          completed: !t.completed,
          done: !t.completed && t.total ? t.total : t.done,
        })),
      };
    case 'delete-task':
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.id),
        currentId: state.currentId === action.id ? undefined : state.currentId,
      };
    case 'step':
      return {
        ...state,
        tasks: patch(state.tasks, action.id, (t) => {
          const done = Math.min(t.done + 1, t.total ?? 1);
          return { ...t, done, completed: done >= (t.total ?? 1) };
        }),
      };
    case 'finish':
      return { ...state, tasks: patch(state.tasks, action.id, (t) => ({ ...t, completed: true, done: t.total ?? t.done })) };
    case 'defer': {
      // "Depois" joga a tarefa pro fim da fila e libera o "agora" pra próxima.
      const task = state.tasks.find((t) => t.id === action.id);
      if (!task) return state;
      return {
        ...state,
        tasks: [...state.tasks.filter((t) => t.id !== action.id), task],
        currentId: state.currentId === action.id ? undefined : state.currentId,
      };
    }
    case 'focus':
      return { ...state, currentId: action.id };
    case 'toggle-routine':
      return { ...state, routines: state.routines.map((r) => (r.id === action.id ? { ...r, active: !r.active } : r)) };
    case 'add-routine':
      return {
        ...state,
        routines: [
          ...state.routines,
          { ...action.routine, id: newId(), icon: action.routine.schedule === 'fim-de-semana' ? 'house' : 'sun', active: true },
        ],
      };
    case 'clear-completed':
      return { ...state, tasks: state.tasks.filter((t) => !t.completed) };
    case 'reset':
      return seed();
  }
}

const StoreContext = createContext<{ state: State; dispatch: Dispatch<Action> } | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, seed);
  return <StoreContext value={{ state, dispatch }}>{children}</StoreContext>;
}

export function useStore() {
  const ctx = use(StoreContext);
  if (!ctx) throw new Error('useStore fora do StoreProvider');
  return ctx;
}

// "Agora" = a escolhida pelo usuário; senão a primeira pendente de hoje sem horário.
export function currentTask(state: State): Task | undefined {
  const today = state.tasks.filter((t) => t.when === 'hoje' && !t.completed);
  return today.find((t) => t.id === state.currentId) ?? today.find((t) => !t.time) ?? today[0];
}

export const AREA_LABEL: Record<Area, string> = { estudo: 'Estudo', trabalho: 'Trabalho', pessoal: 'Pessoal' };
export const WHEN_LABEL: Record<When, string> = { hoje: 'Hoje', amanha: 'Amanhã', semana: 'Essa semana', 'algum-dia': 'Algum dia' };
export const RECURRENCE_LABEL: Record<Recurrence, string> = { nao: 'Não', semanal: 'Toda semana', 'fim-de-semana': 'Fins de semana' };
export const SCHEDULE_LABEL: Record<RoutineSchedule, string> = {
  'todos-os-dias': 'Todos os dias',
  semanal: 'Toda semana',
  'fim-de-semana': 'Fins de semana',
};
