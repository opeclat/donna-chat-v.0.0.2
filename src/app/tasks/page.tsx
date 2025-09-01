
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, FileText, CheckCircle, Clock, AlertCircle, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const mockTasks = [
  {
    id: 'task_001',
    name: 'Análise de Contrato de Locação',
    submittedAt: '2024-07-29T10:30:00Z',
    status: 'Concluído',
    tasks: [
      { description: 'Identificar cláusulas de rescisão', status: 'Concluído' },
      { description: 'Verificar multas contratuais', status: 'Concluído' },
      { description: 'Elaborar resumo para o cliente', status: 'Concluído' },
    ],
    finalDocumentUrl: '/editor',
    notes: 'O contrato apresenta uma cláusula de rescisão antecipada com multa de 2 aluguéis. Detalhes no documento final.',
  },
  {
    id: 'task_002',
    name: 'Pesquisa de Jurisprudência sobre Danos Morais',
    submittedAt: '2024-07-28T15:00:00Z',
    status: 'Em andamento',
    tasks: [
        { description: 'Buscar decisões no STJ e tribunais locais', status: 'Concluído' },
        { description: 'Filtrar casos semelhantes dos últimos 5 anos', status: 'Em andamento' },
        { description: 'Sintetizar os principais entendimentos', status: 'Pendente' },
    ],
    finalDocumentUrl: null,
    notes: 'A pesquisa inicial retornou mais de 500 acórdãos. O refinamento está em andamento.',
  },
  {
    id: 'task_003',
    name: 'Elaboração de Petição Inicial',
    submittedAt: '2024-07-27T09:00:00Z',
    status: 'Erro',
    tasks: [
        { description: 'Coletar informações do cliente', status: 'Concluído' },
        { description: 'Estruturar a peça processual', status: 'Concluído' },
        { description: 'Anexar documentos comprobatórios', status: 'Erro' },
    ],
    finalDocumentUrl: null,
    notes: 'Falha ao processar o anexo "comprovante_residencia.pdf". O arquivo pode estar corrompido. Por favor, verifique e reenvie a tarefa.',
  },
];

const statusConfig = {
    'Concluído': { icon: CheckCircle, color: 'text-green-500', badgeVariant: 'secondary' },
    'Em andamento': { icon: Clock, color: 'text-blue-500', badgeVariant: 'outline' },
    'Erro': { icon: AlertCircle, color: 'text-red-500', badgeVariant: 'destructive' },
    'Pendente': { icon: Clock, color: 'text-gray-500', badgeVariant: 'outline' },
};


export default function TasksPage() {
  return (
    <div className="flex h-screen flex-col bg-muted/20">
      <header className="flex h-16 items-center border-b bg-background px-4 md:px-6">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" asChild>
                <Link href="/chat">
                <ArrowLeft className="h-4 w-4" />
                <span className="sr-only">Voltar para o Chat</span>
                </Link>
            </Button>
            <h1 className="text-lg font-semibold">Minhas Tarefas</h1>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle>Histórico de Tarefas</CardTitle>
                    <CardDescription>Acompanhe o status dos planos enviados para execução pelo agente.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {mockTasks.map((job) => {
                            const config = statusConfig[job.status as keyof typeof statusConfig] || statusConfig['Pendente'];
                            return (
                                <Card key={job.id} className="overflow-hidden">
                                    <Accordion type="single" collapsible>
                                        <AccordionItem value={job.id} className="border-b-0">
                                            <AccordionTrigger className="p-4 hover:no-underline hover:bg-muted/50">
                                                <div className="flex flex-1 items-center justify-between">
                                                    <div className="flex items-center gap-4">
                                                        <config.icon className={`h-6 w-6 ${config.color}`} />
                                                        <div>
                                                            <p className="font-semibold">{job.name}</p>
                                                            <p className="text-sm text-muted-foreground">
                                                                Enviado em: {new Date(job.submittedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <Badge variant={config.badgeVariant}>{job.status}</Badge>
                                                </div>
                                            </AccordionTrigger>
                                            <AccordionContent className="p-4 pt-0">
                                                <Separator className="my-4" />
                                                <div className="grid gap-4">
                                                    <div>
                                                        <h4 className="font-semibold mb-2">Progresso das Etapas:</h4>
                                                        <ul className="space-y-2">
                                                            {job.tasks.map((task, index) => {
                                                                const taskConfig = statusConfig[task.status as keyof typeof statusConfig] || statusConfig['Pendente'];
                                                                return (
                                                                    <li key={index} className="flex items-center gap-2 text-sm">
                                                                        <taskConfig.icon className={`h-4 w-4 ${taskConfig.color}`} />
                                                                        <span className={task.status === 'Concluído' ? 'line-through text-muted-foreground' : ''}>
                                                                            {task.description}
                                                                        </span>
                                                                    </li>
                                                                );
                                                            })}
                                                        </ul>
                                                    </div>

                                                    {job.notes && (
                                                        <div>
                                                            <h4 className="font-semibold mb-2 flex items-center gap-2">
                                                                <MessageSquare className="h-4 w-4" />
                                                                Notas do Agente:
                                                            </h4>
                                                            <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">{job.notes}</p>
                                                        </div>
                                                    )}

                                                    {job.status === 'Concluído' && job.finalDocumentUrl && (
                                                        <div className="flex justify-end">
                                                            <Button asChild>
                                                                <Link href={job.finalDocumentUrl}>
                                                                    <FileText className="mr-2 h-4 w-4" />
                                                                    Abrir Documento Final
                                                                </Link>
                                                            </Button>
                                                        </div>
                                                    )}
                                                </div>
                                            </AccordionContent>
                                        </AccordionItem>
                                    </Accordion>
                                </Card>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}
