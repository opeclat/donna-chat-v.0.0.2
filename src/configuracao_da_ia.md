# Configuração e Lógica da IA (Donna)

Este documento detalha a arquitetura da IA, onde os prompts estão localizados, como as interações com o LLM ocorrem e a lógica sequencial de cada funcionalidade. Entender essa estrutura é crucial para personalizar e estender as capacidades da IA.

---

## 1. Arquitetura Técnica e Framework de IA

A base de toda a funcionalidade de inteligência artificial da Donna é construída sobre o **Genkit**, um framework open-source do Google projetado para simplificar o desenvolvimento de aplicações com IA generativa.

-   **Arquivo de Configuração Central:** `src/ai/genkit.ts`
-   **Arquivo de Inicialização (Desenvolvimento):** `src/ai/dev.ts`
-   **Dependências Principais:** `genkit`, `@genkit-ai/googleai`, `@genkit-ai/next` (ver `package.json`).

### 1.1. Por que o Genkit foi escolhido?

O Genkit foi selecionado por várias razões estratégicas:

1.  **Estrutura Organizada:** Ele introduz o conceito de "Flows" (fluxos), que são funções estruturadas para executar tarefas de IA. Isso nos permite organizar cada funcionalidade (chat, agente, destaque) em arquivos separados e modulares, tornando o código mais limpo e fácil de manter.
2.  **Integração com Modelos:** Facilita a conexão com diferentes modelos de linguagem (LLMs), como o Gemini do Google. A configuração é centralizada, permitindo trocar ou atualizar modelos sem precisar reescrever a lógica da aplicação.
3.  **Tipagem e Schemas:** Com a integração com a biblioteca `zod`, o Genkit permite definir "schemas" (esquemas) de entrada e saída para os prompts. Isso força a IA a retornar dados em um formato JSON estruturado e previsível, evitando respostas de texto puro que são difíceis de processar. É assim que conseguimos, por exemplo, que o Modo Agente retorne um booleano `requiresApproval` junto com o `plan`.
4.  **Observabilidade:** O Genkit possui uma UI de desenvolvimento que permite inspecionar cada execução de fluxo, ver os inputs, os outputs e o tempo de execução, o que é fundamental para depurar e otimizar os prompts.
5.  **Pronto para Produção:** Sendo um framework robusto e com integração nativa com o Next.js (`@genkit-ai/next`), ele já oferece as ferramentas necessárias para escalar a aplicação.

### 1.2. Gerenciamento de Chaves de API

**A segurança é primordial.** As chaves de API do Google AI (necessárias para usar o Gemini) **não são** armazenadas diretamente no código.

-   **Arquivo de Variáveis de Ambiente:** `.env`
-   **Como funciona:**
    1.  No arquivo `.env` (que não é enviado para o controle de versão, como o Git), você deve adicionar sua chave: `GEMINI_API_KEY=SUA_CHAVE_AQUI`.
    2.  O Genkit, por meio do plugin `@genkit-ai/googleai`, é configurado para ler automaticamente essa variável de ambiente.
    3.  A biblioteca `dotenv` é usada no arquivo `src/ai/dev.ts` para carregar as variáveis do `.env` durante o desenvolvimento local.

Dessa forma, o código-fonte permanece seguro e livre de credenciais sensíveis.

### 1.3. Como o Genkit se Conecta às Funcionalidades

O Genkit atua como a "ponte" entre a nossa interface (componentes React) e o modelo de linguagem (LLM).

1.  **Fluxo (Flow):** Para cada funcionalidade (chat, agente, etc.), criamos um `flow` em `src/ai/flows/`. Um fluxo define a lógica, o prompt e os schemas de entrada/saída.
2.  **Server Action:** Em `src/lib/actions.ts`, criamos *Server Actions* que importam e executam esses fluxos. As Server Actions são funções que rodam exclusivamente no servidor, garantindo que a lógica da IA e as chaves de API nunca sejam expostas ao navegador do cliente.
3.  **Componente React:** O componente do frontend (ex: `chat-layout.tsx`) chama a Server Action correspondente, passando os dados do usuário (como a mensagem digitada).
4.  **Retorno Estruturado:** A Server Action executa o fluxo da IA, que retorna uma resposta estruturada (graças aos schemas `zod`). Essa resposta é então devolvida ao componente React para ser exibida na interface.

Este modelo garante uma separação clara de responsabilidades, segurança e um código bem organizado.

---

## 2. Interações no Chat Principal

A interface de chat é o principal ponto de interação do usuário. A lógica de comunicação com a IA é centralizada na *Server Action* `submitMessage`.

