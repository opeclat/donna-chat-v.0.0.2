'use client';

import type { Message } from '@/lib/types';
import { ChatMessage } from '@/components/chat/message';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useEffect, useRef } from 'react';

type ChatMessagesProps = {
  messages: Message[];
  onApprovePlan: (messageId: string) => void;
};

export function ChatMessages({ messages, onApprovePlan }: ChatMessagesProps) {
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (viewportRef.current) {
      viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <ScrollArea className="h-full flex-1" viewportRef={viewportRef}>
        <div className="p-4 md:p-6 space-y-6">
          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} onApprovePlan={onApprovePlan} />
          ))}
        </div>
    </ScrollArea>
  );
}
