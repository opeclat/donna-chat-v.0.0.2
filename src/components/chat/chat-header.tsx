'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Edit, Check, X, Trash2 } from 'lucide-react';

interface ChatHeaderProps {
  title: string;
  onUpdateTitle: (newTitle: string) => Promise<void>;
  onDelete: () => void;
}

export function ChatHeader({ title, onUpdateTitle, onDelete }: ChatHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(title);

  const save = async () => {
    const trimmed = value.trim();
    if (trimmed && trimmed !== title) {
      await onUpdateTitle(trimmed);
    }
    setIsEditing(false);
  };

  return (
    <div className="flex items-center gap-2 w-full">
      {isEditing ? (
        <input
          className="flex-1 px-2 py-1 border rounded bg-[#262626] text-white focus-visible:ring-2 focus-visible:ring-ring"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && save()}
          autoFocus
        />
      ) : (
        <h1 className="text-lg font-semibold flex-1">{title}</h1>
      )}
      {isEditing ? (
        <>
          <Button size="icon" onClick={save}>
            <Check />
          </Button>
          <Button size="icon" onClick={() => { setValue(title); setIsEditing(false); }}>
            <X />
          </Button>
          <Button size="icon" onClick={onDelete} variant="destructive">
            <Trash2 className="h-4 w-4" />
          </Button>
        </>
      ) : (
        <Button size="icon" onClick={() => setIsEditing(true)}>
          <Edit />
        </Button>
      )}
    </div>
  );
}
