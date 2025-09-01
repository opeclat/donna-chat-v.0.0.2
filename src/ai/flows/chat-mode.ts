'use server';

/**
 * @fileOverview Um agente de IA para consultas jurídicas gerais no modo de chat.
 *
 * - chatMode - Uma função que lida com o processo do modo de chat.
 * - ChatModeInput - O tipo de entrada para a função chatMode.
 * - ChatModeOutput - O tipo de retorno para a função chatMode.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatModeInputSchema = z.object({
  query: z.string().describe('A consulta jurídica do usuário.'),
  model: z.string().describe('O modelo de IA a ser usado.'),
});
export type ChatModeInput = z.infer<typeof ChatModeInputSchema>;

const ChatModeOutputSchema = z.object({
  response: z.string().describe('A resposta informativa em formato markdown.'),
});
export type ChatModeOutput = z.infer<typeof ChatModeOutputSchema>;

export async function chatMode(input: ChatModeInput): Promise<ChatModeOutput> {
  return chatModeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatModePrompt',
  input: {schema: ChatModeInputSchema},
  output: {schema: ChatModeOutputSchema},
  prompt: `Você é uma assistente jurídica com IA, projetada para fornecer respostas informativas a consultas jurídicas gerais.

Responda à seguinte consulta em formato markdown:

{{{query}}}
`,
});

const chatModeFlow = ai.defineFlow(
  {
    name: 'chatModeFlow',
    inputSchema: ChatModeInputSchema,
    outputSchema: ChatModeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input, { model: input.model });
    return output!;
  }
);
