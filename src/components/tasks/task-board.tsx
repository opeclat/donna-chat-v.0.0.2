
'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Plus, ChevronLeft, ChevronRight, MessageSquare, Send } from 'lucide-react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

type Task = {
  id: string;
  content: string;
  status: 'todo' | 'doing' | 'done';
  comments: string[];
};

const initialTasks: Task[] = [
  { id: '1', content: 'Revisar o contrato do Cliente A', status: 'doing', comments: ['Contrato na pasta X. Focar na cláusula 5.'] },
  { id: '2', content: 'Preparar a petição inicial do caso Y', status: 'todo', comments: [] },
  { id: '3', content: 'Ligar para o cliente B para follow-up', status: 'todo', comments: [] },
  { id: '4', content: 'Finalizar a análise de jurisprudência', status: 'done', comments: [] },
];

const statusMap: Record<string, string> = {
  todo: 'A Fazer',
  doing: 'Em Andamento',
  done: 'Concluído',
};

const TaskCard = ({ task, onMove, onAddComment }: { task: Task, onMove: (taskId: string, direction: 'left' | 'right') => void, onAddComment: (taskId: string, comment: string) => void }) => {
    const [newComment, setNewComment] = useState('');

    const handleCommentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(!newComment.trim()) return;
        onAddComment(task.id, newComment);
        setNewComment('');
    }
    
    return (
        <Collapsible>
            <Card className="bg-secondary/50 hover:bg-secondary/80 transition-colors">
                <CardContent className="p-3">
                    <div className="flex justify-between items-start">
                        <CollapsibleTrigger asChild>
                            <button className="flex-1 text-left text-sm pr-2">{task.content}</button>
                        </CollapsibleTrigger>
                        <div className="flex gap-1">
                            <Button size="icon" variant="ghost" className="h-7 w-7" disabled={task.status === 'todo'} onClick={() => onMove(task.id, 'left')}>
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                             <Button size="icon" variant="ghost" className="h-7 w-7" disabled={task.status === 'done'} onClick={() => onMove(task.id, 'right')}>
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                     <CollapsibleContent className="space-y-2 mt-2 pt-2 border-t">
                        {task.comments.map((comment, index) => (
                           <div key={index} className="text-xs text-muted-foreground bg-background/50 p-2 rounded-md flex items-start gap-2">
                                <MessageSquare className="h-3 w-3 mt-0.5 shrink-0"/>
                                <span>{comment}</span>
                           </div>
                        ))}
                         <form onSubmit={handleCommentSubmit} className="flex gap-2 items-center">
                            <Input 
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Adicionar comentário..."
                                className="h-8 text-xs"
                            />
                            <Button type="submit" size="icon" variant="ghost" className="h-8 w-8 shrink-0">
                                <Send className="h-4 w-4"/>
                            </Button>
                        </form>
                    </CollapsibleContent>
                </CardContent>
            </Card>
        </Collapsible>
    )
}


export function TaskBoard() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [newTaskContent, setNewTaskContent] = useState('');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskContent.trim()) return;

    const newTask: Task = {
      id: Date.now().toString(),
      content: newTaskContent,
      status: 'todo',
      comments: [],
    };
    setTasks([...tasks, newTask]);
    setNewTaskContent('');
  };

  const handleMoveTask = (taskId: string, direction: 'left' | 'right') => {
      setTasks(prevTasks => prevTasks.map(task => {
          if (task.id === taskId) {
              if (direction === 'right') {
                  if(task.status === 'todo') return { ...task, status: 'doing' };
                  if(task.status === 'doing') return { ...task, status: 'done' };
              }
              if(direction === 'left') {
                  if(task.status === 'done') return { ...task, status: 'doing' };
                  if(task.status === 'doing') return { ...task, status: 'todo' };
              }
          }
          return task;
      }));
  }

  const handleAddComment = (taskId: string, comment: string) => {
      setTasks(prevTasks => prevTasks.map(task => {
          if (task.id === taskId) {
              return { ...task, comments: [...task.comments, comment] };
          }
          return task;
      }));
  }

  return (
     <Card>
        <CardHeader>
            <CardTitle>Gestor de Tarefas</CardTitle>
            <form onSubmit={handleAddTask} className="flex items-center gap-2 pt-2">
                <Input 
                    value={newTaskContent}
                    onChange={(e) => setNewTaskContent(e.target.value)}
                    placeholder="Adicionar uma nova tarefa..."
                />
                <Button type="submit">
                    <Plus className="mr-2 h-4 w-4" />
                    Adicionar Tarefa
                </Button>
            </form>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(['todo', 'doing', 'done'] as const).map(status => (
                <div key={status}>
                    <h3 className="font-semibold mb-3 px-1">{statusMap[status]}</h3>
                    <div className="space-y-3 bg-muted/50 p-2 rounded-lg min-h-[200px]">
                        {tasks.filter(t => t.status === status).map(task => (
                            <TaskCard key={task.id} task={task} onMove={handleMoveTask} onAddComment={handleAddComment} />
                        ))}
                    </div>
                </div>
            ))}
        </CardContent>
    </Card>
  );
}
