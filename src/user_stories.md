# Documentação de User Stories da Aplicação

Este documento detalha todos os User Stories (Estórias de Usuário) para cada funcionalidade e wireframe da aplicação Donna. Ele serve como um guia para entender as capacidades do sistema sob a perspectiva do usuário final, cobrindo toda a operação e o propósito da plataforma.

## Sobre a Aplicação: Donna

**Donna** é uma **assistente jurídica avançada, potencializada por inteligência artificial**, projetada para otimizar e agilizar o fluxo de trabalho de profissionais da área jurídica. A proposta da aplicação é ser uma parceira integrada que auxilia em tarefas que vão desde consultas informativas rápidas até a execução de projetos complexos, combinando conversação, planejamento, análise e edição de documentos em uma única plataforma coesa.

### Principais Funcionalidades

A aplicação se divide em três grandes áreas de atuação, cada uma com um propósito específico:

1.  **Interface de Chat e Agente Inteligente:** O coração da interação. O usuário pode conversar com uma IA especialista em direito para obter respostas rápidas (**Modo Chat**) ou delegar tarefas complexas, como a análise de um contrato, para que a IA crie um plano de ação detalhado e o execute (**Modo Agente**).
2.  **Editor de Documentos com IA:** Um ambiente de trabalho focado para a criação e revisão de peças jurídicas. Além das ferramentas de formatação de texto, o editor possui funções de IA personalizáveis que analisam o conteúdo do documento para destacar cláusulas de risco, obrigações, prazos e outros pontos-chave, acelerando drasticamente o processo de revisão.
3.  **Painel de Acompanhamento de Tarefas:** Uma área dedicada para que o usuário possa monitorar o progresso de todos os planos que foram aprovados и enviados para execução pelo agente de IA. Isso garante total visibilidade e controle sobre os trabalhos delegados.

---

## Wireframe 1: Interface de Chat (`/`)

Esta é a tela principal de interação, onde o usuário conversa com a IA. É projetada para ser um ambiente de trabalho dinâmico, permitindo desde consultas rápidas até o planejamento de tarefas complexas.

### Funcionalidades e User Stories

A interface de chat é o coração da Donna, permitindo uma interação fluida e multifacetada com a inteligência artificial. As funcionalidades são divididas em modos para se adaptar a diferentes necessidades do usuário.

#### 1. Enviar Mensagens e Interagir com a IA
- **Funcionalidade:** O usuário pode se comunicar com a IA através de uma interface de chat padrão, enviando perguntas ou comandos.
- **User Story:** Como um usuário, eu quero digitar uma mensagem em uma caixa de texto e pressionar "Enviar" (ou a tecla Enter) para que eu possa fazer uma pergunta ou dar uma instrução à IA e receber uma resposta em tempo real na mesma tela de chat.

#### 2. Alternar Modos de Interação (Chat vs. Agente)
- **Funcionalidade:** A aplicação oferece dois modos distintos de IA: "Modo Chat" para consultas diretas e "Modo Agente" para planejamento de tarefas.
- **User Story:** Como um usuário, eu quero poder alternar entre o "Modo Chat" e o "Modo Agente" através de botões claros na interface, para que eu possa escolher o tipo de interação mais adequado para minha necessidade: uma consulta informativa rápida (Chat) ou a criação de um plano de ação estruturado para uma tarefa complexa (Agente).

#### 3. Receber e Visualizar Respostas do Modo Chat
- **Funcionalidade:** O Modo Chat fornece respostas diretas e informativas, formatadas para fácil leitura.
- **User Story:** Como um usuário do Modo Chat, ao fazer uma pergunta, eu quero receber uma resposta informativa e bem formatada (utilizando markdown para negrito, listas, etc.) da IA, para que eu possa obter o conhecimento jurídico que procuro de forma clara e legível.

#### 4. Receber e Visualizar Planos do Modo Agente
- **Funcionalidade:** O Modo Agente analisa uma solicitação de tarefa e retorna um plano de ação estruturado.
- **User Story:** Como um usuário do Modo Agente, ao descrever uma tarefa, eu quero receber um plano de ação detalhado e estruturado em etapas, para que eu possa entender os passos que a IA propõe para resolver minha solicitação antes de qualquer execução.

