# Um por Vez — plano de implementação

Documento vivo. Lista **todo elemento visual e todo botão** do app, o que ele faz hoje e o que falta para
ficar completo com a API (`um-por-vez-api`, .NET). Regra do projeto: nada fica visualmente montado sem
funcionalidade — se um item não tem ação real, ele aparece aqui como pendente.

Legenda de status:

- ✅ **Local** — funciona de verdade, mas o estado vive só em memória (some ao fechar o app).
- 🟡 **Parcial** — funciona com limitação conhecida (descrita na linha).
- ⏳ **API** — depende da API para fazer sentido; hoje mostra aviso ou dado de exemplo.

---

## 1. Base visual

Referência: canvas "Um por Vez — telas básicas" no Claude Design (versão preto e branco).

### Tokens (`src/theme.ts`)

| Token | Valor | Uso |
|---|---|---|
| `base` | `#F4F4F3` | Fundo de todas as telas |
| `sheet` | `#FAFAF9` | Fundo das sheets (nova tarefa/rotina) |
| `card` | `#FFFFFF` | Cards sólidos, dia atual, campos |
| `ink` / `ink2` / `ink3` | `#18181B` / `#52525B` / `#71717A` | Texto principal / secundário / desativado |
| `accent` | `#27272A` | Botão principal, chip ativo, toggle ligado, FAB |
| `accentSoft` | `rgba(39,39,42,0.08)` | Badge "AGORA", ícones de rotina |
| `chip` | `rgba(24,24,27,0.06)` | Chip não selecionado, stepper |
| Fonte | Plus Jakarta Sans 500/600/700/800 | Uma família por peso (Android ignora `fontWeight` com fonte custom) |

### Componentes compartilhados

| Componente | Arquivo | Comportamento por plataforma |
|---|---|---|
| `Glass` | `components/glass.tsx` | iOS 26+: `GlassView` (Liquid Glass nativo). Android / iOS antigo: branco translúcido + borda clara, **sem `elevation`** (sombra retangular com fundo translúcido). |
| `Tap` | `components/tap.tsx` | Android: ripple. iOS: opacidade 0.6 ao pressionar. |
| `Icon` | `components/icon.tsx` | iOS: SF Symbols. Android/web: Material Symbols (via `expo-symbols`). |
| `Background` | `components/background.tsx` | Brilho radial no topo + grade de pontos com fade + marca d'água / anéis / colunas da semana. Usa `backgroundImage` do RN 0.88. |
| `TaskRow`, `Chip`, `Toggle`, `Checkbox`, `PrimaryButton` | `components/ui.tsx` | Alvos de toque ≥ 44pt via `hitSlop` onde o visual é menor. |
| `SheetHeader`, `SheetFooter`, `Field`, `StepButton` | `components/form.tsx` | `SheetFooter` sobe o botão pela altura do teclado (o `KeyboardAvoidingView` erra dentro de `formSheet`). |

### Navegação (`src/app`)

| Rota | Tipo | Observação |
|---|---|---|
| `(tabs)/index` | Aba Hoje | Abas em pager (`expo-router/js-top-tabs` + `react-native-pager-view` 8.0.2): arrastar pro lado troca de aba. Tab bar custom com bolha ("gota") que segue o dedo e estica entre abas. |
| `(tabs)/tarefas` | Aba Tarefas | |
| `(tabs)/rotinas` | Aba Rotinas | |
| `(tabs)/eu` | Aba Eu | |
| `foco/[id]` | `fullScreenModal` (iOS) / push (Android) | Voltar do Android fecha o foco. |
| `nova-tarefa` | `formSheet` detent 0.9 | Arrastar pra baixo fecha nas duas plataformas. |
| `nova-rotina` | `formSheet` detent 0.9 | |

---

## 2. Telas, elementos e botões

### 2.1 Hoje (`(tabs)/index.tsx`)