-   **Arquivo da Action:** `src/lib/actions.ts`
-   **Componente que chama a Action:** `src/components/chat/chat-layout.tsx` (dentro da função `handleMessageSubmit`)

### Lógica Sequencial Geral (Chat e Agente)

1.  O usuário digita uma mensagem na interface (`ChatInput`) e clica em "Enviar".
2.  A função `handleMessageSubmit` em `chat-layout.tsx` é acionada.
3.  Ela captura a mensagem, o modo selecionado (`'chat'` ou `'agent'`) e chama a *Server Action* `submitMessage(message, mode)`.
4.  A action `submitMessage`, por sua vez, atua como um **roteador**. Com base no modo, ela invoca o fluxo de IA correspondente (definido com Genkit).
5.  O fluxo de IA processa a solicitação e retorna uma resposta estruturada em JSON para a action.
6.  A action retorna essa resposta para o componente `chat-layout.tsx`.
7.  O componente atualiza o estado `messages`, removendo a mensagem de "Pensando..." e adicionando a resposta final da IA para ser exibida na tela.

---

### 2.1. Modo Chat (Consulta Geral)

Este é o modo padrão para conversas e perguntas diretas.

-   **Fluxo da IA:** `src/ai/flows/chat-mode.ts`
-   **Prompt da IA:** Dentro do arquivo acima, na constante `prompt`.

**Propósito:** Agir como uma assistente jurídica para fornecer respostas informativas a consultas gerais.

**Prompt de Sistema e Injeção de Dados:**
O `prompt` definido no Genkit usa uma sintaxe de template (Handlebars) para inserir os dados do objeto de entrada diretamente no texto que será enviado para o LLM.

```javascript
// Local: src/ai/flows/chat-mode.ts

const prompt = ai.definePrompt({
  // ...
  prompt: `Você é uma assistente jurídica com IA, projetada para fornecer respostas informativas a consultas jurídicas gerais.

Responda à seguinte consulta em formato markdown:

{{{query}}}
`,
});
```
A variável `{{{query}}}` é substituída pelo valor do campo `query` do objeto de entrada.

**Lógica e Código:**

1.  **Gatilho no Frontend:**
    -   Componente: `src/components/chat/chat-layout.tsx`
    -   O usuário seleciona "Modo Chat" e envia uma mensagem.

2.  **Chamada da Server Action:**
    -   A função `handleMessageSubmit` chama `submitMessage(message, 'chat')`.

3.  **Execução no Backend (`src/lib/actions.ts`):**
    -   A action `submitMessage` recebe `mode = 'chat'`.
    -   Ela invoca a função `chatMode({ query: message })` do fluxo de IA.

4.  **Processamento no Fluxo de IA (`src/ai/flows/chat-mode.ts`):**
    -   O `chatModeFlow` é executado com o input.
    -   Ele utiliza o `chatModePrompt`, que pega a consulta do usuário e a insere no lugar de `{{{query}}}`.
    -   O `ChatModeOutputSchema` força a IA a retornar um objeto JSON.

5.  **Formato dos Dados (JSON):**
    -   **Envio (Input):** O frontend, através da action, envia um objeto que corresponde ao `ChatModeInputSchema`.
        ```json
        {
          "query": "texto da mensagem do usuário"
        }
        ```
    -   **Retorno (Output):** A IA retorna um objeto JSON que corresponde ao `ChatModeOutputSchema`.
        ```json
        {
          "response": "texto da resposta em markdown"
        }
        ```

6.  **Retorno ao Frontend:**
    -   A action `submitMessage` retorna o objeto `{ type: 'chat', response: '...' }` para o `chat-layout.tsx`.

7.  **Interpretação e Renderização no Frontend:**
    -   A função `handleMessageSubmit` recebe o resultado.
    -   Como `result.type` é `'chat'`, ela cria uma nova mensagem de assistente com o conteúdo de `result.response`.
    -   O componente `Markdown` (`src/components/chat/markdown.tsx`) é usado para renderizar a string de resposta, convertendo a sintaxe markdown (como `**negrito**` e `- listas`) em HTML para exibição correta.

**Onde modificar:** Para alterar como a IA responde a perguntas gerais, edite o texto dentro do `prompt` no arquivo `src/ai/flows/chat-mode.ts`.

---

### 2.2. Modo Agente (Planejamento de Tarefas)

Este modo é projetado para tarefas mais complexas que exigem um plano de ação.

