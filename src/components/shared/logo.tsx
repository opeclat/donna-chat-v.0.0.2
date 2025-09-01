import Image from 'next/image';
import { useSidebar } from '@/components/ui/sidebar';

export function Logo() {
  const { state } = useSidebar();
  
  return (
    <div className="flex items-center gap-2" aria-label="Donna AI">
      <Image src="/donna.png" alt="Donna Logo" width={32} height={32} className="h-8 w-8 rounded-full" />
      {state === 'expanded' && <h1 className="text-xl font-bold text-foreground">Donna</h1>}
    </div>
  );
}
