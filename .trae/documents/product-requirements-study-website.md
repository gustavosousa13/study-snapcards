## 1. Visão Geral do Produto

Um site de estudos minimalista e moderno focado em ajudar estudantes a organizarem seu aprendizado através de cartões de estudo (flashcards) e planejamento semanal.

O produto resolve o problema da organização do estudo, permitindo que estudantes criem cartões interativos, organizem por disciplinas e planejem suas sessões de estudo semanalmente. O público-alvo são estudantes de todas as idades que buscam uma ferramenta simples e eficaz para otimizar seu aprendizado.

## 2. Funcionalidades Principais

### 2.1 Papéis de Usuário
| Papel | Método de Registro | Permissões Principais |
|------|---------------------|------------------|
| Estudante | Registro por email | Criar e estudar cartões, organizar biblioteca, planejar semana |
| Visitante | Acesso sem registro | Visualizar cartões públicos (limitado) |

### 2.2 Módulos de Funcionalidades

Nosso site de estudos consiste nas seguintes páginas principais:

1. **Página Inicial**: acesso imediato aos snap cards, navegação principal, visão geral do progresso
2. **Biblioteca**: lista de disciplinas/tópicos, organização por categorias, gestão de cartões
3. **Criador de Cartões**: interface para criar/editar flashcards, preview do cartão
4. **Planejador Semanal**: calendário interativo com drag-and-drop, visualização de sessões planejadas
5. **Sessão de Estudo**: interface fullscreen para estudar com cartões, controle de progresso

### 2.3 Detalhes das Páginas

| Nome da Página | Nome do Módulo | Descrição da Funcionalidade |
|-----------|-------------|---------------------|
| Página Inicial | Hero Section | Apresentação do produto com call-to-action para começar a estudar |
| Página Inicial | Snap Cards Rápidos | Acesso direto aos cartões mais recentes com um clique |
| Página Inicial | Navegação Principal | Menu minimalista com acesso às principais funcionalidades |
| Página Inicial | Estatísticas Rápidas | Visualização do progresso de estudo (cartões estudados, dias consecutivos) |
| Biblioteca | Lista de Disciplinas | Grid responsivo com todas as disciplinas cadastradas |
| Biblioteca | Cartões por Disciplina | Visualização organizada dos flashcards dentro de cada disciplina |
| Biblioteca | Barra de Busca | Busca rápida por disciplinas ou cartões específicos |
| Biblioteca | Ações em Massa | Selecionar múltiplos cartões para mover ou excluir |
| Criador de Cartões | Editor de Frente/Verso | Campos de texto para frente e verso do cartão com formatação básica |
| Criador de Cartões | Preview ao Vivo | Visualização em tempo real de como o cartão ficará |
| Criador de Cartões | Organização | Selecionar disciplina e adicionar tags para facilitar a busca |
| Planejador Semanal | Calendário Semanal | Visualização de 7 dias com horários disponíveis |
| Planejador Semanal | Drag-and-Drop | Arrastar disciplinas ou cartões para agendar sessões |
| Planejador Semanal | Duração das Sessões | Definir tempo de estudo para cada sessão agendada |
| Sessão de Estudo | Modo Cartão | Interface fullscreen mostrando frente do cartão com opção de virar |
| Sessão de Estudo | Controles de Navegação | Botões para próximo cartão, marcar como difícil/fácil |
| Sessão de Estudo | Progress Indicator | Barra mostrando quantos cartões foram estudados na sessão |
| Login/Cadastro | Formulário Simples | Email e senha com validação em tempo real |
| Login/Cadastro | Cadastro Rápido | Processo simplificado para criar conta em menos de 1 minuto |

## 3. Fluxo Principal do Usuário

### Fluxo do Estudante
O usuário chega na página inicial e imediatamente vê seus cartões de estudo mais recentes. Pode navegar para a biblioteca para explorar todas as disciplinas, criar novos cartões ou arrastar disciplinas para o planejador semanal. Durante a sessão de estudo, interage com os cartões em tela cheia e acompanha seu progresso.

```mermaid
graph TD
  A[Página Inicial] --> B[Biblioteca]
  A --> C[Sessão de Estudo Rápida]
  B --> D[Criar Novo Cartão]
  B --> E[Explorar Disciplinas]
  E --> C
  D --> E
  A --> F[Planejador Semanal]
  F --> E
  C --> G[Próximo Cartão]
  G --> H[Fim da Sessão]
  H --> A
```

## 4. Design da Interface

### 4.1 Estilo de Design
- **Cores Primárias**: Branco (#FFFFFF) e azul moderno (#3B82F6)
- **Cores Secundárias**: Cinza claro (#F3F4F6) e cinza escuro (#6B7280)
- **Estilo de Botões**: Arredondados com sombra suave, efeito hover sutil
- **Tipografia**: Fonte sans-serif moderna (Inter ou similar), tamanhos: 14px para texto, 16px para botões, 24px para títulos
- **Layout**: Baseado em cards com espaçamento generoso, navegação superior minimalista
- **Ícones**: Estilo line-art moderno, consistência visual em todo o site

### 4.2 Visão Geral do Design das Páginas

| Nome da Página | Módulo | Elementos de UI |
|-----------|-------------|-------------|
| Página Inicial | Hero Section | Background gradiente suave, título grande em negrito, subtítulo clean, CTA button primário azul |
| Página Inicial | Snap Cards | Grid de cards brancos com borda arredondada, sombra box leve, tamanho 300x200px, hover effect |
| Biblioteca | Grid de Disciplinas | Cards organizados em grid responsivo, cada card mostra título e número de cartões, ícone de disciplina |
| Criador de Cartões | Editor | Dois campos de texto lado a lado (frente/verso), toolbar simples para formatação, preview em tempo real |
| Planejador Semanal | Calendário | Grid de 7 colunas com headers coloridos, slots de tempo de 30min, visual drag-and-drop intuitivo |
| Sessão de Estudo | Cartão | Card centralizado grande (500x300px), botão flip suave com animação de 180 graus, fundo escuro |

### 4.3 Responsividade
O produto é mobile-first com adaptação para desktop. Em dispositivos móveis, o layout muda para navegação inferior, cards empilhados verticalmente e calendário semanal em formato de lista rolável. Touch otimizado com gestos de swipe para navegar entre cartões.