-   **Fluxo da IA:** `src/ai/flows/agent-mode-plan-approval.ts`
-   **Prompt da IA:** Dentro do arquivo acima, na constante `prompt`.

**Propósito:** Receber uma tarefa, criar um plano de ação detalhado e determinar se esse plano precisa de aprovação humana antes da execução.

**Prompt de Sistema e Injeção de Dados:**
```javascript
// Local: src/ai/flows/agent-mode-plan-approval.ts

const prompt = ai.definePrompt({
  // ...
  prompt: `Você é um especialista jurídico encarregado de criar um plano para a seguinte tarefa jurídica:

{{{taskDescription}}}

Crie um plano detalhado para esta tarefa. O plano deve incluir etapas e considerações específicas.

Determine se o plano requer aprovação com base na complexidade e no risco associado à tarefa. Se a tarefa for complexa ou envolver alto risco, defina requiresApproval como true; caso contrário, defina como false.`,
});
```
A variável `{{{taskDescription}}}` é substituída pela descrição da tarefa enviada pelo usuário.

**Lógica e Código:**

1.  **Gatilho no Frontend:**
    -   Componente: `src/components/chat/chat-layout.tsx`
    -   O usuário seleciona "Modo Agente" e descreve uma tarefa.

2.  **Chamada da Server Action:**
    -   `handleMessageSubmit` chama `submitMessage(message, 'agent')`.

3.  **Execução no Backend (`src/lib/actions.ts`):**
    -   A action `submitMessage` recebe `mode = 'agent'`.
    -   Ela invoca a função `agentModePlanApproval({ taskDescription: message })`.

4.  **Processamento no Fluxo de IA (`src/ai/flows/agent-mode-plan-approval.ts`):**
    -   O `agentModePlanApprovalFlow` é executado.
    -   O prompt instrui a IA a analisar a tarefa (injetada em `{{{taskDescription}}}`), criar um plano e decidir sobre a necessidade de aprovação.
    -   O `AgentModePlanApprovalOutputSchema` garante que a IA retorne um objeto JSON estruturado.

5.  **Formato dos Dados (JSON):**
    -   **Envio (Input):** O objeto enviado corresponde ao `AgentModePlanApprovalInputSchema`.
        ```json
        {
          "taskDescription": "descrição da tarefa pelo usuário"
        }
        ```
    -   **Retorno (Output):** A IA retorna um objeto que corresponde ao `AgentModePlanApprovalOutputSchema`.
        ```json
        {
          "plan": "texto do plano em markdown",
          "requiresApproval": true
        }
        ```
        (ou `false` para o campo `requiresApproval`).

6.  **Retorno ao Frontend:**
    -   A action `submitMessage` retorna o objeto `{ type: 'plan', plan: '...', requiresApproval: true/false }` para o `chat-layout.tsx`.

7.  **Interpretação e Renderização no Frontend:**
    -   A função `handleMessageSubmit` recebe o resultado.
    -   Como `result.type` é `'plan'`, ela cria uma nova mensagem de assistente com o conteúdo de `result.plan` e armazena o valor de `result.requiresApproval` no estado da mensagem.
    -   O componente `ChatMessage` (`src/components/chat/message.tsx`) verifica a propriedade `requiresApproval`. Se for `true` e o plano ainda não foi aprovado (`planApproved` é `false`), ele exibe o botão **"Aprovar Plano"**.
    -   Clicar neste botão abre o modal `ApprovalModal`. Dentro deste modal, o usuário pode **editar o plano em uma caixa de texto** antes de aprovar.

**Onde modificar:** Para ajustar os critérios de planejamento ou a sensibilidade para aprovação, edite o prompt no arquivo `src/ai/flows/agent-mode-plan-approval.ts`.

---

## 3. Interação no Editor de Documentos

O editor possui sua própria interação com a IA, focada em analisar e destacar o conteúdo do documento com base em funções personalizáveis.

-   **Fluxo da IA:** `src/ai/flows/smart-highlighting.ts`
-   **Action do Servidor:** `highlightText` em `src/lib/actions.ts`
-   **Componente Principal:** `src/components/editor/document-editor.tsx`

### 3.1. Destaque Inteligente (Funções Personalizadas)

**Propósito:** Permitir que o usuário execute análises personalizadas sobre o texto do editor, com base em instruções (prompts) que ele mesmo pode definir.

**Prompt de Sistema e Injeção de Dados:**
```javascript
// Local: src/ai/flows/smart-highlighting.ts

const smartHighlightPrompt = ai.definePrompt({
  // ...
  prompt: `Você é um assistente jurídico especialista. Sua tarefa é analisar o texto jurídico fornecido e destacar seções específicas com base na instrução recebida.

