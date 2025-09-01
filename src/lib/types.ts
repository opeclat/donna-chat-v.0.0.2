import type { ReactNode } from 'react';

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: ReactNode;
  rawContent?: string;
  isLoading?: boolean;
  requiresApproval?: boolean;
  isPlan?: boolean;
  planApproved?: boolean;
};

export type DBMessage = {
  id: string;
  chat_id: string;
  role: 'user' | 'assistant'; 
  content: string;
  created_at: string;
};

export type ChatWithMessages = {
  id: string;
  title: string;
  scope: 'personal' | 'team';
  owner_id: string;
  team_id: string | null;
  created_at: string;
  messages: DBMessage[];
};
