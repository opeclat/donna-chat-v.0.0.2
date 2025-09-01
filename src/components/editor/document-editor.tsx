
'use client';

import { useState, useEffect } from 'react';
import { useEditor, EditorContent, Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  ArrowLeft,
  Download,
  Sparkles,
  Loader2,
  Settings,
  Pencil,
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  ChevronDown,
  FileText,
  History,
  Share2,
  BrainCircuit,
  X,
  Plus,
  Save,
  GitBranch,
  Clock,
  CheckCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { highlightText } from '@/lib/actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipProvider, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Toggle } from '@/components/ui/toggle';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

const initialPrompts = [
  { id: 'func1', title: 'Pontos-Chave', instruction: 'Destaque os pontos-chave e as cláusulas mais importantes deste documento.', icon: Pencil, color: 'hsl(var(--chart-1))' },
  { id: 'func2', title: 'Análise de Risco', instruction: 'Identifique e destaque as cláusulas que apresentam maior risco ou responsabilidade para a parte contratante.', icon: Pencil, color: 'hsl(var(--chart-2))' },
  { id: 'func3', title: 'Obrigações e Prazos', instruction: 'Liste e destaque todas as obrigações, deveres e prazos mencionados no documento.', icon: Pencil, color: 'hsl(var(--chart-3))' },
];

const mockPersonalDocuments = [
    { id: 'doc1', title: 'Contrato de Locação - Pessoal', lastEdited: '2h atrás', content: '<h1>Contrato de Locação - Pessoal</h1><p>Conteúdo do contrato pessoal...</p>', branches: [
        { id: 'branch1a', name: 'Versão Inicial (Principal)', createdAt: '3 dias atrás' },
        { id: 'branch2a', name: 'Rascunho com cláusulas de multa', createdAt: '1 dia atrás' },
    ]},
    { id: 'doc2', title: 'Petição Inicial - Rascunho Pessoal', lastEdited: '1 dia atrás', content: '<h1>Petição Inicial - Rascunho Pessoal</h1><p>Esboço da petição pessoal...</p>', branches: [
        { id: 'branch1b', name: 'Versão submetida', createdAt: '2 dias atrás' },
    ]},
];

const mockTeamDocuments = [
    { id: 'doc-team-1', title: 'Acordo de Confidencialidade - Equipe', lastEdited: '3 dias atrás', content: '<h1>Acordo de Confidencialidade - Equipe</h1><p>Termos do acordo de confidencialidade da equipe...</p>', branches: [
       { id: 'branch-team-1a', name: 'Versão padrão da empresa', createdAt: '1 semana atrás' },
    ]},
    { id: 'doc-team-2', title: 'Proposta Comercial - Equipe', lastEdited: '5 dias atrás', content: '<h1>Proposta Comercial - Equipe</h1><p>Detalhes da proposta comercial para o cliente Z.</p>', branches: []},
];


const colorPalette = [
    'hsl(var(--chart-1))',
    'hsl(var(--chart-2))',
    'hsl(var(--chart-3))',
    'hsl(var(--chart-4))',
    'hsl(var(--chart-5))',
];

type Prompt = {
  id: string;
  title: string;
  instruction: string;
  icon: React.ElementType;
  color: string;
}

type Branch = {
    id: string;
    name: string;
    createdAt: string;
}

type Document = {
    id: string;
    title: string;
    lastEdited: string;
    content: string;
    branches: Branch[];
}

const EditorToolbar = ({ editor }: { editor: Editor | null }) => {
  if (!editor) {
    return null;
  }

  const activeHeading = () => {
    if (editor.isActive('heading', { level: 1 })) return 'Título 1';
    if (editor.isActive('heading', { level: 2 })) return 'Título 2';
    if (editor.isActive('heading', { level: 3 })) return 'Título 3';
    return 'Normal';
  }

  return (
    <div className="flex items-center gap-1 border-b bg-background p-2 flex-wrap">
       <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="w-28 justify-between">
            {activeHeading()}
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => editor.chain().focus().setParagraph().run()} className={cn({'bg-accent': editor.isActive('paragraph')})}>
            Normal
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className={cn({'bg-accent': editor.isActive('heading', {level: 1})})}>
            Título 1
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={cn({'bg-accent': editor.isActive('heading', {level: 2})})}>
            Título 2
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={cn({'bg-accent': editor.isActive('heading', {level: 3})})}>
            Título 3
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Separator orientation="vertical" className="h-6 mx-1" />
      <Toggle size="sm" pressed={editor.isActive('bold')} onPressedChange={() => editor.chain().focus().toggleBold().run()}><Bold className="h-4 w-4" /></Toggle>
      <Toggle size="sm" pressed={editor.isActive('italic')} onPressedChange={() => editor.chain().focus().toggleItalic().run()}><Italic className="h-4 w-4" /></Toggle>
      <Toggle size="sm" pressed={editor.isActive('underline')} onPressedChange={() => editor.chain().focus().toggleUnderline().run()}><UnderlineIcon className="h-4 w-4" /></Toggle>
      <Separator orientation="vertical" className="h-6 mx-1" />
      <Toggle size="sm" pressed={editor.isActive({ textAlign: 'left' })} onPressedChange={() => editor.chain().focus().setTextAlign('left').run()}><AlignLeft className="h-4 w-4" /></Toggle>
      <Toggle size="sm" pressed={editor.isActive({ textAlign: 'center' })} onPressedChange={() => editor.chain().focus().setTextAlign('center').run()}><AlignCenter className="h-4 w-4" /></Toggle>
      <Toggle size="sm" pressed={editor.isActive({ textAlign: 'right' })} onPressedChange={() => editor.chain().focus().setTextAlign('right').run()}><AlignRight className="h-4 w-4" /></Toggle>
      <Toggle size="sm" pressed={editor.isActive({ textAlign: 'justify' })} onPressedChange={() => editor.chain().focus().setTextAlign('justify').run()}><AlignJustify className="h-4 w-4" /></Toggle>
      <Separator orientation="vertical" className="h-6 mx-1" />
      <Toggle size="sm" pressed={editor.isActive('bulletList')} onPressedChange={() => editor.chain().focus().toggleBulletList().run()}><List className="h-4 w-4" /></Toggle>
      <Toggle size="sm" pressed={editor.isActive('orderedList')} onPressedChange={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered className="h-4 w-4" /></Toggle>
    </div>
  );
};


export default function DocumentEditor() {
  const [activeDocument, setActiveDocument] = useState<Document>(mockPersonalDocuments[0]);
  const [highlightedText, setHighlightedText] = useState('');
  const [isHighlighting, setIsHighlighting] = useState(false);
  const [isAnalysisPanelOpen, setIsAnalysisPanelOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [docToShare, setDocToShare] = useState<Document | null>(null);

  const [prompts, setPrompts] = useState<Prompt[]>(initialPrompts);
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);

  const [saveStatus, setSaveStatus] = useState<'saved' | 'unsaved' | 'saving'>('saved');
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(false);
  const [isCreateBranchModalOpen, setIsCreateBranchModalOpen] = useState(false);
  const [branches, setBranches] = useState<Branch[]>(activeDocument.branches);
  const [newBranchName, setNewBranchName] = useState('');
  
  const [documentScope, setDocumentScope] = useState('personal');
  const documentsToShow = documentScope === 'personal' ? mockPersonalDocuments : mockTeamDocuments;

  const { toast } = useToast();
  
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
    ],
    content: activeDocument.content,
    editorProps: {
      attributes: {
        class: 'prose dark:prose-invert prose-sm sm:prose-base lg:prose-lg xl:prose-2xl m-5 focus:outline-none h-full w-full resize-none border-0 rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 p-4',
      },
    },
    onUpdate: () => {
      setSaveStatus('unsaved');
    }
  });

  useEffect(() => {
    const savedContent = localStorage.getItem('donna-editor-content');
    if (savedContent && editor) {
      editor.commands.setContent(savedContent);
      localStorage.removeItem('donna-editor-content');
      setSaveStatus('unsaved');
    }
  }, [editor]);
  
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (autoSaveEnabled && saveStatus === 'unsaved') {
      interval = setInterval(() => {
        handleSave();
      }, 300000); // 5 minutes
    }
    return () => clearInterval(interval);
  }, [autoSaveEnabled, saveStatus]);

  useEffect(() => {
    if(editor) {
        editor.commands.setContent(activeDocument.content);
        setBranches(activeDocument.branches);
        setSaveStatus('saved');
    }
  }, [activeDocument, editor]);


  editor?.on('selectionUpdate', ({ editor }) => {
    editor.view.dispatch(editor.view.state.tr);
  });

  const handleAnalysis = async (instruction: string, promptId: string, color: string) => {
    const text = editor?.getHTML();
    if (!text || !text.trim()) {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'O documento está vazio. Adicione algum texto para analisar.',
      });
      return;
    }
    setIsHighlighting(true);
    setIsAnalysisPanelOpen(true);
    setHighlightedText('');
    
    const result = await highlightText(text, instruction);
    
    if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Erro na Análise',
        description: result.error,
      });
    } else if (result.highlightedText) {
      const colorWithOpacity = color.replace(')', ', 0.3)').replace('hsl', 'hsla');
      const formatted = result.highlightedText.replace(
        /\*\*(.*?)\*\*/g,
        `<strong style="background-color: ${colorWithOpacity}; padding: 2px 0; border-radius: 3px;">$1</strong>`
      );
      setHighlightedText(formatted);
    }
    setIsHighlighting(false);
  };

  const handleSave = () => {
    setSaveStatus('saving');
    // Simulação de chamada de API
    setTimeout(() => {
        setSaveStatus('saved');
        toast({
            title: "Documento Salvo!",
            description: `"${activeDocument.title}" foi salvo com sucesso.`
        });
    }, 1000);
  };
  
  const handleExport = () => {
    toast({
        title: "Exportando...",
        description: "Este recurso estará disponível em breve!"
    })
  }

  const openConfigModal = (prompt: Prompt) => {
    setEditingPrompt(prompt);
    setIsConfigModalOpen(true);
  }

  const handleSavePrompt = () => {
    if (editingPrompt) {
      setPrompts(prompts.map(p => p.id === editingPrompt.id ? editingPrompt : p));
      setIsConfigModalOpen(false);
      setEditingPrompt(null);
      toast({
        title: "Função Salva",
        description: "Sua função personalizada foi atualizada com sucesso."
      })
    }
  }

  const handleEditingPromptChange = (field: 'title' | 'instruction' | 'color', value: string) => {
    if (editingPrompt) {
      setEditingPrompt({ ...editingPrompt, [field]: value });
    }
  }

  const handleShareClick = (doc: Document) => {
    setDocToShare(doc);
    setIsShareModalOpen(true);
  }

  const confirmShare = () => {
    toast({
        title: "Compartilhado!",
        description: `O documento "${docToShare?.title}" foi compartilhado com sua equipe.`
    });
    setIsShareModalOpen(false);
    setDocToShare(null);
  }

  const handleCreateBranch = () => {
    if (!newBranchName.trim()) {
        toast({ variant: 'destructive', title: 'Erro', description: 'O nome da ramificação não pode ser vazio.' });
        return;
    }
    const newBranch: Branch = {
        id: `branch_${Date.now()}`,
        name: newBranchName,
        createdAt: 'agora mesmo',
    };
    setBranches([newBranch, ...branches]);
    setNewBranchName('');
    setIsCreateBranchModalOpen(false);
    toast({ title: 'Ramificação Criada', description: `A ramificação "${newBranchName}" foi criada com sucesso.` });
  };


  const SaveStatusIndicator = () => {
    switch (saveStatus) {
        case 'saving':
            return <span className="flex items-center gap-1 text-xs text-muted-foreground"><Loader2 className="h-3 w-3 animate-spin" /> Salvando...</span>;
        case 'unsaved':
            return <span className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3 w-3" /> Alterações não salvas</span>;
        case 'saved':
            return <span className="flex items-center gap-1 text-xs text-green-500"><CheckCircle className="h-3 w-3" /> Salvo</span>;
        default:
            return null;
    }
  }

  return (
    <TooltipProvider>
      <div className="flex h-screen flex-col bg-muted/20">
        <header className="flex h-16 items-center justify-between border-b bg-background px-4 md:px-6">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" asChild>
              <Link href="/chat">
                <ArrowLeft className="h-4 w-4" />
                <span className="sr-only">Voltar para o Chat</span>
              </Link>
            </Button>
            <div>
              <h1 className="text-lg font-semibold">{activeDocument.title}</h1>
              <SaveStatusIndicator />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="default" onClick={handleSave} disabled={saveStatus !== 'unsaved'}>
                <Save className="mr-2 h-4 w-4" />
                Salvar
            </Button>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon"><Settings className="h-4 w-4"/></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuCheckboxItem checked={autoSaveEnabled} onCheckedChange={setAutoSaveEnabled}>
                        Salvar Automaticamente
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleExport}>
                      <Download className="mr-2 h-4 w-4" />
                      Exportar .docx
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 grid grid-cols-[auto_1fr] md:grid-cols-[350px_1fr] gap-2 overflow-hidden">
            {/* Left Sidebar */}
            <Card className="flex flex-col rounded-none border-t-0 border-l-0 border-b-0">
                <Tabs defaultValue="ia" className="flex flex-col h-full">
                    <CardHeader className="p-2 border-b">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="ia">Análise IA</TabsTrigger>
                            <TabsTrigger value="docs">Documentos</TabsTrigger>
                            <TabsTrigger value="branches">Ramificações</TabsTrigger>
                        </TabsList>
                    </CardHeader>
                    <CardContent className="p-0 flex-1 overflow-y-auto">
                        <TabsContent value="ia" className="m-0">
                           <div className="p-2 space-y-2">
                             {prompts.map((prompt) => (
                                <div key={prompt.id} className="relative group/item">
                                    <Button 
                                    variant="ghost"
                                    onClick={() => handleAnalysis(prompt.instruction, prompt.id, prompt.color)} 
                                    disabled={isHighlighting}
                                    className='w-full justify-start h-auto py-3'
                                    >
                                        <prompt.icon className="h-5 w-5 mr-3" style={{color: prompt.color}}/>
                                        <div className="text-left">
                                            <p className="font-semibold">{prompt.title}</p>
                                            <p className="text-xs text-muted-foreground font-normal">{prompt.instruction.substring(0, 50)}...</p>
                                        </div>
                                    </Button>
                                    <Button 
                                        variant="ghost" 
                                        size="icon"
                                        className="absolute top-1 right-1 h-7 w-7 opacity-0 group-hover/item:opacity-100 transition-opacity"
                                        onClick={() => openConfigModal(prompt)}
                                    >
                                        <Settings className="h-4 w-4" />
                                        <span className="sr-only">Configurar {prompt.title}</span>
                                    </Button>
                                </div>
                            ))}
                           </div>
                        </TabsContent>
                        <TabsContent value="docs" className="m-0">
                            <div className="p-2 space-y-2">
                                <div className="px-1 mb-2">
                                     <Select value={documentScope} onValueChange={setDocumentScope}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Escopo do Documento" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="personal">Pessoal</SelectItem>
                                            <SelectItem value="team">Equipe</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <Button variant="outline" className="w-full">
                                    <Plus className="h-4 w-4 mr-2" />
                                    Novo Documento
                                </Button>
                                {documentsToShow.map(doc => (
                                    <div key={doc.id} className="relative group/item">
                                        <Button variant={activeDocument.id === doc.id ? "secondary" : "ghost"} className="w-full justify-start h-auto text-left py-2" onClick={() => setActiveDocument(doc)}>
                                            <FileText className="h-4 w-4 mr-3 shrink-0" />
                                            <div>
                                                <p className="font-semibold">{doc.title}</p>
                                                <p className="text-xs text-muted-foreground font-normal">Editado {doc.lastEdited}</p>
                                            </div>
                                        </Button>
                                        <Button 
                                            variant="ghost" 
                                            size="icon"
                                            className="absolute top-1 right-1 h-7 w-7 opacity-0 group-hover/item:opacity-100 transition-opacity"
                                            onClick={() => handleShareClick(doc)}
                                        >
                                            <Share2 className="h-4 w-4" />
                                            <span className="sr-only">Compartilhar {doc.title}</span>
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </TabsContent>
                         <TabsContent value="branches" className="m-0">
                           <div className="p-2 space-y-2">
                            <Button variant="outline" className="w-full mb-2" onClick={() => setIsCreateBranchModalOpen(true)}>
                                <GitBranch className="h-4 w-4 mr-2" />
                                Criar Ramificação
                            </Button>
                            {branches.map(branch => (
                                <div key={branch.id} className="relative group/item">
                                    <Button variant="ghost" className="w-full justify-start h-auto text-left py-2">
                                        <GitBranch className="h-4 w-4 mr-3 shrink-0" />
                                        <div>
                                            <p className="font-semibold">{branch.name}</p>
                                            <p className="text-xs text-muted-foreground font-normal">Criada {branch.createdAt}</p>
                                        </div>
                                    </Button>
                                </div>
                            ))}
                           </div>
                        </TabsContent>
                    </CardContent>
                </Tabs>
            </Card>

            {/* Main Content Area */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2 overflow-hidden p-4 md:p-6 pl-0 md:pl-0">
                <Card className={cn(
                    "flex-1 flex flex-col",
                    isAnalysisPanelOpen ? "md:col-span-1" : "md:col-span-2"
                )}>
                    <EditorToolbar editor={editor} />
                    <CardContent className="p-0 flex-1 overflow-y-auto">
                        <EditorContent editor={editor} className="h-full" />
                    </CardContent>
                </Card>
                
                {isAnalysisPanelOpen && (
                <Card className="flex flex-col md:col-span-1">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Análise da IA</CardTitle>
                        <Button variant="ghost" size="icon" onClick={() => setIsAnalysisPanelOpen(false)}>
                            <X className="h-4 w-4"/>
                            <span className="sr-only">Fechar painel de análise</span>
                        </Button>
                    </CardHeader>
                    <Separator/>
                    <CardContent className="flex-1 overflow-y-auto p-4">
                    {isHighlighting ? (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-center text-muted-foreground">
                                <Loader2 className="mx-auto h-8 w-8 animate-spin" />
                                <p className="mt-2">Analisando documento...</p>
                            </div>
                        </div>
                    ) : !highlightedText ? (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-center text-muted-foreground">
                                <Sparkles className="mx-auto h-8 w-8" />
                                <p className="mt-2">O resultado da análise aparecerá aqui.</p>
                            </div>
                        </div>
                    ) : (
                        <div
                            className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: highlightedText }}
                        />
                    )}
                    </CardContent>
                </Card>
                )}
            </div>
        </main>
      </div>

       {editingPrompt && (
        <Dialog open={isConfigModalOpen} onOpenChange={setIsConfigModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Configurar Função: {editingPrompt.title}</DialogTitle>
              <DialogDescription>
                Personalize o nome, o prompt de instrução e a cor para esta função de análise.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="func-name" className="text-right">
                  Nome
                </Label>
                <Input
                  id="func-name"
                  value={editingPrompt.title}
                  onChange={(e) => handleEditingPromptChange('title', e.target.value)}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="func-prompt" className="text-right pt-2">
                  Prompt
                </Label>
                <Textarea
                  id="func-prompt"
                  value={editingPrompt.instruction}
                  onChange={(e) => handleEditingPromptChange('instruction', e.target.value)}
                  className="col-span-3 min-h-[120px]"
                  placeholder="Ex: Destaque todas as cláusulas que mencionam valores monetários..."
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="func-color" className="text-right">
                  Cor
                </Label>
                <div className="col-span-3 flex gap-2">
                    {colorPalette.map(color => (
                        <Button 
                            key={color}
                            variant="outline"
                            size="icon"
                            className={cn(
                                'h-8 w-8 rounded-full',
                                editingPrompt.color === color && 'ring-2 ring-ring ring-offset-2'
                            )}
                            style={{ backgroundColor: color }}
                            onClick={() => handleEditingPromptChange('color', color)}
                        >
                           <span className="sr-only">Selecionar cor {color}</span>
                        </Button>
                    ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary">
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="button" onClick={handleSavePrompt}>Salvar Alterações</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {docToShare && (
        <Dialog open={isShareModalOpen} onOpenChange={setIsShareModalOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Compartilhar "{docToShare.title}"</DialogTitle>
                    <DialogDescription>
                       Você está prestes a compartilhar este documento com todos os membros da sua equipe. Eles poderão visualizar e editar.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsShareModalOpen(false)}>Cancelar</Button>
                    <Button onClick={confirmShare}>Confirmar Compartilhamento</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      )}

      <Dialog open={isCreateBranchModalOpen} onOpenChange={setIsCreateBranchModalOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Criar Nova Ramificação</DialogTitle>
                <DialogDescription>
                    Dê um nome para a nova ramificação (versão) do seu documento. Isso salvará o estado atual do texto como um ponto de restauração.
                </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="branch-name" className="text-right">
                        Nome
                    </Label>
                    <Input
                        id="branch-name"
                        value={newBranchName}
                        onChange={(e) => setNewBranchName(e.target.value)}
                        className="col-span-3"
                        placeholder="Ex: Rascunho com revisão do cliente"
                    />
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateBranchModalOpen(false)}>Cancelar</Button>
                <Button onClick={handleCreateBranch}>Criar Ramificação</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
}
