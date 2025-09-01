// src/ai/flows/agent-mode-plan-approval.ts
'use server';

/**
 * @fileOverview Implementa o fluxo do Modo Agente com aprovação de plano para tarefas legais complexas.
 *
 * - agentModePlanApproval - Uma função que orquestra o fluxo do modo agente com o fluxo de trabalho de aprovação.
 * - AgentModePlanApprovalInput - O tipo de entrada para a função agentModePlanApproval.
 * - AgentModePlanApprovalOutput - O tipo de retorno para a função agentModePlanApproval.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AgentModePlanApprovalInputSchema = z.object({
  taskDescription: z.string().describe('A descrição da tarefa jurídica a ser executada.'),
  model: z.string().describe('O modelo de IA a ser usado.'),
});
export type AgentModePlanApprovalInput = z.infer<typeof AgentModePlanApprovalInputSchema>;

const AgentModePlanApprovalOutputSchema = z.object({
  plan: z.string().describe('O plano detalhado gerado pelo agente para a tarefa jurídica.'),
  requiresApproval: z.boolean().describe('Indica se o plano requer aprovação do usuário antes da execução.'),
});
export type AgentModePlanApprovalOutput = z.infer<typeof AgentModePlanApprovalOutputSchema>;

export async function agentModePlanApproval(input: AgentModePlanApprovalInput): Promise<AgentModePlanApprovalOutput> {
  return agentModePlanApprovalFlow(input);
}

const prompt = ai.definePrompt({
  name: 'agentModePlanApprovalPrompt',
  input: {schema: AgentModePlanApprovalInputSchema},
  output: {schema: AgentModePlanApprovalOutputSchema},
  prompt: `Você é um especialista jurídico encarregado de criar um plano para a seguinte tarefa jurídica:

{{{taskDescription}}}

Crie um plano detalhado para esta tarefa. O plano deve incluir etapas e considerações específicas.

Determine se o plano requer aprovação com base na complexidade e no risco associado à tarefa. Se a tarefa for complexa ou envolver alto risco, defina requiresApproval como true; caso contrário, defina como false.`,
});

const agentModePlanApprovalFlow = ai.defineFlow(
  {
    name: 'agentModePlanApprovalFlow',
    inputSchema: AgentModePlanApprovalInputSchema,
    outputSchema: AgentModePlanApprovalOutputSchema,
  },
  async input => {
    const {output} = await prompt(input, { model: input.model });
    return output!;
  }
);
