# Prompt para Recriar o Study Snapcards no Claude AI

Você atuará como um Engenheiro de Software Sênior especializado em React, TypeScript e PHP. Sua tarefa é recriar o projeto **Study Snapcards**, uma aplicação web de flashcards e planejamento de estudos.

O projeto original utiliza uma arquitetura híbrida com **Frontend em React (Vite)** e **Backend em PHP Puro** (para facilitar a hospedagem em servidores compartilhados como Hostinger).

Abaixo estão todas as especificações, estrutura de arquivos e código-fonte necessário.

---

## 1. Visão Geral e Arquitetura

**Objetivo**: Criar uma SPA (Single Page Application) onde estudantes podem criar baralhos de flashcards, estudar com repetição espaçada (manual) e planejar sua semana.

**Stack Tecnológico**:
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide React, @dnd-kit (para drag-and-drop).
- **Backend**: PHP 8.0+ (API REST simples), MySQL.
- **Autenticação**: Sessão PHP nativa + Contexto React.
- **Hospedagem Alvo**: Hostinger (Apache/LiteSpeed + MySQL).

---

## 2. Estrutura de Arquivos

Recrie a seguinte estrutura de diretórios e arquivos:

```text
/
├── public/
│   ├── api/                  # Backend PHP
│   │   ├── auth/
│   │   │   ├── login.php
│   │   │   ├── logout.php
│   │   │   ├── me.php
│   │   │   └── register.php
│   │   ├── config.php        # Conexão com Banco de Dados
│   │   ├── flashcards.php    # CRUD de Cartões
│   │   ├── study_sessions.php # CRUD de Sessões
│   │   └── subjects.php      # CRUD de Disciplinas
│   ├── .htaccess             # Roteamento para SPA e API
│   └── database.sql          # Schema do Banco de Dados
├── src/
│   ├── components/           # Componentes Reutilizáveis
│   │   ├── Navigation.tsx
│   │   ├── SnapCard.tsx
│   │   ├── SubjectCard.tsx
│   │   └── WeeklySchedule.tsx
│   ├── contexts/
│   │   └── AuthContext.tsx   # Gerenciamento de Estado de Autenticação
│   ├── lib/
│   │   ├── demoData.ts       # Dados mockados para modo demonstração
│   │   └── utils.ts          # Utilitários (cn para tailwind-merge)
│   ├── pages/                # Páginas da Aplicação
│   │   ├── CreateCard.tsx
│   │   ├── Home.tsx
│   │   ├── Library.tsx
│   │   ├── Login.tsx
│   │   ├── Profile.tsx
│   │   ├── Register.tsx
│   │   ├── Schedule.tsx
│   │   └── StudySession.tsx
│   ├── App.tsx               # Configuração de Rotas
│   └── main.tsx              # Ponto de entrada
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

---

## 3. Código Fonte Detalhado

Por favor, gere o código para os arquivos chave listados abaixo. Mantenha a lógica exata de funcionamento híbrido (Demo Mode vs Hostinger SQL Mode).

### 3.1 Configuração e Backend (PHP/SQL)

**`public/database.sql`**:
```sql
-- Copiar o conteúdo do arquivo database.sql fornecido anteriormente
-- Tabelas: users, subjects, flashcards, study_sessions
```

**`public/api/config.php`**:
```php
<?php
header('Content-Type: application/json');
// Implementar conexão PDO segura, leitura de variáveis de ambiente e função json() helper
// Incluir suporte para CORS se necessário (embora na mesma origem não precise)
?>
```

**`public/.htaccess`**:
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

### 3.2 Frontend Core (React/TS)

**`src/contexts/AuthContext.tsx`**:
- Deve gerenciar o estado `user`.
- Deve verificar `import.meta.env.VITE_USE_HOSTINGER_SQL`.
- Se `true`: fazer chamadas `fetch` para `/api/auth/...`.
- Se `false` (Demo): simular login com dados locais.

**`src/lib/demoData.ts`**:
- Incluir arrays estáticos `demoSubjects`, `demoCards`, `demoStudySessions` para permitir que o app funcione visualmente sem backend configurado.

### 3.3 Funcionalidades Específicas

1.  **Sessão de Estudo (`src/pages/StudySession.tsx`)**:
    - Interface de "Flashcard" que vira ao clicar.
    - Botões de feedback (Fácil, Médio, Difícil).
    - Lógica para embaralhar cartões ou seguir ordem.

2.  **Planejador Semanal (`src/pages/Schedule.tsx` e `WeeklySchedule.tsx`)**:
    - Uso de `@dnd-kit` para arrastar disciplinas para dias da semana.
    - Persistência via API (`/api/study_sessions.php`) ou estado local.

3.  **Biblioteca (`src/pages/Library.tsx`)**:
    - Listagem de baralhos (Subjects).
    - Filtro de busca.
    - Criação de novos baralhos e cartões.

---

## 4. Instruções de Estilo

- Use **Tailwind CSS** para todo o estilo.
- Design System:
    - Cores: `blue-600` (Primária), `gray-50` (Fundo).
    - Fontes: `Inter` (Google Fonts).
    - Ícones: `lucide-react`.
- Layout responsivo (Mobile First).

## 5. Variáveis de Ambiente (.env)

O projeto deve suportar:
```env
VITE_USE_HOSTINGER_SQL=true  # ou false para modo demo
VITE_ENABLE_OAUTH=false      # Futura implementação
```

---

**Solicitação**:
Com base nessas especificações, gere o código completo e funcional para recriar este projeto. Comece configurando a estrutura base e o backend, e depois avance para os componentes React.