| Elemento | Ação hoje | Status | Com a API |
|---|---|---|---|
| Data por extenso + saudação (Bom dia/Boa tarde/Boa noite) | Calculada do relógio do aparelho | ✅ | Nome vem do perfil (`GET /me`). |
| "N coisas pra hoje" | Conta pendentes de hoje | ✅ | — |
| Faixa da semana (7 dias) | Cada dia é tocável. Passado: ✓ se fez tudo, `3/4` se sobrou, `–` sem registro. Dia escolhido fica em destaque | 🟡 | Resumo da semana via `GET /days?from&to` (feitas/total por dia). |
| Resumo do dia escolhido (passado) | Card **HISTÓRICO** com data, "X de Y feitas", barra e a lista daquele dia — **só leitura** | 🟡 | `GET /days/{date}` (hoje vem de histórico de exemplo gerado a partir da data atual). |
| Resumo do dia escolhido (futuro) | Amanhã: card **PLANEJADO** com as tarefas marcadas "Amanhã" (dá pra concluir). Outros dias: "Nada planejado ainda" | 🟡 | Com `dueDate` real, qualquer dia futuro lista o que está marcado pra ele. |
| **Voltar pra hoje** | Sai do resumo e volta pro card AGORA | ✅ | — |
| Marca d'água com o dia do mês | Visual | ✅ | — |
| Card **AGORA** (título, área, barra de atividades) | Mostra a tarefa do momento (escolhida, ou 1ª pendente sem horário) | ✅ | `currentTaskId` persistido no servidor. |
| Botão **Começar foco** | Marca como atual e abre o Modo foco | ✅ | — |
| Botão **Depois** | Joga a tarefa pro fim da fila e promove a próxima | ✅ | `POST /tasks/{id}/defer` (ordem persistida). |
| Estado vazio ("Nada pendente agora") | Aparece quando não há pendentes | ✅ | — |
| "Depois disso" | Até 3 próximas pendentes + **todas as feitas de hoje no fim**, com check e riscadas | ✅ | Vem de `GET /today`. |
| **Ver tudo** | Abre a aba Tarefas | ✅ | — |
| Checkbox de cada linha | Conclui/desfaz | ✅ | `PATCH /tasks/{id}` `{ completed }`. |
| Tocar na linha | Torna a tarefa a atual (sobe pro card AGORA); feita não reage | ✅ | `PUT /me/current-task`. |
| **Segurar** a linha ou o card AGORA | Modal: Marcar como feita/pendente, **Excluir**, Cancelar | ✅ | `PATCH /tasks/{id}` · `DELETE /tasks/{id}`. |

### 2.2 Modo foco (`foco/[id].tsx`)

| Elemento | Ação hoje | Status | Com a API |
|---|---|---|---|
| **X** (sair) | Fecha o foco | ✅ | — |
| Pílula "Área · Modo foco" | Visual | ✅ | — |
| "AGORA, SÓ ISSO" + título | Visual | ✅ | — |
| Contador "N de M" + barra | Reflete `done/total` | ✅ | — |
| Tarefa sem atividades | Mostra texto explicativo; botão vira **Concluir tarefa** | ✅ | — |
| **Concluí uma** | +1 atividade; na última, conclui e fecha | ✅ | `POST /tasks/{id}/step`. |
| **Depois** | Adia (fim da fila) e fecha | ✅ | `POST /tasks/{id}/defer`. |
| **Finalizar** | Conclui a tarefa inteira e fecha | ✅ | `POST /tasks/{id}/finish`. |
| Anéis concêntricos no fundo | Visual | ✅ | — |
| Tarefa inexistente (id inválido) | Mensagem + **Voltar** | ✅ | 404 da API cai no mesmo estado. |
| "~N min" abaixo do título | Tempo estimado, quando definido | ✅ | — |
| Card **Notas** | Notas da tarefa, quando definidas | ✅ | — |

### 2.3 Tarefas (`(tabs)/tarefas.tsx`)

