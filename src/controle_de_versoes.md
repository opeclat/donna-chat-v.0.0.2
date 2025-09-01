
# Guia de Implementação do Backend: Controle de Versões e Salvamento

Este documento descreve as especificações técnicas para a implementação do backend da funcionalidade de salvamento e controle de versões (ramificações) de documentos na plataforma Donna.

---

## 1. Visão Geral da Funcionalidade

A funcionalidade permite que os usuários salvem seu trabalho no editor de documentos de forma manual ou automática e criem "ramificações" (versões nomeadas) de um documento para registrar marcos importantes ou criar linhas de trabalho paralelas.

O fluxo é o seguinte:
1.  **Carregamento:** O usuário seleciona um documento na barra lateral. O frontend solicita ao backend os dados completos desse documento.
2.  **Edição:** O usuário edita um documento no editor. O status no frontend muda para "não salvo".
3.  **Salvamento Manual:** O usuário clica em "Salvar". O conteúdo atual é enviado para o backend e persistido no documento principal.
4.  **Salvamento Automático:** Se ativado, o frontend envia o conteúdo para o backend em intervalos regulares.
5.  **Criação de Ramificação:** O usuário clica em "Criar Ramificação", fornece um nome, e o estado atual do documento é salvo pelo backend como uma nova ramificação (versão nomeada e imutável) associada ao documento principal.
6.  **Visualização:** O usuário pode ver a lista de ramificações do documento ativo. No futuro, poderá restaurar ou visualizar o conteúdo de uma ramificação.

---

## 2. Modelos de Dados (Sugestão)

Para suportar esta funcionalidade, sugerimos os seguintes modelos de dados:

**Document:**
-   `documentId` (PK)
-   `title` (string)
-   `currentContent` (JSON ou Text) - O conteúdo mais recente, "ao vivo".
-   `ownerId` (FK para User)
-   `teamId` (FK para Team, nullable)
-   `lastSavedAt` (datetime)
-   `createdAt` (datetime)

**DocumentBranch (Ramificação do Documento):**
-   `branchId` (PK)
-   `documentId` (FK para Document, indexado) - **Ligação essencial.**
-   `name` (string) - Nome da ramificação (ex: "Versão para cliente").
-   `content` (JSON ou Text) - O conteúdo do documento no momento da criação da ramificação.
-   `createdAt` (datetime)

**UserPreferences:**
-   `preferenceId` (PK)
-   `userId` (FK para User)
-   `autoSaveEnabled` (boolean)
-   `autoSaveInterval` (integer, em minutos) - (Futuro)

---

## 3. Especificação dos Endpoints (API)

### 3.1. Gerenciamento de Documentos

#### `GET /api/documents`
-   **Propósito:** Obter a lista de documentos para o usuário logado (para a barra lateral).
-   **Autenticação:** Requer token JWT.
-   **Resposta de Sucesso (200 OK):** Deve retornar uma lista de documentos sem o conteúdo completo, para uma carga rápida.
    ```json
    {
      "documents": [
        { "documentId": "doc1", "title": "Contrato de Locação - Cliente A", "lastEditedAt": "2024-08-05T14:00:00Z" },
        { "documentId": "doc2", "title": "Petição Inicial - Caso Y", "lastEditedAt": "2024-08-04T11:00:00Z" }
      ]
    }
    ```

#### `GET /api/documents/{documentId}`
-   **Propósito:** Obter os detalhes completos de um único documento, incluindo seu conteúdo e suas ramificações.
-   **Autenticação:** Requer token JWT.
-   **Lógica do Backend:**
    1. Buscar o documento pelo `documentId`.
    2. Buscar todas as `DocumentBranch` onde `documentId` corresponda.
    3. Combinar tudo em uma única resposta.
-   **Resposta de Sucesso (200 OK):**
    ```json
    {
        "documentId": "doc1",
        "title": "Contrato de Locação - Cliente A",
        "content": "<h1>Contrato...</h1><p>...</p>",
        "lastSavedAt": "2024-08-05T14:00:00Z",
        "branches": [
            { "branchId": "branch1a", "name": "Versão Inicial", "createdAt": "2024-08-02T10:00:00Z" },
            { "branchId": "branch2a", "name": "Rascunho com cláusulas de multa", "createdAt": "2024-08-04T15:30:00Z" }
        ]
    }
    ```
-   **Ponto de Integração no Frontend:** Chamado em `src/components/editor/document-editor.tsx` quando o usuário clica em um documento na lista para carregá-lo.

#### `PUT /api/documents/{documentId}`
-   **Propósito:** Salvar o conteúdo mais recente de um documento.
-   **Autenticação:** Requer token JWT.
-   **Request Body:**
    ```json
    {
      "content": "CONTEÚDO_HTML_OU_JSON_DO_EDITOR"
    }
    ```
-   **Lógica do Backend:**
    1.  Verificar se o usuário tem permissão para editar o `documentId`.
    2.  Atualizar o campo `currentContent` e `lastSavedAt` do documento.
-   **Resposta de Sucesso (200 OK):**
    ```json
    {
      "message": "Documento salvo com sucesso.",
      "lastSavedAt": "2024-08-05T14:05:00Z"
    }
    ```
-   **Ponto de Integração no Frontend:** `src/components/editor/document-editor.tsx` na função `handleSave`.

### 3.2. Gerenciamento de Ramificações

#### `POST /api/documents/{documentId}/branches`
-   **Propósito:** Criar uma nova ramificação (versão nomeada) de um documento.
-   **Autenticação:** Requer token JWT.
-   **Request Body:**
    ```json
    {
      "name": "Rascunho com revisão do cliente",
      "content": "CONTEÚDO_HTML_ATUAL_DO_EDITOR"
    }
    ```
-   **Lógica do Backend:**
    1.  Criar um novo registro `DocumentBranch` associado ao `documentId`.
    2.  O `content` do corpo da requisição é salvo no novo registro da ramificação.
-   **Resposta de Sucesso (201 Created):**
    ```json
    {
      "branchId": "branch3",
      "name": "Rascunho com revisão do cliente",
      "createdAt": "2024-08-05T14:10:00Z"
    }
    ```
-   **Ponto de Integração no Frontend:** `src/components/editor/document-editor.tsx` na função `handleCreateBranch`.

---

## 4. Fluxo de Execução Frontend-Backend

-   **Carregamento do Editor:** Ao carregar a página do editor, o frontend chama `GET /api/documents` para popular a lista na barra lateral. O primeiro documento da lista é carregado chamando `GET /api/documents/{documentId}`.
-   **Troca de Documento:** Quando o usuário clica em outro documento na lista, o frontend chama `GET /api/documents/{newDocumentId}` e atualiza o estado com os novos dados (conteúdo e ramificações).
-   **Salvamento:** O botão "Salvar" aciona `PUT /api/documents/{id}` com o conteúdo atual.
-   **Criação de Ramificação:** O usuário clica em "Criar Ramificação", digita um nome e confirma. O frontend envia `POST /api/documents/{id}/branches` com o nome e o conteúdo atual do editor. Após a confirmação, o frontend atualiza a lista de ramificações localmente ou refaz a chamada `GET /api/documents/{documentId}`.

    