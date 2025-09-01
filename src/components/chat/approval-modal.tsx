'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import type { Message } from '@/lib/types';

type ApprovalModalProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  message: Message | null;
  onConfirm: (editedPlan: string) => void;
};

export function ApprovalModal({ isOpen, onOpenChange, message, onConfirm }: ApprovalModalProps) {
  const [editedPlan, setEditedPlan] = useState('');

  useEffect(() => {
    if (message?.rawContent) {
      setEditedPlan(message.rawContent);
    }
  }, [message]);

  if (!message) return null;

  const handleConfirm = () => {
    onConfirm(editedPlan);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Revisar, Editar e Aprovar Plano</DialogTitle>
          <DialogDescription>
            O agente de IA gerou o seguinte plano. Você pode editá-lo antes da execução.
          </DialogDescription>
        </DialogHeader>
        <div className="my-4">
          <Textarea
            value={editedPlan}
            onChange={(e) => setEditedPlan(e.target.value)}
            className="h-80 min-h-[320px] resize-y"
            placeholder="Edite o plano aqui..."
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleConfirm}>Aprovar & Executar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
