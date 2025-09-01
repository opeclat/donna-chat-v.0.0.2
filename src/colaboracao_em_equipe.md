# Guia de Implementação do Backend: Gestão de Equipe, Tempo e Tarefas

Este documento detalha as especificações técnicas para a implementação do backend da plataforma Donna, com foco nas funcionalidades de **gestão de tempo (ponto), status de equipe e gerenciamento de tarefas (Kanban)**. Ele serve como um guia para o engenheiro de software responsável por criar os endpoints e a lógica de negócios necessários.

---

## 1. Visão Geral da Funcionalidade

A página de "Gerenciar Equipe" foi reformulada para ser um centro de comando para a produtividade da equipe. O fluxo geral é:

1.  **Gestão de Ponto:** Usuários podem registrar o início e fim de seu expediente de trabalho, bem como pausas.
2.  **Status em Tempo Real:** A equipe pode visualizar quem está online, offline ou em pausa.
3.  **Gestão de Tarefas (Kanban):** Cada usuário tem um quadro Kanban pessoal para gerenciar suas tarefas, que é visível para a equipe. As tarefas podem ser movidas entre as colunas "A Fazer", "Em Andamento" e "Concluído".
4.  **Comunicação Rápida:** Um membro da equipe pode enviar uma notificação "push" para outro membro que esteja online.

---

## 2. Modelos de Dados (Sugestão)

Para suportar esta funcionalidade, sugerimos os seguintes modelos de dados:

**User:**
-   `userId` (PK)
-   `email` (Unique)
-   `name`
-   `passwordHash`
-   `teamId` (FK para Team)
-   `role` ('Admin', 'Membro')
-   `status` ('Online', 'Offline', 'Em Pausa') - *Campo novo*

**Team:**
-   `teamId` (PK)
-   `name`
-   `ownerId` (FK para User)

**TimeEntry (Registro de Ponto):** - *Novo Modelo*
-   `entryId` (PK)
-   `userId` (FK para User)
-   `type` ('INICIO_TRABALHO', 'FIM_TRABALHO', 'INICIO_PAUSA', 'FIM_PAUSA')
-   `timestamp` (datetime)

**Task (Tarefa Kanban):** - *Novo Modelo*
-   `taskId` (PK)
-   `userId` (FK para User)
-   `content` (string)
-   `status` ('A_FAZER', 'EM_ANDAMENTO', 'CONCLUIDO')
-   `order` (integer) - Para manter a ordem na coluna.
-   `createdAt` (datetime)

**TaskComment (Comentário da Tarefa):** - *Novo Modelo*
-   `commentId` (PK)
-   `taskId` (FK para Task)
-   `userId` (FK para User)
-   `content` (string)
-   `createdAt` (datetime)

---

## 3. Especificação dos Endpoints (API)

### 3.1. Gestão de Status e Ponto

#### `POST /api/team/time-entries`
-   **Propósito:** Registrar um evento de ponto (início/fim do trabalho ou pausa).
-   **Autenticação:** Requer token JWT.
-   **Request Body:**
    ```json
    {
      "type": "INICIO_TRABALHO" // ou "FIM_TRABALHO", "INICIO_PAUSA", "FIM_PAUSA"
    }
    ```
-   **Lógica do Backend:**
    1.  Criar um novo registro `TimeEntry`.
    2.  Atualizar o campo `status` do `User` correspondente.
-   **Resposta de Sucesso (200 OK):**
    ```json
    {
      "newStatus": "Online"
    }
    ```
-   **Ponto de Integração no Frontend:** Botões de controle de ponto no cabeçalho de `/team`.

#### `GET /api/team/status`
-   **Propósito:** Obter o status e os dados de ponto de todos os membros da equipe.
-   **Autenticação:** Requer token JWT.
-   **Resposta de Sucesso (200 OK):**
    ```json
    {
      "members": [
        { 
          "userId": "user_id_123", 
          "name": "Alice Silva", 
          "role": "Admin", 
          "status": "Online",
          "workStartTime": "2024-08-06T09:00:00-03:00" // Nulo se offline
        },
        { 
          "userId": "user_id_456", 
          "name": "Beto Costa", 
          "role": "Membro", 
          "status": "Em Pausa",
          "workStartTime": "2024-08-06T09:05:00-03:00"
        }
      ]
    }
    ```
-   **Ponto de Integração no Frontend:** Chamada ao carregar a página `/team` para popular o painel da equipe.

### 3.2. Gestão de Tarefas (Kanban)

#### `GET /api/users/{userId}/tasks`
-   **Propósito:** Obter todas as tarefas de um usuário específico.
-   **Autenticação:** Requer token JWT.
-   **Resposta de Sucesso (200 OK):**
    ```json
    {
      "tasks": [
        { "taskId": "task_1", "content": "Revisar contrato XYZ", "status": "EM_ANDAMENTO", "order": 1 },
        { "taskId": "task_2", "content": "Preparar petição inicial", "status": "A_FAZER", "order": 1 }
      ]
    }
    ```
-   **Ponto de Integração no Frontend:** `src/components/tasks/task-board.tsx` ao carregar ou ao selecionar um membro da equipe.

#### `POST /api/tasks`
-   **Propósito:** Criar uma nova tarefa.
-   **Autenticação:** Requer token JWT.
-   **Request Body:**
    ```json
    {
      "content": "Nova tarefa a ser feita"
    }
    ```
-   **Lógica do Backend:** A tarefa é criada com status "A_FAZER" e associada ao usuário autenticado.
-   **Resposta de Sucesso (201 Created):** Retorna o objeto da nova tarefa.
-   **Ponto de Integração no Frontend:** `src/components/tasks/task-board.tsx`.

#### `PUT /api/tasks/{taskId}`
-   **Propósito:** Atualizar uma tarefa (ex: mover para outra coluna ou editar conteúdo).
-   **Autenticação:** Requer token JWT.
-   **Request Body:**
    ```json
    {
      "status": "CONCLUIDO" // ou "content": "Conteúdo editado"
    }
    ```
-   **Ponto de Integração no Frontend:** Botões de ação nos cards de tarefa em `task-board.tsx`.

### 3.3. Comunicação

#### `POST /api/notify`
-   **Propósito:** Enviar uma notificação para um membro da equipe.
-   **Autenticação:** Requer token JWT.
-   **Request Body:**
    ```json
    {
      "recipientUserId": "user_id_456",
      "message": "Por favor, revise o documento XYZ." // Mensagem opcional
    }
    ```
-   **Lógica do Backend:**
    1.  Verificar se o destinatário está online.
    2.  Se sim, disparar um evento (via WebSockets, SSE, ou outro mecanismo de push) para o cliente do destinatário.
-   **Resposta de Sucesso (202 Accepted):**
    ```json
    {
      "message": "Notificação enviada."
    }
    ```
-   **Ponto de Integração no Frontend:** Botão "Notificar" no card de cada membro em `/team`.
