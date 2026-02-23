## 1. Design da Arquitetura

```mermaid
graph TD
  A[Navegador do Usuário] --> B[Aplicação React + TypeScript]
  B --> C[Supabase Client SDK]
  C --> D[Supabase Auth]
  C --> E[Supabase Database]
  C --> F[Supabase Storage]

  subgraph "Camada de Frontend"
    B
  end

  subgraph "Camada de Serviços (Supabase)"
    D
    E
    F
  end
```

## 2. Descrição das Tecnologias

- **Frontend**: React@18 + TypeScript@5 + Vite@4
- **Estilização**: Tailwind CSS@3 + Headless UI
- **Backend**: Supabase (BaaS - Backend as a Service)
- **Drag-and-Drop**: @dnd-kit/core (biblioteca moderna e acessível)
- **Gerenciamento de Estado**: React Context + useReducer
- **Roteamento**: React Router@6
- **Ícones**: Lucide React (conjunto consistente e moderno)

## 3. Definições de Rotas

| Rota | Propósito |
|-------|---------|
| / | Página inicial com acesso rápido aos snap cards |
| /login | Página de autenticação do usuário |
| /register | Página de cadastro de novo usuário |
| /library | Biblioteca de disciplinas e cartões |
| /cards/new | Criar novo cartão de estudo |
| /cards/:id/edit | Editar cartão existente |
| /study/:id | Sessão de estudo com cartões específicos |
| /schedule | Planejador semanal de estudos |
| /profile | Perfil do usuário e configurações |

## 4. Definições de API

### 4.1 Autenticação (via Supabase)

```typescript
// Tipos de autenticação
interface User {
  id: string
  email: string
  name: string
  created_at: string
  updated_at: string
}

interface AuthResponse {
  user: User | null
  session: Session | null
  error: AuthError | null
}
```

### 4.2 Operações de Cartões

```typescript
interface Flashcard {
  id: string
  front_content: string
  back_content: string
  subject_id: string
  user_id: string
  difficulty: 'easy' | 'medium' | 'hard'
  last_studied: string | null
  created_at: string
  updated_at: string
}

interface Subject {
  id: string
  name: string
  color: string
  user_id: string
  card_count: number
  created_at: string
}
```

### 4.3 Agendamento de Estudos

```typescript
interface StudySession {
  id: string
  user_id: string
  subject_id: string
  scheduled_date: string
  duration_minutes: number
  completed: boolean
  created_at: string
}

interface ScheduleItem {
  id: string
  subject_id: string
  day_of_week: 0 | 1 | 2 | 3 | 4 | 5 | 6 // 0 = Domingo
  start_time: string // HH:MM format
  duration_minutes: number
}
```

## 5. Diagrama de Arquitetura do Servidor

```mermaid
graph TD
  A[Cliente / Frontend] --> B[Supabase Auth]
  B --> C[Supabase Database]
  B --> D[Supabase Storage]
  
  subgraph "Serviços Supabase"
    B
    C
    D
  end
  
  subgraph "Regras de Segurança (RLS)"
    E[Políticas de Acesso]
    F[Verificações de Permissão]
  end
  
  C --> E
  C --> F
```

## 6. Modelo de Dados

### 6.1 Definição do Modelo de Dados

```mermaid
erDiagram
  USERS ||--o{ SUBJECTS : creates
  USERS ||--o{ FLASHCARDS : creates
  USERS ||--o{ STUDY_SESSIONS : schedules
  SUBJECTS ||--o{ FLASHCARDS : contains
  SUBJECTS ||--o{ STUDY_SESSIONS : scheduled_for

  USERS {
    uuid id PK
    string email UK
    string name
    timestamp created_at
    timestamp updated_at
  }
  
  SUBJECTS {
    uuid id PK
    string name
    string color
    uuid user_id FK
    timestamp created_at
  }
  
  FLASHCARDS {
    uuid id PK
    string front_content
    string back_content
    uuid subject_id FK
    uuid user_id FK
    string difficulty
    timestamp last_studied
    timestamp created_at
    timestamp updated_at
  }
  
  STUDY_SESSIONS {
    uuid id PK
    uuid user_id FK
    uuid subject_id FK
    date scheduled_date
    integer duration_minutes
    boolean completed
    timestamp created_at
  }
```

### 6.2 Linguagem de Definição de Dados (DDL)

```sql
-- Tabela de usuários (gerenciada pelo Supabase Auth)
-- As tabelas abaixo são criadas no schema public

-- Tabela de disciplinas/subjects
CREATE TABLE subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    color VARCHAR(7) DEFAULT '#3B82F6',
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de flashcards
CREATE TABLE flashcards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    front_content TEXT NOT NULL,
    back_content TEXT NOT NULL,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    difficulty VARCHAR(10) DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
    last_studied TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de sessões de estudo
CREATE TABLE study_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    scheduled_date DATE NOT NULL,
    start_time TIME,
    duration_minutes INTEGER DEFAULT 30 CHECK (duration_minutes > 0),
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX idx_subjects_user_id ON subjects(user_id);
CREATE INDEX idx_flashcards_user_id ON flashcards(user_id);
CREATE INDEX idx_flashcards_subject_id ON flashcards(subject_id);
CREATE INDEX idx_study_sessions_user_id ON study_sessions(user_id);
CREATE INDEX idx_study_sessions_scheduled_date ON study_sessions(scheduled_date);

-- Políticas de segurança (Row Level Security)
-- Permitir leitura pública de dados básicos (anon role)
GRANT SELECT ON subjects TO anon;
GRANT SELECT ON flashcards TO anon;

-- Permitir acesso completo para usuários autenticados
GRANT ALL PRIVILEGES ON subjects TO authenticated;
GRANT ALL PRIVILEGES ON flashcards TO authenticated;
GRANT ALL PRIVILEGES ON study_sessions TO authenticated;

-- Políticas RLS para segurança
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;

-- Usuários só podem ver seus próprios dados
CREATE POLICY "Users can view own subjects" ON subjects
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own subjects" ON subjects
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own flashcards" ON flashcards
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own flashcards" ON flashcards
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own study sessions" ON study_sessions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own study sessions" ON study_sessions
    FOR ALL USING (auth.uid() = user_id);
```

### 6.3 Configurações de Desenvolvimento

```typescript
// Configuração do Supabase Client
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  global: {
    headers: {
      'x-application-name': 'study-website',
    },
  },
})

// Hook customizado para autenticação
export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
    }

    getUser()

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null)
      }
    )

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [])

  return { user, loading }
}
```