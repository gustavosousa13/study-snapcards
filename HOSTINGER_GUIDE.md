# Guia de Hospedagem na Hostinger (React + PHP + MySQL)

Este guia descreve passo a passo como hospedar o projeto **Study Snapcards** na Hostinger.

## 1. Visão Geral da Arquitetura
O projeto é uma **Single Page Application (SPA)** construída com **React** (Vite) que se comunica com uma API backend em **PHP** e banco de dados **MySQL**.
- **Frontend**: Arquivos estáticos gerados pelo build (`index.html`, `assets/*.js`, `assets/*.css`).
- **Backend**: Arquivos PHP na pasta `api/`.
- **Banco de Dados**: MySQL.

## 2. Pré-requisitos
- Conta na Hostinger com acesso ao **hPanel**.
- Domínio ou subdomínio configurado.
- Node.js instalado localmente (para gerar o build).

## 3. Passo a Passo

### Passo 1: Gerar o Build de Produção
No seu computador local (onde está o código):
1. Abra o terminal na pasta do projeto.
2. Execute o script de build fornecido:
   ```powershell
   .\build_for_hostinger.ps1
   ```
   Ou manualmente:
   ```bash
   npm run build
   # (Isso cria a pasta 'dist')
   Compress-Archive -Path dist\* -DestinationPath hostinger_deploy.zip -Force
   ```
3. Você terá um arquivo chamado `hostinger_deploy.zip` na raiz do projeto.

### Passo 2: Configurar o Banco de Dados na Hostinger
1. Acesse o **hPanel** da Hostinger.
2. Vá para **Bancos de Dados** > **Gerenciamento de Bancos de Dados**.
3. Crie um novo banco de dados MySQL:
   - **Nome do Banco de Dados**: Ex: `u123456789_snapcards`
   - **Usuário do Banco de Dados**: Ex: `u123456789_admin`
   - **Senha**: Crie uma senha forte e ANOTE-A.
4. Clique em **Criar**.
5. Após criar, clique em **Entrar no phpMyAdmin** ao lado do banco criado.

### Passo 3: Importar a Estrutura do Banco de Dados
1. No phpMyAdmin, selecione o banco de dados criado (no menu esquerdo).
2. Vá para a aba **Importar** (no topo).
3. Clique em **Escolher arquivo** e selecione o arquivo `database.sql` que está dentro da pasta `public` do seu projeto (ou extraia do zip se necessário).
4. Clique em **Executar** (no final da página).
   - Isso criará as tabelas `users`, `subjects`, `flashcards`, etc.

### Passo 4: Upload dos Arquivos
1. No hPanel, vá para **Arquivos** > **Gerenciador de Arquivos**.
2. Navegue até a pasta `public_html` (ou a pasta do seu subdomínio).
3. Delete qualquer arquivo padrão (como `default.php`) se houver.
4. Clique no ícone de **Upload** (seta para cima) e envie o arquivo `hostinger_deploy.zip`.
5. Clique com o botão direito no arquivo zip enviado e selecione **Extract** (Extrair).
   - Escolha extrair para a pasta atual (`.` ou deixe em branco).
6. Após extrair, você deve ver `index.html`, pasta `assets`, pasta `api`, etc.
7. (Opcional) Delete o arquivo zip para economizar espaço.

### Passo 5: Configurar a Conexão com o Banco de Dados
1. No Gerenciador de Arquivos, entre na pasta `api`.
2. Procure o arquivo `config.php`.
3. Crie um novo arquivo chamado `config.local.php` na mesma pasta (`api/`).
4. Cole o seguinte código no `config.local.php`, substituindo pelos seus dados da Hostinger:

```php
<?php
return [
  'DB_HOST' => 'localhost',
  'DB_NAME' => 'u123456789_snapcards', // Seu nome de banco
  'DB_USER' => 'u123456789_admin',    // Seu usuário de banco
  'DB_PASS' => 'SuaSenhaForte123!',   // Sua senha
  
  // Opcional: Configurações de OAuth se for usar Google/Facebook login
  'GOOGLE_CLIENT_ID' => '...',
  'GOOGLE_CLIENT_SECRET' => '...',
  // ...
];
```
5. Salve o arquivo.

### Passo 6: Verificar Permissões e Versão do PHP
1. No hPanel, vá para **Avançado** > **Configuração PHP**.
2. Certifique-se de que a versão do PHP é **8.0** ou superior (Recomendado) ou pelo menos 7.4.
3. Certifique-se de que as extensões `pdo_mysql` e `json` estão ativadas (geralmente vêm ativadas por padrão).

## 4. Testando
Acesse seu site (ex: `seusite.com`).
- A página inicial deve carregar.
- Tente fazer Login/Registro. Se funcionar, a conexão com o banco de dados está correta.
- Se o Login falhar com erro 500, verifique o `config.local.php` e os logs de erro do PHP no hPanel.
- Se ao recarregar a página em uma rota interna (ex: `/login`) der erro 404, verifique se o arquivo `.htaccess` foi enviado corretamente para a raiz (`public_html`).

## Solução de Problemas Comuns
- **Erro 404 em rotas**: O arquivo `.htaccess` é responsável por redirecionar tudo para o `index.html`. Verifique se ele está presente.
- **Erro de Conexão DB**: Verifique `api/config.local.php`. O host geralmente é `localhost` na Hostinger, mas confirme no painel.
- **Tela Branca**: Abra o Console do Desenvolvedor (F12) no navegador e veja se há erros de JavaScript ou rede (404/500).
