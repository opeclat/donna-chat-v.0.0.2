
'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowLeft, UserPlus, Mail, Clock, Bell, Play, Pause, Square, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { TaskBoard } from '@/components/tasks/task-board';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

type TeamMember = {
  id: string;
  name: string;
  role: string;
  avatar: string;
  status: 'Online' | 'Em Pausa' | 'Offline';
  workStartTime: string | null;
  pauseStartTime?: string | null;
  accumulatedPause?: number;
};


const initialTeamMembers: TeamMember[] = [
  { id: 'user_1', name: 'Legal Eagle (Você)', role: 'Admin', avatar: 'https://i.pravatar.cc/150?u=legal_eagle', status: 'Offline', workStartTime: null, accumulatedPause: 0 },
  { id: 'user_2', name: 'Beatriz Costa', role: 'Membro', avatar: 'https://i.pravatar.cc/150?u=beatriz_costa', status: 'Online', workStartTime: '2024-08-06T09:05:00-03:00', accumulatedPause: 0 },
  { id: 'user_3', name: 'Carlos Dias', role: 'Membro', avatar: 'https://i.pravatar.cc/150?u=carlos_dias', status: 'Offline', workStartTime: null, accumulatedPause: 0 },
];

const loggedInUserId = 'user_1';

const TimeElapsed = ({ member }: { member: TeamMember }) => {
    const [elapsed, setElapsed] = useState('00:00:00');

    useEffect(() => {
        if (member.status !== 'Online' || !member.workStartTime) {
            setElapsed('00:00:00');
            return;
        }

        const interval = setInterval(() => {
            const now = new Date();
            const start = new Date(member.workStartTime!);
            let diff = now.getTime() - start.getTime();
            
            if(member.status === 'Em Pausa' && member.pauseStartTime){
                 const pauseStart = new Date(member.pauseStartTime);
                 diff = pauseStart.getTime() - start.getTime();
            }

            const hours = Math.floor(diff / (1000 * 60 * 60)).toString().padStart(2, '0');
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)).toString().padStart(2, '0');
            const seconds = Math.floor((diff % (1000 * 60)) / 1000).toString().padStart(2, '0');

            setElapsed(`${hours}:${minutes}:${seconds}`);
        }, 1000);

        return () => clearInterval(interval);
    }, [member]);

    return <span className="font-mono text-sm">{elapsed}</span>;
}


export default function TeamManagementPage() {
  const { toast } = useToast();
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(initialTeamMembers);
  const [notificationMember, setNotificationMember] = useState<TeamMember | null>(null);
  const [notificationMessage, setNotificationMessage] = useState('');

  const loggedInUser = teamMembers.find(m => m.id === loggedInUserId);

  const handleSendNotification = () => {
    if (!notificationMember || !notificationMessage.trim()) return;
    toast({
      title: `🔔 Nova mensagem de ${loggedInUser?.name}`,
      description: notificationMessage,
    });
    setNotificationMember(null);
    setNotificationMessage('');
  };

  const handleStartShift = () => {
    setTeamMembers(prev => prev.map(member => 
        member.id === loggedInUserId 
        ? { ...member, status: 'Online', workStartTime: new Date().toISOString() } 
        : member
    ));
    toast({ title: "Expediente Iniciado", description: "Seu tempo de trabalho começou a ser contado." });
  }

  const handleTogglePause = () => {
    setTeamMembers(prev => prev.map(member => {
        if (member.id === loggedInUserId) {
            if(member.status === 'Online') {
                 toast({ title: "Pausa Iniciada", description: "Seu tempo de trabalho foi pausado." });
                 return { ...member, status: 'Em Pausa', pauseStartTime: new Date().toISOString() };
            }
            if(member.status === 'Em Pausa') {
                toast({ title: "Trabalho Retomado", description: "Você voltou do seu tempo de pausa." });
                return { ...member, status: 'Online', pauseStartTime: null };
            }
        }
        return member;
    }));
  }

  const handleEndShift = () => {
      setTeamMembers(prev => prev.map(member => 
        member.id === loggedInUserId 
        ? { ...member, status: 'Offline', workStartTime: null, pauseStartTime: null } 
        : member
    ));
    toast({ title: "Expediente Finalizado", description: "Seu registro de ponto de hoje foi concluído." });
  }

  return (
    <>
    <div className="flex h-screen flex-col bg-muted/20">
      <header className="flex h-16 items-center border-b bg-background px-4 md:px-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/chat">
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Voltar para o Chat</span>
            </Link>
          </Button>
          <h1 className="text-lg font-semibold">Gestão de Equipe e Tempo</h1>
        </div>
        <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleStartShift} disabled={loggedInUser?.status !== 'Offline'}>
                <Play className="h-4 w-4 mr-2"/> Iniciar Trabalho
            </Button>
            <Button variant="outline" size="sm" onClick={handleTogglePause} disabled={loggedInUser?.status === 'Offline'}>
                <Pause className="h-4 w-4 mr-2"/> {loggedInUser?.status === 'Em Pausa' ? 'Retornar' : 'Pausar'}
            </Button>
            <Button variant="destructive" size="sm" onClick={handleEndShift} disabled={loggedInUser?.status === 'Offline'}>
                <Square className="h-4 w-4 mr-2"/>Finalizar Expediente
            </Button>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        
        <Card>
            <CardHeader>
                <CardTitle>Painel da Equipe</CardTitle>
                <CardDescription>Acompanhe o status e o tempo de trabalho da sua equipe em tempo real.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {teamMembers.map((member) => (
                    <Card key={member.id}>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <div className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarImage src={member.avatar} />
                                    <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <CardTitle className="text-base">{member.name}</CardTitle>
                                    <p className="text-xs text-muted-foreground">{member.role}</p>
                                </div>
                            </div>
                             <Button size="icon" variant="ghost" disabled={member.status !== 'Online' || member.id === loggedInUserId} onClick={() => setNotificationMember(member)}>
                                <Bell className="h-4 w-4" />
                                <span className="sr-only">Notificar {member.name}</span>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between text-sm text-muted-foreground">
                               <div className="flex items-center gap-2">
                                     <span className={`relative flex h-2 w-2 rounded-full ${
                                        member.status === 'Online' ? 'bg-green-500' :
                                        member.status === 'Em Pausa' ? 'bg-yellow-500' :
                                        'bg-gray-500'
                                    }`}>
                                        {member.status === 'Online' && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>}
                                    </span>
                                    <span>{member.status}</span>
                               </div>
                               <TimeElapsed member={member} />
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </CardContent>
        </Card>

        <Separator />

        <TaskBoard />
        
      </main>
    </div>
    
    <Dialog open={!!notificationMember} onOpenChange={(isOpen) => !isOpen && setNotificationMember(null)}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Enviar Notificação para {notificationMember?.name}</DialogTitle>
                <DialogDescription>
                    Digite a mensagem que você deseja enviar. Ela aparecerá como uma notificação para o usuário.
                </DialogDescription>
            </DialogHeader>
            <div className="py-4">
                <Textarea
                    placeholder="Digite sua mensagem aqui..."
                    value={notificationMessage}
                    onChange={(e) => setNotificationMessage(e.target.value)}
                />
            </div>
            <DialogFooter>
                 <Button variant="ghost" onClick={() => setNotificationMember(null)}>Cancelar</Button>
                 <Button onClick={handleSendNotification}>Enviar Notificação</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
    </>
  );
}
