# StudySnap - Organize seus estudos com cartões interativos

Um site moderno e minimalista para estudantes organizarem seus estudos através de cartões de estudo (flashcards) e planejamento semanal.

## 🎯 Funcionalidades Principais

- **📚 Snap Cards**: Crie e estude com cartões interativos de formação dupla
- **📖 Biblioteca**: Organize seus cartões por disciplinas e temas
- **📅 Cronograma Semanal**: Planeje suas sessões de estudo com drag-and-drop
- **🎨 Design Minimalista**: Interface limpa e moderna com identidade visual consistente
- **📱 Responsivo**: Funciona perfeitamente em dispositivos móveis e desktop
- **🔐 Autenticação**: Sistema completo de login e registro de usuários

## 🚀 Tecnologias Utilizadas

- **Frontend**: React 18 + TypeScript + Vite
- **Estilização**: Tailwind CSS com design system customizado
- **Backend**: Supabase (BaaS - Backend as a Service)
- **Drag & Drop**: @dnd-kit para interações intuitivas
- **Ícones**: Lucide React para consistência visual
- **Roteamento**: React Router v6

## 📦 Instalação

1. **Clone o repositório**
   ```bash
   git clone <url-do-repositorio>
   cd site-snapcards
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente**
   ```bash
   cp .env.example .env
   ```
   
   Preencha as variáveis do Supabase no arquivo `.env`:
   ```
   VITE_SUPABASE_URL=sua_url_do_supabase
   VITE_SUPABASE_ANON_KEY=sua_chave_anon_do_supabase
   ```

4. **Configure o Supabase**
   - Crie um projeto no [Supabase](https://supabase.com)
   - Execute o SQL fornecido no arquivo de arquitetura técnica para criar as tabelas
   - Configure as políticas de segurança (RLS)

5. **Inicie o servidor de desenvolvimento**
   ```bash
   npm run dev
   ```

6. **Abra no navegador**
   ```
   http://localhost:5173
   ```

## 🎨 Design System

O projeto segue um design system minimalista com:

- **Cores Primárias**: Azul moderno (#3B82F6)
- **Cores Secundárias**: Tons de cinza suaves
- **Tipografia**: Inter (Google Fonts)
- **Espaçamento**: Sistema consistente de 8px grid
- **Bordas**: Arredondadas (12px padrão)
- **Sombras**: Efeitos sutis para profundidade

## 📋 Funcionalidades Detalhadas

### Página Inicial
- Dashboard com estatísticas rápidas
- Acesso imediato aos cartões recentes
- Visão geral do cronograma semanal
- Call-to-actions claros para principais ações

### Snap Cards
- Cartões com animação de flip suave
- Dificuldade ajustável (fácil, médio, difícil)
- Preview em tempo real durante criação
- Sistema de estudo com feedback visual

### Biblioteca
- Grid responsivo de disciplinas
- Visualização por lista ou cards
- Busca e filtros inteligentes
- Gestão organizada por temas

### Cronograma Semanal
- Interface drag-and-drop intuitiva
- Visualização clara de 7 dias
- Duração flexível das sessões
- Integração com disciplinas

## 🔧 Comandos Disponíveis

```bash
npm run dev          # Inicia servidor de desenvolvimento
npm run build        # Build para produção
npm run preview      # Preview do build de produção
npm run check        # Verifica tipos TypeScript
```

## 🌟 Próximas Melhorias

- [ ] Sistema de revisão espaçada (Spaced Repetition)
- [ ] Compartilhamento de cartões entre usuários
- [ ] Estatísticas detalhadas de progresso
- [ ] Modo offline com sincronização
- [ ] Exportação de cartões para PDF/Anki
- [ ] Gamificação com conquistas e metas

## 📞 Suporte

Para dúvidas ou sugestões, entre em contato através das issues do repositório.

## 📄 Licença

Este projeto está licenciado sob a licença MIT. Veja o arquivo LICENSE para mais detalhes.
