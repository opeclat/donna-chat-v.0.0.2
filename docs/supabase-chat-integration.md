# Integração Supabase e Funcionalidade de Chat

Este documento descreve em detalhes a integração do Supabase na aplicação Donna e a nova funcionalidade de chat com persistência de dados.

---

## 1. Variáveis de Ambiente

No frontend, o cliente Supabase é instanciado em `src/lib/supabase.ts` usando:

```ts
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
```

Adicione no `.env`:

```
NEXT_PUBLIC_SUPABASE_URL=https://<seu-projeto>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<sua-anon-key>
```

---

## 2. Esquema de Banco de Dados

As migrações criadas em `supabase/migrations/..._add_chats_and_messages.sql` definem:

```sql
-- Extensão para UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabelas de suporte
CREATE TABLE IF NOT EXISTS teams (...);
CREATE TABLE IF NOT EXISTS team_memberships (...);

-- Chats
CREATE TABLE IF NOT EXISTS chats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  scope TEXT NOT NULL CHECK (scope IN ('personal','team')),
  owner_id UUID NOT NULL REFERENCES auth.users(id),
  team_id UUID REFERENCES teams(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Mensagens
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  chat_id UUID NOT NULL REFERENCES chats(id),
  role TEXT NOT NULL CHECK (role IN ('user','assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
```

- `chats.title` guarda o nome humano do chat (pessoal ou de equipe).
- `messages` armazena todas as mensagens relacionadas a cada chat.

---

## 3. Migrations

Executar:

```bash
supabase migration new add_chats_and_messages
supabase db push --yes
```

O CLI do Supabase aplica incrementos sem sobrescrever o esquema existente.

---

## 4. Frontend

### 4.1 Cliente Supabase

Arquivo: `src/lib/supabase.ts`

```ts
// Funções principais de busca
export const getPersonalChats = async (userId: string) => {
  // Busca chats pessoais com mensagens
};

export const getTeamChats = async (userId: string) => {
  // 1. Busca membrias da equipe
  // 2. Filtra chats de equipe com base nos IDs
};
```

### 4.2 Fluxo de Carregamento

1. `src/app/chat/page.tsx` inicia o carregamento:
```tsx
useEffect(() => {
  const fetchChats = async () => {
    // Busca usuário autenticado
    // Chama getPersonalChats e getTeamChats
    // Atualiza estados personalChats e teamChats
  };
}, []);
```

2. `ChatLayout` recebe os chats e repassa para o componente principal:
```tsx
<ChatLayout personalChats={personalChats} teamChats={teamChats} />
```

3. `MainChat` gerencia o estado dos chats ativos e mensagens:
```tsx
useEffect(() => {
  if (activeChat) {
    setMessages(activeChat.messages.map(/* transforma para Message */));
  }
}, [activeChat]);
```
  1. Usuário atual via `supabase.auth.getUser()`.
  2. `personalChats` e `teamChats` com filtros por `owner_id` ou `team_id`.
  3. `messages` do `activeChat`.

### 4.3 Criação de Novo Chat

- Botão “Novo Chat” insere um registro em `chats` com um título padrão.
- Após inserção, adiciona o chat à lista local (`setPersonalChats` ou `setTeamChats`) e seleciona como `activeChat`.

### 4.4 Persistência de Mensagens

- Em `handleMessageSubmit`, salva:
  1. Mensagem do usuário no Supabase.
  2. Mensagem da IA (resultado do Genkit) no Supabase.
- Atualiza a lista de `messages` após cada fetch.

---

## 5. Nomes Editáveis

O campo `chats.title` armazena o nome do chat. Para permitir edição:

1. Expor um modal ou input inline quando o usuário clicar no título.  
2. Atualizar `chats.title` via `supabase.from('chats').update({ title: novoNome }).eq('id', chatId)`.  
3. Refletir a mudança em `personalChats` ou `teamChats` local.

---

## 6. Conclusão

Esta documentação serve como referência para:

- Configurar o Supabase CLI e aplicar migrations.  
- Integrar o SDK no frontend e reutilizar instância existente.  
- Modelar chats e mensagens com persistência completa.  
- Implementar nome editável de cada chat.

Mantenha este arquivo atualizado sempre que houver mudanças no esquema ou na lógica de chat.