| Elemento | Ação hoje | Status | Com a API |
|---|---|---|---|
| Botão **calendário** | Alterna entre "Hoje" e "Próximas" (Amanhã / Essa semana / Algum dia) | ✅ | Trocar por seletor de data real quando houver datas (`dueDate`). |
| Filtro **Todas / Estudo / Trabalho / Pessoal** | Filtra a lista | ✅ | Filtro pode ir como query (`?area=`). |
| Seção **Com horário** (ordenada por hora) + "X de Y feita" | ✅ | ✅ | Eventos do Google Agenda entram aqui. |
| Seção **Quando der** (sem horário) | ✅ | ✅ | — |
| Linha **AGORA** (borda escura) | Abre o Modo foco | ✅ | — |
| Tocar numa linha pendente | Abre o Modo foco dela | ✅ | — |
| **Segurar** uma linha | Mesmo modal de ações rápidas (feita/pendente, excluir) | ✅ | `PATCH` / `DELETE /tasks/{id}`. |
| Checkbox | Conclui/desfaz | ✅ | `PATCH /tasks/{id}`. |
| Ordem das feitas | Feitas descem pro fim de cada seção, o resto mantém a ordem | ✅ | Servidor pode já devolver ordenado. |
| Origem "Google Agenda" na meta | Dado de exemplo | ⏳ | Sync real (seção 4). |
| Marca d'água com dia da semana | Visual | ✅ | — |

### 2.4 Nova tarefa (`nova-tarefa.tsx`, sheet)

| Elemento | Ação hoje | Status | Com a API |
|---|---|---|---|
| Campo "O que precisa fazer?" | Obrigatório; "OK" do teclado salva | ✅ | Validação também no servidor (1–200 chars). |
| **X** | Fecha sem salvar | ✅ | — |
| **Quantas atividades?** (− / +) | 0 = sem contagem ("–"), máx. 20 | ✅ | — |
| Chips **Área** | Estudo / Trabalho / Pessoal | ✅ | — |
| Chips **Quando?** | Hoje / Amanhã / Essa semana / Algum dia | 🟡 | Hoje é rótulo; com API vira `dueDate` calculada. "Amanhã" não migra sozinho pra "Hoje" no dia seguinte até lá. |
| Chips **Rotina** | Não / Toda semana / Fins de semana (salva o tipo) | 🟡 | Recorrência real gerada no servidor (job diário). |
| **Horário** | Toque abre modal com roda (nativa no iOS, recriada no Android); Definir / Cancelar / Remover | ✅ | — |
| **Lembrete antes** (só com horário) | Na hora / 5 / 15 / 30 min / 1 h — **salva, mas ainda não notifica** | 🟡 | Notificação local agendada (`expo-notifications`, seção 5). |
| **Tempo estimado** | 15–90 min, só estimativa (sem timer); aparece na meta da tarefa e no foco | ✅ | — |
| **Notas** | Abre um modal de texto (Salvar / Cancelar / Apagar notas); aparece no Modo foco | ✅ | — |
| **Adicionar** | Cria e fecha (desabilitado sem título) | ✅ | `POST /tasks`. |

### 2.5 Rotinas (`(tabs)/rotinas.tsx`)

| Elemento | Ação hoje | Status | Com a API |
|---|---|---|---|
| Card da rotina (tocar) | Expande/recolhe as tarefas da rotina | ✅ | — |
| Toggle da rotina | Ativa/pausa (card fica esmaecido) | ✅ | `PATCH /routines/{id}` `{ active }`. |
| Texto "O app coloca as tarefas na sua lista sozinho" | **Ainda não gera tarefas** | ⏳ | Job no servidor cria as tarefas do dia a partir das rotinas ativas. |
| **+ Nova rotina** | Abre a sheet Nova rotina | ✅ | — |
| Colunas da semana no fundo | Visual | ✅ | — |

### 2.6 Nova rotina (`nova-rotina.tsx`, sheet)

| Elemento | Ação hoje | Status | Com a API |
|---|---|---|---|
| Nome da rotina | Obrigatório | ✅ | — |
| **X** | Fecha sem salvar | ✅ | — |
| Chips **Repetir** | Todos os dias / Toda semana / Fins de semana | ✅ | Escolher dias específicos (Seg/Qua/Sex) — pendente de UI. |
| Campo + botão **+** de tarefa | Adiciona item à rotina | ✅ | — |
| Chip de item (tocar) | Remove o item | ✅ | — |
| **Criar rotina** | Salva (exige nome + 1 item) e fecha | ✅ | `POST /routines`. |

### 2.7 Eu (`(tabs)/eu.tsx`)

