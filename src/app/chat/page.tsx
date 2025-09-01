'use client';
import ChatLayout from '@/components/chat/chat-layout';
import { getPersonalChats, getTeamChats, supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';
import { ChatWithMessages } from '@/lib/types';

export default function ChatPage() {
  const [personalChats, setPersonalChats] = useState<ChatWithMessages[]>([]);
  const [teamChats, setTeamChats] = useState<ChatWithMessages[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchChats = async () => {
      setLoading(true);
      setError(null);
      try {
        // Adiciona um pequeno delay para garantir que a sessão seja carregada
        await new Promise(resolve => setTimeout(resolve, 100)); 

        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError) throw userError;
        if (!user) {
          // Redireciona para a página de login se o usuário não estiver autenticado
          window.location.href = '/login';
          return;
        }

        const personal = await getPersonalChats(user.id);
        const team = await getTeamChats(user.id);

        setPersonalChats(personal);
        setTeamChats(team);
      } catch (err: any) {
        console.error('Erro ao buscar chats:', err.message);
        setError('Erro ao carregar chats: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchChats();
  }, []);

  if (loading) {
    return <div>Carregando chats...</div>;
  }

  if (error) {
    return <div>Erro: {error}</div>;
  }

  return <ChatLayout personalChats={personalChats} teamChats={teamChats} />;
}
