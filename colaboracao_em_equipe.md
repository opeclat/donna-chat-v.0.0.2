# Guia de Implementação do Backend: Colaboração em Equipe

Este documento detalha as especificações técnicas para a implementação do backend da funcionalidade de múltiplos usuários e equipes na plataforma Donna. Ele serve como um guia para o engenheiro de software responsável por criar os endpoints e a lógica de negócios necessários.

---

## 1. Visão Geral da Funcionalidade

A funcionalidade de colaboração permite que usuários criem e gerenciem equipes. Membros da mesma equipe podem compartilhar recursos, como conversas de chat, para trabalhar de forma colaborativa.

O fluxo geral é:
1.  **Autenticação:** Usuários acessam a plataforma através de uma página de login.
2.  **Gerenciamento de Equipe:** Um usuário (Admin) pode convidar outros usuários para sua equipe via e-mail.
3.  **Aceite de Convite:** O usuário convidado aceita o convite e se torna membro da equipe.
4.  **Compartilhamento de Recursos:** Membros da equipe podem visualizar e interagir com recursos compartilhados (atualmente, chats).

---

## 2. Modelos de Dados (Sugestão)

Para suportar esta funcionalidade, sugerimos os seguintes modelos de dados no seu banco de dados:

**User:**
- `id` (UUID PK)
- `email` (Unique)
- `created_at` (timestamp)
- `updated_at` (timestamp)

**Team:**
- `id` (UUID PK)
- `name` (text)
- `owner_id` (UUID FK para User)
- `created_at` (timestamp)

**Team Membership:**
- `id` (UUID PK)
- `team_id` (UUID FK para Team)
- `user_id` (UUID FK para User)
- `role` ('admin', 'member')
- `created_at` (timestamp)

**Chat:**
- `id` (UUID PK)
- `title` (text)
- `user_id` (UUID FK para User)
- `team_id` (UUID FK para Team nullable)
- `scope` ('personal', 'team')
- `created_at` (timestamp)

**Message:**
- `id` (UUID PK)
- `chat_id` (UUID FK para Chat)
- `content` (text)
- `role` ('user', 'assistant')
- `created_at` (timestamp)

---

## 3. Especificação dos Endpoints (API)

### 3.1. Autenticação

#### `POST /api/auth/login`
-   **Propósito:** Autenticar um usuário.
-   **Request Body:**
    ```json
    {
      "email": "user@example.com",
      "password": "user_password"
    }
    ```
-   **Resposta de Sucesso (200 OK):**
    ```json
    {
      "token": "JWT_AUTH_TOKEN",
      "user": {
        "userId": "user_id_123",
        "name": "Legal Eagle",
        "email": "user@example.com",
        "teamId": "team_id_abc",
        "role": "Admin"
      }
    }
    ```
-   **Ponto de Integração no Frontend:** `src/app/login/page.tsx` na função `handleLogin`.

### 3.2. Gerenciamento de Equipe (Supabase)

#### `GET /api/team`
- **Supabase Integration:**
  ```typescript
  const { data, error } = await supabase
    .from('teams')
    .select(`
      *,
      members:team_memberships(
        user:users(*),
        role
      ),
      invites:invites(*)
    `)
    .eq('owner_id', userId);
  ```
-   **Propósito:** Obter informações da equipe do usuário autenticado, incluindo membros e convites pendentes.
-   **Autenticação:** Requer token JWT.
-   **Resposta de Sucesso (200 OK):**
    ```json
    {
      "teamId": "team_id_abc",
      "name": "Escritório de Advocacia XYZ",
      "members": [
        { "userId": "user_id_123", "name": "Alice Silva", "email": "alice@example.com", "role": "Admin" },
        { "userId": "user_id_456", "name": "Beto Costa", "email": "beto@example.com", "role": "Membro" }
      ],
      "pendingInvites": [
        { "inviteId": "invite_1", "email": "carla@example.com", "status": "Pendente", "date": "2024-08-01T10:00:00Z" },
        { "inviteId": "invite_2", "email": "daniel@example.com", "status": "Pendente", "date": "2024-07-30T15:00:00Z" }
      ]
    }
    ```
-   **Ponto de Integração no Frontend:** `src/app/team/page.tsx`. A página deve fazer essa chamada ao carregar para popular os dados.

#### `POST /api/team/invites`
-   **Propósito:** Convidar um novo usuário para a equipe.
-   **Autenticação:** Requer token JWT. O usuário deve ser Admin.
-   **Request Body:**
    ```json
    {
      "email": "novo.membro@example.com"
    }
    ```
-   **Lógica do Backend:**
    1.  Verificar se o email convidado já pertence a uma equipe.
    2.  Verificar se já existe um convite pendente para este e-mail.
    3.  Criar um novo registro `Invite` com status 'Pendente'.
    4.  (Opcional) Enviar um e-mail de notificação para o usuário convidado.
-   **Resposta de Sucesso (201 Created):**
    ```json
    {
      "inviteId": "invite_3",
      "email": "novo.membro@example.com",
      "status": "Pendente"
    }
    ```
-   **Ponto de Integração no Frontend:** `src/app/team/page.tsx` na função `handleInvite`.

### 3.3. Compartilhamento de Chats

#### `GET /api/chats`
- **Supabase Implementation:**
  ```typescript
  const { data, error } = await supabase
    .from('chats')
    .select('*')
    .or(`user_id.eq.${userId},team_id.eq.${teamId}`)
    .order('created_at', { ascending: false });
  ```
- **Realtime Updates:**
  ```typescript
  const subscription = supabase
    .channel('chats')
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'chats'
    }, handleChatUpdate)
  ```
-   **Resposta de Sucesso (200 OK):**
    ```json
    {
      "chats": [
        { "chatId": "chat_1", "title": "Análise de Contrato Pessoal" },
        { "chatId": "chat_2", "title": "Pesquisa de Jurisprudência" }
      ]
    }
    ```
-   **Ponto de Integração no Frontend:** `src/components/chat/chat-layout.tsx`. A lógica de `activeChat` e a lista de histórico devem ser alimentadas por esta API, sendo recarregadas quando o seletor de escopo (Pessoal/Equipe) é alterado.

---

## 4. Fluxo de Execução e Lógica

-   **Login:** O frontend armazena o token JWT (por exemplo, em `localStorage` ou `cookies`) e o envia no cabeçalho `Authorization: Bearer <token>` de todas as requisições subsequentes.
-   **Interface Principal:** Após o login, o frontend redireciona para `/chat`. O componente `chat-layout.tsx` deve ser modificado para buscar os dados dos chats (pessoais por padrão) da API.
-   **Página de Equipe:** A página `/team` busca os dados da equipe para exibir membros e convites. A ação de convidar um novo membro aciona a chamada `POST` correspondente.

Esta documentação fornece uma base sólida para a construção do backend. Ela pode ser expandida conforme novas necessidades de negócio surjam.
