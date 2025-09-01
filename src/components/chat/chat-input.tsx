'use client';

import { useRef, type FormEvent } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Expand } from 'lucide-react';
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from '@/components/ui/dialog';

type ChatInputProps = {
  onSubmit: (message: string) => void;
  isLoading: boolean;
  input: string;
  onInputChange: (value: string) => void;
};

export function ChatInput({
  onSubmit,
  isLoading,
  input,
  onInputChange,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSubmit(input);
    onInputChange('');
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as FormEvent);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-background">
      <Dialog>
        <div className="rounded-lg border bg-secondary/50 focus-within:ring-2 focus-within:ring-ring flex items-center gap-2">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Mande uma mensagem para Donna..."
            className="h-14 min-h-0 bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 flex-1"
            disabled={isLoading}
          />
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon">
              <Expand className="h-5 w-5" />
            </Button>
          </DialogTrigger>
        </div>
        <DialogContent className="max-w-5xl overflow-auto">
  <DialogTitle className="sr-only">Editor Expandido</DialogTitle>
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder="Mande uma mensagem para Donna..."
            className="h-[60vh] w-full bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 overflow-auto"
            disabled={isLoading}
          />
        </DialogContent>
      </Dialog>
    </form>
  );
}