#### 5. Aprovar Planos que Exigem Aprovação
- **Funcionalidade:** Para tarefas complexas, a IA pode exigir aprovação do usuário, garantindo controle total. Um botão de aprovação é exibido para esses casos.
- **User Story:** Como um usuário, quando um plano gerado pelo Modo Agente for complexo ou de alto risco (conforme determinado pela própria IA), eu quero ver um botão "Aprovar Plano" ao lado da mensagem, para que eu possa revisar e autorizar a execução, mantendo o controle total sobre as ações da IA.

#### 6. Editar um Plano Antes de Aprovar
- **Funcionalidade:** O usuário pode modificar o plano gerado pela IA antes de aprová-lo, garantindo que a execução final corresponda exatamente às suas expectativas.
- **User Story:** Como um usuário, ao clicar em "Aprovar Plano", eu quero que um modal se abra com uma caixa de texto contendo o plano proposto, para que eu possa fazer ajustes e edições no texto antes de clicar em "Aprovar & Executar", garantindo que o plano final esteja perfeitamente alinhado com minhas expectativas.

#### 7. Copiar Respostas da IA
- **Funcionalidade:** As mensagens da IA contêm um botão para copiar o conteúdo para a área de transferência.
- **User Story:** Como um usuário, eu quero ter um botão "Copiar" em cada mensagem da IA para que eu possa facilmente transferir o texto gerado para a minha área de transferência e usá-lo em outros documentos ou aplicações.

#### 8. Abrir Respostas no Editor de Documentos
- **Funcionalidade:** As respostas podem ser enviadas diretamente para o editor de documentos para trabalho posterior.
- **User Story:** Como um usuário, eu quero ter um botão "Editar no Editor" em cada mensagem da IA para que eu possa levar o conteúdo gerado (seja uma resposta de chat ou um plano) diretamente para o editor de documentos e começar a trabalhar nele, agilizando meu fluxo de trabalho.

#### 9. Acessar o Menu do Usuário e Navegar
- **Funcionalidade:** Um menu de usuário, acessível através do ícone de configurações, fornece acesso a outras áreas da aplicação.
- **User Story:** Como um usuário, eu quero clicar em um ícone de "Configurações" ou no meu perfil para abrir um menu suspenso com opções como "Minhas Tarefas" e "Sair", para que eu possa gerenciar minha conta e navegar para outras áreas importantes da aplicação.

#### 10. Gerenciar Histórico de Conversas
- **Funcionalidade:** A barra lateral exibe o histórico de chats, permitindo que o usuário retome conversas anteriores.
- **User Story:** Como um usuário, eu quero ver uma lista de minhas conversas passadas na barra lateral e poder clicar em cada uma para carregar o histórico correspondente, permitindo-me retomar trabalhos anteriores facilmente.

---

## Wireframe 2: Editor de Documentos (`/editor`)

Esta tela fornece uma ferramenta rica para criar, editar e analisar documentos com a ajuda da IA, servindo como um ambiente de trabalho focado para a produção de peças jurídicas.

### Funcionalidades e User Stories

O Editor de Documentos é um ambiente de produção que combina um editor de texto robusto com ferramentas de análise de IA personalizáveis, agilizando a criação e revisão de documentos.

#### 1. Edição de Texto Rica (Rich Text)
- **Funcionalidade:** O editor oferece uma barra de ferramentas completa para formatação de texto, incluindo estilos de fonte (negrito, itálico, sublinhado), títulos hierárquicos, listas e alinhamento de parágrafo.
- **User Story:** Como um usuário, eu quero ter uma barra de ferramentas com opções de formatação como Negrito, Itálico, Sublinhado, Listas (com e sem ordem) e Alinhamento de Texto (Esquerda, Centro, Direita, Justificado), para que eu possa formatar meus documentos de forma profissional e com total controle sobre a aparência.
- **User Story:** Como um usuário, eu quero poder definir diferentes níveis de título (ex: Título 1, Título 2, Título 3) através de um menu suspenso, para que eu possa estruturar meus documentos de maneira hierárquica e clara, facilitando a leitura e a organização.

#### 2. Análise Inteligente de Documento com Funções de IA
- **Funcionalidade:** O usuário pode executar análises de IA pré-configuradas ou personalizadas sobre o conteúdo do documento. O resultado é um texto com destaques visuais que identificam os pontos relevantes, exibido em um painel lateral.
- **User Story:** Como um usuário, eu quero ter uma barra de ferramentas vertical com botões de "Funções" de IA que, ao serem clicados, analisam o texto completo do meu documento e destacam visualmente as seções relevantes (com cores diferentes por função) no painel de "Análise da IA", para que eu possa obter insights rápidos sobre o conteúdo sem precisar lê-lo manualmente.