O texto de entrada pode conter tags HTML. Você deve preservar todas as tags HTML originais em sua saída.

Use markdown para destacar as seções importantes com ** (negrito). Siga estritamente a instrução fornecida.

Instrução de Destaque:
{{{highlightInstruction}}}

Texto Jurídico:
{{{legalText}}}`,
});
```
Aqui, a IA recebe duas variáveis: `{{{highlightInstruction}}}` (a instrução da função configurada pelo usuário) e `{{{legalText}}}` (o conteúdo HTML do editor).

**Lógica Sequencial:**

1.  **Gatilho no Frontend:**
    -   Componente: `src/components/editor/document-editor.tsx`
    -   O usuário clica em um dos botões de função na barra de ferramentas vertical (ex: "Função 1").

2.  **Chamada da Server Action:**
    -   A função `handleAnalysis` é chamada. Ela pega o conteúdo HTML do editor (`editor.getHTML()`) e a `instruction` associada à função clicada (que está no estado `prompts`).
    -   Ela chama a *Server Action* `highlightText(htmlContent, instruction)`.

3.  **Execução no Backend (`src/lib/actions.ts`):**
    -   A action `highlightText` invoca o fluxo `smartHighlight({ legalText: htmlContent, highlightInstruction: instruction })`.

4.  **Processamento no Fluxo de IA (`src/ai/flows/smart-highlighting.ts`):**
    -   O `smartHighlightPrompt` é executado. Ele instrui a IA a:
        -   Analisar o `legalText` (que pode conter HTML).
        -   Seguir estritamente a `highlightInstruction` fornecida pelo usuário.
        -   Usar a sintaxe de markdown `**texto**` para marcar as seções que devem ser destacadas.
        -   **Importante:** Preservar todas as tags HTML originais para não quebrar a formatação do documento.
    -   O `SmartHighlightOutputSchema` garante que o retorno seja um objeto JSON.

5.  **Formato dos Dados (JSON):**
    -   **Envio (Input):** O objeto enviado corresponde ao `SmartHighlightInputSchema`.
        ```json
        {
          "legalText": "<p>Conteúdo <strong>HTML</strong> do editor...</p>",
          "highlightInstruction": "Instrução da função configurada pelo usuário..."
        }
        ```
    -   **Retorno (Output):** A IA retorna um objeto que corresponde ao `SmartHighlightOutputSchema`.
        ```json
        {
          "highlightedText": "<p>Texto com <strong>**partes destacadas**</strong> e HTML preservado.</p>"
        }
        ```

6.  **Retorno ao Frontend:**
    -   A action `highlightText` retorna o objeto com `highlightedText` para o `document-editor.tsx`.

7.  **Interpretação e Renderização no Frontend:**
    -   A função `handleAnalysis` recebe o resultado.
    -   Ela pega a string `result.highlightedText` e usa uma expressão regular (`replace(/\*\*(.*?)\*\*/g, ...)` para converter as marcações `**texto**` em tags `<strong_>` com estilos CSS inline.
    -   A cor usada para o fundo e o texto do destaque é a cor associada à função que foi executada (`prompt.color`). Isso cria o efeito de destaque colorido.
    -   O HTML final, com os destaques aplicados, é injetado no painel "Análise da IA" para ser exibido ao usuário.

### 3.2. Configuração das Funções pelo Usuário

A personalização dos prompts do editor é gerenciada inteiramente no frontend.

-   **Arquivo:** `src/components/editor/document-editor.tsx`
-   **Estado:** `const [prompts, setPrompts] = useState<Prompt[]>(initialPrompts);`

**Lógica e Código:**
1.  O estado `initialPrompts` define os valores padrão para o título, a instrução e a cor de cada uma das três funções.
2.  Quando o usuário clica no ícone de engrenagem de uma função, o modal de configuração é aberto (`isConfigModalOpen`).
3.  O estado `editingPrompt` guarda os dados da função que está sendo editada.
4.  Qualquer alteração nos campos do modal (nome, prompt, cor) atualiza o estado `editingPrompt`.
5.  Ao salvar, a função `handleSavePrompt` atualiza o estado principal `prompts`, e as alterações são refletidas imediatamente na interface. A partir desse momento, qualquer nova análise com essa função usará a nova instrução.

**Onde modificar:** Para alterar os prompts *padrão* das funções, edite os objetos no array `initialPrompts` no arquivo `src/components/editor/document-editor.tsx`. A personalização pelo usuário já está implementada através do modal.
