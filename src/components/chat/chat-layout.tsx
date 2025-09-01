'use client';

import { useState, useEffect, useRef } from 'react';
import type { Message, ChatWithMessages } from '@/lib/types';
import { submitMessage } from '@/lib/actions';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import {
  useSidebar,
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarInset,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
  SidebarMenuBadge,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { ChatMessages } from './chat-messages';
import { ChatInput } from './chat-input';
import { ChatHeader } from './chat-header';
import { ApprovalModal } from './approval-modal';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import {
  Settings,
  User,
  Plus,
  Loader2,
  MessageSquare,
  Send,
  PanelLeft,
  LifeBuoy,
  Users,
  CreditCard,
  LogOut,
  ListTodo,
  UserCog,
  FileText,
  Edit,
  Check,
  X,
  Upload,
} from 'lucide-react';
import { Logo } from '@/components/shared/logo';

const LoadingMessageContent = () => (
  <div className="flex items-center gap-2">
    <Loader2 className="h-5 w-5 animate-spin" />
    <span>Pensando...</span>
  </div>
);

const initialMessages: Message[] = [];

function MainChat({ personalChats: initialPersonalChats, teamChats: initialTeamChats }: { personalChats: ChatWithMessages[]; teamChats: ChatWithMessages[] }) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [mode, setMode] = useState<'chat' | 'agent'>('chat');
  const [isLoading, setIsLoading] = useState(false);
  const [input, setInput] = useState('');
  const [messageToApprove, setMessageToApprove] = useState<Message | null>(null);
  const [activeChat, setActiveChat] = useState<ChatWithMessages | null>(null);
  const [chatScope, setChatScope] = useState<'personal' | 'team'>('personal');
  const [model, setModel] = useState<string>('donna-nano');
  const [personalChats, setPersonalChats] = useState<ChatWithMessages[]>(initialPersonalChats || []);
  const [teamChats, setTeamChats] = useState<ChatWithMessages[]>(initialTeamChats || []);
  const [user, setUser] = useState<any>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { toast } = useToast();
  const { state, toggleSidebar } = useSidebar();
  const router = useRouter();

  // Atualiza título do chat
  const handleDelete = async (chatId: string) => {
    const { error } = await supabase
      .from('chats')
      .delete()
      .eq('id', chatId);

    if (error) {
      toast({ variant: 'destructive', title: 'Erro', description: error.message });
    } else {
      if (activeChat?.scope === 'personal') {
        setPersonalChats(prev => prev.filter(c => c.id !== chatId));
      } else {
        setTeamChats(prev => prev.filter(c => c.id !== chatId));
      }
      setActiveChat(null);
      setMessages(initialMessages);
      
      // Cria novo chat se foi o último sendo visualizado
      if ((activeChat?.scope === 'personal' && personalChats.length === 1) || 
          (activeChat?.scope === 'team' && teamChats.length === 1)) {
        const defaultTitle = `Novo Chat ${activeChat.scope === 'personal' ? 'Pessoal' : 'Equipe'}`;
        const { data } = await supabase
          .from('chats')
          .insert([{ 
            title: defaultTitle, 
            scope: activeChat.scope, 
            owner_id: user?.id,
            team_id: activeChat.scope === 'team' ? teamChats[0]?.team_id : null
          }])
          .select()
          .single();
          
        if (data) {
          activeChat.scope === 'personal' 
            ? setPersonalChats([data]) 
            : setTeamChats([data]);
          setActiveChat(data);
        }
      }
    }
  };

  const updateTitle = async (newTitle: string) => {
    if (!activeChat) return;
    const { error } = await supabase
      .from('chats')
      .update({ title: newTitle })
      .eq('id', activeChat.id);
    if (error) {
      toast({ variant: 'destructive', title: 'Erro', description: error.message });
    } else {
      const updated = { ...activeChat, title: newTitle };
      setActiveChat(updated);
      if (updated.scope === 'personal') {
        setPersonalChats((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      } else {
        setTeamChats((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      }
    }
  };

  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();
      setUser(currentUser);
    };

    fetchUser();
  }, []);

  useEffect(() => {
    if (personalChats.length > 0 && !activeChat) {
      setActiveChat(personalChats[0]);
    }
  }, [personalChats, activeChat]);

  useEffect(() => {
    if (activeChat) {
      setMessages((activeChat.messages || []).map(msg => ({
        id: msg.id,
        role: msg.role,
        content: msg.content,
        rawContent: msg.content,
      })));
    } else {
      setMessages(initialMessages);
    }
  }, [activeChat]);

  useEffect(() => {
    if (activeChat?.messages) {
      setMessages((activeChat.messages || []).map(msg => ({
        id: msg.id,
        role: msg.role,
        content: msg.content,
        rawContent: msg.content,
      })));
    }
  }, [activeChat?.messages]);

  const handleMessageSubmit = async (message: string) => {
    if (!message.trim() || !activeChat || !user) return;

    const optimisticId = `msg_${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { id: optimisticId, role: 'user', content: message },
      { id: 'loading', role: 'assistant', content: <LoadingMessageContent />, isLoading: true },
    ]);
    setIsLoading(true);
    setInput('');
    setSelectedFiles([]);

    // Persistir usuário
    const { error: userError } = await supabase
      .from('messages')
      .insert({ chat_id: activeChat.id, role: 'user', content: message });
    if (userError) {
      toast({ variant: 'destructive', title: 'Erro', description: userError.message });
      setIsLoading(false);
      return;
    }

    // Resultado IA
    const result: any = await submitMessage(message, mode, model);
    if (result.error) {
      toast({ variant: 'destructive', title: 'Erro', description: result.error });
      setIsLoading(false);
      return;
    }

    const content = result.type === 'plan' ? result.plan : result.response;
    setMessages((prev) => [
      ...prev.slice(0, -1),
      { id: `asst_${Date.now()}`, role: 'assistant', content, rawContent: content, requiresApproval: result.type === 'plan', isPlan: result.type === 'plan' },
    ]);

    const { error: asstError } = await supabase
      .from('messages')
      .insert({ chat_id: activeChat.id, role: 'assistant', content });
    if (asstError) {
      toast({ variant: 'destructive', title: 'Erro', description: asstError.message });
    }
    setIsLoading(false);
  };

  const handleApprovePlan = (messageId: string) => {
    const msg = messages.find((m) => m.id === messageId) || null;
    setMessageToApprove(msg);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setSelectedFiles(Array.from(event.target.files));
    }
  };

  return (
    <>
      <div className="flex h-screen w-full bg-background">
        <SidebarInset className="flex flex-col">
          <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:px-6">
            <SidebarTrigger className="md:hidden" />
            {activeChat ? (
              <ChatHeader 
                title={activeChat.title} 
                onUpdateTitle={updateTitle}
                onDelete={() => {
                  if (activeChat) {
                    handleDelete(activeChat.id);
                  }
                }}
              />
            ) : (
              <h1 className="text-lg font-semibold flex-1">Sem chat selecionado</h1>
            )}
          </header>
          <div className="flex flex-1 flex-col overflow-hidden">
            <ChatMessages messages={messages} onApprovePlan={handleApprovePlan} />
            <div className="border-t">
              <ChatInput
                onSubmit={handleMessageSubmit}
                isLoading={isLoading}
                input={input}
                onInputChange={setInput}
              />
              {state === 'expanded' && (
                <div className="p-4 pt-0 flex items-center justify-between gap-2">
                  <div className="flex gap-2 items-center">
                    <Button variant={mode === 'chat' ? 'secondary' : 'ghost'} onClick={() => setMode('chat')}>Chat</Button>
                    <Button variant={mode === 'agent' ? 'secondary' : 'ghost'} onClick={() => setMode('agent')}>Agente</Button>
                    <Select value={model} onValueChange={(v) => setModel(v)}>
                      <SelectTrigger><SelectValue placeholder="Modelo" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="donna-nano">Donna-nano</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="ghost" onClick={toggleSidebar}>Minimizar</Button>
                  </div>
                  <Button
                    onClick={() => handleMessageSubmit(input)}
                    disabled={isLoading || !input.trim()}
                    className="px-6 text-primary-foreground"
                  >Enviar</Button>
                </div>
              )}
            </div>
          </div>
        </SidebarInset>

        <Sidebar side="right" collapsible="icon" className="border-l border-sidebar-border">
          <SidebarHeader><Logo /></SidebarHeader>
          <SidebarContent className="p-2">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Novo Chat" onClick={async () => {
                  if (!user) return toast({ variant: 'destructive', title: 'Erro', description: 'Usuário não autenticado.' });
                  const defaultTitle = `Novo Chat ${chatScope === 'personal'? 'Pessoal':'Equipe'}`;
                  const { data, error } = await supabase
                    .from('chats')
                    .insert([{ 
                      title: defaultTitle, 
                      scope: chatScope, 
                      owner_id: user.id, 
                      team_id: chatScope === 'team'? teamChats[0]?.team_id: null
                    }])
                    .select()
                    .single();
                  if (error) return toast({ variant: 'destructive', title: 'Erro', description: error.message });
                  if (chatScope === 'personal') setPersonalChats((p) => [data, ...p]);
                  else setTeamChats((t) => [data, ...t]);
                  setActiveChat({ ...data, messages: [] });
                  setMessages(initialMessages);
                }}>
                  <Plus />{state==='expanded'&&<span>Novo Chat</span>}
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Editor" asChild>
                  <Link href="/editor"><FileText />{state==='expanded'&&<span>Editor</span>}</Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Minhas Tarefas" asChild>
                  <Link href="/tasks"><ListTodo />{state==='expanded'&&<span>Tarefas</span>}</Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Equipe" asChild>
                  <Link href="/team"><UserCog />{state==='expanded'&&<span>Equipe</span>}</Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
            {state === 'expanded' && (
              <SidebarMenuItem>
                <Select value={chatScope} onValueChange={(v) => setChatScope(v as 'personal' | 'team')}>
                  <SelectTrigger>
                    <SelectValue placeholder="Escopo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="personal">Pessoal</SelectItem>
                    <SelectItem value="team">Equipe</SelectItem>
                  </SelectContent>
                </Select>
              </SidebarMenuItem>
            )}
            {state==='expanded'&&(
              <div className="mt-4">
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton size="sm" className="font-semibold justify-start">
                      Histórico ({chatScope==='personal'?'Pessoal':'Equipe'})
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  {(chatScope==='personal'? personalChats: teamChats)?.map((chat)=>(<SidebarMenuItem key={chat.id}>
                    <SidebarMenuButton size="sm" className="justify-start" isActive={activeChat?.id===chat.id} onClick={()=>setActiveChat(chat)}>
                      {chat.title}
                    </SidebarMenuButton>
                  </SidebarMenuItem>))}
                </SidebarMenu>
              </div>
            )}
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              {state==='collapsed' && <>
                <SidebarMenuItem><SidebarMenuButton tooltip="Expandir" onClick={toggleSidebar}><PanelLeft/></SidebarMenuButton></SidebarMenuItem>
                <SidebarMenuItem><SidebarMenuButton tooltip="Chat" onClick={()=>setMode('chat')} isActive={mode==='chat'}><MessageSquare/></SidebarMenuButton></SidebarMenuItem>
                <SidebarMenuItem><SidebarMenuButton tooltip="Agente" onClick={()=>setMode('agent')} isActive={mode==='agent'}><User/></SidebarMenuButton></SidebarMenuItem>
                <SidebarMenuItem><SidebarMenuButton tooltip="Enviar" onClick={()=>handleMessageSubmit(input)} disabled={isLoading||!input.trim()}><Send/></SidebarMenuButton></SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Anexar arquivos" onClick={() => fileInputRef.current?.click()}>
                    <Upload />
                    {selectedFiles.length > 0 && (
                      <SidebarMenuBadge className="group-data-[collapsible=icon]:!flex">{selectedFiles.length}</SidebarMenuBadge>
                    )}
                  </SidebarMenuButton>
                  <input
                    type="file"
                    multiple
                    hidden
                    ref={fileInputRef}
                    onChange={handleFileChange}
                  />
                </SidebarMenuItem>
                <SidebarSeparator/>
              </>}
              {state === 'expanded' && (
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Anexar arquivos" onClick={() => fileInputRef.current?.click()} className={state === 'expanded' ? 'flex items-center justify-between w-full' : ''}>
                    <div className="flex items-center gap-2">
                      <Upload />
                      {state === 'expanded' && <span>Anexar arquivos</span>}
                    </div>
                    {selectedFiles.length > 0 && (
                      <SidebarMenuBadge className={state === 'expanded' ? 'ml-auto' : ''}>{selectedFiles.length}</SidebarMenuBadge>
                    )}
                  </SidebarMenuButton>
                  <input
                    type="file"
                    multiple
                    hidden
                    ref={fileInputRef}
                    onChange={handleFileChange}
                  />
                </SidebarMenuItem>
              )}
              <SidebarMenuItem>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuButton tooltip="Configurações">
                      {state === 'expanded' ? (
                        <div className="flex items-center gap-2">
                          <Settings className="h-5 w-5" />
                          <span>Configurações</span>
                        </div>
                      ) : (
                        <Settings className="h-5 w-5" />
                      )}
                    </SidebarMenuButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="right" align="end">
                    <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/account">Meu Perfil</Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={async () => { await supabase.auth.signOut(); router.push('/login'); }}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Sair
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
      </div>

      <ApprovalModal
        isOpen={!!messageToApprove}
        onOpenChange={(open) => !open && setMessageToApprove(null)}
        onConfirm={(edited: string) => {/* implement if needed */}}
        message={messageToApprove}
      />
    </>
  );
}

export default function ChatLayout({ personalChats, teamChats }: { personalChats: ChatWithMessages[]; teamChats: ChatWithMessages[] }) {
  return (
    <SidebarProvider>
      <MainChat personalChats={personalChats} teamChats={teamChats} />
    </SidebarProvider>
  );
}