#### 3. Configurar e Personalizar Funções de IA
- **Funcionalidade:** Cada função de análise da IA é personalizável. O usuário pode alterar o nome, a instrução (prompt) que a IA segue e a cor do destaque associado a ela.
- **User Story:** Como um usuário, eu quero poder clicar em um ícone de engrenagem em cada botão de função para abrir um modal de configuração. Neste modal, eu quero poder editar o nome da função, a instrução (prompt) que ela usa para análise e a cor do destaque, para que eu possa personalizar as ferramentas de acordo com minhas necessidades e fluxos de trabalho específicos.

#### 4. Carregar Conteúdo do Chat no Editor
- **Funcionalidade:** Existe uma integração direta entre o chat e o editor, permitindo que qualquer texto gerado pela IA no chat seja transferido para o editor com um único clique.
- **User Story:** Como um usuário, quando eu clico em "Editar no Editor" em uma mensagem no chat, eu quero que o conteúdo daquela mensagem seja automaticamente carregado no Editor de Documentos, para que eu possa continuar meu trabalho de edição e análise de forma fluida e sem interrupções.

#### 5. Exportar Documento
- **Funcionalidade:** O documento criado no editor pode ser exportado para um formato de arquivo padrão (protótipo).
- **User Story:** Como um usuário, após finalizar meu trabalho, eu quero ter um botão "Exportar .docx" para que eu possa salvar meu documento em um formato de arquivo padrão e usá-lo fora da aplicação, seja para impressão ou para envio a clientes.

---

## Wireframe 3: Minhas Tarefas (`/tasks`)

Esta tela serve como um painel para o usuário acompanhar o progresso dos planos que foram aprovados e enviados para execução pelo agente de IA.

### Funcionalidades e User Stories

A página "Minhas Tarefas" funciona como um painel de controle centralizado, onde o usuário pode monitorar a execução de todos os planos que foram delegados ao agente de IA.

#### 1. Visualizar Histórico de Tarefas
- **Funcionalidade:** A página exibe uma lista de todas as tarefas submetidas ao agente, mostrando informações essenciais como o nome da tarefa e a data de envio.
- **User Story:** Como um usuário, ao navegar para "Minhas Tarefas", eu quero ver uma lista de todos os planos que eu aprovei, com o nome da tarefa e a data de envio, organizados de forma cronológica, para que eu tenha um histórico claro e acessível do meu trabalho.

#### 2. Acompanhar Status da Tarefa
- **Funcionalidade:** Cada tarefa na lista possui um indicador visual de status (ex: "Concluído", "Em andamento", "Erro") para um acompanhamento rápido.
- **User Story:** Como um usuário, eu quero ver um status visual claro para cada tarefa (ex: "Concluído", "Em andamento", "Erro"), destacado por ícones e cores, para que eu possa saber rapidamente o estado atual de cada uma sem precisar ler os detalhes.

#### 3. Ver Detalhes e Progresso das Etapas
- **Funcionalidade:** Cada tarefa pode ser expandida para revelar as etapas individuais do plano original, cada uma com seu próprio status de progresso.
- **User Story:** Como um usuário, eu quero poder expandir (clicar em) uma tarefa para ver as etapas individuais do plano original e o status de cada uma (ex: "Concluído", "Pendente"), para que eu possa acompanhar o progresso da execução em detalhes.

#### 4. Receber Notas do Agente
- **Funcionalidade:** O sistema permite que o backend (agente) anexe notas a uma tarefa, fornecendo contexto adicional, alertas ou resumos ao usuário.
- **User Story:** Como um usuário, dentro dos detalhes de uma tarefa, eu quero poder ver uma seção de "Notas do Agente", onde a IA pode deixar mensagens contextuais, como alertas sobre um problema ("Arquivo corrompido") ou um resumo do que foi feito, para que eu tenha mais visibilidade sobre a execução.

#### 5. Abrir Documento Finalizado
- **Funcionalidade:** Para tarefas concluídas com sucesso, um link direto é fornecido para abrir o documento resultante no Editor da Donna.
- **User Story:** Como um usuário, quando uma tarefa estiver com o status "Concluído", eu quero que um botão "Abrir Documento Final" apareça, para que eu possa clicar e ser levado diretamente ao Editor de Documentos com o resultado final do trabalho do agente já carregado e pronto para uso.
