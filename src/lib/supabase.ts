import { createClient } from '@supabase/supabase-js';
import type { ChatWithMessages } from '@/lib/types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Variáveis de ambiente do Supabase não estão definidas.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    detectSessionInUrl: false,
    autoRefreshToken: true
  }
});

// Busca chats pessoais do usuário autenticado
export const getPersonalChats = async (userId: string) => {
  const { data, error } = await supabase
    .from('chats')
    .select('*, messages(*)')
    .eq('scope', 'personal')
    .eq('owner_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as ChatWithMessages[];
};

// Busca chats de equipe do usuário autenticado
export const getTeamChats = async (userId: string) => {
  // Primeiro, obtenha os IDs das equipes às quais o usuário pertence
  const { data: teamMemberships, error: membershipError } = await supabase
    .from('team_memberships')
    .select('team_id')
    .eq('user_id', userId);

  if (membershipError) throw membershipError;

  const teamIds = teamMemberships.map(membership => membership.team_id);

  if (teamIds.length === 0) {
    return []; // Se o usuário não pertence a nenhuma equipe, retorne um array vazio
  }

  // Em seguida, busque os chats de equipe usando os IDs das equipes
  const { data, error } = await supabase
    .from('chats')
    .select('*, messages(*)')
    .eq('scope', 'team')
    .in('team_id', teamIds)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as ChatWithMessages[];
};
