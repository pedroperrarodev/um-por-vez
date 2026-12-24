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
| `entrar` *(planejada)* | Tela cheia, fora das abas | Só acessível deslogado (`Stack.Protected`). |
| `cadastro` *(planejada)* | Tela cheia, fora das abas | Idem. Link a partir de Entrar. |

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
| Seção **Com horário** (ordenada por hora) + "X de Y feita" | ✅ | ✅ | — |
| Seção **Quando der** (sem horário) | ✅ | ✅ | — |
| Linha **AGORA** (borda escura) | Abre o Modo foco | ✅ | — |
| Tocar numa linha pendente | Abre o Modo foco dela | ✅ | — |
| **Segurar** uma linha | Mesmo modal de ações rápidas (feita/pendente, excluir) | ✅ | `PATCH` / `DELETE /tasks/{id}`. |
| Checkbox | Conclui/desfaz | ✅ | `PATCH /tasks/{id}`. |
| Ordem das feitas | Feitas descem pro fim de cada seção, o resto mantém a ordem | ✅ | Servidor pode já devolver ordenado. |
| Origem "Google Agenda" na meta | Dado de exemplo | ⏳ | **Remover** — Google fora do escopo. |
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
| **Lembrete antes** (só com horário) | Na hora / 5 / 15 / 30 min / 1 h — **salva, mas ainda não notifica** | 🟡 | Push enviado pelo servidor (seção 5); local só como fallback, a confirmar. |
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
| Avatar + nome | Fixo "Pedro" | 🟡 | Nome do perfil logado (`GET /me`); edição depois (`PATCH /me`). |
| Card "feitas hoje" | Conta concluídas/total de hoje | ✅ | — |
| Card "rotinas ativas" | Conta rotinas ligadas | ✅ | — |
| **Google Agenda** | Mostra alerta "chega com a API" | ⏳ | **Remover** — fora do escopo. |
| **Limpar concluídas** | Confirma e remove concluídas | 🟡 | `POST /tasks/clear-completed`. Conflita com feitas como histórico — ver P2 no mapeamento. |
| **Restaurar exemplo** | Confirma e volta aos dados de exemplo | ✅ | Só em dev (`POST /dev/seed` no perfil logado); some em produção. |
| **Sair** *(planejado)* | — | ⏳ | Confirma → `POST /auth/logout`, apaga tokens e cache do perfil, cancela lembretes locais (se houver), vai pra Entrar. A sessão revogada leva o push token junto. |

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
> fases) em **`um-por-vez-api/docs/MAPEAMENTO.md`**. Abaixo, o resumo do que importa pro app.

**Multiusuário:** cada perfil tem suas tarefas, rotinas e dias. O app nunca manda `userId` — o
servidor sabe quem é pelo token. Fora do escopo: Google Agenda. Push pelo servidor entra como
serviço de notificações próprio (outbox, fila, worker), na última etapa — ver seção 7 do mapeamento.

### Modelo

```text
User     { id, name, email, timeZone, currentTaskId? }
Session  { id, userId, device, pushToken?, lastUsedAt, expiresAt (= lastUsedAt + 30 dias), revokedAt? }   // só servidor
Task     { id, userId, title, area, when, dueDate?, time?, reminder?, estimate?, notes?, total?, done, completed, recurrence, routineId?, order }
Routine  { id, userId, name, icon, schedule, days[], items[], active }
DayLog   { userId, date, total, done, items[] }   // foto do dia, gravada no fechamento
```

### Endpoints

| Método | Rota | Usado por |
|---|---|---|
| POST | `/auth/register` · `/auth/login` | Cadastro, Entrar |
| POST | `/auth/refresh` | Automático (access vencido / abrir o app) |
| POST | `/auth/logout` | Eu → Sair |
| PUT / DELETE | `/me/push-token` | Automático: após login/abertura com permissão; remove se a permissão for negada |
| GET | `/me` | Eu, saudação da Hoje |
| GET | `/today` | Hoje (tela inteira numa chamada: tarefas, "agora", contagens) |
| PUT | `/me/current-task` | Tocar na linha (escolhe o "agora") |
| GET | `/tasks?view=today\|upcoming&area` | Tarefas |
| GET | `/tasks/{id}` | Modo foco |
| POST | `/tasks` | Nova tarefa |
| PATCH | `/tasks/{id}` | Checkbox, ações rápidas |
| DELETE | `/tasks/{id}` | Ações rápidas → Excluir |
| POST | `/tasks/{id}/step` · `/finish` · `/defer` | Modo foco, Hoje |
| POST | `/tasks/clear-completed` | Eu → Limpar concluídas (vira arquivar, ver P2 no mapeamento) |
| GET/POST/PATCH | `/routines`, `/routines/{id}` | Rotinas, Nova rotina |
| GET | `/days?from&to` | Faixa da semana: `{ date, done, total }` por dia |
| GET | `/days/{date}` | Resumo de um dia (passado ou futuro) |
| POST | `/dev/seed` | Eu → Restaurar exemplo (só dev) |
| POST | `/dev/notify-me` | Testar push de ponta a ponta (só dev) |

### Ordem sugerida

