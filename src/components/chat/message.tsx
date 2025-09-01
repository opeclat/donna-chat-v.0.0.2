'use client';

import type { Message } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Check, Copy, Edit, User } from 'lucide-react';
import { Markdown } from './markdown';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

type MessageProps = {
  message: Message;
  onApprovePlan?: (messageId: string) => void;
};

export function ChatMessage({ message, onApprovePlan }: MessageProps) {
  const { toast } = useToast();
  const router = useRouter();
  
  const handleCopy = () => {
    if (message.rawContent) {
      navigator.clipboard.writeText(message.rawContent);
      toast({
        description: "Copiado para a área de transferência.",
      });
    }
  };

  const handleEdit = () => {
    if (message.rawContent) {
      localStorage.setItem('donna-editor-content', message.rawContent);
      router.push('/editor');
    }
  };

  return (
    <div className={`flex items-start gap-4 ${message.role === 'user' ? 'justify-end' : ''}`}>
      {message.role === 'assistant' && (
        <Avatar className="h-9 w-9 rounded-full border border-primary/50">
          <AvatarImage src="/donna.png" alt="Donna" />
          <AvatarFallback>
            DN
          </AvatarFallback>
        </Avatar>
      )}
      <div className={`group flex flex-col gap-2 max-w-2xl ${message.role === 'user' ? 'items-end' : 'items-start'}`}>
        <div className={`rounded-lg p-4 ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}>
          {typeof message.content === 'string' ? <Markdown content={message.content} /> : message.content}
        </div>
        {message.role === 'assistant' && !message.isLoading && (
          <div className="flex items-center gap-2">
            {message.requiresApproval && !message.planApproved && (
              <Button variant="outline" size="sm" onClick={() => onApprovePlan?.(message.id)}>
                Aprovar Plano
              </Button>
            )}
            {message.rawContent && (
              <>
                <Button variant="ghost" size="sm" onClick={handleCopy}>
                  Copiar
                </Button>
                <Button variant="ghost" size="sm" onClick={handleEdit}>
                  Editar no Editor
                </Button>
              </>
            )}
          </div>
        )}
      </div>
      {message.role === 'user' && (
        <Avatar className="h-9 w-9">
          <AvatarImage src="https://i.pravatar.cc/150?u=legal_eagle" alt="Legal Eagle" />
          <AvatarFallback className="bg-secondary text-secondary-foreground">
            <User className="h-5 w-5" />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}