| Elemento | Ação hoje | Status | Com a API |
|---|---|---|---|
| Avatar + nome | Fixo "Pedro" | 🟡 | `GET /me`, edição de nome. |
| Card "feitas hoje" | Conta concluídas/total de hoje | ✅ | — |
| Card "rotinas ativas" | Conta rotinas ligadas | ✅ | — |
| **Google Agenda** | Mostra alerta "chega com a API" | ⏳ | OAuth + sync (seção 4). |
| **Limpar concluídas** | Confirma e remove concluídas | 🟡 | `POST /tasks/clear-completed`. Conflita com feitas como histórico — ver P2 no mapeamento. |
| **Restaurar exemplo** | Confirma e volta aos dados de exemplo | ✅ | Remover quando houver API (ou virar "apagar meus dados"). |

### 2.8 Tab bar + FAB (`(tabs)/_layout.tsx`)

| Elemento | Ação | Status |
|---|---|---|
| Hoje / Tarefas / Rotinas / Eu | Troca de aba; bolha marca a ativa | ✅ |
| Swipe lateral na tela | Troca pra aba vizinha; bolha acompanha o dedo | ✅ |
| **+** (FAB) | Abre Nova tarefa | ✅ |

### 2.9 Animações

Linhas de tarefa, cards de rotina e cabeçalhos usam `LinearTransition` com mola amortecida: quando a
ordem muda (Depois, concluir, nova tarefa) os itens deslizam até o lugar novo. Entrada desce e cresce
com a mesma mola; saída encolhe e afunda rápido. Check do checkbox "estala" ao marcar. Modais
(ações rápidas, horário, notas) entram subindo e crescendo; card do modal é sólido (`Glass solid`:
vidro com tint no iOS 26, branco opaco + `elevation` no Android). O card **AGORA** troca o
conteúdo com entrada deslizando. **Sem fade de opacidade** de propósito: o Liquid Glass do iOS 26
não desenha sob ancestral com alpha < 1 e não se recupera.

---

## 3. API (`um-por-vez-api`, .NET 10)

> Mapeamento completo (regras de negócio, modelo em C#, contratos, validação, jobs, pendências e
> fases) em **`um-por-vez-api/docs/MAPEAMENTO.md`**. Abaixo, o resumo.

### Modelo

```text
Task     { id, title, area, when, dueDate?, time?, reminder?, estimate?, notes?, total?, done, completed, recurrence, routineId?, source?, externalId?, order, createdAt, updatedAt }
Routine  { id, name, icon, schedule, days?, items[], active }
User     { id, name, currentTaskId?, googleConnected }
Day      { date (YYYY-MM-DD, fuso do usuário), done, total }   // derivado das Tasks, não precisa tabela própria
```

### Endpoints propostos

| Método | Rota | Usado por |
|---|---|---|
| GET | `/me` | Eu |
| GET | `/today` | Hoje (tela inteira numa chamada: tarefas, "agora", contagens) |
| PUT | `/me/current-task` | Tocar na linha (escolhe o "agora") |
| GET | `/tasks?view=today\|upcoming&area` | Tarefas |
| POST | `/tasks` | Nova tarefa |
| PATCH | `/tasks/{id}` | Checkbox, edição, ações rápidas |
| DELETE | `/tasks/{id}` | Ações rápidas → Excluir |
| POST | `/tasks/{id}/step` · `/finish` · `/defer` | Modo foco, Hoje |
| POST | `/tasks/clear-completed` | Eu → Limpar concluídas (vira arquivar, ver P2 no mapeamento) |
| GET/POST/PATCH | `/routines`, `/routines/{id}` | Rotinas, Nova rotina |
| GET | `/days?from&to` | Faixa da semana: `{ date, done, total }` por dia |
| GET | `/days/{date}` | Resumo de um dia (tarefas daquele dia, passado ou futuro) |
| POST | `/integrations/google/connect` · `/sync` | Eu → Google Agenda |

### Ordem sugerida

1. **Persistência local primeiro** (antes da API): `@react-native-async-storage/async-storage` 2.2.0 (mesma versão do outro projeto) salvando o `state` do store. Resolve o "some no reload" sem depender do servidor.
2. CRUD de tarefas na API + camada `src/api.ts` com React Query (`@tanstack/react-query`) substituindo o `useReducer`.
3. Rotinas + job diário que gera as tarefas do dia.
4. `dueDate` real (substitui o rótulo "Quando?").
5. Google Agenda.
6. Notificações de horário (`expo-notifications`).

