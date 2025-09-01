// src/ai/flows/smart-highlighting.ts
'use server';
/**
 * @fileOverview Este arquivo contém o fluxo de destaque inteligente para textos jurídicos.
 *
 * - smartHighlight - Uma função que recebe um texto jurídico e uma instrução de destaque.
 * - SmartHighlightInput - O tipo de entrada para a função smartHighlight.
 * - SmartHighlightOutput - O tipo de retorno para a função smartHighlight.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartHighlightInputSchema = z.object({
  legalText: z
    .string()
    .describe('O texto jurídico a ser analisado, possivelmente em formato HTML.'),
  highlightInstruction: z.string().describe('A instrução específica sobre o que destacar no texto.')
});
export type SmartHighlightInput = z.infer<typeof SmartHighlightInputSchema>;

const SmartHighlightOutputSchema = z.object({
  highlightedText: z
    .string()
    .describe('O texto jurídico com as seções solicitadas destacadas, preservando a formatação HTML original.'),
});
export type SmartHighlightOutput = z.infer<typeof SmartHighlightOutputSchema>;

export async function smartHighlight(input: SmartHighlightInput): Promise<SmartHighlightOutput> {
  return smartHighlightFlow(input);
}

const smartHighlightPrompt = ai.definePrompt({
  name: 'smartHighlightPrompt',
  input: {schema: SmartHighlightInputSchema},
  output: {schema: SmartHighlightOutputSchema},
  prompt: `Você é um assistente jurídico especialista. Sua tarefa é analisar o texto jurídico fornecido e destacar seções específicas com base na instrução recebida.

O texto de entrada pode conter tags HTML. Você deve preservar todas as tags HTML originais em sua saída.

Use markdown para destacar as seções importantes com ** (negrito). Siga estritamente a instrução fornecida.

Instrução de Destaque:
{{{highlightInstruction}}}

Texto Jurídico:
{{{legalText}}}`,
});

const smartHighlightFlow = ai.defineFlow(
  {
    name: 'smartHighlightFlow',
    inputSchema: SmartHighlightInputSchema,
    outputSchema: SmartHighlightOutputSchema,
  },
  async input => {
    const {output} = await smartHighlightPrompt(input);
    return output!;
  }
);
