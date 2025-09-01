# Guia de Implementação do Backend: Execução de Planos do Agente

Este documento fornece as diretrizes técnicas para que a equipe de backend possa implementar o webhook necessário para a execução de planos gerados pelo Modo Agente na plataforma Donna.

Atualmente, o frontend simula a aprovação do plano. O objetivo é substituir essa simulação por uma chamada real a um endpoint de backend que orquestrará a execução das tarefas.

---

## 1. Visão Geral do Fluxo (Integração Supabase)

1. **Configuração do Banco de Dados**:
   - Migrações do Supabase aplicadas via CLI
   - Tabelas: `chats`, `messages`, `teams`, `team_memberships`
   
2. **Fluxo de Execução**:
   1. Usuário submete tarefa no "Modo Agente"
   2. IA gera plano usando Genkit
   3. Frontend persiste plano no Supabase:
      ```typescript
      const { error } = await supabase
        .from('messages')
        .insert({
          chat_id: activeChat,
          content: planContent,
          role: 'assistant'
        });
      ```
   4. Usuário aprova/edita plano via modal
   5. Frontend atualiza registro no Supabase:
      ```typescript
      await supabase
        .from('messages')
        .update({ content: editedPlan })
        .eq('id', messageId);
      ```
   6. Webhook backend é acionado para processamento assíncrono
   7. Atualizações de status são salvas no Supabase para sincronização em tempo real

---

## 2. Ponto de Integração no Frontend

A chamada para o webhook deve ser adicionada no arquivo `src/components/chat/chat-layout.tsx`, dentro da função `confirmApproval`.

-   **Arquivo:** `src/components/chat/chat-layout.tsx`
-   **Função:** `confirmApproval(editedPlan: string)`

### Local Exato para Adicionar a Chamada:

Abaixo está o trecho de código relevante. A chamada `fetch` para o seu endpoint deve ser inserida onde indicado.

```typescript
// src/components/chat/chat-layout.tsx

// ... (imports e outras partes do componente)

  const confirmApproval = async (editedPlan: string) => { // A função deve ser `async`
    if(!messageToApprove) return;

    // TODO: Adicionar a chamada para o Webhook do Backend aqui!
    // ==========================================================
    try {
      /* Exemplo de chamada:
      const response = await fetch('URL_DO_SEU_WEBHOOK_AQUI', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Outros cabeçalhos, como de autenticação, se necessário
        },
        body: JSON.stringify({
          plan: editedPlan,
          chatId: activeChat, // Enviando um ID de contexto
          messageId: messageToApprove.id // E o ID da mensagem
        }),
      });

      if (!response.ok) {
        throw new Error(`Erro na execução do backend: ${response.statusText}`);
      }

      const result = await response.json();
      // Você pode usar o resultado para atualizar a UI, se necessário
      console.log('Backend respondeu:', result);
      */
      
      // A lógica abaixo pode ser mantida ou ajustada com base na resposta do backend.
      // Por exemplo, você pode querer esperar a confirmação do backend antes de mostrar "Plano Aprovado".
      setMessages(prev => prev.map(m => m.id === messageToApprove.id ? {
        ...m, 
        planApproved: true, 
        content: `${editedPlan}\n\n**[Plano Aprovado e em Execução...]**`,
        rawContent: editedPlan,
      } : m));

      toast({
          title: "Plano Aprovado",
          description: "O agente agora executará o plano. Você pode acompanhar o progresso em 'Minhas Tarefas'.",
      });

    } catch (error) {
      console.error("Falha ao contatar o webhook de execução:", error);
      toast({
          variant: "destructive",
          title: "Erro de Comunicação",
          description: "Não foi possível iniciar a execução do plano. Verifique o backend.",
      });
    } finally {
      setMessageToApprove(null);
    }
    // ==========================================================
  }

// ... (restante do componente)
```

---

## 3. Especificação do Webhook (API)

### Endpoint

O frontend fará uma requisição `POST` para um endpoint que você definirá.
**URL Sugerida:** `https://sua-api.com/v1/execute-plan`

### Formato da Requisição (Request Body)

O frontend enviará um objeto JSON com o seguinte formato:

```json
{
  "plan": "string",
  "chatId": "string",
  "messageId": "string"
}
```

**Detalhes dos Campos:**

-   `plan` (string, **obrigatório**): O conteúdo textual completo do plano, já editado e aprovado pelo usuário. O backend deve usar este texto como a fonte da verdade para as tarefas a serem executadas.
-   `chatId` (string, opcional mas recomendado): O ID da conversa ativa (ex: "Análise de Contrato"). Útil para o backend manter o contexto ou armazenar os resultados associados à conversa correta.
-   `messageId` (string, opcional mas recomendado): O ID único da mensagem que contém o plano. Pode ser usado para logs ou para evitar execuções duplicadas.

**Exemplo de Envio:**

```json
{
  "plan": "1. Analisar o contrato em anexo para identificar cláusulas de rescisão.\n2. Elaborar um resumo dos pontos identificados.\n3. Enviar o resumo por e-mail para o cliente.",
  "chatId": "Análise de Contrato",
  "messageId": "asst_1694541600000"
}
```

### Lógica do Backend (Recomendado)

1.  **Receber a Requisição:** Valide o corpo da requisição para garantir que o campo `plan` exista.
2.  **Processamento Assíncrono:** A execução de um plano pode ser demorada. O endpoint deve retornar uma resposta de sucesso **imediatamente** (ex: `202 Accepted`) para não bloquear a interface do usuário e iniciar o processamento em segundo plano (background job).
3.  **Parsear o Plano:** O backend deve interpretar o texto do plano para dividi-lo em tarefas individuais. Uma abordagem comum é tratar cada linha numerada como uma tarefa separada.
4.  **Execução Sequencial:** Processe cada tarefa em sequência, pois uma pode depender da anterior.
5.  **Log e Status:** Mantenha um registro do progresso da execução de cada tarefa.

### Formato da Resposta (Response Body)

Para a chamada inicial, uma resposta simples confirmando o recebimento é suficiente.

**Resposta de Sucesso (Exemplo):**

```json
{
  "status": "received",
  "executionId": "exec_abc123xyz"
}
```

**Detalhes dos Campos:**

-   `status` (string): Confirma que o plano foi recebido e a execução foi enfileirada.
-   `executionId` (string): Um ID único para esta execução. O frontend pode (no futuro) usar este ID para consultar o status da execução.

---

## 4. Implementação com Supabase Realtime

```typescript
// Configuração do canal de atualizações
const channel = supabase
  .channel('execution-status')
  .on(
    'postgres_changes',
    { event: 'UPDATE', schema: 'public', table: 'messages' },
    (payload) => {
      // Atualizar UI com novo status
      updateMessageStatus(payload.new);
    }
  )
  .subscribe();

// Exemplo de atualização de status
const updateExecution = async (messageId: string, status: string) => {
  await supabase
    .from('messages')
    .update({ status })
    .eq('id', messageId);
};
```

**Vantagens da abordagem:**
- Sincronização em tempo real sem necessidade de polling
- Histórico de execução persistido no banco de dados
- Integração direta com a tabela existente de mensagens
