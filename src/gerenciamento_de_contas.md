# Gerenciamento de Contas e Perfil do Usuário

Este documento detalha as funcionalidades relacionadas ao gerenciamento de contas de usuário e as configurações de perfil na aplicação Donna.

---

## 1. Página "Meu Perfil" (`/account`)

A página `/account` permite que o usuário visualize e edite suas informações de perfil.

-   **Localização:** `src/app/account/page.tsx`
-   **Funcionalidades:**
    -   Exibição e edição de nome completo.
    -   Exibição e edição de endereço de e-mail.
    -   Exibição e edição de biografia/descrição.
    -   Alteração da foto de perfil (funcionalidade simulada no frontend).
    -   Integração futura com o Supabase para persistência de dados.

---

## 2. Dropdown de Perfil na Sidebar

Um menu de dropdown foi adicionado ao rodapé da Sidebar para acesso rápido às configurações de perfil e ações relacionadas à conta.

-   **Localização:** `src/components/chat/chat-layout.tsx` (dentro de `<SidebarFooter>`)
-   **Componentes Utilizados:** `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuLabel`, `DropdownMenuSeparator` (de `@/components/ui/dropdown-menu`).
-   **Informações Exibidas:**
    -   Avatar do usuário.
    -   Nome completo do usuário (ou e-mail, se o nome não estiver disponível).
    -   Endereço de e-mail do usuário.
-   **Opções do Menu:**
    -   **Meu Perfil:** Navega para a página `/account`.
    -   **Editar Perfil:** Redireciona para a página `/account` para edição.
    -   **Sair:** Realiza o logout do usuário através de `supabase.auth.signOut()` e redireciona para a página de login (`/login`).

---

## 3. Integração com Supabase (Futuro)

Atualmente, a página de perfil e o dropdown utilizam estados locais para simular as informações do usuário. A integração completa com o Supabase para autenticação e persistência de dados de perfil está planejada para futuras iterações.

-   **Autenticação:** O `supabase.auth.getUser()` é usado para obter as informações básicas do usuário logado.
-   **Logout:** A função `supabase.auth.signOut()` é utilizada para encerrar a sessão do usuário.