1. API: estrutura base → banco → **auth e sessão** → tarefas por usuário (etapas 0–3 do sumário da API).
2. App: telas Entrar/Cadastro + sessão (seção 4) e troca do `useReducer` por `src/api.ts` com React Query.
3. Dias/histórico real (some o `seedHistory`).
4. Rotinas + job que gera as tarefas do dia.
5. Notificações: serviço na API; no app, push token, tocar na notificação abre a tarefa e fallback local se confirmado (seção 5).

### Riscos de endpoint e rate limit (checar ao implementar)

- **Base URL nunca hardcoded.** `EXPO_PUBLIC_API_URL` com valores separados pra dev e prod. No celular físico, `localhost` é o próprio aparelho: em dev usar o IP do Mac na rede (`http://192.168.x.x:5025`) e a API escutando em `0.0.0.0`. HTTP em dev exige exceção do ATS (iOS) e cleartext (Android); prod só HTTPS.
- **Sem chamadas em loop:** checkbox, "Concluí uma", "Depois" fazem update otimista e uma única chamada; nada de refetch da lista inteira a cada toque.
- **429 / falhas:** respeitar `Retry-After`; retry com backoff exponencial só pra GET; mutações em fila, em sequência (não paralelas), reenviadas quando a rede voltar.
- **Refresh único:** se várias chamadas tomarem 401 juntas, só uma faz `/auth/refresh` e as outras esperam. Com rotação de token, dois refresh simultâneos derrubam a sessão (o servidor trata como token roubado).
- **Login tem rate limit apertado** (5/min): a tela Entrar precisa mostrar "muitas tentativas, espere um pouco" no 429, sem botão que reenvia sozinho.

---

## 4. Conta e sessão (app)

| Item | Como |
|---|---|
| Telas | `entrar` e `cadastro` fora das abas. Root layout usa `Stack.Protected` (expo-router): logado vê as abas, deslogado vê só Entrar/Cadastro. |
| Fuso no cadastro | O app envia o fuso do celular em `timeZone`, sem perguntar. É ele que define quando o dia vira. |
| Tokens | `expo-secure-store` (Keychain no iOS, Keystore no Android). Nunca AsyncStorage. |
| Abrir o app | Tem refresh token salvo? Chama `/auth/refresh` → entra direto. 401 → apaga e mostra Entrar. Sem rede → entra com cache local e tenta de novo depois. |
| Sessão de 30 dias | Renovada a cada refresh. Quem abre o app pelo menos uma vez a cada 30 dias nunca é deslogado; 30 dias parado → próxima abertura cai em Entrar. |
| Access vencido no meio do uso | Cliente HTTP intercepta 401 → um único refresh → repete a chamada. Refresh falhou → deslogar. |
| Dados por perfil | Cache (React Query / persistência local) separado por `userId` e **apagado no Sair**. Trocar de conta no mesmo aparelho não mostra nada do perfil anterior. |
| Sair | Eu → Sair (confirma) → `/auth/logout` (revoga a sessão e o push token dela) → limpa tokens, cache e lembretes locais → Entrar. Se a chamada falhar (sem rede), desloga localmente mesmo assim. |
| Android | Voltar do sistema na tela Entrar fecha o app (não volta pra aba logada). |

---

## 5. Notificações (push pelo servidor)

O lembrete de tarefa com horário (`time - reminder`) e o início de rotina com horário chegam por
**push enviado pela API**: outbox → RabbitMQ → worker → Expo Push (detalhes na seção 7 do
mapeamento). Funciona com o app fechado e em qualquer aparelho logado. Lado do app:

- Pedir permissão de notificação só quando a pessoa definir o primeiro lembrete, não na abertura.
- Com permissão: `getExpoPushTokenAsync` (precisa de `projectId` do EAS e build de desenvolvimento;
  Expo Go não serve) → `PUT /me/push-token`. Repetir no login e na abertura (o token pode mudar).
- Permissão negada depois → `DELETE /me/push-token`.
- Android: criar o canal de notificação (ex.: "Lembretes") antes de receber o primeiro push.
- Tocar na notificação abre o Modo foco da tarefa (`data.taskId` no payload).
- Criar/editar/concluir/excluir tarefa não agenda nada no app: o servidor cuida (outbox).
- Sair → a sessão revogada leva o push token; o próximo perfil no aparelho não recebe aviso do anterior.

**Decisão a confirmar — fallback local:** manter `expo-notifications` local só quando estiver offline
ou sem push (ex.: agendou sem rede), cancelando o local quando a API confirmar. Alternativa: só push.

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
- [ ] Eu: Limpar concluídas (confirmar/cancelar); Restaurar exemplo; Sair (quando existir).
- [ ] Conta (quando existir): cadastrar; entrar; senha errada; 429 no login; fechar e abrir o app continua logado; sair limpa tudo; entrar com outro perfil não mostra dado do anterior; voltar do Android em Entrar.
- [ ] Notificações (quando existir): permissão pedida só no primeiro lembrete; push chega com app fechado; tocar abre o foco; editar horário não manda aviso duplicado; concluir antes cancela; sair para de receber.
- [ ] Tab bar: 4 abas + FAB; swipe lateral entre todas as abas (ida e volta).
- [ ] Animação: Depois / concluir / nova tarefa deslizam os itens; glass continua visível depois.