### Riscos de endpoint e rate limit (checar ao implementar)

- **Base URL nunca hardcoded.** Usar `EXPO_PUBLIC_API_URL` com valores separados para dev e prod. No celular físico, `localhost` aponta pro próprio aparelho: em dev, usar o IP do Mac na rede (`http://192.168.x.x:5025`) e a API escutando em `0.0.0.0`.
- **Sem chamadas em loop:** botões que mudam estado (Concluí uma, checkbox) devem fazer update otimista e uma única chamada; nada de refetch da lista inteira a cada toque.
- **429 / falhas:** retry com backoff exponencial só para GET; mutações com fila e reenvio quando a rede voltar.
- **Google Calendar API:** tem cota por usuário. Sincronizar sob demanda (abrir o app ou puxar pra atualizar) e via webhook (`watch`), nunca em polling curto. Token OAuth só no servidor, nunca no app.

---

## 4. Integração Google Agenda (planejada)

1. App abre o fluxo OAuth (`expo-auth-session` / `expo-web-browser`), API troca o code por token.
2. API lista eventos do dia e cria tarefas com `source: 'google'` e `externalId` (idempotente por `externalId`).
3. Eventos aparecem em **Com horário**; concluir no app não altera o evento no Google (somente leitura na v1).

---

## 5. Notificações

1. **Locais primeiro** (sem servidor): `expo-notifications` agenda no próprio aparelho o aviso de
   tarefas com horário e o início das rotinas. Funciona offline.
2. **Push depois, dentro da própria API** (não um serviço separado): app registra o Expo Push Token
   (`POST /devices`); um `BackgroundService` do .NET (ou Hangfire/Quartz) decide o que avisar e
   chama o Expo Push API (`https://exp.host/--/api/v2/push/send`), que entrega via APNs/FCM.
   Cuidados: envio em lote (≤ 100 por request), retry com backoff em 429, remover tokens com
   `DeviceNotRegistered`, access token do Expo só no servidor.
3. Serviço separado só se houver volume alto ou mais de um app consumindo.

## 6. Pendências visuais e de plataforma

| Item | Motivo | Prioridade |
|---|---|---|
| Fallback de blur no Android | Hoje é translúcido sem desfoque; avaliar `expo-blur` | Média |
| Haptics ao concluir atividade | `expo-haptics` não instalado; no Android cai pra vibração simples | Baixa |
| Modo escuro | App travado em claro (`userInterfaceStyle: light`) até ter tokens escuros | Média |
| Animação do contador no Modo foco | Hoje troca sem transição | Baixa |
| Escolher dias específicos na rotina | UI ainda não tem seletor de dias | Média |
| Ícone e splash do app | Ainda os do template Expo (splash já com fundo `#F4F4F3`) | Baixa |

## 7. Checklist de teste por botão

Rodar em **iOS (simulador iOS 26)** e **Android (emulador Pixel 7)** após cada mudança visual:

- [ ] Hoje: Começar foco; Depois; Ver tudo; checkbox; tocar linha; segurar linha/AGORA (feita, pendente, excluir, cancelar, voltar do Android); dias da semana + Voltar pra hoje; feitas no fim.
- [ ] Foco: X; Concluí uma até concluir; Depois; Finalizar; botão voltar do Android.
- [ ] Tarefas: calendário (Hoje ↔ Próximas); 4 filtros; checkbox; tocar linha abre foco; segurar linha; feitas no fim.
- [ ] Nova tarefa: X; arrastar pra fechar; − e + de atividades (limites 0 e 20); chips; Horário (Definir/Cancelar/Remover); Lembrete só com horário; Tempo estimado; Notas (Salvar/Apagar); Adicionar desabilitado sem título; teclado não cobre o botão.
- [ ] Rotinas: expandir; toggle; Nova rotina.
- [ ] Nova rotina: adicionar/remover item; Criar rotina desabilitado sem nome/itens.
- [ ] Eu: Google Agenda (alerta); Limpar concluídas (confirmar/cancelar); Restaurar exemplo.
- [ ] Tab bar: 4 abas + FAB; swipe lateral entre todas as abas (ida e volta).
- [ ] Animação: Depois / concluir / nova tarefa deslizam os itens; glass continua visível depois.
