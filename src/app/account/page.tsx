
'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, User, Mail, FileText, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';

export default function AccountPage() {
    const { toast } = useToast();
    const [name, setName] = useState('Legal Eagle');
    const [email, setEmail] = useState('legal.eagle@example.com');
    const [bio, setBio] = useState('Advogado especialista em direito digital e IA. Focado em otimizar o fluxo de trabalho jurídico com tecnologia de ponta.');
    const [avatar, setAvatar] = useState('https://i.pravatar.cc/150?u=legal_eagle');

    const handleSaveChanges = (e: React.FormEvent) => {
        e.preventDefault();
        // Simulação de chamada de API
        toast({
            title: "Perfil Atualizado",
            description: "Suas informações foram salvas com sucesso.",
        });
    };

    const handleAvatarChange = () => {
        // Simulação de upload de arquivo
        toast({
            title: "Upload de Imagem",
            description: "Em um aplicativo real, isso abriria um seletor de arquivos.",
        });
    };

  return (
    <div className="flex min-h-screen flex-col bg-muted/20">
      <header className="flex h-16 items-center border-b bg-background px-4 md:px-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/chat">
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Voltar para o Chat</span>
            </Link>
          </Button>
          <h1 className="text-lg font-semibold">Meu Perfil</h1>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-2xl mx-auto">
            <form onSubmit={handleSaveChanges}>
                <Card>
                    <CardHeader>
                        <CardTitle>Configurações da Conta</CardTitle>
                        <CardDescription>Atualize suas informações de perfil. Essas informações serão visíveis para sua equipe.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center gap-4">
                            <Avatar className="h-20 w-20">
                                <AvatarImage src={avatar} />
                                <AvatarFallback>{name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <Button type="button" variant="outline" onClick={handleAvatarChange}>
                                <Camera className="mr-2 h-4 w-4" />
                                Mudar Foto
                            </Button>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="name">Nome Completo</Label>
                            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="email">Endereço de E-mail</Label>
                            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="bio">Bio / Descrição</Label>
                            <Textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Fale um pouco sobre você..." className="min-h-[100px]" />
                        </div>
                    </CardContent>
                    <CardFooter className="border-t pt-6">
                        <Button type="submit">Salvar Alterações</Button>
                    </CardFooter>
                </Card>
            </form>
        </div>
      </main>
    </div>
  );
}
