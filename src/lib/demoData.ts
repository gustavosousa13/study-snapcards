// Demo data for showcasing the application without Supabase connection
export const demoSubjects = [
  {
    id: 'demo-subject-1',
    name: 'Matemática',
    color: '#3B82F6',
    card_count: 8,
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-subject-2',
    name: 'Português',
    color: '#10B981',
    card_count: 12,
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-subject-3',
    name: 'História',
    color: '#F59E0B',
    card_count: 30,
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-subject-4',
    name: 'Ciências',
    color: '#EF4444',
    card_count: 10,
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-subject-example',
    name: 'Lista de Exemplo',
    color: '#6366F1',
    card_count: 20,
    created_at: new Date().toISOString()
  }
]

export const demoCards = [
  {
    id: 'demo-card-1',
    front_content: 'Qual é a fórmula da área de um círculo?',
    back_content: 'A = πr² (Área = pi vezes o raio ao quadrado)',
    subject_id: 'demo-subject-1',
    difficulty: 'medium' as const,
    last_studied: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    created_at: new Date(Date.now() - 604800000).toISOString() // 7 days ago
  },
  {
    id: 'demo-card-2',
    front_content: 'O que é uma metáfora?',
    back_content: 'Figura de linguagem que compara duas coisas sem usar "como" ou "que"',
    subject_id: 'demo-subject-2',
    difficulty: 'easy' as const,
    last_studied: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
    created_at: new Date(Date.now() - 518400000).toISOString() // 6 days ago
  },
  {
    id: 'demo-card-3',
    front_content: 'Quando foi a Proclamação da República?',
    back_content: '15 de novembro de 1889',
    subject_id: 'demo-subject-3',
    difficulty: 'easy' as const,
    last_studied: null,
    created_at: new Date(Date.now() - 345600000).toISOString() // 4 days ago
  },
  {
    id: 'demo-card-4',
    front_content: 'Qual é a diferença entre mitose e meiose?',
    back_content: 'Mitose: divisão celular que produz células idênticas. Meiose: produz gametas com metade dos cromossomos',
    subject_id: 'demo-subject-4',
    difficulty: 'hard' as const,
    last_studied: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
    created_at: new Date(Date.now() - 432000000).toISOString() // 5 days ago
  },
  {
    id: 'demo-card-5',
    front_content: 'Qual é o valor de π (pi)?',
    back_content: 'Aproximadamente 3,14159',
    subject_id: 'demo-subject-1',
    difficulty: 'easy' as const,
    last_studied: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    created_at: new Date(Date.now() - 259200000).toISOString() // 3 days ago
  },
  {
    id: 'demo-card-6',
    front_content: 'O que é um verbo transitivo?',
    back_content: 'Verbo que precisa de complemento (objeto direto ou indireto) para fazer sentido',
    subject_id: 'demo-subject-2',
    difficulty: 'medium' as const,
    last_studied: null,
    created_at: new Date(Date.now() - 345600000).toISOString() // 4 days ago
  },
  // História - 30 cartões
  { id: 'history-card-1', front_content: 'Em que ano ocorreu a queda do Império Romano do Ocidente?', back_content: '476 d.C., quando Rômulo Augústulo foi deposto', subject_id: 'demo-subject-3', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-2', front_content: 'Quem foi o líder macedônio que conquistou vastos territórios até a Índia?', back_content: 'Alexandre, o Grande', subject_id: 'demo-subject-3', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-3', front_content: 'Qual revolução iniciou em 1789 na França?', back_content: 'A Revolução Francesa', subject_id: 'demo-subject-3', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-4', front_content: 'Quem foi o imperador responsável pela consolidação do Código Napoleônico?', back_content: 'Napoleão Bonaparte', subject_id: 'demo-subject-3', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-5', front_content: 'Em que ano começou a Primeira Guerra Mundial?', back_content: '1914', subject_id: 'demo-subject-3', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-6', front_content: 'Qual tratado pôs fim à Primeira Guerra Mundial?', back_content: 'Tratado de Versalhes (1919)', subject_id: 'demo-subject-3', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-7', front_content: 'Quem liderou a independência do Brasil em 1822?', back_content: 'Dom Pedro I', subject_id: 'demo-subject-3', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-8', front_content: 'O que foi a Revolução Industrial?', back_content: 'Transformação econômica e tecnológica iniciada no século XVIII, com mecanização da produção', subject_id: 'demo-subject-3', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-9', front_content: 'Quem foi o líder civil dos direitos nos EUA assassinado em 1968?', back_content: 'Martin Luther King Jr.', subject_id: 'demo-subject-3', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-10', front_content: 'Qual foi o evento que marcou o início da Segunda Guerra Mundial?', back_content: 'Invasão da Polônia pela Alemanha em 1939', subject_id: 'demo-subject-3', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-11', front_content: 'Quem foi o ditador italiano durante a Segunda Guerra Mundial?', back_content: 'Benito Mussolini', subject_id: 'demo-subject-3', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-12', front_content: 'Que conferência definiu a ordem internacional pós-1945?', back_content: 'Conferência de Yalta', subject_id: 'demo-subject-3', difficulty: 'hard' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-13', front_content: 'Quando ocorreu a queda do Muro de Berlim?', back_content: '1989', subject_id: 'demo-subject-3', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-14', front_content: 'Quem foi o navegador português que chegou à Índia em 1498?', back_content: 'Vasco da Gama', subject_id: 'demo-subject-3', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-15', front_content: 'Qual civilização construiu Machu Picchu?', back_content: 'Os Incas', subject_id: 'demo-subject-3', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-16', front_content: 'Quem foi o líder da Revolução Russa de 1917?', back_content: 'Vladimir Lênin', subject_id: 'demo-subject-3', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-17', front_content: 'Qual foi o período de intensa perseguição política no Brasil (1964–1985)?', back_content: 'Ditadura Militar', subject_id: 'demo-subject-3', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-18', front_content: 'Quem proclamou a Lei Áurea em 1888?', back_content: 'Princesa Isabel', subject_id: 'demo-subject-3', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-19', front_content: 'Qual foi a principal rota marítima usada por Colombo em 1492?', back_content: 'Atlântico, rumo oeste, partindo da Espanha', subject_id: 'demo-subject-3', difficulty: 'hard' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-20', front_content: 'O que foi o Iluminismo?', back_content: 'Movimento intelectual dos séculos XVII–XVIII que valorizou razão, ciência e liberdade', subject_id: 'demo-subject-3', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-21', front_content: 'Quem unificou a Alemanha em 1871?', back_content: 'Otto von Bismarck (com o Império Alemão)', subject_id: 'demo-subject-3', difficulty: 'hard' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-22', front_content: 'Qual foi a capital do Império Bizantino?', back_content: 'Constantinopla', subject_id: 'demo-subject-3', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-23', front_content: 'Quem foi o primeiro presidente do Brasil?', back_content: 'Deodoro da Fonseca', subject_id: 'demo-subject-3', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-24', front_content: 'Qual tratado dividiu o “Novo Mundo” entre Portugal e Espanha?', back_content: 'Tratado de Tordesilhas (1494)', subject_id: 'demo-subject-3', difficulty: 'hard' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-25', front_content: 'Quem foi a rainha inglesa durante a era elisabetana?', back_content: 'Rainha Elizabeth I', subject_id: 'demo-subject-3', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-26', front_content: 'O que foram as Cruzadas?', back_content: 'Expedições militares cristãs à Terra Santa entre os séculos XI e XIII', subject_id: 'demo-subject-3', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-27', front_content: 'Qual foi o regime político instaurado por Hitler?', back_content: 'Nazismo (Terceiro Reich)', subject_id: 'demo-subject-3', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-28', front_content: 'Quem liderou a independência do Haiti, primeira república negra?', back_content: 'Toussaint Louverture', subject_id: 'demo-subject-3', difficulty: 'hard' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-29', front_content: 'Quando ocorreu a Revolução de 1930 no Brasil?', back_content: '1930, levando Getúlio Vargas ao poder', subject_id: 'demo-subject-3', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'history-card-30', front_content: 'Que acontecimento marcou o início da Idade Moderna segundo alguns historiadores?', back_content: 'A queda de Constantinopla (1453) ou a viagem de Colombo (1492)', subject_id: 'demo-subject-3', difficulty: 'hard' as const, last_studied: null, created_at: new Date().toISOString() }
  ,
  { id: 'example-card-1', front_content: 'O que é um flashcard?', back_content: 'Cartão com pergunta de um lado e resposta do outro', subject_id: 'demo-subject-example', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-2', front_content: 'Qual o objetivo dos Snap Cards?', back_content: 'Ajudar na memorização com prática espaçada e repetição ativa', subject_id: 'demo-subject-example', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-3', front_content: 'O que significa repetição ativa?', back_content: 'Responder sem consultar, reforçando o aprendizado', subject_id: 'demo-subject-example', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-4', front_content: 'O que é espaçamento?', back_content: 'Estudar o conteúdo em intervalos ao longo do tempo', subject_id: 'demo-subject-example', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-5', front_content: 'Como organizar cartões por disciplina?', back_content: 'Criando listas para cada matéria e tema', subject_id: 'demo-subject-example', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-6', front_content: 'O que é uma sessão de estudo?', back_content: 'Período planejado para revisar cartões específicos', subject_id: 'demo-subject-example', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-7', front_content: 'Como marcar dificuldade?', back_content: 'Escolher entre Fácil, Médio ou Difícil após responder', subject_id: 'demo-subject-example', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-8', front_content: 'O que fazer se errar muitas vezes?', back_content: 'Estudar com maior frequência e revisar explicações', subject_id: 'demo-subject-example', difficulty: 'hard' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-9', front_content: 'Como criar bons cartões?', back_content: 'Perguntas claras e respostas curtas, objetivas', subject_id: 'demo-subject-example', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-10', front_content: 'Exemplo de pergunta objetiva', back_content: 'Defina célula: unidade básica da vida', subject_id: 'demo-subject-example', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-11', front_content: 'Como dividir grandes temas?', back_content: 'Criar múltiplos cartões e listas por subtópicos', subject_id: 'demo-subject-example', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-12', front_content: 'Vantagem de revisar diariamente', back_content: 'Consolida memória e reduz esquecimento', subject_id: 'demo-subject-example', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-13', front_content: 'O que é curva do esquecimento?', back_content: 'Perda de memória ao longo do tempo sem revisão', subject_id: 'demo-subject-example', difficulty: 'hard' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-14', front_content: 'Como usar a biblioteca?', back_content: 'Selecionar listas, criar e gerenciar cartões', subject_id: 'demo-subject-example', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-15', front_content: 'Como iniciar um estudo?', back_content: 'Abrir a lista e clicar em Estudar', subject_id: 'demo-subject-example', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-16', front_content: 'Quando usar modo aleatório?', back_content: 'Para variar ordem e evitar memorização sequencial', subject_id: 'demo-subject-example', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-17', front_content: 'O que registrar após cada cartão?', back_content: 'Grau de dificuldade para ajuste do espaçamento', subject_id: 'demo-subject-example', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-18', front_content: 'Como aproveitar melhor as sessões?', back_content: 'Sessões curtas, foco e intervalos regulares', subject_id: 'demo-subject-example', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-19', front_content: 'Boas práticas ao criar respostas', back_content: 'Diretas, sem ambiguidade, com palavras-chave', subject_id: 'demo-subject-example', difficulty: 'medium' as const, last_studied: null, created_at: new Date().toISOString() },
  { id: 'example-card-20', front_content: 'Como excluir uma lista?', back_content: 'Abra a Biblioteca, clique na lixeira e confirme', subject_id: 'demo-subject-example', difficulty: 'easy' as const, last_studied: null, created_at: new Date().toISOString() }
]

export const demoStudySessions = [
  {
    id: 'demo-session-1',
    subject_id: 'demo-subject-1',
    scheduled_date: new Date().toISOString().split('T')[0],
    start_time: '09:00',
    duration_minutes: 45,
    completed: true,
    subject: demoSubjects[0],
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-session-2',
    subject_id: 'demo-subject-2',
    scheduled_date: new Date().toISOString().split('T')[0],
    start_time: '14:00',
    duration_minutes: 30,
    completed: false,
    subject: demoSubjects[1],
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-session-3',
    subject_id: 'demo-subject-3',
    scheduled_date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // tomorrow
    start_time: '10:00',
    duration_minutes: 60,
    completed: false,
    subject: demoSubjects[2],
    created_at: new Date().toISOString()
  }
]

export const demoExampleSubject = {
  id: 'demo-subject-example',
  name: 'Lista de Exemplo',
  color: '#6366F1',
  card_count: 20,
  created_at: new Date().toISOString()
}