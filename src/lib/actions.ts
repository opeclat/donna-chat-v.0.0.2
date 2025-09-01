'use server';

import { agentModePlanApproval } from '@/ai/flows/agent-mode-plan-approval';
import { chatMode } from '@/ai/flows/chat-mode';
import { smartHighlight } from '@/ai/flows/smart-highlighting';

/**
 * Roteador principal para interações com a IA a partir do chat.
 * Com base no modo selecionado ('chat' ou 'agent'), invoca o fluxo de IA correspondente.
 */
export async function submitMessage(
  message: string,
  mode: 'chat' | 'agent',
  model: string
) {
  'use server';
  try {
    if (mode === 'agent') {
      const result = await agentModePlanApproval({ taskDescription: message, model });
      return { type: 'plan', ...result };
    } else {
      const result = await chatMode({ query: message, model });
      return { type: 'chat', ...result };
    }
  } catch (error) {
    console.error('Erro em submitMessage:', error);
    return { error: 'Ocorreu um erro ao processar sua solicitação.' };
  }
}

/**
 * Server Action para acionar a análise de destaque inteligente no editor.
 * Invoca o fluxo de IA 'smartHighlight' com o texto e a instrução fornecida.
 */
export async function highlightText(text: string, instruction: string) {
  'use server';
  try {
    const result = await smartHighlight({ legalText: text, highlightInstruction: instruction });
    return result;
  } catch (error) {
    console.error('Erro em highlightText:', error);
    return { error: 'Ocorreu um erro ao destacar o texto.' };
  }
}
