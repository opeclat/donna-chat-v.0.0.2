# Documentação dos Componentes do Chat

## 1. Componentes Principais

### ChatLayout (`src/components/chat/chat-layout.tsx`)
**Função Principal:**  
Layout principal do chat que organiza todos os subcomponentes

**Estrutura:
```tsx
interface ChatLayoutProps {
  children: React.ReactNode
  params: { id: string }
}

export default function ChatLayout({ children, params }: ChatLayoutProps) {
  // Implementação...
}
```

**Funcionalidades:**
- Gerencia o container principal do chat
- Controla o estado de collapse da sidebar
- Integra os subcomponentes:
  - ChatHeader
  - ChatMessages
  - ChatInput
  - Sidebar

---

### ChatInput (`src/components/chat/chat-input.tsx`)
**Função Principal:**  
Campo de entrada de mensagens do usuário

**Props:
```tsx
interface ChatInputProps {
  isPending?: boolean
  onSubmit: (value: string) => void
}
```

**Funcionalidades:**
- Validação de entrada de texto
- Controle de estados de envio
- Integração com animações de loading
- Suporte a teclas de atalho (Enter/Shift+Enter)

---

## 2. Componentes de Interface e Navegação

### Sidebar (`src/components/ui/sidebar.tsx`)
**Função Principal:**  
Barra lateral com histórico de conversas e navegação entre módulos

**Estrutura:
```tsx
export function Sidebar({
  className,
  children,
  collapsed,
  onCollapse,
}: React.HTMLAttributes<HTMLDivElement> & {
  collapsed?: boolean
  onCollapse?: (collapsed: boolean) => void
}) {
  // Implementação...
}
```

**Funcionalidades:**
- Sistema de collapse/expand
- Scroll automático para novas mensagens
- Gestão de estado de conversas ativas

---

### ChatHeader (`src/components/chat/chat-header.tsx`)
**Função Principal:**  
Cabeçalho da área do chat

**Props:
```tsx
interface ChatHeaderProps {
  title: string
  description: string
  icon: Icon
  iconColor?: string
  bgColor?: string
}
```

**Funcionalidades:**
- Exibição do título da conversa
- Controle de metadados do chat
- Integração com sistema de theming

---

### ChatMessages (`src/components/chat/chat-messages.tsx`)
**Função Principal:**
Renderiza a lista de mensagens no chat

**Props:**
```tsx
interface ChatMessagesProps {
  messages: ChatMessageProps[]
  onApprovePlan?: (messageId: string) => void
}
```
**Funcionalidades:**
- Exibe mensagens usando o componente ChatMessage
- Suporta evento de aprovação de planos
- Scroll automático para a última mensagem

---

### ChatMessage (`src/components/chat/message.tsx`)
**Função Principal:**
Renderiza uma única mensagem no chat

**Props:**
```tsx
interface ChatMessageProps {
  message: { id: string; content: string; role: 'user' | 'assistant' }
  onApprovePlan?: (messageId: string) => void
}
```
**Funcionalidades:**
- Formatação condicional baseada no papel (usuário vs IA)
- Botões dinâmicos de aprovação para agentes de plano

---

### Markdown (`src/components/chat/markdown.tsx`)
**Função Principal:**
Renderiza conteúdo em Markdown

**Props:**
```tsx
interface MarkdownProps {
  content: string
}
```
**Funcionalidades:**
- Converte texto Markdown em JSX
- Suporte a code blocks, listas, links

---

### ApprovalModal (`src/components/chat/approval-modal.tsx`)
**Função Principal:**
Modal para avaliação e aprovação de respostas ou planos

**Props:**
```tsx
interface ApprovalModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  message: string
  onConfirm: () => void
}
```
**Funcionalidades:**
- Exibe prévia de mensagem ou plano
- Botões de Aprovar ou Revisar
- Controle de estado de abertura

---

## 3. Sistema de Documentação

**Padrões de Arquitetura:**
1. Componentes mantêm Single Responsibility
2. Estado gerenciado via props drilling
3. Interface unificada usando componentes UI

**Próximas Etapas:**
- [ ] Adicionar diagrama de relacionamento entre componentes
- [ ] Documentar fluxo completo de mensagens
- [ ] Detalhar sistema de theming
